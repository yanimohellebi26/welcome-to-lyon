'use client';
import { useState } from 'react';
import type { DuplicateRecord } from '@/lib/editor/duplicates';

function useMergeRequest() {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  async function submit(body: Record<string, unknown>, success: string) {
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/editor/merges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? 'Could not save.');
      setDone(true);
      setMessage(success);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save.');
    } finally {
      setBusy(false);
    }
  }
  return { message, disabled: busy || done, submit };
}
const label = (event: DuplicateRecord) =>
  `${event.sourceId} · ${event.start}${event.precision === 'date' ? ' · Time unknown' : ''}`;

export function MergeForm({ events }: { events: DuplicateRecord[] }) {
  const [keptId, setKeptId] = useState(events[0].id);
  const [chosenId, setChosenId] = useState('');
  const { message, disabled, submit } = useMergeRequest();
  const kept = events.find((event) => event.id === keptId) ?? events[0];
  const others = events.filter((event) => event.sourceId !== kept.sourceId);
  const duplicate = others.find((event) => event.id === chosenId) ?? others[0];
  const timesDiffer =
    kept.precision === 'datetime' &&
    duplicate.precision === 'datetime' &&
    Date.parse(kept.start) !== Date.parse(duplicate.start);
  return (
    <form
      className="editor-event"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        void submit(
          {
            action: 'merge',
            canonicalId: kept.id,
            canonicalRevision: kept.revision,
            duplicateId: duplicate.id,
            duplicateRevision: duplicate.revision,
            note: form.get('note'),
            sameSession: form.get('sameSession') === 'on',
          },
          'Merged. Reload to see the decision.',
        );
      }}
    >
      <label>
        Event to keep
        <select
          name="kept"
          value={kept.id}
          onChange={(event) => setKeptId(event.target.value)}
        >
          {events.map((event) => (
            <option key={event.id} value={event.id}>
              {label(event)}
            </option>
          ))}
        </select>
      </label>
      <label>
        Duplicate to merge into it
        <select
          name="duplicate"
          value={duplicate.id}
          onChange={(event) => setChosenId(event.target.value)}
        >
          {others.map((event) => (
            <option key={event.id} value={event.id}>
              {label(event)}
            </option>
          ))}
        </select>
      </label>
      <label>
        How you checked it is the same event
        <input name="note" required minLength={10} maxLength={1000} />
      </label>
      {timesDiffer && (
        <label className="merge-confirm">
          <input
            key={`${kept.id}-${duplicate.id}`}
            type="checkbox"
            name="sameSession"
            required
          />
          The start times differ, but this is one session
        </label>
      )}
      <div className="editor-buttons">
        <button disabled={disabled}>Merge these two events</button>
        <output>{message}</output>
      </div>
    </form>
  );
}

export function UndoMerge({ id }: { id: string }) {
  const { message, disabled, submit } = useMergeRequest();
  return (
    <div className="editor-buttons">
      <button
        disabled={disabled}
        onClick={() =>
          void submit(
            { action: 'undo', id },
            'Merge undone. Reload to compare the events again.',
          )
        }
      >
        Undo merge
      </button>
      <output>{message}</output>
    </div>
  );
}
