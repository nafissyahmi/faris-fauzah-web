// Custom line icons from the design (wall, camera, gallery).

export function WallIcon({ className = 'w-5 h-5', strokeWidth = 1.6 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg className={`${className} shrink-0`} viewBox="0 0 24 22" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 5.5H3.2C2.4 5.5 1.8 6.1 1.8 6.9V18.1C1.8 18.9 2.4 19.5 3.2 19.5H18.4C19.2 19.5 19.8 18.9 19.8 18.1V16.5" />
      <rect x="4.5" y="2.5" width="17.5" height="14" rx="2" />
      <circle cx="9.5" cy="6.8" r="1.5" />
      <path d="M4.5 14L8.2 10.3L11.5 13.5" />
      <path d="M10.2 12.2L16.2 6.8L22 12" />
    </svg>
  );
}

export const GalleryIcon = WallIcon;

export function CameraIcon({ className = 'w-7 h-6' }: { className?: string }) {
  return (
    <svg className={`${className} shrink-0`} viewBox="0 0 24 22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8.5 5.5L9.5 2.5C9.7 2 10.1 1.75 10.6 1.75H13.4C13.9 1.75 14.3 2 14.5 2.5L15.5 5.5" />
      <path d="M4.5 5.5V4.4H6.8V5.5" />
      <rect x="2" y="5.5" width="20" height="14.5" rx="2.5" />
      <line x1="4.5" y1="8.2" x2="6.3" y2="8.2" />
      <circle cx="12" cy="12.75" r="4.8" />
      <circle cx="12" cy="12.75" r="3.1" />
      <line x1="10.7" y1="13.9" x2="12.6" y2="11.6" />
      <line x1="12.3" y1="14.1" x2="13.4" y2="12.8" />
    </svg>
  );
}

export function LaceCorner({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className={`w-10 h-10 text-outline-burgundy/60 absolute pointer-events-none ${className}`} fill="none">
      <path d="M4 44V16C4 9.373 9.373 4 16 4H44" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 3" />
      <path d="M10 34V18C10 13.582 13.582 10 18 10H34" stroke="currentColor" strokeWidth="1" />
      <circle cx="10" cy="10" r="2" fill="currentColor" />
    </svg>
  );
}
