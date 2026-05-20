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
