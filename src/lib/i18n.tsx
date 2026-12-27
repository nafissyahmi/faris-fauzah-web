'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { standardTags, tagLabels } from '@/config/wedding';

export type Lang = 'en' | 'bm';

const en = {
  // Navigation
  navWall: 'Wall',
  navDetails: 'Details',
  navQr: 'QR',
  navAdmin: 'Admin',
  navWallLong: 'Photo Wall',
  navDetailsLong: 'Wedding Details',
  navQrLong: 'Table QR',
  openMenu: 'Open wedding menu',
  closeMenu: 'Close wedding menu',
  langSwitch: 'Language switch',
  guide: 'Guide',
  replayTour: 'Replay guided tour',
  shareMoment: 'Share a Moment',

  // Empty wall
  frameTitle: 'Be the first',
  frameSubtitle: 'Your photo & wish go in a frame like this',
  privacy: 'Everyone at the wedding can see your photo.',
  permission1: "We'll only ask for camera access when you tap.",
  permission2: 'Admins can remove photos anytime.',
  takePhoto: 'Take a photo',
  chooseGallery: 'Choose from gallery',

  // Tour
  tourBack: 'Back',
  tourNext: 'Next',
  tourDone: 'Got it',
  tourSkip: 'Skip',
  tourSkipLabel: 'Skip guided tour',
  tourOf: 'of',
  tourLangTitle: 'Switch Language',
  tourLangDesc: 'Tap EN or BM anytime to read in English or Bahasa Melayu.',
  tourMenuTitle: 'Wedding Menu',
  tourMenuDesc: 'Tap the F&F badge to open the menu and switch between the Photo Wall, Wedding Details and Table QR. Admin is for the couple only.',
  tourFrameTitle: 'Your Photo Frame',
  tourFrameDesc: 'Your photo and wish will appear right here on the wedding wall.',
  tourCameraTitle: 'Take a Photo',
  tourCameraDesc: 'Open your camera to snap a live wedding moment.',
  tourGalleryTitle: 'Choose from Gallery',
  tourGalleryDesc: 'Pick a favourite photo already saved on your phone.',
  tourPrivacyTitle: 'Wedding Privacy',
  tourPrivacyDesc: 'Everyone at the wedding can see shared photos on the wall.',
  tourShareTitle: 'Share a Moment',
  tourShareDesc: 'Tap the + button to add your photos and a wish. You can take a new photo or choose from your gallery.',
  tourFilterTitle: 'Browse by Group',
  tourFilterDesc: 'See photos from friends, family, relatives or colleagues.',
  tourDetailsTitle: 'Wedding Details',
  tourDetailsDesc: 'Find the venue, map and today’s timeline here.',
  tourQrTitle: 'Table QR',
  tourQrDesc: 'Show this QR code to other guests so they can scan it and share their photos too.',
  tourAdminTitle: 'Couple Only',
  tourAdminDesc: 'A PIN-locked area for Faris & Fauzah to manage and download the photos. Guests don’t need it.',

  // Full wall
  heroEyebrow: 'Walimatulurus Live Album',
  heroSubtitle: 'Every candid smile and doa, captured together in real time.',
  guestsSharing: (n: number) => `${n} ${n === 1 ? 'Guest' : 'Guests'} Sharing`,
  updatedJustNow: 'Updated just now',
  updatedAgo: (s: string) => `Updated ${s}`,
  noAppNeeded: 'No App Needed',
  allMoments: 'All Moments',
  filterPhotos: 'Filter photos',
  photosCount: (n: number) => `${n} Photos`,
  likePhoto: 'Like photo',
  closePreview: 'Close preview',
  prevPhoto: 'Previous photo',
  nextPhoto: 'Next photo',
  noPhotosInFilter: 'No photos in this group yet.',
  loadingMore: 'Loading more moments…',

  // Relative time
  justNow: 'just now',
  minutesAgo: (n: number) => `${n} min ago`,
  hoursAgo: (n: number) => `${n} ${n === 1 ? 'hour' : 'hours'} ago`,
  daysAgo: (n: number) => `${n} ${n === 1 ? 'day' : 'days'} ago`,

  // Upload sheet
  selectedOf: (n: number, max: number) => `${n} of ${max} Selected`,
  sheetTitle: 'Share a Moment',
  closeSheet: 'Cancel and close',
  selectedPhotos: 'Selected Photos',
  portrait: '4:5 Portrait',
  square: '1:1 Square',
  removePhoto: (n: number) => `Remove photo ${n}`,
  addMore: 'Add More',
  postedFrom: 'Posted From',
  custom: 'Custom',
  addCustomTag: 'Add custom tag',
  yourName: 'Your Name',
  namePlaceholder: 'e.g. Auntie Lina or Adam',
  nameRequired: 'Please add your name to continue',
  photosRequired: 'Please add at least one photo',
  addWish: 'Add a Wish (Optional)',
  wishPlaceholder: 'Write a short blessing for Faris & Fauzah...',
  wishChips: ['Selamat Pengantin Baru!', 'Semoga kekal bahagia', 'Best wedding ever!'],
  postToWall: 'Post to Live Wall',
  preparing: 'Preparing photos…',

  // Custom tag dialog
  addYourGroup: 'Add Your Group',
  whoFrom: 'Who are you from?',
  tagPlaceholder: 'e.g. Uni Mates, Neighbours, Table 6',
  tagHelper: 'This tag will appear on your photo on the live wall.',
  quickSuggestions: 'Quick Suggestions',
  tagSuggestions: ['Neighbours', "Bride's Side", "Groom's Side", 'School Mates'],
  cancel: 'Cancel',
  addTag: 'Add Tag',
  closePopup: 'Close pop-up',
  fullTitle: 'The gallery is full',
  fullBody: 'Thank you for all the love! New photos can’t be added anymore, but you can still look through every photo on the wall.',
  fullBanner: 'The gallery is full. You can still view every photo.',
  limitOk: 'OK',

  // Uploading
  uploadedOf: (done: number, total: number) => `${done} of ${total} uploaded`,
  savingToWall: 'Saving to Wall',
  syncingBy: (name: string) => `Your blessing & photos by ${name} are syncing now.`,
  photoN: (n: number) => `Photo ${n}`,
  savedToWall: 'Saved to wall',
  waitingInQueue: 'Waiting in queue…',
  uploadFailed: 'Could not upload',
  uploadRetrying: 'Weak signal, still trying…',
  uploadWaitingSignal: 'Waiting for signal…',
  wallOfflineTitle: 'Can’t reach the gallery',
  wallOfflineBody: 'The internet here is weak right now. We’ll keep trying, and every shared photo is safe.',
  wallReconnecting: 'Weak connection · reconnecting…',
  loadMoreFailed: 'Couldn’t load more photos. Tap to retry',
  cancelUpload: 'Cancel upload',
  uploadErrorTitle: 'Upload didn’t finish',
  uploadErrorBody: 'Your connection may be weak. Please try again.',
  tryAgain: 'Try again',
  backToWall: 'Back to wall',

  // Success
  shared: 'Shared.',
  sharedBody: 'Your moment is now part of the live wedding album.',
  redirectingIn: (s: number) => `Taking you to the wall in ${s} second${s === 1 ? '' : 's'}…`,
  goNow: 'Go now',

  // Details
  walimatulurus: 'Walimatulurus',
  detailsLine: (date: string, time: string, venue: string) => `${date} • ${time} at ${venue}.`,
  mapAlt: 'Map to Rumah Melaka venue',
  openInMaps: 'Open the venue in Google Maps',
  openInWaze: 'Open the venue in Waze',
  todaysTimeline: 'Today’s Timeline',
  timeline: 'Wedding Timeline',
  events: (n: number) => `${n} EVENTS`,
  now: 'Live',
  next: 'Next',
  customWall: 'Custom Wedding Wall',
  wantThis: 'Want this for your wedding?',
  wantThisBody: 'A private live photo wall custom styled for your big day.',
  chatWhatsapp: 'Chat on WhatsApp',

  // QR
  guestAccessQr: 'Guest Access QR',
  scanToShare: 'Scan to share your photos',
  qrAria: 'QR code to open Faris and Fauzah’s Wedding Photo Wall',
  copy: 'Copy',
  copied: 'Copied!',

  // Admin login
  coupleVault: 'Couple Vault',
  enterPin: 'Enter Couple PIN',
  vaultBody: 'Private area for Faris & Fauzah to moderate and download wedding photos.',
  pinEntry: '4-digit PIN entry',
  pinKeypad: 'PIN keypad',
  clear: 'Clear',
  backspace: 'Backspace',
  unlock: 'Unlock Admin Wall',
  unlocking: 'Unlocking…',
  wrongPinTitle: 'Incorrect PIN!',
  wrongPinBody: 'The PIN you entered is wrong. Please check and try again.',
  lockedTitle: 'Too many tries',
  lockedBody: 'Please wait 15 minutes before trying again.',
  errorTitle: 'Something went wrong',
  errorBody: 'Please check your connection and try again.',
  dismiss: 'Dismiss error',

  // Admin wall
  photosPill: (n: number) => `${n} ${n === 1 ? 'photo' : 'photos'}`,
  lock: 'Lock',
  all: 'All',
  guestsShared: 'Guests Shared',
  fullResArchive: 'Full-Res Archive',
  selectedCount: (n: number) => `${n} Selected`,
  selectAll: 'Select All',
  deselectAll: 'Deselect All',
  downloadAll: 'Download all photos (ZIP)',
  downloadN: (n: number) => `Download ${n} ${n === 1 ? 'photo' : 'photos'} (ZIP)`,
  preparingZip: 'Preparing ZIP…',
  delete: 'Delete',
  uploadedJustNow: 'Uploaded just now',
  removeTitle: 'Remove this photo?',
  removeBody: 'This will permanently remove the photo from the wedding wall.',
  keepPhoto: 'Keep photo',
  deletePhoto: 'Delete photo',
  deleting: 'Deleting…',
  noPhotosYet: 'No photos yet. Guest photos will appear here as they are shared.',
  setupMissing: 'Supabase is not connected yet. Add your keys to .env.local.',
};

export type Dict = typeof en;

const bm: Dict = {
  navWall: 'Galeri',
  navDetails: 'Info',
  navQr: 'QR',
  navAdmin: 'Admin',
  navWallLong: 'Galeri Foto',
  navDetailsLong: 'Info Majlis',
  navQrLong: 'QR Meja',
  openMenu: 'Buka menu majlis',
  closeMenu: 'Tutup menu majlis',
  langSwitch: 'Tukar bahasa',
  guide: 'Panduan',
  replayTour: 'Ulang panduan',
  shareMoment: 'Kongsi Momen',

  frameTitle: 'Jadilah yang pertama!',
  frameSubtitle: 'Kongsikan gambar & ucapan tahniah anda di sini.',
  privacy: 'Semua tetamu boleh lihat gambar anda.',
  permission1: 'Akses kamera hanya diminta bila anda tekan.',
  permission2: 'Admin boleh padam gambar bila-bila masa.',
  takePhoto: 'Ambil gambar',
  chooseGallery: 'Pilih dari galeri',

  tourBack: 'Kembali',
  tourNext: 'Seterusnya',
  tourDone: 'Faham',
  tourSkip: 'Langkau',
  tourSkipLabel: 'Langkau panduan',
  tourOf: 'daripada',
  tourLangTitle: 'Tukar Bahasa',
  tourLangDesc: 'Tekan EN atau BM bila-bila masa untuk tukar bahasa.',
  tourMenuTitle: 'Menu Majlis',
  tourMenuDesc: 'Tekan lencana F&F untuk buka menu dan bertukar antara Galeri Foto, Info Majlis dan QR Meja. Admin hanya untuk pengantin.',
  tourFrameTitle: 'Bingkai Foto Anda',
  tourFrameDesc: 'Gambar dan ucapan anda akan dipaparkan di sini.',
  tourCameraTitle: 'Ambil Gambar',
  tourCameraDesc: 'Buka kamera untuk merakam detik majlis secara langsung.',
  tourGalleryTitle: 'Pilih dari Galeri',
  tourGalleryDesc: 'Pilih gambar sedia ada daripada telefon anda.',
  tourPrivacyTitle: 'Privasi Majlis',
  tourPrivacyDesc: 'Semua tetamu majlis boleh melihat gambar yang dikongsi.',
  tourShareTitle: 'Kongsi Momen',
  tourShareDesc: 'Tekan butang + untuk tambah gambar dan ucapan. Anda boleh ambil gambar baru atau pilih dari album telefon.',
  tourFilterTitle: 'Lihat Ikut Kumpulan',
  tourFilterDesc: 'Lihat gambar daripada kawan, keluarga, saudara atau rakan sekerja.',
  tourDetailsTitle: 'Info Majlis',
  tourDetailsDesc: 'Lokasi, peta dan aturcara majlis ada di sini.',
  tourQrTitle: 'QR Meja',
  tourQrDesc: 'Tunjukkan kod QR ini kepada tetamu lain supaya mereka boleh imbas dan kongsi gambar juga.',
  tourAdminTitle: 'Untuk Pengantin Sahaja',
  tourAdminDesc: 'Ruang berkunci PIN untuk Faris & Fauzah mengurus dan memuat turun gambar. Tetamu tidak perlu guna.',

  heroEyebrow: 'Album Langsung Walimatulurus',
  heroSubtitle: 'Setiap senyuman dan doa dirakam bersama secara langsung.',
  guestsSharing: (n) => `${n} Tetamu Berkongsi`,
  updatedJustNow: 'Dikemas kini sebentar tadi',
  updatedAgo: (s) => `Dikemas kini ${s}`,
  noAppNeeded: 'Tiada Aplikasi Diperlukan',
  allMoments: 'Semua Momen',
  filterPhotos: 'Tapis gambar',
  photosCount: (n) => `${n} Gambar`,
  likePhoto: 'Suka gambar',
  closePreview: 'Tutup paparan',
  prevPhoto: 'Gambar sebelumnya',
  nextPhoto: 'Gambar seterusnya',
  noPhotosInFilter: 'Belum ada gambar dalam kumpulan ini.',
  loadingMore: 'Memuatkan lagi momen…',

  justNow: 'sebentar tadi',
  minutesAgo: (n) => `${n} minit lalu`,
  hoursAgo: (n) => `${n} jam lalu`,
  daysAgo: (n) => `${n} hari lalu`,

  selectedOf: (n, max) => `${n} daripada ${max} Dipilih`,
  sheetTitle: 'Kongsi Momen',
  closeSheet: 'Batal dan tutup',
  selectedPhotos: 'Gambar Dipilih',
  portrait: '4:5 Potret',
  square: '1:1 Segi Empat',
  removePhoto: (n) => `Buang gambar ${n}`,
  addMore: 'Tambah',
  postedFrom: 'Daripada',
  custom: 'Lain',
  addCustomTag: 'Tambah kumpulan sendiri',
  yourName: 'Nama Anda',
  namePlaceholder: 'cth. Mak Cik Lina atau Adam',
  nameRequired: 'Sila masukkan nama anda untuk teruskan',
  photosRequired: 'Sila tambah sekurang-kurangnya satu gambar',
  addWish: 'Ucapan (Pilihan)',
  wishPlaceholder: 'Tulis ucapan ringkas untuk Faris & Fauzah...',
  wishChips: ['Selamat Pengantin Baru!', 'Semoga kekal bahagia', 'Majlis terbaik!'],
  postToWall: 'Muat Naik ke Galeri',
  preparing: 'Menyediakan gambar…',

  addYourGroup: 'Tambah Kumpulan Anda',
  whoFrom: 'Anda daripada siapa?',
  tagPlaceholder: 'cth. Kawan Universiti, Jiran, Meja 6',
  tagHelper: 'Label ini akan dipaparkan pada gambar anda di galeri.',
  quickSuggestions: 'Cadangan Pantas',
  tagSuggestions: ['Jiran', 'Pihak Perempuan', 'Pihak Lelaki', 'Kawan Sekolah'],
  cancel: 'Batal',
  addTag: 'Tambah',
  closePopup: 'Tutup',
  fullTitle: 'Galeri sudah penuh',
  fullBody: 'Terima kasih atas semua kasih sayang! Gambar baharu tidak boleh ditambah lagi, tetapi anda masih boleh melihat semua gambar di galeri.',
  fullBanner: 'Galeri sudah penuh. Anda masih boleh melihat semua gambar.',
  limitOk: 'Baik',

  uploadedOf: (done, total) => `${done} daripada ${total} dimuat naik`,
  savingToWall: 'Menyimpan ke Galeri',
  syncingBy: (name) => `Ucapan & gambar oleh ${name} sedang disegerakkan.`,
  photoN: (n) => `Gambar ${n}`,
  savedToWall: 'Disimpan ke galeri',
  waitingInQueue: 'Menunggu giliran…',
  uploadFailed: 'Gagal dimuat naik',
  uploadRetrying: 'Isyarat lemah, masih mencuba…',
  uploadWaitingSignal: 'Menunggu isyarat…',
  wallOfflineTitle: 'Galeri tidak dapat dicapai',
  wallOfflineBody: 'Internet di sini lemah sekarang. Kami akan terus mencuba, dan semua gambar yang dikongsi selamat.',
  wallReconnecting: 'Sambungan lemah · menyambung semula…',
  loadMoreFailed: 'Gagal memuatkan lagi gambar. Tekan untuk cuba lagi',
  cancelUpload: 'Batal muat naik',
  uploadErrorTitle: 'Muat naik tidak selesai',
  uploadErrorBody: 'Sambungan anda mungkin lemah. Sila cuba lagi.',
  tryAgain: 'Cuba lagi',
  backToWall: 'Kembali ke galeri',

  shared: 'Dikongsi.',
  sharedBody: 'Momen anda kini sebahagian daripada album perkahwinan langsung.',
  redirectingIn: (s) => `Anda akan dibawa ke galeri dalam ${s} saat…`,
  goNow: 'Pergi',

  walimatulurus: 'Walimatulurus',
  detailsLine: (date, time, venue) => `${date} • ${time} di ${venue}.`,
  mapAlt: 'Peta ke Rumah Melaka',
  openInMaps: 'Buka lokasi di Google Maps',
  openInWaze: 'Buka lokasi di Waze',
  todaysTimeline: 'Aturcara Hari Ini',
  timeline: 'Aturcara Majlis',
  events: (n) => `${n} ACARA`,
  now: 'Live',
  next: 'Next',
  customWall: 'GALERI FOTO & UCAPAN EKSKLUSIF',
  wantThis: 'Berminat untuk majlis anda?',
  wantThisBody: 'Ruang memori & ucapan digital (live gallery) yang direka khas untuk hari bahagia anda.',
  chatWhatsapp: 'Hubungi di WhatsApp',

  guestAccessQr: 'QR Akses Tetamu',
  scanToShare: 'Imbas untuk kongsi gambar anda',
  qrAria: 'Kod QR untuk membuka Galeri Foto Faris dan Fauzah',
  copy: 'Salin',
  copied: 'Disalin!',

  coupleVault: 'Peti Pengantin',
  enterPin: 'Masukkan PIN Pengantin',
  vaultBody: 'Ruang peribadi Faris & Fauzah untuk mengurus dan memuat turun gambar majlis.',
  pinEntry: 'Masukkan PIN 4 digit',
  pinKeypad: 'Papan kekunci PIN',
  clear: 'Padam',
  backspace: 'Undur',
  unlock: 'Buka Galeri Admin',
  unlocking: 'Membuka…',
  wrongPinTitle: 'PIN Salah!',
  wrongPinBody: 'PIN yang anda masukkan salah. Sila semak dan cuba lagi.',
  lockedTitle: 'Terlalu banyak cubaan',
  lockedBody: 'Sila tunggu 15 minit sebelum cuba lagi.',
  errorTitle: 'Ada masalah',
  errorBody: 'Sila semak sambungan anda dan cuba lagi.',
  dismiss: 'Tutup amaran',

  photosPill: (n) => `${n} gambar`,
  lock: 'Kunci',
  all: 'Semua',
  guestsShared: 'Tetamu Berkongsi',
  fullResArchive: 'Arkib Resolusi Penuh',
  selectedCount: (n) => `${n} Dipilih`,
  selectAll: 'Pilih Semua',
  deselectAll: 'Nyahpilih',
  downloadAll: 'Muat turun semua gambar (ZIP)',
  downloadN: (n) => `Muat turun ${n} gambar (ZIP)`,
  preparingZip: 'Menyediakan ZIP…',
  delete: 'Padam',
  uploadedJustNow: 'Dimuat naik sebentar tadi',
  removeTitle: 'Buang gambar ini?',
  removeBody: 'Gambar ini akan dibuang terus dari galeri majlis.',
  keepPhoto: 'Simpan gambar',
  deletePhoto: 'Padam gambar',
  deleting: 'Memadam…',
  noPhotosYet: 'Belum ada gambar. Gambar tetamu akan muncul di sini.',
  setupMissing: 'Supabase belum disambung. Masukkan kunci dalam .env.local.',
};

const dicts: Record<Lang, Dict> = { en, bm };
const STORAGE_KEY = 'wedding_wall_lang';

type Ctx = { lang: Lang; t: Dict; setLang: (l: Lang) => void };
const LangContext = createContext<Ctx>({ lang: 'en', t: en, setLang: () => {} });

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');

  useEffect(() => {
    let initial: Lang = 'en';
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'bm') initial = saved;
      else {
        const nav = (navigator.language || '').toLowerCase();
        if (nav.startsWith('ms') || nav.startsWith('id')) initial = 'bm';
      }
    } catch {}
    setLangState(initial);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === 'bm' ? 'ms' : 'en';
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {}
  }, []);

  return <LangContext.Provider value={{ lang, t: dicts[lang], setLang }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

/** Label for a stored tag: built-in tags are translated, custom tags shown as typed. */
export function tagLabel(tag: string, lang: Lang) {
  const key = tag.toLowerCase() as (typeof standardTags)[number];
  return standardTags.includes(key) ? tagLabels[key][lang] : tag;
}

export function relativeTime(iso: string, t: Dict, now = Date.now()) {
  const diff = Math.max(0, now - new Date(iso).getTime());
  const m = Math.floor(diff / 60000);
  if (m < 1) return t.justNow;
  if (m < 60) return t.minutesAgo(m);
  const h = Math.floor(m / 60);
  if (h < 24) return t.hoursAgo(h);
  return t.daysAgo(Math.floor(h / 24));
}
