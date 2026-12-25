import type { Metadata } from 'next';
import { AdminWall } from '@/components/admin/AdminWall';
import { PinLogin } from '@/components/admin/PinLogin';
import { isAdmin } from '@/lib/admin-auth';
import { getAdminPhotos } from '@/lib/admin-data';
import { isConfigured } from '@/lib/supabase-server';
import type { AdminPhoto } from '@/lib/types';

export const metadata: Metadata = {
  title: 'Couple Vault — Faris & Fauzah',
  robots: { index: false, follow: false },
};
export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  if (!(await isAdmin())) return <PinLogin />;
  let photos: AdminPhoto[] = [];
  try {
    photos = await getAdminPhotos();
  } catch (e) {
    console.error('admin load failed', e);
  }
  return <AdminWall initial={photos} configured={isConfigured()} />;
}
