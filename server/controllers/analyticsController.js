import prisma from '../config/prisma.js';

export const getDashboardAnalytics = async (req, res) => {
    try {
        // 1. Top Metrics
        const totalUsers = await prisma.user.count();
        const activeUsers = await prisma.user.count({ where: { isApproved: true } });
        const totalCourses = await prisma.course.count();
        const totalJobs = await prisma.job.count();

        // Calculate Revenue and Total Enrollments
        const enrollments = await prisma.courseEnrollment.findMany({
            include: { course: { select: { price: true, discountPrice: true } } }
        });

        let totalRevenue = 0;
        enrollments.forEach(e => {
            if (e.course) {
                totalRevenue += (e.course.discountPrice || e.course.price || 0);
            }
        });

        const conversionRate = totalUsers > 0 ? ((enrollments.length / totalUsers) * 100).toFixed(1) : 0;

        // 2. Top Courses
        const topCoursesData = await prisma.course.findMany({
            orderBy: { enrollmentCount: 'desc' },
            take: 5,
            select: { title: true, enrollmentCount: true }
        });
        const courseEnrollments = topCoursesData.map(c => ({ course: c.title, enrollments: c.enrollmentCount }));

        // 3. Top Jobs
        const topJobsData = await prisma.job.findMany({
            select: { title: true, _count: { select: { applications: true } } },
            orderBy: { applications: { _count: 'desc' } },
            take: 5
        });
        const jobApplications = topJobsData.map(j => ({ job: j.title, applications: j._count.applications }));

        // Helper for Month labels (last 6 months)
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const last6Months = [];
        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            last6Months.push({ month: monthNames[d.getMonth()], year: d.getFullYear(), num: d.getMonth() });
        }

        // 4. User Growth (Cumulative over last 6 months)
        // Note: For a true cumulative, we need all users created before the month. 
        // We will fetch all users and aggregate.
        const allUsers = await prisma.user.findMany({ select: { createdAt: true } });
        const userGrowth = last6Months.map(m => {
            const count = allUsers.filter(u => {
                const d = new Date(u.createdAt);
                // Users created before or during this month/year
                return (d.getFullYear() < m.year) || (d.getFullYear() === m.year && d.getMonth() <= m.num);
            }).length;
            return { month: m.month, users: count };
        });

        // 5. Revenue (Absolute per month for last 6 months)
        const revenue = last6Months.map(m => {
            let monthRev = 0;
            enrollments.forEach(e => {
                const d = new Date(e.enrolledAt);
                if (d.getFullYear() === m.year && d.getMonth() === m.num && e.course) {
                    monthRev += (e.course.discountPrice || e.course.price || 0);
                }
            });
            return { month: m.month, amount: monthRev };
        });

        res.json({
            topMetrics: {
                totalUsers,
                activeUsers,
                totalCourses,
                totalJobs,
                totalRevenue,
                conversionRate: parseFloat(conversionRate)
            },
            userGrowth,
            courseEnrollments,
            jobApplications,
            revenue
        });
    } catch (error) {
        console.error('Error fetching analytics:', error);
        res.status(500).json({ message: 'Failed to fetch analytics data' });
    }
};
