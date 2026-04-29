import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default {
    // LLM Settings
    groqApiKey: process.env.XAI_API_KEY,
    modelName: 'llama-3.3-70b-versatile',
    fallbackModel: 'llama-3.1-8b-instant',

    // Knowledge Base
    vectorStorePath: path.join(__dirname, '../data/vector_store.json'),
    
    // Website Identity
    websiteUrl: process.env.TARGET_URL || 'https://www.assetmagnets.com/',
    companyName: 'ASSETMAGNETS',
};
