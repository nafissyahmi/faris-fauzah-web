import { wedding } from '@/config/wedding';

/** Dark version for the Couple Vault, so there is no white flash before the vault opens. */
export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="min-h-dvh max-w-md mx-auto flex items-center justify-center bg-secondary">
      <div aria-hidden="true" className="fixed inset-0 bg-secondary -z-10" />
      <span className="w-14 h-14 rounded-full bg-primary text-on-primary border-4 border-secondary shadow-md flex items-center justify-center font-couple text-[18px] animate-pulse">
        {wedding.monogram}
      </span>
      <span className="sr-only">Loading</span>
    </div>
  );
}
