import prisma from '../config/prisma.js';

const getBlogs = async (req, res) => {
    try {
        const blogs = await prisma.blogPost.findMany({
            orderBy: { createdAt: 'desc' }
        });
        res.json({ success: true, message: 'Blogs fetched successfully', data: blogs });
    } catch (error) {
        console.error('Error fetching blogs:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch blogs' });
    }
};

const getBlog = async (req, res) => {
    try {
        const { idOrSlug } = req.params;

        const blog = await prisma.blogPost.findFirst({
            where: {
                OR: [
                    { id: idOrSlug },
                    { slug: idOrSlug }
                ]
            }
        });

        if (!blog) {
            return res.status(404).json({ success: false, message: 'Blog post not found' });
        }

        res.json({ success: true, message: 'Blog fetched successfully', data: blog });
    } catch (error) {
        console.error('Error fetching blog post:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch blog post' });
    }
};

const createBlog = async (req, res) => {
    try {
        const { title, content, excerpt, author, category, readTime } = req.body;
        let image = req.body.image || null;

        if (req.file) {
            const b64 = req.file.buffer.toString('base64');
            image = `data:${req.file.mimetype};base64,${b64}`;
        }

        if (!title || !content || !excerpt || !author || !category || !readTime) {
            return res.status(400).json({ 
                success: false, 
                message: 'Missing required fields: title, content, excerpt, author, category, readTime are required' 
            });
        }

        // Generate slug from title
        const slug = title
            .toLowerCase()
            .trim()
            .replace(/[^\w\s-]/g, '')
            .replace(/[\s_-]+/g, '-')
            .replace(/^-+|-+$/g, '');

        const newBlog = await prisma.blogPost.create({
            data: {
                title,
                slug: `${slug}-${Date.now().toString().slice(-4)}`,
                content,
                excerpt,
                author,
                category,
                image,
                readTime,
                isPublished: true
            }
        });

        res.status(201).json({ success: true, message: 'Blog post created successfully', data: newBlog });
    } catch (error) {
        console.error('Error creating blog post:', error);
        res.status(500).json({ success: false, message: 'Failed to create blog post' });
    }
};

const updateBlog = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, content, excerpt, author, category, readTime, isPublished } = req.body;
        let image = req.body.image;

        if (req.file) {
            const b64 = req.file.buffer.toString('base64');
            image = `data:${req.file.mimetype};base64,${b64}`;
        }

        const updatedBlog = await prisma.blogPost.update({
            where: { id },
            data: {
                title,
                content,
                excerpt,
                author,
                category,
                image,
                readTime,
                isPublished: isPublished === 'true' || isPublished === true
            }
        });

        res.json({ success: true, message: 'Blog post updated successfully', data: updatedBlog });
    } catch (error) {
        console.error('Error updating blog post:', error);
        res.status(500).json({ success: false, message: 'Failed to update blog post' });
    }
};

const deleteBlog = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.blogPost.delete({ where: { id } });
        res.json({ success: true, message: 'Blog post deleted successfully' });
    } catch (error) {
        console.error('Error deleting blog post:', error);
        res.status(500).json({ success: false, message: 'Failed to delete blog post' });
    }
};

export { getBlogs, getBlog, createBlog, updateBlog, deleteBlog };
