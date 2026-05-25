import prisma from './config/prisma.js';

async function main() {
    try {
        console.log("Connecting to database...");
        await prisma.$connect();
        console.log("Successfully connected to database!");

        const usersCount = await prisma.user.count();
        console.log(`Total users in DB: ${usersCount}`);

        const users = await prisma.user.findMany({
            take: 5,
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                createdAt: true
            }
        });
        console.log("First 5 users:");
        console.log(JSON.stringify(users, null, 2));

    } catch (err) {
        console.error("Database query failed:");
        console.error(err);
    } finally {
        await prisma.$disconnect();
    }
}

main();
