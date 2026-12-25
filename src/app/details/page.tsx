import type { Metadata } from 'next';
import { DetailsClient } from '@/components/details/DetailsClient';

export const metadata: Metadata = { title: 'Wedding Details — Faris & Fauzah' };

export default function DetailsPage() {
  return <DetailsClient />;
}
