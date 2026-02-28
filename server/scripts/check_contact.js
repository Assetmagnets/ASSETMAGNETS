import prisma from '../config/prisma.js';

async function main() {
    try {
        const contactInfo = await prisma.contactInfo.findMany();
        console.log('Contact Info in DB:', JSON.stringify(contactInfo, null, 2));
    } catch (e) {
        console.error('Error:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
