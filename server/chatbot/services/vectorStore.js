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
 * Get ALL knowledge base content as context.
 * Since the knowledge base is small (~9 pages), we send everything to the LLM
 * and let it find the relevant information. This is far more reliable than
 * vector search for small datasets and eliminates the need for @xenova/transformers.
 */
export function getAllContext() {
    return knowledgeBase.map(item => item.text).join('\n\n');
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
        context: ordered.map(item => item.text).join('\n\n'),
        sources: [...new Set(ordered.map(item => item.source))],
    };
}

export function getChunkCount() {
    return knowledgeBase.length;
}
