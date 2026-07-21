import { readFileSync, existsSync } from 'fs';
import config from '../config.js';

let knowledgeBase = [];

/**
 * Load the knowledge base from vector_store.json.
 * Extracts only the text and source fields (embeddings are not needed
 * since we send all content as context to the LLM for small knowledge bases).
 */
export function loadVectorStore() {
    if (!existsSync(config.vectorStorePath)) {
        console.error(`❌ ${config.vectorStorePath} not found!`);
        return 0;
    }
    const raw = readFileSync(config.vectorStorePath, 'utf-8');
    const data = JSON.parse(raw);
    
    // Extract only text and source — embeddings are not needed for Vercel deployment
    knowledgeBase = data.map(item => ({
        text: item.text,
        source: item.source || 'unknown',
    }));

    console.log(`📚 Knowledge base loaded: ${knowledgeBase.length} chunks`);
    return knowledgeBase.length;
}

/**
 * Format all context with clear source labels for the LLM.
 * Groups content by page and adds clear section markers.
 */
function formatContextForLLM(chunks) {
    // Group chunks by source page
    const grouped = {};
    for (const chunk of chunks) {
        const source = chunk.source || '/';
        if (!grouped[source]) grouped[source] = [];
        grouped[source].push(chunk.text);
    }

    // Format with clear section markers for each page
    const sourceLabels = {
        '/': 'HOME PAGE',
        '/about': 'ABOUT US PAGE',
        '/services': 'SERVICES PAGE',
        '/courses': 'COURSES PAGE',
        '/contact': 'CONTACT PAGE',
        '/careers': 'CAREERS PAGE',
        '/blog': 'BLOG PAGE',
        '/products': 'PRODUCTS PAGE',
    };

    const sections = [];
    for (const [source, texts] of Object.entries(grouped)) {
        const label = sourceLabels[source] || `PAGE: ${source}`;
        sections.push(`=== ${label} (${source}) ===\n${texts.join('\n')}`);
    }

    return sections.join('\n\n');
}

/**
 * Get ALL knowledge base content as formatted context.
 * Since the knowledge base is small (~9 pages), we send everything to the LLM
 * and let it find the relevant information. This is far more reliable than
 * vector search for small datasets and eliminates the need for @xenova/transformers.
 */
export function getAllContext() {
    return formatContextForLLM(knowledgeBase);
}

/**
 * Get all unique source pages in the knowledge base.
 */
export function getAllSources() {
    return [...new Set(knowledgeBase.map(item => item.source))];
}

/**
 * Get context filtered by a specific target page (optional optimization).
 * If targetPage is specified, prioritize that page's content first.
 */
export function getContextForQuery(targetPage = null) {
    if (!targetPage) {
        return {
            context: getAllContext(),
            sources: getAllSources(),
        };
    }

    // Put the target page content first, then the rest
    const targetChunks = knowledgeBase.filter(item => item.source === targetPage);
    const otherChunks = knowledgeBase.filter(item => item.source !== targetPage);
    const ordered = [...targetChunks, ...otherChunks];

    return {
        context: formatContextForLLM(ordered),
        sources: [...new Set(ordered.map(item => item.source))],
    };
}

export function getChunkCount() {
    return knowledgeBase.length;
}

// Auto-load on Vercel cold start
loadVectorStore();
