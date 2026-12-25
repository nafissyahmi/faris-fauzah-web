import Image from 'next/image';

/** The watercolor staircase behind the guest pages, softened by a white scrim. */
export function Backdrop({ opacity = 'opacity-50', scrim = 'bg-surface/55' }: { opacity?: string; scrim?: string }) {
  return (
    <>
      <Image
        src="/images/staircase.png"
        alt=""
        aria-hidden="true"
        fill
        priority
        sizes="(max-width: 448px) 100vw, 448px"
        className={`object-cover object-center pointer-events-none select-none ${opacity}`}
      />
      <div aria-hidden="true" className={`absolute inset-0 pointer-events-none ${scrim}`} />
    </>
  );
}
