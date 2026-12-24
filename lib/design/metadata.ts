import type { Metadata } from 'next';
const site = 'https://welcome-to-lyon.vercel.app';
/** Title, description, share card and the address of the page in both languages. */
export function pageMetadata(
  locale: string,
  path: string,
  title: string,
  description: string,
): Metadata {
  return {
    title: `${title} | Welcome to Lyon`,
    description,
    metadataBase: new URL(site),
    alternates: {
      canonical: `/${locale}${path}`,
      languages: { fr: `/fr${path}`, en: `/en${path}` },
    },
    openGraph: {
      title,
      description,
      url: `/${locale}${path}`,
      siteName: 'Welcome to Lyon',
      locale: locale === 'fr' ? 'fr_FR' : 'en_GB',
      type: 'website',
      images: [{ url: '/partage.jpg', width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image' },
  };
}
