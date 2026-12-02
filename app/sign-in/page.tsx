import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { directChannelOn } from '@/lib/site';
import { SiteShell } from '@/components/SiteShell';
import { SignInForm } from '@/components/dashboard/SignInForm';
import { currentStaff } from '@/lib/server/staff';

export const metadata: Metadata = { title: 'Staff sign-in | Amihan', robots: { index: false } };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ link?: string }> }) {
  if (!directChannelOn) notFound();
  if (await currentStaff()) redirect('/dashboard');
  const expired = (await searchParams).link === 'expired';
  return (
    <SiteShell back={{ href: '/', label: 'Home' }}>
      <div className="v2-wrap signin">
        <h1>Staff sign-in</h1>
        <p className="signin__lead">We email you a link that signs you in. Only staff addresses get one.</p>
        {expired && <p className="book__alert" role="alert">That link has expired or was already used. Ask for a new one.</p>}
        <SignInForm />
      </div>
    </SiteShell>
  );
}
