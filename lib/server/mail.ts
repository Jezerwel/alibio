import 'server-only';
import nodemailer from 'nodemailer';
import type { Mail } from '@/lib/booking/messages';

// One SMTP path for every environment: Resend's SMTP in production (smtp.resend.com, user "resend", the API key as
// password), the local mail catcher in development (Mailpit, from `npx supabase start`).
let transport: ReturnType<typeof nodemailer.createTransport> | null = null;
function smtp() {
  if (transport) return transport;
  const host = process.env.SMTP_HOST;
  if (!host) throw new Error('SMTP_HOST is not set (see .env.example)');
  transport = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT ?? 465),
    secure: process.env.SMTP_SECURE !== 'false',
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  return transport;
}

/** sends one email; a failure is logged and reported, never thrown, so a mail outage cannot lose a request */
export async function sendMail(to: string | string[], mail: Mail, replyTo?: string): Promise<boolean> {
  const list = (Array.isArray(to) ? to : [to]).filter(Boolean);
  if (!list.length) return false;
  try {
    await smtp().sendMail({ from: process.env.MAIL_FROM, to: list, replyTo, subject: mail.subject, text: mail.text });
    return true;
  } catch (e) {
    console.error('[mail] failed:', mail.subject, e instanceof Error ? e.message : e);
    return false;
  }
}

export const siteUrl = () => (process.env.SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
