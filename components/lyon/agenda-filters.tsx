'use client';
import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Search, SlidersHorizontal, ArrowRight } from 'lucide-react';
import { categoryLabels } from '@/lib/design/labels';
export function AgendaFilters({
  locale,
  q,
  category,
  source,
  free,
  period,
  sources,
  action,
}: {
  locale: string;
  q: string;
  category: string;
  source: string;
  free: boolean;
  period: string;
  sources: { id: string; name: string }[];
  action: string;
}) {
  const fr = locale === 'fr';
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const extraCount = Number(Boolean(source)) + Number(free);
  const submit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(event.currentTarget))
      if (typeof value === 'string' && value.trim())
        params.set(key, value.trim());
    startTransition(() =>
      router.push(`${action}?${params}#results`, { scroll: true }),
    );
  };
  return (
    <div className="filter-workspace guided-filters" aria-busy={pending}>
      <search>
        <form action={action} onSubmit={submit} className="guided-search">
          <div className="primary-filters">
            <label className="guided-field">
              <span>{fr ? 'Une idée en tête ?' : 'Something in mind?'}</span>
              <span className="guided-input">
                <Search size={18} aria-hidden="true" />
                <input
                  name="q"
                  defaultValue={q}
                  maxLength={100}
                  type="search"
                  placeholder={
                    fr ? 'Événement, lieu, mot-clé…' : 'Event, venue, keyword…'
                  }
                />
              </span>
            </label>
            <label className="guided-field">
              <span>{fr ? 'Quand ?' : 'When?'}</span>
              <select name="period" defaultValue={period}>
                <option value="">{fr ? 'Toutes les dates' : 'Any date'}</option>
                <option value="tonight">{fr ? 'Ce soir' : 'Tonight'}</option>
                <option value="weekend">
                  {fr ? 'Ce week-end' : 'This weekend'}
                </option>
                <option value="week">
                  {fr ? 'Cette semaine' : 'This week'}
                </option>
              </select>
            </label>
            <label className="guided-field">
              <span>{fr ? 'Envie de quoi ?' : 'In the mood for?'}</span>
              <select name="category" defaultValue={category}>
                <option value="">{fr ? 'Tout découvrir' : 'Anything'}</option>
                {Object.entries(categoryLabels).map(([value, labels]) => (
                  <option key={value} value={value}>
                    {labels[fr ? 1 : 0]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="filter-bottom">
            <details
              className="extra-filters"
              open={extraCount > 0 || undefined}
            >
              <summary>
                <SlidersHorizontal size={17} aria-hidden="true" />
                {fr ? 'Plus de filtres' : 'More filters'}
                {extraCount > 0 ? ` (${extraCount})` : ''}
              </summary>
              <div className="extra-filter-fields">
                <label className="guided-field">
                  <span>{fr ? 'Organisme' : 'Organisation'}</span>
                  <select name="source" defaultValue={source}>
                    <option value="">
                      {fr ? 'Tous les organismes' : 'All organisations'}
                    </option>
                    {sources.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="guided-free">
                  <input
                    type="checkbox"
                    name="free"
                    value="1"
                    defaultChecked={free}
                  />
                  <span>
                    {fr ? 'Gratuit uniquement' : 'Free entry only'}
                    <small>
                      {fr
                        ? 'Tarifs confirmés uniquement'
                        : 'Confirmed prices only'}
                    </small>
                  </span>
                </label>
              </div>
            </details>
            <button type="submit" className="button" disabled={pending}>
              {pending
                ? fr
                  ? 'Recherche…'
                  : 'Searching…'
                : fr
                  ? 'Voir les sorties'
                  : 'Show events'}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </form>
      </search>
      <output className="filter-status" aria-live="polite">
        {pending ? (fr ? 'Recherche en cours…' : 'Finding your plans…') : ''}
      </output>
    </div>
  );
}
