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
    process.env.JWT_SECRET = 'fallback_jwt_secret_change_me_in_production';
    console.log("Mapped fallback JWT_SECRET");
}
