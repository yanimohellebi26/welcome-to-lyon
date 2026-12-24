import { cookies } from 'next/headers';
import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'Welcome to Lyon — Your semester starts here',
  description:
    'An independent bilingual starting point for international student life in Lyon.',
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
  return (
    <html lang="en" data-appearance={appearance}>
      <body>{children}</body>
    </html>
  );
}
