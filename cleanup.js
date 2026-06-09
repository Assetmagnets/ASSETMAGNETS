import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filesToDelete = [
  'client/src/pages/CourseDetailPage.tsx',
  'client/src/pages/JobDetailPage.tsx',
  'client/src/pages/ForgotPasswordPage.tsx',
  'client/src/components/layout/MinimalAppRouter.tsx',
  'client/src/hooks/useDebounce.ts',
  'client/src/hooks/useLocalStorage.ts',
  'client/src/lib/prisma.js',
  'client/src/utils/markdown.ts',
  'client/src/assets/react.svg',
  'server/routes/chatRoutes.js',
  'server/services/embedding.js',
  'server/services/llm.js',
  'server/services/queryEnhancer.js',
  'server/services/vectorStore.js'
];

console.log('🧹 Starting cleanup process...');

filesToDelete.forEach(filePath => {
  const fullPath = path.join(__dirname, filePath);
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
      console.log(`✅ Deleted: ${filePath}`);
    } catch (err) {
      console.error(`❌ Failed to delete ${filePath}:`, err.message);
    }
  } else {
    console.log(`⚠️ Skipped (not found): ${filePath}`);
  }
});

// Try to delete the client lib directory if it's empty
const libDir = path.join(__dirname, 'client/src/lib');
if (fs.existsSync(libDir)) {
  try {
    const files = fs.readdirSync(libDir);
    if (files.length === 0) {
      fs.rmdirSync(libDir);
      console.log(`✅ Deleted empty folder: client/src/lib`);
    } else {
      console.log(`⚠️ Skipped folder (not empty): client/src/lib`);
    }
  } catch (err) {
    console.error(`❌ Failed to delete folder client/src/lib:`, err.message);
  }
}

console.log('🎉 Cleanup complete!');
