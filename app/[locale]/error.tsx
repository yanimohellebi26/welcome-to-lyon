'use client';
import { RouteState } from '@/components/lyon/route-state';
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <RouteState kind="error" retry={reset} />;
}
