import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { site } from '@/lib/site';
import { HOLD_HOURS, ID_KEEP_DAYS_AFTER_STAY } from '@/lib/booking/rules';

export const metadata: Metadata = { title: 'Privacy notice | Amihan' };

// DRAFT, needs legal review (docs/adr/0004). The contact address is still the placeholder in lib/site.ts.
export default function PrivacyPage() {
  return (
    <SiteShell back={{ href: '/', label: 'Home' }}>
      <article className="v2-wrap prose">
        <p className="prose__draft">Draft: this notice needs legal review before the site takes real requests.</p>
        <h1>Privacy notice</h1>
        <p>
          This notice covers the booking requests you send on this website. Bookings made on Airbnb or Booking.com follow
          their own privacy notices.
        </p>

        <h2>Who we are</h2>
        <p>{site.name} runs the places to stay on this site. Write to us at <a href={`mailto:${site.email}`}>{site.email}</a>.</p>

        <h2>What we collect</h2>
        <ul>
          <li>Your name, email address and mobile number.</li>
          <li>Your dates, the number of guests, your arrival time and your note.</li>
          <li>A photo or PDF of a government ID of the person booking.</li>
        </ul>

        <h2>Why we collect it</h2>
        <p>
          To decide on your request, to contact you about it, and to check you in. We use your ID for nothing else, and we do
          not share it with anyone.
        </p>

        <h2>How long we keep your ID</h2>
        <ul>
          <li>If we decline your request, it expires after {HOLD_HOURS} hours, or it is cancelled: we delete your ID within a day.</li>
          <li>If you stay with us: we delete your ID {ID_KEEP_DAYS_AFTER_STAY} days after check-out.</li>
        </ul>
        <p>We keep the other details of a stay for our records.</p>

        <h2>How we protect it</h2>
        <p>Your ID is kept in private storage. Only Amihan staff who sign in can see it, and only for the requests they handle.</p>

        <h2>Your rights</h2>
        <p>
          Under the Data Privacy Act of 2012 you can ask to see, correct or delete your personal data, and you can withdraw your
          consent. Email us and we will reply within 15 days. You can also complain to the National Privacy Commission.
        </p>
      </article>
    </SiteShell>
  );
}
