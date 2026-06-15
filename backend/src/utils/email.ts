import nodemailer from 'nodemailer';
import { config } from '../config';
import { logger } from './logger';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

const createTransporter = () => {
  return nodemailer.createTransport({
    host: config.email.host,
    port: config.email.port,
    secure: config.email.port === 465,
    auth: {
      user: config.email.user,
      pass: config.email.pass,
    },
  });
};

export const sendEmail = async (options: EmailOptions): Promise<void> => {
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"${config.email.fromName}" <${config.email.from}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });
    logger.info(`Email sent to ${options.to}: ${options.subject}`);
  } catch (error) {
    logger.error(`Email sending failed: ${error}`);
    // Don't throw - email failures shouldn't break the main flow
  }
};

export const emailTemplates = {
  verification: (name: string, token: string, clientUrl: string) => ({
    subject: 'Verify your CloudHire account',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #2563eb;">Welcome to CloudHire!</h1>
        <p>Hi ${name},</p>
        <p>Please verify your email address by clicking the button below:</p>
        <a href="${clientUrl}/verify-email?token=${token}" 
           style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 16px 0;">
          Verify Email
        </a>
        <p>This link expires in 24 hours.</p>
        <p>If you didn't create an account, please ignore this email.</p>
        <hr>
        <p style="color: #6b7280; font-size: 12px;">CloudHire - Connecting Talent with Opportunity</p>
      </div>
    `,
  }),

  passwordReset: (name: string, token: string, clientUrl: string) => ({
    subject: 'Reset your CloudHire password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #2563eb;">Password Reset</h1>
        <p>Hi ${name},</p>
        <p>You requested a password reset. Click the button below to proceed:</p>
        <a href="${clientUrl}/reset-password?token=${token}"
           style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 16px 0;">
          Reset Password
        </a>
        <p>This link expires in 1 hour.</p>
        <p>If you didn't request this, please ignore this email and your password will remain unchanged.</p>
        <hr>
        <p style="color: #6b7280; font-size: 12px;">CloudHire - Connecting Talent with Opportunity</p>
      </div>
    `,
  }),

  applicationReceived: (candidateName: string, jobTitle: string, companyName: string) => ({
    subject: `Application received for ${jobTitle} at ${companyName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #2563eb;">Application Submitted!</h1>
        <p>Hi ${candidateName},</p>
        <p>Your application for <strong>${jobTitle}</strong> at <strong>${companyName}</strong> has been received.</p>
        <p>You can track your application status in your CloudHire dashboard.</p>
        <hr>
        <p style="color: #6b7280; font-size: 12px;">CloudHire - Connecting Talent with Opportunity</p>
      </div>
    `,
  }),

  applicationStatusUpdate: (candidateName: string, jobTitle: string, status: string) => ({
    subject: `Application update: ${jobTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #2563eb;">Application Update</h1>
        <p>Hi ${candidateName},</p>
        <p>Your application for <strong>${jobTitle}</strong> has been updated to: <strong>${status}</strong>.</p>
        <p>Login to your CloudHire dashboard for more details.</p>
        <hr>
        <p style="color: #6b7280; font-size: 12px;">CloudHire - Connecting Talent with Opportunity</p>
      </div>
    `,
  }),
};
