import { downloadZip } from 'client-zip';
import { isAdmin, sameOrigin } from '@/lib/admin-auth';
import { isUuid } from '@/lib/posts';
import { db, publicUrl } from '@/lib/supabase-server';

export const runtime = 'nodejs';
export const maxDuration = 300;

type Row = {
  id: string;
  original_path: string;
  position: number;
  created_at: string;
  posts: { guest_name: string; tag: string } | null;
};

const safe = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[^\w\s&-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 40) || 'guest';

function stamp(iso: string) {
  const d = new Date(new Date(iso).toLocaleString('en-US', { timeZone: 'Asia/Kuala_Lumpur' }));
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

async function loadRows(ids: string[] | null) {
  const supa = db();
  const out: Row[] = [];
  const select = 'id, original_path, position, created_at, posts(guest_name, tag)';
  if (ids) {
    for (let i = 0; i < ids.length; i += 200) {
      const { data, error } = await supa.from('photos').select(select).in('id', ids.slice(i, i + 200));
      if (error) throw error;
      out.push(...((data ?? []) as unknown as Row[]));
    }
  } else {
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supa.from('photos').select(select).order('created_at').range(from, from + 999);
      if (error) throw error;
      out.push(...((data ?? []) as unknown as Row[]));
      if ((data ?? []).length < 1000) break;
    }
  }
  return out.sort((a, b) => a.created_at.localeCompare(b.created_at) || a.position - b.position);
}

/** Streams the selected originals as one ZIP file. Submitted as a normal form so the phone downloads it. */
export async function POST(req: Request) {
  if (!sameOrigin(req) || !(await isAdmin())) return new Response('Unauthorized', { status: 401 });
  const form = await req.formData();
  const all = form.get('all') === '1';
  const ids = String(form.get('ids') ?? '')
    .split(',')
    .filter(isUuid);
  if (!all && !ids.length) return new Response('No photos selected', { status: 400 });

  const rows = await loadRows(all ? null : ids);
  const used = new Set<string>();

  async function* files() {
    for (const r of rows) {
      const ext = r.original_path.split('.').pop() || 'jpg';
      let name = `${stamp(r.created_at)}_${safe(r.posts?.guest_name ?? 'guest')}_${r.position + 1}`;
      while (used.has(name)) name += '-b';
      used.add(name);
      const res = await fetch(publicUrl(r.original_path));
      if (!res.ok || !res.body) continue;
      yield { name: `Faris-Fauzah-Wedding/${name}.${ext}`, input: res, lastModified: new Date(r.created_at) };
    }
  }

  const zip = downloadZip(files());
  return new Response(zip.body, {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="Faris-Fauzah-Wedding-Photos.zip"`,
      'Cache-Control': 'no-store',
    },
  });
}
