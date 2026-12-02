'use client';

import { useEffect, useState, type ComponentType, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import * as Dialog from '@radix-ui/react-dialog';
import { Drawer } from 'vaul';
import {
  IconAirConditioning, IconBeach, IconBed, IconDesk, IconParking, IconPool, IconRulerMeasure, IconToolsKitchen2,
  IconCoffee, IconUsers, IconWashMachine, IconWifi, IconX,
} from '@tabler/icons-react';
import { amenityLabel, directChannelOn, peso, photosOf, site, type Amenity, type Property } from '@/lib/site';
import { Gallery } from './Gallery';
import { withBase } from '@/lib/site';

type IconProps = { size?: number; stroke?: number; 'aria-hidden'?: boolean };
const amenityIcon: Record<Amenity, ComponentType<IconProps>> = {
  wifi: IconWifi, aircon: IconAirConditioning, kitchen: IconToolsKitchen2, pool: IconPool,
  parking: IconParking, workspace: IconDesk, washer: IconWashMachine, beach: IconBeach, breakfast: IconCoffee,
};

/** a phone gets the bottom drawer (Vaul), a wider screen the dialog (Radix) */
function usePhone() {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const set = () => setPhone(mq.matches);
    set();
    mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  }, []);
  return phone;
}

function Body({ condo, title, close, photoName }: { condo: Property; title: ReactNode; close: ReactNode; photoName?: string }) {
  const facts = [
    { Icon: IconBed, text: condo.layout },
    ...(condo.areaM2 ? [{ Icon: IconRulerMeasure, text: `${condo.areaM2} m²` }] : []),
    { Icon: IconUsers, text: `Up to ${condo.guests} guests` },
  ];
  return (
    <div className="details__body">
      <div className="details__media" data-vaul-no-drag="">
        <Gallery photos={photosOf(condo)} label={`Photographs of ${condo.name}`}
          sizes="(max-width: 639px) 100vw, 480px" firstName={photoName} />
      </div>
      <div className="details__text">
        <div className="details__head">
          {title}
          {close}
        </div>
        <p className="details__where">{condo.location}</p>
        <p className="details__price"><span data-assumed="">{peso(condo.pricePerNight)}</span> a night</p>
        <p className="details__summary" data-assumed="">{condo.summary}</p>
        <ul className="details__facts" data-assumed="">
          {facts.map(({ Icon, text }) => (
            <li key={text}><Icon size={20} stroke={1.5} aria-hidden />{text}</li>
          ))}
        </ul>
        <p className="t-label details__label">{condo.kind === 'resort' ? 'At the resort' : 'In the residence'}</p>
        <ul className="details__amenities" data-assumed="">
          {condo.amenities.map((a) => {
            const Icon = amenityIcon[a];
            return <li key={a}><Icon size={20} stroke={1.5} aria-hidden />{amenityLabel[a]}</li>;
          })}
        </ul>
        <ul className="visit__rows details__rows" data-assumed="">
          <li><span>Check-in</span><span>{site.checkIn}</span></li>
          <li><span>Check-out</span><span>{site.checkOut}</span></li>
        </ul>
        {directChannelOn ? (
          <a className="btn btn--primary details__book" href={`/book/${condo.slug}`}>Request to book</a>
        ) : (
          <a className="btn btn--primary details__book" href={condo.airbnbUrl} target="_blank" rel="noopener">
            <img className="ic" src={withBase('/assets/icons/airbnb.svg')} alt="" width={20} height={20} />
            Book on Airbnb
          </a>
        )}
        {(directChannelOn || condo.bookingComUrl) && <p className="details__channels">
          <span>{directChannelOn ? 'Also on' : 'Or on'}</span>
          {directChannelOn && (
            <a href={condo.airbnbUrl} target="_blank" rel="noopener" aria-label={`${condo.name} on Airbnb`}>
              <img src={withBase('/assets/icons/airbnb.svg')} alt="" width={18} height={18} />Airbnb
            </a>
          )}
          {condo.bookingComUrl && (
            <a href={condo.bookingComUrl} target="_blank" rel="noopener" aria-label={`${condo.name} on Booking.com`}>
              <img src={withBase('/assets/icons/booking-com.svg')} alt="" width={18} height={18} />Booking.com
            </a>
          )}
        </p>}
      </div>
    </div>
  );
}

/** a photograph on the page that the dialog's photograph grows out of and shrinks back into */
export type Morph = { name: string; from: () => HTMLElement | null };

type TransitionDoc = Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };

/** "See details" on a property: its facts, amenities and its Airbnb button, in a dialog or a drawer.
 *  With `morph`, the dialog opens and closes as a view transition from that photograph (desktop only). */
export function CondoDetails({ condo, children, morph }: { condo: Property; children: ReactNode; morph?: Morph }) {
  const phone = usePhone();
  const [open, setOpen] = useState(false);
  const [morphing, setMorphing] = useState(false);

  const change = (next: boolean) => {
    const doc = document as TransitionDoc;
    const source = morph?.from();
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!morph || !source || !doc.startViewTransition || calm) { setOpen(next); return; }
    // only one element may carry the name in each state: the page photo when closed, the dialog photo when open
    if (next) source.style.viewTransitionName = morph.name;
    const t = doc.startViewTransition(() => flushSync(() => {
      if (next) source.style.viewTransitionName = '';
      else source.style.viewTransitionName = morph.name;
      setMorphing(true);
      setOpen(next);
    }));
    t.finished.finally(() => { source.style.viewTransitionName = ''; setMorphing(false); });
  };
  const label = `See details of ${condo.name} in ${condo.location}`;
  const Trigger = (
    <button type="button" className="link tile__details" aria-label={label}>{children}</button>
  );

  if (phone) {
    return (
      <Drawer.Root>
        <Drawer.Trigger asChild>{Trigger}</Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Overlay className="details__overlay" />
          <Drawer.Content className="details details--drawer" aria-describedby={undefined}>
            <div className="details__grip" aria-hidden="true" />
            <Body
              condo={condo}
              title={<Drawer.Title className="details__title">{condo.name}</Drawer.Title>}
              close={<Drawer.Close className="details__close" aria-label="Close"><IconX size={20} stroke={1.5} aria-hidden /></Drawer.Close>}
            />
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    );
  }

  return (
    <Dialog.Root open={open} onOpenChange={change}>
      <Dialog.Trigger asChild>{Trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="details__overlay details__overlay--dialog" />
        <Dialog.Content className="details details--dialog" aria-describedby={undefined} data-morph={morphing ? '' : undefined}>
          <Body
            condo={condo}
            photoName={morph && open ? morph.name : undefined}
            title={<Dialog.Title className="details__title">{condo.name}</Dialog.Title>}
            close={<Dialog.Close className="details__close" aria-label="Close"><IconX size={20} stroke={1.5} aria-hidden /></Dialog.Close>}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
