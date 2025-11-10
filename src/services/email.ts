import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY!);

export const sendOTPEmail = async (
    email: string,
    otp: string,
    firstname: string
): Promise<void> => {
    const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Verify Your Email</title>
    </head>
    <body style="margin: 0; padding: 0; background: #f8f9fa; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
        <div style="max-width: 560px; margin: 0 auto; padding: 40px 20px;">
            
            <!-- Header -->
            <div style="background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 40px 40px; margin-bottom: 16px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
                
                <!-- Icon -->
                <div style="width: 48px; height: 48px; background: #111827; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 24px;">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3 8L10.89 13.26C11.5 13.67 12.5 13.67 13.11 13.26L21 8M5 19H19C20.1046 19 21 18.1046 21 17V7C21 5.89543 20.1046 5 19 5H5C3.89543 5 3 5.89543 3 7V17C3 18.1046 3.89543 19 5 19Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </div>
                
                <h1 style="margin: 0 0 12px; font-size: 24px; font-weight: 600; color: #111827; line-height: 1.3; letter-spacing: -0.5px;">
                    Verify your email address
                </h1>
                
                <p style="margin: 0 0 32px; font-size: 14px; color: #6b7280; line-height: 1.6;">
                    Hi ${firstname}, thank you for signing up to AuthCore. Please use the verification code below to confirm your email address and activate your account.
                </p>
                
                <!-- OTP Box -->
                <div style="background: #f9fafb; border: 1px solid #d1d5db; border-radius: 8px; padding: 32px; text-align: center; margin-bottom: 32px;">
                    <p style="margin: 0 0 12px; font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px;">
                        OTP Verification Code
                    </p>
                    <div style="font-size: 36px; font-weight: 700; letter-spacing: 10px; color: #111827; font-variant-numeric: tabular-nums;">
                        ${otp}
                    </div>
                </div>
                
                <!-- Info Box -->
                <div style="background: #f3f4f6; border-left: 3px solid #9ca3af; border-radius: 4px; padding: 16px 20px; margin-bottom: 32px;">
                    <p style="margin: 0; font-size: 14px; color: #374151; line-height: 1.5;">
                        ⚠️ <strong>Important:</strong> This code will expire in 10 minutes for security reasons.
                    </p>
                </div>
                
                <p style="margin: 0; font-size: 14px; color: #9ca3af; line-height: 1.6;">
                    If you didn't create an account with AuthCore, please ignore this email or contact our support team if you have concerns.
                </p>
                
            </div>
            
            <!-- Footer -->
            <div style="text-align: center; padding: 24px 0;">
                <p style="margin: 0 0 8px; font-size: 13px; color: #6b7280;">
                    Need help? <a href="mailto:support@authcore.com" style="color: #111827; text-decoration: underline;">Contact Support</a>
                </p>
                <p style="margin: 0; font-size: 12px; color: #9ca3af;">
                    © 2025 AuthCore. All rights reserved.
                </p>
            </div>
            
        </div>
    </body>
    </html>
    `;

    try {
        const result = await resend.emails.send({
            from: "AuthCore <onboarding@resend.dev>",
            to: email,
            subject: "Verify Your Email - AuthCore",
            html,
        });

        if (result.error) {
            console.error("Resend Email Error:", result.error);
            throw new Error("Failed to send verification email");
        }

        console.log(`OTP email sent to ${email}`);
    } catch (error) {
        console.error("Email sending failed:", error);
        throw new Error("Failed to send verification email");
    }
};

export const generateOTP = (): string => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};
