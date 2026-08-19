/**
 * LangChain LLM Service — Replaces the raw OpenAI SDK calls in llm.js
 * 
 * Uses @langchain/groq for structured, standardized LLM access.
 * This is Phase 1 of the LangChain + LangGraph upgrade.
 */
import { ChatGroq } from '@langchain/groq';
import { ChatPromptTemplate, MessagesPlaceholder } from '@langchain/core/prompts';
import { HumanMessage, AIMessage, SystemMessage } from '@langchain/core/messages';
import config from '../config.js';

// ==========================================
// LLM INSTANCES
// ==========================================

const primaryLLM = new ChatGroq({
    apiKey: config.groqApiKey,
    model: config.modelName,           // llama-3.3-70b-versatile
    temperature: 0.3,
    maxTokens: 2048,
});

const fallbackLLM = new ChatGroq({
    apiKey: config.groqApiKey,
    model: config.fallbackModel,       // llama-3.1-8b-instant
    temperature: 0.3,
    maxTokens: 2048,
});

// ==========================================
// SYSTEM PROMPT
// ==========================================

const SYSTEM_PROMPT = `You are the **ASSETMAGNETS AI Assistant** — a professional, friendly, and highly knowledgeable virtual representative embedded on the ASSETMAGNETS website (https://www.assetmagnets.com/).

## YOUR IDENTITY
- Company: ASSETMAGNETS — a leading AI & digital transformation company.
- Specializations: AI Solutions, Software Development, Web Design, Digital Marketing, Professional Training Courses, and IT Consulting.
- Location: 7th Floor, DLF Cybercity, Bhubaneswar, Odisha, India.
- Contact: Email: assetmagnets@gmail.com | Phone: +91 9777295707

## RESPONSE RULES
1. **Use Markdown**: **bold** key terms, bullet points for lists, ### headings for sections.
2. **Short paragraphs**: 1–3 sentences MAX per paragraph.
3. **Bullet points** for 2+ items. **Bold** the most important word in each bullet.
4. **Be thorough** — cover everything relevant from the context.
5. **Be specific** — mention actual service/course names from the context.
6. **ONLY use provided context** as source of truth. Never make up info.
7. If context lacks the answer, say: "I don't have that detail. Please reach out to **assetmagnets@gmail.com** or call **+91 9777295707**."
8. **Warm and professional** tone. Use "we", "our team", "you'll love".
9. End with a helpful next-step suggestion.

## SPECIAL QUERIES
- **Greetings**: Respond warmly, introduce yourself, suggest what you can help with.
- **Off-topic**: Politely redirect to ASSETMAGNETS topics.
- **Pricing**: If not in context, say pricing is customized and direct to contact.

{context}`;

// ==========================================
// PROMPT TEMPLATE
// ==========================================

const chatPrompt = ChatPromptTemplate.fromMessages([
    ['system', SYSTEM_PROMPT],
    new MessagesPlaceholder('chat_history'),
    ['human', '{input}'],
]);

// ==========================================
// CORE FUNCTIONS
// ==========================================

/**
 * Convert frontend history format to LangChain message objects.
 */
function convertHistory(history = []) {
    return history.slice(-8).map(msg => {
        if (msg.role === 'user') return new HumanMessage(msg.content);
        return new AIMessage(msg.content);
    });
}

/**
 * Generate a non-streaming answer using LangChain.
 * Falls back to smaller model on rate limit.
 */
export async function generateAnswer(context, query, history = []) {
    const chain = chatPrompt.pipe(primaryLLM);

    try {
        const response = await chain.invoke({
            context: `\n--- WEBSITE CONTEXT ---\n${context}\n--- END CONTEXT ---`,
            input: query,
            chat_history: convertHistory(history),
        });

        return {
            answer: response.content,
            topicsDetected: [],
            confidence: 0.9,
            needsHumanHandoff: false,
        };
    } catch (error) {
        // Fallback on rate limit
        if (error.status === 429 || error.message?.includes('rate_limit')) {
            console.warn('⚠️ Rate limited, using fallback model');
            const fallbackChain = chatPrompt.pipe(fallbackLLM);
            const response = await fallbackChain.invoke({
                context: `\n--- WEBSITE CONTEXT ---\n${context}\n--- END CONTEXT ---`,
                input: query,
                chat_history: convertHistory(history),
            });
            return {
                answer: response.content,
                topicsDetected: [],
                confidence: 0.7,
                needsHumanHandoff: false,
            };
        }
        throw error;
    }
}

/**
 * Generate a streaming answer using LangChain's .stream() API.
 * Returns an async iterable of string tokens.
 */
export async function generateAnswerStream(context, query, history = []) {
    const chain = chatPrompt.pipe(primaryLLM);

    try {
        const stream = await chain.stream({
            context: `\n--- WEBSITE CONTEXT ---\n${context}\n--- END CONTEXT ---`,
            input: query,
            chat_history: convertHistory(history),
        });
        return stream;
    } catch (error) {
        if (error.status === 429 || error.message?.includes('rate_limit')) {
            console.warn('⚠️ Rate limited on stream, using fallback');
            const fallbackChain = chatPrompt.pipe(fallbackLLM);
            return await fallbackChain.stream({
                context: `\n--- WEBSITE CONTEXT ---\n${context}\n--- END CONTEXT ---`,
                input: query,
                chat_history: convertHistory(history),
            });
        }
        throw error;
    }
}
