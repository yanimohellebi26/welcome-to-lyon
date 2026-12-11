'use client';
import { useState } from 'react';
export function ReportReview({ id }: { id: string }) {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  async function review(status: string) {
    setBusy(true);
    try {
      const response = await fetch('/api/editor/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      if (!response.ok)
        throw new Error(
          response.status === 409
            ? 'Already reviewed. Reload.'
            : 'Could not save. Try again.',
        );
      setDone(true);
      setMessage(status === 'resolved' ? 'Marked resolved.' : 'Dismissed.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="editor-buttons">
      <button disabled={busy || done} onClick={() => review('resolved')}>
        Mark resolved
      </button>
      <button disabled={busy || done} onClick={() => review('dismissed')}>
        Dismiss
      </button>
      <output>{message}</output>
    </div>
  );
}
