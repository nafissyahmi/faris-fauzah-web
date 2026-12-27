# Faris & Fauzah: Wedding Photo Wall

Guests scan a QR code, take or pick photos, add their name and a wish, and the photos appear on a live wall. Nobody needs an app or an account. The couple can delete photos and download every photo as a ZIP (2048 px good quality copies) from a PIN-locked vault.

**Stack:** Next.js 16 (App Router) + React 19 + TypeScript, Tailwind CSS 3, Supabase (Postgres, Storage, Realtime), hosted on Vercel.

| Page | What it is |
| --- | --- |
| `/` | Live photo wall. Shows the "Be the first" screen until the first photo arrives. |
| `/details` | Venue, map and today's timeline. The status pills (Done, LIVE, Next) follow the guest's phone clock in Malaysia time. |
| `/qr` | The QR code for the tables, with a print button. |
| `/admin` | Couple Vault: PIN login, then filter, select, delete and ZIP download. |

All wedding details (names, date, venue, timeline, WhatsApp link) live in **`src/config/wedding.ts`**.

**Selling this to clients?** What you need to know, plus the step by step setup for each client, is in [`docs/NEW_EVENT_SETUP.md`](docs/NEW_EVENT_SETUP.md).

---

## 1. Create the Supabase project (about 5 minutes)

1. Go to <https://supabase.com>, sign up, and click **New project**. Pick the **Singapore** region (closest to Melaka) and save the database password somewhere safe.
2. When the project is ready, open **SQL Editor → New query**. Paste the whole of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**. It creates the tables, security rules, live updates and the `wedding-photos` storage bucket. It is safe to run again.
3. Open **Project Settings → API** (or **API Keys**) and keep that tab open for the next step. You need:
   - **Project URL**
   - **anon / publishable** key
   - **service_role / secret** key. This one is private: never share it or put it in chat.

## 2. Run it on your computer

```bash
npm install
cp .env.example .env.local   # Windows PowerShell: copy .env.example .env.local
```

Open `.env.local` in your editor and fill it in yourself:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon / publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role / secret key |
| `ADMIN_PIN` | The couple's 8-digit PIN, e.g. `26122026` (must be exactly 8 digits) |
| `ADMIN_SESSION_SECRET` | Any long random text. Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `NEXT_PUBLIC_SITE_URL` | Your real web address (see step 4). Leave it blank locally and the QR uses the current address. |

```bash
npm run dev
```

Open <http://localhost:3000>. To try it from your phone on the same Wi-Fi, open `http://<your-computer-ip>:3000`. The camera button only opens the camera directly on HTTPS, so test that part on the deployed site.

`.env.local` is in `.gitignore`. Never commit it.

## 3. Deploy to Vercel

1. Push this repo to GitHub (it's already set up for `main`).
2. Go to <https://vercel.com> → **Add New → Project** → import the repo. Vercel detects Next.js automatically.
3. Before clicking Deploy, open **Environment Variables** and add the same six variables as in `.env.local`.
4. Click **Deploy**. You'll get an address like `faris-fauzah-web.vercel.app`.
5. Set `NEXT_PUBLIC_SITE_URL` to that address (or your own domain, below) and **redeploy** (Deployments → ⋯ → Redeploy). The QR code is built from this value.

**Custom domain (optional):** Vercel → Project → Settings → **Domains** → add the domain and follow the DNS instructions.

## 4. On the day

- Open `/qr` and print it (the Print button hides the menu bars), or show it on a screen. Put one on each table.
- Test once end to end: scan the QR with a phone, post a photo, check it appears on the wall, delete it in `/admin`.
- The couple opens `/admin` and enters the PIN. After 5 wrong tries the PIN is locked for 15 minutes for that network. The login stays valid for 12 hours.
- After the wedding: in `/admin`, tap any photo, then **Select All** → **Download all photos (ZIP)**. The ZIP contains a 2048 px copy of each whole photo (uncropped, 85% quality, up to about 1.5 MB each, sharp enough to print up to about A5). Photos the phone could not read, or that were already smaller, are kept as uploaded.

---

## ⚠️ Things to check before the wedding

1. **Supabase plan.** The free plan includes **1 GB storage and 5 GB bandwidth per month**. A detailed photo from a new 48MP iPhone uses about 2.7 MB in total (ZIP copy, wall copy and thumbnail), so 1 GB holds roughly 370 photos in the worst case, and everyone loading the wall uses bandwidth. The gallery therefore stops accepting photos at **`limits.galleryMaxPhotos` (350)** in `src/config/wedding.ts`. After that, guests see a "The gallery is full" message and can still view the wall. If you upgrade to Pro, raise it (for example to 20000) and redeploy. The wall shows small resized copies, which helps, but **upgrading to Supabase Pro ($25/month) for the wedding month is strongly recommended**. You can downgrade afterwards. Free projects also pause after a week with no activity.
2. **Placeholder content (TODO in `src/config/wedding.ts`):**
   - **`NEXT_PUBLIC_SITE_URL`** in `.env.example` (`faris-fauzah.weddingwall.my`) is a placeholder domain.
3. **Big ZIP downloads.** The ZIP streams from Vercel, and a function can run for at most 5 minutes (the free Hobby plan allows the same). For a very large wedding (several GB), download in batches: select part of the photos and download, then the rest. Or download them straight from Supabase **Storage → wedding-photos**.
4. **iPhone HEIC photos.** Most iPhones convert to JPEG when uploading through a browser. If a browser can't read a HEIC photo, the original is still saved and included in the ZIP, but it may not show on the wall in some Android/Chrome browsers.

## Useful commands

```bash
npm run dev        # local development
npm run typecheck  # TypeScript check
npm run build      # production build (what Vercel runs)
```

## How it works (short)

- **Uploads:** the phone resizes each photo into a wall copy (1600 px) and a thumbnail (640 px), plus a 2048 px uncropped copy for the ZIP, then uploads them straight to Supabase Storage using one-time signed URLs. This avoids Vercel's 4.5 MB request limit. The post is then saved in one database transaction.
- **Live updates:** Supabase Realtime pushes new posts to every open wall, with a 30-second refresh as a backup.
- **Security:** guests can only read posts. Writes go through the server with the private service key. The admin PIN and session secret exist only on the server, and the PIN is compared in constant time. Admin cookies are httpOnly and signed.
