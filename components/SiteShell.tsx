// The frame of the inner pages (a place's request page, the privacy notice): the register's header, faces and colours.
import type { ReactNode } from 'react';
import { display, rootFaces, text } from '@/components/fonts';
import { site, withBase } from '@/lib/site';
import '@/components/variants/v2.css';
import '@/components/booking/book.css';

export function SiteShell({ children, back = { href: '/#luzon', label: 'All places' } }: {
  children: ReactNode; back?: { href: string; label: string };
}) {
  return (
    <div className={`v2 v2-inner ${display.variable} ${text.variable}`}>
      <style>{rootFaces}</style>
      <header className="v2-top">
        <div className="v2-wrap v2-top__bar">
          <a href="/" className="v2-logo" aria-label={`${site.name}, home`}>
            <img src={withBase('/assets/brand/amihan-lockup.svg')} alt="" width={180} height={46} />
          </a>
          <nav aria-label="Main" className="v2-nav v2-nav--inner">
            <a href={back.href}>{back.label}</a>
          </nav>
        </div>
      </header>
      <main id="top">{children}</main>
      <footer className="v2-footer v2-footer--inner">
        <div className="v2-wrap v2-footer__grid">
          <p className="v2-footer__tagline">{site.tagline}</p>
          <ul className="v2-footer__links">
            <li><a href="/privacy">Privacy</a></li>
            <li><a href={`mailto:${site.email}`}>Email us</a></li>
          </ul>
          <p className="v2-footer__legal">&copy; 2026 {site.name}</p>
        </div>
      </footer>
    </div>
  );
}
