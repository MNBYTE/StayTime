import fetch from 'node-fetch';

const EMAIL_PROXY_URL = process.env.EMAIL_PROXY_URL;
const EMAIL_PROXY_KEY = process.env.EMAIL_PROXY_KEY;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

export class EmailService {
  // Generate 6-digit code
  static generateVerificationCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Send verification email for Stay-Time
  static async sendVerificationEmail(toEmail, verificationCode, username) {
    const subject = 'Verify Your Stay-Time Account';
    
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
            line-height: 1.6; 
            color: #333; 
            max-width: 600px; 
            margin: 0 auto; 
            padding: 20px; 
          }
          .header { 
            background: #1a1a1a; 
            color: white; 
            padding: 30px; 
            text-align: center; 
            border-radius: 8px 8px 0 0; 
          }
          .hourglass-icon {
            font-size: 48px;
            margin-bottom: 15px;
          }
          .content { 
            background: #f8f9fa; 
            padding: 30px; 
            border-radius: 0 0 8px 8px; 
          }
          .code-container { 
            background: white; 
            border: 2px dashed #ddd; 
            padding: 25px; 
            text-align: center; 
            margin: 25px 0; 
            border-radius: 8px; 
            font-family: monospace; 
          }
          .verification-code { 
            font-size: 32px; 
            letter-spacing: 8px; 
            color: #1a1a1a; 
            font-weight: bold; 
            margin: 10px 0; 
          }
          .expiry-note { 
            color: #666; 
            font-size: 14px; 
            margin-top: 10px; 
          }
          .cta-button {
            display: inline-block;
            background: #1a1a1a;
            color: white;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 4px;
            margin: 20px 0;
          }
          .footer { 
            text-align: center; 
            margin-top: 30px; 
            padding-top: 20px; 
            border-top: 1px solid #ddd; 
            color: #666; 
            font-size: 12px; 
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="hourglass-icon">⏳</div>
          <h1 style="margin: 0; font-weight: 300;">Stay-Time</h1>
          <p style="margin: 5px 0 0 0; opacity: 0.8;">Time-focused digital mindfulness</p>
        </div>
        <div class="content">
          <p>Hello <strong>${username}</strong>,</p>
          <p>Welcome to Stay-Time! To start competing on the leaderboard and tracking your focused time, please verify your email address using this 6-digit code:</p>
          
          <div class="code-container">
            <div class="verification-code">${verificationCode}</div>
            <p class="expiry-note">This code expires in 15 minutes</p>
          </div>
          
          <p>Enter this code on the verification page to activate your competitive account.</p>
          
          <p style="text-align: center;">
            <a href="${FRONTEND_URL}/verify?code=${verificationCode}&email=${encodeURIComponent(toEmail)}" class="cta-button">
              Verify Email Address
            </a>
          </p>
          
          <p><em>Why verify?</em> Email verification is required for Competitive Mode to ensure fair leaderboard rankings and prevent duplicate accounts.</p>
          
          <p>If you didn't create an account with Stay-Time, you can safely ignore this email.</p>
          
          <div class="footer">
            <p>⏳ Stay-Time — Stay present. Measure focus.</p>
            <p>This is an automated message, please do not reply</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const textContent = `
      Stay-Time Account Verification
      
      Hello ${username},
      
      Welcome to Stay-Time! To start competing on the leaderboard and tracking your focused time, please verify your email address using this 6-digit code:
      
      Verification Code: ${verificationCode}
      (Expires in 15 minutes)
      
      Enter this code on the verification page to activate your competitive account.
      
      Verification Link: ${FRONTEND_URL}/verify?code=${verificationCode}&email=${encodeURIComponent(toEmail)}
      
      Why verify? Email verification is required for Competitive Mode to ensure fair leaderboard rankings and prevent duplicate accounts.
      
      If you didn't create an account with Stay-Time, you can safely ignore this email.
      
      ---
      Stay-Time — Stay present. Measure focus.
      This is an automated message, please do not reply
    `;

    return await this.sendEmailViaProxy(toEmail, subject, htmlContent, textContent);
  }

  // Generic email sending via proxy (same as your implementation)
  static async sendEmailViaProxy(toEmail, subject, htmlContent, textContent = null) {
    try {
      const payload = {
        to: toEmail,
        subject,
        html: htmlContent,
        text: textContent || this.htmlToText(htmlContent),
        fromName: 'Stay-Time',
        fromEmail: process.env.ADMIN_EMAIL || 'noreply@digitalhourglass.com',
        smtpHost: process.env.SMTP_HOST,
        smtpPort: parseInt(process.env.SMTP_PORT),
        smtpUser: process.env.ADMIN_EMAIL,
        smtpPass: process.env.SMTP_PASS,
      };

      const response = await fetch(EMAIL_PROXY_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': EMAIL_PROXY_KEY,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Email proxy error: ${response.status} ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Email sending error:', error);
      throw new Error(`Failed to send email: ${error.message}`);
    }
  }

  // Convert HTML to plain text
  static htmlToText(html) {
    return html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<p\s*\/?>/gi, '\n\n')
      .replace(/<[^>]+>/g, '')
      .replace(/\n\s*\n/g, '\n\n')
      .trim();
  }
}