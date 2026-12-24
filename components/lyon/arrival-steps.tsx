'use client';
import { useEffect } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import {
  dueDate,
  phaseDates,
  phaseLabels,
  phases,
  stepsFor,
} from '@/lib/arrival/steps';
import { shortDate } from '@/lib/design/dates';
import { ArrivalForm } from './arrival-form';
import { toggleStep, useArrival } from './arrival-store';

export function ArrivalSteps({
  locale,
  today,
}: {
  locale: string;
  today: string;
}) {
  const fr = locale === 'fr';
  const lang = fr ? 'fr' : 'en';
  const { profile, done, ready, unavailable } = useArrival();
  const steps = stepsFor(profile.origin);
  const finished = steps.filter((s) => done.includes(s.id)).length;
  // A link to one step opens it.
  useEffect(() => {
    const open = () => {
      const target = document.getElementById(location.hash.slice(1));
      const details = target?.querySelector('details');
      if (!details) return;
      details.open = true;
      target?.scrollIntoView();
    };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, [ready]);
  const range = (phase: (typeof phases)[number]) => {
    const dates = phaseDates(phase, profile.arrival);
    if (!dates) return null;
    const { from, to } = dates;
    if (!from) return `${fr ? 'jusqu’au' : 'until'} ${shortDate(to!, locale)}`;
    if (!to) return `${fr ? 'à partir du' : 'from'} ${shortDate(from, locale)}`;
    return `${shortDate(from, locale)} – ${shortDate(to, locale)}`;
  };
  return (
    <div className="steps-layout">
      <aside className="steps-side">
        <ArrivalForm locale={locale} />
        <div className="steps-progress">
          <p aria-live="polite">
            <strong>
              {finished} / {steps.length}
            </strong>{' '}
            {fr ? 'démarches faites' : 'steps done'}
          </p>
          <progress
            value={finished}
            max={steps.length}
            aria-label={fr ? 'Démarches faites' : 'Steps done'}
          />
        </div>
        <p className="small-note">
          {unavailable
            ? fr
              ? 'Votre navigateur bloque l’enregistrement : vos réponses durent le temps de la visite.'
              : 'Your browser blocks storage: your answers last for this visit only.'
            : fr
              ? 'Vos réponses restent sur cet appareil. Pas de compte.'
              : 'Your answers stay on this device. No account.'}
        </p>
      </aside>
      <div className="steps-main">
        {phases.map((phase) => {
          const list = steps.filter((s) => s.when === phase);
          if (!list.length) return null;
          return (
            <section key={phase} className="phase" aria-labelledby={phase}>
              <h2 id={phase}>
                {phaseLabels[phase][fr ? 1 : 0]}
                {range(phase) && <span>{range(phase)}</span>}
              </h2>
              <ul>
                {list.map((step) => {
                  const due = dueDate(step, profile.arrival);
                  const checked = done.includes(step.id);
                  return (
                    <li
                      key={step.id}
                      id={step.id}
                      className="step"
                      data-done={checked || undefined}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={!ready}
                        onChange={() => toggleStep(step.id)}
                        aria-label={`${fr ? 'Fait' : 'Done'} : ${step.title[lang]}`}
                      />
                      <details>
                        <summary>
                          <span className="step-title">{step.title[lang]}</span>
                          {due && !checked && (
                            <span
                              className="step-due"
                              data-late={due < today || undefined}
                            >
                              {due < today
                                ? fr
                                  ? `délai dépassé le ${shortDate(due, locale)}`
                                  : `deadline passed on ${shortDate(due, locale)}`
                                : `${fr ? 'avant le' : 'by'} ${shortDate(due, locale)}`}
                            </span>
                          )}
                          <span className="step-summary">
                            {step.summary[lang]}
                          </span>
                          <ChevronDown size={20} aria-hidden="true" />
                        </summary>
                        <div className="step-body">
                          <dl>
                            {step.deadline && (
                              <div>
                                <dt>{fr ? 'Quand' : 'When'}</dt>
                                <dd>{step.deadline[lang]}</dd>
                              </div>
                            )}
                            {step.cost && (
                              <div>
                                <dt>{fr ? 'Prix' : 'Cost'}</dt>
                                <dd>{step.cost[lang]}</dd>
                              </div>
                            )}
                            {step.needs[lang].length > 0 && (
                              <div>
                                <dt>{fr ? 'À préparer' : 'What you need'}</dt>
                                <dd>
                                  <ul>
                                    {step.needs[lang].map((x) => (
                                      <li key={x}>{x}</li>
                                    ))}
                                  </ul>
                                </dd>
                              </div>
                            )}
                            {step.steps[lang].length > 0 && (
                              <div>
                                <dt>{fr ? 'Comment faire' : 'How to do it'}</dt>
                                <dd>
                                  <ol>
                                    {step.steps[lang].map((x) => (
                                      <li key={x}>{x}</li>
                                    ))}
                                  </ol>
                                </dd>
                              </div>
                            )}
                          </dl>
                          <a className="button" href={step.link.url}>
                            {fr ? 'Aller sur' : 'Go to'} {step.link.label}
                            <ArrowUpRight size={18} aria-hidden="true" />
                          </a>
                          <p className="small-note">
                            {fr ? 'Source : ' : 'Source: '}
                            <a href={step.source.url}>{step.source.label}</a>
                            {fr ? ', lue le ' : ', read on '}
                            {shortDate(step.checked, locale)}.
                          </p>
                        </div>
                      </details>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
