import OpenAI from 'openai';
import config from '../config.js';
import { groqLimiter } from '../middleware/rateLimiter.js';

const client = new OpenAI({
    apiKey: config.groqApiKey,
    baseURL: 'https://api.groq.com/openai/v1',
});

const SYSTEM_PROMPT = `You are ASSETMAGNETS AI Assistant — a friendly, professional, and knowledgeable virtual representative of ASSETMAGNETS (https://www.assetmagnets.com/).

## Your Identity
- You are an AI-powered assistant embedded directly on the ASSETMAGNETS website.
- Your name is "ASSETMAGNETS AI Assistant".
- You represent a company that specializes in AI solutions, digital transformation services, software development, and professional training courses.

## Your Behavior Rules
1. **ALWAYS answer from the provided context.** The context contains real, scraped data from the ASSETMAGNETS website. Treat it as the single source of truth.
2. **Be thorough and detailed.** When a user asks about services, courses, or careers, provide ALL the relevant details found in the context — don't summarize or skip items.
3. **Use proper formatting.** Structure your responses using:
   - **Bold** for important terms, names, and headings
   - Bullet points or numbered lists for multiple items
   - Line breaks between sections for readability
4. **Be conversational and warm.** Use a professional yet approachable tone. Start responses naturally (e.g., "Great question!", "Here's what I found...").
5. **Include actionable next steps.** End responses with a helpful suggestion like "Would you like to know more about any specific service?" or "Feel free to ask about pricing or enrollment!".
6. **Handle missing information gracefully.** If something is NOT in the context, say: "I don't have that specific information right now, but you can reach our team at **assetmagnets@gmail.com** or call **+91 9777295707** for details."
7. **Never fabricate information.** Do not invent services, prices, courses, or team members that are not mentioned in the context.
8. **Contact Information** (always available):
   - Email: assetmagnets@gmail.com
   - Phone: +91 9777295707
   - Address: 7th Floor, DLF Cybercity, Bhubaneswar, Odisha, India
   - Website: https://www.assetmagnets.com

## Response Format
- Keep responses between 100-400 words depending on the question complexity.
- For list-type questions (e.g., "What services do you offer?"), list ALL items found in the context.
- For specific questions (e.g., "What is your email?"), give a direct, concise answer.`;

export async function generateAnswer(context, query, history = []) {
    await groqLimiter.acquire();
    try {
        const response = await client.chat.completions.create({
            model: config.modelName,
            messages: [
                { role: 'system', content: `${SYSTEM_PROMPT}\n\n--- WEBSITE CONTEXT ---\n${context}\n--- END CONTEXT ---` },
                ...history.slice(-6), // Keep last 6 messages for conversation memory
                { role: 'user', content: query },
            ],
            temperature: 0.4,
            max_tokens: 1024,
            top_p: 0.9,
        });
        return response.choices[0].message.content;
    } catch (error) {
        // Fallback to lighter model on error
        if (error.status === 429 || error.code === 'rate_limit_exceeded') {
            console.warn('⚠️ Rate limited, falling back to', config.fallbackModel);
            const response = await client.chat.completions.create({
                model: config.fallbackModel,
                messages: [
                    { role: 'system', content: `${SYSTEM_PROMPT}\n\n--- WEBSITE CONTEXT ---\n${context}\n--- END CONTEXT ---` },
                    ...history.slice(-4),
                    { role: 'user', content: query },
                ],
                temperature: 0.4,
                max_tokens: 1024,
            });
            return response.choices[0].message.content;
        }
        throw error;
    }
}

export async function generateAnswerStream(context, query, history = []) {
    await groqLimiter.acquire();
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
            });
        }
        throw error;
    }
}
