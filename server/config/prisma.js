import { PrismaClient } from '@prisma/client';

const prismaClientSingleton = () => {
    const databaseUrl = process.env.DATABASE_URL || process.env.DIRECT_URL || process.env.POSTGRES_PRISMA_URL || process.env.POSTGRES_URL;
    
    if (databaseUrl) {
        return new PrismaClient({
            datasources: {
                db: {
                    url: databaseUrl,
                },
            },
        });
    }
    
    return new PrismaClient();
};

const globalForPrisma = global;

const prisma = globalForPrisma.prisma || prismaClientSingleton();

export default prisma;

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
