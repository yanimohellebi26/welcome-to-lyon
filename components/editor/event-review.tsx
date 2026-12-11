'use client';
import { useState } from 'react';
import type { EventRecord } from '@/lib/events/domain';
import { categoryLabels } from '@/lib/design/labels';
import { SourceComparison } from './source-comparison';
export function EventReview({
  create = false,
  facts,
  id,
  revision,
  title,
  venue,
  publication,
  locked,
  pending,
  source,
}: {
  create?: boolean;
  facts: EventRecord;
  id: string;
  revision: number;
  title: string;
  venue: string;
  publication: string;
  locked: boolean;
  pending: boolean;
  source?: EventRecord;
}) {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  return (
    <form
      className="editor-event"
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setMessage('');
        const form = new FormData(event.currentTarget);
        const endValue = form.get('end');
        const action = create
          ? 'create'
          : ((event.nativeEvent as SubmitEvent).submitter?.getAttribute(
              'value',
            ) ?? 'correct');
        try {
          const response = await fetch('/api/editor/events', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              id,
              revision,
              title: form.get('title'),
              venue: form.get('venue'),
              publication: form.get('publication'),
              action,
              ...(create
                ? {
                    sourceUrl: form.get('sourceUrl'),
                    departureLocation: form.get('departureLocation'),
                  }
                : {}),
              ...(create || facts.sourceId === 'editorial'
                ? { imageUrl: form.get('imageUrl') }
                : {}),
              editorialText: { fr: form.get('textFr'), en: form.get('textEn') },
              facts:
                action !== 'restore'
                  ? {
                      start: form.get('start'),
                      end:
                        typeof endValue === 'string'
                          ? endValue.trim() || null
                          : null,
                      precision: form.get('precision'),
                      city: form.get('city'),
                      status: form.get('status'),
                      categories: form.getAll('categories'),
                      priceCents:
                        form.get('price') === ''
                          ? null
                          : Math.round(Number(form.get('price')) * 100),
                      evidenceUrl:
                        form.get('evidenceUrl') ||
                        (create ? form.get('sourceUrl') : ''),
                      evidenceNote: form.get('evidenceNote'),
                    }
                  : undefined,
            }),
          });
          const result = (await response.json()) as {
            error?: string;
            id?: string;
          };
          if (!response.ok) throw new Error(result.error ?? 'Save failed');
          if (create && result.id) {
            window.location.assign(`/editor?event=${result.id}`);
            return;
          }
          setMessage('Saved. Reload to edit again.');
          setSaved(true);
        } catch (error) {
          setMessage(error instanceof Error ? error.message : 'Save failed');
        } finally {
          setBusy(false);
        }
      }}
    >
      {!create && (
        <p>
          {publication === 'published' ? (
            <a href={`/en/events/${id}`}>Public event</a>
          ) : (
            <span>Private event</span>
          )}{' '}
          · {locked ? 'Manual correction protected' : 'Source managed'}
          {pending ? ' · Source changed — review needed' : ''}
        </p>
      )}
      {create && (
        <>
          <p>
            A new event is always saved as a private draft. Verify its facts
            before publishing.
          </p>
          <label>
            Official event URL
            <input name="sourceUrl" type="url" required />
          </label>
          <label>
            Lyon departure location (required for trips)
            <input name="departureLocation" maxLength={250} />
          </label>
        </>
      )}
      {(create || facts.sourceId === 'editorial') && (
        <label>
          Official image URL (optional, same host as event URL)
          <input
            name="imageUrl"
            type="url"
            defaultValue={facts.image?.url ?? ''}
          />
        </label>
      )}
      <label>
        Title
        <input name="title" defaultValue={title} maxLength={250} required />
      </label>
      <label>
        Venue
        <input name="venue" defaultValue={venue} maxLength={250} required />
      </label>
      <fieldset disabled={busy || saved}>
        <legend>Dates, price and classification</legend>
        <p className="small-note">
          Times require an explicit offset (example: 2026-10-01T20:00:00+02:00).
          For an unknown time, choose Date only and enter YYYY-MM-DD. Never
          invent a time or price.
        </p>
        <label>
          Precision
          <select name="precision" defaultValue={facts.precision}>
            <option value="date">Date only — time unknown</option>
            <option value="datetime">Announced date and time</option>
          </select>
        </label>
        <label>
          Start
          <input name="start" defaultValue={facts.start} required />
        </label>
        <label>
          End (blank if unknown)
          <input name="end" defaultValue={facts.end ?? ''} />
        </label>
        <label>
          City / destination
          <input
            name="city"
            defaultValue={facts.city}
            maxLength={120}
            required
          />
        </label>
        <label>
          Price in EUR (blank = unknown; 0 = confirmed free)
          <input
            type="number"
            name="price"
            min="0"
            max="10000"
            step="0.01"
            defaultValue={
              facts.priceCents === null ? '' : facts.priceCents / 100
            }
          />
        </label>
        <label>
          Status
          <select name="status" defaultValue={facts.status}>
            <option value="scheduled">Scheduled</option>
            <option value="cancelled">Cancelled</option>
            <option value="postponed">Postponed</option>
          </select>
        </label>
        <fieldset>
          <legend>Categories (at least one)</legend>
          {Object.entries(categoryLabels).map(([id, labels]) => (
            <label className="editor-category" key={id}>
              <input
                type="checkbox"
                name="categories"
                value={id}
                defaultChecked={facts.categories.includes(id)}
              />
              {labels[0]}
            </label>
          ))}
        </fieldset>
        <label>
          Verified reference URL (new draft: defaults to official URL)
          <input
            name="evidenceUrl"
            type="url"
            defaultValue={facts.editorialEvidence?.url ?? facts.sourceUrl}
          />
        </label>
        <label>
          Verification note (required)
          <textarea
            name="evidenceNote"
            minLength={10}
            maxLength={1000}
            defaultValue={facts.editorialEvidence?.note ?? ''}
            placeholder="Which information did you verify or correct?"
          />
        </label>
      </fieldset>
      <fieldset disabled={busy || saved}>
        <legend>Editorial introduction — FR / EN</legend>
        <p className="small-note">
          Write your own short, factual introduction based on the reference.
          Keep the official title unchanged. Missing translations are not
          invented or silently replaced.
        </p>
        <label>
          French
          <textarea
            name="textFr"
            lang="fr"
            maxLength={1200}
            defaultValue={facts.editorialText?.fr ?? ''}
          />
        </label>
        <label>
          English
          <textarea
            name="textEn"
            lang="en"
            maxLength={1200}
            defaultValue={facts.editorialText?.en ?? ''}
          />
        </label>
      </fieldset>
      {!create && (
        <label>
          Visibility
          <select name="publication" defaultValue={publication}>
            <option value="draft">Draft — private</option>
            <option value="published">Published</option>
            <option value="hidden">Hidden</option>
          </select>
        </label>
      )}
      {!create && facts.sourceId !== 'editorial' && source && (
        <SourceComparison current={facts} source={source} />
      )}
      <div className="editor-buttons">
        <button disabled={busy || saved} type="submit" value="correct">
          {create ? 'Create private draft' : 'Save correction'}
        </button>
        {!create && facts.sourceId !== 'editorial' && (
          <button disabled={busy || saved} type="submit" value="restore">
            Use latest source facts
          </button>
        )}
      </div>
      <output aria-live="polite">{message}</output>
    </form>
  );
}
