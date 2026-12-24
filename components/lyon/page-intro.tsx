import type { ReactNode } from 'react';
/** Title of an inner page, with an optional photo beside it. */
export function PageIntro({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <section className={`page-intro ${children ? 'page-intro-photo' : ''}`}>
      <div>
        <h1>{title}</h1>
        {description && <p className="lead">{description}</p>}
      </div>
      {children}
    </section>
  );
}
