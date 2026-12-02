import { connection } from 'next/server';
import { FeedRow, PaymentForm, StaffList, SyncButton } from '@/components/dashboard/SettingsForms';
import { destinations } from '@/lib/site';
import { siteUrl } from '@/lib/server/mail';
import { requireStaff } from '@/lib/server/staff';
import { settingsData } from '@/lib/server/dashboard';

export default async function SettingsPage() {
  await connection();
  const me = await requireStaff();
  const data = await settingsData();
  return (
    <div className="dash__page">
      <h1 className="dash__h1">Settings</h1>

      <section className="dash__section" aria-labelledby="h-cal">
        <div className="dash__section-head">
          <h2 id="h-cal">Calendars</h2>
          <SyncButton />
        </div>
        <p className="dash__help">
          Paste each place&rsquo;s calendar export link from Airbnb and Booking.com; we read them every 15 minutes. Then add
          the place&rsquo;s Amihan link to Airbnb and Booking.com as an imported calendar, so they block the nights guests ask
          for here.
        </p>
        <div className="dash__cards">
          {destinations.map((p) => {
            const f = data.feeds.find((x) => x.destination === p.slug);
            return (
              <FeedRow key={p.slug} slug={p.slug} label={`${p.name}, ${p.location}`}
                airbnb={f?.airbnb_ical_url ?? ''} bookingCom={f?.booking_com_ical_url ?? ''}
                exportUrl={`${siteUrl()}/api/ical/${p.slug}/${f?.export_token ?? ''}.ics`}
                lastSynced={f?.last_synced_at ?? null} error={f?.last_sync_error ?? null} />
            );
          })}
        </div>
      </section>

      <section className="dash__section" aria-labelledby="h-pay">
        <h2 id="h-pay">Payment message</h2>
        <p className="dash__help">Each acceptance starts from this message. You can change it before you send it.</p>
        <PaymentForm initial={data.paymentMessage} />
      </section>

      <section className="dash__section" aria-labelledby="h-staff">
        <h2 id="h-staff">Staff</h2>
        <p className="dash__help">Everyone here can sign in and do everything in the Dashboard.</p>
        <StaffList staff={data.staff.map((s) => ({ userId: s.user_id, email: s.email }))} me={me.userId} />
      </section>
    </div>
  );
}
