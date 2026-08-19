import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default {
    // LLM Settings
    groqApiKey: process.env.XAI_API_KEY,
    modelName: 'openai/gpt-oss-120b',
    fallbackModel: 'openai/gpt-oss-20b',

    // Knowledge Base
    vectorStorePath: path.join(__dirname, '../data/vector_store.json'),
    
    // Website Identity
    websiteUrl: process.env.TARGET_URL || 'https://www.assetmagnets.com/',
    companyName: 'ASSETMAGNETS',
};
