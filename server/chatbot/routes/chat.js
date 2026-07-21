import { Router } from 'express';
import { getContextForQuery, getChunkCount } from '../services/vectorStore.js';
import { generateAnswer, generateAnswerStream, chatResponseSchema } from '../services/llm.js';
import { detectTargetPage } from '../services/queryEnhancer.js';
import { validateChatInput } from '../middleware/validate.js';
import { chatRateLimiter, groqLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Basic defense-in-depth backend sanitizer for Chatbot
function sanitizeChatOutput(text) {
    if (!text) return text;
    return text
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Strip script tags completely
        .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '') // Strip iframes completely
        .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '') // Strip objects
        .replace(/\bjavascript:/gi, 'blocked-javascript:')                   // Disable javascript URIs
        .replace(/\bon\w+\s*=/gi, 'blocked-handler=');                       // Disable inline event handlers
}

function buildContext(rawMessage) {
    const targetPage = detectTargetPage(rawMessage);
    const { context, sources } = getContextForQuery(targetPage);

    // Always ensure contact info is available for contact-related queries
    const lower = rawMessage.toLowerCase();
    const contactKeywords = ['contact', 'email', 'phone', 'call', 'reach', 'address', 'location', 'where', 'office', 'visit'];
    if (contactKeywords.some(kw => lower.includes(kw)) && !context.includes('assetmagnets@gmail.com')) {
        const contactInfo = '\n\n=== CONTACT INFORMATION ===\nEmail: assetmagnets@gmail.com | Phone: +91 9777295707 | Address: 7th Floor, DLF Cybercity, Bhubaneswar, Odisha, India.';
        return { context: context + contactInfo, sources: [...sources, '/contact'] };
    }

    return { context, sources };
}

router.post('/chat', chatRateLimiter, validateChatInput, async (req, res, next) => {
    try {
        const { cleanMessage, originalMessage, chatHistory } = req;
        const { context, sources } = buildContext(cleanMessage);
        
        // generateAnswer now returns a Zod-validated JSON object
        const structuredData = await generateAnswer(context, originalMessage || cleanMessage, chatHistory);
        
        res.json({ 
            reply: sanitizeChatOutput(structuredData.answer), 
            sources,
            metadata: {
                topics: structuredData.topicsDetected,
                confidence: structuredData.confidence,
                needsHumanHandoff: structuredData.needsHumanHandoff
            }
        });
    } catch (err) {
        console.error('API Error:', err.message);
        next(err);
    }
});

router.post('/chat/stream', chatRateLimiter, validateChatInput, async (req, res, next) => {
    try {
        const { cleanMessage, originalMessage, chatHistory } = req;
        const { context, sources } = buildContext(cleanMessage);

        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no');

        const stream = await generateAnswerStream(context, originalMessage || cleanMessage, chatHistory);

        let fullJsonString = '';

        for await (const chunk of stream) {
            let token = chunk.choices[0]?.delta?.content || '';
            if (token) {
                // Apply inline sanitization to the raw token string
                token = sanitizeChatOutput(token);
                fullJsonString += token;
                // Stream the raw JSON string chunks to the client.
                res.write(`data: ${JSON.stringify({ rawJsonToken: token })}\n\n`);
            }
        }

        // At the end of the stream, try to parse and validate the complete JSON
        let metadata = {};
        try {
            // Clean up common LLM issues: trailing commas, incomplete JSON
            let cleanJson = fullJsonString.trim();
            
            // Attempt to fix incomplete JSON by closing brackets
            if (!cleanJson.endsWith('}')) {
                // Try to find the last complete field
                const lastQuoteIdx = cleanJson.lastIndexOf('"');
                if (lastQuoteIdx > 0) {
                    // Check if we're in the middle of a string value
                    const afterLastQuote = cleanJson.substring(lastQuoteIdx + 1).trim();
                    if (afterLastQuote === '' || afterLastQuote === ',') {
                        cleanJson = cleanJson.substring(0, lastQuoteIdx + 1) + '}';
                    }
                }
            }

            const parsed = JSON.parse(cleanJson);
            const validated = chatResponseSchema.parse(parsed);
            metadata = {
                topics: validated.topicsDetected,
                confidence: validated.confidence,
                needsHumanHandoff: validated.needsHumanHandoff
            };
        } catch (e) {
            console.warn('⚠️ Stream finished but resulted in invalid JSON:', e.message);
            // Still send done even if metadata extraction fails
        }

        res.write(`data: ${JSON.stringify({ done: true, sources, metadata })}\n\n`);
        res.end();
    } catch (err) {
        console.error('Stream Error:', err.message);
        if (res.headersSent) {
            res.write(`data: ${JSON.stringify({ error: 'Stream interrupted. Please try again.' })}\n\n`);
            res.end();
        } else {
            next(err);
        }
    }
});

router.get('/suggestions', (req, res) => {
    res.json({
        suggestions: [
            'What services do you provide?',
            'How can I contact you?',
            'Tell me about your courses',
            'Are there any career openings?',
            'What makes ASSETMAGNETS unique?',
        ],
    });
});

router.get('/chat-health', (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    
    const groqStatus = groqLimiter.getStatus();
    res.json({
        status: 'ok',
        chunks: getChunkCount(),
        uptime: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
        mode: 'full-context (Structured JSON)',
        groqApi: {
            used: groqStatus.used,
            limit: groqStatus.limit,
            queued: groqStatus.queued,
        },
    });
});

export default router;
