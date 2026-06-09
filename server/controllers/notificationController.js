import prisma from '../config/prisma.js';

// Get notifications for the authenticated user
const getNotifications = async (req, res) => {
    try {
        const notifications = await prisma.notification.findMany({
            where: { userId: req.user.userId },
            orderBy: { createdAt: 'desc' },
            take: 20 // Limit to latest 20
        });
        res.json(notifications);
    } catch (error) {
        console.error('Error fetching notifications:', error);
        res.status(500).json({ message: 'Failed to fetch notifications' });
    }
};

// Mark a specific notification as read
const markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        const notification = await prisma.notification.update({
            where: { id, userId: req.user.userId },
            data: { isRead: true }
        });
        res.json(notification);
    } catch (error) {
        console.error('Error marking notification as read:', error);
        res.status(500).json({ message: 'Failed to mark notification as read' });
    }
};

// Mark all notifications as read for the user
const markAllAsRead = async (req, res) => {
    try {
        await prisma.notification.updateMany({
            where: { userId: req.user.userId, isRead: false },
            data: { isRead: true }
        });
        res.json({ message: 'All notifications marked as read' });
    } catch (error) {
        console.error('Error marking all notifications as read:', error);
        res.status(500).json({ message: 'Failed to mark all notifications as read' });
    }
};

// Helper: Create a notification for all admin users
const createAdminNotification = async (title, message, type = 'INFO', actionUrl = null) => {
    try {
        const admins = await prisma.user.findMany({
            where: { role: 'ADMIN' },
            select: { id: true }
        });

        if (admins.length > 0) {
            const notifications = admins.map(admin => ({
                userId: admin.id,
                title,
                message,
                type,
                actionUrl
            }));

            await prisma.notification.createMany({
                data: notifications
            });
        }
    } catch (error) {
        console.error('Error creating admin notifications:', error);
    }
};

export { getNotifications, markAsRead, markAllAsRead, createAdminNotification };
