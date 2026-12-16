# Deployment Guide (Phase 10)

This guide covers deploying **Uttkarsh Portfolio** safely across:
- **Database / Auth / Storage:** Supabase (already configured in Phases 8–9)
- **Backend API (`server/`):** Render Web Service (using [`render.yaml`](../render.yaml))
- **Frontend (`client/`):** Vercel ([`client/vercel.json`](../client/vercel.json)) or Netlify ([`client/netlify.toml`](../client/netlify.toml))

---

## 1. Platform Free-Tier Behavior to Know (Verified Dec 2026)

- **Render (Free Web Service):** Spins down after **15 minutes** of inbound inactivity. The first request after sleep triggers a ~1-minute cold start. Free workspace tier allows **750 instance hours/month**.
- **Supabase (Free Tier):** Automatically **pauses** projects after **7 days** of inactivity (data is preserved and can be restored from the Supabase dashboard). Limited to 500 MB database storage and 1 GB file storage.
- **Vercel (Hobby) / Netlify (Free):** No idle sleep timeout for static sites, subject to monthly bandwidth/credit caps (Vercel: 100 GB Fast Data Transfer; Netlify: 300 monthly credits).

*(Verify current limits on [Render Docs](https://render.com/docs/free), [Supabase Docs](https://supabase.com/docs), [Vercel Pricing](https://vercel.com/docs/limits), and [Netlify Pricing](https://docs.netlify.com/) before upgrading.)*

---

## 2. Pre-Deploy Security & Build Checklist

Run these locally on Windows PowerShell before pushing:

```powershell
# 1. Confirm .env files stay ignored and untracked
git check-ignore -v server/.env client/.env
git ls-files | Select-String "\.env"

# 2. Run automated tests
Set-Location server; npm test
Set-Location ..\client; npm test

# 3. Verify clean production client bundle
npm run build
```

---

## 3. Deploy the Backend API (`server/`) to Render

1. Push your committed branch to GitHub (`Uttkarsh011/Uttkarsh-Portfolio`).
2. In **Render Dashboard**, click **New + -> Blueprint** (to use [`render.yaml`](../render.yaml)) or **New Web Service**:
   - **Root Directory:** `server`
   - **Runtime:** Node (`server/.nvmrc` specifies Node `22`)
   - **Build Command:** `npm ci --omit=dev`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Add **Environment Variables** in Render (never commit real values):
   - `NODE_ENV` = `production`
   - `PORT` = `5000`
   - `CLIENT_ORIGIN` = your frontend URL (or comma-separated list during cutover, e.g. `https://your-site.vercel.app`) — **never `*`**
   - `SUPABASE_URL` = your Supabase project URL
   - `SUPABASE_PUBLISHABLE_KEY` = your `sb_publishable_...` key (**never** a secret or `service_role` key)
   - `GITHUB_USERNAME` = `Uttkarsh011`
4. Wait for deploy to finish and verify `https://<your-render-service>.onrender.com/api/health` returns `{"success":true,"message":"Server is running"}`.

---

## 4. Deploy the Frontend (`client/`) to Vercel or Netlify

### Option A: Vercel (Recommended for [`client/vercel.json`](../client/vercel.json))
1. In **Vercel Dashboard**, import `Uttkarsh011/Uttkarsh-Portfolio`.
2. Set **Root Directory** to `client`.
3. Confirm Build Command (`npm run build`) and Output Directory (`dist`).
4. Add **Environment Variables**:
   - `VITE_API_BASE_URL` = `https://<your-render-service>.onrender.com`
   - `VITE_SUPABASE_URL` = your Supabase project URL
   - `VITE_SUPABASE_PUBLISHABLE_KEY` = your `sb_publishable_...` key
5. Deploy, then copy your production `https://...vercel.app` URL and set it as `CLIENT_ORIGIN` in **Render** and in **Supabase -> Authentication -> URL Configuration**.

### Option B: Netlify (using [`client/netlify.toml`](../client/netlify.toml))
1. In **Netlify Dashboard**, import `Uttkarsh011/Uttkarsh-Portfolio`.
2. Set **Base directory** to `client`, **Build command** to `npm run build`, **Publish directory** to `dist`.
3. Add the same `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_PUBLISHABLE_KEY` environment variables, then deploy.

---

## 5. Post-Deploy Updates & Smoke Checks

1. **CORS & Auth Redirects:**
   - Ensure `CLIENT_ORIGIN` on Render includes the exact deployed HTTPS origin (`https://...` with no trailing slash).
   - In **Supabase -> Authentication -> URL Configuration**, set **Site URL** to your deployed frontend URL.
   - Confirm public sign-ups remain **disabled** in Supabase Auth.
2. **Custom Domain / Sitemap:**
   - Replace the placeholder URL inside [`client/public/sitemap.xml`](../client/public/sitemap.xml) with your live domain before finalizing SEO.
3. **Production Verification:**
   - Open the deployed site, navigate through all 7 sections, check `/projects/agentic-rag`, `/progress`, `/resume` PDF download, `/projects/does-not-exist`, and `/admin/login`.
   - Open browser DevTools (`F12 -> Console` & `Network`) and verify 0 red console errors and proper CSP/security headers on document requests.
