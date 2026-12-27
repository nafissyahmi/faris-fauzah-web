# Selling the wedding gallery: what to know, and the setup checklist

Part A is what you need to know before selling. Part B is the step-by-step setup you repeat for every client.

---

# Part A. What you need to know first

## 1. The free plans are not for paid events

| Service | Free plan problem | What to use |
| --- | --- | --- |
| **Vercel** | The free Hobby plan is for personal, non-commercial use only. Selling breaks its rules, and the site can be suspended. | **Vercel Pro**, about USD 20/month (one plan covers all your clients) |
| **Supabase** | Only 1 GB of storage and 5 GB of downloads a month, and it pauses after a week with no activity. A busy wedding can go over. | **Supabase Pro**, USD 25/month, plus about USD 10/month for each extra client project |

## 2. Guest photos are personal data (PDPA 2010, Malaysia)

Once you are paid, you are handling guests' photos, names and wishes as a business. That means:

- **Tell guests** what happens to their photos: who can see them, how long they are kept, and how to ask for removal. A short message on the QR card or from the couple is enough to start. Have a lawyer check your wording once and reuse it.
- **Delete on time.** Agree a date with the couple (for example 60 days after the wedding) and actually delete the gallery then.
- **Remove on request.** If a guest asks, delete their photo in `/admin`.
- **Report leaks.** Since the 2024 changes to the law, a data leak must be reported, so keep the secret keys and PINs private.

**Good to know:** when a guest's photo is already small, the app keeps the original file for the ZIP, and that file can still contain where the photo was taken (phone location). The wall copies never include it. If you want every ZIP copy to drop location details too, it is a one-line change in `src/lib/image-prep.ts`.

## 3. One copy per client

Each client gets their **own copy** of the app, their **own Supabase project** and their **own Vercel project**. One event can never affect another, and deleting a client's data afterwards is one click. Building one shared platform for all clients is worth it only once you have steady demand (about 10 or more events).

## 4. Agree everything in writing

What's included, the photo limit, how long the gallery stays online, the ZIP handover, what happens if the service is down, and whether you may show their gallery to future clients. See Step 7 in Part B.

## 5. Know your cost per event before you set a price

Vercel Pro and Supabase Pro (above), an optional domain (about RM 50 to 100 a year), printing QR cards, and your time: setup, being reachable on the day, the ZIP handover and the deletion afterwards. Check what local wedding vendors charge for digital guestbook or live gallery packages, then make sure your price covers all of this.

## 6. Smaller things

- **Never test on a gallery that has guest photos.** Anything posted shows to everyone at once.
- **Usage alerts** in Supabase and Vercel tell you about storage or data problems before guests notice.
- **Logos and maps:** keep the "© OpenStreetMap" credit on the map picture. The Waze and Google Maps logos are fine as buttons, but don't use them in your own branding or ads.
- **Register the business (SSM)** before you invoice, and keep records of every payment.
- **A new 8-digit PIN for every client.** Never reuse one.

---

# Part B. Setup checklist for each client

Time needed: about **1 to 2 hours**, plus printing the QR cards.

---

## Step 0. Once only (before your first client)

- [ ] **Vercel Pro** (about USD 20/month). The free Hobby plan is for personal, non-commercial use only. Paid events need Pro.
- [ ] **Supabase Pro** (USD 25/month for the first project, about USD 10/month for each extra project). The free plan has only 1 GB of storage and pauses after a week with no activity.
- [ ] On GitHub, open this repo → **Settings** → tick **Template repository**. Then every client can start from a clean copy.
- [ ] Turn on **usage alerts** in Supabase (Organization → Billing) and Vercel (Settings → Billing), so you hear about problems before guests do.
- [ ] Have a lawyer check your guest privacy message once (see Part A, point 2). Then reuse it for every client.
- [ ] Prepare a short written agreement you reuse for every client (see Step 7).

---

## Step 1. Collect from the client

Send the couple this list and get the answers in writing (WhatsApp is fine):

| Ask for | Example |
| --- | --- |
| Couple names, as they should appear | Faris & Fauzah |
| Two letters for the logo badge | F&F |
| Wedding date and start/end time | Sat 26 Dec 2026, 11:00 AM to 4:00 PM |
| Venue name and area | Rumah Melaka, Bukit Katil, Melaka |
| Google Maps link to the exact venue | https://maps.app.goo.gl/... |
| Programme (tentative), with times | 11.00 Ketibaan tetamu, 12.00 Ketibaan pengantin... |
| An 8-digit PIN for their admin page | Pick it with them; never reuse one |
| How long the gallery stays online after the wedding | 60 days |
| Expected number of guests | 500 (decides the photo limit and plan) |
| Permission to show their gallery to future clients | Yes / No |

---

## Step 2. Make the client's copy (10 minutes)

- [ ] On GitHub, open the template repo → **Use this template** → **Create a new repository**.
  Name it like `client-faris-fauzah`. Keep it **private**.
- [ ] Download it to your computer (GitHub Desktop or `git clone`), then run `npm install`.

---

## Step 3. Supabase (10 minutes)

- [ ] Supabase → **New project** inside your paid organization. Region: **Singapore**. Save the database password somewhere safe.
- [ ] **SQL Editor → New query** → paste the whole of `supabase/schema.sql` → **Run**.
  This creates the tables, the security rules, live updates and the photo storage.
- [ ] **Project Settings → API**: keep this tab open. You need the **Project URL**, the **anon / publishable** key and the **service_role / secret** key.
  The secret key is private: never send it to anyone or paste it in a chat.

---

## Step 4. Fill in the client's details (20 minutes)

Everything about the event lives in **one file: `src/config/wedding.ts`**. Change:

- [ ] `couple`, `monogram`
- [ ] `date`, `dateLong`, `dateShort`, `timeRange` (English and Malay)
- [ ] `venue`, `venueArea`, `mapsUrl`, `wazeUrl` (open the Maps link, copy the pin's numbers into the Waze link)
- [ ] `timeline` (each item: start, end, English and Malay title)
- [ ] `limits.galleryMaxPhotos`: about **20000** on Supabase Pro. Use 350 only for a free plan.
- [ ] Keep `whatsappUrl` as **your** business number (it's the "Want this for your wedding?" button).

Also:
- [ ] Replace the venue map picture `public/images/venue-map-osm.png` with one for the new venue (keep the "© OpenStreetMap" credit on it).
- [ ] Search the project for the old couple's names and replace any you find:
  `grep -rn "Faris\|Fauzah" src` (the README title too).

---

## Step 5. Vercel (15 minutes)

- [ ] Vercel → **Add New → Project** → import the client's repo.
- [ ] Before clicking Deploy, open **Environment Variables** and add all six:

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon / publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role / secret key |
| `ADMIN_PIN` | The client's 8-digit PIN |
| `ADMIN_SESSION_SECRET` | A new long random text: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `NEXT_PUBLIC_SITE_URL` | Leave for now; set after the first deploy |

- [ ] **Deploy**. Copy the address it gives (like `client-faris-fauzah.vercel.app`), or add the client's own domain in **Settings → Domains**.
- [ ] Set `NEXT_PUBLIC_SITE_URL` to that address → **Deployments → ⋯ → Redeploy**. The QR code is made from this value, so this step matters.
- [ ] The server region is already set to Singapore by `vercel.json`. Nothing to change.

---

## Step 6. Test before the wedding (15 minutes)

Do this **before** the wedding day, while the gallery is still empty:

- [ ] Scan the QR from `/qr` with your phone. It must open the client's site, not the old one.
- [ ] Share one test photo. Check it appears on the wall.
- [ ] Open `/admin`, enter the PIN, and **delete the test photo**. The wall should go back to "Be the first".
- [ ] Open `/details`: check the map, the Waze and Google Maps buttons, and the programme times.
- [ ] Switch EN / BM and read both once.
- [ ] Print the QR cards from `/qr` (one per table).

**Never test on a gallery that already has guest photos.** Anything posted appears to everyone straight away.

---

## Step 7. Agreement with the client (reuse every time)

Put these in writing:

- What's included: photo limit, how many days online, the ZIP of all photos.
- On the day: how to reach you, and how fast you'll reply.
- Venue Wi-Fi: the app copes with weak internet but can't fix the venue's connection.
- Guest photos: the couple can delete anything from `/admin`; you're not responsible for what guests post.
- Using their gallery as an example for future clients: only with their yes.
- If the service is down: what you refund, and that your responsibility is limited to the price paid.

---

## Step 8. On the day

- [ ] Morning: open the wall once and check it loads.
- [ ] Give the couple (or their helper) the `/admin` link and PIN.
- [ ] Keep Supabase **Reports** open now and then: storage and data used.
- [ ] If a guest asks for a photo to be removed: delete it in `/admin`.

---

## Step 9. After the wedding

- [ ] Within a week: in `/admin` → tap any photo → **Select All** → **Download all photos (ZIP)**. Send it to the couple (Google Drive or a USB drive).
- [ ] Get a written "received" from the couple.
- [ ] When the agreed number of days is up:
  - Supabase → the client's project → **Settings → General → Delete project**.
  - Vercel → the client's project → **Settings → Advanced → Delete Project**.
  - Keep the GitHub repo (it holds no photos or keys) in case they want a reprint of the QR.
- [ ] Note the dates in your records: wedding, ZIP sent, gallery deleted.
