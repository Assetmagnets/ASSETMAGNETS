import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const files = [
    './chatbot/routes/chat.js',
    './chatbot/services/embedding.js',
    './chatbot/services/vectorStore.js',
    './chatbot/config.js'
];

console.log('Checking files from:', __dirname);

files.forEach(f => {
    const fullPath = path.resolve(__dirname, f);
    const exists = fs.existsSync(fullPath);
    console.log(`${f}: ${exists ? 'EXISTS' : 'MISSING'} (${fullPath})`);
});
