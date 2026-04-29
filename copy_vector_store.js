// Script to copy the real vector store from the original chatbot project
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const source = 'E:\\AI AGENT FULL COURSE\\Chat_Bot\\data\\vector_store.json';
const dest = path.join(__dirname, 'server', 'data', 'vector_store.json');

try {
    // Ensure destination directory exists
    const destDir = path.dirname(dest);
    if (!fs.existsSync(destDir)) {
        fs.mkdirSync(destDir, { recursive: true });
    }

    // Copy the file
    fs.copyFileSync(source, dest);
    
    // Verify
    const data = JSON.parse(fs.readFileSync(dest, 'utf-8'));
    console.log(`✅ Successfully copied vector_store.json`);
    console.log(`   Chunks: ${data.length}`);
    console.log(`   Sources: ${[...new Set(data.map(d => d.source))].join(', ')}`);
    console.log(`   Total size: ${(fs.statSync(dest).size / 1024).toFixed(1)} KB`);
} catch (error) {
    console.error(`❌ Error: ${error.message}`);
    console.error(`   Make sure the source file exists at: ${source}`);
}
