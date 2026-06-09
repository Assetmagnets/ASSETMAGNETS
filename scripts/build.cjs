const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const clientDir = path.join(rootDir, 'client');
const clientDistDir = path.join(clientDir, 'dist');
const rootDistDir = path.join(rootDir, 'dist');

console.log('🚀 Starting Vercel Build Script...');

// 0. Generate Prisma Client
console.log('🛡️ Generating Prisma Client...');
try {
    execSync('npx prisma generate --schema=./server/prisma/schema.prisma', { stdio: 'inherit' });
} catch (error) {
    console.error('❌ Prisma generation failed!');
    process.exit(1);
}

// 0.5 Push schema changes to production database
console.log('📦 Pushing Prisma schema to database...');
try {
    execSync('npx prisma db push --schema=./server/prisma/schema.prisma --skip-generate --accept-data-loss', { stdio: 'inherit' });
    console.log('✅ Database schema synced!');
} catch (error) {
    console.warn('⚠️ Prisma db push skipped or failed (may not have DATABASE_URL at build time):', error.message);
}

// 1. Build Client
console.log('📦 Building Client...');
try {
    execSync('npm install && npm run build', { cwd: clientDir, stdio: 'inherit' });
} catch (error) {
    console.error('❌ Client build failed!');
    process.exit(1);
}

// 2. Prepare Root Dist
console.log('🧹 Cleaning root dist...');
if (fs.existsSync(rootDistDir)) {
    fs.rmSync(rootDistDir, { recursive: true, force: true });
}

// 3. Move Client Dist to Root Dist
console.log('🚚 Moving client build to root...');
try {
    // On Vercel (Linux) or local (Windows), fs.renameSync handles cross-device moves poorly, so we copy then delete if needed
    // But since it's likely same partition, rename might work. To be safe, we use cp -r equivalent.

    // Actually, simple rename is best first attempt.
    try {
        fs.renameSync(clientDistDir, rootDistDir);
    } catch (err) {
        // Fallback for cross-device link error
        console.log('ℹ️ Rename failed, attempting recursive copy...');
        fs.cpSync(clientDistDir, rootDistDir, { recursive: true });
        fs.rmSync(clientDistDir, { recursive: true, force: true });
    }
} catch (error) {
    console.error('❌ Failed to move dist folder:', error);
    process.exit(1);
}

console.log('✅ Build Complete! dist folder is ready at root.');
