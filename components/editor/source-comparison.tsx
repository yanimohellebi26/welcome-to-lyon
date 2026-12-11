import type { EventRecord } from '@/lib/events/domain';
import { safeUrl } from '@/lib/events/domain';
import { categoryLabel } from '@/lib/design/labels';

function fields(event: EventRecord): [string, string][] {
  return [
    ['Title', event.title],
    ['Venue', event.venue],
    ['City / destination', event.city],
    ['Lyon departure', event.departureLocation || 'Not provided'],
    ['Start', event.start],
    ['End', event.end || 'Unknown'],
    [
      'Precision',
      event.precision === 'date'
        ? 'Date only — time unknown'
        : 'Announced date and time',
    ],
    [
      'Price',
      event.priceCents === null
        ? 'Unknown'
        : `${(event.priceCents / 100).toFixed(2)} ${event.currency || 'currency unspecified'}`,
    ],
    ['Status', event.status],
    [
      'Categories',
      [...event.categories]
        .sort()
        .map((category) => categoryLabel(category, 'en'))
        .join(', '),
    ],
    ['Official reference', event.sourceUrl],
    ['Image reference', event.image?.url || 'Not provided'],
    ['French introduction', event.editorialText?.fr || 'Not provided'],
    ['English introduction', event.editorialText?.en || 'Not provided'],
  ];
}

export function SourceComparison({
  current,
  source,
}: {
  current: EventRecord;
  source: EventRecord;
}) {
  const currentFields = fields(current);
  const sourceFields = fields(source);
  const changes = currentFields.filter(
    ([, value], index) => value !== sourceFields[index][1],
  ).length;
  const reference = safeUrl(source.sourceUrl);
  return (
    <details className="source-comparison">
      <summary>
        Compare saved event with latest source · {changes} differences
      </summary>
      <p>
        This compares the saved record, before any unsaved form changes.
        Differences may be intentional editorial corrections.
      </p>
      <p>
        Source observed: {source.fetchedAt || 'Unknown'}.{' '}
        {reference && (
          <a href={reference} target="_blank" rel="noopener noreferrer">
            Open official reference
          </a>
        )}
      </p>
      <section
        className="editor-table"
        aria-label="Saved event and source comparison"
      >
        <table>
          <caption>Saved event and latest collected facts</caption>
          <thead>
            <tr>
              <th scope="col">Field</th>
              <th scope="col">Saved event</th>
              <th scope="col">Latest source</th>
            </tr>
          </thead>
          <tbody>
            {currentFields.map(([label, value], index) => {
              const sourceValue = sourceFields[index][1];
              return (
                <tr key={label}>
                  <th scope="row">
                    {label}
                    {value !== sourceValue && (
                      <span className="source-difference">Different</span>
                    )}
                  </th>
                  <td>{value}</td>
                  <td>{sourceValue}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      {current.editorialEvidence && (
        <p>
          Last editorial verification: {current.editorialEvidence.checkedAt} ·{' '}
          {current.editorialEvidence.url}
          <br />
          {current.editorialEvidence.note}
        </p>
      )}
      <p>
        “Use latest source facts” replaces all saved facts, including editorial
        introductions and verification notes, with the source snapshot and
        removes manual protection. Visibility follows the form selection.
      </p>
    </details>
  );
}
