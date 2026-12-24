import Link from 'next/link';
import { Bookmark, CalendarDays, ClipboardCheck, Users } from 'lucide-react';
import { ThemeControl } from './theme-control';
import { photos, type PhotoName } from '@/lib/design/photos';
export function SiteHeader({
  locale,
  active = '',
  path = '',
  query = '',
}: {
  locale: string;
  active?: string;
  path?: string;
  query?: string;
}) {
  const fr = locale === 'fr';
  const links = [
    {
      id: 'student-life',
      href: `/${locale}/student-life`,
      label: fr ? 'S’installer' : 'Settle in',
      icon: ClipboardCheck,
    },
    {
      id: 'explore',
      href: `/${locale}/explore`,
      label: fr ? 'Rencontrer' : 'Meet people',
      icon: Users,
    },
    {
      id: 'events',
      href: `/${locale}/events`,
      label: fr ? 'Sorties' : 'Events',
      icon: CalendarDays,
    },
    {
      id: 'saved',
      href: `/${locale}/saved`,
      label: fr ? 'Favoris' : 'Saved',
      icon: Bookmark,
    },
  ];
  return (
    <>
      <a className="skip" href="#main">
        {fr ? 'Aller au contenu' : 'Skip to content'}
      </a>
      <header className="site-header">
        <div className="site-header-inner">
          <Link
            href={`/${locale}`}
            className="site-brand"
            aria-current={active === 'home' ? 'page' : undefined}
          >
            Welcome to Lyon
          </Link>
          <nav
            className="desktop-nav"
            aria-label={fr ? 'Navigation principale' : 'Main navigation'}
          >
            {links.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                aria-current={active === item.id ? 'page' : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="header-tools">
            <ThemeControl locale={locale} />
            <Link
              className="language"
              href={`/${fr ? 'en' : 'fr'}${path}${query ? `?${query}` : ''}`}
              hrefLang={fr ? 'en' : 'fr'}
              lang={fr ? 'en' : 'fr'}
            >
              {fr ? 'English' : 'Français'}
            </Link>
          </div>
        </div>
      </header>
      <nav
        className="mobile-nav"
        aria-label={fr ? 'Navigation principale' : 'Main navigation'}
      >
        {links.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            aria-current={active === item.id ? 'page' : undefined}
          >
            <item.icon size={22} aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
export function SiteFooter({
  locale,
  photo = [],
}: {
  locale: string;
  photo?: PhotoName[];
}) {
  const fr = locale === 'fr';
  return (
    <footer className="site-footer">
      <p>
        {fr
          ? 'Guide indépendant, sans lien avec les organismes cités. Vérifiez toujours les conditions sur le site officiel.'
          : 'Independent guide, not affiliated with the organisations it mentions. Always check the conditions on the official site.'}
      </p>
      <p>
        <a href="https://github.com/yanimohellebi26/welcome-to-lyon">
          {fr ? 'Code source' : 'Source code'}
        </a>
        {photo.map((name) => (
          <span key={name}>
            Photo: <a href={photos[name].page}>{photos[name].author}</a>,{' '}
            {photos[name].licence}
          </span>
        ))}
      </p>
    </footer>
  );
}
