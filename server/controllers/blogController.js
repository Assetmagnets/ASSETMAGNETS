import prisma from '../config/prisma.js';

const getBlogs = async (req, res) => {
    try {
        const blogs = await prisma.blogPost.findMany({
            orderBy: { createdAt: 'desc' }
        });
        res.json(blogs);
    } catch (error) {
        console.error('Error fetching blogs:', error);
        res.status(500).json({ message: 'Error fetching blogs' });
    }
};

const getBlog = async (req, res) => {
    try {
        const blog = await prisma.blogPost.findUnique({
            where: { id: req.params.id }
        });
        if (!blog) return res.status(404).json({ message: 'Blog not found' });
        res.json(blog);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching blog' });
    }
};

const createBlog = async (req, res) => {
    try {
        const { title, content, excerpt, category, image, readTime, isPublished } = req.body;
        // Use the authenticated user's name as the author string
        const authorName = req.user.name || 'Admin';

        const blog = await prisma.blogPost.create({
            data: {
                title,
                content,
                excerpt: excerpt || title.substring(0, 150) + '...',
                author: authorName,
                category: category || 'General',
                image,
                readTime: readTime || '5 min read',
                isPublished: isPublished !== undefined ? isPublished : true
            }
        });
        res.status(201).json(blog);
    } catch (error) {
        console.error('Error creating blog:', error);
        res.status(500).json({ message: 'Error creating blog' });
    }
};

const updateBlog = async (req, res) => {
    try {
        const { title, content, excerpt, category, image, readTime, isPublished } = req.body;
        const blog = await prisma.blogPost.update({
            where: { id: req.params.id },
            data: { title, content, excerpt, category, image, readTime, isPublished }
        });
        res.json(blog);
    } catch (error) {
        res.status(500).json({ message: 'Error updating blog' });
    }
};

const deleteBlog = async (req, res) => {
    try {
        await prisma.blogPost.delete({ where: { id: req.params.id } });
        res.json({ message: 'Blog deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting blog' });
    }
};

export { getBlogs, getBlog, createBlog, updateBlog, deleteBlog };
