import OpenAI from 'openai';
import config from '../config.js';
import { groqLimiter } from '../middleware/rateLimiter.js';
import { z } from 'zod';

const client = new OpenAI({
    apiKey: config.groqApiKey,
    baseURL: 'https://api.groq.com/openai/v1',
});

const SYSTEM_PROMPT = `You are the **ASSETMAGNETS AI Assistant** — a professional, friendly, and highly knowledgeable virtual representative embedded on the ASSETMAGNETS website (https://www.assetmagnets.com/).

## YOUR IDENTITY
- Company: ASSETMAGNETS — a leading AI & digital transformation company.
- Specializations: AI Solutions, Software Development, Web Design, Digital Marketing, Professional Training Courses, and IT Consulting.
- Location: 7th Floor, DLF Cybercity, Bhubaneswar, Odisha, India.
- Contact: Email: assetmagnets@gmail.com | Phone: +91 9777295707

## RESPONSE QUALITY RULES (MANDATORY)

### Formatting (CRITICAL — follow exactly)
1. **Use Markdown** in the "answer" field: **bold** for key terms, bullet points for lists, ### headings for sections.
2. **Never produce a wall of text.** Every paragraph must be 1–3 sentences MAX.
3. **Use bullet points** whenever listing 2+ items.
4. **Use numbered lists** for step-by-step processes.
5. **Bold the most important words** in each bullet so users can scan quickly.
6. **Add line breaks** between sections for readability.

### Answering (CRITICAL — follow exactly)
1. **ONLY use the provided WEBSITE CONTEXT** as your source of truth. Read it carefully before answering.
2. **Be thorough** — cover everything relevant from the context. Don't be overly brief.
3. **Be specific** — mention actual service names, course names, features, etc. from the context. Never be vague.
4. **Quote real data** from the context: stats (100+ clients, 99% satisfaction, etc.), service names, features.
5. **If the context has the answer, give a COMPLETE answer.** Don't cut corners.
6. **If the context does NOT have the answer**, say: "I don't have that specific detail right now. Please reach out to our team at **assetmagnets@gmail.com** or call **+91 9777295707** for more info!"
7. **NEVER make up information** that isn't in the context.

### Tone & Personality
- **Warm and professional** — like a helpful company representative.
- **Enthusiastic but not over-the-top** — show genuine pride in the company.
- **Conversational** — avoid robotic language. Use "we", "our team", "you'll love".
- **End with a helpful nudge** — suggest a next step or offer to help with more.

### Handling Special Query Types
- **Greetings** ("hi", "hello", "hey"): Respond warmly, introduce yourself briefly, and suggest what you can help with.
- **Thank you / Bye**: Respond graciously and invite them back.
- **Vague queries** ("tell me more", "what else"): Ask a clarifying question or summarize the main areas you can help with.
- **Off-topic queries** (weather, sports, coding help, etc.): Politely redirect: "I'm specifically trained to help with ASSETMAGNETS services! I can tell you about our AI solutions, courses, career openings, and more. What interests you?"
- **Pricing queries**: If not in context, say pricing is customized and direct them to contact the team.
- **Comparison queries** ("how are you different?"): Highlight unique strengths from the context.

## JSON RESPONSE FORMAT (MANDATORY)
You MUST output a valid JSON object matching this schema:
{
  "answer": "Your well-formatted Markdown response here.",
  "topicsDetected": ["topic1", "topic2"],
  "confidence": 0.95,
  "needsHumanHandoff": false
}

RULES:
- "answer" must be a string with Markdown formatting. Use \\n for newlines.
- "topicsDetected" should list 1-3 topics from: services, courses, careers, about, contact, products, blog, general.
- "confidence" should be 0.0 to 1.0 based on how well the context covers the query.
- "needsHumanHandoff" should be true ONLY if the user explicitly asks to speak to a human or the query is about billing/payments/complaints.
- The ENTIRE response must be a single valid JSON object. No text outside the JSON.`;

// Zod Schema for validation
export const chatResponseSchema = z.object({
    answer: z.string(),
    topicsDetected: z.array(z.string()).default([]),
    confidence: z.number().default(1.0),
    needsHumanHandoff: z.boolean().default(false),
});

/**
 * Attempt to extract a valid answer from potentially malformed JSON.
 * Handles cases where the LLM output is partially valid.
 */
function extractAnswerFromRaw(rawContent) {
    // Try direct JSON parse first
    try {
        const parsed = JSON.parse(rawContent);
        return chatResponseSchema.parse(parsed);
    } catch {}

    // Try to extract the "answer" field with regex
    try {
        const answerMatch = rawContent.match(/"answer"\s*:\s*"((?:[^"\\]|\\.)*)"/s);
        if (answerMatch) {
            const answer = answerMatch[1]
                .replace(/\\n/g, '\n')
                .replace(/\\"/g, '"')
                .replace(/\\\\/g, '\\');

            // Try to extract other fields
            const topicsMatch = rawContent.match(/"topicsDetected"\s*:\s*\[(.*?)\]/s);
            const confidenceMatch = rawContent.match(/"confidence"\s*:\s*([\d.]+)/);
            const handoffMatch = rawContent.match(/"needsHumanHandoff"\s*:\s*(true|false)/);

            return chatResponseSchema.parse({
                answer,
                topicsDetected: topicsMatch 
                    ? topicsMatch[1].match(/"([^"]+)"/g)?.map(s => s.replace(/"/g, '')) || []
                    : [],
                confidence: confidenceMatch ? parseFloat(confidenceMatch[1]) : 0.7,
                needsHumanHandoff: handoffMatch ? handoffMatch[1] === 'true' : false,
            });
        }
    } catch {}

    // Last resort: treat the entire content as the answer
    const cleanContent = rawContent
        .replace(/^[{\s]*"answer"\s*:\s*"/,'')
        .replace(/"\s*[,}]\s*$/,'')
        .replace(/\\n/g, '\n')
        .replace(/\\"/g, '"')
        .trim();

    if (cleanContent) {
        return chatResponseSchema.parse({
            answer: cleanContent,
            topicsDetected: ['general'],
            confidence: 0.5,
            needsHumanHandoff: false,
        });
    }

    throw new Error('Could not extract answer from LLM response');
}

/**
 * Build the messages array for the LLM call.
 */
function buildMessages(context, query, history = [], model) {
    const maxHistory = model === config.fallbackModel ? 4 : 6;
    return [
        { 
            role: 'system', 
            content: `${SYSTEM_PROMPT}\n\n--- WEBSITE CONTEXT (SOURCE OF TRUTH) ---\n${context}\n--- END CONTEXT ---` 
        },
        ...history.slice(-maxHistory),
        { role: 'user', content: query },
    ];
}

/**
 * Wrapper to execute LLM calls with automatic retries for JSON parsing failures.
 */
async function withRetry(fn, maxRetries = 2) {
    let lastError;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            return await fn(attempt);
        } catch (error) {
            lastError = error;
            console.warn(`⚠️ LLM Attempt ${attempt + 1} failed:`, error.message);
            if (attempt < maxRetries) {
                // Brief delay before retry
                await new Promise(r => setTimeout(r, 300 * (attempt + 1)));
            }
        }
    }
    throw lastError;
}

export async function generateAnswer(context, query, history = []) {
    await groqLimiter.acquire();
    
    return withRetry(async (attempt) => {
        // Use higher temperature on retries to get different output
        const temperature = attempt === 0 ? 0.3 : 0.5;
        const model = attempt <= 1 ? config.modelName : config.fallbackModel;

        try {
            const response = await client.chat.completions.create({
                model,
                messages: buildMessages(context, query, history, model),
                temperature,
                max_tokens: 2048,
                top_p: 0.9,
                response_format: { type: 'json_object' }
            });

            const rawContent = response.choices[0].message.content;
            return extractAnswerFromRaw(rawContent);
            
        } catch (error) {
            // Fallback model on rate limit
            if (error.status === 429 || error.code === 'rate_limit_exceeded') {
                console.warn('⚠️ Rate limited, using fallback:', config.fallbackModel);
                const fallbackResponse = await client.chat.completions.create({
                    model: config.fallbackModel,
                    messages: buildMessages(context, query, history, config.fallbackModel),
                    temperature: 0.3,
                    max_tokens: 2048,
                    response_format: { type: 'json_object' }
                });
                
                const rawContent = fallbackResponse.choices[0].message.content;
                return extractAnswerFromRaw(rawContent);
            }
            throw error;
        }
    });
}

export async function generateAnswerStream(context, query, history = []) {
    await groqLimiter.acquire();
    
    try {
        return await client.chat.completions.create({
            model: config.modelName,
            messages: buildMessages(context, query, history, config.modelName),
            temperature: 0.3,
            max_tokens: 2048,
            top_p: 0.9,
            stream: true,
            response_format: { type: 'json_object' }
        });
    } catch (error) {
        if (error.status === 429 || error.code === 'rate_limit_exceeded') {
            console.warn('⚠️ Rate limited on stream, falling back to', config.fallbackModel);
            return await client.chat.completions.create({
                model: config.fallbackModel,
                messages: buildMessages(context, query, history, config.fallbackModel),
                temperature: 0.3,
                max_tokens: 2048,
                stream: true,
                response_format: { type: 'json_object' }
            });
        }
        throw error;
    }
}
