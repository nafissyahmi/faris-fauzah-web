// Everything about the wedding lives here. Edit this file to change details.

export type Localized = { en: string; bm: string };

export type TimelineItem = {
  /** 24h time in Malaysia time, e.g. "10:00" */
  start: string;
  end: string;
  title: Localized;
  place: Localized;
};

export const wedding = {
  couple: 'Faris & Fauzah',
  monogram: 'F&F',

  /** Wedding day (YYYY-MM-DD), in Malaysia time. */
  date: '2026-12-26',
  timezone: 'Asia/Kuala_Lumpur',
  dateLong: { en: 'Saturday, 26 December 2026', bm: 'Sabtu, 26 Disember 2026' } as Localized,
  dateShort: { en: '26 Dec', bm: '26 Dis' } as Localized,
  timeRange: { en: '11:00 AM to 4:00 PM', bm: '11:00 pagi hingga 4:00 petang' } as Localized,

  venue: 'Rumah Melaka',
  venueArea: 'Bukit Katil, Melaka',
  // Exact pin: Rumah Melaka MTIB (2.2302539, 102.3017607).
  mapsUrl: 'https://maps.app.goo.gl/K7p9ngBCjR1Pqg6YA',
  wazeUrl: 'https://waze.com/ul?ll=2.2302539,102.3017607&navigate=yes',

  // TODO: placeholder timeline, replace with the real programme.
  timeline: [
    {
      start: '10:00',
      end: '12:30',
      title: { en: 'Akad Nikah', bm: 'Akad Nikah' },
      place: { en: 'Main Heritage Hall', bm: 'Dewan Warisan Utama' },
    },
    {
      start: '12:30',
      end: '14:00',
      title: { en: 'Majlis Bersanding', bm: 'Majlis Bersanding' },
      place: { en: 'Courtyard & Buffet Dining', bm: 'Laman & Jamuan Bufet' },
    },
    {
      start: '14:00',
      end: '16:00',
      title: { en: 'Cake & Toasts', bm: 'Potong Kek & Ucapan' },
      place: { en: 'Garden Pavilion', bm: 'Pavilion Taman' },
    },
  ] as TimelineItem[],

  // TODO: placeholder number for the "Want this for your wedding?" button.
  whatsappUrl: 'https://wa.me/601165076988',
  /** First message typed in for the guest when the WhatsApp chat opens. */
  whatsappMessage: "Hi! I'd like a gallery like this for my event.",
};

/** Built-in "Posted From" groups. Custom groups are stored as typed. */
export const standardTags = ['friends', 'family', 'relative', 'colleagues'] as const;

export const tagLabels: Record<(typeof standardTags)[number], Localized> = {
  friends: { en: 'Friends', bm: 'Kawan' },
  family: { en: 'Family', bm: 'Keluarga' },
  relative: { en: 'Relative', bm: 'Saudara' },
  colleagues: { en: 'Colleagues', bm: 'Rakan Sekerja' },
};

export const limits = {
  photosPerPost: 10,
  /** Digits in the Couple Vault PIN. ADMIN_PIN in Vercel must have exactly this many digits. */
  adminPinLength: 8,
  nameMax: 60,
  wishMax: 120,
  tagMax: 20,
  fileMaxBytes: 25 * 1024 * 1024,
};
