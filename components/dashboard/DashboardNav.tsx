'use client';

import { usePathname } from 'next/navigation';
import { IconCalendarEvent, IconInbox, IconSettings } from '@tabler/icons-react';

const items = [
  { href: '/dashboard', label: 'Requests', Icon: IconInbox },
  { href: '/dashboard/calendar', label: 'Calendar', Icon: IconCalendarEvent },
  { href: '/dashboard/settings', label: 'Settings', Icon: IconSettings },
];

/** the Dashboard's three screens: links in the bar on a wide screen, a tab bar at the thumb on a phone */
export function DashboardNav() {
  const path = usePathname();
  return (
    <nav className="dash__nav" aria-label="Dashboard">
      {items.map(({ href, label, Icon }) => {
        const here = href === '/dashboard' ? path === href : path.startsWith(href);
        return (
          <a key={href} href={href} aria-current={here ? 'page' : undefined}>
            <Icon size={22} stroke={1.6} aria-hidden />
            <span>{label}</span>
          </a>
        );
      })}
    </nav>
  );
}
