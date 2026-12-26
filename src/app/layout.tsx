import type { Metadata, Viewport } from 'next';
import { Amiri, Elsie, Inter, Playfair_Display } from 'next/font/google';
import { ShareProvider } from '@/components/share/ShareProvider';
import { LangProvider } from '@/lib/i18n';
import './globals.css';

const elsie = Elsie({ subsets: ['latin'], weight: ['400', '900'], variable: '--font-elsie', display: 'swap' });
const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
});
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-inter', display: 'swap' });
const amiri = Amiri({ subsets: ['arabic'], weight: ['400', '700'], variable: '--font-amiri', display: 'swap' });

// Only the icons this app uses (keeps the icon font tiny on wedding Wi-Fi). Must stay alphabetical.
const ICONS = [
  'add', 'add_circle', 'auto_awesome', 'backspace', 'chat', 'check', 'chevron_left', 'chevron_right', 'close',
  'cloud_done', 'content_copy', 'crop', 'delete', 'error', 'event', 'favorite', 'folder_zip', 'gpp_bad', 'group',
  'help', 'hourglass_top', 'image', 'link', 'lock', 'logout', 'open_in_new', 'photo_library',
  'qr_code_2', 'refresh', 'schedule', 'send', 'shield_lock', 'visibility', 'wifi_off',
];
const ICON_FONT = `https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&icon_names=${ICONS.join(',')}&display=block`;

export const metadata: Metadata = {
  title: 'Faris & Fauzah — Wedding Photo Wall',
  description: 'Share your photos and wishes on Faris & Fauzah’s live wedding wall. No app needed.',
  applicationName: 'Faris & Fauzah Wedding Wall',
  openGraph: {
    title: 'Faris & Fauzah — Wedding Photo Wall',
    description: 'Share your photos and wishes on the live wedding wall. No app needed.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#FFFFFF',
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${elsie.variable} ${playfair.variable} ${inter.variable} ${amiri.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href={ICON_FONT} />
      </head>
      <body className="bg-surface text-on-surface font-body antialiased">
        <LangProvider>
          <ShareProvider>{children}</ShareProvider>
        </LangProvider>
      </body>
    </html>
  );
}
