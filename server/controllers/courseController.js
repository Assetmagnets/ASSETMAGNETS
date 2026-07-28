import prisma from '../config/prisma.js';

const getCourses = async (req, res) => {
    try {
        const { includeDrafts } = req.query;
        const where = includeDrafts === 'true' ? {} : { isPublished: true };

        const courses = await prisma.course.findMany({
            where,
            include: { students: false }
        });
        res.json({ success: true, message: 'Courses fetched', data: courses });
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
        if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
        res.json({ success: true, message: 'Course fetched', data: course });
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
        res.status(201).json({ success: true, message: 'Course created successfully', data: course });
    } catch (error) {
        console.error('Error creating course:', error);
        res.status(500).json({ success: false, message: 'Error creating course' });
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
        res.json({ success: true, message: 'Course updated successfully', data: course });
    } catch (error) {
        console.error('Error updating course:', error);
        res.status(500).json({ success: false, message: 'Error updating course' });
    }
};

const deleteCourse = async (req, res) => {        
    try {
        await prisma.course.delete({ where: { id: req.params.id } });
        res.json({ success: true, message: 'Course deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error deleting course' });
    }
};

const enrollCourse = async (req, res) => {
    try {
        const { id: courseId } = req.params;
        const studentId = req.user.userId; // Provided by authenticateUser middleware

        // 1. Check if course exists
        const course = await prisma.course.findUnique({
            where: { id: courseId }
        });

        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        // 🛡️ SECURITY: Prevent free enrollment in paid courses
        const effectivePrice = course.discountPrice !== null ? course.discountPrice : course.price;
        if (effectivePrice > 0) {
            return res.status(403).json({ message: 'This course requires payment. Please use the checkout process.' });
        }

        // 2. Check if already enrolled
        const existingEnrollment = await prisma.courseEnrollment.findUnique({
            where: {
                courseId_studentId: {
                    courseId,
                    studentId
                }
            }
        });

        if (existingEnrollment) {
            return res.status(400).json({ message: 'You are already enrolled in this course' });
        }

        // 3. Create enrollment and update count
        const enrollment = await prisma.$transaction([
            prisma.courseEnrollment.create({
                data: {
                    courseId,
                    studentId
                }
            }),
            prisma.course.update({
                where: { id: courseId },
                data: {
                    enrollmentCount: {
                        increment: 1
                    }
                }
            })
        ]);

        res.status(201).json({ 
            success: true, 
            message: 'Successfully enrolled in course',
            enrollment: enrollment[0] 
        });
    } catch (error) {
        console.error('Error enrolling in course:', error);
        res.status(500).json({ message: 'Error enrolling in course' });
    }
};

export { getCourses, getCourse, createCourse, updateCourse, deleteCourse, enrollCourse };
