'use client';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { dueDate, nextSteps, phaseLabels, stepsFor } from '@/lib/arrival/steps';
import { shortDate } from '@/lib/design/dates';
import { toggleStep, useArrival } from './arrival-store';

/** The three things to do now, from the visitor's situation. */
export function NextSteps({
  locale,
  today,
}: {
  locale: string;
  today: string;
}) {
  const fr = locale === 'fr';
  const { profile, done, ready } = useArrival();
  const left = nextSteps(profile, done, today);
  const total = stepsFor(profile.origin).length;
  return (
    <section className="next-steps" aria-labelledby="next-steps-title">
      <div className="section-heading">
        <h2 id="next-steps-title">
          {fr ? 'À faire maintenant' : 'What to do now'}
        </h2>
        <Link className="text-link" href={`/${locale}/student-life`}>
          {fr ? `Voir les ${total} démarches` : `See all ${total} steps`}
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
      {left.length ? (
        <ol className="next-list">
          {left.slice(0, 3).map((step) => {
            const due = dueDate(step, profile.arrival);
            return (
              <li key={step.id}>
                <p className="next-when">
                  {due
                    ? `${fr ? 'Avant le' : 'By'} ${shortDate(due, locale)}`
                    : phaseLabels[step.when][fr ? 1 : 0]}
                </p>
                <h3>
                  <Link href={`/${locale}/student-life#${step.id}`}>
                    {step.title[fr ? 'fr' : 'en']}
                  </Link>
                </h3>
                <p>{step.summary[fr ? 'fr' : 'en']}</p>
                <button
                  type="button"
                  className="quiet-button"
                  disabled={!ready}
                  onClick={() => toggleStep(step.id)}
                >
                  {fr ? 'C’est fait' : 'Mark as done'}
                </button>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="all-done">
          {fr
            ? 'Toutes vos démarches sont faites. Profitez de Lyon.'
            : 'All your steps are done. Enjoy Lyon.'}
        </p>
      )}
    </section>
  );
}
