/**
 * Embedding service — DISABLED for Vercel deployment.
 * 
 * The @xenova/transformers library requires downloading a ~30MB ONNX model
 * to disk at runtime, which is incompatible with Vercel's ephemeral serverless
 * functions. Since our knowledge base is small (~9 pages), we send all content
 * as context to the LLM instead of using vector similarity search.
 * 
 * This file is kept as a stub so the import in server.js doesn't break.
 */

export async function initModel() {
    console.log('ℹ️  Embedding model skipped (Vercel mode — using full-context approach)');
}

export async function embed(text) {
    // Not used in Vercel deployment
    return [];
}
