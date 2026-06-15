/**
 * Queue System — Future BullMQ Integration
 *
 * Currently a no-op stub that processes jobs synchronously.
 * When ready to enable:
 * 1. npm install bullmq
 * 2. Ensure Redis is configured
 * 3. Uncomment the real implementation
 * 4. Import workers in server.ts
 */

export interface EmailJob {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface NotificationJob {
  userId: string;
  type: string;
  title: string;
  message: string;
  link?: string;
}

// ─── Stub (synchronous, no queue) ────────────────────────────────────────────

import { sendEmail } from '../utils/email';
import { Notification } from '../models/Notification';
import { logger } from '../utils/logger';

export const emailQueue = {
  add: async (_name: string, job: EmailJob) => {
    // In stub mode, process immediately (synchronous)
    await sendEmail(job);
  },
};

export const notificationQueue = {
  add: async (_name: string, job: NotificationJob) => {
    await Notification.create({
      userId: job.userId,
      type: job.type,
      title: job.title,
      message: job.message,
      link: job.link,
    });
  },
};

// ─── Real Implementation (uncomment when Redis + BullMQ ready) ───────────────

/*
import { Queue, Worker } from 'bullmq';
import { redisConnection } from './redis';

// Email Queue
export const emailQueue = new Queue<EmailJob>('emails', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 2000 },
    removeOnComplete: 100,
    removeOnFail: 50,
  },
});

const emailWorker = new Worker<EmailJob>(
  'emails',
  async (job) => {
    await sendEmail(job.data);
    logger.info(`Email sent to ${job.data.to}: ${job.data.subject}`);
  },
  { connection: redisConnection, concurrency: 5 }
);

emailWorker.on('failed', (job, err) => {
  logger.error(`Email job failed: ${job?.id} — ${err.message}`);
});

// Notification Queue
export const notificationQueue = new Queue<NotificationJob>('notifications', {
  connection: redisConnection,
  defaultJobOptions: { attempts: 3, removeOnComplete: 200 },
});

const notificationWorker = new Worker<NotificationJob>(
  'notifications',
  async (job) => {
    await Notification.create(job.data);
  },
  { connection: redisConnection, concurrency: 10 }
);

// Usage in services:
// await emailQueue.add('send', { to, subject, html });
// await notificationQueue.add('create', { userId, type, title, message });
*/
