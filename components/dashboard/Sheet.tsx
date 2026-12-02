'use client';

// A confirm-and-write panel: a centred dialog with a mouse, a bottom sheet you can swipe away on a phone (Vaul),
// the same pattern as the place details (components/CondoDetails.tsx).
import { useEffect, useState, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Drawer } from 'vaul';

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

export function Sheet({ open, onOpenChange, title, children }: {
  open: boolean; onOpenChange: (open: boolean) => void; title: string; children: ReactNode;
}) {
  const phone = usePhone();
  if (phone) {
    return (
      <Drawer.Root open={open} onOpenChange={onOpenChange} repositionInputs={false}>
        <Drawer.Portal>
          <Drawer.Overlay className="sheet__overlay" />
          <Drawer.Content className="sheet sheet--drawer" aria-describedby={undefined}>
            <div className="details__grip" aria-hidden="true" />
            <Drawer.Title className="sheet__title">{title}</Drawer.Title>
            {children}
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    );
  }
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="sheet__overlay sheet__overlay--dialog" />
        <Dialog.Content className="sheet sheet--dialog" aria-describedby={undefined}>
          <Dialog.Title className="sheet__title">{title}</Dialog.Title>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
