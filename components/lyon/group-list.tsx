'use client';
import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { themeLabels, type Group } from '@/lib/groups/themes';
/** Every association, filtered in the page. */
export function GroupList({
  groups,
  locale,
}: {
  groups: Group[];
  locale: string;
}) {
  const fr = locale === 'fr';
  const lang = fr ? 'fr' : 'en';
  const [theme, setTheme] = useState('');
  const [openOnly, setOpenOnly] = useState(true);
  const pool = groups.filter((g) => !openOnly || g.open !== false);
  const shown = pool.filter((g) => !theme || g.theme === theme);
  return (
    <>
      <fieldset className="chips">
        <legend className="sr-only">{fr ? 'Thème' : 'Theme'}</legend>
        {['', ...Object.keys(themeLabels)].map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={theme === id}
            onClick={() => setTheme(id)}
          >
            {id ? themeLabels[id][fr ? 1 : 0] : fr ? 'Toutes' : 'All'}
            <span>
              {id ? pool.filter((g) => g.theme === id).length : pool.length}
            </span>
          </button>
        ))}
      </fieldset>
      <label className="check">
        <input
          type="checkbox"
          checked={openOnly}
          onChange={(e) => setOpenOnly(e.currentTarget.checked)}
        />
        {fr
          ? 'Masquer celles réservées à une école'
          : 'Hide those limited to one school'}
      </label>
      <ul className="group-list" aria-live="polite">
        {shown.map((g) => (
          <li key={g.id}>
            <h3>
              <a href={g.link}>
                {g.name}
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </h3>
            <p>{g.text[lang]}</p>
            <p className="group-facts">
              {[
                g.reserved &&
                  `${fr ? 'Réservé : ' : 'Limited to: '}${g.reserved[lang]}`,
                g.english?.[lang],
                g.free
                  ? fr
                    ? 'gratuit'
                    : 'free'
                  : g.feeEur &&
                    `${fr ? 'adhésion' : 'membership'} ${g.feeEur} €`,
              ]
                .filter(Boolean)
                .join(', ')}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
