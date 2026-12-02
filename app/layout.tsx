import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Analytics } from '@vercel/analytics/next';
import { KitScripts } from '@/components/KitScripts';
import { directChannelOn, withBase } from '@/lib/site';

const title = 'Amihan Group of Properties: condos and a resort in the Philippines';
const howToBook = directChannelOn ? 'Ask us directly, or book on Airbnb.' : 'Book on Airbnb.';
const description =
  `Six condo residences and a beach resort, from Boracay and Antique to Iloilo, Manila and Davao. See each place. ${howToBook}`;

export const metadata: Metadata = {
  title,
  description,
  icons: {
    icon: [
      { url: withBase('/assets/brand/amihan-favicon.svg'), type: 'image/svg+xml' },
      { url: withBase('/assets/brand/amihan-favicon-32.png'), type: 'image/png', sizes: '32x32' },
    ],
    apple: { url: withBase('/apple-touch-icon.png'), sizes: '180x180' },
  },
  openGraph: { type: 'website', title, description: `Seven places to stay across the Philippines. ${howToBook}` },
  twitter: { card: 'summary_large_image' },
  // canonical: add alternates.canonical once the domain is known
  other: { 'site-kind': 'other', 'page-type': 'place', 'page-kind': 'place' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#f3eee5',
};

// the hero's entrance and the moments' guard, set before the first paint (the kit's head lines)
const headScript =
  "document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700);" +
  "document.documentElement.classList.add('mo-js');setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500);";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-type="place" data-radius="soft" data-buttons="arrow" data-motion="" suppressHydrationWarning>
      <head>
        {/* the kit's stylesheets as plain files from public/assets, in the kit's order, then the page's own */}
        <link rel="stylesheet" href={withBase("/assets/system.css")} />
        <link rel="stylesheet" href={withBase("/assets/ui/cards.css")} />
        <link rel="stylesheet" href={withBase("/assets/motion/motion.css")} />
        <link rel="stylesheet" href={withBase("/assets/layout/layout.css")} />
        <link rel="stylesheet" href={withBase("/assets/icons/icon.css")} />
        <link rel="stylesheet" href={withBase("/assets/site.css?v=amihan-1")} />
        {/* the share picture: a relative path until the domain is known (then set metadataBase and openGraph.images) */}
        <meta property="og:image" content={withBase("/share.jpg")} />
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
        <link rel="modulepreload" href={withBase("/assets/moments/moments.js")} />
        <link rel="modulepreload" href={withBase("/assets/moments/lib.js")} />
        <link rel="modulepreload" href={withBase("/assets/moments/word-highlight/moment.js")} />
      </head>
      <body>
        {children}
        <KitScripts />
        <Analytics />
      </body>
    </html>
  );
}
