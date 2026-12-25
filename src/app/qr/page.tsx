import type { Metadata } from 'next';
import { headers } from 'next/headers';
import QRCode from 'qrcode';
import { QrClient } from '@/components/qr/QrClient';

export const metadata: Metadata = { title: 'Guest QR — Faris & Fauzah' };
export const dynamic = 'force-dynamic';

async function siteUrl() {
  const env = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (env) return env.replace(/\/+$/, '');
  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3000';
  const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}

export default async function QrPage() {
  const url = await siteUrl();
  const svg = await QRCode.toString(url, {
    type: 'svg',
    errorCorrectionLevel: 'Q',
    margin: 0,
    color: { dark: '#241A06', light: '#FFFFFF' },
  });
  return <QrClient url={url} svg={svg} />;
}
