import prisma from '../config/prisma.js';

const getJobs = async (req, res) => {
    try {
        const jobs = await prisma.job.findMany({
            include: {
                _count: {
                    select: { applications: true }
                }
            }
        });

        // Format response to include application count and salary fields
        const formattedJobs = jobs.map(job => ({
            ...job,
            applications: job._count.applications,
            salaryMin: job.salaryMin,
            salaryMax: job.salaryMax,
            salaryCurrency: job.salaryCurrency
        }));

        res.json({ data: formattedJobs });
    } catch (error) {
        console.error('Error fetching jobs:', error);
        res.status(500).json({ message: 'Error fetching jobs' });
    }
};

const getJob = async (req, res) => {
    try {
        const job = await prisma.job.findUnique({
            where: { id: req.params.id }
        });
        if (!job) return res.status(404).json({ message: 'Job not found' });
        res.json(job);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching job' });
    }
};

const createJob = async (req, res) => {
    try {
        const { title, description, department, location, type } = req.body;
        const job = await prisma.job.create({
            data: { title, description, department, location, type }
        });
        res.status(201).json(job);
    } catch (error) {
        res.status(500).json({ message: 'Error creating job' });
    }
};

const applyJob = async (req, res) => {
    try {
        const { jobId, resumeUrl } = req.body;
        const userId = req.user.userId; // From authenticateUser middleware

        const existingApplication = await prisma.jobApplication.findFirst({
            where: {
                jobId: jobId,
                applicantId: userId
            }
        });

        if (existingApplication) {
            return res.status(400).json({ message: 'Already applied for this job' });
        }

        const application = await prisma.jobApplication.create({
            data: {
                jobId,
                applicantId: userId,
                resumeUrl,
                status: 'PENDING'
            }
        });

        res.status(201).json(application);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error applying for job' });
    }
};

const updateJob = async (req, res) => {
    try {
        const { title, description, department, location, type, experience, salaryMin, salaryMax } = req.body;
        const job = await prisma.job.update({
            where: { id: req.params.id },
            data: { title, description, department, location, type, experience, salaryMin, salaryMax }
        });
        res.json(job);
    } catch (error) {
        res.status(500).json({ message: 'Error updating job' });
    }
};

const deleteJob = async (req, res) => {
    try {
        await prisma.job.delete({ where: { id: req.params.id } });
        res.json({ message: 'Job deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting job' });
    }
};

export { getJobs, getJob, createJob, applyJob, updateJob, deleteJob };
