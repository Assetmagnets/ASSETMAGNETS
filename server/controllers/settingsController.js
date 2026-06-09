import prisma from '../config/prisma.js';

// Default settings if none exist in the database
const DEFAULT_SETTINGS = {
    general: {
        siteName: 'ASSETMAGNETS',
        siteDescription: 'AI-powered learning and career platform',
        contactEmail: 'admin@assetmagnets.com',
        timezone: 'UTC',
        language: 'en'
    },
    security: {
        twoFactorAuth: true,
        passwordPolicy: 'strong',
        sessionTimeout: 30,
        loginAttempts: 5
    },
    notifications: {
        emailNotifications: true,
        pushNotifications: false,
        weeklyReports: true,
        systemAlerts: true
    },
    system: {
        maintenanceMode: false,
        debugMode: false,
        cacheEnabled: true,
        backupFrequency: 'daily'
    }
};

export const getSettings = async (req, res) => {
    try {
        let settingRow = await prisma.systemSetting.findUnique({
            where: { id: 'global' }
        });

        if (!settingRow) {
            // Seed the database with defaults if it doesn't exist
            settingRow = await prisma.systemSetting.create({
                data: {
                    id: 'global',
                    data: DEFAULT_SETTINGS
                }
            });
        }

        res.json(settingRow.data);
    } catch (error) {
        console.error('Error fetching system settings:', error);
        res.status(500).json({ message: 'Error fetching system settings', error: error.message });
    }
};

export const updateSettings = async (req, res) => {
    try {
        const payload = req.body;

        const updatedRow = await prisma.systemSetting.upsert({
            where: { id: 'global' },
            update: { data: payload },
            create: { id: 'global', data: payload }
        });

        res.json(updatedRow.data);
    } catch (error) {
        console.error('Error updating system settings:', error);
        res.status(500).json({ message: 'Error updating system settings', error: error.message });
    }
};
