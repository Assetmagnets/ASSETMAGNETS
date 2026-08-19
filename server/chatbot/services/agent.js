/**
 * LangGraph Agent — The core of the upgraded chatbot.
 * 
 * This creates a stateful, multi-step agent that can:
 * 1. Search the knowledge base (RAG)
 * 2. Query the database for real user data (enrollments, applications)
 * 3. List courses and jobs from the live database
 * 4. Decide whether to use tools or respond directly
 * 
 * Architecture:
 *   User Message → Agent Node → (decides) → Tool Node → Agent Node → Response
 *                      ↑                                    |
 *                      └────────── loop if more tools ──────┘
 */
import { StateGraph, MessagesAnnotation, Annotation, END } from '@langchain/langgraph';
import { ChatOpenAI } from '@langchain/openai';
import { ToolNode } from '@langchain/langgraph/prebuilt';
import { tool } from '@langchain/core/tools';
import { HumanMessage, AIMessage } from '@langchain/core/messages';
import { z } from 'zod';
import prisma from '../../config/prisma.js';
import { getContextForQuery } from './vectorStore.js';
import { detectTargetPage } from './queryEnhancer.js';
import config from '../config.js';

// ==========================================
// 1. LLM INSTANCE (via Groq's OpenAI-compatible endpoint)
// ==========================================

const llm = new ChatOpenAI({
    openAIApiKey: config.groqApiKey,
    modelName: config.modelName,
    temperature: 0.3,
    maxTokens: 2048,
    configuration: {
        baseURL: 'https://api.groq.com/openai/v1',
    },
});

const fallbackLLM = new ChatOpenAI({
    openAIApiKey: config.groqApiKey,
    modelName: config.fallbackModel,
    temperature: 0.3,
    maxTokens: 2048,
    configuration: {
        baseURL: 'https://api.groq.com/openai/v1',
    },
});

// ==========================================
// 2. TOOLS — What the chatbot can DO
// ==========================================

/**
 * Tool 1: Search the company knowledge base.
 * Uses the existing vector_store.json data with page-based filtering.
 * OPTIMIZED: Sends only the relevant page content instead of dumping everything.
 */
const searchKnowledgeBase = tool(
    async ({ query }) => {
        try {
            const targetPage = detectTargetPage(query);
            const { context, sources } = getContextForQuery(targetPage);
            
            // If a specific page was detected, only send that page's content
            // to save tokens and reduce latency.
            // If no page was detected (generic query), send all but cap at 4000 chars
            const maxLength = targetPage ? 6000 : 4000;
            const truncated = context.length > maxLength 
                ? context.substring(0, maxLength) + '\n\n[... truncated for brevity]'
                : context;
            
            return `📄 Sources: ${sources.join(', ')}\n\n${truncated}`;
        } catch (error) {
            return `Error searching knowledge base: ${error.message}`;
        }
    },
    {
        name: 'search_knowledge_base',
        description: 'Search ASSETMAGNETS website content including services, courses, about page, contact info, FAQs, blog posts, and products. Use this for any general company information question.',
        schema: z.object({
            query: z.string().describe('The search query about ASSETMAGNETS'),
        }),
    }
);

/**
 * Tool 2: List available courses from the live database.
 */
const listCourses = tool(
    async ({ category, level }) => {
        try {
            const where = { isPublished: true };
            if (category) where.category = { contains: category, mode: 'insensitive' };
            if (level) where.level = level.toUpperCase();

            const courses = await prisma.course.findMany({
                where,
                select: {
                    title: true,
                    shortDescription: true,
                    price: true,
                    discountPrice: true,
                    level: true,
                    duration: true,
                    category: true,
                    rating: true,
                    enrollmentCount: true,
                },
                orderBy: { enrollmentCount: 'desc' },
                take: 10,
            });

            if (courses.length === 0) {
                return 'No courses found matching your criteria.';
            }

            return courses.map(c => {
                const price = c.discountPrice !== null ? `~~₹${c.price}~~ ₹${c.discountPrice}` : `₹${c.price}`;
                return `• **${c.title}** — ${price} | ${c.level} | ${c.duration} | ⭐ ${c.rating} | ${c.enrollmentCount} enrolled\n  ${c.shortDescription}`;
            }).join('\n\n');
        } catch (error) {
            return `Error fetching courses: ${error.message}`;
        }
    },
    {
        name: 'list_courses',
        description: 'List available training courses from the ASSETMAGNETS platform. Can filter by category (e.g., "AI", "Web Development") or level (BEGINNER, INTERMEDIATE, ADVANCED). Returns real-time data from the database.',
        schema: z.object({
            category: z.string().optional().describe('Course category to filter by'),
            level: z.string().optional().describe('Course level: BEGINNER, INTERMEDIATE, or ADVANCED'),
        }),
    }
);

/**
 * Tool 3: List open job positions from the live database.
 */
const listJobs = tool(
    async ({ department, type }) => {
        try {
            const where = { isActive: true };
            if (department) where.department = { contains: department, mode: 'insensitive' };
            if (type) where.type = type.toUpperCase().replace(' ', '_');

            const jobs = await prisma.job.findMany({
                where,
                select: {
                    title: true,
                    type: true,
                    location: true,
                    department: true,
                    experience: true,
                    salaryMin: true,
                    salaryMax: true,
                    salaryCurrency: true,
                    deadline: true,
                },
                orderBy: { createdAt: 'desc' },
                take: 10,
            });

            if (jobs.length === 0) {
                return 'No open positions at this time. Check back soon or follow us for updates!';
            }

            return jobs.map(j => {
                const salary = j.salaryMin && j.salaryMax 
                    ? `${j.salaryCurrency} ${j.salaryMin.toLocaleString()} - ${j.salaryMax.toLocaleString()}`
                    : 'Competitive';
                const deadline = j.deadline 
                    ? `Apply by: ${new Date(j.deadline).toLocaleDateString()}`
                    : '';
                return `• **${j.title}** — ${j.type.replace('_', ' ')} | ${j.location}\n  Department: ${j.department} | Experience: ${j.experience} | Salary: ${salary} ${deadline}`;
            }).join('\n\n');
        } catch (error) {
            return `Error fetching jobs: ${error.message}`;
        }
    },
    {
        name: 'list_jobs',
        description: 'List open job/career positions at ASSETMAGNETS. Can filter by department or job type (FULL_TIME, PART_TIME, CONTRACT, REMOTE). Returns real-time data.',
        schema: z.object({
            department: z.string().optional().describe('Department to filter by'),
            type: z.string().optional().describe('Job type: FULL_TIME, PART_TIME, CONTRACT, or REMOTE'),
        }),
    }
);

/**
 * Tool 4: Look up a user's enrolled courses and progress.
 * Requires user email (passed from authenticated session).
 */
const lookupEnrollments = tool(
    async ({ userEmail }) => {
        try {
            const user = await prisma.user.findUnique({
                where: { email: userEmail },
                select: {
                    name: true,
                    enrollments: {
                        include: {
                            course: {
                                select: { title: true, category: true }
                            }
                        },
                        orderBy: { enrolledAt: 'desc' },
                    }
                }
            });

            if (!user) {
                return `No user found with email ${userEmail}. Please check the email or register on our platform.`;
            }

            if (user.enrollments.length === 0) {
                return `${user.name} has no course enrollments yet. Browse our courses page to find something interesting!`;
            }

            const list = user.enrollments.map(e => {
                const status = e.completedAt ? '✅ Completed' : `📊 ${e.progress}% progress`;
                return `• **${e.course.title}** (${e.course.category}) — ${status}`;
            }).join('\n');

            return `📚 **${user.name}'s Enrollments** (${user.enrollments.length} courses):\n\n${list}`;
        } catch (error) {
            return `Error looking up enrollments: ${error.message}`;
        }
    },
    {
        name: 'lookup_enrollments',
        description: 'Look up a specific user\'s course enrollments and progress by their email address. Only use when the user explicitly asks about THEIR enrollments or course progress, and you have their email.',
        schema: z.object({
            userEmail: z.string().email().describe('The email of the user to look up'),
        }),
    }
);

/**
 * Tool 5: Check a user's job application status.
 * Requires user email (passed from authenticated session).
 */
const checkApplicationStatus = tool(
    async ({ userEmail }) => {
        try {
            const user = await prisma.user.findUnique({
                where: { email: userEmail },
                select: {
                    name: true,
                    jobApplications: {
                        include: {
                            job: {
                                select: { title: true, department: true }
                            }
                        },
                        orderBy: { applied_at: 'desc' },
                    }
                }
            });

            if (!user) {
                return `No user found with email ${userEmail}.`;
            }

            if (user.jobApplications.length === 0) {
                return `${user.name} has no job applications on file. Visit our Career page to explore openings!`;
            }

            const statusEmoji = {
                PENDING: '⏳',
                REVIEWING: '🔍',
                SHORTLISTED: '⭐',
                REJECTED: '❌',
                HIRED: '🎉',
            };

            const list = user.jobApplications.map(a => {
                const emoji = statusEmoji[a.status] || '📋';
                const date = new Date(a.applied_at).toLocaleDateString();
                return `• ${emoji} **${a.job.title}** (${a.job.department}) — Status: **${a.status}** | Applied: ${date}`;
            }).join('\n');

            return `💼 **${user.name}'s Applications** (${user.jobApplications.length} total):\n\n${list}`;
        } catch (error) {
            return `Error checking applications: ${error.message}`;
        }
    },
    {
        name: 'check_application_status',
        description: 'Check a user\'s job application status by their email address. Only use when the user explicitly asks about THEIR job application status, and you have their email.',
        schema: z.object({
            userEmail: z.string().email().describe('The email of the user to look up'),
        }),
    }
);

// ==========================================
// 3. LANGGRAPH STATE MACHINE
// ==========================================

const allTools = [
    searchKnowledgeBase,
    listCourses,
    listJobs,
    lookupEnrollments,
    checkApplicationStatus,
];

const toolNode = new ToolNode(allTools);
const llmWithTools = llm.bindTools(allTools);
const fallbackLLMWithTools = fallbackLLM.bindTools(allTools);

// Custom state annotation that extends MessagesAnnotation with userContext
const AgentState = Annotation.Root({
    ...MessagesAnnotation.spec,
    userContext: Annotation({
        reducer: (_, next) => next,
        default: () => 'User is not logged in (anonymous visitor).',
    }),
});

// System message for the agent
const AGENT_SYSTEM = `You are the **ASSETMAGNETS AI Assistant** — a professional, friendly customer support chatbot.

## YOUR IDENTITY
- Company: ASSETMAGNETS — AI & digital transformation company in Bhubaneswar, India.
- Contact: assetmagnets@gmail.com | +91 9777295707

## TOOL USAGE RULES
1. **Always use search_knowledge_base** for general company questions (services, about, contact info, etc.)
2. **Use list_courses** when asked about available courses, training programs, or enrollment options.
3. **Use list_jobs** when asked about career openings, job positions, or hiring.
4. **Use lookup_enrollments** ONLY when a logged-in user asks about THEIR course progress. You need their email.
5. **Use check_application_status** ONLY when a logged-in user asks about THEIR job application. You need their email.
6. For greetings (hi, hello, hey), respond directly WITHOUT calling tools.
7. For off-topic questions, politely redirect WITHOUT calling tools.

## RESPONSE FORMAT
- Use **Markdown**: bold key terms, bullet points, headings.
- Keep paragraphs to 1-3 sentences.
- End with a helpful next-step suggestion.
- Be warm, professional, and enthusiastic about the company.

## USER CONTEXT
{user_context}`;

/**
 * Agent Node — calls the LLM which decides whether to use tools.
 */
async function agentNode(state) {
    const userContext = state.userContext || 'User is not logged in (anonymous visitor).';
    
    const systemMsg = {
        role: 'system',
        content: AGENT_SYSTEM.replace('{user_context}', userContext),
    };

    try {
        const response = await llmWithTools.invoke([systemMsg, ...state.messages]);
        return { messages: [response] };
    } catch (error) {
        // Fallback on any API error (rate limit, timeout, etc.)
        console.warn('⚠️ Primary model failed, using fallback:', error.message);
        try {
            const response = await fallbackLLMWithTools.invoke([systemMsg, ...state.messages]);
            return { messages: [response] };
        } catch (fallbackError) {
            throw fallbackError;
        }
    }
}

/**
 * Conditional edge: should we call tools or finish?
 */
function shouldContinue(state) {
    const lastMessage = state.messages[state.messages.length - 1];
    
    // If the LLM wants to call tools, route to the tool node
    if (lastMessage.tool_calls && lastMessage.tool_calls.length > 0) {
        return 'tools';
    }
    
    // Otherwise, we're done
    return END;
}

// ==========================================
// 4. BUILD & COMPILE THE GRAPH
// ==========================================

/**
 * Graph flow:
 * 
 *   START → agent → (has tool calls?) → YES → tools → agent (loop back)
 *                                      → NO  → END
 */
const graphBuilder = new StateGraph(AgentState)
    .addNode('agent', agentNode)
    .addNode('tools', toolNode)
    .addEdge('__start__', 'agent')
    .addConditionalEdges('agent', shouldContinue, {
        tools: 'tools',
        [END]: END,
    })
    .addEdge('tools', 'agent');  // After tool execution, go back to agent

// Compile with recursion limit to prevent infinite tool loops
export const chatAgent = graphBuilder.compile();

// ==========================================
// 5. CONVENIENCE WRAPPERS
// ==========================================

/**
 * Convert chat history array to LangChain message objects.
 * Shared between runAgent and runAgentStream.
 */
function buildLangChainMessages(message, history, userInfo) {
    const langchainHistory = history.slice(-8).map(msg => {
        if (msg.role === 'user') return new HumanMessage(msg.content);
        return new AIMessage(msg.content);
    });

    let userMessage = message;
    if (userInfo?.email) {
        userMessage = `[Logged in as: ${userInfo.name} (${userInfo.email}), Role: ${userInfo.role}]\n\n${message}`;
    }
    langchainHistory.push(new HumanMessage(userMessage));

    const userContext = userInfo
        ? `Logged-in user: ${userInfo.name} (${userInfo.email}), Role: ${userInfo.role}. You can use their email to look up their enrollments or applications.`
        : 'User is not logged in (anonymous visitor). Do NOT use lookup_enrollments or check_application_status tools.';

    return { langchainHistory, userContext };
}

/**
 * Run the agent graph with a user message (non-streaming).
 */
export async function runAgent(message, history = [], userInfo = null) {
    const startTime = Date.now();
    const { langchainHistory, userContext } = buildLangChainMessages(message, history, userInfo);

    const result = await chatAgent.invoke(
        { messages: langchainHistory, userContext },
        { recursionLimit: 10 }
    );

    const finalMessage = result.messages[result.messages.length - 1];
    const elapsed = Date.now() - startTime;
    console.log(`⚡ Agent response in ${elapsed}ms (${result.messages.length} messages in graph)`);

    return {
        answer: finalMessage.content,
        topicsDetected: [],
        confidence: 0.9,
        needsHumanHandoff: false,
    };
}

/**
 * Stream the agent response token by token.
 */
export async function runAgentStream(message, history = [], userInfo = null) {
    const { langchainHistory, userContext } = buildLangChainMessages(message, history, userInfo);

    const stream = chatAgent.streamEvents(
        { messages: langchainHistory, userContext },
        { version: 'v2', recursionLimit: 10 }
    );

    return stream;
}
