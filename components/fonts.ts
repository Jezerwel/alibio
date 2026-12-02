import { Albert_Sans, Gloock } from 'next/font/google';

// the register's two faces (DESIGN.md): Gloock for display and prices, Albert Sans for text
export const display = Gloock({ subsets: ['latin', 'latin-ext'], weight: '400', variable: '--v2-display' });
export const text = Albert_Sans({ subsets: ['latin', 'latin-ext'], variable: '--v2-text' });

/** puts the faces on :root as well, for dialogs, drawers and toasts that portal out of the page */
export const rootFaces = `:root { --v2-display: ${display.style.fontFamily}; --v2-text: ${text.style.fontFamily}; }`;
