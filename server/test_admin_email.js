import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

import { sendAdminContactNotificationEmail } from './services/emailService.js';

async function test() {
    console.log("Sending a test admin notification to assetmagnets@gmail.com...");
    await sendAdminContactNotificationEmail({
        name: 'Test Visitor',
        email: 'visitor@example.com',
        subject: 'Test Notification Feature',
        message: 'Hello! I am testing if the admin email notification is working properly.'
    });
    console.log("Test finished.");
    process.exit(0);
}

test();
