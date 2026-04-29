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

    // Expand common shorthand & synonyms
    const expansions = {
        'ai': 'artificial intelligence AI',
        'ml': 'machine learning ML',
        'nlp': 'natural language processing NLP',
        'cv': 'computer vision CV',
        'pos': 'point of sale POS billing',
        'erp': 'enterprise resource planning ERP software',
        'seo': 'search engine optimization SEO marketing',
        'smm': 'social media marketing SMM',
        'price': 'price cost pricing plan',
        'pricing': 'price cost pricing plan',
        'cost': 'price cost pricing plan',
        'fee': 'price cost pricing fee plan',
        'hire': 'career job hiring vacancy opening',
        'hiring': 'career job hiring vacancy opening',
        'vacancy': 'career job hiring vacancy opening',
        'opening': 'career job hiring vacancy opening',
        'enroll': 'enroll enrollment register course',
        'register': 'enroll enrollment register sign up',
        'learn': 'course training learn education',
        'training': 'course training learn education',
        'team': 'team members leadership about',
        'founder': 'team members leadership founder about',
    };

    for (const [key, expansion] of Object.entries(expansions)) {
        if (query.includes(key)) {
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
 */
export function detectTargetPage(message) {
    const lower = message.toLowerCase();

    const pageRules = [
        { keywords: ['service', 'provide', 'offer', 'solution', 'web design', 'graphic', 'restaurant', 'billing', 'erp', 'software', 'chatbot', 'virtual assistant', 'computer vision', 'nlp', 'analytics', 'strategy', 'social media', 'facebook', 'instagram', 'youtube', 'thumbnail', 'seo', 'marketing', 'ngo', 'real estate', 'ecommerce', 'shopping'], page: '/services' },
        { keywords: ['course', 'learn', 'training', 'education', 'enroll', 'student', 'certification', 'class', 'lesson', 'module', 'curriculum'], page: '/courses' },
        { keywords: ['contact', 'reach', 'email', 'phone', 'call', 'address', 'location', 'office', 'visit', 'map', 'direction'], page: '/contact' },
        { keywords: ['career', 'job', 'hiring', 'vacancy', 'opening', 'apply', 'resume', 'position', 'work with', 'join'], page: '/careers' },
        { keywords: ['about', 'company', 'team', 'founder', 'history', 'mission', 'vision', 'story', 'who are', 'background', 'values'], page: '/about' },
        { keywords: ['blog', 'article', 'post', 'news', 'read', 'insight'], page: '/blog' },
        { keywords: ['product', 'tool', 'app', 'platform'], page: '/products' },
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

    return bestPage;
}
