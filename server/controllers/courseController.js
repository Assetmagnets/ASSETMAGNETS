import prisma from '../config/prisma.js';

const getCourses = async (req, res) => {
    try {
        const { includeDrafts } = req.query;
        const where = includeDrafts === 'true' ? {} : { isPublished: true };

        const courses = await prisma.course.findMany({
            where,
            include: { students: false }
        });
        res.json(courses);
    } catch (error) {
        console.error('Error fetching courses:', error);
        res.status(500).json({ message: 'Error fetching courses' });
    }
};

const getCourse = async (req, res) => {
    try {
        const course = await prisma.course.findUnique({
            where: { id: req.params.id }
        });
        if (!course) return res.status(404).json({ message: 'Course not found' });
        res.json(course);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching course' });
    }
};

const createCourse = async (req, res) => {
    try {
        const {
            title, description, short_description, price, discount_price,
            duration, level, category, thumbnail, is_published
        } = req.body;

        const course = await prisma.course.create({
            data: {
                title,
                description,
                shortDescription: short_description || '',
                price: parseFloat(price),
                discountPrice: discount_price ? parseFloat(discount_price) : null,
                duration: duration || '0 hours',
                level: level || 'BEGINNER',
                category: category || 'General',
                thumbnail,
                isPublished: is_published || false
            }
        });
        res.status(201).json(course);
    } catch (error) {
        console.error('Error creating course:', error);
        res.status(500).json({ message: 'Error creating course' });
    }
};

const updateCourse = async (req, res) => {
    try {
        const {
            title, description, short_description, price, discount_price,
            duration, level, category, thumbnail, is_published
        } = req.body;

        const course = await prisma.course.update({
            where: { id: req.params.id },
            data: {
                title,
                description,
                shortDescription: short_description,
                price: parseFloat(price),
                discountPrice: discount_price ? parseFloat(discount_price) : null,
                duration,
                level,
                category,
                thumbnail,
                isPublished: is_published
            }
        });
        res.json(course);
    } catch (error) {
        console.error('Error updating course:', error);
        res.status(500).json({ message: 'Error updating course' });
    }
};

const deleteCourse = async (req, res) => {
    try {
        await prisma.course.delete({ where: { id: req.params.id } });
        res.json({ message: 'Course deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting course' });
    }
};

export { getCourses, getCourse, createCourse, updateCourse, deleteCourse };
