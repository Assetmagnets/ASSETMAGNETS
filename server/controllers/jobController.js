import prisma from '../config/prisma.js';
import { sendApplicantShortlistedEmail, sendApplicantRejectedEmail } from '../services/emailService.js';

const getJobs = async (req, res) => {
    try {
        const jobs = await prisma.job.findMany({
            include: {
                _count: {
                    select: { applications: true }
                }
            },
            orderBy: { createdAt: 'desc' }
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
        const { title, description, requirements, responsibilities, location, type, salaryMin, salaryMax, category, department, experience, deadline, isActive } = req.body;
        const job = await prisma.job.create({
            data: {
                title,
                description,
                requirements: requirements || [],
                responsibilities: responsibilities || [],
                location,
                type,
                salaryMin: salaryMin || null,
                salaryMax: salaryMax || null,
                category,
                department,
                experience,
                deadline: deadline ? new Date(deadline) : null,
                isActive: isActive ?? true
            }
        });
        res.status(201).json(job);
    } catch (error) {
        console.error('Error creating job:', error);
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
        if (error.code === 'P2002') {
            return res.status(400).json({ message: 'Already applied for this job' });
        }
        res.status(500).json({ message: 'Error applying for job' });
    }
};

const updateJob = async (req, res) => {
    try {
        const { title, description, requirements, responsibilities, location, type, salaryMin, salaryMax, category, department, experience, deadline, isActive } = req.body;
        const job = await prisma.job.update({
            where: { id: req.params.id },
            data: {
                title,
                description,
                requirements: requirements || [],
                responsibilities: responsibilities || [],
                location,
                type,
                salaryMin: salaryMin || null,
                salaryMax: salaryMax || null,
                category,
                department,
                experience,
                deadline: deadline ? new Date(deadline) : null,
                isActive: isActive ?? true
            }
        });
        res.json(job);
    } catch (error) {
        console.error('Error updating job:', error);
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

const getJobApplications = async (req, res) => {
    try {
        const applications = await prisma.jobApplication.findMany({
            include: {
                job: { select: { title: true } },
                applicant: { select: { name: true, email: true } }
            },
            orderBy: { applied_at: 'desc' }
        });
        res.json({ data: applications });
    } catch (error) {
        console.error('Error fetching applications:', error);
        res.status(500).json({ message: 'Error fetching applications' });
    }
};

const updateJobApplicationStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const existingApp = await prisma.jobApplication.findUnique({
            where: { id: req.params.id },
            include: { applicant: true, job: true }
        });

        if (!existingApp) {
            return res.status(404).json({ message: 'Application not found' });
        }

        const application = await prisma.jobApplication.update({
            where: { id: req.params.id },
            data: { status }
        });

        // Send email based on new status
        if (status === 'SHORTLISTED') {
            sendApplicantShortlistedEmail(existingApp.applicant.email, existingApp.applicant.name, existingApp.job.title)
                .catch(err => console.error('Error sending shortlist email:', err));
        } else if (status === 'REJECTED') {
            sendApplicantRejectedEmail(existingApp.applicant.email, existingApp.applicant.name, existingApp.job.title)
                .catch(err => console.error('Error sending rejection email:', err));
        }

        res.json(application);
    } catch (error) {
        console.error('Error updating application status:', error);
        res.status(500).json({ message: 'Error updating application status' });
    }
};

const getMyApplications = async (req, res) => {
    try {
        const applications = await prisma.jobApplication.findMany({
            where: { applicantId: req.user.id },
            include: {
                job: { select: { title: true, location: true, type: true } }
            },
            orderBy: { applied_at: 'desc' }
        });
        res.json({ success: true, data: applications });
    } catch (error) {
        console.error('Error fetching my applications:', error);
        res.status(500).json({ success: false, message: 'Error fetching your applications' });
    }
};

export { getJobs, getJob, createJob, applyJob, updateJob, deleteJob, getJobApplications, updateJobApplicationStatus, getMyApplications };
