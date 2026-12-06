# Ascension Pal — static demo v1

A deliberately small, dependency-free preview of Ascension Pal. It runs entirely in the browser with labelled sample data. There is **no account system, no server, no photo upload, no live AI, no product search, no CRM, no payment flow and no cloud spend** in this build.

The demo label is always visible at the top: **DEMO · sample data · not connected**.

## What this is

- `index.html` — app shell, setup form, five-tab navigation.
- `styles.css` — black / charcoal / silver visual system, mobile-first at 320px, visible focus, reduced-motion support.
- `app.js` — local state, setup resume, synthetic Face Check fixture, plan lifecycle, check-ins, guide, settings, export/delete.
- `tests/demo_check.py` — reproducible Playwright check against the real installed Chrome.
- `tests/screenshots/` — generated evidence (22 screens, 390px and 320px).

No dependencies are bundled or fetched. The app makes no network calls and contains no external URLs, images, fonts or scripts.

## Run it

```bash
cd C:/Users/johna/projects/ascension-pal
py -3.11 -m http.server 8000
# open http://localhost:8000/
```

Opening `index.html` directly also works in most browsers, but `localStorage` can be restricted on `file://`; the local server is the reliable path. GitHub Pages can serve this folder as-is from the repository root — there is no build step and no `docs/` directory. Publishing is left to the parent owner.

On first run you can:

1. Complete the four setup steps (or use **Load a labelled sample profile instead**), then
2. Open **Face Check** and load the synthetic sample, then
3. Review/confirm the generated three-action plan, then
4. Save a check-in on Progress and try export/delete in Settings.

## Verified acceptance — 2026-12-06

Run result: **10/10 scenarios passed** (`tests/demo_check.py`, installed Google Chrome via Playwright, headless, fresh browser context per scenario).

| Acceptance item | Status | Evidence |
|---|---|---|
| Setup saves and resumes at the saved step | **PASS** | Reloaded at step 4 with budget, city, priorities and timezone preserved |
| Plan persists after refresh | **PASS** | Draft → confirm → reload → three confirmed actions still present |
| Sample photo can be skipped and deleted | **PASS** | Skip stores nothing; delete clears image/results; no `input[type=file]` exists |
| Under-18 mode blocks Face Check | **PASS** | Blocked state; no consent controls; plan stays to sleep/posture/fitness |
| Unknown age also blocks Face Check | **PASS** | “Age not confirmed” blocked state; no consent controls |
| Simulated AI failure + retry state | **PASS** | Error state survives tab switches; retry returns sample results; other tabs keep working |
| 320px layout and tab bar | **PASS** | No horizontal overflow on every view; five tabs on one line; content clears the fixed bar at max scroll |
| Visible keyboard focus | **PASS** | Keyboard Tab produces a 2px solid outline |
| Progress from saved dates only | **PASS** | Chart is 0 until a real completion; check-in save/delete/reload; export/delete dialogs verified |
| Labelled sample profile | **PASS** | Seeded setup, five sample focus areas, three-action confirmed plan and one tagged sample check-in; no invented completions |
| Real `findProducts` linked results | **INCOMPLETE (intentional)** | Product screen states “not connected”; zero retailer links, prices or fabricated results |
| Real `analyzeFace` / live model | **INCOMPLETE (intentional)** | Synthetic illustration + fixed fixture; clear “No model connected” label |
| Accounts, email sign-in, RLS, account isolation | **INCOMPLETE (not built)** | No account/server; the demo explicitly makes no isolation claim |
| Live AI Guide with retrieval and citations | **INCOMPLETE (intentional)** | Offline built-in answers; says no model and no external sources |
| Photo upload / private storage bucket | **INCOMPLETE (intentional)** | No upload control, no real photos; synthetic SVG only |
| Cloud / GHL enablement | **INCOMPLETE** | No cloud until cost is confirmed by the owner |
| Payments, CRM, email/SMS automations | **NOT PRESENT** | No integrations, credentials or forms |

Real product results and real account isolation are **not** proven by this build, because neither exists here. Do not describe this demo as live AI, connected retail search, or multi-user secure.

## What the demo proves

- The four-step setup is short, skippable, resumable and saves each step locally.
- Age gating is enforced before any Face Check controls are shown.
- Face Check consent is asked on every new analysis; the only image is a synthetic illustration, and delete removes it.
- The fixed sample analysis demonstrates the intended shape: five ranked, fixable appearance areas with hedged wording and professional pointers — no attractiveness score, rank or diagnosis.
- A plan is drafted, confirmed, edited, paused, archived, restored and completed without losing state on refresh.
- Progress counts saved dates only; no fake chart history. Check-ins, exports and deletion work.
- The Guide is honest about being offline, built-in content rather than a chatbot.
- Products and Settings do not invent live results, links, prices or account security.

## Explicit limitations / live backlog

1. **Cloud cost gate** — do not enable Cloud or GHL Vibe until the owner confirms the cost.
2. **Accounts** — email sign-in, `profiles`, server-side sessions; no auth exists in the demo.
3. **Row-level security** — per-user policies for `face_checks`, `focus_areas`, `plan_actions`, `check_ins`, `products`, `chat_messages`; test with two real users before claiming isolation.
4. **Private photo storage** — owner-only bucket, signed access, immediate retention choice and delete; no public URLs.
5. **Server `analyzeFace`** — real model, consent/retention handling, structured JSON, retry/credit failure states, no scores or diagnoses.
6. **Server `findProducts`** — real NZ web search, up to three products per action, retailer/name/link/price/retrieval date, “price unverified” fallback, cheapest + no-cost alternative, no affiliates, medical redirect.
7. **Live Guide** — retrieval-grounded answers, citations only for retrieved sources, forum opinions labelled anecdote, rate limits and conversation deletion; no model name unless connected.
8. **Photo-in-public risk** — the public demo must keep the synthetic fixture and no file input; a real-photo flow needs its own consent and storage design.
9. **Owner/admin access** — document what a workspace owner/admin can see once there is a backend. The demo has no backend, so there is nothing to disclose beyond local browser access.
10. **Tests** — add two-user isolation, real model integration, real product retrieval and mobile device checks before any “live” claim.

## Sample data and privacy

- **Sample profile** is explicit: the setup screen offers “Load a labelled sample profile instead.” It fills a fictional adult profile, sample Face Check, three-action plan and one check-in tagged **Sample**.
- **Progress starts at zero** even in sample mode: `completions` is empty, so the chart is honest about having no saved dates.
- All state is stored in `localStorage` under `ascensionPal.demo.v1`. There is no server, account, email, analytics, cookie, payment or photo upload.
- Anyone using this browser profile can read the data. Clearing site data or **Settings → Delete all demo data** removes it. Export downloads a JSON file locally.
- No real personal, health, payment or credential data should be entered. This is a demo, not a medical or retail service.
- General education only. Skin symptoms, medication, hormones, surgery or distress about appearance need a qualified professional. No drug doses, hormones, extreme diets or unsafe facial techniques.

## Design brief and implementation notes

- **Purpose:** let the owner try the safe v1 flow before spending on Cloud.
- **Primary flow:** finish setup → try the synthetic Face Check → confirm a three-action plan → save a check-in.
- **Surface:** operate/decide — one dominant next action per state; empty, draft, confirmed, blocked and failure states are distinct.
- **Palette:** near-black `#0a0b0c`, charcoal `#17181a`, silver `#c9ccd1`, text `#e8eaee`. Measured contrast: muted text ≥ 7.89:1, white primary on ink 19.7:1, danger and warning pairs ≥ 10:1.
- **Type:** one closed four-step scale (30 / 22 / 16 / 12px) verified by reading computed styles in the browser; no additional sizes.
- **Targets:** 44–48px minimum for interactive controls; five-tab bottom bar fits 320px without horizontal scrolling.
- **Accessibility:** semantic landmarks, labelled inputs, visible `:focus-visible`, `aria-current`, `aria-pressed`, `role="alert"` on the failure state, text equivalents for the chart, `prefers-reduced-motion` disables transitions/animations. No motion is required to use the app.
- **Honesty:** the demo strip is sticky and always visible; synthetic image is labelled; sample check-in is tagged; product and AI limitations are stated in the UI, not hidden.

## Test

```bash
cd C:/Users/johna/projects/ascension-pal
py -3.11 tests/demo_check.py
```

The script starts its own localhost server on a random port, launches installed Google Chrome through Playwright (`channel="chrome"`), uses a fresh context per scenario, asserts no console/page errors, and writes screenshots to `tests/screenshots/`. Playwright and Chrome are already present on this machine; nothing is installed, no admin rights or payment are required.

Scenarios cover: setup resume, plan persistence, photo skip/delete, under-18 and unknown age gates, simulated model failure/retry, 320px/tab/focus/type-scale checks, progress check-ins/export/delete, labelled sample profile, guide honesty, product non-fabrication, settings export/delete, and a static scan for network tokens, external URLs and file inputs.

Latest local run: `10/10 scenarios passed`. Screenshots are generated evidence, not hand-made mockups.

## Files

```
index.html
styles.css
app.js
README.md
tests/demo_check.py
tests/last-run.log
tests/screenshots/*.png
tests/screenshots/exported-notes.json
tests/screenshots/exported-all.json
```

No credentials, API keys, analytics IDs, affiliate links or live retailer URLs are present.
