import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Toaster } from 'sonner';
import { display, rootFaces, text } from '@/components/fonts';
import { DashboardNav } from '@/components/dashboard/DashboardNav';
import { notFound } from 'next/navigation';
import { directChannelOn } from '@/lib/site';
import { requireStaff } from '@/lib/server/staff';
import { signOutAction } from './actions';
import '@/components/variants/v2.css';
import '@/components/booking/book.css';
import '@/components/dashboard/dashboard.css';

export const metadata: Metadata = { title: 'Dashboard | Amihan', robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: '#f3eee5', colorScheme: 'light' };

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  if (!directChannelOn) notFound();
  const staff = await requireStaff();
  return (
    <div className={`v2 dash ${display.variable} ${text.variable}`}>
      <style>{rootFaces}</style>
      <header className="dash__top">
        <div className="dash__bar">
          <a href="/dashboard" className="dash__logo" aria-label="Amihan Dashboard">
            <img src="/assets/brand/amihan-emblem.svg" alt="" width={32} height={32} />
            <span>Dashboard</span>
          </a>
          <DashboardNav />
          <form action={signOutAction} className="dash__me">
            <span className="dash__email">{staff.email}</span>
            <button type="submit" className="book__text-button">Sign out</button>
          </form>
        </div>
      </header>
      <main className="dash__main">{children}</main>
      <Toaster position="top-center" toastOptions={{ className: 'dash-toast' }} />
    </div>
  );
}
