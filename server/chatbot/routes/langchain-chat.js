/**
 * LangGraph Chat Routes — Upgraded chatbot API endpoints.
 * 
 * Replaces the old chat.js routes with LangGraph-powered endpoints.
 * Maintains the SAME API contract so the frontend doesn't need changes.
 * 
 * Endpoints:
 *   POST /chat        — Non-streaming (JSON response)
 *   POST /chat/stream  — SSE streaming response
 *   GET  /chat/history — Fetch past session messages
 *   GET  /suggestions  — Suggested questions
 *   GET  /chat-health  — Health check
 */
import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { runAgent, runAgentStream } from '../services/agent.js';
import { getChunkCount } from '../services/vectorStore.js';
import { validateChatInput } from '../middleware/validate.js';
import { chatRateLimiter } from '../middleware/rateLimiter.js';
import prisma from '../../config/prisma.js';

const router = Router();

// ==========================================
// PERSISTENT MEMORY HELPER (Optimized)
// ==========================================

/**
 * Save a chat message to the database.
 * Uses upsert for the session to avoid the findUnique + create double-query.
 * Links session to logged-in user if available.
 */
async function saveChatMessage(sessionId, role, content, metadata = null, userInfo = null) {
    try {
        if (!sessionId) return;
        
        // Upsert session — single atomic DB call instead of find + conditional create
        await prisma.chatSession.upsert({
            where: { id: sessionId },
            update: { updatedAt: new Date() },
            create: {
                id: sessionId,
                visitorId: sessionId,
                ...(userInfo?.userId && { userId: userInfo.userId }),
            },
        });

        await prisma.chatMessage.create({
            data: {
                sessionId,
                role,
                content,
                metadata
            }
        });
    } catch (err) {
        // Non-blocking: don't crash the chat if DB persistence fails
        console.error('Error saving chat message to DB:', err.message);
    }
}

// ==========================================
// SANITIZER (kept from original)
// ==========================================

function sanitizeChatOutput(text) {
    if (!text) return text;
    return text
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
        .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
        .replace(/\bjavascript:/gi, 'blocked-javascript:')
        .replace(/\bon\w+\s*=/gi, 'blocked-handler=');
}

/**
 * Extract user info from JWT if available (optional auth).
 * The chatbot works for anonymous users too — tools just won't access personal data.
 */
function extractUserInfo(req) {
    try {
        const token = req.cookies?.token || req.headers.authorization?.replace('Bearer ', '');
        if (!token) return null;

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        return {
            email: decoded.email,
            name: decoded.name || 'User',
            role: decoded.role || 'STUDENT',
            userId: decoded.id || null,
        };
    } catch {
        return null; // Anonymous user — that's fine
    }
}

// ==========================================
// POST /chat — Non-streaming response
// ==========================================

router.post('/chat', chatRateLimiter, validateChatInput, async (req, res, next) => {
    try {
        const { cleanMessage, originalMessage, chatHistory } = req;
        const sessionId = req.body.sessionId;
        const userInfo = extractUserInfo(req);

        // Save user message (non-blocking)
        saveChatMessage(sessionId, 'user', originalMessage || cleanMessage, null, userInfo);

        // Run the LangGraph agent
        const result = await runAgent(
            originalMessage || cleanMessage,
            chatHistory,
            userInfo
        );

        const answer = sanitizeChatOutput(result.answer);

        // Save assistant message (non-blocking)
        saveChatMessage(sessionId, 'assistant', answer, { topics: result.topicsDetected, tools: [] }, userInfo);

        res.json({
            reply: answer,
            sources: [],
            metadata: {
                topics: result.topicsDetected,
                confidence: result.confidence,
                needsHumanHandoff: result.needsHumanHandoff,
                agent: true,
            }
        });
    } catch (err) {
        console.error('Agent Error:', err.message);
        next(err);
    }
});

// ==========================================
// POST /chat/stream — SSE Streaming response
// ==========================================

router.post('/chat/stream', chatRateLimiter, validateChatInput, async (req, res, next) => {
    try {
        const { cleanMessage, originalMessage, chatHistory } = req;
        const sessionId = req.body.sessionId;
        const userInfo = extractUserInfo(req);

        // Save user message (non-blocking — don't await)
        saveChatMessage(sessionId, 'user', originalMessage || cleanMessage, null, userInfo);

        // Set SSE headers
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no');

        const startTime = Date.now();

        // Stream events from the LangGraph agent
        const stream = await runAgentStream(
            originalMessage || cleanMessage,
            chatHistory,
            userInfo
        );

        let fullAnswer = '';
        let toolsUsed = [];

        for await (const event of stream) {
            // We only care about token output from the agent node (not tool calls)
            if (event.event === 'on_chat_model_stream') {
                const token = event.data?.chunk?.content;
                if (token && typeof token === 'string') {
                    const sanitized = sanitizeChatOutput(token);
                    fullAnswer += sanitized;
                    
                    // Stream plain text tokens
                    res.write(`data: ${JSON.stringify({ token: sanitized })}\n\n`);
                }
            }

            // Track which tools were called (for metadata)
            if (event.event === 'on_tool_start') {
                toolsUsed.push(event.name);
            }
        }

        const elapsed = Date.now() - startTime;

        // Send completion signal
        res.write(`data: ${JSON.stringify({
            done: true,
            sources: [],
            metadata: {
                topics: [],
                confidence: 0.9,
                needsHumanHandoff: false,
                agent: true,
                toolsUsed,
                responseTimeMs: elapsed,
            }
        })}\n\n`);

        res.end();

        // Save assistant message to DB after stream ends (non-blocking)
        saveChatMessage(sessionId, 'assistant', fullAnswer, { toolsUsed, responseTimeMs: elapsed }, userInfo);

    } catch (err) {
        console.error('Agent Stream Error:', err.message);
        if (res.headersSent) {
            res.write(`data: ${JSON.stringify({ error: 'Stream interrupted. Please try again.' })}\n\n`);
            res.end();
        } else {
            next(err);
        }
    }
});

// ==========================================
// GET /chat/history — Fetch past session messages
// ==========================================

router.get('/chat/history', async (req, res) => {
    try {
        const { sessionId } = req.query;
        if (!sessionId) return res.json({ messages: [] });

        const messages = await prisma.chatMessage.findMany({
            where: { sessionId },
            orderBy: { createdAt: 'asc' },
            take: 50,
        });

        const formatted = messages.map(m => ({
            role: m.role,
            content: m.content,
        }));

        res.json({ messages: formatted });
    } catch (err) {
        console.error('Error fetching chat history:', err);
        res.status(500).json({ error: 'Failed to fetch history' });
    }
});

// ==========================================
// GET /suggestions — Suggested questions (updated for agent capabilities)
// ==========================================

router.get('/suggestions', (req, res) => {
    res.json({
        suggestions: [
            'What services do you provide?',
            'Show me available courses',
            'Are there any career openings?',
            'How can I contact you?',
            'What makes ASSETMAGNETS unique?',
        ],
    });
});

// ==========================================
// GET /chat-health — Health check
// ==========================================

router.get('/chat-health', (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Pragma', 'no-cache');

    res.json({
        status: 'ok',
        chunks: getChunkCount(),
        uptime: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
        mode: 'LangGraph Agent (Tools + RAG)',
        engine: 'langchain + langgraph',
        tools: [
            'search_knowledge_base',
            'list_courses',
            'list_jobs',
            'lookup_enrollments',
            'check_application_status',
        ],
    });
});

export default router;
