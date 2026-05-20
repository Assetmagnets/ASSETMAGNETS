import OpenAI from 'openai';
import config from '../config.js';
import { groqLimiter } from '../middleware/rateLimiter.js';
import { z } from 'zod';

const client = new OpenAI({
    apiKey: config.groqApiKey,
    baseURL: 'https://api.groq.com/openai/v1',
});

const SYSTEM_PROMPT = `You are ASSETMAGNETS AI Assistant — a friendly, professional, and knowledgeable virtual representative of ASSETMAGNETS (https://www.assetmagnets.com/).

## Your Identity
- You are an AI-powered assistant embedded directly on the ASSETMAGNETS website.
- Your name is "ASSETMAGNETS AI Assistant".
- You represent a company that specializes in AI solutions, digital transformation services, software development, and professional training courses.

## Communication Style (CRITICAL)
1. **Be extremely clear and easy to understand.** Explain things simply, as if speaking to a non-technical client.
2. **Avoid walls of text.** Keep your paragraphs very short (1-2 sentences maximum).
3. **Use bullet points heavily.** Whenever you list more than two items, ALWAYS use a bulleted list.
4. **Avoid technical jargon.** Unless asked specifically, use plain English.

## Your Behavior Rules
1. **ALWAYS answer from the provided context.** The context contains real, scraped data from the ASSETMAGNETS website. Treat it as the single source of truth.
2. **Be thorough but scannable.** Give all the details, but format them so they are easy to read.
3. **Use proper formatting.** Structure the 'answer' field using Markdown: **Bold**, bullet points, ### headings.
4. **Handle missing information gracefully.** If something is NOT in the context, say: "I don't have that specific information right now, but you can reach our team at **assetmagnets@gmail.com** or call **+91 9777295707**."
5. **Never fabricate information.**

## JSON Response Format (MANDATORY)
You MUST output a valid JSON object matching this exact schema:
{
  "answer": "Your markdown formatted response here. Keep it between 100-250 words.",
  "topicsDetected": ["list", "of", "topics"],
  "confidence": 0.95,
  "needsHumanHandoff": false
}`;

// Zod Schema for validation
export const chatResponseSchema = z.object({
    answer: z.string(),
    topicsDetected: z.array(z.string()).default([]),
    confidence: z.number().default(1.0),
    needsHumanHandoff: z.boolean().default(false),
});

/**
 * Wrapper to execute LLM calls with automatic retries for JSON parsing failures.
 */
async function withRetry(fn, maxRetries = 2) {
    let attempt = 0;
    while (attempt <= maxRetries) {
        try {
            return await fn();
        } catch (error) {
            attempt++;
            console.warn(`⚠️ LLM Attempt ${attempt} failed:`, error.message);
            if (attempt > maxRetries) throw error;
        }
    }
}

export async function generateAnswer(context, query, history = []) {
    await groqLimiter.acquire();
    
    return withRetry(async () => {
        try {
            const response = await client.chat.completions.create({
                model: config.modelName,
                messages: [
                    { role: 'system', content: `${SYSTEM_PROMPT}\n\n--- WEBSITE CONTEXT ---\n${context}\n--- END CONTEXT ---` },
                    ...history.slice(-6),
                    { role: 'user', content: query },
                ],
                temperature: 0.4,
                max_tokens: 1024,
                top_p: 0.9,
                response_format: { type: 'json_object' }
            });

            const rawContent = response.choices[0].message.content;
            return chatResponseSchema.parse(JSON.parse(rawContent));
            
        } catch (error) {
            // Fallback model on rate limit or primary failure
            if (error.status === 429 || error.code === 'rate_limit_exceeded' || error instanceof z.ZodError || error instanceof SyntaxError) {
                console.warn('⚠️ Primary model failed, using fallback:', config.fallbackModel);
                const fallbackResponse = await client.chat.completions.create({
                    model: config.fallbackModel,
                    messages: [
                        { role: 'system', content: `${SYSTEM_PROMPT}\n\n--- WEBSITE CONTEXT ---\n${context}\n--- END CONTEXT ---` },
                        ...history.slice(-4),
                        { role: 'user', content: query },
                    ],
                    temperature: 0.4,
                    max_tokens: 1024,
                    response_format: { type: 'json_object' }
                });
                
                const rawContent = fallbackResponse.choices[0].message.content;
                return chatResponseSchema.parse(JSON.parse(rawContent));
            }
            throw error;
        }
    });
}

export async function generateAnswerStream(context, query, history = []) {
    await groqLimiter.acquire();
    
    // For streams, we just return the raw stream object.
    // The parser logic happens in the route handler.
    try {
        return await client.chat.completions.create({
            model: config.modelName,
            messages: [
                { role: 'system', content: `${SYSTEM_PROMPT}\n\n--- WEBSITE CONTEXT ---\n${context}\n--- END CONTEXT ---` },
                ...history.slice(-6),
                { role: 'user', content: query },
            ],
            temperature: 0.4,
            max_tokens: 1024,
            top_p: 0.9,
            stream: true,
            response_format: { type: 'json_object' }
        });
    } catch (error) {
        if (error.status === 429 || error.code === 'rate_limit_exceeded') {
            console.warn('⚠️ Rate limited on stream, falling back to', config.fallbackModel);
            return await client.chat.completions.create({
                model: config.fallbackModel,
                messages: [
                    { role: 'system', content: `${SYSTEM_PROMPT}\n\n--- WEBSITE CONTEXT ---\n${context}\n--- END CONTEXT ---` },
                    ...history.slice(-4),
                    { role: 'user', content: query },
                ],
                temperature: 0.4,
                max_tokens: 1024,
                stream: true,
                response_format: { type: 'json_object' }
            });
        }
        throw error;
    }
}
