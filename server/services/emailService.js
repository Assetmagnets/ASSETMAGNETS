import nodemailer from 'nodemailer';

// Create a transporter using environment variables for configuration
const createTransporter = () => {
    return nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_PORT === '465', // true for 465, false for other ports
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });
};

/**
 * Generates a professional HTML email template for purchase confirmation.
 */
const generatePurchaseEmailHTML = (studentName, courseName) => {
    const companyName = process.env.COMPANY_NAME || 'ASSETMAGNETS';
    const clientUrl = process.env.CLIENT_URL || 'https://www.assetmagnets.com';
    const companyEmail = process.env.COMPANY_EMAIL || process.env.SMTP_USER;
    const year = new Date().getFullYear();
    const date = new Date().toLocaleDateString('en-IN', {
        day: 'numeric', month: 'long', year: 'numeric'
    });
    const time = new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit', minute: '2-digit', hour12: true
    });

    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Payment Confirmation - ${companyName}</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f5f0e8; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f5f0e8; padding: 30px 0;">
            <tr>
                <td align="center">
                    <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">
                        
                        <!-- Header with Orange Gradient (Brand Colors) -->
                        <tr>
                            <td style="background: linear-gradient(135deg, #ea580c 0%, #c2410c 50%, #9a3412 100%); padding: 40px 40px 30px; text-align: center;">
                                
                                <!-- Logo -->
                                <div style="margin-bottom: 20px; text-align: center;">
                                    <img src="https://www.assetmagnets.com/Assetmagnet_logo.png" alt="ASSETMAGNETS Logo" style="height: 60px; width: auto; max-width: 220px; display: block; margin: 0 auto; border-radius: 8px;" />
                                </div>


                                <!-- Checkmark Badge -->
                                <div style="width: 60px; height: 60px; background-color: rgba(255,255,255,0.15); border: 2px solid rgba(255,255,255,0.3); border-radius: 50%; margin: 0 auto 16px; line-height: 58px; font-size: 28px;">
                                    <span style="color: #ffffff;">✓</span>
                                </div>
                                <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 700; letter-spacing: -0.5px;">
                                    Payment Successful!
                                </h1>
                                <p style="color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 14px; letter-spacing: 0.5px;">
                                    Your enrollment has been confirmed
                                </p>
                            </td>
                        </tr>

                        <!-- Greeting -->
                        <tr>
                            <td style="padding: 36px 40px 0;">
                                <p style="font-size: 17px; color: #1a1a2e; margin: 0 0 8px;">
                                    Hello <strong>${studentName || 'Student'}</strong>,
                                </p>
                                <p style="font-size: 15px; color: #555770; line-height: 1.7; margin: 0;">
                                    Thank you for choosing <strong style="color: #ea580c;">${companyName}</strong>! We're excited to confirm that your payment has been successfully processed and you are now officially enrolled.
                                </p>
                            </td>
                        </tr>

                        <!-- Course Enrollment Card (Warm Orange Theme) -->
                        <tr>
                            <td style="padding: 24px 40px;">
                                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%); border-radius: 12px; border: 1px solid #fed7aa;">
                                    <tr>
                                        <td style="padding: 24px;">
                                            <p style="font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; color: #ea580c; margin: 0 0 8px; font-weight: 700;">
                                                📚 Enrolled Course
                                            </p>
                                            <p style="font-size: 20px; color: #0f172a; margin: 0 0 16px; font-weight: 700;">
                                                ${courseName}
                                            </p>
                                            <table role="presentation" cellspacing="0" cellpadding="0" style="width: 100%;">
                                                <tr>
                                                    <td style="padding: 8px 0; border-top: 1px solid #fdba74;">
                                                        <span style="font-size: 13px; color: #9a3412;">Date</span>
                                                    </td>
                                                    <td style="padding: 8px 0; border-top: 1px solid #fdba74; text-align: right;">
                                                        <span style="font-size: 13px; color: #0f172a; font-weight: 600;">${date}</span>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td style="padding: 8px 0; border-top: 1px solid #fdba74;">
                                                        <span style="font-size: 13px; color: #9a3412;">Time</span>
                                                    </td>
                                                    <td style="padding: 8px 0; border-top: 1px solid #fdba74; text-align: right;">
                                                        <span style="font-size: 13px; color: #0f172a; font-weight: 600;">${time}</span>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td style="padding: 8px 0; border-top: 1px solid #fdba74;">
                                                        <span style="font-size: 13px; color: #9a3412;">Status</span>
                                                    </td>
                                                    <td style="padding: 8px 0; border-top: 1px solid #fdba74; text-align: right;">
                                                        <span style="font-size: 12px; color: #16a34a; font-weight: 700; background-color: #dcfce7; padding: 3px 10px; border-radius: 20px;">
                                                            ● Confirmed
                                                        </span>
                                                    </td>
                                                </tr>
                                            </table>
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>

                        <!-- What's Next Section -->
                        <tr>
                            <td style="padding: 0 40px;">
                                <p style="font-size: 16px; color: #0f172a; margin: 0 0 12px; font-weight: 700;">
                                    What's Next?
                                </p>
                                <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                                    <tr>
                                        <td style="padding: 8px 0; vertical-align: top; width: 28px;">
                                            <span style="font-size: 14px;">📖</span>
                                        </td>
                                        <td style="padding: 8px 0; padding-left: 8px;">
                                            <p style="font-size: 14px; color: #555770; margin: 0; line-height: 1.5;">
                                                Access your course materials from the student dashboard
                                            </p>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 8px 0; vertical-align: top; width: 28px;">
                                            <span style="font-size: 14px;">🎯</span>
                                        </td>
                                        <td style="padding: 8px 0; padding-left: 8px;">
                                            <p style="font-size: 14px; color: #555770; margin: 0; line-height: 1.5;">
                                                Track your progress and complete modules at your own pace
                                            </p>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 8px 0; vertical-align: top; width: 28px;">
                                            <span style="font-size: 14px;">🏆</span>
                                        </td>
                                        <td style="padding: 8px 0; padding-left: 8px;">
                                            <p style="font-size: 14px; color: #555770; margin: 0; line-height: 1.5;">
                                                Earn your certificate upon successful completion
                                            </p>
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>

                        <!-- CTA Button (Brand Orange Gradient) -->
                        <tr>
                            <td style="padding: 28px 40px 12px; text-align: center;">
                                <a href="${clientUrl}/dashboard" style="display: inline-block; background: linear-gradient(135deg, #ea580c 0%, #c2410c 100%); color: #ffffff; text-decoration: none; padding: 14px 36px; border-radius: 8px; font-weight: 700; font-size: 15px; letter-spacing: 0.3px;">
                                    Go to My Dashboard →
                                </a>
                            </td>
                        </tr>

                        <!-- Visit Website -->
                        <tr>
                            <td style="padding: 8px 40px 20px; text-align: center;">
                                <a href="https://www.assetmagnets.com" style="font-size: 13px; color: #ea580c; text-decoration: none; font-weight: 600;">
                                    Visit www.assetmagnets.com
                                </a>
                            </td>
                        </tr>

                        <!-- Support Section -->
                        <tr>
                            <td style="padding: 0 40px 28px;">
                                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #fff7ed; border-radius: 10px; border: 1px solid #fed7aa;">
                                    <tr>
                                        <td style="padding: 20px; text-align: center;">
                                            <p style="font-size: 13px; color: #9a3412; margin: 0 0 4px;">
                                                Need help? We're here for you.
                                            </p>
                                            <a href="mailto:${companyEmail}" style="font-size: 14px; color: #ea580c; text-decoration: none; font-weight: 600;">
                                                ${companyEmail}
                                            </a>
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>

                        <!-- Dark Footer (Matching Website's Dark Slate Section) -->
                        <tr>
                            <td style="background-color: #0f172a; padding: 28px 40px; text-align: center;">
                                
                                <!-- Logo in Footer -->
                                <div style="margin-bottom: 16px; text-align: center;">
                                    <img src="https://www.assetmagnets.com/Assetmagnet_logo.png" alt="ASSETMAGNETS Logo" style="height: 45px; width: auto; max-width: 160px; display: block; margin: 0 auto; border-radius: 6px;" />
                                </div>


                                <p style="font-size: 15px; color: #ffffff; margin: 0 0 2px; font-weight: 700; letter-spacing: 1px;">
                                    ${companyName}
                                </p>
                                <p style="font-size: 12px; color: #94a3b8; margin: 0 0 16px;">
                                    Empowering careers through quality education
                                </p>
                                
                                <!-- Social Links -->
                                <p style="margin: 0 0 16px;">
                                    <a href="https://www.assetmagnets.com" style="font-size: 13px; color: #fb923c; text-decoration: none; margin: 0 8px;">Website</a>
                                    <span style="color: #334155;">|</span>
                                    <a href="https://www.linkedin.com/company/assetmagnets" style="font-size: 13px; color: #fb923c; text-decoration: none; margin: 0 8px;">LinkedIn</a>
                                    <span style="color: #334155;">|</span>
                                    <a href="https://www.instagram.com/assetmagnets" style="font-size: 13px; color: #fb923c; text-decoration: none; margin: 0 8px;">Instagram</a>
                                </p>
                                
                                <p style="font-size: 11px; color: #64748b; margin: 0; line-height: 1.6;">
                                    &copy; ${year} ${companyName}. All rights reserved.<br>
                                    This is an automated confirmation email. Please do not reply directly.
                                </p>
                            </td>
                        </tr>

                    </table>
                </td>
            </tr>
        </table>
    </body>
    </html>
    `;
};

/**
 * Sends a purchase success email to the user.
 * @param {string} studentEmail - The email address of the student
 * @param {string} studentName - The name of the student
 * @param {string} courseName - The name of the course purchased
 */
export const sendPurchaseSuccessEmail = async (studentEmail, studentName, courseName) => {
    try {
        // Skip if email credentials are not fully configured
        if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
            console.warn('SMTP credentials not configured. Skipping success email.');
            return;
        }

        const transporter = createTransporter();
        
        const mailOptions = {
            from: `"${process.env.COMPANY_NAME || 'Asset Magnets'}" <${process.env.COMPANY_EMAIL || process.env.SMTP_USER}>`,
            to: studentEmail,
            subject: `🎉 Payment Confirmed — You're enrolled in ${courseName}!`,
            html: generatePurchaseEmailHTML(studentName, courseName)
        };

        const info = await transporter.sendMail(mailOptions);
        console.log(`Purchase success email sent to ${studentEmail} [MessageId: ${info.messageId}]`);
        return true;
    } catch (error) {
        console.error('Error sending purchase success email:', error);
        return false;
    }
};

/**
 * Generates a simple HTML email template for welcome message.
 */
const generateWelcomeEmailHTML = (userName) => {
    const companyName = process.env.COMPANY_NAME || 'ASSETMAGNETS';
    const clientUrl = process.env.CLIENT_URL || 'https://www.assetmagnets.com';
    const companyEmail = process.env.COMPANY_EMAIL || process.env.SMTP_USER;
    const year = new Date().getFullYear();

    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to ${companyName}</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f5f0e8; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f5f0e8; padding: 30px 0;">
            <tr>
                <td align="center">
                    <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">
                        
                        <!-- Header with Orange Gradient (Brand Colors) -->
                        <tr>
                            <td style="background: linear-gradient(135deg, #ea580c 0%, #c2410c 50%, #9a3412 100%); padding: 40px 40px 30px; text-align: center;">
                                
                                <!-- Logo -->
                                <div style="margin-bottom: 20px; text-align: center;">
                                    <img src="https://www.assetmagnets.com/Assetmagnet_logo.png" alt="ASSETMAGNETS Logo" style="height: 60px; width: auto; max-width: 220px; display: block; margin: 0 auto; border-radius: 8px;" />
                                </div>

                                <div style="width: 60px; height: 60px; background-color: rgba(255,255,255,0.15); border: 2px solid rgba(255,255,255,0.3); border-radius: 50%; margin: 0 auto 16px; line-height: 58px; font-size: 28px;">
                                    <span style="color: #ffffff;">👋</span>
                                </div>
                                <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 700; letter-spacing: -0.5px;">
                                    Welcome to ${companyName}!
                                </h1>
                                <p style="color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 14px; letter-spacing: 0.5px;">
                                    We're thrilled to have you on board
                                </p>
                            </td>
                        </tr>

                        <!-- Greeting -->
                        <tr>
                            <td style="padding: 36px 40px 24px;">
                                <p style="font-size: 17px; color: #1a1a2e; margin: 0 0 8px;">
                                    Hi <strong>${userName || 'there'}</strong>,
                                </p>
                                <p style="font-size: 15px; color: #555770; line-height: 1.7; margin: 0;">
                                    Thank you for registering! Explore our courses, enhance your skills, and take your career to the next level.
                                </p>
                            </td>
                        </tr>

                        <!-- CTA Button (Brand Orange Gradient) -->
                        <tr>
                            <td style="padding: 12px 40px 24px; text-align: center;">
                                <a href="${clientUrl}/dashboard" style="display: inline-block; background: linear-gradient(135deg, #ea580c 0%, #c2410c 100%); color: #ffffff; text-decoration: none; padding: 14px 36px; border-radius: 8px; font-weight: 700; font-size: 15px; letter-spacing: 0.3px;">
                                    Go to My Dashboard →
                                </a>
                            </td>
                        </tr>

                        <!-- Visit Website -->
                        <tr>
                            <td style="padding: 8px 40px 20px; text-align: center;">
                                <a href="https://www.assetmagnets.com" style="font-size: 13px; color: #ea580c; text-decoration: none; font-weight: 600;">
                                    Visit www.assetmagnets.com
                                </a>
                            </td>
                        </tr>

                        <!-- Support Section -->
                        <tr>
                            <td style="padding: 0 40px 28px;">
                                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #fff7ed; border-radius: 10px; border: 1px solid #fed7aa;">
                                    <tr>
                                        <td style="padding: 20px; text-align: center;">
                                            <p style="font-size: 13px; color: #9a3412; margin: 0 0 4px;">
                                                Need help? We're here for you.
                                            </p>
                                            <a href="mailto:${companyEmail}" style="font-size: 14px; color: #ea580c; text-decoration: none; font-weight: 600;">
                                                ${companyEmail}
                                            </a>
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>

                        <!-- Dark Footer (Matching Website's Dark Slate Section) -->
                        <tr>
                            <td style="background-color: #0f172a; padding: 28px 40px; text-align: center;">
                                
                                <!-- Logo in Footer -->
                                <div style="margin-bottom: 16px; text-align: center;">
                                    <img src="https://www.assetmagnets.com/Assetmagnet_logo.png" alt="ASSETMAGNETS Logo" style="height: 45px; width: auto; max-width: 160px; display: block; margin: 0 auto; border-radius: 6px;" />
                                </div>

                                <p style="font-size: 15px; color: #ffffff; margin: 0 0 2px; font-weight: 700; letter-spacing: 1px;">
                                    ${companyName}
                                </p>
                                <p style="font-size: 12px; color: #94a3b8; margin: 0 0 16px;">
                                    Empowering careers through quality education
                                </p>
                                
                                <!-- Social Links -->
                                <p style="margin: 0 0 16px;">
                                    <a href="https://www.assetmagnets.com" style="font-size: 13px; color: #fb923c; text-decoration: none; margin: 0 8px;">Website</a>
                                    <span style="color: #334155;">|</span>
                                    <a href="https://www.linkedin.com/company/assetmagnets" style="font-size: 13px; color: #fb923c; text-decoration: none; margin: 0 8px;">LinkedIn</a>
                                    <span style="color: #334155;">|</span>
                                    <a href="https://www.instagram.com/assetmagnets" style="font-size: 13px; color: #fb923c; text-decoration: none; margin: 0 8px;">Instagram</a>
                                </p>
                                
                                <p style="font-size: 11px; color: #64748b; margin: 0; line-height: 1.6;">
                                    &copy; ${year} ${companyName}. All rights reserved.<br>
                                    This is an automated welcome email. Please do not reply directly.
                                </p>
                            </td>
                        </tr>

                    </table>
                </td>
            </tr>
        </table>
    </body>
    </html>
    `;
};

/**
 * Sends a welcome email to the newly registered user.
 */
export const sendWelcomeEmail = async (userEmail, userName) => {
    try {
        if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return;
        const transporter = createTransporter();
        const mailOptions = {
            from: `"${process.env.COMPANY_NAME || 'Asset Magnets'}" <${process.env.COMPANY_EMAIL || process.env.SMTP_USER}>`,
            to: userEmail,
            subject: `Welcome to ${process.env.COMPANY_NAME || 'Asset Magnets'}! 🎉`,
            html: generateWelcomeEmailHTML(userName)
        };
        await transporter.sendMail(mailOptions);
        console.log(`Welcome email sent to ${userEmail}`);
    } catch (error) {
        console.error('Error sending welcome email:', error);
    }
};

/**
 * Generates an HTML auto-reply for contact form submissions.
 */
const generateContactAutoReplyHTML = (userName) => {
    const companyName = process.env.COMPANY_NAME || 'ASSETMAGNETS';
    const companyEmail = process.env.COMPANY_EMAIL || process.env.SMTP_USER;
    const year = new Date().getFullYear();

    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>We've received your message!</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f5f0e8; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f5f0e8; padding: 30px 0;">
            <tr>
                <td align="center">
                    <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">
                        
                        <!-- Header with Orange Gradient (Brand Colors) -->
                        <tr>
                            <td style="background: linear-gradient(135deg, #ea580c 0%, #c2410c 50%, #9a3412 100%); padding: 40px 40px 30px; text-align: center;">
                                
                                <!-- Logo -->
                                <div style="margin-bottom: 20px; text-align: center;">
                                    <img src="https://www.assetmagnets.com/Assetmagnet_logo.png" alt="ASSETMAGNETS Logo" style="height: 60px; width: auto; max-width: 220px; display: block; margin: 0 auto; border-radius: 8px;" />
                                </div>

                                <div style="width: 60px; height: 60px; background-color: rgba(255,255,255,0.15); border: 2px solid rgba(255,255,255,0.3); border-radius: 50%; margin: 0 auto 16px; line-height: 58px; font-size: 28px;">
                                    <span style="color: #ffffff;">✉️</span>
                                </div>
                                <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 700; letter-spacing: -0.5px;">
                                    Message Received!
                                </h1>
                            </td>
                        </tr>

                        <!-- Greeting -->
                        <tr>
                            <td style="padding: 36px 40px 24px;">
                                <p style="font-size: 17px; color: #1a1a2e; margin: 0 0 8px;">
                                    Hi <strong>${userName || 'there'}</strong>,
                                </p>
                                <p style="font-size: 15px; color: #555770; line-height: 1.7; margin: 0;">
                                    Thank you for reaching out to <strong style="color: #ea580c;">${companyName}</strong>. We have received your message and our team will get back to you as soon as possible (usually within 24-48 hours).
                                </p>
                            </td>
                        </tr>

                        <!-- Visit Website -->
                        <tr>
                            <td style="padding: 8px 40px 20px; text-align: center;">
                                <a href="https://www.assetmagnets.com" style="font-size: 13px; color: #ea580c; text-decoration: none; font-weight: 600;">
                                    Visit www.assetmagnets.com
                                </a>
                            </td>
                        </tr>

                        <!-- Support Section -->
                        <tr>
                            <td style="padding: 0 40px 28px;">
                                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #fff7ed; border-radius: 10px; border: 1px solid #fed7aa;">
                                    <tr>
                                        <td style="padding: 20px; text-align: center;">
                                            <p style="font-size: 13px; color: #9a3412; margin: 0 0 4px;">
                                                For urgent inquiries, you can also contact:
                                            </p>
                                            <a href="mailto:${companyEmail}" style="font-size: 14px; color: #ea580c; text-decoration: none; font-weight: 600;">
                                                ${companyEmail}
                                            </a>
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>

                        <!-- Dark Footer (Matching Website's Dark Slate Section) -->
                        <tr>
                            <td style="background-color: #0f172a; padding: 28px 40px; text-align: center;">
                                
                                <!-- Logo in Footer -->
                                <div style="margin-bottom: 16px; text-align: center;">
                                    <img src="https://www.assetmagnets.com/Assetmagnet_logo.png" alt="ASSETMAGNETS Logo" style="height: 45px; width: auto; max-width: 160px; display: block; margin: 0 auto; border-radius: 6px;" />
                                </div>

                                <p style="font-size: 15px; color: #ffffff; margin: 0 0 2px; font-weight: 700; letter-spacing: 1px;">
                                    ${companyName}
                                </p>
                                <p style="font-size: 12px; color: #94a3b8; margin: 0 0 16px;">
                                    Empowering careers through quality education
                                </p>
                                
                                <!-- Social Links -->
                                <p style="margin: 0 0 16px;">
                                    <a href="https://www.assetmagnets.com" style="font-size: 13px; color: #fb923c; text-decoration: none; margin: 0 8px;">Website</a>
                                    <span style="color: #334155;">|</span>
                                    <a href="https://www.linkedin.com/company/assetmagnets" style="font-size: 13px; color: #fb923c; text-decoration: none; margin: 0 8px;">LinkedIn</a>
                                    <span style="color: #334155;">|</span>
                                    <a href="https://www.instagram.com/assetmagnets" style="font-size: 13px; color: #fb923c; text-decoration: none; margin: 0 8px;">Instagram</a>
                                </p>
                                
                                <p style="font-size: 11px; color: #64748b; margin: 0; line-height: 1.6;">
                                    &copy; ${year} ${companyName}. All rights reserved.<br>
                                    This is an automated response email. Please do not reply directly.
                                </p>
                            </td>
                        </tr>

                    </table>
                </td>
            </tr>
        </table>
    </body>
    </html>
    `;
};

/**
 * Sends an auto-reply acknowledging receipt of a contact message.
 */
export const sendContactAutoReplyEmail = async (userEmail, userName) => {
    try {
        if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return;
        const transporter = createTransporter();
        const mailOptions = {
            from: `"${process.env.COMPANY_NAME || 'Asset Magnets'}" <${process.env.COMPANY_EMAIL || process.env.SMTP_USER}>`,
            to: userEmail,
            subject: `We've received your message - ${process.env.COMPANY_NAME || 'Asset Magnets'}`,
            html: generateContactAutoReplyHTML(userName)
        };
        await transporter.sendMail(mailOptions);
        console.log(`Contact auto-reply sent to ${userEmail}`);
    } catch (error) {
        console.error('Error sending contact auto-reply:', error);
    }
};

/**
 * Generates an HTML notification for administrators about a new contact message.
 */
const generateAdminContactNotificationHTML = (name, email, subject, message) => {
    const companyName = process.env.COMPANY_NAME || 'ASSETMAGNETS';
    const year = new Date().getFullYear();

    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Contact Message</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f5f0e8; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f5f0e8; padding: 30px 0;">
            <tr>
                <td align="center">
                    <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">
                        
                        <!-- Header with Dark Slate Gradient -->
                        <tr>
                            <td style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 40px 40px 30px; text-align: center;">
                                
                                <!-- Logo -->
                                <div style="margin-bottom: 20px; text-align: center;">
                                    <img src="https://www.assetmagnets.com/Assetmagnet_logo.png" alt="ASSETMAGNETS Logo" style="height: 60px; width: auto; max-width: 220px; display: block; margin: 0 auto; border-radius: 8px;" />
                                </div>

                                <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.5px;">
                                    New Contact Message
                                </h1>
                            </td>
                        </tr>

                        <!-- Body Section -->
                        <tr>
                            <td style="padding: 36px 40px 24px;">
                                <p style="font-size: 15px; color: #555770; line-height: 1.7; margin: 0 0 20px;">
                                    A new message has been submitted via the contact form:
                                </p>
                                
                                <table border="0" cellpadding="12" cellspacing="0" style="width: 100%; border-collapse: collapse; background-color: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0;">
                                    <tr>
                                        <td style="width: 25%; color: #64748b; font-size: 13px; font-weight: 600; border-bottom: 1px solid #e2e8f0;">Name</td>
                                        <td style="color: #0f172a; font-size: 14px; font-weight: 600; border-bottom: 1px solid #e2e8f0;">${name}</td>
                                    </tr>
                                    <tr>
                                        <td style="width: 25%; color: #64748b; font-size: 13px; font-weight: 600; border-bottom: 1px solid #e2e8f0;">Email</td>
                                        <td style="color: #0f172a; font-size: 14px; font-weight: 600; border-bottom: 1px solid #e2e8f0;"><a href="mailto:${email}" style="color: #ea580c; text-decoration: none;">${email}</a></td>
                                    </tr>
                                    <tr>
                                        <td style="width: 25%; color: #64748b; font-size: 13px; font-weight: 600; border-bottom: 1px solid #e2e8f0;">Subject</td>
                                        <td style="color: #0f172a; font-size: 14px; font-weight: 600; border-bottom: 1px solid #e2e8f0;">${subject || 'N/A'}</td>
                                    </tr>
                                    <tr>
                                        <td style="width: 25%; color: #64748b; font-size: 13px; font-weight: 600; vertical-align: top; padding-top: 16px;">Message</td>
                                        <td style="color: #334155; font-size: 14px; white-space: pre-wrap; line-height: 1.6; padding-top: 16px;">${message}</td>
                                    </tr>
                                </table>
                            </td>
                        </tr>

                        <!-- Dark Footer -->
                        <tr>
                            <td style="background-color: #0f172a; padding: 20px 40px; text-align: center;">
                                <p style="font-size: 11px; color: #64748b; margin: 0; line-height: 1.6;">
                                    &copy; ${year} ${companyName}. System Notification.<br>
                                    You can reply to this email to contact the user directly.
                                </p>
                            </td>
                        </tr>

                    </table>
                </td>
            </tr>
        </table>
    </body>
    </html>
    `;
};

/**
 * Sends a notification to the admin about a new contact form submission.
 */
export const sendAdminContactNotificationEmail = async (contactData) => {
    try {
        if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return;
        const adminEmail = process.env.COMPANY_EMAIL || process.env.SMTP_USER;
        const transporter = createTransporter();
        const mailOptions = {
            from: `"${process.env.COMPANY_NAME || 'Asset Magnets'} System" <${process.env.COMPANY_EMAIL || process.env.SMTP_USER}>`,
            to: adminEmail,
            replyTo: contactData.email,
            subject: `New Contact Submission from ${contactData.name}`,
            html: generateAdminContactNotificationHTML(contactData.name, contactData.email, contactData.subject, contactData.message)
        };
        await transporter.sendMail(mailOptions);
        console.log(`Admin contact notification sent for ${contactData.email}`);
    } catch (error) {
        console.error('Error sending admin contact notification:', error);
    }
};

/**
 * Generates an HTML template for admin replies to contact messages.
 */
const generateAdminReplyHTML = (userName, originalMessage, replyText) => {
    const companyName = process.env.COMPANY_NAME || 'ASSETMAGNETS';
    const year = new Date().getFullYear();

    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Response to your message</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f5f0e8; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f5f0e8; padding: 30px 0;">
            <tr>
                <td align="center">
                    <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">
                        
                        <!-- Header -->
                        <tr>
                            <td style="background: linear-gradient(135deg, #ea580c 0%, #c2410c 50%, #9a3412 100%); padding: 40px 40px 30px; text-align: center;">
                                <div style="margin-bottom: 20px; text-align: center;">
                                    <img src="https://www.assetmagnets.com/Assetmagnet_logo.png" alt="ASSETMAGNETS Logo" style="height: 60px; width: auto; max-width: 220px; display: block; margin: 0 auto; border-radius: 8px;" />
                                </div>
                                <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.5px;">
                                    Response to your message
                                </h1>
                            </td>
                        </tr>

                        <!-- Body Section -->
                        <tr>
                            <td style="padding: 36px 40px 24px;">
                                <p style="font-size: 17px; color: #1a1a2e; margin: 0 0 16px;">
                                    Hi <strong>${userName || 'there'}</strong>,
                                </p>
                                <p style="font-size: 15px; color: #334155; line-height: 1.7; margin: 0 0 24px;">
                                    Thank you for reaching out to us. Our team has reviewed your message:
                                </p>
                                
                                <!-- Admin Reply -->
                                <div style="background-color: #fff7ed; border-left: 4px solid #ea580c; padding: 16px 20px; margin-bottom: 24px; border-radius: 0 8px 8px 0;">
                                    <p style="font-size: 15px; color: #0f172a; margin: 0; line-height: 1.6; white-space: pre-wrap;">${replyText}</p>
                                </div>

                                <!-- Original Message -->
                                <p style="font-size: 13px; color: #64748b; margin: 0 0 8px; font-weight: 600;">Your original message:</p>
                                <div style="background-color: #f8fafc; padding: 16px 20px; border-radius: 8px; border: 1px solid #e2e8f0;">
                                    <p style="font-size: 14px; color: #475569; margin: 0; line-height: 1.6; white-space: pre-wrap; font-style: italic;">"${originalMessage}"</p>
                                </div>
                            </td>
                        </tr>

                        <!-- Dark Footer -->
                        <tr>
                            <td style="background-color: #0f172a; padding: 28px 40px; text-align: center;">
                                <div style="margin-bottom: 16px; text-align: center;">
                                    <img src="https://www.assetmagnets.com/Assetmagnet_logo.png" alt="ASSETMAGNETS Logo" style="height: 45px; width: auto; max-width: 160px; display: block; margin: 0 auto; border-radius: 6px;" />
                                </div>
                                <p style="font-size: 15px; color: #ffffff; margin: 0 0 2px; font-weight: 700; letter-spacing: 1px;">
                                    ${companyName}
                                </p>
                                <p style="font-size: 11px; color: #64748b; margin: 16px 0 0; line-height: 1.6;">
                                    &copy; ${year} ${companyName}. All rights reserved.
                                </p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </body>
    </html>
    `;
};

/**
 * Sends the admin's reply to the user.
 */
export const sendAdminReplyEmail = async (userEmail, userName, originalMessage, replyText) => {
    try {
        if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return;
        const transporter = createTransporter();
        const mailOptions = {
            from: `"${process.env.COMPANY_NAME || 'Asset Magnets'}" <${process.env.COMPANY_EMAIL || process.env.SMTP_USER}>`,
            to: userEmail,
            subject: `Re: Your message to ${process.env.COMPANY_NAME || 'Asset Magnets'}`,
            html: generateAdminReplyHTML(userName, originalMessage, replyText)
        };
        await transporter.sendMail(mailOptions);
        console.log(`Admin reply sent to ${userEmail}`);
    } catch (error) {
        console.error('Error sending admin reply email:', error);
    }
};

/**
 * Generates an HTML email template for password reset.
 */
const generateResetPasswordEmailHTML = (userName, resetUrl) => {
    const companyName = process.env.COMPANY_NAME || 'ASSETMAGNETS';
    const year = new Date().getFullYear();

    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Reset Your Password</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f5f0e8; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f5f0e8; padding: 30px 0;">
            <tr>
                <td align="center">
                    <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">
                        
                        <tr>
                            <td style="background: linear-gradient(135deg, #ea580c 0%, #c2410c 50%, #9a3412 100%); padding: 40px 40px 30px; text-align: center;">
                                <div style="margin-bottom: 20px; text-align: center;">
                                    <img src="https://www.assetmagnets.com/Assetmagnet_logo.png" alt="ASSETMAGNETS Logo" style="height: 60px; width: auto; max-width: 220px; display: block; margin: 0 auto; border-radius: 8px;" />
                                </div>
                                <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 700;">Reset Password</h1>
                            </td>
                        </tr>

                        <tr>
                            <td style="padding: 36px 40px 24px;">
                                <p style="font-size: 17px; color: #1a1a2e; margin: 0 0 8px;">Hi <strong>${userName || 'User'}</strong>,</p>
                                <p style="font-size: 15px; color: #555770; line-height: 1.7; margin: 0;">
                                    We received a request to reset your password. Click the button below to choose a new password. This link will expire in 1 hour.
                                </p>
                            </td>
                        </tr>

                        <tr>
                            <td style="padding: 12px 40px 24px; text-align: center;">
                                <a href="${resetUrl}" style="display: inline-block; background: linear-gradient(135deg, #ea580c 0%, #c2410c 100%); color: #ffffff; text-decoration: none; padding: 14px 36px; border-radius: 8px; font-weight: 700; font-size: 15px;">
                                    Reset Password →
                                </a>
                            </td>
                        </tr>

                        <tr>
                            <td style="background-color: #0f172a; padding: 28px 40px; text-align: center;">
                                <p style="font-size: 15px; color: #ffffff; margin: 0 0 2px; font-weight: 700;">${companyName}</p>
                                <p style="font-size: 11px; color: #64748b; margin: 16px 0 0;">
                                    &copy; ${year} ${companyName}. All rights reserved.<br>
                                    If you did not request a password reset, please ignore this email.
                                </p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </body>
    </html>
    `;
};

/**
 * Sends a password reset email to the user.
 */
export const sendPasswordResetEmail = async (userEmail, userName, resetUrl) => {
    try {
        if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return;
        const transporter = createTransporter();
        const mailOptions = {
            from: `"${process.env.COMPANY_NAME || 'Asset Magnets'}" <${process.env.COMPANY_EMAIL || process.env.SMTP_USER}>`,
            to: userEmail,
            subject: 'Password Reset Request',
            html: generateResetPasswordEmailHTML(userName, resetUrl)
        };
        await transporter.sendMail(mailOptions);
        console.log(`Password reset email sent to ${userEmail}`);
    } catch (error) {
        console.error('Error sending password reset email:', error);
    }
};

/**
 * Generates an HTML email template for certificate availability.
 */
const generateCertificateEmailHTML = (userName, courseName, dashboardUrl) => {
    const companyName = process.env.COMPANY_NAME || 'ASSETMAGNETS';
    const year = new Date().getFullYear();

    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Your Certificate is Ready!</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f5f0e8; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f5f0e8; padding: 30px 0;">
            <tr>
                <td align="center">
                    <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">
                        
                        <tr>
                            <td style="background: linear-gradient(135deg, #ea580c 0%, #c2410c 50%, #9a3412 100%); padding: 40px 40px 30px; text-align: center;">
                                <div style="margin-bottom: 20px; text-align: center;">
                                    <img src="https://www.assetmagnets.com/Assetmagnet_logo.png" alt="ASSETMAGNETS Logo" style="height: 60px; width: auto; max-width: 220px; display: block; margin: 0 auto; border-radius: 8px;" />
                                </div>
                                <div style="width: 60px; height: 60px; background-color: rgba(255,255,255,0.15); border: 2px solid rgba(255,255,255,0.3); border-radius: 50%; margin: 0 auto 16px; line-height: 58px; font-size: 28px;">
                                    <span style="color: #ffffff;">🎓</span>
                                </div>
                                <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 700;">Congratulations!</h1>
                            </td>
                        </tr>

                        <tr>
                            <td style="padding: 36px 40px 24px;">
                                <p style="font-size: 17px; color: #1a1a2e; margin: 0 0 8px;">Hi <strong>${userName || 'Student'}</strong>,</p>
                                <p style="font-size: 15px; color: #555770; line-height: 1.7; margin: 0;">
                                    Great news! Your certificate for completing <strong>${courseName}</strong> is now available. 
                                    You can view and download it directly from your student dashboard.
                                </p>
                            </td>
                        </tr>

                        <tr>
                            <td style="padding: 12px 40px 24px; text-align: center;">
                                <a href="${dashboardUrl}" style="display: inline-block; background: linear-gradient(135deg, #ea580c 0%, #c2410c 100%); color: #ffffff; text-decoration: none; padding: 14px 36px; border-radius: 8px; font-weight: 700; font-size: 15px;">
                                    Go to My Dashboard →
                                </a>
                            </td>
                        </tr>

                        <tr>
                            <td style="background-color: #0f172a; padding: 28px 40px; text-align: center;">
                                <p style="font-size: 15px; color: #ffffff; margin: 0 0 2px; font-weight: 700;">${companyName}</p>
                                <p style="font-size: 11px; color: #64748b; margin: 16px 0 0;">
                                    &copy; ${year} ${companyName}. All rights reserved.<br>
                                </p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </body>
    </html>
    `;
};

/**
 * Sends a certificate availability email to the student.
 */
export const sendCertificateEmail = async (userEmail, userName, courseName) => {
    try {
        if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return;
        const transporter = createTransporter();
        const clientUrl = process.env.CLIENT_URL || 'https://www.assetmagnets.com';
        const dashboardUrl = `${clientUrl}/dashboard`;
        
        const mailOptions = {
            from: `"${process.env.COMPANY_NAME || 'Asset Magnets'}" <${process.env.COMPANY_EMAIL || process.env.SMTP_USER}>`,
            to: userEmail,
            subject: `🎓 Your Certificate for ${courseName} is Ready!`,
            html: generateCertificateEmailHTML(userName, courseName, dashboardUrl)
        };
        await transporter.sendMail(mailOptions);
        console.log(`Certificate email sent to ${userEmail}`);
    } catch (error) {
        console.error('Error sending certificate email:', error);
    }
};

/**
 * Generates an HTML email template for learning path assignment.
 */
const generateLearningPathEmailHTML = (userName, courseName, dashboardUrl) => {
    const companyName = process.env.COMPANY_NAME || 'ASSETMAGNETS';
    const year = new Date().getFullYear();

    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Learning Path Assigned</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f5f0e8; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f5f0e8; padding: 30px 0;">
            <tr>
                <td align="center">
                    <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">
                        
                        <tr>
                            <td style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 50%, #1e3a8a 100%); padding: 40px 40px 30px; text-align: center;">
                                <div style="margin-bottom: 20px; text-align: center;">
                                    <img src="https://www.assetmagnets.com/Assetmagnet_logo.png" alt="ASSETMAGNETS Logo" style="height: 60px; width: auto; max-width: 220px; display: block; margin: 0 auto; border-radius: 8px;" />
                                </div>
                                <div style="width: 60px; height: 60px; background-color: rgba(255,255,255,0.15); border: 2px solid rgba(255,255,255,0.3); border-radius: 50%; margin: 0 auto 16px; line-height: 58px; font-size: 28px;">
                                    <span style="color: #ffffff;">📈</span>
                                </div>
                                <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 700;">New Learning Path</h1>
                            </td>
                        </tr>

                        <tr>
                            <td style="padding: 36px 40px 24px;">
                                <p style="font-size: 17px; color: #1a1a2e; margin: 0 0 8px;">Hi <strong>${userName || 'Student'}</strong>,</p>
                                <p style="font-size: 15px; color: #555770; line-height: 1.7; margin: 0;">
                                    A custom learning path has been assigned to you for <strong>${courseName}</strong>. 
                                    You can now log in to your dashboard to view your new chapters and track your progress!
                                </p>
                            </td>
                        </tr>

                        <tr>
                            <td style="padding: 12px 40px 24px; text-align: center;">
                                <a href="${dashboardUrl}" style="display: inline-block; background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: #ffffff; text-decoration: none; padding: 14px 36px; border-radius: 8px; font-weight: 700; font-size: 15px;">
                                    Go to My Dashboard →
                                </a>
                            </td>
                        </tr>

                        <tr>
                            <td style="background-color: #0f172a; padding: 28px 40px; text-align: center;">
                                <p style="font-size: 15px; color: #ffffff; margin: 0 0 2px; font-weight: 700;">${companyName}</p>
                                <p style="font-size: 11px; color: #64748b; margin: 16px 0 0;">
                                    &copy; ${year} ${companyName}. All rights reserved.<br>
                                </p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </body>
    </html>
    `;
};

/**
 * Sends a learning path notification email to the student.
 */
export const sendLearningPathEmail = async (userEmail, userName, courseName) => {
    try {
        if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return;
        const transporter = createTransporter();
        const clientUrl = process.env.CLIENT_URL || 'https://www.assetmagnets.com';
        const dashboardUrl = `${clientUrl}/dashboard`;
        
        const mailOptions = {
            from: `"${process.env.COMPANY_NAME || 'Asset Magnets'}" <${process.env.COMPANY_EMAIL || process.env.SMTP_USER}>`,
            to: userEmail,
            subject: `📈 New Learning Path Assigned: ${courseName}`,
            html: generateLearningPathEmailHTML(userName, courseName, dashboardUrl)
        };
        await transporter.sendMail(mailOptions);
        console.log(`Learning path email sent to ${userEmail}`);
    } catch (error) {
        console.error('Error sending learning path email:', error);
    }
};

/**
 * Generates a professional HTML email template for job application confirmation (sent to applicant).
 */
const generateJobApplicationConfirmationHTML = (applicantName, jobTitle) => {
    const companyName = process.env.COMPANY_NAME || 'ASSETMAGNETS';
    const clientUrl = process.env.CLIENT_URL || 'https://www.assetmagnets.com';
    const companyEmail = process.env.COMPANY_EMAIL || process.env.SMTP_USER;
    const year = new Date().getFullYear();
    const date = new Date().toLocaleDateString('en-IN', {
        day: 'numeric', month: 'long', year: 'numeric'
    });
    const time = new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit', minute: '2-digit', hour12: true
    });

    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Application Received - ${companyName}</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f4f4f4; font-family: Arial, sans-serif;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f4f4f4; padding: 40px 0;">
            <tr>
                <td align="center">
                    <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; overflow: hidden;">
                        
                        <!-- Header matching the logo background -->
                        <tr>
                            <td style="background-color: #333333; padding: 30px 40px; text-align: left;">
                                <img src="https://www.assetmagnets.com/Assetmagnet_logo.png" alt="${companyName} Logo" style="height: 40px; width: auto; max-width: 200px; display: block;" />
                            </td>
                        </tr>

                        <!-- Body Section -->
                        <tr>
                            <td style="padding: 40px 40px 40px;">
                                <p style="font-size: 16px; color: #000000; margin: 0 0 25px; font-weight: normal;">
                                    Hi ${applicantName ? applicantName.toUpperCase() : 'APPLICANT'},
                                </p>
                                
                                <p style="font-size: 15px; color: #000000; line-height: 1.6; margin: 0 0 20px;">
                                    Thank you for your interest in pursuing an opportunity with ${companyName}. We have successfully received your application for the <strong>${jobTitle}</strong> position.
                                </p>
                                
                                <p style="font-size: 15px; color: #000000; line-height: 1.6; margin: 0 0 20px;">
                                    Our hiring team will carefully review your profile and assess your qualifications against the requirements of the role. If your background aligns with what we're looking for, we will reach out to you with the next steps in the recruitment process.
                                </p>
                                
                                <p style="font-size: 15px; color: #000000; line-height: 1.6; margin: 0 0 35px;">
                                    We appreciate the time you took to apply and wish you the best in your career endeavors.
                                </p>
                                
                                <p style="font-size: 15px; color: #000000; line-height: 1.6; margin: 0;">
                                    All the best,<br>
                                    ${companyName} Recruitment Team
                                </p>
                            </td>
                        </tr>

                    </table>
                </td>
            </tr>
        </table>
    </body>
    </html>
    `;
};

/**
 * Sends a job application confirmation email to the applicant.
 * @param {string} applicantEmail - The email address of the applicant
 * @param {string} applicantName - The name of the applicant
 * @param {string} jobTitle - The title of the job applied for
 */
export const sendJobApplicationConfirmationEmail = async (applicantEmail, applicantName, jobTitle) => {
    try {
        if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
            console.warn('SMTP credentials not configured. Skipping job application confirmation email.');
            return;
        }
        const transporter = createTransporter();
        const mailOptions = {
            from: `"${process.env.COMPANY_NAME || 'Asset Magnets'}" <${process.env.COMPANY_EMAIL || process.env.SMTP_USER}>`,
            to: applicantEmail,
            subject: `Application Received — ${jobTitle} | ${process.env.COMPANY_NAME || 'Asset Magnets'}`,
            html: generateJobApplicationConfirmationHTML(applicantName, jobTitle)
        };
        const info = await transporter.sendMail(mailOptions);
        console.log(`Job application confirmation email sent to ${applicantEmail} [MessageId: ${info.messageId}]`);
        return true;
    } catch (error) {
        console.error('Error sending job application confirmation email:', error);
        return false;
    }
};

/**
 * Generates an HTML notification email for admin about a new job application.
 */
const generateAdminJobApplicationHTML = (applicantName, applicantEmail, applicantPhone, jobTitle, coverLetter) => {
    const companyName = process.env.COMPANY_NAME || 'ASSETMAGNETS';
    const clientUrl = process.env.CLIENT_URL || 'https://www.assetmagnets.com';
    const year = new Date().getFullYear();
    const date = new Date().toLocaleDateString('en-IN', {
        day: 'numeric', month: 'long', year: 'numeric'
    });
    const time = new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit', minute: '2-digit', hour12: true
    });

    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Job Application - ${companyName}</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f5f0e8; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f5f0e8; padding: 30px 0;">
            <tr>
                <td align="center">
                    <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">
                        
                        <!-- Header with Dark Slate Gradient (Admin Emails) -->
                        <tr>
                            <td style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 40px 40px 30px; text-align: center;">
                                
                                <!-- Logo -->
                                <div style="margin-bottom: 20px; text-align: center;">
                                    <img src="https://www.assetmagnets.com/Assetmagnet_logo.png" alt="ASSETMAGNETS Logo" style="height: 60px; width: auto; max-width: 220px; display: block; margin: 0 auto; border-radius: 8px;" />
                                </div>

                                <div style="width: 60px; height: 60px; background-color: rgba(234,88,12,0.2); border: 2px solid rgba(234,88,12,0.4); border-radius: 50%; margin: 0 auto 16px; line-height: 58px; font-size: 28px;">
                                    <span style="color: #fb923c;">💼</span>
                                </div>
                                <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.5px;">
                                    New Job Application
                                </h1>
                                <p style="color: rgba(255,255,255,0.7); margin: 8px 0 0; font-size: 14px;">
                                    ${date} at ${time}
                                </p>
                            </td>
                        </tr>

                        <!-- Body Section -->
                        <tr>
                            <td style="padding: 36px 40px 24px;">
                                <p style="font-size: 15px; color: #555770; line-height: 1.7; margin: 0 0 20px;">
                                    A new job application has been submitted. Here are the details:
                                </p>
                                
                                <!-- Application Details Table -->
                                <table border="0" cellpadding="12" cellspacing="0" style="width: 100%; border-collapse: collapse; background-color: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0;">
                                    <tr>
                                        <td style="width: 30%; color: #64748b; font-size: 13px; font-weight: 600; border-bottom: 1px solid #e2e8f0;">Position</td>
                                        <td style="color: #0f172a; font-size: 14px; font-weight: 700; border-bottom: 1px solid #e2e8f0;">${jobTitle}</td>
                                    </tr>
                                    <tr>
                                        <td style="width: 30%; color: #64748b; font-size: 13px; font-weight: 600; border-bottom: 1px solid #e2e8f0;">Applicant</td>
                                        <td style="color: #0f172a; font-size: 14px; font-weight: 600; border-bottom: 1px solid #e2e8f0;">${applicantName}</td>
                                    </tr>
                                    <tr>
                                        <td style="width: 30%; color: #64748b; font-size: 13px; font-weight: 600; border-bottom: 1px solid #e2e8f0;">Email</td>
                                        <td style="color: #0f172a; font-size: 14px; font-weight: 600; border-bottom: 1px solid #e2e8f0;">
                                            <a href="mailto:${applicantEmail}" style="color: #ea580c; text-decoration: none;">${applicantEmail}</a>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="width: 30%; color: #64748b; font-size: 13px; font-weight: 600; border-bottom: 1px solid #e2e8f0;">Phone</td>
                                        <td style="color: #0f172a; font-size: 14px; font-weight: 600; border-bottom: 1px solid #e2e8f0;">${applicantPhone || 'Not provided'}</td>
                                    </tr>
                                    <tr>
                                        <td style="width: 30%; color: #64748b; font-size: 13px; font-weight: 600; vertical-align: top; padding-top: 16px;">Details</td>
                                        <td style="color: #334155; font-size: 14px; white-space: pre-wrap; line-height: 1.6; padding-top: 16px;">${coverLetter}</td>
                                    </tr>
                                </table>
                            </td>
                        </tr>

                        <!-- CTA Button -->
                        <tr>
                            <td style="padding: 8px 40px 12px; text-align: center;">
                                <a href="${clientUrl}/admin/careers" style="display: inline-block; background: linear-gradient(135deg, #ea580c 0%, #c2410c 100%); color: #ffffff; text-decoration: none; padding: 14px 36px; border-radius: 8px; font-weight: 700; font-size: 15px; letter-spacing: 0.3px;">
                                    Review Application →
                                </a>
                            </td>
                        </tr>

                        <!-- Note -->
                        <tr>
                            <td style="padding: 12px 40px 28px; text-align: center;">
                                <p style="font-size: 13px; color: #94a3b8; margin: 0;">
                                    Resume is attached to the application in the admin panel.
                                </p>
                            </td>
                        </tr>

                        <!-- Dark Footer -->
                        <tr>
                            <td style="background-color: #0f172a; padding: 20px 40px; text-align: center;">
                                <p style="font-size: 11px; color: #64748b; margin: 0; line-height: 1.6;">
                                    &copy; ${year} ${companyName}. System Notification.<br>
                                    You can reply to this email to contact the applicant directly.
                                </p>
                            </td>
                        </tr>

                    </table>
                </td>
            </tr>
        </table>
    </body>
    </html>
    `;
};

/**
 * Sends a notification email to the admin about a new job application.
 * @param {object} applicationData - The job application data
 * @param {string} applicationData.applicantName - Name of the applicant
 * @param {string} applicationData.applicantEmail - Email of the applicant
 * @param {string} applicationData.applicantPhone - Phone of the applicant (parsed from coverLetter)
 * @param {string} applicationData.jobTitle - Title of the job
 * @param {string} applicationData.coverLetter - Cover letter / contact details
 * @param {string} [applicationData.resumeUrl] - Base64 data URI of the resume file
 */
export const sendAdminJobApplicationEmail = async (applicationData) => {
    try {
        if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
            console.warn('SMTP credentials not configured. Skipping admin job application notification.');
            return;
        }
        const adminEmail = process.env.COMPANY_EMAIL || process.env.SMTP_USER;
        const transporter = createTransporter();
        const mailOptions = {
            from: `"${process.env.COMPANY_NAME || 'Asset Magnets'} System" <${process.env.COMPANY_EMAIL || process.env.SMTP_USER}>`,
            to: adminEmail,
            replyTo: applicationData.applicantEmail,
            subject: `🆕 New Job Application: ${applicationData.applicantName} → ${applicationData.jobTitle}`,
            html: generateAdminJobApplicationHTML(
                applicationData.applicantName,
                applicationData.applicantEmail,
                applicationData.applicantPhone,
                applicationData.jobTitle,
                applicationData.coverLetter
            ),
            attachments: []
        };

        // Attach resume if available
        if (applicationData.resumeUrl) {
            try {
                // Sanitize applicant name for filename
                const safeName = (applicationData.applicantName || 'Applicant')
                    .replace(/[^a-zA-Z0-9\s]/g, '')
                    .replace(/\s+/g, '_')
                    .substring(0, 50);

                if (applicationData.resumeUrl.startsWith('http')) {
                    // Cloudinary or remote URL
                    // Attempt to infer extension from URL, fallback to .pdf
                    const urlLower = applicationData.resumeUrl.toLowerCase();
                    const ext = urlLower.includes('.docx') ? '.docx' : 
                                urlLower.includes('.doc') ? '.doc' : '.pdf';

                    mailOptions.attachments.push({
                        filename: `Resume_${safeName}${ext}`,
                        path: applicationData.resumeUrl
                    });
                } else if (applicationData.resumeUrl.startsWith('data:')) {
                    // Fallback for legacy Base64 entries
                    const parts = applicationData.resumeUrl.split(',');
                    if (parts.length === 2) {
                        const headerMatch = parts[0].match(/^data:(.+);base64$/);
                        if (headerMatch) {
                            const mimeType = headerMatch[1];
                            const base64Data = parts[1];

                            // Determine file extension from MIME type
                            const extMap = {
                                'application/pdf': '.pdf',
                                'application/msword': '.doc',
                                'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx'
                            };
                            const ext = extMap[mimeType] || '.pdf';

                            mailOptions.attachments.push({
                                filename: `Resume_${safeName}${ext}`,
                                content: Buffer.from(base64Data, 'base64'),
                                contentType: mimeType
                            });
                        }
                    }
                }
            } catch (attachErr) {
                console.error('Error attaching resume to admin email:', attachErr);
                // Continue sending email without attachment
            }
        }

        const info = await transporter.sendMail(mailOptions);
        console.log(`Admin job application notification sent for ${applicationData.applicantEmail} [MessageId: ${info.messageId}]`);
        return true;
    } catch (error) {
        console.error('Error sending admin job application notification:', error);
        return false;
    }
};

/**
 * Send an email to the applicant when they are shortlisted
 */
export const sendApplicantShortlistedEmail = async (to, applicantName, jobTitle) => {
    const companyName = process.env.COMPANY_NAME || 'ASSETMAGNETS';
    const subject = `Congratulations! You've been shortlisted for ${jobTitle} at ${companyName}`;
    const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head><meta charset="UTF-8"></head>
    <body style="margin: 0; padding: 0; background-color: #f4f4f4; font-family: Arial, sans-serif;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f4f4f4; padding: 40px 0;">
            <tr>
                <td align="center">
                    <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; overflow: hidden;">
                        <tr>
                            <td style="background-color: #333333; padding: 30px 40px; text-align: left;">
                                <img src="https://www.assetmagnets.com/Assetmagnet_logo.png" alt="${companyName} Logo" style="height: 40px; display: block;" />
                            </td>
                        </tr>
                        <tr>
                            <td style="padding: 40px;">
                                <p style="font-size: 16px; margin: 0 0 25px;">Hi ${applicantName ? applicantName.toUpperCase() : 'APPLICANT'},</p>
                                <p style="font-size: 15px; line-height: 1.6; margin: 0 0 20px;">
                                    Great news! We have reviewed your application for the <strong>${jobTitle}</strong> position, and we're excited to let you know that your profile has been <strong>shortlisted</strong> for the next round.
                                </p>
                                <p style="font-size: 15px; line-height: 1.6; margin: 0 0 20px;">
                                    Our hiring team was very impressed with your background. Someone from our human resources team will be reaching out to you shortly via email or phone to schedule an interview and discuss the next steps in our process.
                                </p>
                                <p style="font-size: 15px; line-height: 1.6; margin: 0 0 35px;">
                                    Congratulations again, and we look forward to speaking with you!
                                </p>
                                <p style="font-size: 15px; line-height: 1.6; margin: 0;">All the best,<br>${companyName} Recruitment Team</p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </body>
    </html>
    `;

    try {
        const transporter = createTransporter();
        const mailOptions = {
            from: `"${companyName} Careers" <${process.env.SMTP_USER}>`,
            to: to,
            subject: subject,
            html: html
        };
        const info = await transporter.sendMail(mailOptions);
        console.log(`Shortlist email sent to ${to} [MessageId: ${info.messageId}]`);
        return true;
    } catch (error) {
        console.error('Error sending shortlist email:', error);
        return false;
    }
};

/**
 * Send an email to the applicant when they are rejected
 */
export const sendApplicantRejectedEmail = async (to, applicantName, jobTitle) => {
    const companyName = process.env.COMPANY_NAME || 'ASSETMAGNETS';
    const subject = `Update on your application for ${jobTitle} at ${companyName}`;
    const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head><meta charset="UTF-8"></head>
    <body style="margin: 0; padding: 0; background-color: #f4f4f4; font-family: Arial, sans-serif;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f4f4f4; padding: 40px 0;">
            <tr>
                <td align="center">
                    <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; overflow: hidden;">
                        <tr>
                            <td style="background-color: #333333; padding: 30px 40px; text-align: left;">
                                <img src="https://www.assetmagnets.com/Assetmagnet_logo.png" alt="${companyName} Logo" style="height: 40px; display: block;" />
                            </td>
                        </tr>
                        <tr>
                            <td style="padding: 40px;">
                                <p style="font-size: 16px; margin: 0 0 25px;">Hi ${applicantName ? applicantName.toUpperCase() : 'APPLICANT'},</p>
                                <p style="font-size: 15px; line-height: 1.6; margin: 0 0 20px;">
                                    Thank you for taking the time to apply for the <strong>${jobTitle}</strong> position at ${companyName}, and for your interest in joining our team.
                                </p>
                                <p style="font-size: 15px; line-height: 1.6; margin: 0 0 20px;">
                                    We have carefully reviewed your application and resume. While we appreciate your qualifications, we have decided to move forward with other candidates whose experience more closely matches our immediate needs for this specific role.
                                </p>
                                <p style="font-size: 15px; line-height: 1.6; margin: 0 0 35px;">
                                    We will keep your resume in our database and may reach out if a position opens up that is a better fit for your skills. We wish you the best of luck in your job search and future career endeavors.
                                </p>
                                <p style="font-size: 15px; line-height: 1.6; margin: 0;">Sincerely,<br>${companyName} Recruitment Team</p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </body>
    </html>
    `;

    try {
        const transporter = createTransporter();
        const mailOptions = {
            from: `"${companyName} Careers" <${process.env.SMTP_USER}>`,
            to: to,
            subject: subject,
            html: html
        };
        const info = await transporter.sendMail(mailOptions);
        console.log(`Rejection email sent to ${to} [MessageId: ${info.messageId}]`);
        return true;
    } catch (error) {
        console.error('Error sending rejection email:', error);
        return false;
    }
};
