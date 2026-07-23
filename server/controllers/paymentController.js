import Razorpay from 'razorpay';
import crypto from 'crypto';
import prisma from '../config/prisma.js';
import { sendPurchaseSuccessEmail } from '../services/emailService.js';

export const createOrder = async (req, res) => {
    try {
        const { courseId } = req.body;
        const course = await prisma.course.findUnique({ where: { id: courseId } });
        
        if (!course) return res.status(404).json({ message: 'Course not found' });
        
        const price = course.discountPrice ? course.discountPrice : course.price;
        
        if (price === 0) {
            return res.status(400).json({ message: 'Course is free, use the regular enroll endpoint' });
        }

        const razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID || 'dummy_key_change_me',
            key_secret: process.env.RAZORPAY_KEY_SECRET || 'dummy_secret_change_me'
        });

        const studentId = req.user.userId;
        const options = {
            amount: price * 100, // amount in smallest currency unit (paise)
            currency: "INR",
            receipt: `rcpt_${courseId.substring(0,8)}_${Date.now()}`,
            notes: { courseId, studentId }
        };

        const order = await razorpay.orders.create(options);
        res.json({ success: true, order, key_id: process.env.RAZORPAY_KEY_ID });
    } catch (error) {
        console.error('Error creating razorpay order:', error);
        res.status(500).json({ message: 'Failed to create payment order' });
    }
};

export const verifyPayment = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            courseId
        } = req.body;
        
        const studentId = req.user.userId;

        const sign = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSign = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || 'dummy_secret_change_me')
            .update(sign.toString())
            .digest("hex");

        if (razorpay_signature === expectedSign) {
            // Payment signature is valid, now verify it belongs to the correct course
            const razorpay = new Razorpay({
                key_id: process.env.RAZORPAY_KEY_ID || 'dummy_key_change_me',
                key_secret: process.env.RAZORPAY_KEY_SECRET || 'dummy_secret_change_me'
            });

            const order = await razorpay.orders.fetch(razorpay_order_id);
            if (!order || !order.notes || order.notes.courseId !== courseId) {
                return res.status(400).json({ message: 'Payment order does not match the requested course.' });
            }

            if (order.notes.studentId !== studentId) {
                return res.status(403).json({ message: 'Payment order does not belong to the current user. Fraud detected.' });
            }

            // Payment is fully verified
            const existing = await prisma.courseEnrollment.findUnique({
                where: { courseId_studentId: { courseId, studentId } }
            });
            
            if (existing) {
                 return res.status(400).json({ message: 'You are already enrolled in this course' });
            }
            
            const enrollment = await prisma.$transaction([
                prisma.courseEnrollment.create({
                    data: { courseId, studentId }
                }),
                prisma.course.update({
                    where: { id: courseId },
                    data: { enrollmentCount: { increment: 1 } }
                })
            ]);
            
            // Fetch User and Course details for email notification
            try {
                const user = await prisma.user.findUnique({ where: { id: studentId } });
                const course = await prisma.course.findUnique({ where: { id: courseId } });
                
                // Send Email asynchronously so it doesn't block the API response
                if (user && course) {
                    sendPurchaseSuccessEmail(user.email, user.name || 'Student', course.title).catch(err => {
                        console.error('Failed to send background email:', err);
                    });
                }
            } catch (emailDataErr) {
                console.error('Error fetching data for success email:', emailDataErr);
            }
            
            return res.status(200).json({ 
                success: true, 
                message: 'Payment verified and enrolled successfully.', 
                enrollment: enrollment[0] 
            });
        } else {
            return res.status(400).json({ message: 'Invalid payment signature' });
        }
    } catch (error) {
        console.error('Error verifying payment:', error);
        res.status(500).json({ message: 'Internal Server Error during verification' });
    }
};
