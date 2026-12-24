'use client';
import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
/** Free text, free entry and organiser. Days and themes are links on the page. */
export function AgendaFilters({
  locale,
  q,
  source,
  free,
  keep,
  sources,
  action,
}: {
  locale: string;
  q: string;
  source: string;
  free: boolean;
  /** Filters set elsewhere on the page. */
  keep: Record<string, string>;
  sources: { id: string; name: string }[];
  action: string;
}) {
  const fr = locale === 'fr';
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const submit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(event.currentTarget))
      if (typeof value === 'string' && value.trim())
        params.set(key, value.trim());
    startTransition(() => router.push(`${action}?${params}`));
  };
  return (
    <search aria-busy={pending}>
      <form action={action} onSubmit={submit} className="guided-search">
        {Object.entries(keep).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
        <label className="search-field">
          <Search size={19} aria-hidden="true" />
          <span className="sr-only">
            {fr ? 'Titre, lieu ou commune' : 'Title, venue or town'}
          </span>
          <input
            name="q"
            defaultValue={q}
            maxLength={100}
            type="search"
            placeholder={fr ? 'Titre, lieu ou commune' : 'Title, venue or town'}
          />
        </label>
        <button type="submit" className="button" disabled={pending}>
          {pending
            ? fr
              ? 'Recherche…'
              : 'Searching…'
            : fr
              ? 'Chercher'
              : 'Search'}
        </button>
        <label className="check">
          <input
            type="checkbox"
            name="free"
            value="1"
            defaultChecked={free}
            onChange={(e) => e.currentTarget.form?.requestSubmit()}
          />
          {fr ? 'Gratuit' : 'Free'}
        </label>
        <details className="extra-filters" open={source !== '' || undefined}>
          <summary>{fr ? 'Organisateur' : 'Organiser'}</summary>
          <select
            name="source"
            defaultValue={source}
            aria-label={fr ? 'Organisateur' : 'Organiser'}
          >
            <option value="">{fr ? 'Tous' : 'All'}</option>
            {sources.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </details>
      </form>
    </search>
  );
}
