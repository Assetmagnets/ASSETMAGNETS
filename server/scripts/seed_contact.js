import prisma from '../config/prisma.js';

async function main() {
    try {
        console.log('Seeding contact info...');

        // Check if data exists
        const count = await prisma.contactInfo.count();
        if (count > 0) {
            console.log('Contact info already exists. Skipping...');
            return;
        }

        const contactData = [
            {
                type: 'ADDRESS',
                title: 'Office Address',
                value: '7th Floor, DLF Cybercity, Bhubaneswar',
                icon: '📍',
                isActive: true,
                order: 1
            },
            {
                type: 'PHONE',
                title: 'Phone Number',
                value: '+91 9777295707',
                icon: '📞',
                isActive: true,
                order: 2
            },
            {
                type: 'EMAIL',
                title: 'Email Address',
                value: 'assetmagnets@gmail.com',
                icon: '✉️',
                isActive: true,
                order: 3
            },
            {
                type: 'HOURS',
                title: 'Business Hours',
                value: 'Mon-Fri: 9:00 AM - 6:00 PM PST',
                icon: '🕒',
                isActive: true,
                order: 4
            }
        ];

        for (const info of contactData) {
            await prisma.contactInfo.create({
                data: info
            });
        }

        console.log('✅ Contact info seeded successfully');

    } catch (e) {
        console.error('Error:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
