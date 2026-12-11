import Link from 'next/link';
import { ThemeControl } from './theme-control';
import {
  ArrowUpRight,
  Bookmark,
  CalendarDays,
  Compass,
  GraduationCap,
  House,
  Moon,
} from 'lucide-react';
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
      id: 'home',
      href: `/${locale}`,
      label: fr ? 'Accueil' : 'Home',
      icon: House,
    },
    {
      id: 'explore',
      href: `/${locale}/explore`,
      label: fr ? 'Explorer' : 'Explore',
      icon: Compass,
    },
    {
      id: 'events',
      href: `/${locale}/events`,
      label: fr ? 'Agenda' : 'Events',
      icon: CalendarDays,
    },
    {
      id: 'student-life',
      href: `/${locale}/student-life`,
      label: fr ? 'Vie étudiante' : 'Student life',
      icon: GraduationCap,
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
            aria-label={
              fr ? 'Welcome to Lyon — accueil' : 'Welcome to Lyon — home'
            }
          >
            <span className="brand-symbol" aria-hidden="true">
              W<span>↗</span>
            </span>
            <span>
              Welcome
              <br />
              to Lyon<span className="brand-period">.</span>
            </span>
          </Link>
          <nav
            className="desktop-nav"
            aria-label={fr ? 'Navigation principale' : 'Main navigation'}
          >
            {links.slice(1, 4).map((item) => (
              <Link
                key={item.id}
                href={item.href}
                aria-current={active === item.id ? 'page' : undefined}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href={`/${locale}/nightlife`}
              aria-current={active === 'nightlife' ? 'page' : undefined}
            >
              <Moon size={16} />
              {fr ? 'La nuit' : 'After dark'}
            </Link>
          </nav>
          <div className="header-tools">
            <ThemeControl locale={locale} />
            <Link
              className="saved-nav"
              href={`/${locale}/saved`}
              aria-label={fr ? 'Mes favoris' : 'My saved events'}
            >
              <Bookmark size={20} />
            </Link>
            <Link
              className="language"
              href={`/${fr ? 'en' : 'fr'}${path}${query ? `?${query}` : ''}`}
              hrefLang={fr ? 'en' : 'fr'}
              aria-label={fr ? 'Switch to English' : 'Passer en français'}
            >
              {fr ? 'EN' : 'FR'}
              <ArrowUpRight size={14} />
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
            <item.icon size={21} />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
export function SiteFooter({ locale }: { locale: string }) {
  return (
    <footer className="site-footer">
      <span className="footer-brand">Welcome to Lyon.</span>
      <span>
        {locale === 'fr'
          ? 'Votre ville, le temps d’un semestre. Et plus si affinités.'
          : 'Your city for a semester. Maybe a little longer.'}
      </span>
      <span>
        {locale === 'fr'
          ? 'Guide indépendant · FR / EN'
          : 'Independent guide · EN / FR'}
      </span>
    </footer>
  );
}
