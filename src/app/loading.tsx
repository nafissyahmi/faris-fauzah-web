import { wedding } from '@/config/wedding';

/** Shown instantly while a page loads, so a tap on the menu always reacts right away. */
export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="min-h-dvh max-w-md mx-auto flex items-center justify-center bg-surface">
      <span className="w-14 h-14 rounded-full bg-secondary text-on-secondary border-4 border-surface shadow-md flex items-center justify-center font-couple text-[18px] animate-pulse">
        {wedding.monogram}
      </span>
      <span className="sr-only">Loading</span>
    </div>
  );
}
