import type { ReactNode } from 'react';
/** Shared editorial hierarchy for discovery and personal pages. */
export function PageIntro({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <section className="page-intro">
      <p className="eyebrow">
        <span className="tiny-rule" aria-hidden="true" />
        {eyebrow}
      </p>
      <h1>{title}</h1>
      {description && <p className="intro-copy">{description}</p>}
      {children}
    </section>
  );
}
