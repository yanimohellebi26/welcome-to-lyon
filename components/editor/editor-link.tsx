import type { ReactNode } from 'react';

// Recheck identity and current facts on navigation. The full document request
// avoids the stalled Vinext transition reproduced by the duplicate-review test.
export function EditorLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return <a href={href}>{children}</a>;
}
