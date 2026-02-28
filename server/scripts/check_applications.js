import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkApplications() {
    try {
        // Check all jobs with their application counts
        const jobs = await prisma.job.findMany({
            include: {
                _count: {
                    select: { applications: true }
                },
                applications: true
            }
        });

        console.log('=== JOBS WITH APPLICATIONS ===');
        jobs.forEach(job => {
            console.log(`\nJob: ${job.title} (ID: ${job.id})`);
            console.log(`Application Count: ${job._count.applications}`);
            console.log(`Applications:`, job.applications);
        });

        // Check all applications
        const allApplications = await prisma.jobApplication.findMany({
            include: {
                job: {
                    select: { title: true }
                },
                applicant: {
                    select: { name: true, email: true }
                }
            }
        });

        console.log('\n=== ALL APPLICATIONS ===');
        console.log(`Total applications: ${allApplications.length}`);
        allApplications.forEach(app => {
            console.log(`\nApplication ID: ${app.id}`);
            console.log(`Job: ${app.job.title} (${app.jobId})`);
            console.log(`Applicant: ${app.applicant.name} (${app.applicantId})`);
            console.log(`Status: ${app.status}`);
            console.log(`Applied at: ${app.applied_at}`);
        });

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

checkApplications();
