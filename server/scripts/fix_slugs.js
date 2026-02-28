import prisma from '../config/prisma.js';

async function main() {
    try {
        console.log('Checking for posts without slugs...');
        const blogs = await prisma.blogPost.findMany({
            where: { slug: null }
        });

        console.log(`Found ${blogs.length} posts without slugs.`);

        for (const blog of blogs) {
            // Basic slugify
            const baseSlug = blog.title
                .toLowerCase()
                .trim()
                .replace(/[^\w\s-]/g, '')
                .replace(/[\s_-]+/g, '-')
                .replace(/^-+|-+$/g, '');

            const finalSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

            await prisma.blogPost.update({
                where: { id: blog.id },
                data: { slug: finalSlug }
            });
            console.log(`Updated "${blog.title}" -> "${finalSlug}"`);
        }
    } catch (e) {
        console.error('Error:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
