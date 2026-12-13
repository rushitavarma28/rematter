# ReMatter — Give materials another purpose

A multi-project **material intelligence & recovery platform**: identify waste from a photo,
manage inventories across many projects, analyse material composition, compare recovery
scenarios with transparent calculations, and export real reports.

## Live site & deployment

**Live:** https://rushitavarma28.github.io/rematter/ (GitHub Pages, served from the
`gh-pages` branch at repo path `/`).

Redeploy after changes:

```bash
./scripts/deploy-pages.sh   # npm run build, then force-pushes dist/ to gh-pages
```

The Vite build uses a relative base (`base: './'`), so the same bundle works at a
domain root or under the `/rematter/` sub-path. A GitHub Actions workflow
(`actions/deploy-pages`) can replace the script once the pushing token has the
`workflow` OAuth scope (`gh auth refresh -h github.com -s workflow`).

## Run it

```bash
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # production build to dist/
npm run preview  # preview the production build
```

Click “Get started” on the landing page and enter **just your name** — no email or password. Your workspace starts **empty**
with an onboarding state — or load the clearly-labelled **demo workspace** from the
Overview / Settings to explore with sample projects.

## What's implemented (all buttons work)

| Area | Implementation |
|---|---|
| Landing | Hero, how-it-works, material intelligence, two-ways, categories, circular economy, CTA — smooth scroll + Framer Motion |
| Entry | **Name-only** — no email, no password, no sign-in. Enter a name and your workspace opens; the same name on this device resumes the same local workspace (`localStorage` in this build). “Leave workspace” returns to the landing page |
| Overview | Stats computed live from stored projects/items — never fabricated. Empty state for new accounts |
| Projects | Create from 7 templates (incl. user-saved templates) or custom; edit, delete, visibility, collaborators with roles; per-project workspace with 6 tabs |
| Inventory | Add/edit/delete items, photos, quantity+unit (g/kg/L/pcs — non-weight units are never converted by assumption), source, date, condition, contamination slider, search + filter |
| Quick Scan | Drag-and-drop upload, preview, hints (name/weight/category), analysis, composition with confidence, pathways, CO₂/value estimates, manual correction, save to a project. Includes **14 provided example photos** (real waste photos via Pexels, `src/data/examples.ts`) — on the landing page, the dashboard empty state, and the Quick Scan page — click one and it loads + scans immediately (name/hint pre-filled from its title, fully editable) |
| Material Library | 14 detailed records: properties, sources, recyclability, recovery, processing, limitations, references, INR/kg & CO₂ reference rates. Search + category filters + detail view |
| Recovery Intelligence | Single-material and per-project scenario comparison (reuse / mechanical / specialist / disposal) with the full formula shown |
| Project intelligence | Composition pie, category bars, time trends, project comparison — all from real stored data (Recharts) |
| Reports | Per-project PDF (print-ready generated page) and CSV exports; all-projects CSV; compare projects |
| Settings | Profile, country/currency defaults, JSON export/import backup, demo-data loader, clear-data danger zone |
| Global | Search (projects/materials/items), notifications from real activity log, collapsible sidebar + mobile bottom nav |

## Honesty rules built into the product

- A photograph **cannot** establish exact chemistry, weight or recoverable quantity.
  Quick Scan results are labelled *visual estimate / reference-based*, with confidence,
  the signals used, and which numbers are user-entered.
- Estimates (recovery yield, INR value, CO₂) come from published reference rates in the
  Material Library, adjusted transparently for recorded contamination/condition/separation.
- No route is claimed to exist locally; e-waste/battery fractions direct to authorised
  recyclers (E-Waste Rules 2022, Battery Waste Rules 2022, India).
- Demo data is flagged “Demo” everywhere and can be deleted/cleared.

## Scan pipeline & AI integration

`src/lib/classify.ts` is the model-abstraction point. The shipped implementation is a
**transparent fallback classifier** (filename/name keywords + user hint + basic colour
sampling in the browser, confidence capped at 74%). To plug in a real vision model
(e.g. a hosted classifier or a self-hosted ONNX/OpenCV model), implement the same
`classify()` contract behind `analyseWithModel()` and keep the labelling rules above —
callers in `QuickScan.tsx` only depend on the returned profile shape.
Image files are stored as data URLs in this local build; in production store them in
object storage (S3/MinIO) with only the key on the database row.

## Production backend (documented contract, not faked)

The UI is written against a typed data layer (`src/lib/store.tsx`) so swapping storage
is mechanical:

- **API**: Python FastAPI (REST) — `/auth`, `/projects`, `/projects/{id}/items`,
  `/scans`, `/materials`, `/reports`, `/collaborators`.
- **DB**: PostgreSQL with tables for users, projects, collaborators (role enum),
  waste items, images (object-storage key), material records, scan results,
  recovery pathways, reports, activity.
- **Jobs**: NumPy/Pandas aggregation for material analysis; OpenCV/Pillow for image
  normalisation; report generation (PDF) server-side.
- **Auth**: JWT/session cookies + role-based access on shared projects; private
  projects are never publicly readable by default.
- **Config (env)**: `DATABASE_URL`, `JWT_SECRET`, `OBJECT_STORAGE_*`, `AI_MODEL_ENDPOINT`
  (unset ⇒ fallback classifier + clear UI notice), `COUNTRY_DEFAULT=IN`, `CURRENCY=INR`.

In this build those services are intentionally *not* simulated as successful — the UI
states plainly where local storage is used instead.

## Architecture

```
src/
  types.ts            domain types (Project, WasteItem, ScanResult, MaterialRecord…)
  data/materials.ts   material library (14 records) + project templates
  lib/store.tsx       auth + workspace persistence (localStorage), CRUD, activity, demo seed
  lib/classify.ts     scan pipeline (fallback classifier, model abstraction point)
  lib/utils.ts        unit handling, recovery/value maths, CSV, formatting
  components/         UI primitives, project modals, report exporters
  pages/              Landing, Auth, Dashboard, Projects, ProjectWorkspace,
                      QuickScan, Materials, Recovery, Reports, Settings
  App.tsx             shell: sidebar/topbar/search/notifications/mobile nav
```

**Stack**: React 18 + TypeScript + Vite, Tailwind CSS (earth palette: forest `#254C3A`,
sage `#879B83`, olive `#A6A17A`, ivory `#F5F3EB`, sand `#DED4C1`, brown `#795B43`,
charcoal `#303832`), Fraunces + Manrope, Recharts, Framer Motion, Lucide icons.

## India relevance

INR reference values, Indian waste categories, SWM Rules 2016 streams, EPR take-back
notes and authorised-recycler guidance for e-waste/batteries — with country/currency
configurable in Settings so the same build serves other jurisdictions.
