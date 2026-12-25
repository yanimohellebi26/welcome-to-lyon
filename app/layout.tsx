import { headers } from 'next/headers';
import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'Welcome to Lyon',
  description:
    'Arrival steps, meet-ups and events for international students in Lyon, in English and French.',
  icons: { icon: '/favicon.svg' },
};
/** Runs before the first paint. The server never reads the cookie, so one cached page suits every reader. */
const applyAppearance = `{const m=/(?:^|; )lyon-appearance=(light|dark)/.exec(document.cookie);if(m)document.documentElement.dataset.appearance=m[1]}`;
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const lang = (await headers()).get('x-page-locale') === 'fr' ? 'fr' : 'en';
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: applyAppearance }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
