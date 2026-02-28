import prisma from '../config/prisma.js';

const getBlogs = async (req, res) => {
    try {
        const blogs = await prisma.blogPost.findMany({
            include: { author: { select: { name: true } } }
        });
        res.json(blogs);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching blogs' });
    }
};

const getBlog = async (req, res) => {
    try {
        const blog = await prisma.blogPost.findUnique({
            where: { id: req.params.id },
            include: { author: { select: { name: true } } }
        });
        if (!blog) return res.status(404).json({ message: 'Blog not found' });
        res.json(blog);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching blog' });
    }
};

const createBlog = async (req, res) => {
    try {
        const { title, content, imageUrl } = req.body;
        // Assuming req.user.id is populated by protect middleware
        const blog = await prisma.blogPost.create({
            data: {
                title,
                content,
                imageUrl,
                authorId: req.user.id
            }
        });
        res.status(201).json(blog);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error creating blog' });
    }
};

const updateBlog = async (req, res) => {
    try {
        const { title, content, imageUrl } = req.body;
        const blog = await prisma.blogPost.update({
            where: { id: req.params.id },
            data: { title, content, imageUrl }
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
