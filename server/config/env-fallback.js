// Fallback for Vercel database environment variables
// If Vercel Postgres integration is used, map their default names to DATABASE_URL and DIRECT_URL

if (!process.env.DATABASE_URL) {
    if (process.env.POSTGRES_PRISMA_URL) {
        process.env.DATABASE_URL = process.env.POSTGRES_PRISMA_URL;
        console.log("Mapped POSTGRES_PRISMA_URL to DATABASE_URL");
    } else if (process.env.POSTGRES_URL) {
        process.env.DATABASE_URL = process.env.POSTGRES_URL;
        console.log("Mapped POSTGRES_URL to DATABASE_URL");
    } else if (process.env.DIRECT_URL) {
        process.env.DATABASE_URL = process.env.DIRECT_URL;
        console.log("Mapped DIRECT_URL to DATABASE_URL");
    }
}

if (!process.env.DIRECT_URL) {
    if (process.env.POSTGRES_URL_NON_POOLING) {
        process.env.DIRECT_URL = process.env.POSTGRES_URL_NON_POOLING;
        console.log("Mapped POSTGRES_URL_NON_POOLING to DIRECT_URL");
    } else if (process.env.DATABASE_URL) {
        process.env.DIRECT_URL = process.env.DATABASE_URL;
        console.log("Mapped DATABASE_URL to DIRECT_URL");
    }
}

if (!process.env.JWT_SECRET) {
    if (process.env.NODE_ENV === 'production') {
        console.error("FATAL ERROR: JWT_SECRET is not defined in production environment!");
        // Generate a random secret per boot so the app doesn't crash on Vercel,
        // but no pre-existing tokens (including forged ones) will validate.
        const crypto = await import('crypto');
        process.env.JWT_SECRET = crypto.randomBytes(64).toString('hex');
        console.error("⚠️ Using a random ephemeral JWT_SECRET. All users will be logged out. Set JWT_SECRET in env vars!");
    } else {
        process.env.JWT_SECRET = 'dev_only_jwt_secret_not_for_production';
        console.warn("WARNING: Using development-only JWT_SECRET. Do not use in production.");
    }
}
