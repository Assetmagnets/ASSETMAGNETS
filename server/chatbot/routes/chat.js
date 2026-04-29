import { Router } from 'express';
import { getContextForQuery, getChunkCount } from '../services/vectorStore.js';
import { generateAnswer, generateAnswerStream } from '../services/llm.js';
import { detectTargetPage } from '../services/queryEnhancer.js';
import { validateChatInput } from '../middleware/validate.js';
import { chatRateLimiter, groqLimiter } from '../middleware/rateLimiter.js';

const router = Router();

/**
 * Build context for the LLM.
 * Since the knowledge base is small, we send ALL website content as context
 * and let the LLM find the relevant information. This is simpler, more
 * reliable, and works perfectly on Vercel serverless.
 */
function buildContext(rawMessage) {
    const targetPage = detectTargetPage(rawMessage);
    const { context, sources } = getContextForQuery(targetPage);

    // Always ensure contact info is available
    const lower = rawMessage.toLowerCase();
    const contactKeywords = ['contact', 'email', 'phone', 'call', 'reach', 'address', 'location', 'where', 'office', 'visit'];
    if (contactKeywords.some(kw => lower.includes(kw)) && !context.includes('assetmagnets@gmail.com')) {
        const contactInfo = '\n\n[PAGE: /contact] Contact Information for ASSETMAGNETS: Email: assetmagnets@gmail.com | Phone: +91 9777295707 | Address: 7th Floor, DLF Cybercity, Bhubaneswar, Odisha, India.';
        return { context: context + contactInfo, sources: [...sources, '/contact'] };
    }

    return { context, sources };
}

router.post('/chat', chatRateLimiter, validateChatInput, async (req, res, next) => {
    try {
        const { cleanMessage, originalMessage, chatHistory } = req;
        const { context, sources } = buildContext(cleanMessage);
        const reply = await generateAnswer(context, originalMessage || cleanMessage, chatHistory);
        res.json({ reply, sources });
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

        for await (const chunk of stream) {
            const token = chunk.choices[0]?.delta?.content || '';
            if (token) {
                res.write(`data: ${JSON.stringify({ token })}\n\n`);
            }
        }

        res.write(`data: ${JSON.stringify({ done: true, sources })}\n\n`);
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
    const groqStatus = groqLimiter.getStatus();
    res.json({
        status: 'ok',
        chunks: getChunkCount(),
        uptime: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
        mode: 'full-context (Vercel-compatible)',
        groqApi: {
            used: groqStatus.used,
            limit: groqStatus.limit,
        },
    });
});

export default router;
