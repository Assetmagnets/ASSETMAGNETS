import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Setup env variables manually to be safe
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

import { sendPurchaseSuccessEmail } from './services/emailService.js';

async function sendTestEmail() {
    console.log('Sending test email to debasisofficial7@gmail.com...');
    
    try {
        const success = await sendPurchaseSuccessEmail(
            'debasisofficial7@gmail.com', 
            'Debasis', 
            'Advanced AI & Machine Learning Masterclass'
        );

        if (success) {
            console.log('✅ Email successfully sent! Please check your inbox (and spam folder just in case).');
        } else {
            console.log('❌ Failed to send email. Please check your SMTP credentials in the .env file.');
        }
    } catch (error) {
        console.error('Error occurred:', error);
    }
    
    process.exit(0);
}

sendTestEmail();
