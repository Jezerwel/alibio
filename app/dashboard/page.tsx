import { connection } from 'next/server';
import { StayCard } from '@/components/dashboard/StayCard';
import { destinationBySlug } from '@/lib/site';
import { paymentMessage, requestLists, type StayView } from '@/lib/server/dashboard';

const placeName = (slug: string) => {
  const p = destinationBySlug(slug);
  return p ? `${p.name}, ${p.location}` : slug;
};

function List({ title, empty, stays, payment, now }: { title: string; empty: string; stays: StayView[]; payment: string; now: number }) {
  return (
    <section className="dash__section" aria-labelledby={`h-${title}`}>
      <h2 id={`h-${title}`}>{title} <span className="dash__count">{stays.length}</span></h2>
      {stays.length ? (
        <div className="dash__cards">
          {stays.map((s) => <StayCard key={s.id} stay={s} placeName={placeName(s.destination)} defaultPayment={payment} now={now} />)}
        </div>
      ) : <p className="dash__empty">{empty}</p>}
    </section>
  );
}

export default async function RequestsPage() {
  await connection();
  const now = new Date();
  const [lists, payment] = await Promise.all([requestLists(now), paymentMessage()]);
  const t = now.getTime();
  return (
    <div className="dash__page">
      <h1 className="dash__h1">Requests</h1>
      <List title="Waiting for you" empty="No requests are waiting." stays={lists.waiting} payment={payment} now={t} />
      <List title="Awaiting payment" empty="No accepted stays are waiting for payment." stays={lists.awaiting} payment={payment} now={t} />
      <List title="Coming up" empty="No paid stays are coming up." stays={lists.upcoming} payment={payment} now={t} />
      {lists.closed.length > 0 && (
        <details className="dash__closed">
          <summary>Closed in the last 30 days <span className="dash__count">{lists.closed.length}</span></summary>
          <div className="dash__cards">
            {lists.closed.map((s) => <StayCard key={s.id} stay={s} placeName={placeName(s.destination)} defaultPayment={payment} now={t} />)}
          </div>
        </details>
      )}
    </div>
  );
}
