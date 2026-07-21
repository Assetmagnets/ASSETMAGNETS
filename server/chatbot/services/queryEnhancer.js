import config from '../config.js';

// Common stop words to filter out from keyword matching
const STOP_WORDS = new Set([
    'what', 'which', 'where', 'when', 'how', 'who', 'whom', 'whose',
    'this', 'that', 'these', 'those', 'the', 'and', 'but', 'for',
    'are', 'was', 'were', 'been', 'being', 'have', 'has', 'had',
    'does', 'did', 'will', 'would', 'shall', 'should', 'may', 'might',
    'can', 'could', 'not', 'nor', 'too', 'very', 'just', 'about',
    'your', 'you', 'they', 'them', 'their', 'our', 'its', 'his', 'her',
    'with', 'from', 'into', 'than', 'then', 'also', 'some', 'any',
    'all', 'each', 'every', 'both', 'few', 'more', 'most', 'other',
    'tell', 'give', 'show', 'please', 'help', 'want', 'need', 'like',
    'know', 'think', 'make', 'take', 'come', 'find', 'get', 'let',
]);

/**
 * Enhances the raw user query for better embedding search.
 * Expands abbreviations, adds synonyms, and cleans noise.
 */
export function enhanceQuery(message, history = []) {
    let query = message.toLowerCase().trim();

    // Expand common shorthand & synonyms — use word-boundary matching
    // to prevent false matches (e.g., "ai" shouldn't match inside "training")
    const expansions = [
        { pattern: /\bai\b/i, expansion: 'artificial intelligence AI' },
        { pattern: /\bml\b/i, expansion: 'machine learning ML' },
        { pattern: /\bnlp\b/i, expansion: 'natural language processing NLP' },
        { pattern: /\bcv\b/i, expansion: 'computer vision CV' },
        { pattern: /\bpos\b/i, expansion: 'point of sale POS billing' },
        { pattern: /\berp\b/i, expansion: 'enterprise resource planning ERP software' },
        { pattern: /\bseo\b/i, expansion: 'search engine optimization SEO marketing' },
        { pattern: /\bsmm\b/i, expansion: 'social media marketing SMM' },
        { pattern: /\bpric(?:e|ing)\b/i, expansion: 'price cost pricing plan' },
        { pattern: /\bcost\b/i, expansion: 'price cost pricing plan' },
        { pattern: /\bfee\b/i, expansion: 'price cost pricing fee plan' },
        { pattern: /\bhir(?:e|ing)\b/i, expansion: 'career job hiring vacancy opening' },
        { pattern: /\bvacanc(?:y|ies)\b/i, expansion: 'career job hiring vacancy opening' },
        { pattern: /\bopening\b/i, expansion: 'career job hiring vacancy opening' },
        { pattern: /\benroll\b/i, expansion: 'enroll enrollment register course' },
        { pattern: /\bregister\b/i, expansion: 'enroll enrollment register sign up' },
        { pattern: /\blearn\b/i, expansion: 'course training learn education' },
        { pattern: /\btraining\b/i, expansion: 'course training learn education' },
        { pattern: /\bteam\b/i, expansion: 'team members leadership about' },
        { pattern: /\bfounder\b/i, expansion: 'team members leadership founder about' },
        { pattern: /\bchatbot\b/i, expansion: 'AI chatbot virtual assistant conversational' },
        { pattern: /\bwebsite\b/i, expansion: 'web design website development' },
        { pattern: /\bapp\b/i, expansion: 'application mobile app software development' },
    ];

    for (const { pattern, expansion } of expansions) {
        if (pattern.test(query)) {
            query = `${query} ${expansion}`;
            break; // Only expand the first match to avoid noise
        }
    }

    // Add context from recent chat history (last 2 messages)
    if (history.length > 0) {
        const recentContext = history
            .slice(-2)
            .filter(m => m.role === 'user')
            .map(m => m.content)
            .join(' ');
        
        if (recentContext) {
            // Extract meaningful words from history
            const historyWords = recentContext
                .toLowerCase()
                .replace(/[^a-z0-9\s]/g, '')
                .split(/\s+/)
                .filter(w => w.length >= 4 && !STOP_WORDS.has(w))
                .slice(0, 3); // Take max 3 context words

            if (historyWords.length > 0) {
                query = `${query} ${historyWords.join(' ')}`;
            }
        }
    }

    return query;
}

/**
 * Detects the most likely target page based on the user's message.
 * Used to boost relevance of chunks from the same page.
 * Returns null for generic/greeting queries so ALL context is sent.
 */
export function detectTargetPage(message) {
    const lower = message.toLowerCase();

    // Skip page detection for greetings & generic queries — send full context
    const genericPatterns = /^(hi|hello|hey|greetings|good\s*(morning|afternoon|evening)|thanks|thank\s*you|bye|goodbye|ok|okay|yes|no|sure|help|what can you|tell me about yourself)/i;
    if (genericPatterns.test(lower.trim())) {
        return null; // Full context will be sent
    }

    const pageRules = [
        { 
            keywords: ['service', 'provide', 'offer', 'solution', 'web design', 'graphic', 
                        'restaurant', 'billing', 'erp', 'software', 'chatbot', 'virtual assistant', 
                        'computer vision', 'nlp', 'analytics', 'strategy', 'social media', 
                        'facebook', 'instagram', 'youtube', 'thumbnail', 'seo', 'marketing', 
                        'ngo', 'real estate', 'ecommerce', 'shopping', 'machine learning',
                        'data analytics', 'ai chatbot', 'pos', 'web development', 'app development'], 
            page: '/services' 
        },
        { 
            keywords: ['course', 'learn', 'training', 'education', 'enroll', 'student', 
                        'certification', 'class', 'lesson', 'module', 'curriculum', 'syllabus',
                        'batch', 'duration', 'certificate'], 
            page: '/courses' 
        },
        { 
            keywords: ['contact', 'reach', 'email', 'phone', 'call', 'address', 'location', 
                        'office', 'visit', 'map', 'direction', 'enquiry', 'inquiry'], 
            page: '/contact' 
        },
        { 
            keywords: ['career', 'job', 'hiring', 'vacancy', 'opening', 'apply', 'resume', 
                        'position', 'work with', 'join', 'internship', 'fresher'], 
            page: '/careers' 
        },
        { 
            keywords: ['about', 'company', 'team', 'founder', 'history', 'mission', 'vision', 
                        'story', 'who are', 'background', 'values', 'established', 'started'], 
            page: '/about' 
        },
        { keywords: ['blog', 'article', 'post', 'news', 'read', 'insight'], page: '/blog' },
        { keywords: ['product', 'tool', 'platform', 'saas'], page: '/products' },
        { keywords: ['testimonial', 'review', 'feedback', 'client say', 'customer say'], page: '/' },
    ];

    // Score each page rule and return the best match
    let bestPage = null;
    let bestScore = 0;

    for (const rule of pageRules) {
        const score = rule.keywords.filter(kw => lower.includes(kw)).length;
        if (score > bestScore) {
            bestScore = score;
            bestPage = rule.page;
        }
    }

    // Only return a target page if we have reasonable confidence (2+ keyword matches)
    // For single-keyword matches, still send full context for better answers
    return bestScore >= 2 ? bestPage : null;
}
