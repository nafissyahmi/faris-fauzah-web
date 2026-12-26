// Everything about the wedding lives here. Edit this file to change details.

export type Localized = { en: string; bm: string };

export type TimelineItem = {
  /** 24h time in Malaysia time, e.g. "13:15". The item is LIVE from start until end. */
  start: string;
  end: string;
  title: Localized;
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

  // Programme for the day (tentative). Times are Malaysia time; each item is LIVE until the next one starts.
  timeline: [
    { start: '11:00', end: '12:00', title: { en: 'Guests arrive', bm: 'Ketibaan tetamu' } },
    { start: '12:00', end: '12:05', title: { en: 'Bride and groom arrive', bm: 'Ketibaan pengantin' } },
    { start: '12:05', end: '12:25', title: { en: 'Bridal procession with selawat', bm: 'Perarakan pengantin diiringi selawat' } },
    { start: '12:25', end: '12:30', title: { en: 'Doa recitation', bm: 'Bacaan doa' } },
    { start: '12:30', end: '13:15', title: { en: 'Tepung tawar ceremony', bm: 'Upacara tepung tawar' } },
    { start: '13:15', end: '13:45', title: { en: 'Makan beradab', bm: 'Makan beradab' } },
    { start: '13:45', end: '13:50', title: { en: 'Cake cutting', bm: 'Potong kek' } },
    { start: '13:50', end: '14:10', title: { en: "Photos with the bride's family", bm: 'Fotografi bersama keluarga pengantin perempuan' } },
    { start: '14:10', end: '14:30', title: { en: 'Photos with guests', bm: 'Fotografi bersama tetamu' } },
    { start: '14:30', end: '15:30', title: { en: 'Meet the couple', bm: 'Suai kenal pengantin bersama tetamu' } },
    { start: '15:30', end: '16:00', title: { en: 'Speeches and karaoke', bm: 'Ucapan dan karaoke' } },
    { start: '16:00', end: '16:30', title: { en: 'Couple photo session', bm: 'Fotografi pengantin' } },
  ] as TimelineItem[],

  // WhatsApp chat for the "Want this for your wedding?" button.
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
  /**
   * Most photos the whole gallery accepts. Once reached, guests can still view the wall but not add photos.
   * 350 keeps the Supabase free plan (1 GB) safe even for big 48MP iPhone photos (about 2.7 MB each).
   * On Supabase Pro (100 GB) this can go up to about 20000.
   */
  galleryMaxPhotos: 350,
  /** Digits in the Couple Vault PIN. ADMIN_PIN in Vercel must have exactly this many digits. */
  adminPinLength: 8,
  nameMax: 60,
  wishMax: 120,
  tagMax: 20,
  fileMaxBytes: 25 * 1024 * 1024,
};
