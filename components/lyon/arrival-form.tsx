'use client';
import { setProfile, useArrival } from './arrival-store';
export function ArrivalForm({ locale }: { locale: string }) {
  const fr = locale === 'fr';
  const { profile, ready } = useArrival();
  return (
    <form className="arrival-form" onSubmit={(e) => e.preventDefault()}>
      <fieldset disabled={!ready}>
        <legend>{fr ? 'Votre nationalité' : 'Your nationality'}</legend>
        <div className="segmented">
          {(
            [
              ['eu', fr ? 'UE, EEE ou Suisse' : 'EU, EEA or Swiss'],
              ['non-eu', fr ? 'Autre pays' : 'Another country'],
            ] as const
          ).map(([value, label]) => (
            <label key={value}>
              <input
                type="radio"
                name="origin"
                value={value}
                checked={profile.origin === value}
                onChange={() => setProfile({ origin: value })}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="field">
        <span>
          {fr ? 'Date d’arrivée en France' : 'Arrival date in France'}
        </span>
        <input
          type="date"
          name="arrival"
          min="2025-01-01"
          max="2030-12-31"
          disabled={!ready}
          value={profile.arrival}
          onChange={(e) => setProfile({ arrival: e.currentTarget.value })}
        />
      </label>
    </form>
  );
}
