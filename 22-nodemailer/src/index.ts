// step 1: import the required libraries
import express, { Request, Response } from "express";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

// step 2: create the express app
const app = express();

// step 3: use the express.json middleware
app.use(express.json());

// step 4: create email transporter
const transporter = nodemailer.createTransporter({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER || 'your-email@gmail.com',
    pass: process.env.SMTP_PASS || 'your-app-password'
  }
});

// step 5: verify transporter configuration
transporter.verify((error, success) => {
  if (error) {
    console.log('❌ Email transporter error:', error);
  } else {
    console.log('✅ Email server is ready to send messages');
  }
});

// step 6: email interfaces
interface EmailData {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

interface EmailTemplate {
  welcome: (name: string) => { subject: string; html: string };
  verification: (name: string, code: string) => { subject: string; html: string };
  passwordReset: (name: string, resetLink: string) => { subject: string; html: string };
  newsletter: (name: string, content: string) => { subject: string; html: string };
}

// step 7: email templates
const emailTemplates: EmailTemplate = {
  welcome: (name: string) => ({
    subject: '🎉 Welcome to our platform!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #333;">Welcome ${name}! 🎉</h1>
        <p>Thank you for joining our platform. We're excited to have you on board!</p>
        <div style="background: #f0f0f0; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>What's next?</h3>
          <ul>
            <li>Complete your profile</li>
            <li>Explore our features</li>
            <li>Connect with other users</li>
          </ul>
        </div>
        <p>If you have any questions, feel free to reach out to our support team.</p>
        <p>Best regards,<br>The Team</p>
      </div>
    `
  }),
  
  verification: (name: string, code: string) => ({
    subject: '🔐 Verify your email address',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #333;">Email Verification</h1>
        <p>Hi ${name},</p>
        <p>Please use the following verification code to confirm your email address:</p>
        <div style="background: #007bff; color: white; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
          <h2 style="margin: 0; font-size: 32px; letter-spacing: 4px;">${code}</h2>
        </div>
        <p>This code will expire in 15 minutes.</p>
        <p>If you didn't request this verification, please ignore this email.</p>
      </div>
    `
  }),
  
  passwordReset: (name: string, resetLink: string) => ({
    subject: '🔑 Password Reset Request',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #333;">Password Reset</h1>
        <p>Hi ${name},</p>
        <p>You requested to reset your password. Click the button below to create a new password:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetLink}" style="background: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Reset Password</a>
        </div>
        <p>This link will expire in 1 hour.</p>
        <p>If you didn't request this reset, please ignore this email.</p>
        <p style="color: #666; font-size: 12px;">If the button doesn't work, copy and paste this link: ${resetLink}</p>
      </div>
    `
  }),
  
  newsletter: (name: string, content: string) => ({
    subject: '📰 Newsletter - Latest Updates',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #333;">📰 Newsletter</h1>
        <p>Hi ${name},</p>
        <p>Here are the latest updates from our platform:</p>
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          ${content}
        </div>
        <p>Thank you for being part of our community!</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
        <p style="color: #666; font-size: 12px;">
          You received this email because you subscribed to our newsletter. 
          <a href="#" style="color: #007bff;">Unsubscribe</a>
        </p>
      </div>
    `
  })
};

// step 8: email sending function
async function sendEmail(emailData: EmailData): Promise<boolean> {
  try {
    const mailOptions = {
      from: `"Express Mailer" <${process.env.SMTP_USER}>`,
      to: emailData.to,
      subject: emailData.subject,
      text: emailData.text,
      html: emailData.html
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('❌ Email sending failed:', error);
    return false;
  }
}

// step 9: create the root endpoint
app.get('/', (_req: Request, res: Response) => {
  res.json({
    message: '📧 Email sending with Nodemailer',
    endpoints: {
      'POST /send-email': 'Send custom email',
      'POST /send-welcome': 'Send welcome email',
      'POST /send-verification': 'Send verification email',
      'POST /send-password-reset': 'Send password reset email',
      'POST /send-newsletter': 'Send newsletter email'
    },
    templates: ['welcome', 'verification', 'passwordReset', 'newsletter']
  });
});

// step 10: send custom email endpoint
app.post('/send-email', async (req: Request, res: Response) => {
  const { to, subject, text, html } = req.body;
  
  if (!to || !subject || (!text && !html)) {
    return res.status(400).json({ 
      error: 'Missing required fields: to, subject, and (text or html)' 
    });
  }
  
  const success = await sendEmail({ to, subject, text, html });
  
  if (success) {
    res.json({ message: '✅ Email sent successfully' });
  } else {
    res.status(500).json({ error: '❌ Failed to send email' });
  }
});

// step 11: template-based email endpoints
app.post('/send-welcome', async (req: Request, res: Response) => {
  const { to, name } = req.body;
  
  if (!to || !name) {
    return res.status(400).json({ error: 'Missing required fields: to, name' });
  }
  
  const template = emailTemplates.welcome(name);
  const success = await sendEmail({ to, ...template });
  
  res.json({ 
    message: success ? '✅ Welcome email sent' : '❌ Failed to send email',
    template: 'welcome'
  });
});

app.post('/send-verification', async (req: Request, res: Response) => {
  const { to, name } = req.body;
  
  if (!to || !name) {
    return res.status(400).json({ error: 'Missing required fields: to, name' });
  }
  
  const code = Math.random().toString(36).substring(2, 8).toUpperCase();
  const template = emailTemplates.verification(name, code);
  const success = await sendEmail({ to, ...template });
  
  res.json({ 
    message: success ? '✅ Verification email sent' : '❌ Failed to send email',
    template: 'verification',
    code: success ? code : undefined
  });
});

app.post('/send-password-reset', async (req: Request, res: Response) => {
  const { to, name } = req.body;
  
  if (!to || !name) {
    return res.status(400).json({ error: 'Missing required fields: to, name' });
  }
  
  const resetToken = Math.random().toString(36).substring(2, 15);
  const resetLink = `http://localhost:4000/reset-password?token=${resetToken}`;
  const template = emailTemplates.passwordReset(name, resetLink);
  const success = await sendEmail({ to, ...template });
  
  res.json({ 
    message: success ? '✅ Password reset email sent' : '❌ Failed to send email',
    template: 'passwordReset',
    resetToken: success ? resetToken : undefined
  });
});

app.post('/send-newsletter', async (req: Request, res: Response) => {
  const { to, name, content } = req.body;
  
  if (!to || !name || !content) {
    return res.status(400).json({ error: 'Missing required fields: to, name, content' });
  }
  
  const template = emailTemplates.newsletter(name, content);
  const success = await sendEmail({ to, ...template });
  
  res.json({ 
    message: success ? '✅ Newsletter sent' : '❌ Failed to send email',
    template: 'newsletter'
  });
});

// step 12: start the server
app.listen(4000, () => {
  console.log('🚀 Nodemailer server running at http://localhost:4000');
  console.log('📧 Configure SMTP settings in .env file');
});
