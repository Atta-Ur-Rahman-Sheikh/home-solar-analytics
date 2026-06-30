# Home Solar Analytics

A personal, easy-to-understand solar dashboard for your home, connected to **SolisCloud**. It shows live production, daily/monthly trends, estimated savings and CO2 avoided, and a dedicated **before/after** comparison so you can see whether fixing your panel orientation (direction + tilt) actually improved production.

The app works out of the box with realistic **demo data** — no credentials required to try it out — and switches to your real SolisCloud numbers as soon as you add your API keys.

## Pages

- **Dashboard (`/`)** — current power, today's energy/savings/CO2, a simple energy-flow picture (sun → home → grid/battery), today's production chart, and a 30-day trend, plus plain-English insights.
- **My System (`/system`)** — your home and equipment details, and a side-by-side visual of your old vs. corrected panel orientation (compass direction + tilt angle).
- **Before / After (`/compare`)** — average daily energy and a day-by-day chart comparing the period before the fix to the period after, with a plain-language verdict on the improvement.

## 1. Personalize it for your home

Open [`src/config/solar-profile.ts`](src/config/solar-profile.ts) and fill in your details — this single file drives every page:

- `home` — name, address, time zone
- `system` — system size, panel count/wattage/brand, inverter model, install date
- `orientation.before` / `orientation.after` — azimuth (compass direction, ° from North) and tilt (° from flat) for your old and corrected setup
- `orientation.activatedOn` — leave as `null` until you switch on the corrected orientation; the **Before/After** page shows a simulated preview until then. Once it's live, set it to the activation date (`"YYYY-MM-DD"`) and the page will start comparing your real data.
- `tariff` — your electricity rate, used to estimate savings
- `environment.co2FactorKgPerKwh` — your local grid's CO2 intensity, used to estimate emissions avoided

No secrets go in this file — it's safe to commit.

## 2. Connect SolisCloud

1. In SolisCloud, go to **Service → API Management** and request API access to get a **Key ID** and **Key Secret**.
2. Find your **Station ID** (the numeric `id` in your plant's URL on SolisCloud).
3. Copy `.env.example` to `.env.local` and fill in the values:

   ```bash
   cp .env.example .env.local
   ```

   ```env
   SOLIS_API_BASE_URL=https://www.soliscloud.com:13333
   SOLIS_KEY_ID=your-key-id
   SOLIS_KEY_SECRET=your-key-secret
   SOLIS_STATION_ID=your-station-id
   ```

4. Restart the dev server (or redeploy). The "Demo data" badge will disappear once a real connection succeeds.

`SOLIS_KEY_SECRET` is only ever read on the server (it signs requests with HMAC-SHA1) and is never sent to the browser.

## 3. Run it locally

Requires Node.js 20+.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Useful scripts:

```bash
npm run build   # production build (also type-checks)
npm run start   # run the production build
npm run lint    # lint the codebase
```

## 4. Deploy it

The easiest option is **Vercel** (this is a standard Next.js app, so it deploys with zero config):

1. Push this repo to GitHub.
2. Import it in [Vercel](https://vercel.com/new).
3. Add `SOLIS_API_BASE_URL`, `SOLIS_KEY_ID`, `SOLIS_KEY_SECRET`, and `SOLIS_STATION_ID` as environment variables in the Vercel project settings.
4. Deploy.

Any other Node.js host that supports Next.js (Netlify, Render, a VPS with `npm run build && npm run start`, etc.) works the same way — just set the same four environment variables.

## How it's built

- **Next.js (App Router) + TypeScript + Tailwind CSS** — no extra UI/chart libraries; charts and icons are small hand-built components so the app stays light and easy to host.
- `src/lib/solis/` — SolisCloud client: HMAC-SHA1 request signing, typed API calls (`stationDetail`, `stationDay`, `stationMonth`, `inverterList`, …).
- `src/lib/analytics/` — turns raw SolisCloud numbers into dashboard data, demo data, savings/CO2 estimates, and before/after comparisons.
- `src/config/solar-profile.ts` — your home's personalization, described above.
- `src/app/api/solis/live` — a small JSON endpoint exposing a safe snapshot (no secrets), handy if you ever want to build a widget elsewhere.

If SolisCloud is unreachable or not yet configured, every page falls back to clearly-labeled demo data instead of breaking.
