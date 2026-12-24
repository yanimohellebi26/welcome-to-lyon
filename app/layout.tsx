import { cookies, headers } from 'next/headers';
import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'Welcome to Lyon',
  description:
    'Arrival steps, meet-ups and events for international students in Lyon, in English and French.',
  icons: { icon: '/favicon.svg' },
};
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const preference = (await cookies()).get('lyon-appearance')?.value;
  const appearance =
    preference === 'light' || preference === 'dark' ? preference : 'auto';
  const lang = (await headers()).get('x-page-locale') === 'fr' ? 'fr' : 'en';
  return (
    <html lang={lang} data-appearance={appearance}>
      <body>{children}</body>
    </html>
  );
}
