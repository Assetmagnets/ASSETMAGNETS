import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Setup env variables manually to be safe
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

import { sendPurchaseSuccessEmail, sendWelcomeEmail, sendContactAutoReplyEmail, sendAdminContactNotificationEmail, sendAdminReplyEmail } from './services/emailService.js';

async function sendTestEmail() {
    console.log('Sending test emails to debasisofficial7@gmail.com...');
    
    try {
        console.log('\n1. Testing Purchase Success Email...');
        const success1 = await sendPurchaseSuccessEmail(
            'debasisofficial7@gmail.com', 
            'Debasis', 
            'Advanced AI & Machine Learning Masterclass'
        );

        console.log('\n2. Testing Welcome Email...');
        await sendWelcomeEmail('debasisofficial7@gmail.com', 'Debasis');

        console.log('\n3. Testing Contact Auto-Reply Email...');
        await sendContactAutoReplyEmail('debasisofficial7@gmail.com', 'Debasis');

        console.log('\n4. Testing Admin Contact Notification Email...');
        await sendAdminContactNotificationEmail({
            name: 'Debasis',
            email: 'debasisofficial7@gmail.com',
            subject: 'Test Subject',
            message: 'This is a test message from the contact form.'
        });

        console.log('\n5. Testing Admin Reply Email...');
        await sendAdminReplyEmail(
            'debasisofficial7@gmail.com', 
            'Debasis', 
            'This is a test message from the contact form.', 
            'Thank you for reaching out! We are happy to help you with your inquiry. Let us know if you need any further assistance.'
        );

        console.log('\n✅ Email tests completed! Please check your inbox (and spam folder just in case).');
        
    } catch (error) {
        console.error('Error occurred:', error);
    }
    
    process.exit(0);
}

sendTestEmail();
