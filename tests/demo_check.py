"""Reproducible browser verification for the Ascension Pal static demo.

Run from the project folder:
    py -3.11 tests/demo_check.py

Uses the installed Google Chrome via Playwright, serves the repo over localhost,
and writes screenshots to tests/screenshots. No package installation required.
"""

from __future__ import annotations

import functools
import http.server
import json
import os
import re
import sys
import threading
import traceback
from datetime import date as date_cls, timedelta
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT / "tests" / "screenshots"
BASE = ""
KEY = "ascensionPal.demo.v1"
HYGIENE_KEY = "ascensionPal.hygiene.v1"
FASHION_KEY = "ascensionPal.fashion.v1"
PUBERTY_KEY = "ascensionPal.puberty.v1"
PHARMACOLOGY_KEY = "ascensionPal.pharmacology.v1"
ENDOCRINOLOGY_KEY = "ascensionPal.endocrinology.v1"
CHARISMA_KEY = "ascensionPal.charisma.v1"
DEBLOAT_KEY = "ascensionPal.debloating.v1"
EVIDENCE_KEY = "ascensionPal.evidence.v1"
RESULTS = []


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, max-age=0")
        super().end_headers()

    def log_message(self, *args):  # keep the transcript readable
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, f"http://127.0.0.1:{httpd.server_address[1]}/"


def scenario(name):
    def wrap(fn):
        def run(browser):
            context = browser.new_context(viewport={"width": 390, "height": 844}, accept_downloads=True)
            page = context.new_page()
            page.route(
                "**/supabase-config.js",
                lambda route: route.fulfill(
                    status=200,
                    content_type="application/javascript",
                    body="window.ASCENSION_SUPABASE = { url: '', anonKey: '' };",
                ),
            )
            errors = []
            page.on("pageerror", lambda exc: errors.append(f"pageerror: {exc}"))
            page.on("console", lambda msg: errors.append(f"console: {msg.text}") if msg.type == "error" else None)
            try:
                fn(page, context, errors)
                if errors:
                    raise AssertionError("browser errors: " + " | ".join(errors[:4]))
                RESULTS.append((name, True, ""))
                print(f"PASS  {name}")
            except Exception as exc:  # keep running the other scenarios
                RESULTS.append((name, False, str(exc)))
                print(f"FAIL  {name}: {exc}")
                traceback.print_exc()
                try:
                    page.screenshot(path=str(SHOTS / f"FAIL-{slug(name)}.png"), full_page=True)
                except Exception:
                    pass
                try:
                    print("      url:", page.url)
                    print("      visible text:", page.locator("body").inner_text()[:500].replace("\n", " | "))
                except Exception:
                    pass
            finally:
                context.close()

        return run

    return wrap


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def wait_text(page, text, timeout=6000):
    page.wait_for_function(
        "t => document.body.innerText.toLowerCase().includes(t)",
        arg=text.lower(),
        timeout=timeout,
    )


def assert_text(page, text):
    wait_text(page, text)
    body = page.locator("body").inner_text().lower()
    assert text.lower() in body, f"expected text not visible: {text}"


def goto(page):
    page.goto(BASE, wait_until="domcontentloaded")
    page.wait_for_selector("#demo-strip")


def visible(page, selector):
    page.wait_for_selector(selector, state="visible", timeout=5000)


def setup(page, age="18+", priorities=("skin", "hair"), budget="60", city="Wellington", minutes="10"):
    visible(page, "#view-setup")
    if age:
        page.check(f'input[name="ageBand"][value="{age}"]')
        page.click("#setup-primary")
    else:
        page.click("#setup-skip")
    visible(page, "#setup-step-2")
    for p in priorities:
        page.check(f'#priority-grid input[value="{p}"]')
    page.click("#setup-primary")
    visible(page, "#setup-step-3")
    if budget:
        page.fill("#budget", budget)
    page.fill("#city", city)
    page.click("#setup-primary")
    visible(page, "#setup-step-4")
    page.fill("#minutes", minutes)
    page.click("#setup-primary")
    visible(page, "#view-today")


def shot(page, name):
    SHOTS.mkdir(parents=True, exist_ok=True)
    try:
        page.wait_for_selector("#toast[hidden]", timeout=4000)
    except Exception:
        # Never leave a transient toast in a design-review screenshot.
        page.evaluate("document.getElementById('toast').hidden = true")
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(100)
    page.screenshot(path=str(SHOTS / name))
    print(f"      shot: {name}")


def shot_scrolled(page, name, selector):
    """Capture the viewport with a named toolkit section in view."""
    SHOTS.mkdir(parents=True, exist_ok=True)
    try:
        page.wait_for_selector("#toast[hidden]", timeout=4000)
    except Exception:
        page.evaluate("document.getElementById('toast').hidden = true")
    page.locator(selector).scroll_into_view_if_needed()
    page.wait_for_timeout(120)
    page.screenshot(path=str(SHOTS / name))
    print(f"      shot: {name}")


def stored(page):
    return page.evaluate(f"() => {{ const raw = localStorage.getItem('{KEY}'); return raw ? JSON.parse(raw) : null; }}")


def hygiene_stored(page):
    return page.evaluate(
        f"() => {{ const raw = localStorage.getItem('{HYGIENE_KEY}'); return raw ? JSON.parse(raw) : null; }}"
    )


def open_hygiene(page):
    page.click('[data-action="open-hygiene"]')
    visible(page, "#hygiene-toolkit")


def fashion_stored(page):
    return page.evaluate(
        f"() => {{ const raw = localStorage.getItem('{FASHION_KEY}'); return raw ? JSON.parse(raw) : null; }}"
    )


def open_fashion(page):
    page.click('[data-action="open-fashion"]')
    visible(page, "#fashion-toolkit")


def add_fashion_item(page, name, category, colour="", note=""):
    page.fill("#fashion-item-name", name)
    page.select_option("#fashion-item-category", category)
    page.fill("#fashion-item-colour", colour)
    page.fill("#fashion-item-note", note)
    page.click('[data-form="fashion-item"] button[type="submit"]')
    wait_text(page, name)


def puberty_stored(page):
    return page.evaluate(
        f"() => {{ const raw = localStorage.getItem('{PUBERTY_KEY}'); return raw ? JSON.parse(raw) : null; }}"
    )


def open_puberty(page):
    page.click('[data-action="open-puberty"]')
    visible(page, "#puberty-toolkit")


def pharmacology_stored(page):
    return page.evaluate(
        f"() => {{ const raw = localStorage.getItem('{PHARMACOLOGY_KEY}'); return raw ? JSON.parse(raw) : null; }}"
    )


def open_pharmacology(page):
    page.click('[data-action="open-pharmacology"]')
    visible(page, "#pharmacology-toolkit")


def endocrinology_stored(page):
    return page.evaluate(
        f"() => {{ const raw = localStorage.getItem('{ENDOCRINOLOGY_KEY}'); return raw ? JSON.parse(raw) : null; }}"
    )


def open_endocrinology(page):
    page.click('[data-action="open-endocrinology"]')
    visible(page, "#endocrinology-toolkit")


def charisma_stored(page):
    return page.evaluate(
        f"() => {{ const raw = localStorage.getItem('{CHARISMA_KEY}'); return raw ? JSON.parse(raw) : null; }}"
    )


def open_charisma(page):
    page.click('[data-action="open-charisma"]')
    visible(page, "#charisma-toolkit")


def debloat_stored(page):
    return page.evaluate(
        f"() => {{ const raw = localStorage.getItem('{DEBLOAT_KEY}'); return raw ? JSON.parse(raw) : null; }}"
    )


def open_debloating(page):
    page.click('[data-action="open-debloating"]')
    visible(page, "#debloating-toolkit")


def evidence_stored(page):
    return page.evaluate(
        f"() => {{ const raw = localStorage.getItem('{EVIDENCE_KEY}'); return raw ? JSON.parse(raw) : null; }}"
    )


def open_evidence(page):
    page.click('[data-action="open-evidence"]')
    visible(page, "#evidence-toolkit")


def app_today(page):
    """Today's date in the timezone the app itself is using."""
    return page.evaluate(
        """() => {
            const raw = localStorage.getItem('ascensionPal.demo.v1');
            const saved = raw ? JSON.parse(raw) : {};
            const tz = (saved.setup && saved.setup.timezone) || 'Pacific/Auckland';
            return new Intl.DateTimeFormat('en-CA', {
                timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
            }).format(new Date());
        }"""
    )


def run_face_sample(page):
    page.click('.tab[data-view="face"]')
    visible(page, "#view-face")
    page.check("#face-consent-check")
    page.click('[data-action="face-start"]')
    visible(page, '[data-action="face-delete"]')
    assert_text(page, "No model connected")


def overflow_report(page):
    return page.evaluate(
        """() => {
            const cw = document.documentElement.clientWidth;
            const bad = [];
            for (const el of document.querySelectorAll('body *')) {
                const r = el.getBoundingClientRect();
                if (r.width > 0 && (r.right > cw + 1 || r.left < -1)) {
                    bad.push({tag: el.tagName, cls: String(el.className).slice(0, 60), left: Math.round(r.left), right: Math.round(r.right)});
                }
            }
            return {
                clientWidth: cw,
                innerWidth: window.innerWidth,
                scrollWidth: document.documentElement.scrollWidth,
                bodyScrollWidth: document.body.scrollWidth,
                bad: bad.slice(0, 8),
            };
        }"""
    )


def assert_no_overflow(page, label):
    rep = overflow_report(page)
    assert rep["scrollWidth"] <= rep["clientWidth"] + 1, f"{label}: document scrollWidth {rep['scrollWidth']} > clientWidth {rep['clientWidth']}; culprits {rep['bad']}"
    assert not rep["bad"], f"{label}: elements outside viewport: {rep['bad']}"
    return rep


def tabbar_report(page):
    return page.evaluate(
        """() => {
            const bar = document.querySelector('.tabbar');
            const br = bar.getBoundingClientRect();
            const tabs = [...bar.querySelectorAll('.tab')].map(t => {
                const r = t.getBoundingClientRect();
                return {label: t.innerText.trim(), left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width)};
            });
            return {
                barLeft: Math.round(br.left), barRight: Math.round(br.right),
                barClientWidth: bar.clientWidth, barScrollWidth: bar.scrollWidth,
                tabs,
            };
        }"""
    )


def bottom_clearance(page, view):
    page.evaluate("window.scrollTo(0, document.documentElement.scrollHeight)")
    page.wait_for_timeout(80)
    report = page.evaluate(
        """(view) => {
            const bar = document.querySelector('.tabbar').getBoundingClientRect();
            const root = document.querySelector('#view-' + view);
            const visible = [...root.querySelectorAll('*')].filter(el => {
                const r = el.getBoundingClientRect();
                const cs = getComputedStyle(el);
                return r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden';
            });
            const bottoms = visible.map(el => el.getBoundingClientRect().bottom);
            return {
                barTop: Math.round(bar.top),
                lowestContent: Math.round(Math.max(...bottoms)),
                scrollY: Math.round(window.scrollY),
                maxScroll: Math.round(document.documentElement.scrollHeight - window.innerHeight),
            };
        }""",
        view,
    )
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(60)
    assert report["scrollY"] >= report["maxScroll"] - 2, f"{view}: did not reach page bottom {report}"
    assert report["lowestContent"] <= report["barTop"] + 1, f"{view}: content stays under the tab bar at max scroll {report}"
    return report


# --------------------------------------------------------------------------- scenarios


FAKE_SUPABASE_CONFIG = (
    "window.ASCENSION_SUPABASE = { url: 'https://mock-project.supabase.co', "
    "anonKey: 'mock-anon-key' };"
)

FAKE_SUPABASE_JS = r"""
(() => {
  const SESSION = '__mockSupabaseSession';
  const ROW = '__mockSupabaseRow';
  const LOG = '__mockSupabaseLog';
  const FAIL = '__mockSupabaseFailUpsert';
  const read = (k, fallback) => {
    try { const raw = localStorage.getItem(k); return raw ? JSON.parse(raw) : fallback; }
    catch (e) { return fallback; }
  };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const log = (entry) => {
    const entries = read(LOG, []);
    entries.push(entry);
    write(LOG, entries);
  };
  window.supabase = {
    createClient(url, key) {
      log({ op: 'createClient', url: url, key: key });
      return {
        auth: {
          async getSession() {
            return { data: { session: read(SESSION, null) }, error: null };
          },
          async signInWithPassword(credentials) {
            log({ op: 'signIn', email: credentials.email });
            if (!credentials.password) {
              return { data: { user: null, session: null }, error: { message: 'Invalid login credentials' } };
            }
            const session = { user: { id: 'user-123', email: credentials.email } };
            write(SESSION, session);
            return { data: { user: session.user, session: session }, error: null };
          },
          async signUp(credentials) {
            log({ op: 'signUp', email: credentials.email });
            const session = { user: { id: 'user-123', email: credentials.email } };
            write(SESSION, session);
            return { data: { user: session.user, session: session }, error: null };
          },
          async signOut() {
            localStorage.removeItem(SESSION);
            log({ op: 'signOut' });
            return { error: null };
          }
        },
        from(table) {
          const query = {
            _filter: null,
            select() { return query; },
            eq(column, value) { query._filter = [column, value]; return query; },
            async maybeSingle() {
              log({ op: 'select', table: table, filter: query._filter });
              const row = read(ROW, null);
              if (!row) return { data: null, error: null };
              const data = row.data !== undefined ? row.data : row;
              return { data: { data: data, updated_at: row.updated_at || null }, error: null };
            },
            async upsert(payload, options) {
              log({ op: 'upsert', table: table, payload: payload, options: options });
              const failures = Number(read(FAIL, 0)) || 0;
              if (failures > 0) {
                write(FAIL, failures - 1);
                return { data: null, error: { message: 'mock upsert failure' } };
              }
              write(ROW, { data: payload.data, updated_at: payload.updated_at });
              return { data: null, error: null };
            }
          };
          return query;
        }
      };
    }
  };
})();
"""

CLOUD_STATE = {
    "version": 1,
    "setup": {
        "completed": True,
        "step": 4,
        "ageBand": "18+",
        "priorities": ["skin"],
        "budget": "45",
        "noCost": False,
        "city": "Cloud City",
        "minutes": 10,
        "bestTime": "evening",
        "timezone": "Pacific/Auckland",
    },
    "settings": {"units": "metric", "aiConsent": False},
    "face": {"results": None, "samplePhoto": False, "analysedAt": None, "skippedAt": None},
    "plan": {"status": "none", "actions": [], "createdAt": None, "confirmedAt": None},
    "completions": {},
    "checkins": [],
    "sampleProfile": False,
}


def route_cloud(page):
    page.route(
        "**/supabase-config.js",
        lambda route: route.fulfill(
            status=200,
            content_type="application/javascript",
            body=FAKE_SUPABASE_CONFIG,
        ),
    )
    page.route(
        re.compile(r"https://cdn\.jsdelivr\.net/npm/@supabase/supabase-js@2.*"),
        lambda route: route.fulfill(
            status=200,
            content_type="application/javascript",
            body=FAKE_SUPABASE_JS,
        ),
    )


def seed_cloud(page, state, row, stamp, email="cloud@example.com"):
    """Seed localStorage and a signed-in mock session, then let the caller reload."""
    page.evaluate(
        """([key, state, row, stamp, email]) => {
            localStorage.setItem(key, JSON.stringify(state));
            localStorage.setItem('ascensionPal.cloudSavedAt', stamp);
            localStorage.setItem('__mockSupabaseSession', JSON.stringify({ user: { id: 'user-123', email: email } }));
            localStorage.setItem('__mockSupabaseRow', JSON.stringify(row));
        }""",
        [KEY, state, row, stamp, email],
    )


@scenario("Setup saves and resumes at the saved step")
def test_setup_resume(page, context, errors):
    external_requests = []
    page.on(
        "request",
        lambda request: external_requests.append(request.url)
        if request.url.startswith("http") and not request.url.startswith(BASE) else None,
    )
    goto(page)
    assert page.locator("#auth-gate").count() == 0, "auth gate must not exist with empty config"
    assert_text(page, "How old are you?")
    assert page.locator("#demo-strip").is_visible()
    shot(page, "01-setup-390.png")

    page.check('input[name="ageBand"][value="18+"]')
    shot(page, "01b-setup-selected-390.png")
    page.click("#setup-primary")
    visible(page, "#setup-step-2")
    page.check('#priority-grid input[value="skin"]')
    page.check('#priority-grid input[value="posture"]')
    page.click("#setup-primary")
    visible(page, "#setup-step-3")
    page.fill("#budget", "75")
    page.fill("#city", "Auckland")
    page.click("#setup-primary")
    visible(page, "#setup-step-4")

    data = stored(page)
    assert data["setup"]["budget"] == "75", data["setup"]
    assert data["setup"]["city"] == "Auckland"
    assert data["setup"]["priorities"] == ["skin", "posture"]

    page.reload(wait_until="domcontentloaded")
    visible(page, "#setup-step-4")
    assert_text(page, "Step 4 of 4")
    data = stored(page)
    assert data["setup"]["completed"] is False
    assert data["setup"]["step"] == 4
    assert page.input_value("#minutes") == "10"
    assert page.input_value("#timezone"), "timezone should be pre-filled"
    print("      resumed at step 4 with budget 75 and city Auckland preserved")

    page.fill("#minutes", "15")
    page.click("#setup-primary")
    visible(page, "#view-today")
    assert_text(page, "NZD 75/month")
    assert_text(page, "Auckland")
    assert_text(page, "15 min")
    data = stored(page)
    assert data["setup"]["completed"] is True
    shot(page, "02-today-390.png")
    assert not external_requests, f"unconfigured demo made external requests: {external_requests}"


@scenario("Plan drafts, confirms and survives refresh")
def test_plan_persistence(page, context, errors):
    goto(page)
    setup(page)
    run_face_sample(page)
    shot(page, "03-face-consent-results-390.png")

    page.click('[data-action="face-create-plan"]')
    visible(page, "#view-plan")
    assert_text(page, "Draft — not saved yet")
    assert page.locator("#plan-content .plan-card").count() == 3, "plan must hold at most 3 actions"
    shot(page, "04-plan-draft-390.png")

    page.click('[data-action="plan-confirm"]')
    wait_text(page, "Plan confirmed")
    data = stored(page)
    assert data["plan"]["status"] == "confirmed"
    assert len(data["plan"]["actions"]) == 3
    assert all(a["status"] == "active" for a in data["plan"]["actions"])
    shot(page, "05-plan-confirmed-390.png")

    titles = [a["title"] for a in data["plan"]["actions"]]
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    page.click('.tab[data-view="plan"]')
    visible(page, "#view-plan")
    wait_text(page, "Plan confirmed")
    for title in titles:
        assert_text(page, title)
    assert page.locator("#plan-content .plan-card").count() == 3
    print("      confirmed titles after reload:", titles)


@scenario("Sample photo can be skipped, reloaded and deleted")
def test_photo_skip_delete(page, context, errors):
    goto(page)
    setup(page)
    assert page.locator('input[type="file"]').count() == 0, "demo must not offer a real photo upload"

    page.click('.tab[data-view="face"]')
    visible(page, "#view-face")
    page.click('[data-action="face-skip"]')
    wait_text(page, "Photo skipped")
    data = stored(page)
    assert data["face"]["results"] is None
    assert data["face"]["samplePhoto"] is False
    assert data["face"]["skippedAt"]

    page.click('[data-action="face-reset"]')
    visible(page, "#face-consent-check")
    page.check("#face-consent-check")
    page.click('[data-action="face-start"]')
    visible(page, '[data-action="face-delete"]')
    assert_text(page, "No model connected")
    assert page.evaluate("document.querySelectorAll('#face-content svg').length") >= 1
    shot(page, "06-face-sample-390.png")

    page.click('[data-action="face-delete"]')
    wait_text(page, "Before any analysis")
    data = stored(page)
    assert data["face"]["results"] is None
    assert data["face"]["samplePhoto"] is False
    assert page.locator("#face-consent-check").count() == 1
    print("      skip, sample load and delete all persisted with no photo stored")


@scenario("Under-18 and unknown age both block Face Check")
def test_age_gate(page, context, errors):
    goto(page)
    setup(page, age="under18", priorities=("skin", "style"))
    assert_text(page, "Under-18 mode")
    page.click('.tab[data-view="face"]')
    visible(page, "#view-face")
    assert_text(page, "Face Check is off")
    assert page.locator("#face-consent-check").count() == 0
    shot(page, "07-under18-face-390.png")

    page.click('.tab[data-view="plan"]')
    page.click('[data-action="plan-build"]')
    visible(page, "#view-plan")
    wait_text(page, "Draft — not saved yet")
    titles = page.locator("#plan-content .plan-card h3").all_inner_texts()
    assert len(titles) == 3
    banned = ("cleanse", "wash and condition", "outfit", "brow")
    assert not any(word in t.lower() for t in titles for word in banned), f"under-18 plan leaked cosmetic advice: {titles}"
    print("      under-18 plan actions:", titles)

    # Unknown age in a fresh context.
    page.evaluate(f"localStorage.removeItem('{KEY}')")
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-setup")
    page.click("#setup-skip")  # age -> unknown
    visible(page, "#setup-step-2")
    page.click("#setup-primary")
    visible(page, "#setup-step-3")
    page.check("#no-cost")
    page.click("#setup-primary")
    visible(page, "#setup-step-4")
    page.click("#setup-primary")
    visible(page, "#view-today")
    page.click('.tab[data-view="face"]')
    visible(page, "#view-face")
    assert_text(page, "Age not confirmed")
    assert page.locator("#face-consent-check").count() == 0


@scenario("Simulated model failure shows retry and app keeps working")
def test_failure(page, context, errors):
    goto(page)
    setup(page)
    page.click('.tab[data-view="face"]')
    visible(page, "#view-face")
    page.check("#face-consent-check")
    page.check("#simulate-failure")
    page.click('[data-action="face-start"]')
    wait_text(page, "The demo analysis didn’t run")
    assert page.locator('[data-action="face-retry"]').is_visible()
    shot(page, "08-face-failure-390.png")

    page.click('.tab[data-view="today"]')
    visible(page, "#view-today")
    assert_text(page, "Keep it small today")
    page.click('.tab[data-view="face"]')
    visible(page, "#view-face")
    assert_text(page, "The demo analysis didn’t run")

    page.click('[data-action="face-retry"]')
    visible(page, '[data-action="face-delete"]')
    assert_text(page, "No model connected")
    shot(page, "09-face-results-390.png")
    print("      failure state persisted across tabs; retry reached the sample result")


@scenario("320px layout, tab bar, demo label and visible focus")
def test_320(page, context, errors):
    page.set_viewport_size({"width": 320, "height": 700})
    goto(page)
    assert page.evaluate("window.innerWidth") == 320, "viewport override did not reach 320"
    assert_no_overflow(page, "setup step 1")

    setup(page)
    reports = {}
    for view in ("today", "face", "plan", "progress", "guide"):
        page.click(f'.tab[data-view="{view}"]')
        visible(page, f"#view-{view}")
        page.wait_for_timeout(80)
        reports[view] = assert_no_overflow(page, f"{view} at 320")
        clearance = bottom_clearance(page, view)
        print(f"      {view}: lowest content {clearance['lowestContent']} <= nav top {clearance['barTop']} at max scroll")
        shot(page, f"10-{view}-320.png")

    page.click("#settings-btn")
    visible(page, "#view-settings")
    reports["settings"] = assert_no_overflow(page, "settings at 320")

    bar = tabbar_report(page)
    assert not bar["tabs"] or bar["barScrollWidth"] <= bar["barClientWidth"] + 1, bar
    assert all(t["left"] >= 0 and t["right"] <= 321 for t in bar["tabs"]), bar
    assert all(t["width"] > 0 for t in bar["tabs"]), bar
    print("      tab widths at 320:", [t["width"] for t in bar["tabs"]])

    # Demo label remains visible after scrolling to the bottom.
    page.click('.tab[data-view="today"]')
    page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
    page.wait_for_timeout(100)
    strip_box = page.locator("#demo-strip").bounding_box()
    assert strip_box and strip_box["y"] >= -1 and strip_box["y"] < 60, strip_box
    assert page.locator("#demo-strip").is_visible()

    # Closed type scale: only 12 / 16 / 22 / 30 px are used.
    sizes = page.evaluate(
        """() => {
            const out = {};
            for (const el of document.querySelectorAll('body *')) {
                if (el.closest('[hidden]')) continue;
                const cs = getComputedStyle(el);
                if (cs.display === 'none' || cs.visibility === 'hidden') continue;
                if (!el.textContent || !el.textContent.trim()) continue;
                const fs = cs.fontSize;
                out[fs] = (out[fs] || 0) + 1;
            }
            return out;
        }"""
    )
    unexpected = sorted(set(sizes) - {"12px", "16px", "22px", "30px"})
    assert not unexpected, f"font sizes outside the closed scale: {unexpected} ({sizes})"
    print("      computed text sizes:", sizes)

    # Keyboard focus is visibly indicated.
    page.mouse.click(2, 320)
    focus_ok = False
    for _ in range(10):
        page.keyboard.press("Tab")
        info = page.evaluate(
            """() => {
                const el = document.activeElement;
                const cs = getComputedStyle(el);
                return {tag: el.tagName, cls: String(el.className), outlineStyle: cs.outlineStyle, outlineWidth: cs.outlineWidth};
            }"""
        )
        if info["outlineStyle"] == "solid" and info["outlineWidth"].endswith("px") and float(info["outlineWidth"][:-2]) >= 2:
            focus_ok = True
            print("      visible focus on:", info["tag"], info["cls"])
            break
    assert focus_ok, f"no visible 2px outline found by keyboard focus"

    labels = page.evaluate(
        """() => {
            const vis = el => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
            const inputs = [...document.querySelectorAll('input, select, textarea')].filter(el =>
                vis(el) && !(el.labels && el.labels.length) && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby')
            ).map(el => el.id || el.name || el.type);
            const buttons = [...document.querySelectorAll('button')].filter(el =>
                vis(el) && !el.innerText.trim() && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby')
            ).map(el => String(el.className));
            return {inputs, buttons};
        }"""
    )
    assert not labels["inputs"], f"inputs without accessible labels: {labels['inputs']}"
    assert not labels["buttons"], f"icon-only buttons without accessible names: {labels['buttons']}"

    page.emulate_media(reduced_motion="reduce")
    page.wait_for_timeout(60)
    animation = page.evaluate("getComputedStyle(document.querySelector('#view-today')).animationName")
    assert animation == "none", f"reduced motion still animates the view: {animation}"
    page.emulate_media(reduced_motion="no-preference")
    print("      accessible labels present; reduced motion removes view animation")


@scenario("Progress saves check-ins, chart uses saved dates, export and delete work")
def test_progress(page, context, errors):
    goto(page)
    setup(page)
    page.click('.tab[data-view="plan"]')
    page.click('[data-action="plan-build"]')
    visible(page, "#view-plan")
    page.click('[data-action="plan-confirm"]')
    wait_text(page, "Plan confirmed")

    page.click('.tab[data-view="today"]')
    visible(page, "#view-today")
    first_done = page.locator('[data-action="toggle-done"]').first
    first_done.click()
    page.wait_for_timeout(120)
    assert first_done.get_attribute("aria-pressed") == "true" or page.locator('[aria-pressed="true"]').count() >= 1
    assert_text(page, "Done today")
    data = stored(page)
    dates = [d for d, ids in data["completions"].items() if ids]
    assert len(dates) == 1, data["completions"]

    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "Done today")
    print("      completion survived reload for date", dates[0])

    page.click('.tab[data-view="progress"]')
    visible(page, "#view-progress")
    assert_text(page, "1 saved day")
    shot(page, "11-progress-empty-chart-390.png")

    payload = '<img src=x onerror="window.__pwned=1">'
    page.fill("#checkin-did", payload)
    page.fill("#checkin-felt", "Steady")
    page.click('[data-form="checkin"] button[type="submit"]')
    wait_text(page, "Did:")
    assert page.locator("#progress-content img").count() == 0, "check-in payload created an image element"
    assert page.evaluate("window.__pwned") is None, "check-in payload executed"
    assert payload in page.locator("#progress-content").inner_text()
    assert_text(page, "Steady")
    shot(page, "12-progress-checkin-390.png")

    page.reload(wait_until="domcontentloaded")
    page.click('.tab[data-view="progress"]')
    visible(page, "#view-progress")
    assert_text(page, "Steady")

    with page.expect_download() as download_info:
        page.click('[data-action="export-notes"]')
    download = download_info.value
    assert download.suggested_filename == "ascension-pal-demo-notes.json"
    tmp = SHOTS / "exported-notes.json"
    download.save_as(str(tmp))
    exported = json.loads(tmp.read_text(encoding="utf-8"))
    assert len(exported["checkins"]) == 1
    print("      notes export:", download.suggested_filename, "checkins:", len(exported["checkins"]))

    page.click('[data-action="delete-checkin"]')
    wait_text(page, "Nothing saved yet")
    assert page.evaluate(f"JSON.parse(localStorage.getItem('{KEY}')).checkins.length") == 0


@scenario("Labelled sample profile seeds setup, plan, focus and check-in")
def test_sample_profile(page, context, errors):
    goto(page)
    visible(page, "#view-setup")
    page.click("#setup-load-sample")
    visible(page, "#view-today")
    assert_text(page, "Sample profile")
    assert_text(page, "NZD 60/month")
    data = stored(page)
    assert data["sampleProfile"] is True
    assert data["setup"]["completed"] is True
    assert data["face"]["samplePhoto"] is True and len(data["face"]["results"]) == 5
    assert data["plan"]["status"] == "confirmed" and len(data["plan"]["actions"]) == 3
    assert data["completions"] == {}, "sample must not invent completion history"
    assert data["checkins"][0]["sample"] is True

    page.click('.tab[data-view="plan"]')
    visible(page, "#view-plan")
    wait_text(page, "Plan confirmed")
    assert page.locator("#plan-content .plan-card").count() == 3

    page.click('.tab[data-view="face"]')
    visible(page, "#view-face")
    assert_text(page, "No model connected")

    page.click('.tab[data-view="progress"]')
    visible(page, "#view-progress")
    assert_text(page, "Sample entry: cleansed and moisturised, twice.")
    assert_text(page, "No saved dates")
    shot(page, "16-sample-profile-progress-390.png")
    page.locator("#progress-content .item").first.scroll_into_view_if_needed()
    page.wait_for_timeout(100)
    page.screenshot(path=str(SHOTS / "16b-sample-checkin-390.png"))
    print("      shot: 16b-sample-checkin-390.png")
    print("      sample profile is labelled in setup and check-in; chart starts empty")


@scenario("Hair toolkit routine, product and sample check-in persist and delete")
def test_hair_toolkit(page, context, errors):
    goto(page)
    setup(page)
    page.click('.tab[data-view="plan"]')
    visible(page, "#view-plan")
    page.click('[data-action="plan-build"]')
    visible(page, "#view-plan")
    page.click('[data-action="plan-confirm"]')
    wait_text(page, "Plan confirmed")
    visible(page, "#hair-toolkit")
    assert_text(page, "Your routine, products and check-ins")
    assert page.locator("[data-hair-day]").count() >= 7, "routine must list a week of editable steps"
    assert page.locator('[data-action="hair-product-remove"]').count() == 0
    assert page.locator('[data-action="hair-checkin-remove"]').count() == 0

    # Routine: add a step to Tuesday and type it in.
    page.click('[data-action="hair-step-add"][data-day="Tue"]')
    visible(page, '[data-hair-day="Tue"][data-hair-step="1"]')
    page.fill('[data-hair-day="Tue"][data-hair-step="1"]', "Scalp massage for one minute")
    page.wait_for_timeout(80)
    data = stored(page)
    tue = next(d for d in data["hair"]["routine"] if d["day"] == "Tue")
    assert tue["steps"] == ["Rinse with water", "Scalp massage for one minute"], tue

    # Product journal: add one with a sample haircut reference.
    page.fill("#hair-product-name", "Cedarwood daily shampoo")
    page.select_option("#hair-product-type", "shampoo")
    page.fill("#hair-product-note", "Two pumps, wash and rinse")
    page.select_option("#hair-product-haircut", "sample-crop")
    page.click('[data-form="hair-product"] button[type="submit"]')
    wait_text(page, "Cedarwood daily shampoo")
    assert_text(page, "Two pumps, wash and rinse")
    assert_text(page, "Sample — textured crop")
    data = stored(page)
    assert len(data["hair"]["products"]) == 1, data["hair"]["products"]
    product = data["hair"]["products"][0]
    product_id = product["id"]
    assert product["name"] == "Cedarwood daily shampoo" and product["haircut"] == "sample-crop", product
    assert page.locator('[data-action="hair-product-remove"]').count() == 1

    # Hair check-in: attach the generated SAMPLE photo placeholder.
    checkin_date = page.input_value("#hair-checkin-date")
    page.fill("#hair-checkin-note", "Scalp felt calm after the wash.")
    page.check("#hair-checkin-photo")
    page.click('[data-form="hair-checkin"] button[type="submit"]')
    wait_text(page, "Scalp felt calm after the wash.")
    assert_text(page, "SAMPLE photo")
    assert page.locator("#hair-toolkit svg").count() >= 1, "sample photo placeholder SVG missing"
    data = stored(page)
    assert len(data["hair"]["checkins"]) == 1, data["hair"]["checkins"]
    checkin = data["hair"]["checkins"][0]
    checkin_id = checkin["id"]
    assert checkin["samplePhoto"] is True and checkin["date"] == checkin_date, checkin
    assert checkin["note"] == "Scalp felt calm after the wash.", checkin
    shot(page, "17-hair-toolkit-390.png")

    # All three survive a full reload with their text intact.
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    page.click('.tab[data-view="plan"]')
    visible(page, "#view-plan")
    wait_text(page, "Plan confirmed")
    visible(page, "#hair-toolkit")
    assert page.input_value('[data-hair-day="Tue"][data-hair-step="1"]') == "Scalp massage for one minute"
    assert_text(page, "Cedarwood daily shampoo")
    assert_text(page, "Sample — textured crop")
    assert_text(page, "Scalp felt calm after the wash.")
    assert_text(page, "SAMPLE photo")
    assert page.locator(f'[data-action="hair-product-remove"][data-id="{product_id}"]').count() == 1
    assert page.locator(f'[data-action="hair-checkin-remove"][data-id="{checkin_id}"]').count() == 1
    print("      routine step, product and sample check-in survived reload")

    # Remove one item in each section.
    page.click('[data-action="hair-step-remove"][data-day="Tue"][data-step="1"]')
    page.wait_for_timeout(80)
    tue = next(d for d in stored(page)["hair"]["routine"] if d["day"] == "Tue")
    assert tue["steps"] == ["Rinse with water"], tue
    assert page.locator('[data-hair-day="Tue"][data-hair-step="1"]').count() == 0

    page.click(f'[data-action="hair-product-remove"][data-id="{product_id}"]')
    page.wait_for_timeout(80)
    assert stored(page)["hair"]["products"] == []
    assert "Cedarwood daily shampoo" not in page.locator("#hair-toolkit").inner_text()

    page.click(f'[data-action="hair-checkin-remove"][data-id="{checkin_id}"]')
    page.wait_for_timeout(80)
    data = stored(page)
    assert data["hair"]["checkins"] == []
    assert "Scalp felt calm after the wash." not in page.locator("#hair-toolkit").inner_text()

    # Deletions survive reload; the routine keeps only the seeded Tuesday step.
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    page.click('.tab[data-view="plan"]')
    visible(page, "#hair-toolkit")
    data = stored(page)
    tue = next(d for d in data["hair"]["routine"] if d["day"] == "Tue")
    assert tue["steps"] == ["Rinse with water"], tue
    assert data["hair"]["products"] == [] and data["hair"]["checkins"] == [], data["hair"]
    assert page.input_value('[data-hair-day="Tue"][data-hair-step="0"]') == "Rinse with water"
    assert page.locator('[data-action="hair-product-remove"]').count() == 0
    assert page.locator('[data-action="hair-checkin-remove"]').count() == 0
    assert_text(page, "No products saved yet")
    assert_text(page, "No check-ins yet")
    assert not errors, errors
    shot(page, "17b-hair-toolkit-after-remove-390.png")
    print("      removals persisted; Tuesday routine is back to the seeded step only")


@scenario("Today hair card opens the Plan hair toolkit")
def test_today_hair_entry(page, context, errors):
    goto(page)
    setup(page)
    visible(page, "#view-today")
    assert_text(page, "Hair tracker")

    data = stored(page)
    days = sum(1 for d in data["hair"]["routine"] if any(str(s).strip() for s in d["steps"]))
    products = len(data["hair"]["products"])
    checkins = len(data["hair"]["checkins"])
    expected = (
        f"Routine {days} of 7 days · {products} product{'' if products == 1 else 's'} saved · "
        f"{checkins} check-in{'' if checkins == 1 else 's'} saved."
    )
    assert_text(page, expected)
    card = page.locator("#today-content section.card", has_text="Hair tracker").first
    assert card.is_visible(), "Hair tracker card is not visible on Today"
    shot(page, "18-today-hair-card-390.png")

    page.click('[data-action="open-hair"]')
    visible(page, "#view-plan")
    visible(page, "#hair-toolkit")
    page.wait_for_function(
        """() => {
            const r = document.getElementById('hair-toolkit').getBoundingClientRect();
            return r.bottom > 0 && r.top < window.innerHeight;
        }""",
        timeout=4000,
    )
    placement = page.evaluate(
        """() => {
            const section = document.getElementById('hair-toolkit');
            const r = section.getBoundingClientRect();
            const heading = section.querySelector('h2').getBoundingClientRect();
            return {
                top: Math.round(r.top), height: window.innerHeight, scrollY: Math.round(window.scrollY),
                headingTop: Math.round(heading.top), headingBottom: Math.round(heading.bottom),
            };
        }"""
    )
    assert -1 <= placement["top"] < placement["height"], placement
    assert -1 <= placement["headingTop"] and placement["headingBottom"] <= placement["height"], placement
    assert placement["scrollY"] > 0, f"hair toolkit did not scroll into view: {placement}"
    assert page.locator("#hair-product-name").is_visible()
    assert page.locator("#hair-checkin-note").is_visible()
    assert page.locator('[data-hair-day="Mon"][data-hair-step="0"]').is_visible()
    assert page.locator('.tab[data-view="plan"]').get_attribute("aria-current") == "page"
    print("      today status:", expected)
    print("      hair section placement:", placement)


@scenario("Diet meal board edits persist after reload")
def test_diet_board(page, context, errors):
    goto(page)
    setup(page)
    visible(page, "#view-today")
    assert_text(page, "Diet tracker")
    card_order = page.evaluate(
        """() => {
            const cards = [...document.querySelectorAll('#today-content section.card')];
            return {
                diet: cards.findIndex(c => c.innerText.includes('Diet tracker')),
                hair: cards.findIndex(c => c.innerText.includes('Hair tracker')),
            };
        }"""
    )
    assert 0 <= card_order["diet"] < card_order["hair"], f"diet card must sit above the hair card: {card_order}"
    assert_text(page, "Meals planned 0 of 28")

    page.click('.tab[data-view="plan"]')
    visible(page, "#diet-toolkit")
    assert_text(page, "Diet toolkit")
    assert_text(page, "Meal plan")
    assert_text(page, "Hydration and energy")
    assert_text(page, "Shopping list")
    assert page.locator('[data-form="diet-day"]').count() == 7, "meal board must show seven days"
    assert page.locator('[data-form="diet-day"] input[type="text"]').count() == 28, "four meals per day"
    for label in ("Breakfast", "Lunch", "Dinner", "Snack"):
        assert page.locator("#diet-toolkit .field-label", has_text=label).count() == 7, label

    toolkit_text = page.locator("#diet-toolkit").inner_text().lower()
    for word in ("calorie", "kcal", "bmi", "weight", "restriction", "target"):
        assert word not in toolkit_text, f"diet toolkit copy must not mention {word}"

    meals = {
        "breakfast": "Oats and fruit",
        "lunch": "Sandwich and salad",
        "dinner": "Rice and vegetables",
        "snack": "Yoghurt",
    }
    for meal, value in meals.items():
        page.fill(f"#diet-mon-{meal}", value)
    page.click('[data-form="diet-day"][data-day="mon"] button[type="submit"]')
    wait_text(page, "Mon meal plan saved in this browser")

    data = stored(page)
    assert data["diet"]["board"]["mon"] == meals, data["diet"]["board"]["mon"]
    empty_day = {"breakfast": "", "lunch": "", "dinner": "", "snack": ""}
    assert data["diet"]["board"]["tue"] == empty_day, data["diet"]["board"]["tue"]
    assert page.locator("#diet-toolkit .pill", has_text="4 of 28 planned").first.is_visible()
    shot(page, "19-diet-board-390.png")

    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "Meals planned 4 of 28")
    page.click('.tab[data-view="plan"]')
    visible(page, "#diet-toolkit")
    for meal, value in meals.items():
        assert page.input_value(f"#diet-mon-{meal}") == value, meal
    print("      Monday board survived reload:", meals)


@scenario("Diet hydration and shopping persist and delete")
def test_diet_hydration_shopping(page, context, errors):
    goto(page)
    setup(page)
    page.click('.tab[data-view="plan"]')
    visible(page, "#diet-toolkit")

    today = page.input_value("#diet-hydration-date")
    page.fill("#diet-hydration-glasses", "7")
    page.select_option("#diet-hydration-energy", "4")
    page.fill("#diet-hydration-note", "Felt steady after a walk")
    page.click('[data-form="diet-hydration"] button[type="submit"]')
    wait_text(page, "Felt steady after a walk")
    data = stored(page)
    assert len(data["diet"]["hydration"]) == 1, data["diet"]["hydration"]
    entry = data["diet"]["hydration"][0]
    assert entry["date"] == today and entry["glasses"] == 7 and entry["energy"] == 4, entry
    assert entry["note"] == "Felt steady after a walk", entry
    hydration_id = entry["id"]

    page.fill("#diet-shopping-text", "Oats")
    page.click('[data-form="diet-shopping"] button[type="submit"]')
    wait_text(page, "Shopping item added")
    data = stored(page)
    assert len(data["diet"]["shopping"]) == 1, data["diet"]["shopping"]
    item = data["diet"]["shopping"][0]
    assert item["text"] == "Oats" and item["done"] is False, item
    item_id = item["id"]
    assert page.locator("#diet-toolkit .pill", has_text="1 of 1 left").first.is_visible()
    shot(page, "20-diet-hydration-shopping-390.png")

    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "7 glasses of water today")
    assert_text(page, "Energy 4 of 5")
    assert_text(page, "1 shopping item left")
    assert page.locator("#today-content section.card", has_text="Diet tracker").first.is_visible()

    page.click('[data-action="open-diet"]')
    visible(page, "#view-plan")
    visible(page, "#diet-toolkit")
    page.wait_for_function(
        """() => {
            const r = document.getElementById('diet-toolkit').getBoundingClientRect();
            return r.bottom > 0 && r.top < window.innerHeight;
        }""",
        timeout=4000,
    )
    placement = page.evaluate(
        """() => {
            const section = document.getElementById('diet-toolkit');
            const r = section.getBoundingClientRect();
            const heading = section.querySelector('h2').getBoundingClientRect();
            return {
                top: Math.round(r.top), height: window.innerHeight, scrollY: Math.round(window.scrollY),
                headingTop: Math.round(heading.top), headingBottom: Math.round(heading.bottom),
            };
        }"""
    )
    assert -1 <= placement["top"] < placement["height"], placement
    assert -1 <= placement["headingTop"] and placement["headingBottom"] <= placement["height"], placement
    assert placement["scrollY"] > 0, f"diet toolkit did not scroll into view: {placement}"
    assert page.locator('.tab[data-view="plan"]').get_attribute("aria-current") == "page"
    assert page.locator("#diet-hydration-note").is_visible()
    assert page.locator("#diet-shopping-text").is_visible()
    assert_text(page, "Felt steady after a walk")
    print("      today status and open-diet placement:", {k: placement[k] for k in ("top", "scrollY")})

    # Tick the item, then reload to prove the tick persisted.
    page.click(f'[data-action="diet-shopping-toggle"][data-id="{item_id}"]')
    page.wait_for_timeout(80)
    assert stored(page)["diet"]["shopping"][0]["done"] is True
    assert page.locator(f'[data-action="diet-shopping-toggle"][data-id="{item_id}"]').is_checked()
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "0 shopping items left")
    page.click('.tab[data-view="plan"]')
    visible(page, "#diet-toolkit")
    assert page.locator(f'[data-action="diet-shopping-toggle"][data-id="{item_id}"]').is_checked()

    # Delete both, confirm they are gone.
    page.click(f'[data-action="diet-hydration-remove"][data-id="{hydration_id}"]')
    page.wait_for_timeout(80)
    assert stored(page)["diet"]["hydration"] == []
    assert "Felt steady after a walk" not in page.locator("#diet-toolkit").inner_text()
    page.click(f'[data-action="diet-shopping-remove"][data-id="{item_id}"]')
    page.wait_for_timeout(80)
    assert stored(page)["diet"]["shopping"] == []
    assert "Oats" not in page.locator("#diet-toolkit").inner_text()

    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "0 glasses of water today")
    assert_text(page, "0 shopping items left")
    page.click('.tab[data-view="plan"]')
    visible(page, "#diet-toolkit")
    assert page.locator('[data-action="diet-hydration-remove"]').count() == 0
    assert page.locator('[data-action="diet-shopping-remove"]').count() == 0
    data = stored(page)
    assert data["diet"]["hydration"] == [] and data["diet"]["shopping"] == [], data["diet"]
    assert_text(page, "No entries yet")
    assert_text(page, "Nothing on the list yet")
    print("      hydration and shopping entries persisted, ticked and deleted cleanly")


@scenario("Training schedule, rest days and session log persist and delete")
def test_training_toolkit(page, context, errors):
    goto(page)
    setup(page)
    page.click('.tab[data-view="plan"]')
    visible(page, "#view-plan")
    page.click('[data-action="plan-build"]')
    visible(page, "#view-plan")
    page.click('[data-action="plan-confirm"]')
    wait_text(page, "Plan confirmed")
    visible(page, "#training-toolkit")
    assert_text(page, "Your week, notes and session log")
    assert page.locator('[data-form="training-day"]').count() == 7, "training week must list seven editable days"
    assert page.locator('[data-form="training-day"] textarea').count() == 14, "two note fields per day"
    assert page.locator('[data-action="training-session-remove"]').count() == 0

    # Monday: split, exercises and exercise note save through the day form.
    page.fill("#training-mon-focus", "Push — chest, shoulders, triceps")
    page.fill("#training-mon-exercises", "Bench press 3×8, overhead press 3×10")
    page.fill("#training-mon-note", "Keep rest to 90 seconds")
    page.click('[data-form="training-day"][data-day="mon"] button[type="submit"]')
    wait_text(page, "Mon training day saved in this browser")
    data = stored(page)
    mon = next(d for d in data["training"]["schedule"] if d["day"] == "Mon")
    assert mon["focus"] == "Push — chest, shoulders, triceps", mon
    assert mon["exercises"] == "Bench press 3×8, overhead press 3×10", mon
    assert mon["note"] == "Keep rest to 90 seconds", mon
    assert mon["rest"] is False, mon
    assert page.locator('[data-form="training-day"][data-day="mon"] .pill', has_text="Planned").count() == 1

    # Sunday: the rest-day toggle saves immediately.
    page.check("#training-sun-rest")
    page.wait_for_timeout(120)
    data = stored(page)
    sun = next(d for d in data["training"]["schedule"] if d["day"] == "Sun")
    assert sun["rest"] is True, sun
    assert page.locator('[data-form="training-day"][data-day="sun"] .pill', has_text="Rest day").count() == 1
    assert page.locator("#training-sun-rest").is_checked()

    # Session log: date/day, exercises and notes save, then survive reload.
    session_date = page.input_value("#training-session-date")
    expected_day = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][date_cls.fromisoformat(session_date).weekday()]
    page.fill("#training-session-exercises", "Squat 3×5, row 3×8")
    page.fill("#training-session-note", "Felt strong; add 2.5 kg next time")
    page.click('[data-form="training-session"] button[type="submit"]')
    wait_text(page, "Squat 3×5, row 3×8")
    data = stored(page)
    assert len(data["training"]["sessions"]) == 1, data["training"]["sessions"]
    session = data["training"]["sessions"][0]
    session_id = session["id"]
    assert session["date"] == session_date and session["day"] == expected_day, session
    assert session["note"] == "Felt strong; add 2.5 kg next time", session
    assert page.locator('[data-action="training-session-remove"]').count() == 1
    shot(page, "21-training-toolkit-390.png")

    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "1 training day planned · 1 session logged")
    page.click('[data-action="open-training"]')
    visible(page, "#view-plan")
    visible(page, "#training-toolkit")
    assert page.input_value("#training-mon-focus") == "Push — chest, shoulders, triceps"
    assert page.input_value("#training-mon-exercises") == "Bench press 3×8, overhead press 3×10"
    assert page.input_value("#training-mon-note") == "Keep rest to 90 seconds"
    assert page.locator("#training-sun-rest").is_checked()
    assert_text(page, "Squat 3×5, row 3×8")
    assert_text(page, "Felt strong; add 2.5 kg next time")
    print("      Monday plan, Sunday rest day and one session survived reload")

    # Escaping: a session payload must render as text, not markup.
    payload = '<img src=x onerror="window.__pwned=1">'
    page.fill("#training-session-exercises", payload)
    page.click('[data-form="training-session"] button[type="submit"]')
    wait_text(page, "<img src=x")
    assert page.locator("#training-toolkit img").count() == 0, "training payload created an image element"
    assert page.evaluate("window.__pwned") is None, "training payload executed"

    # Delete the original session and the payload session, then prove both persist.
    page.click(f'[data-action="training-session-remove"][data-id="{session_id}"]')
    page.wait_for_timeout(120)
    data = stored(page)
    assert all(s["id"] != session_id for s in data["training"]["sessions"]), data["training"]["sessions"]
    payload_session = next((s for s in data["training"]["sessions"] if s["exercises"] == payload), None)
    assert payload_session, data["training"]["sessions"]
    page.click(f'[data-action="training-session-remove"][data-id="{payload_session["id"]}"]')
    page.wait_for_timeout(120)
    assert stored(page)["training"]["sessions"] == [], stored(page)["training"]["sessions"]

    page.uncheck("#training-sun-rest")
    page.wait_for_timeout(120)
    sun = next(d for d in stored(page)["training"]["schedule"] if d["day"] == "Sun")
    assert sun["rest"] is False, sun

    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "0 sessions logged")
    page.click('.tab[data-view="plan"]')
    visible(page, "#training-toolkit")
    data = stored(page)
    assert data["training"]["sessions"] == [], data["training"]["sessions"]
    assert not page.locator("#training-sun-rest").is_checked()
    assert page.input_value("#training-mon-focus") == "Push — chest, shoulders, triceps"
    shot(page, "21b-training-toolkit-after-remove-390.png")
    print("      rest toggle cleared; session delete persisted")


@scenario("Today training card opens the Plan training toolkit")
def test_today_training_entry(page, context, errors):
    goto(page)
    setup(page)
    visible(page, "#view-today")
    assert_text(page, "Training tracker")
    assert_text(page, "0 training days planned · 0 sessions logged")
    order = page.evaluate(
        """() => {
            const cards = [...document.querySelectorAll('#today-content section.card')];
            return {
                diet: cards.findIndex(c => c.innerText.includes('Diet tracker')),
                hair: cards.findIndex(c => c.innerText.includes('Hair tracker')),
                training: cards.findIndex(c => c.innerText.includes('Training tracker')),
            };
        }"""
    )
    assert 0 <= order["diet"] < order["hair"] < order["training"], f"tracker card order wrong: {order}"
    shot(page, "22-today-training-card-390.png")

    page.click('[data-action="open-training"]')
    visible(page, "#view-plan")
    visible(page, "#training-toolkit")
    page.wait_for_function(
        """() => {
            const r = document.getElementById('training-toolkit').getBoundingClientRect();
            return r.bottom > 0 && r.top < window.innerHeight;
        }""",
        timeout=4000,
    )
    placement = page.evaluate(
        """() => {
            const section = document.getElementById('training-toolkit');
            const r = section.getBoundingClientRect();
            const heading = section.querySelector('h2').getBoundingClientRect();
            return {
                top: Math.round(r.top), height: window.innerHeight, scrollY: Math.round(window.scrollY),
                headingTop: Math.round(heading.top), headingBottom: Math.round(heading.bottom),
            };
        }"""
    )
    assert -1 <= placement["top"] < placement["height"], placement
    assert -1 <= placement["headingTop"] and placement["headingBottom"] <= placement["height"], placement
    assert placement["scrollY"] > 0, f"training toolkit did not scroll into view: {placement}"
    assert page.locator("#training-mon-focus").is_visible()
    assert page.locator("#training-session-exercises").is_visible()
    assert page.locator('.tab[data-view="plan"]').get_attribute("aria-current") == "page"
    print("      training section placement:", placement)


@scenario("Skincare routine, product library and consistency calendar persist")
def test_skincare_toolkit(page, context, errors):
    goto(page)
    setup(page)
    page.click('.tab[data-view="plan"]')
    visible(page, "#skincare-toolkit")
    assert_text(page, "Your routine, products and consistency")

    # Two checklists, four rewordable steps each, honest empty states.
    assert page.locator('[id^="skincare-step-am-"]').count() == 4, "four AM steps expected"
    assert page.locator('[id^="skincare-step-pm-"]').count() == 4, "four PM steps expected"
    assert page.locator("[data-skincare-step-text]").count() == 8, "every step must be rewordable"
    assert page.locator('[data-action="skincare-product-remove"]').count() == 0
    assert_text(page, "No products saved yet.")
    assert page.locator(".skincare-day-am").count() == 0, "empty calendar must not invent marks"
    today_key = app_today(page)
    month_days = page.evaluate(
        "iso => { const [y, m] = iso.split('-').map(Number); return new Date(Date.UTC(y, m, 0)).getUTCDate(); }",
        today_key,
    )
    assert page.locator(".skincare-day[data-date]").count() == month_days, "calendar must show the current month"

    # An AM tick and a PM tick save for today and survive a reload.
    page.check("#skincare-step-am-1")
    page.wait_for_timeout(160)
    page.check("#skincare-step-pm-1")
    page.wait_for_timeout(160)
    checks = stored(page)["skincare"]["checks"]
    assert len(checks) == 1, checks
    day_key = next(iter(checks))
    assert day_key == today_key, (day_key, today_key)
    assert sorted(checks[day_key]) == ["am-1", "pm-1"], checks
    assert page.locator("#skincare-toolkit .pill", has_text="2 of 8 today").count() == 1
    assert page.locator(".skincare-day-am").count() == 0, "a PM-only day must not earn the morning mark"

    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "Morning 1 of 4 · Evening 1 of 4 · 0 days in a row · 0 products saved.")
    page.click('[data-action="open-skincare"]')
    visible(page, "#skincare-toolkit")
    assert page.locator("#skincare-step-am-1").is_checked()
    assert page.locator("#skincare-step-pm-1").is_checked()
    assert not page.locator("#skincare-step-am-2").is_checked()

    # Completing all four AM steps marks today on the calendar and starts the streak.
    for step in ("am-2", "am-3", "am-4"):
        page.check(f"#skincare-step-{step}")
        page.wait_for_timeout(140)
    assert page.locator("#skincare-step-am-4").is_checked()
    marked = page.locator(f'.skincare-day[data-date="{day_key}"]')
    assert "skincare-day-am" in (marked.get_attribute("class") or ""), "today must be marked after AM completes"
    assert page.locator(".skincare-day-am").count() == 1, page.locator(".skincare-day-am").count()
    assert_text(page, "1 day in a row")

    # A saved yesterday extends the consecutive-day count to two.
    yesterday = (date_cls.fromisoformat(day_key) - timedelta(days=1)).isoformat()
    data = stored(page)
    data["skincare"]["checks"][yesterday] = {f"am-{i}": True for i in range(1, 5)}
    page.evaluate("payload => localStorage.setItem('ascensionPal.demo.v1', JSON.stringify(payload))", data)
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "Morning 4 of 4 · Evening 1 of 4 · 2 days in a row · 0 products saved.")
    page.click('[data-action="open-skincare"]')
    visible(page, "#skincare-toolkit")

    # Step wording is editable and persists.
    page.fill("#skincare-text-am-1", "Rinse with cool water")
    page.press("#skincare-text-am-1", "Tab")
    page.wait_for_timeout(160)
    routine = stored(page)["skincare"]["routine"]
    assert next(s for s in routine if s["id"] == "am-1")["text"] == "Rinse with cool water"

    # Empty product names are refused; a real product saves with its note.
    page.click('[data-form="skincare-product"] button[type="submit"]')
    page.wait_for_timeout(160)
    assert page.locator("#skincare-product-error").is_visible(), "empty product name must be refused"
    page.fill("#skincare-product-name", "Gentle cleanser")
    page.select_option("#skincare-product-type", "cleanser")
    page.fill("#skincare-product-note", "Used at night, no stinging")
    page.click('[data-form="skincare-product"] button[type="submit"]')
    wait_text(page, "Gentle cleanser")
    products = stored(page)["skincare"]["products"]
    assert len(products) == 1, products
    product_id = products[0]["id"]
    assert products[0]["type"] == "cleanser" and products[0]["note"] == "Used at night, no stinging", products[0]

    # The product can be edited, including its type and note.
    item = page.locator(f'.skincare-product[data-product-id="{product_id}"]')
    item.locator("summary", has_text="Edit product").click()
    item.locator('input[name="name"]').fill("Gentle gel cleanser")
    item.locator('select[name="type"]').select_option("treatment")
    item.locator('textarea[name="note"]').fill("Night cleanse; replace in March")
    item.locator('button[type="submit"]').click()
    wait_text(page, "Night cleanse; replace in March")
    edited = stored(page)["skincare"]["products"]
    assert len(edited) == 1, edited
    assert edited[0]["name"] == "Gentle gel cleanser", edited
    assert edited[0]["type"] == "treatment", edited
    assert edited[0]["note"] == "Night cleanse; replace in March", edited

    # The edited product, step wording and ticks all survive a reload.
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    page.click('[data-action="open-skincare"]')
    visible(page, "#skincare-toolkit")
    assert_text(page, "Gentle gel cleanser")
    assert_text(page, "Night cleanse; replace in March")
    assert page.input_value("#skincare-text-am-1") == "Rinse with cool water"
    assert page.locator("#skincare-step-am-4").is_checked()

    # Deleting the product persists across another reload.
    page.click(f'[data-action="skincare-product-remove"][data-id="{product_id}"]')
    page.wait_for_timeout(160)
    assert stored(page)["skincare"]["products"] == []
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    page.click('[data-action="open-skincare"]')
    visible(page, "#skincare-toolkit")
    assert_text(page, "No products saved yet.")
    assert page.locator('[data-action="skincare-product-remove"]').count() == 0
    assert page.locator(".skincare-day-am").count() >= 1
    shot(page, "23-skincare-toolkit-390.png")
    print("      ticks, step wording, product add/edit/delete and calendar marks survived reload")


@scenario("Today skincare card reflects progress and opens the plan toolkit")
def test_today_skincare_entry(page, context, errors):
    goto(page)
    setup(page)
    visible(page, "#view-today")
    assert_text(page, "Skincare tracker")
    assert_text(page, "Morning 0 of 4 · Evening 0 of 4 · 0 days in a row · 0 products saved.")
    order = page.evaluate(
        """() => {
            const cards = [...document.querySelectorAll('#today-content section.card')];
            return {
                diet: cards.findIndex(c => c.innerText.includes('Diet tracker')),
                hair: cards.findIndex(c => c.innerText.includes('Hair tracker')),
                training: cards.findIndex(c => c.innerText.includes('Training tracker')),
                skincare: cards.findIndex(c => c.innerText.includes('Skincare tracker')),
            };
        }"""
    )
    assert 0 <= order["diet"] < order["hair"] < order["training"] < order["skincare"], f"tracker card order wrong: {order}"
    shot(page, "22-today-skincare-card-390.png")

    # A saved yesterday counts toward the streak but today's checklist starts empty.
    today_key = app_today(page)
    yesterday = (date_cls.fromisoformat(today_key) - timedelta(days=1)).isoformat()
    data = stored(page)
    data["skincare"]["checks"][yesterday] = {f"am-{i}": True for i in range(1, 5)}
    page.evaluate("payload => localStorage.setItem('ascensionPal.demo.v1', JSON.stringify(payload))", data)
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "Morning 0 of 4 · Evening 0 of 4 · 1 day in a row · 0 products saved.")

    page.click('[data-action="open-skincare"]')
    visible(page, "#view-plan")
    visible(page, "#skincare-toolkit")
    assert page.locator("#skincare-step-am-1").is_visible()
    assert not page.locator("#skincare-step-am-1").is_checked(), "a new day must start with an empty checklist"
    assert not page.locator("#skincare-step-pm-1").is_checked()

    page.check("#skincare-step-am-1")
    page.wait_for_timeout(140)
    page.check("#skincare-step-am-2")
    page.wait_for_timeout(140)
    page.check("#skincare-step-pm-1")
    page.wait_for_timeout(140)

    # The Today card mirrors the AM/PM split after the ticks.
    page.click('.tab[data-view="today"]')
    visible(page, "#view-today")
    assert_text(page, "Morning 2 of 4 · Evening 1 of 4 · 1 day in a row · 0 products saved.")

    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "Morning 2 of 4 · Evening 1 of 4 · 1 day in a row · 0 products saved.")
    page.click('[data-action="open-skincare"]')
    visible(page, "#skincare-toolkit")
    assert page.locator("#skincare-step-am-1").is_checked()
    assert page.locator("#skincare-step-am-2").is_checked()
    assert page.locator("#skincare-step-pm-1").is_checked()
    assert not page.locator("#skincare-step-pm-2").is_checked()
    print("      Today skincare card and per-day checklist reset verified")


@scenario("Hygiene shelf groups products by category and supports add, edit and delete")
def test_hygiene_shelf(page, context, errors):
    goto(page)
    setup(page)
    page.click('.tab[data-view="plan"]')
    visible(page, "#hygiene-toolkit")
    assert_text(page, "Your shelf, routines and restock list")
    assert_text(page, "No products saved yet.")
    assert page.locator(".hygiene-group").count() == 0, "empty shelf must not invent categories"

    # An empty name is refused; a real product saves into its category.
    page.click('[data-form="hygiene-product"] button[type="submit"]')
    page.wait_for_timeout(160)
    assert page.locator("#hygiene-product-error").is_visible(), "empty product name must be refused"
    page.fill("#hygiene-product-name", "Body wash")
    page.select_option("#hygiene-product-category", "body")
    page.fill("#hygiene-product-note", "Unscented, large bottle")
    page.click('[data-form="hygiene-product"] button[type="submit"]')
    wait_text(page, "Body wash")
    page.fill("#hygiene-product-name", "Toothpaste")
    page.select_option("#hygiene-product-category", "oral")
    page.click('[data-form="hygiene-product"] button[type="submit"]')
    wait_text(page, "Toothpaste")

    products = hygiene_stored(page)["products"]
    assert len(products) == 2, products
    body_id = next(p["id"] for p in products if p["name"] == "Body wash")
    assert next(p for p in products if p["name"] == "Body wash")["category"] == "body", products
    assert next(p for p in products if p["name"] == "Toothpaste")["category"] == "oral", products
    groups = page.evaluate(
        "() => [...document.querySelectorAll('.hygiene-group')].map(g => g.dataset.category)"
    )
    assert groups == ["body", "oral"], f"shelf grouping/order wrong: {groups}"
    assert page.locator("#hygiene-toolkit .pill", has_text="2 saved").count() == 1

    # The product can be reworded and moved to another category.
    item = page.locator(f'.hygiene-product[data-product-id="{body_id}"]')
    item.locator("summary", has_text="Edit product").click()
    item.locator('input[name="name"]').fill("Cedar wash bar")
    item.locator('select[name="category"]').select_option("fragrance")
    item.locator('textarea[name="note"]').fill("Cedar scent, paper wrap")
    item.locator('button[type="submit"]').click()
    wait_text(page, "Cedar scent, paper wrap")
    edited = hygiene_stored(page)["products"]
    assert next(p for p in edited if p["id"] == body_id)["name"] == "Cedar wash bar", edited
    assert next(p for p in edited if p["id"] == body_id)["category"] == "fragrance", edited
    groups = page.evaluate(
        "() => [...document.querySelectorAll('.hygiene-group')].map(g => g.dataset.category)"
    )
    assert groups == ["oral", "fragrance"], f"edited category must regroup the shelf: {groups}"

    # Shelf contents survive a reload.
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "2 products on the shelf · 8 routine steps · 0 low or due · 0 restocked.")
    open_hygiene(page)
    assert_text(page, "Cedar wash bar")
    assert_text(page, "Toothpaste")
    assert page.locator(".hygiene-group").count() == 2

    # Deleting the edited product persists across another reload.
    page.click(f'[data-action="hygiene-product-remove"][data-id="{body_id}"]')
    page.wait_for_timeout(160)
    assert len(hygiene_stored(page)["products"]) == 1, hygiene_stored(page)["products"]
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    open_hygiene(page)
    assert_text(page, "Toothpaste")
    body = page.locator("body").inner_text()
    assert "Cedar wash bar" not in body, "deleted product must not return after reload"
    assert page.locator('[data-action="hygiene-product-remove"]').count() == 1
    shot(page, "24-hygiene-toolkit-390.png")
    print("      shelf add, category grouping, edit/regroup and delete survived reload")


@scenario("Hygiene routines reword, reorder and replenishment states persist")
def test_hygiene_routines_replenish(page, context, errors):
    goto(page)
    setup(page)
    page.click('.tab[data-view="plan"]')
    visible(page, "#hygiene-toolkit")
    assert page.locator('#hygiene-toolkit [data-list="daily"] [data-routine-id]').count() == 4, "four seeded daily steps expected"
    assert page.locator('#hygiene-toolkit [data-list="weekly"] [data-routine-id]').count() == 4, "four seeded weekly steps expected"

    # Rewording a step saves on blur.
    page.fill("#hygiene-daily-text-daily-1", "Shower and wash hair")
    page.press("#hygiene-daily-text-daily-1", "Tab")
    page.wait_for_timeout(160)
    daily = hygiene_stored(page)["daily"]
    assert next(s for s in daily if s["id"] == "daily-1")["text"] == "Shower and wash hair", daily

    # A new daily step appends, then moves up twice.
    page.fill("#hygiene-daily-new", "Apply moisturiser after shower")
    page.click('[data-form="hygiene-routine"][data-list="daily"] button[type="submit"]')
    page.wait_for_timeout(200)
    daily = hygiene_stored(page)["daily"]
    assert len(daily) == 5, daily
    assert daily[-1]["text"] == "Apply moisturiser after shower", daily
    new_id = daily[-1]["id"]
    page.click(f'[data-action="hygiene-routine-up"][data-list="daily"][data-id="{new_id}"]')
    page.wait_for_timeout(160)
    page.click(f'[data-action="hygiene-routine-up"][data-list="daily"][data-id="{new_id}"]')
    page.wait_for_timeout(160)
    daily = hygiene_stored(page)["daily"]
    assert [s["id"] for s in daily].index(new_id) == 2, daily

    # A weekly step can be removed.
    page.click('[data-action="hygiene-routine-remove"][data-list="weekly"][data-id="weekly-4"]')
    page.wait_for_timeout(160)
    weekly = hygiene_stored(page)["weekly"]
    assert len(weekly) == 3 and all(s["id"] != "weekly-4" for s in weekly), weekly
    assert page.locator("#hygiene-toolkit .pill", has_text="8 steps").count() == 1

    # The restock list starts empty, then an added item starts low and can be restocked.
    assert_text(page, "No items tracked yet.")
    page.fill("#hygiene-replenish-name", "Deodorant")
    page.click('[data-form="hygiene-replenish"] button[type="submit"]')
    wait_text(page, "Deodorant")
    items = hygiene_stored(page)["replenish"]
    assert len(items) == 1 and items[0]["low"] is True and items[0]["done"] is False, items
    item_id = items[0]["id"]
    page.uncheck(f'[data-hygiene-low][data-id="{item_id}"]')
    page.wait_for_timeout(160)
    assert hygiene_stored(page)["replenish"][0]["low"] is False, hygiene_stored(page)["replenish"]
    page.check(f'[data-hygiene-restocked][data-id="{item_id}"]')
    page.wait_for_timeout(160)
    restocked = hygiene_stored(page)["replenish"][0]
    assert restocked["done"] is True and restocked["low"] is False, restocked

    # Routine edits and the restock mark survive a reload.
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "0 products on the shelf · 8 routine steps · 0 low or due · 1 restocked.")
    open_hygiene(page)
    assert page.input_value("#hygiene-daily-text-daily-1") == "Shower and wash hair"
    order = page.evaluate(
        "() => [...document.querySelectorAll('.hygiene-routine-list[data-list=\"daily\"] .hygiene-routine')].map(r => r.dataset.routineId)"
    )
    assert order.index(new_id) == 2, order
    assert page.locator('#hygiene-toolkit [data-list="weekly"] [data-routine-id]').count() == 3
    assert page.locator(f'[data-hygiene-restocked][data-id="{item_id}"]').is_checked()
    assert not page.locator(f'[data-hygiene-low][data-id="{item_id}"]').is_checked()

    # A second low item updates the Today line after reload.
    page.fill("#hygiene-replenish-name", "Razor blades")
    page.click('[data-form="hygiene-replenish"] button[type="submit"]')
    wait_text(page, "Razor blades")
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "0 products on the shelf · 8 routine steps · 1 low or due · 1 restocked.")
    print("      routine reword, add, reorder, remove and low/restocked flags survived reload")


@scenario("Today hygiene card reflects the toolkit and opens it")
def test_today_hygiene_entry(page, context, errors):
    goto(page)
    setup(page)
    visible(page, "#view-today")
    assert_text(page, "Hygiene tracker")
    assert_text(page, "0 products on the shelf · 8 routine steps · 0 low or due · 0 restocked.")
    order = page.evaluate(
        """() => {
            const cards = [...document.querySelectorAll('#today-content section.card')];
            return {
                diet: cards.findIndex(c => c.innerText.includes('Diet tracker')),
                hair: cards.findIndex(c => c.innerText.includes('Hair tracker')),
                training: cards.findIndex(c => c.innerText.includes('Training tracker')),
                skincare: cards.findIndex(c => c.innerText.includes('Skincare tracker')),
                hygiene: cards.findIndex(c => c.innerText.includes('Hygiene tracker')),
            };
        }"""
    )
    assert 0 <= order["diet"] < order["hair"] < order["training"] < order["skincare"] < order["hygiene"], (
        f"tracker card order wrong: {order}"
    )
    shot(page, "25-today-hygiene-card-390.png")

    open_hygiene(page)
    assert page.locator("#hygiene-daily-text-daily-1").is_visible()
    page.fill("#hygiene-product-name", "Nail clippers")
    page.select_option("#hygiene-product-category", "nails")
    page.click('[data-form="hygiene-product"] button[type="submit"]')
    wait_text(page, "Nail clippers")
    page.fill("#hygiene-replenish-name", "Shampoo")
    page.click('[data-form="hygiene-replenish"] button[type="submit"]')
    wait_text(page, "Shampoo")
    page.click('.tab[data-view="today"]')
    visible(page, "#view-today")
    assert_text(page, "1 product on the shelf · 8 routine steps · 1 low or due · 0 restocked.")

    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "1 product on the shelf · 8 routine steps · 1 low or due · 0 restocked.")
    print("      Today hygiene card mirrors the shelf and restock list and links into Plan")


@scenario("Fashion wardrobe gallery groups items by category and supports add, edit and delete")
def test_fashion_wardrobe(page, context, errors):
    goto(page)
    setup(page)
    page.click('.tab[data-view="plan"]')
    visible(page, "#fashion-toolkit")
    assert_text(page, "Your wardrobe, outfits and occasions")
    assert_text(page, "No wardrobe items saved yet.")
    assert page.locator(".fashion-group").count() == 0, "empty gallery must not invent categories"

    # An empty name is refused; real items save into their categories.
    page.click('[data-form="fashion-item"] button[type="submit"]')
    page.wait_for_timeout(160)
    assert page.locator("#fashion-item-error").is_visible(), "empty item name must be refused"
    add_fashion_item(page, "Navy overshirt", "outerwear", "Navy", "Structured shoulders, fits well")
    add_fashion_item(page, "White tee", "top", "White", "Mid-bicep sleeves")
    add_fashion_item(page, "Black jeans", "bottom", "Black", "Slim, slight break")

    wardrobe = fashion_stored(page)["wardrobe"]
    assert len(wardrobe) == 3, wardrobe
    assert next(i for i in wardrobe if i["name"] == "Navy overshirt")["category"] == "outerwear", wardrobe
    assert next(i for i in wardrobe if i["name"] == "White tee")["colour"] == "White", wardrobe
    groups = page.evaluate(
        "() => [...document.querySelectorAll('.fashion-group')].map(g => g.dataset.category)"
    )
    assert groups == ["top", "bottom", "outerwear"], f"gallery grouping/order wrong: {groups}"
    assert page.locator("#fashion-toolkit .pill", has_text="3 saved").count() == 1

    # A wardrobe item can be reworded without leaving its category.
    tee_id = next(i["id"] for i in wardrobe if i["name"] == "White tee")
    card = page.locator(f'.fashion-item[data-wardrobe-id="{tee_id}"]')
    card.locator("summary", has_text="Edit item").click()
    card.locator('input[name="name"]').fill("Grey tee")
    card.locator('input[name="colour"]').fill("Grey")
    card.locator('textarea[name="note"]').fill("Mid-bicep sleeves, slightly faded")
    card.locator('button[type="submit"]').click()
    wait_text(page, "Grey tee")
    edited = fashion_stored(page)["wardrobe"]
    assert next(i for i in edited if i["id"] == tee_id)["name"] == "Grey tee", edited
    assert next(i for i in edited if i["id"] == tee_id)["colour"] == "Grey", edited

    # Deleting an item persists across a reload.
    jeans_id = next(i["id"] for i in edited if i["name"] == "Black jeans")
    page.click(f'[data-action="fashion-item-remove"][data-id="{jeans_id}"]')
    page.wait_for_timeout(160)
    assert len(fashion_stored(page)["wardrobe"]) == 2, fashion_stored(page)["wardrobe"]
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "2 wardrobe items · 0 saved outfits · 0 occasions covered.")
    open_fashion(page)
    assert_text(page, "Navy overshirt")
    assert_text(page, "Grey tee")
    body = page.locator("body").inner_text()
    assert "Black jeans" not in body, "deleted wardrobe item must not return after reload"
    assert page.locator('[data-action="fashion-item-remove"]').count() == 2
    shot(page, "26-fashion-wardrobe-390.png")
    print("      wardrobe add, category gallery, edit and delete survived reload")


@scenario("Fashion outfit builder saves occasion outfits and follows wardrobe deletions")
def test_fashion_outfits(page, context, errors):
    goto(page)
    setup(page)
    page.click('.tab[data-view="plan"]')
    visible(page, "#fashion-toolkit")
    assert_text(page, "No pieces to choose yet.")

    add_fashion_item(page, "White tee", "top", "White")
    add_fashion_item(page, "Black jeans", "bottom", "Black")
    add_fashion_item(page, "White sneakers", "shoes", "White")
    wardrobe = fashion_stored(page)["wardrobe"]
    ids = {item["name"]: item["id"] for item in wardrobe}
    visible(page, '[data-form="fashion-outfit"]')

    # A nameless outfit with no pieces is refused.
    page.click('[data-form="fashion-outfit"] button[type="submit"]')
    page.wait_for_timeout(160)
    assert page.locator("#fashion-outfit-error").is_visible(), "empty outfit must be refused"

    # Build a smart-casual outfit from three wardrobe pieces.
    page.fill("#fashion-outfit-name", "Friday drinks")
    page.select_option("#fashion-outfit-occasion", "smart")
    page.select_option("#fashion-piece-top", ids["White tee"])
    page.select_option("#fashion-piece-bottom", ids["Black jeans"])
    page.select_option("#fashion-piece-shoes", ids["White sneakers"])
    page.click('[data-form="fashion-outfit"] button[type="submit"]')
    wait_text(page, "Friday drinks")
    outfits = fashion_stored(page)["outfits"]
    assert len(outfits) == 1, outfits
    assert outfits[0]["occasion"] == "smart", outfits
    assert len(outfits[0]["itemIds"]) == 3, outfits
    assert set(outfits[0]["itemIds"]) == {ids["White tee"], ids["Black jeans"], ids["White sneakers"]}, outfits

    page.click('.tab[data-view="today"]')
    visible(page, "#view-today")
    assert_text(page, "3 wardrobe items · 1 saved outfit · 1 occasion covered.")
    open_fashion(page)
    assert_text(page, "Smart casual")
    assert_text(page, "Top: White tee")
    assert_text(page, "Shoes: White sneakers")

    # A second outfit covers a different occasion.
    page.fill("#fashion-outfit-name", "Home fit")
    page.select_option("#fashion-outfit-occasion", "everyday")
    page.select_option("#fashion-piece-top", ids["White tee"])
    page.click('[data-form="fashion-outfit"] button[type="submit"]')
    wait_text(page, "Home fit")
    outfits = fashion_stored(page)["outfits"]
    assert len(outfits) == 2, outfits
    assert {o["occasion"] for o in outfits} == {"smart", "everyday"}, outfits

    # Both outfits and the occasion count survive a reload.
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "3 wardrobe items · 2 saved outfits · 2 occasions covered.")
    open_fashion(page)
    assert_text(page, "Friday drinks")
    assert_text(page, "Home fit")

    # Deleting a wardrobe piece removes it from saved outfits without deleting them.
    friday_id = next(o["id"] for o in outfits if o["name"] == "Friday drinks")
    home_id = next(o["id"] for o in outfits if o["name"] == "Home fit")
    page.click(f'[data-action="fashion-item-remove"][data-id="{ids["White sneakers"]}"]')
    page.wait_for_timeout(200)
    outfits = fashion_stored(page)["outfits"]
    friday = next(o for o in outfits if o["id"] == friday_id)
    assert ids["White sneakers"] not in friday["itemIds"], friday
    assert len(friday["itemIds"]) == 2, friday
    assert page.locator(f'.fashion-outfit[data-outfit-id="{friday_id}"] .pill', has_text="2 pieces").count() == 1

    # The saved collection persists after deleting one outfit.
    page.click(f'[data-action="fashion-outfit-remove"][data-id="{home_id}"]')
    page.wait_for_timeout(160)
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "2 wardrobe items · 1 saved outfit · 1 occasion covered.")
    open_fashion(page)
    body = page.locator("body").inner_text()
    assert "Home fit" not in body, "deleted outfit must not return after reload"
    assert_text(page, "Friday drinks")
    print("      outfit builder, occasion labels, saved collection and wardrobe cleanup survived reload")


@scenario("Today fashion card reflects the toolkit and opens it")
def test_today_fashion_entry(page, context, errors):
    goto(page)
    setup(page)
    visible(page, "#view-today")
    assert_text(page, "Fashion tracker")
    assert_text(page, "0 wardrobe items · 0 saved outfits · 0 occasions covered.")
    order = page.evaluate(
        """() => {
            const cards = [...document.querySelectorAll('#today-content section.card')];
            return {
                diet: cards.findIndex(c => c.innerText.includes('Diet tracker')),
                hair: cards.findIndex(c => c.innerText.includes('Hair tracker')),
                training: cards.findIndex(c => c.innerText.includes('Training tracker')),
                skincare: cards.findIndex(c => c.innerText.includes('Skincare tracker')),
                hygiene: cards.findIndex(c => c.innerText.includes('Hygiene tracker')),
                fashion: cards.findIndex(c => c.innerText.includes('Fashion tracker')),
            };
        }"""
    )
    assert 0 <= order["diet"] < order["hair"] < order["training"] < order["skincare"] < order["hygiene"] < order["fashion"], (
        f"tracker card order wrong: {order}"
    )
    shot(page, "27-today-fashion-card-390.png")

    open_fashion(page)
    assert page.locator("#fashion-item-name").is_visible()
    add_fashion_item(page, "Beige chinos", "bottom", "Beige")
    chinos_id = fashion_stored(page)["wardrobe"][0]["id"]
    page.fill("#fashion-outfit-name", "Weekend")
    page.select_option("#fashion-outfit-occasion", "everyday")
    page.select_option("#fashion-piece-bottom", chinos_id)
    page.click('[data-form="fashion-outfit"] button[type="submit"]')
    wait_text(page, "Weekend")

    page.click('.tab[data-view="today"]')
    visible(page, "#view-today")
    assert_text(page, "1 wardrobe item · 1 saved outfit · 1 occasion covered.")
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "1 wardrobe item · 1 saved outfit · 1 occasion covered.")
    print("      Today fashion card mirrors the wardrobe and saved outfits and links into Plan")


@scenario("Puberty glossary seeds plain-language terms and supports add, edit and delete")
def test_puberty_glossary(page, context, errors):
    goto(page)
    setup(page)
    visible(page, "#view-today")
    assert_text(page, "12 glossary terms · 0 of 5 resources read · 0 open questions.")
    open_puberty(page)
    assert_text(page, "Your private education notebook")
    assert_text(page, "does not give treatment")
    assert_text(page, "The stage of life when the body matures")
    assert page.locator(".puberty-term").count() == 12, page.locator(".puberty-term").count()

    page.click('[data-form="puberty-term"] button[type="submit"]')
    page.wait_for_timeout(160)
    assert page.locator("#puberty-term-error").is_visible(), "empty glossary term must be refused"

    page.fill("#puberty-term-name", "Growth plate")
    page.fill("#puberty-term-definition", "An area of cartilage near the ends of long bones where growth in length happens.")
    page.click('[data-form="puberty-term"] button[type="submit"]')
    wait_text(page, "Growth plate")
    terms = puberty_stored(page)["terms"]
    assert len(terms) == 13, terms
    added = next(term for term in terms if term["term"] == "Growth plate")
    assert added["definition"].startswith("An area of cartilage"), added

    card = page.locator(f'.puberty-term[data-term-id="{added["id"]}"]')
    card.locator("summary", has_text="Edit term").click()
    card.locator('input[name="term"]').fill("Growth plates")
    card.locator('textarea[name="definition"]').fill("Cartilage regions at the ends of long bones where lengthwise growth happens.")
    card.locator('button[type="submit"]').click()
    wait_text(page, "Growth plates")
    edited = next(term for term in puberty_stored(page)["terms"] if term["id"] == added["id"])
    assert edited["term"] == "Growth plates", edited
    assert edited["definition"].startswith("Cartilage regions"), edited

    consent = next(term for term in puberty_stored(page)["terms"] if term["term"] == "Consent")
    page.click(f'[data-action="puberty-term-remove"][data-id="{consent["id"]}"]')
    page.wait_for_timeout(160)
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "12 glossary terms · 0 of 5 resources read · 0 open questions.")
    open_puberty(page)
    assert_text(page, "Growth plates")
    assert page.locator(f'[data-term-id="{consent["id"]}"]').count() == 0, "deleted glossary term must not return"
    assert page.locator(".puberty-term").count() == 12
    shot(page, "28-puberty-glossary-390.png")
    print("      glossary add, edit and delete survived reload")


@scenario("Puberty trusted-resource list validates links, tracks reading and persists")
def test_puberty_resources(page, context, errors):
    goto(page)
    setup(page)
    open_puberty(page)
    assert_text(page, "Trusted-resource reading list")
    initial_ids = page.eval_on_selector_all(
        "#puberty-resources .puberty-resource",
        "els => els.map(el => el.dataset.resourceId)",
    )
    assert len(initial_ids) == 5, initial_ids
    links = page.eval_on_selector_all(
        "#puberty-resources a[href]",
        "els => els.map(a => ({href: a.href, target: a.target, rel: a.rel}))",
    )
    assert len(links) == 5, links
    assert all(link["href"].startswith("https://") for link in links), links
    assert all(link["target"] == "_blank" for link in links), links
    assert all("noopener" in link["rel"] and "noreferrer" in link["rel"] for link in links), links
    assert page.locator("#puberty-toolkit script, #puberty-toolkit iframe, #puberty-toolkit img").count() == 0

    page.fill("#puberty-resource-title", "Bad link")
    page.fill("#puberty-resource-publisher", "Example")
    page.fill("#puberty-resource-url", "javascript:alert(1)")
    page.click('[data-form="puberty-resource"] button[type="submit"]')
    page.wait_for_timeout(160)
    assert page.locator("#puberty-resource-error").is_visible(), "non-http link must be refused"
    assert page.locator(".puberty-resource").count() == 5, "invalid resource must not be added"

    page.fill("#puberty-resource-title", "Puberty advice")
    page.fill("#puberty-resource-publisher", "Health Navigator NZ")
    page.fill("#puberty-resource-url", "https://www.healthnavigator.org.nz/health-a-z/p/puberty/")
    page.fill("#puberty-resource-note", "Local public health overview.")
    page.click('[data-form="puberty-resource"] button[type="submit"]')
    wait_text(page, "Puberty advice")
    resources = puberty_stored(page)["resources"]
    assert len(resources) == 6, resources
    added = next(resource for resource in resources if resource["title"] == "Puberty advice")
    assert added["url"].startswith("https://www.healthnavigator.org.nz/"), added
    assert added["read"] is False, added

    first_id = initial_ids[0]
    page.check(f'[data-puberty-resource-read][data-id="{first_id}"]')
    page.wait_for_timeout(200)
    assert next(resource for resource in puberty_stored(page)["resources"] if resource["id"] == first_id)["read"] is True
    assert_text(page, "1 of 6 read")

    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "12 glossary terms · 1 of 6 resources read · 0 open questions.")
    open_puberty(page)
    assert page.locator(f'[data-puberty-resource-read][data-id="{first_id}"]').is_checked(), "read mark must persist"
    page.click(f'[data-action="puberty-resource-remove"][data-id="{added["id"]}"]')
    page.wait_for_timeout(160)
    assert len(puberty_stored(page)["resources"]) == 5, puberty_stored(page)["resources"]
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    open_puberty(page)
    body = page.locator("body").inner_text()
    assert "Puberty advice" not in body, "deleted resource must not return after reload"
    shot(page, "29-puberty-resources-390.png")
    print("      resource validation, read mark and delete survived reload")


@scenario("Puberty question notebook stores, edits, tracks status and persists")
def test_puberty_questions(page, context, errors):
    goto(page)
    setup(page)
    open_puberty(page)
    assert_text(page, "Questions for a professional")
    assert_text(page, "No questions saved yet.")
    assert_text(page, "does not answer it")
    assert page.locator(".puberty-question").count() == 0, "question notebook must start empty"

    page.click('[data-form="puberty-question"] button[type="submit"]')
    page.wait_for_timeout(160)
    assert page.locator("#puberty-question-error").is_visible(), "empty question must be refused"

    page.fill("#puberty-question-text", "What changes are typical at my age?")
    page.select_option("#puberty-question-professional", "gp")
    page.fill("#puberty-question-note", "I want to understand timing, not ask for treatment.")
    page.click('[data-form="puberty-question"] button[type="submit"]')
    wait_text(page, "What changes are typical at my age?")
    questions = puberty_stored(page)["questions"]
    assert len(questions) == 1, questions
    question = questions[0]
    assert question["professional"] == "gp", question
    assert question["status"] == "open", question
    assert question["note"] == "I want to understand timing, not ask for treatment.", question

    page.select_option(f'[data-puberty-question-status][data-id="{question["id"]}"]', "asked")
    page.wait_for_timeout(200)
    assert puberty_stored(page)["questions"][0]["status"] == "asked", puberty_stored(page)["questions"]

    card = page.locator(f'.puberty-question[data-question-id="{question["id"]}"]')
    card.locator("summary", has_text="Edit question").click()
    card.locator('textarea[name="text"]').fill("What changes are typical between 12 and 16?")
    card.locator('select[name="professional"]').select_option("nurse")
    card.locator('textarea[name="note"]').fill("I want to compare timing, not request treatment.")
    card.locator('button[type="submit"]').click()
    wait_text(page, "What changes are typical between 12 and 16?")
    edited = puberty_stored(page)["questions"][0]
    assert edited["text"].startswith("What changes are typical between"), edited
    assert edited["professional"] == "nurse", edited
    assert edited["status"] == "asked", edited

    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "12 glossary terms · 0 of 5 resources read · 0 open questions.")
    open_puberty(page)
    assert_text(page, "What changes are typical between 12 and 16?")
    assert_text(page, "Nurse")
    select = page.locator(f'[data-puberty-question-status][data-id="{question["id"]}"]')
    assert select.input_value() == "asked", select.input_value()

    select.select_option("answered")
    page.wait_for_timeout(200)
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    open_puberty(page)
    assert page.locator(f'[data-puberty-question-status][data-id="{question["id"]}"]').input_value() == "answered"
    page.click(f'[data-action="puberty-question-remove"][data-id="{question["id"]}"]')
    page.wait_for_timeout(160)
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    open_puberty(page)
    assert_text(page, "No questions saved yet.")
    assert page.locator(".puberty-question").count() == 0, "deleted question must not return"
    shot(page, "30-puberty-questions-390.png")
    print("      question add, edit, status changes and delete survived reload")


@scenario("Puberty notebook is browser-local, exported and removed with all data")
def test_puberty_privacy_export_delete(page, context, errors):
    goto(page)
    setup(page)
    open_puberty(page)
    assert_text(page, "Saved in this browser only")
    assert_text(page, "nothing is sent anywhere")

    page.fill("#puberty-term-name", "Puberty block")
    page.fill("#puberty-term-definition", "A private note about timing.")
    page.click('[data-form="puberty-term"] button[type="submit"]')
    wait_text(page, "Puberty block")
    page.fill("#puberty-question-text", "Is my timing within the usual range?")
    page.click('[data-form="puberty-question"] button[type="submit"]')
    wait_text(page, "Is my timing within the usual range?")
    page.fill("#puberty-resource-title", "Private source")
    page.fill("#puberty-resource-url", "https://example.org/puberty")
    page.click('[data-form="puberty-resource"] button[type="submit"]')
    wait_text(page, "Private source")

    stored = puberty_stored(page)
    assert len(stored["terms"]) == 13, stored["terms"]
    assert len(stored["questions"]) == 1, stored["questions"]
    assert len(stored["resources"]) == 6, stored["resources"]
    assert page.locator("#puberty-toolkit script, #puberty-toolkit iframe, #puberty-toolkit img").count() == 0

    page.click("#settings-btn")
    visible(page, "#view-settings")
    with page.expect_download() as download_info:
        page.click('[data-action="export-all"]')
    download = download_info.value
    tmp = SHOTS / "exported-puberty.json"
    download.save_as(str(tmp))
    exported = json.loads(tmp.read_text(encoding="utf-8"))["puberty"]
    assert exported["terms"][-1]["term"] == "Puberty block", exported["terms"][-1]
    assert exported["questions"][0]["text"] == "Is my timing within the usual range?", exported["questions"]
    assert exported["resources"][-1]["title"] == "Private source", exported["resources"][-1]

    page.click('[data-action="delete-all"]')
    visible(page, '[data-action="delete-all-confirm"]')
    page.click('[data-action="delete-all-confirm"]')
    visible(page, "#view-today")
    assert_text(page, "Setup unfinished")
    assert page.evaluate(f"localStorage.getItem('{PUBERTY_KEY}')") is None, "delete-all must remove the puberty key"
    page.click('.tab[data-view="plan"]')
    visible(page, "#puberty-toolkit")
    assert page.locator(".puberty-term").count() == 12
    assert page.locator(".puberty-resource").count() == 5
    assert page.locator(".puberty-question").count() == 0
    assert_text(page, "No questions saved yet.")
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-setup")
    assert_text(page, "How old are you?")
    page.click('.tab[data-view="plan"]')
    visible(page, "#puberty-toolkit")
    assert page.locator(".puberty-term").count() == 12
    print("      notebook exported with all data and delete-all removed its storage key")


@scenario("Today puberty card reflects the notebook and opens it")
def test_today_puberty_entry(page, context, errors):
    goto(page)
    setup(page)
    visible(page, "#view-today")
    assert_text(page, "Puberty notebook")
    assert_text(page, "12 glossary terms · 0 of 5 resources read · 0 open questions.")
    order = page.evaluate(
        """() => {
            const cards = [...document.querySelectorAll('#today-content section.card')];
            return {
                diet: cards.findIndex(c => c.innerText.includes('Diet tracker')),
                hair: cards.findIndex(c => c.innerText.includes('Hair tracker')),
                training: cards.findIndex(c => c.innerText.includes('Training tracker')),
                skincare: cards.findIndex(c => c.innerText.includes('Skincare tracker')),
                hygiene: cards.findIndex(c => c.innerText.includes('Hygiene tracker')),
                fashion: cards.findIndex(c => c.innerText.includes('Fashion tracker')),
                puberty: cards.findIndex(c => c.innerText.includes('Puberty notebook')),
            };
        }"""
    )
    assert 0 <= order["diet"] < order["hair"] < order["training"] < order["skincare"] < order["hygiene"] < order["fashion"] < order["puberty"], (
        f"tracker card order wrong: {order}"
    )
    shot(page, "31-today-puberty-card-390.png")

    open_puberty(page)
    assert page.locator("#puberty-term-name").is_visible()
    page.fill("#puberty-question-text", "How do I know what is typical?")
    page.click('[data-form="puberty-question"] button[type="submit"]')
    wait_text(page, "How do I know what is typical?")
    page.click('.tab[data-view="today"]')
    visible(page, "#view-today")
    assert_text(page, "12 glossary terms · 0 of 5 resources read · 1 open question.")
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "12 glossary terms · 0 of 5 resources read · 1 open question.")
    print("      Today puberty card mirrors the notebook and links into Plan")


@scenario("Pharmacology notes, glossary and clinician questions are editable, deletable and persist")
def test_pharmacology_organizer(page, context, errors):
    goto(page)
    setup(page)
    visible(page, "#view-today")
    assert_text(page, "Pharmacology reference organizer")
    assert_text(page, "0 class notes · 12 glossary terms · 0 open questions · 5 source links.")
    open_pharmacology(page)
    assert_text(page, "study organizer")
    assert_text(page, "not medical advice")
    assert_text(page, "does not record doses")
    assert page.locator("#pharmacology-toolkit script, #pharmacology-toolkit iframe, #pharmacology-toolkit img").count() == 0
    assert page.locator(".pharmacology-source").count() == 5, page.locator(".pharmacology-source").count()
    links = page.eval_on_selector_all(
        "#pharmacology-sources a[href]",
        "els => els.map(a => ({href: a.href, target: a.target, rel: a.rel}))",
    )
    assert len(links) == 5, links
    assert all(link["href"].startswith("https://") for link in links), links
    assert all(link["target"] == "_blank" for link in links), links
    assert all("noopener" in link["rel"] and "noreferrer" in link["rel"] for link in links), links
    assert_text(page, "No class notes yet")

    page.click('[data-form="pharmacology-note"] button[type="submit"]')
    page.wait_for_timeout(160)
    assert page.locator("#pharm-note-error").is_visible(), "empty class note must be refused"

    page.fill("#pharm-note-title", "My dose")
    page.fill("#pharm-note-body", "Take 20 mg twice daily and repeat every 8 hours.")
    page.click('[data-form="pharmacology-note"] button[type="submit"]')
    page.wait_for_timeout(160)
    assert page.locator("#pharm-note-error").is_visible(), "dose-like content must be refused"
    assert "does not record doses" in page.locator("#pharm-note-error").inner_text().lower()
    assert page.locator(".pharmacology-note").count() == 0, "refused note must not be stored"

    page.fill("#pharm-note-title", "Pharmacokinetics overview")
    page.fill("#pharm-note-body", "Absorption, distribution, metabolism and excretion describe how a substance moves through the body over time.")
    page.click('[data-form="pharmacology-note"] button[type="submit"]')
    wait_text(page, "Pharmacokinetics overview")
    notes = pharmacology_stored(page)["notes"]
    assert len(notes) == 1, notes
    note = notes[0]
    assert note["title"] == "Pharmacokinetics overview", note
    assert note["body"].startswith("Absorption, distribution"), note

    card = page.locator(f'.pharmacology-note[data-note-id="{note["id"]}"]')
    card.locator("summary", has_text="Edit note").click()
    card.locator('input[name="title"]').fill("Pharmacokinetics and half-life")
    card.locator('textarea[name="body"]').fill("Half-life is the time it takes for the amount of a substance in the body to reduce by half.")
    card.locator('button[type="submit"]').click()
    wait_text(page, "Pharmacokinetics and half-life")
    edited = next(entry for entry in pharmacology_stored(page)["notes"] if entry["id"] == note["id"])
    assert edited["title"] == "Pharmacokinetics and half-life", edited
    assert edited["body"].startswith("Half-life is the time"), edited

    assert page.locator(".pharmacology-term").count() == 12, page.locator(".pharmacology-term").count()
    page.fill("#pharm-term-name", "First-pass effect")
    page.fill("#pharm-term-definition", "The amount of an ingested substance that is processed by the liver before it reaches the rest of the body.")
    page.click('[data-form="pharmacology-term"] button[type="submit"]')
    wait_text(page, "First-pass effect")
    terms = pharmacology_stored(page)["terms"]
    assert len(terms) == 13, terms
    added_term = next(term for term in terms if term["term"] == "First-pass effect")
    term_card = page.locator(f'.pharmacology-term[data-term-id="{added_term["id"]}"]')
    term_card.locator("summary", has_text="Edit term").click()
    term_card.locator('input[name="term"]').fill("First-pass metabolism")
    term_card.locator('textarea[name="definition"]').fill("How much of an ingested substance is processed by the liver before it reaches the rest of the body.")
    term_card.locator('button[type="submit"]').click()
    wait_text(page, "First-pass metabolism")
    edited_term = next(term for term in pharmacology_stored(page)["terms"] if term["id"] == added_term["id"])
    assert edited_term["term"] == "First-pass metabolism", edited_term
    page.click(f'[data-action="pharmacology-term-remove"][data-id="{added_term["id"]}"]')
    page.wait_for_timeout(160)
    assert len(pharmacology_stored(page)["terms"]) == 12, pharmacology_stored(page)["terms"]

    withdrawal = next(term for term in pharmacology_stored(page)["terms"] if term["term"] == "Withdrawal")
    page.click(f'[data-action="pharmacology-term-remove"][data-id="{withdrawal["id"]}"]')
    page.wait_for_timeout(160)
    assert len(pharmacology_stored(page)["terms"]) == 11, pharmacology_stored(page)["terms"]

    assert page.locator(".pharmacology-question").count() == 0, "question list must start empty"
    page.click('[data-form="pharmacology-question"] button[type="submit"]')
    page.wait_for_timeout(160)
    assert page.locator("#pharm-question-error").is_visible(), "empty question must be refused"

    page.fill("#pharm-question-text", "What should I understand before asking a pharmacist about a medicine?")
    page.select_option("#pharm-question-professional", "pharmacist")
    page.fill("#pharm-question-note", "General question for a routine appointment.")
    page.click('[data-form="pharmacology-question"] button[type="submit"]')
    wait_text(page, "What should I understand before asking a pharmacist")
    questions = pharmacology_stored(page)["questions"]
    assert len(questions) == 1, questions
    question = questions[0]
    assert question["professional"] == "pharmacist", question
    assert question["status"] == "open", question

    page.select_option(f'[data-pharmacology-question-status][data-id="{question["id"]}"]', "asked")
    page.wait_for_timeout(200)
    assert pharmacology_stored(page)["questions"][0]["status"] == "asked", pharmacology_stored(page)["questions"]

    question_card = page.locator(f'.pharmacology-question[data-question-id="{question["id"]}"]')
    question_card.locator("summary", has_text="Edit question").click()
    question_card.locator('textarea[name="text"]').fill("How are medicines reviewed before they are made available?")
    question_card.locator('select[name="professional"]').select_option("nurse")
    question_card.locator('textarea[name="note"]').fill("Ask at a routine appointment; not about my own health.")
    question_card.locator('button[type="submit"]').click()
    wait_text(page, "How are medicines reviewed before they are made available?")
    edited_question = next(entry for entry in pharmacology_stored(page)["questions"] if entry["id"] == question["id"])
    assert edited_question["professional"] == "nurse", edited_question
    assert edited_question["status"] == "asked", edited_question

    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "1 class note · 11 glossary terms · 0 open questions · 5 source links.")
    open_pharmacology(page)
    assert_text(page, "Pharmacokinetics and half-life")
    assert_text(page, "How are medicines reviewed before they are made available?")
    assert page.locator(f'[data-pharmacology-question-status][data-id="{question["id"]}"]').input_value() == "asked"
    assert page.locator(".pharmacology-term").count() == 11, "deleted starter term must stay deleted after reload"
    assert page.locator(".pharmacology-term", has_text="Withdrawal").count() == 0
    shot_scrolled(page, "34-pharmacology-organizer-390.png", "#pharmacology-notes")

    page.click(f'[data-action="pharmacology-note-remove"][data-id="{note["id"]}"]')
    page.wait_for_timeout(160)
    page.click(f'[data-action="pharmacology-question-remove"][data-id="{question["id"]}"]')
    page.wait_for_timeout(160)
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "0 class notes · 11 glossary terms · 0 open questions · 5 source links.")
    open_pharmacology(page)
    assert_text(page, "No class notes yet")
    assert_text(page, "No questions saved yet")
    assert page.locator(".pharmacology-note").count() == 0, "deleted note must not return"
    assert page.locator(".pharmacology-question").count() == 0, "deleted question must not return"
    print("      note, glossary and clinician question add/edit/delete all survived reload")


@scenario("Pharmacology entry points work from Today and from a cold #pharmacology link")
def test_pharmacology_entry_points(page, context, errors):
    goto(page)
    setup(page)
    visible(page, "#view-today")
    assert_text(page, "Pharmacology reference organizer")
    page.locator('[data-action="open-pharmacology"]').first.click()
    visible(page, "#view-plan")
    visible(page, "#pharmacology-toolkit")
    assert page.locator("#pharm-note-title").is_visible()

    page.goto(BASE + "#pharmacology", wait_until="domcontentloaded")
    visible(page, "#pharmacology-toolkit")
    assert page.is_visible("#view-plan")

    page.reload(wait_until="domcontentloaded")
    visible(page, "#pharmacology-toolkit")
    assert page.is_visible("#view-plan")
    assert page.locator(".pharmacology-note").count() == 0
    shot_scrolled(page, "35-pharmacology-entry-390.png", "#pharmacology-toolkit")

    # A cold entry without setup must not bypass setup. The labelled sample
    # profile completes setup and then honours the pending #pharmacology link.
    page.evaluate("() => localStorage.clear()")
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-setup")
    assert page.locator("#pharmacology-toolkit").count() == 0, "deep link must not bypass setup"
    page.click("#setup-load-sample")
    visible(page, "#pharmacology-toolkit")
    assert page.is_visible("#view-plan")
    assert stored(page)["sampleProfile"] is True
    assert page.locator(".pharmacology-note").count() == 0, "sample profile must not invent notes"
    assert page.locator(".pharmacology-question").count() == 0, "sample profile must not invent questions"
    print("      Today button, cold/reload #pharmacology and setup-respecting sample entry all opened the organizer")


@scenario("Pharmacology build is additive: existing goals, photos and progress survive")
def test_pharmacology_additive_state(page, context, errors):
    goto(page)
    seed_state = {
        "version": 1,
        "setup": {
            "completed": True, "step": 4, "ageBand": "18+", "priorities": ["skin"],
            "budget": "60", "noCost": False, "city": "Wellington", "minutes": 10,
            "bestTime": "evening", "timezone": "Pacific/Auckland",
        },
        "settings": {"units": "metric", "aiConsent": False},
        "face": {
            "results": [{
                "key": "skin", "name": "Existing sample focus",
                "visible": "Synthetic sample text kept from before this build.",
                "why": "It proves existing photo results survived.",
                "action": "Keep the existing record.",
                "actionShort": "Keep existing record",
                "pro": "Ask a pharmacist if needed.", "proType": "Pharmacist",
            }],
            "samplePhoto": True, "analysedAt": "2026-12-01T00:00:00.000Z", "skippedAt": None,
        },
        "plan": {
            "status": "confirmed",
            "actions": [{
                "id": "action-keep", "title": "Keep this action",
                "why": "Existing plan must survive the pharmacology build.",
                "day": "Mon", "status": "active",
            }],
            "createdAt": "2026-12-01T00:00:00.000Z", "confirmedAt": "2026-12-01T00:00:00.000Z",
        },
        "completions": {"2026-12-14": ["action-keep"]},
        "checkins": [{"id": "checkin-keep", "date": "2026-12-14", "did": "Existing progress", "felt": "Saved"}],
        "sampleProfile": False,
    }
    seed_puberty = {
        "version": 1,
        "terms": [{"id": "puberty-term-custom", "term": "Custom existing term", "definition": "An existing notebook entry."}],
        "resources": [],
        "questions": [],
    }
    page.evaluate(
        "([key, state, pkey, puberty]) => { localStorage.setItem(key, JSON.stringify(state)); localStorage.setItem(pkey, JSON.stringify(puberty)); }",
        [KEY, seed_state, PUBERTY_KEY, seed_puberty],
    )
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "Keep this action")
    page.click('.tab[data-view="face"]')
    visible(page, "#view-face")
    assert_text(page, "Existing sample focus")
    page.click('.tab[data-view="plan"]')
    visible(page, "#view-plan")
    assert_text(page, "Keep this action")
    page.click('.tab[data-view="progress"]')
    visible(page, "#view-progress")
    assert_text(page, "Existing progress")
    page.click('.tab[data-view="today"]')
    visible(page, "#view-today")
    page.click('[data-action="open-puberty"]')
    visible(page, "#puberty-toolkit")
    assert_text(page, "Custom existing term")
    page.click('.tab[data-view="today"]')
    visible(page, "#view-today")

    before_state = page.evaluate(f"() => localStorage.getItem('{KEY}')")
    before_puberty = page.evaluate(f"() => localStorage.getItem('{PUBERTY_KEY}')")
    open_pharmacology(page)
    page.fill("#pharm-note-title", "Additive state note")
    page.fill("#pharm-note-body", "Class notes live in a separate local key and leave the existing plan alone.")
    page.click('[data-form="pharmacology-note"] button[type="submit"]')
    wait_text(page, "Additive state note")
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    after_state = page.evaluate(f"() => localStorage.getItem('{KEY}')")
    after_puberty = page.evaluate(f"() => localStorage.getItem('{PUBERTY_KEY}')")
    assert after_state == before_state, "existing primary state must be byte-identical after pharmacology writes"
    assert after_puberty == before_puberty, "the existing puberty notebook must be untouched"
    saved = stored(page)
    assert saved["plan"]["actions"][0]["title"] == "Keep this action", saved["plan"]
    assert saved["completions"]["2026-12-14"] == ["action-keep"], saved["completions"]
    assert saved["checkins"][0]["did"] == "Existing progress", saved["checkins"]
    assert saved["face"]["results"][0]["name"] == "Existing sample focus", saved["face"]
    assert page.evaluate(f"() => JSON.parse(localStorage.getItem('{PHARMACOLOGY_KEY}')).notes.length") == 1
    print("      primary state, sample photo results and progress stayed byte-identical")


@scenario("Endocrinology toolkit: searchable glossary, sourced flashcards and clinician questions")
def test_endocrinology_toolkit(page, context, errors):
    page.set_default_timeout(8000)
    goto(page)
    setup(page)
    visible(page, "#view-today")
    assert_text(page, "Endocrinology study toolkit")
    assert_text(page, "12 glossary terms · 10 concept flashcards · 0 open questions · 5 source links.")
    open_endocrinology(page)
    assert_text(page, "general physiology")
    assert_text(page, "not medical advice")
    assert_text(page, "does not diagnose")
    assert page.locator("#endocrinology-toolkit script, #endocrinology-toolkit iframe, #endocrinology-toolkit img").count() == 0
    assert page.locator(".endocrinology-source").count() == 5, page.locator(".endocrinology-source").count()
    links = page.eval_on_selector_all(
        "#endocrinology-sources a[href]",
        "els => els.map(a => ({href: a.href, target: a.target, rel: a.rel}))",
    )
    assert len(links) == 5, links
    assert all(link["href"].startswith("https://") for link in links), links
    assert all(link["target"] == "_blank" for link in links), links
    assert all("noopener" in link["rel"] and "noreferrer" in link["rel"] for link in links), links
    assert page.locator(".endocrinology-term").count() == 12, page.locator(".endocrinology-term").count()

    # Search filters the glossary and keeps the caret in the search field.
    search = page.locator("#endo-term-search")
    search.fill("feedback")
    page.wait_for_timeout(180)
    assert page.locator(".endocrinology-term:visible").count() == 2, page.locator(".endocrinology-term:visible").count()
    assert page.evaluate("() => document.activeElement && document.activeElement.id") == "endo-term-search"
    assert_text(page, "Showing 2 of 12 matching terms.")
    assert page.locator("#endo-search-empty").is_hidden()
    search.fill("no such term")
    page.wait_for_timeout(180)
    assert page.locator(".endocrinology-term:visible").count() == 0
    assert page.locator("#endo-search-empty").is_visible()
    search.fill("")
    page.wait_for_timeout(180)
    assert page.locator(".endocrinology-term:visible").count() == 12
    assert page.locator("#endo-search-empty").is_hidden()

    # Flashcards show the prompt first, reveal on demand and reset when moving.
    assert_text(page, "Card 1 of 10")
    first_prompt = page.locator("#endo-card-prompt").inner_text()
    assert page.locator("#endo-card-answer").count() == 0, "answer must stay out of the DOM before reveal"
    page.click('[data-action="endo-card-reveal"]')
    visible(page, "#endo-card-answer")
    answer = page.locator("#endo-card-answer").inner_text()
    assert answer.strip(), answer
    assert page.locator("#endo-card-answer a[href^='https://']").count() == 1, "revealed answer must show its source"
    page.click('[data-action="endo-card-reveal"]')
    assert page.locator("#endo-card-answer").count() == 0, "hide-answer must remove the answer"
    page.click('[data-action="endo-card-next"]')
    assert page.locator("#endo-card-prompt").inner_text() != first_prompt
    assert page.locator("#endo-card-answer").count() == 0, "moving cards must reset the reveal"
    page.click('[data-action="endo-card-prev"]')
    assert page.locator("#endo-card-prompt").inner_text() == first_prompt
    assert page.locator("#endo-card-answer").count() == 0
    assert_text(page, "Card 1 of 10")

    # Questions: empty refused, personal test or treatment content refused.
    assert page.locator(".endocrinology-question").count() == 0, "question list must start empty"
    page.click('[data-form="endocrinology-question"] button[type="submit"]')
    page.wait_for_timeout(180)
    assert page.locator("#endo-question-error").is_visible(), "empty question must be refused"
    page.fill("#endo-question-text", "Can you interpret my thyroid test results and tell me what dose to take?")
    page.click('[data-form="endocrinology-question"] button[type="submit"]')
    page.wait_for_timeout(180)
    assert page.locator("#endo-question-error").is_visible(), "personal test or dose content must be refused"
    assert "does not" in page.locator("#endo-question-error").inner_text().lower()
    assert page.locator(".endocrinology-question").count() == 0, "refused question must not be stored"

    page.fill("#endo-question-text", "How do negative and positive feedback differ in general?")
    page.select_option("#endo-question-professional", "specialist")
    page.fill("#endo-question-note", "General question for a class discussion.")
    page.click('[data-form="endocrinology-question"] button[type="submit"]')
    wait_text(page, "How do negative and positive feedback differ in general?")
    questions = endocrinology_stored(page)["questions"]
    assert len(questions) == 1, questions
    question = questions[0]
    assert question["professional"] == "specialist" and question["status"] == "open", question

    page.select_option(f'[data-endocrinology-question-status][data-id="{question["id"]}"]', "asked")
    page.wait_for_timeout(220)
    assert endocrinology_stored(page)["questions"][0]["status"] == "asked", endocrinology_stored(page)["questions"]
    question_card = page.locator(f'.endocrinology-question[data-question-id="{question["id"]}"]')
    question_card.locator("summary", has_text="Edit question").click()
    question_card.locator('textarea[name="text"]').fill("How do hormone receptors create a response in a target cell?")
    question_card.locator('select[name="professional"]').select_option("gp")
    question_card.locator('textarea[name="note"]').fill("General physiology question; not about my own health.")
    question_card.locator('button[type="submit"]').click()
    wait_text(page, "How do hormone receptors create a response in a target cell?")
    edited_question = next(entry for entry in endocrinology_stored(page)["questions"] if entry["id"] == question["id"])
    assert edited_question["professional"] == "gp" and edited_question["status"] == "asked", edited_question

    page.fill("#endo-term-name", "Feedback loop")
    page.fill("#endo-term-definition", "A cycle where a change triggers a response that adjusts the original change.")
    page.click('[data-form="endocrinology-term"] button[type="submit"]')
    wait_text(page, "Feedback loop")
    terms = endocrinology_stored(page)["terms"]
    assert len(terms) == 13, terms
    added_term = next(term for term in terms if term["term"] == "Feedback loop")
    term_card = page.locator(f'.endocrinology-term[data-term-id="{added_term["id"]}"]')
    term_card.locator("summary", has_text="Edit term").click()
    term_card.locator('input[name="term"]').fill("Feedback control")
    term_card.locator('textarea[name="definition"]').fill("A cycle where a response adjusts the signal that started it.")
    term_card.locator('button[type="submit"]').click()
    wait_text(page, "Feedback control")
    page.click(f'[data-action="endocrinology-term-remove"][data-id="{added_term["id"]}"]')
    page.wait_for_timeout(180)
    assert len(endocrinology_stored(page)["terms"]) == 12, endocrinology_stored(page)["terms"]

    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "12 glossary terms · 10 concept flashcards · 0 open questions · 5 source links.")
    open_endocrinology(page)
    assert_text(page, "How do hormone receptors create a response in a target cell?")
    assert page.locator(f'[data-endocrinology-question-status][data-id="{question["id"]}"]').input_value() == "asked"
    assert page.locator(".endocrinology-term").count() == 12
    shot_scrolled(page, "36-endocrinology-organizer-390.png", "#endocrinology-glossary")

    page.click(f'[data-action="endocrinology-question-remove"][data-id="{question["id"]}"]')
    page.wait_for_timeout(180)
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "12 glossary terms · 10 concept flashcards · 0 open questions · 5 source links.")
    open_endocrinology(page)
    assert_text(page, "No questions saved yet")
    assert page.locator(".endocrinology-question").count() == 0, "deleted question must not return"
    print("      glossary search, flashcard reveal/reset and question CRUD survived reload")


@scenario("Endocrinology entry points work from Today and from a cold #endocrinology link")
def test_endocrinology_entry_points(page, context, errors):
    page.set_default_timeout(8000)
    goto(page)
    setup(page)
    visible(page, "#view-today")
    assert_text(page, "Endocrinology study toolkit")
    page.locator('[data-action="open-endocrinology"]').first.click()
    visible(page, "#view-plan")
    visible(page, "#endocrinology-toolkit")
    assert page.locator("#endo-term-search").is_visible()

    page.goto(BASE + "#endocrinology", wait_until="domcontentloaded")
    visible(page, "#endocrinology-toolkit")
    assert page.is_visible("#view-plan")
    page.reload(wait_until="domcontentloaded")
    visible(page, "#endocrinology-toolkit")
    assert page.is_visible("#view-plan")
    assert page.locator(".endocrinology-term").count() == 12
    shot_scrolled(page, "37-endocrinology-entry-390.png", "#endocrinology-toolkit")

    # A cold entry without setup must not bypass setup. The labelled sample
    # profile completes setup and then honours the pending #endocrinology link.
    page.evaluate("() => localStorage.clear()")
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-setup")
    assert page.locator("#endocrinology-toolkit").count() == 0, "deep link must not bypass setup"
    page.click("#setup-load-sample")
    visible(page, "#endocrinology-toolkit")
    assert page.is_visible("#view-plan")
    assert stored(page)["sampleProfile"] is True
    assert page.locator(".endocrinology-question").count() == 0, "sample profile must not invent questions"
    assert endocrinology_stored(page) is None, "sample profile must leave new notes empty"
    print("      Today button, cold/reload #endocrinology and setup-respecting sample entry all opened the toolkit")


@scenario("Endocrinology build is additive: existing goals, photos and progress survive")
def test_endocrinology_additive_state(page, context, errors):
    page.set_default_timeout(8000)
    goto(page)
    seed_state = {
        "version": 1,
        "setup": {
            "completed": True, "step": 4, "ageBand": "18+", "priorities": ["skin"],
            "budget": "60", "noCost": False, "city": "Wellington", "minutes": 10,
            "bestTime": "evening", "timezone": "Pacific/Auckland",
        },
        "settings": {"units": "metric", "aiConsent": False},
        "face": {
            "results": [{
                "key": "skin", "name": "Existing sample focus",
                "visible": "Synthetic sample text kept from before this build.",
                "why": "It proves existing photo results survived.",
                "action": "Keep the existing record.",
                "actionShort": "Keep existing record",
                "pro": "Ask a pharmacist if needed.", "proType": "Pharmacist",
            }],
            "samplePhoto": True, "analysedAt": "2026-12-01T00:00:00.000Z", "skippedAt": None,
        },
        "plan": {
            "status": "confirmed",
            "actions": [{
                "id": "action-keep", "title": "Keep this action",
                "why": "Existing plan must survive the endocrinology build.",
                "day": "Mon", "status": "active",
            }],
            "createdAt": "2026-12-01T00:00:00.000Z", "confirmedAt": "2026-12-01T00:00:00.000Z",
        },
        "completions": {"2026-12-14": ["action-keep"]},
        "checkins": [{"id": "checkin-keep", "date": "2026-12-14", "did": "Existing progress", "felt": "Saved"}],
        "sampleProfile": False,
    }
    seed_puberty = {
        "version": 1,
        "terms": [{"id": "puberty-term-custom", "term": "Custom existing term", "definition": "An existing notebook entry."}],
        "resources": [],
        "questions": [],
    }
    seed_pharmacology = {
        "version": 1,
        "notes": [{"id": "pharm-note-keep", "title": "Existing pharmacology note", "body": "Kept from before this build.", "createdAt": "", "updatedAt": ""}],
        "terms": [{"id": "pharm-term-keep", "term": "Existing term", "definition": "Kept from before this build."}],
        "questions": [],
    }
    page.evaluate(
        "([key, state, pkey, puberty, mkey, med]) => { localStorage.setItem(key, JSON.stringify(state));"
        " localStorage.setItem(pkey, JSON.stringify(puberty)); localStorage.setItem(mkey, JSON.stringify(med)); }",
        [KEY, seed_state, PUBERTY_KEY, seed_puberty, PHARMACOLOGY_KEY, seed_pharmacology],
    )
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "Keep this action")
    page.click('.tab[data-view="face"]')
    visible(page, "#view-face")
    assert_text(page, "Existing sample focus")
    page.click('.tab[data-view="plan"]')
    visible(page, "#view-plan")
    assert_text(page, "Keep this action")
    page.click('.tab[data-view="progress"]')
    visible(page, "#view-progress")
    assert_text(page, "Existing progress")
    page.click('.tab[data-view="today"]')
    visible(page, "#view-today")
    page.click('[data-action="open-puberty"]')
    visible(page, "#puberty-toolkit")
    assert_text(page, "Custom existing term")
    page.click('.tab[data-view="today"]')
    visible(page, "#view-today")

    before_state = page.evaluate(f"() => localStorage.getItem('{KEY}')")
    before_puberty = page.evaluate(f"() => localStorage.getItem('{PUBERTY_KEY}')")
    before_pharmacology = page.evaluate(f"() => localStorage.getItem('{PHARMACOLOGY_KEY}')")
    open_endocrinology(page)
    page.fill("#endo-term-name", "Additive state term")
    page.fill("#endo-term-definition", "A term saved in the separate endocrinology key.")
    page.click('[data-form="endocrinology-term"] button[type="submit"]')
    wait_text(page, "Additive state term")
    page.fill("#endo-question-text", "How do feedback loops maintain a working range?")
    page.click('[data-form="endocrinology-question"] button[type="submit"]')
    wait_text(page, "How do feedback loops maintain a working range?")
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    after_state = page.evaluate(f"() => localStorage.getItem('{KEY}')")
    after_puberty = page.evaluate(f"() => localStorage.getItem('{PUBERTY_KEY}')")
    after_pharmacology = page.evaluate(f"() => localStorage.getItem('{PHARMACOLOGY_KEY}')")
    assert after_state == before_state, "existing primary state must be byte-identical after endocrinology writes"
    assert after_puberty == before_puberty, "the existing puberty notebook must be untouched"
    assert after_pharmacology == before_pharmacology, "the existing pharmacology organizer must be untouched"
    saved = stored(page)
    assert saved["plan"]["actions"][0]["title"] == "Keep this action", saved["plan"]
    assert saved["completions"]["2026-12-14"] == ["action-keep"], saved["completions"]
    assert saved["checkins"][0]["did"] == "Existing progress", saved["checkins"]
    assert saved["face"]["results"][0]["name"] == "Existing sample focus", saved["face"]
    endo = endocrinology_stored(page)
    assert len(endo["terms"]) == 13 and len(endo["questions"]) == 1, endo

    page.locator("#settings-btn").click()
    visible(page, "#view-settings")
    with page.expect_download() as download_info:
        page.click('[data-action="export-all"]')
    download = download_info.value
    tmp = SHOTS / "exported-endocrinology-all.json"
    download.save_as(str(tmp))
    exported = json.loads(tmp.read_text(encoding="utf-8"))
    assert len(exported["endocrinology"]["terms"]) == 13, exported["endocrinology"]
    assert len(exported["endocrinology"]["questions"]) == 1, exported["endocrinology"]

    page.click('[data-action="delete-all"]')
    visible(page, '[data-action="delete-all-confirm"]')
    page.click('[data-action="delete-all-confirm"]')
    visible(page, "#view-today")
    assert page.evaluate(f"() => localStorage.getItem('{ENDOCRINOLOGY_KEY}')") is None
    print("      primary state, photo results, progress and the pharmacology key stayed byte-identical; export and delete-all include endocrinology")


@scenario("Charisma toolkit: practice, journal and weekly checklist persist and delete")
def test_charisma_toolkit(page, context, errors):
    page.set_default_timeout(8000)
    goto(page)
    setup(page)
    visible(page, "#view-today")
    assert_text(page, "0 conversation practices (0 done) · 0 journal entries · 0 weekly checklists saved.")
    open_charisma(page)
    assert page.is_visible("#view-plan")
    assert_text(page, "Conversation practice and confidence toolkit")
    assert page.locator("#charisma-toolkit script, #charisma-toolkit iframe, #charisma-toolkit img").count() == 0
    assert page.locator(".charisma-practice").count() == 0
    assert page.locator(".charisma-journal").count() == 0
    assert_text(page, "No conversation practice saved yet")
    assert_text(page, "No reflections saved yet")

    # Practice: empty refused, create, edit, mark done.
    page.click('[data-form="charisma-practice"] button[type="submit"]')
    page.wait_for_timeout(180)
    assert page.locator("#charisma-practice-error").is_visible(), "empty practice must be refused"
    assert charisma_stored(page) is None, "refused practice must not be stored"
    page.fill("#charisma-practice-date", "2025-02-04")
    page.fill("#charisma-practice-context", "Lunch queue with a classmate")
    page.fill("#charisma-practice-opener", "Hi, I'm Sam — how's your week going?")
    page.click('[data-form="charisma-practice"] button[type="submit"]')
    wait_text(page, "Lunch queue with a classmate")
    practice_data = charisma_stored(page)["practice"]
    assert len(practice_data) == 1, practice_data
    practice = practice_data[0]
    assert practice["date"] == "2025-02-04" and practice["done"] is False, practice
    assert practice["updatedAt"] == "", practice
    assert page.locator(".charisma-practice").count() == 1
    assert page.locator(".charisma-practice .pill", has_text="Planned").count() == 1

    practice_card = page.locator(f'.charisma-practice[data-practice-id="{practice["id"]}"]')
    practice_card.locator("summary", has_text="Edit practice").click()
    practice_card.locator('input[name="date"]').fill("2025-02-05")
    practice_card.locator('input[name="context"]').fill("Queue at the campus cafe")
    practice_card.locator('textarea[name="opener"]').fill("Hi, is this seat taken?")
    practice_card.locator('button[type="submit"]').click()
    wait_text(page, "Queue at the campus cafe")
    edited_practice = next(
        item for item in charisma_stored(page)["practice"] if item["id"] == practice["id"]
    )
    assert edited_practice["date"] == "2025-02-05", edited_practice
    assert edited_practice["context"] == "Queue at the campus cafe", edited_practice
    assert edited_practice["opener"] == "Hi, is this seat taken?", edited_practice
    assert edited_practice["updatedAt"], "practice edit must stamp updatedAt"

    page.click(f'[data-action="charisma-practice-done"][data-id="{practice["id"]}"]')
    page.wait_for_timeout(180)
    assert charisma_stored(page)["practice"][0]["done"] is True, charisma_stored(page)["practice"]
    assert page.locator(".charisma-practice .pill", has_text="Done").count() == 1
    assert page.locator(
        f'[data-action="charisma-practice-done"][data-id="{practice["id"]}"]'
    ).get_attribute("aria-pressed") == "true"

    # Journal: empty refused, create, edit.
    page.click('[data-form="charisma-journal"] button[type="submit"]')
    page.wait_for_timeout(180)
    assert page.locator("#charisma-journal-error").is_visible(), "empty reflection must be refused"
    assert charisma_stored(page)["journal"] == [], "refused reflection must not be stored"
    page.fill("#charisma-journal-date", "2025-02-06")
    page.fill("#charisma-journal-text", "I opened with a simple question and let them finish before I spoke.")
    page.click('[data-form="charisma-journal"] button[type="submit"]')
    wait_text(page, "let them finish before I spoke")
    journal_data = charisma_stored(page)["journal"]
    assert len(journal_data) == 1, journal_data
    journal = journal_data[0]
    assert journal["date"] == "2025-02-06", journal
    assert page.locator(".charisma-journal").count() == 1

    journal_card = page.locator(f'.charisma-journal[data-journal-id="{journal["id"]}"]')
    journal_card.locator("summary", has_text="Edit reflection").click()
    journal_card.locator('input[name="date"]').fill("2025-02-07")
    journal_card.locator('textarea[name="text"]').fill("I asked a follow-up and paused before replying.")
    journal_card.locator('button[type="submit"]').click()
    wait_text(page, "I asked a follow-up and paused before replying.")
    edited_journal = next(
        item for item in charisma_stored(page)["journal"] if item["id"] == journal["id"]
    )
    assert edited_journal["date"] == "2025-02-07", edited_journal
    assert edited_journal["text"] == "I asked a follow-up and paused before replying.", edited_journal
    assert edited_journal["updatedAt"], "journal edit must stamp updatedAt"

    # Weekly checklist: two separate weeks never overwrite each other.
    page.fill("#charisma-week-date", "2025-01-07")
    page.wait_for_function(
        "() => document.querySelector('#charisma-week-date').value === '2025-01-06'",
        timeout=3000,
    )
    assert "Showing week of" in page.locator("#charisma-week-label").inner_text()
    page.check("#charisma-habit-greet")
    page.wait_for_timeout(200)
    page.check("#charisma-habit-question")
    page.wait_for_timeout(200)
    weeks = charisma_stored(page)["weeks"]
    assert set(weeks) == {"2025-01-06"}, weeks
    assert weeks["2025-01-06"]["greet"] is True and weeks["2025-01-06"]["question"] is True, weeks
    assert weeks["2025-01-06"]["pace"] is False, weeks

    page.fill("#charisma-week-date", "2025-01-14")
    page.wait_for_function(
        "() => document.querySelector('#charisma-week-date').value === '2025-01-13'",
        timeout=3000,
    )
    assert page.locator("#charisma-habit-greet").is_checked() is False, "new week must start from its own ticks"
    page.check("#charisma-habit-pace")
    page.wait_for_timeout(200)
    page.click('[data-form="charisma-week"] button[type="submit"]')
    page.wait_for_timeout(200)
    weeks = charisma_stored(page)["weeks"]
    assert set(weeks) == {"2025-01-06", "2025-01-13"}, weeks
    assert weeks["2025-01-13"]["pace"] is True and weeks["2025-01-13"]["greet"] is False, weeks
    assert weeks["2025-01-06"]["greet"] is True and weeks["2025-01-06"]["pace"] is False, weeks

    # Reload: Today status, saved entries and both weeks survive.
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "1 conversation practice (1 done) · 1 journal entry · 2 weekly checklists saved.")
    open_charisma(page)
    assert_text(page, "Queue at the campus cafe")
    assert_text(page, "I asked a follow-up and paused before replying.")
    assert page.locator("#charisma-week-history .card-soft").count() == 2
    history = page.locator("#charisma-week-history").inner_text()
    assert "2 of 5" in history and "1 of 5" in history, history
    assert "Greeted someone first" in history and "Spoke at a steady, clear pace" in history, history
    shot_scrolled(page, "38-charisma-toolkit-390.png", "#charisma-practice")

    page.click('[data-action="charisma-week-open"][data-id="2025-01-06"]')
    page.wait_for_timeout(180)
    assert page.input_value("#charisma-week-date") == "2025-01-06"
    assert page.locator("#charisma-habit-greet").is_checked()
    assert page.locator("#charisma-habit-question").is_checked()
    assert page.locator("#charisma-habit-pace").is_checked() is False
    page.click('[data-action="charisma-week-open"][data-id="2025-01-13"]')
    page.wait_for_timeout(180)
    assert page.input_value("#charisma-week-date") == "2025-01-13"
    assert page.locator("#charisma-habit-pace").is_checked()
    assert page.locator("#charisma-habit-greet").is_checked() is False

    # Delete practice and journal; reload proves deletion stuck while weeks remain.
    page.click(f'[data-action="charisma-practice-remove"][data-id="{practice["id"]}"]')
    page.wait_for_timeout(180)
    assert charisma_stored(page)["practice"] == [], charisma_stored(page)["practice"]
    assert page.locator(".charisma-practice").count() == 0
    page.click(f'[data-action="charisma-journal-remove"][data-id="{journal["id"]}"]')
    page.wait_for_timeout(180)
    assert charisma_stored(page)["journal"] == [], charisma_stored(page)["journal"]
    assert page.locator(".charisma-journal").count() == 0

    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "0 conversation practices (0 done) · 0 journal entries · 2 weekly checklists saved.")
    open_charisma(page)
    assert_text(page, "No conversation practice saved yet")
    assert_text(page, "No reflections saved yet")
    assert page.locator("#charisma-week-history .card-soft").count() == 2
    print("      practice/journal create, edit, done and delete plus two isolated weeks survived reload")


@scenario("Charisma toolkit opens from Today and from a cold #charisma link")
def test_charisma_entry_points(page, context, errors):
    page.set_default_timeout(8000)
    goto(page)
    setup(page)
    visible(page, "#view-today")
    assert_text(page, "NTMaxing & Charisma")
    assert_text(page, "0 conversation practices (0 done) · 0 journal entries · 0 weekly checklists saved.")
    assert page.locator("#today-charisma-card").is_visible()
    open_charisma(page)
    assert page.is_visible("#view-plan")
    assert page.locator("#charisma-practice-date").is_visible()
    assert page.locator('.tab[data-view="plan"]').get_attribute("aria-current") == "page"
    page.wait_for_function(
        """() => {
            const r = document.getElementById('charisma-toolkit').getBoundingClientRect();
            return r.bottom > 0 && r.top < window.innerHeight;
        }""",
        timeout=4000,
    )
    placement = page.evaluate(
        """() => {
            const section = document.getElementById('charisma-toolkit');
            const r = section.getBoundingClientRect();
            const heading = section.querySelector('h2').getBoundingClientRect();
            return {
                top: Math.round(r.top), height: window.innerHeight, scrollY: Math.round(window.scrollY),
                headingTop: Math.round(heading.top), headingBottom: Math.round(heading.bottom),
            };
        }"""
    )
    assert -1 <= placement["top"] < placement["height"], placement
    assert -1 <= placement["headingTop"] and placement["headingBottom"] <= placement["height"], placement
    assert placement["scrollY"] > 0, f"charisma toolkit did not scroll into view: {placement}"

    page.goto(BASE + "#charisma", wait_until="domcontentloaded")
    visible(page, "#charisma-toolkit")
    assert page.is_visible("#view-plan")
    assert page.locator(".charisma-practice").count() == 0
    assert page.locator(".charisma-journal").count() == 0
    page.reload(wait_until="domcontentloaded")
    visible(page, "#charisma-toolkit")
    assert page.is_visible("#view-plan")
    shot_scrolled(page, "39-charisma-entry-390.png", "#charisma-toolkit")

    # A cold entry without setup must not bypass setup. The labelled sample
    # profile completes setup and then honours the pending #charisma link.
    page.evaluate("() => localStorage.clear()")
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-setup")
    assert page.locator("#charisma-toolkit").count() == 0, "deep link must not bypass setup"
    page.click("#setup-load-sample")
    visible(page, "#charisma-toolkit")
    assert page.is_visible("#view-plan")
    assert stored(page)["sampleProfile"] is True
    assert page.locator(".charisma-practice").count() == 0, "sample profile must not invent practice entries"
    assert charisma_stored(page) is None, "sample profile must leave the charisma key empty"
    print("      Today button, cold/reload #charisma and setup-respecting sample entry all opened the toolkit")


@scenario("Charisma build is additive: existing goals, photos and progress survive")
def test_charisma_additive_state(page, context, errors):
    page.set_default_timeout(8000)
    goto(page)
    seed_state = {
        "version": 1,
        "setup": {
            "completed": True, "step": 4, "ageBand": "18+", "priorities": ["skin"],
            "budget": "60", "noCost": False, "city": "Wellington", "minutes": 10,
            "bestTime": "evening", "timezone": "Pacific/Auckland",
        },
        "settings": {"units": "metric", "aiConsent": False},
        "face": {
            "results": [{
                "key": "skin", "name": "Existing sample focus",
                "visible": "Synthetic sample text kept from before this build.",
                "why": "It proves existing photo results survived.",
                "action": "Keep the existing record.",
                "actionShort": "Keep existing record",
                "pro": "Ask a pharmacist if needed.", "proType": "Pharmacist",
            }],
            "samplePhoto": True, "analysedAt": "2026-12-01T00:00:00.000Z", "skippedAt": None,
        },
        "plan": {
            "status": "confirmed",
            "actions": [{
                "id": "action-keep", "title": "Keep this action",
                "why": "Existing plan must survive the charisma build.",
                "day": "Mon", "status": "active",
            }],
            "createdAt": "2026-12-01T00:00:00.000Z", "confirmedAt": "2026-12-01T00:00:00.000Z",
        },
        "completions": {"2026-12-14": ["action-keep"]},
        "checkins": [{"id": "checkin-keep", "date": "2026-12-14", "did": "Existing progress", "felt": "Saved"}],
        "sampleProfile": False,
    }
    seed_puberty = {
        "version": 1,
        "terms": [{"id": "puberty-term-custom", "term": "Custom existing term", "definition": "An existing notebook entry."}],
        "resources": [],
        "questions": [],
    }
    seed_pharmacology = {
        "version": 1,
        "notes": [{"id": "pharm-note-keep", "title": "Existing pharmacology note", "body": "Kept from before this build.", "createdAt": "", "updatedAt": ""}],
        "terms": [{"id": "pharm-term-keep", "term": "Existing term", "definition": "Kept from before this build."}],
        "questions": [],
    }
    seed_endocrinology = {
        "version": 1,
        "terms": [{"id": "endo-term-keep", "term": "Existing endocrine term", "definition": "Kept from before this build."}],
        "questions": [],
    }
    page.evaluate(
        "([key, state, pkey, puberty, mkey, med, ekey, endo]) => {"
        " localStorage.setItem(key, JSON.stringify(state));"
        " localStorage.setItem(pkey, JSON.stringify(puberty));"
        " localStorage.setItem(mkey, JSON.stringify(med));"
        " localStorage.setItem(ekey, JSON.stringify(endo)); }",
        [KEY, seed_state, PUBERTY_KEY, seed_puberty, PHARMACOLOGY_KEY, seed_pharmacology, ENDOCRINOLOGY_KEY, seed_endocrinology],
    )
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "Keep this action")
    page.click('.tab[data-view="face"]')
    visible(page, "#view-face")
    assert_text(page, "Existing sample focus")
    page.click('.tab[data-view="plan"]')
    visible(page, "#view-plan")
    assert_text(page, "Keep this action")
    page.click('.tab[data-view="progress"]')
    visible(page, "#view-progress")
    assert_text(page, "Existing progress")
    page.click('.tab[data-view="today"]')
    visible(page, "#view-today")

    old_keys = (KEY, PUBERTY_KEY, PHARMACOLOGY_KEY, ENDOCRINOLOGY_KEY)
    before = {key: page.evaluate("(k) => localStorage.getItem(k)", key) for key in old_keys}
    open_charisma(page)
    page.fill("#charisma-practice-date", "2025-03-04")
    page.fill("#charisma-practice-context", "Additive practice")
    page.fill("#charisma-practice-opener", "Hi, how's your day going?")
    page.click('[data-form="charisma-practice"] button[type="submit"]')
    wait_text(page, "Additive practice")
    page.fill("#charisma-journal-date", "2025-03-05")
    page.fill("#charisma-journal-text", "Additive reflection kept in its own key.")
    page.click('[data-form="charisma-journal"] button[type="submit"]')
    wait_text(page, "Additive reflection kept in its own key.")
    page.fill("#charisma-week-date", "2025-03-04")
    page.wait_for_function(
        "() => document.querySelector('#charisma-week-date').value === '2025-03-03'",
        timeout=3000,
    )
    page.check("#charisma-habit-reflect")
    page.wait_for_timeout(200)
    assert "2025-03-03" in charisma_stored(page)["weeks"], charisma_stored(page)["weeks"]

    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    after = {key: page.evaluate("(k) => localStorage.getItem(k)", key) for key in old_keys}
    for key in old_keys:
        assert after[key] == before[key], f"{key} must be byte-identical after charisma writes"
    saved = stored(page)
    assert saved["plan"]["actions"][0]["title"] == "Keep this action", saved["plan"]
    assert saved["completions"]["2026-12-14"] == ["action-keep"], saved["completions"]
    assert saved["checkins"][0]["did"] == "Existing progress", saved["checkins"]
    assert saved["face"]["results"][0]["name"] == "Existing sample focus", saved["face"]
    assert_text(page, "1 conversation practice (0 done) · 1 journal entry · 1 weekly checklist saved.")
    charisma = charisma_stored(page)
    assert len(charisma["practice"]) == 1 and len(charisma["journal"]) == 1, charisma
    assert list(charisma["weeks"]) == ["2025-03-03"], charisma["weeks"]

    page.click("#settings-btn")
    visible(page, "#view-settings")
    with page.expect_download() as download_info:
        page.click('[data-action="export-all"]')
    download = download_info.value
    tmp = SHOTS / "exported-charisma-all.json"
    download.save_as(str(tmp))
    exported = json.loads(tmp.read_text(encoding="utf-8"))
    assert len(exported["charisma"]["practice"]) == 1, exported.get("charisma")
    assert len(exported["charisma"]["journal"]) == 1, exported["charisma"]
    assert "2025-03-03" in exported["charisma"]["weeks"], exported["charisma"]
    assert exported["endocrinology"]["terms"][0]["term"] == "Existing endocrine term", exported["endocrinology"]
    assert exported["state"]["plan"]["actions"][0]["title"] == "Keep this action", exported["state"]["plan"]

    page.click('[data-action="delete-all"]')
    visible(page, '[data-action="delete-all-confirm"]')
    page.click('[data-action="delete-all-confirm"]')
    visible(page, "#view-today")
    assert_text(page, "Setup unfinished")
    assert page.evaluate(f"() => localStorage.getItem('{CHARISMA_KEY}')") is None
    for key in old_keys:
        assert page.evaluate("(k) => localStorage.getItem(k)", key) is None, f"{key} must be cleared by delete-all"
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-setup")
    print("      old state, photo results and other toolkits stayed byte-identical; export and delete-all include charisma")


@scenario("Debloating toolkit: journal, routine calendar and weekly reflection persist and delete")
def test_debloating_toolkit(page, context, errors):
    page.set_default_timeout(8000)
    goto(page)
    setup(page)
    visible(page, "#view-today")
    assert_text(page, "0 journal entries · 0 routine days · 0 weekly reflections saved.")
    open_debloating(page)
    assert page.is_visible("#view-plan")
    assert_text(page, "Neutral wellbeing journal")
    assert page.locator("#debloating-toolkit script, #debloating-toolkit iframe, #debloating-toolkit img").count() == 0
    assert page.locator('#debloating-toolkit input[type="number"]').count() == 0, "journal must be qualitative: no numeric inputs"
    assert page.locator(".debloat-journal").count() == 0
    assert_text(page, "No journal entries saved yet")
    assert_text(page, "No routine days saved yet")
    assert_text(page, "No weekly reflections saved yet")
    toolkit_text = page.locator("#debloating-toolkit").inner_text().lower()
    for token in (
        "dehydrat", "detox", "restrict", "calorie", "laxative", "diuretic", "supplement",
        "fasting", "skip meals", "cut out", "cut back", "eliminate", "must drink",
        "should drink", "litre", "ounces", "weight loss",
    ):
        assert token not in toolkit_text, f"forbidden medical or restriction language in toolkit: {token}"

    # Journal: empty refused, create, edit.
    page.click('[data-form="debloat-journal"] button[type="submit"]')
    page.wait_for_timeout(180)
    assert page.locator("#debloat-journal-error").is_visible(), "empty journal entry must be refused"
    assert debloat_stored(page) is None, "refused entry must not be stored"
    page.fill("#debloat-journal-date", "2025-02-04")
    page.fill("#debloat-journal-comfort", "Felt comfortable after lunch; clothes sat easily.")
    page.fill("#debloat-journal-hydration", "Sipped water with meals and kept a bottle nearby.")
    page.click('[data-form="debloat-journal"] button[type="submit"]')
    wait_text(page, "Felt comfortable after lunch")
    journal_data = debloat_stored(page)["journal"]
    assert len(journal_data) == 1, journal_data
    journal = journal_data[0]
    assert journal["date"] == "2025-02-04", journal
    assert journal["comfort"] == "Felt comfortable after lunch; clothes sat easily.", journal
    assert journal["hydration"] == "Sipped water with meals and kept a bottle nearby.", journal
    assert journal["updatedAt"] == "", journal
    assert page.locator(".debloat-journal").count() == 1

    journal_card = page.locator(f'.debloat-journal[data-journal-id="{journal["id"]}"]')
    journal_card.locator("summary", has_text="Edit journal entry").click()
    journal_card.locator('input[name="date"]').fill("2025-02-05")
    journal_card.locator('textarea[name="comfort"]').fill("Light and at ease through the evening.")
    journal_card.locator('textarea[name="hydration"]').fill("Water bottle stayed on the desk.")
    journal_card.locator('button[type="submit"]').click()
    wait_text(page, "Light and at ease through the evening.")
    edited_journal = next(
        item for item in debloat_stored(page)["journal"] if item["id"] == journal["id"]
    )
    assert edited_journal["date"] == "2025-02-05", edited_journal
    assert edited_journal["comfort"] == "Light and at ease through the evening.", edited_journal
    assert edited_journal["hydration"] == "Water bottle stayed on the desk.", edited_journal
    assert edited_journal["updatedAt"], "journal edit must stamp updatedAt"

    # Routine calendar: two days keep independent checkoffs.
    page.fill("#debloat-routine-date", "2025-03-04")
    page.wait_for_timeout(180)
    assert page.input_value("#debloat-routine-date") == "2025-03-04"
    assert "Showing routine checkoffs for" in page.locator("#debloat-routine-label").inner_text()
    page.check("#debloat-routine-stretch")
    page.wait_for_timeout(200)
    page.check("#debloat-routine-water")
    page.wait_for_timeout(200)
    routine = debloat_stored(page)["routine"]
    assert set(routine) == {"2025-03-04"}, routine
    assert routine["2025-03-04"]["stretch"] is True and routine["2025-03-04"]["water"] is True, routine
    assert routine["2025-03-04"]["meals"] is False, routine

    page.fill("#debloat-routine-date", "2025-03-05")
    page.wait_for_timeout(180)
    assert page.input_value("#debloat-routine-date") == "2025-03-05"
    assert page.locator("#debloat-routine-stretch").is_checked() is False, "new day must start from its own ticks"
    assert page.locator("#debloat-routine-water").is_checked() is False
    page.check("#debloat-routine-meals")
    page.wait_for_timeout(200)
    routine = debloat_stored(page)["routine"]
    assert set(routine) == {"2025-03-04", "2025-03-05"}, routine
    assert routine["2025-03-05"]["meals"] is True and routine["2025-03-05"]["stretch"] is False, routine
    assert routine["2025-03-04"]["stretch"] is True and routine["2025-03-04"]["meals"] is False, routine

    # Weekly reflection: empty refused, two weeks never overwrite each other, edit one.
    page.click('[data-form="debloat-week"] button[type="submit"]')
    page.wait_for_timeout(180)
    assert page.locator("#debloat-week-error").is_visible(), "empty weekly reflection must be refused"
    assert debloat_stored(page)["reflections"] == {}
    page.fill("#debloat-week-date", "2025-01-08")
    page.wait_for_function(
        "() => document.querySelector('#debloat-week-date').value === '2025-01-06'",
        timeout=3000,
    )
    assert "Showing week of" in page.locator("#debloat-week-label").inner_text()
    page.fill("#debloat-week-text", "Steady meals made the week feel calmer.")
    page.click('[data-form="debloat-week"] button[type="submit"]')
    page.wait_for_timeout(200)
    reflections = debloat_stored(page)["reflections"]
    assert list(reflections) == ["2025-01-06"], reflections
    assert reflections["2025-01-06"] == "Steady meals made the week feel calmer.", reflections

    page.fill("#debloat-week-date", "2025-01-14")
    page.wait_for_function(
        "() => document.querySelector('#debloat-week-date').value === '2025-01-13'",
        timeout=3000,
    )
    assert page.input_value("#debloat-week-text") == "", "new week must start from its own reflection"
    page.fill("#debloat-week-text", "The evening wind-down helped me pause.")
    page.click('[data-form="debloat-week"] button[type="submit"]')
    page.wait_for_timeout(200)
    reflections = debloat_stored(page)["reflections"]
    assert set(reflections) == {"2025-01-06", "2025-01-13"}, reflections
    assert reflections["2025-01-13"] == "The evening wind-down helped me pause.", reflections
    assert reflections["2025-01-06"] == "Steady meals made the week feel calmer.", reflections

    page.click('[data-action="debloat-week-open"][data-id="2025-01-06"]')
    page.wait_for_timeout(180)
    assert page.input_value("#debloat-week-date") == "2025-01-06"
    assert page.input_value("#debloat-week-text") == "Steady meals made the week feel calmer."
    page.fill("#debloat-week-text", "Steady meals and short walks made the week feel calmer.")
    page.click('[data-form="debloat-week"] button[type="submit"]')
    page.wait_for_timeout(200)
    reflections = debloat_stored(page)["reflections"]
    assert reflections["2025-01-06"] == "Steady meals and short walks made the week feel calmer.", reflections
    assert reflections["2025-01-13"] == "The evening wind-down helped me pause.", reflections

    # Reload: Today status, saved entries, routine days and both weeks survive.
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "1 journal entry · 2 routine days · 2 weekly reflections saved.")
    open_debloating(page)
    assert_text(page, "Light and at ease through the evening.")
    assert_text(page, "Water bottle stayed on the desk.")
    assert page.locator("#debloat-routine-history .card-soft").count() == 2
    routine_history = page.locator("#debloat-routine-history").inner_text()
    assert "2 of 6" in routine_history and "1 of 6" in routine_history, routine_history
    assert page.locator("#debloat-week-history .card-soft").count() == 2
    week_history = page.locator("#debloat-week-history").inner_text()
    assert "Steady meals and short walks made the week feel calmer." in week_history, week_history
    assert "The evening wind-down helped me pause." in week_history, week_history
    assert_no_overflow(page, "debloating toolkit at 390")
    shot_scrolled(page, "40-debloating-toolkit-390.png", "#debloating-toolkit")

    page.click('[data-action="debloat-day-open"][data-id="2025-03-04"]')
    page.wait_for_timeout(180)
    assert page.input_value("#debloat-routine-date") == "2025-03-04"
    assert page.locator("#debloat-routine-stretch").is_checked()
    assert page.locator("#debloat-routine-water").is_checked()
    assert page.locator("#debloat-routine-meals").is_checked() is False
    page.click('[data-action="debloat-day-open"][data-id="2025-03-05"]')
    page.wait_for_timeout(180)
    assert page.input_value("#debloat-routine-date") == "2025-03-05"
    assert page.locator("#debloat-routine-meals").is_checked()
    assert page.locator("#debloat-routine-stretch").is_checked() is False

    page.click('[data-action="debloat-week-open"][data-id="2025-01-13"]')
    page.wait_for_timeout(180)
    assert page.input_value("#debloat-week-date") == "2025-01-13"
    assert page.input_value("#debloat-week-text") == "The evening wind-down helped me pause."

    # Delete journal entry and one week; the other week and routine days remain.
    page.click(f'[data-action="debloat-journal-remove"][data-id="{journal["id"]}"]')
    page.wait_for_timeout(180)
    assert debloat_stored(page)["journal"] == [], debloat_stored(page)["journal"]
    assert page.locator(".debloat-journal").count() == 0
    page.click('[data-action="debloat-week-remove"][data-id="2025-01-13"]')
    page.wait_for_timeout(180)
    reflections = debloat_stored(page)["reflections"]
    assert list(reflections) == ["2025-01-06"], reflections
    assert debloat_stored(page)["routine"]["2025-03-04"]["stretch"] is True

    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "0 journal entries · 2 routine days · 1 weekly reflection saved.")
    open_debloating(page)
    assert_text(page, "No journal entries saved yet")
    assert page.locator("#debloat-week-history .card-soft").count() == 1
    assert_text(page, "Steady meals and short walks made the week feel calmer.")
    assert page.locator("#debloat-routine-history .card-soft").count() == 2
    print("      journal create/edit/delete, independent routine days and isolated weekly reflections survived reload")


@scenario("Debloating toolkit opens from Today and from a cold #debloating link")
def test_debloating_entry_points(page, context, errors):
    page.set_default_timeout(8000)
    goto(page)
    setup(page)
    visible(page, "#view-today")
    assert_text(page, "Debloating")
    assert_text(page, "0 journal entries · 0 routine days · 0 weekly reflections saved.")
    assert page.locator("#today-debloating-card").is_visible()
    open_debloating(page)
    assert page.is_visible("#view-plan")
    assert page.locator("#debloat-journal-date").is_visible()
    assert page.locator('.tab[data-view="plan"]').get_attribute("aria-current") == "page"
    page.wait_for_function(
        """() => {
            const r = document.getElementById('debloating-toolkit').getBoundingClientRect();
            return r.bottom > 0 && r.top < window.innerHeight;
        }""",
        timeout=4000,
    )
    placement = page.evaluate(
        """() => {
            const section = document.getElementById('debloating-toolkit');
            const r = section.getBoundingClientRect();
            const heading = section.querySelector('h2').getBoundingClientRect();
            return {
                top: Math.round(r.top), height: window.innerHeight, scrollY: Math.round(window.scrollY),
                headingTop: Math.round(heading.top), headingBottom: Math.round(heading.bottom),
            };
        }"""
    )
    assert -1 <= placement["top"] < placement["height"], placement
    assert -1 <= placement["headingTop"] and placement["headingBottom"] <= placement["height"], placement
    assert placement["scrollY"] > 0, f"debloating toolkit did not scroll into view: {placement}"
    assert_no_overflow(page, "debloating entry at 390")

    page.goto(BASE + "#debloating", wait_until="domcontentloaded")
    visible(page, "#debloating-toolkit")
    assert page.is_visible("#view-plan")
    assert page.locator(".debloat-journal").count() == 0
    page.reload(wait_until="domcontentloaded")
    visible(page, "#debloating-toolkit")
    assert page.is_visible("#view-plan")
    shot_scrolled(page, "41-debloating-entry-390.png", "#debloating-toolkit")

    # A cold entry without setup must not bypass setup. The labelled sample
    # profile completes setup and then honours the pending #debloating link.
    page.evaluate("() => localStorage.clear()")
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-setup")
    assert page.locator("#debloating-toolkit").count() == 0, "deep link must not bypass setup"
    page.click("#setup-load-sample")
    visible(page, "#debloating-toolkit")
    assert page.is_visible("#view-plan")
    assert stored(page)["sampleProfile"] is True
    assert page.locator(".debloat-journal").count() == 0, "sample profile must not invent journal entries"
    assert debloat_stored(page) is None, "sample profile must leave the debloating key empty"
    print("      Today button, cold/reload #debloating and setup-respecting sample entry all opened the toolkit")


@scenario("Debloating build is additive: existing goals, photos, progress and toolkits survive")
def test_debloating_additive_state(page, context, errors):
    page.set_default_timeout(8000)
    goto(page)
    seed_state = {
        "version": 1,
        "setup": {
            "completed": True, "step": 4, "ageBand": "18+", "priorities": ["skin"],
            "budget": "60", "noCost": False, "city": "Wellington", "minutes": 10,
            "bestTime": "evening", "timezone": "Pacific/Auckland",
        },
        "settings": {"units": "metric", "aiConsent": False},
        "face": {
            "results": [{
                "key": "skin", "name": "Existing sample focus",
                "visible": "Synthetic sample text kept from before this build.",
                "why": "It proves existing photo results survived.",
                "action": "Keep the existing record.",
                "actionShort": "Keep existing record",
                "pro": "Ask a pharmacist if needed.", "proType": "Pharmacist",
            }],
            "samplePhoto": True, "analysedAt": "2026-12-01T00:00:00.000Z", "skippedAt": None,
        },
        "plan": {
            "status": "confirmed",
            "actions": [{
                "id": "action-keep", "title": "Keep this action",
                "why": "Existing plan must survive the debloating build.",
                "day": "Mon", "status": "active",
            }],
            "createdAt": "2026-12-01T00:00:00.000Z", "confirmedAt": "2026-12-01T00:00:00.000Z",
        },
        "completions": {"2026-12-14": ["action-keep"]},
        "checkins": [{"id": "checkin-keep", "date": "2026-12-14", "did": "Existing progress", "felt": "Saved"}],
        "sampleProfile": False,
    }
    seed_hygiene = {"version": 1, "products": [], "daily": [], "weekly": [], "replenish": []}
    seed_fashion = {"version": 1, "wardrobe": [], "outfits": []}
    seed_puberty = {
        "version": 1,
        "terms": [{"id": "puberty-term-custom", "term": "Custom existing term", "definition": "An existing notebook entry."}],
        "resources": [],
        "questions": [],
    }
    seed_pharmacology = {
        "version": 1,
        "notes": [{"id": "pharm-note-keep", "title": "Existing pharmacology note", "body": "Kept from before this build.", "createdAt": "", "updatedAt": ""}],
        "terms": [{"id": "pharm-term-keep", "term": "Existing term", "definition": "Kept from before this build."}],
        "questions": [],
    }
    seed_endocrinology = {
        "version": 1,
        "terms": [{"id": "endo-term-keep", "term": "Existing endocrine term", "definition": "Kept from before this build."}],
        "questions": [],
    }
    seed_charisma = {
        "version": 1,
        "practice": [],
        "journal": [],
        "weeks": {"2025-01-06": {"greet": True, "question": False, "pace": False, "posture": False, "reflect": False}},
    }
    page.evaluate(
        "([entries]) => { for (const [key, value] of entries) localStorage.setItem(key, JSON.stringify(value)); }",
        [[
            [KEY, seed_state], [HYGIENE_KEY, seed_hygiene], [FASHION_KEY, seed_fashion],
            [PUBERTY_KEY, seed_puberty], [PHARMACOLOGY_KEY, seed_pharmacology],
            [ENDOCRINOLOGY_KEY, seed_endocrinology], [CHARISMA_KEY, seed_charisma],
        ]],
    )
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "Keep this action")
    page.click('.tab[data-view="face"]')
    visible(page, "#view-face")
    assert_text(page, "Existing sample focus")
    page.click('.tab[data-view="plan"]')
    visible(page, "#view-plan")
    assert_text(page, "Keep this action")
    page.click('.tab[data-view="progress"]')
    visible(page, "#view-progress")
    assert_text(page, "Existing progress")
    page.click('.tab[data-view="today"]')
    visible(page, "#view-today")

    old_keys = (KEY, HYGIENE_KEY, FASHION_KEY, PUBERTY_KEY, PHARMACOLOGY_KEY, ENDOCRINOLOGY_KEY, CHARISMA_KEY)
    before = {key: page.evaluate("(k) => localStorage.getItem(k)", key) for key in old_keys}
    open_debloating(page)
    page.fill("#debloat-journal-date", "2025-03-04")
    page.fill("#debloat-journal-comfort", "Additive comfort note.")
    page.fill("#debloat-journal-hydration", "Additive hydration note.")
    page.click('[data-form="debloat-journal"] button[type="submit"]')
    wait_text(page, "Additive comfort note.")
    page.fill("#debloat-routine-date", "2025-03-04")
    page.wait_for_timeout(180)
    page.check("#debloat-routine-water")
    page.wait_for_timeout(200)
    page.fill("#debloat-week-date", "2025-03-04")
    page.wait_for_function(
        "() => document.querySelector('#debloat-week-date').value === '2025-03-03'",
        timeout=3000,
    )
    page.fill("#debloat-week-text", "Additive weekly reflection kept under its own week.")
    page.click('[data-form="debloat-week"] button[type="submit"]')
    page.wait_for_timeout(200)

    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    after = {key: page.evaluate("(k) => localStorage.getItem(k)", key) for key in old_keys}
    for key in old_keys:
        assert after[key] == before[key], f"{key} must be byte-identical after debloating writes"
    saved = stored(page)
    assert saved["plan"]["actions"][0]["title"] == "Keep this action", saved["plan"]
    assert saved["completions"]["2026-12-14"] == ["action-keep"], saved["completions"]
    assert saved["checkins"][0]["did"] == "Existing progress", saved["checkins"]
    assert saved["face"]["results"][0]["name"] == "Existing sample focus", saved["face"]
    assert_text(page, "1 journal entry · 1 routine day · 1 weekly reflection saved.")
    debloating = debloat_stored(page)
    assert len(debloating["journal"]) == 1, debloating
    assert list(debloating["routine"]) == ["2025-03-04"], debloating["routine"]
    assert list(debloating["reflections"]) == ["2025-03-03"], debloating["reflections"]

    page.click("#settings-btn")
    visible(page, "#view-settings")
    with page.expect_download() as download_info:
        page.click('[data-action="export-all"]')
    download = download_info.value
    tmp = SHOTS / "exported-debloating-all.json"
    download.save_as(str(tmp))
    exported = json.loads(tmp.read_text(encoding="utf-8"))
    assert len(exported["debloating"]["journal"]) == 1, exported.get("debloating")
    assert exported["debloating"]["journal"][0]["comfort"] == "Additive comfort note.", exported["debloating"]
    assert exported["debloating"]["routine"]["2025-03-04"]["water"] is True, exported["debloating"]
    assert exported["debloating"]["reflections"]["2025-03-03"] == "Additive weekly reflection kept under its own week.", exported["debloating"]
    assert exported["charisma"]["weeks"]["2025-01-06"]["greet"] is True, exported.get("charisma")
    assert exported["endocrinology"]["terms"][0]["term"] == "Existing endocrine term", exported["endocrinology"]
    assert exported["state"]["plan"]["actions"][0]["title"] == "Keep this action", exported["state"]["plan"]

    page.click('[data-action="delete-all"]')
    visible(page, '[data-action="delete-all-confirm"]')
    page.click('[data-action="delete-all-confirm"]')
    visible(page, "#view-today")
    assert_text(page, "Setup unfinished")
    assert page.evaluate(f"() => localStorage.getItem('{DEBLOAT_KEY}')") is None
    for key in old_keys:
        assert page.evaluate("(k) => localStorage.getItem(k)", key) is None, f"{key} must be cleared by delete-all"
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-setup")
    print("      old state, photo results and other toolkits stayed byte-identical; export and delete-all include debloating")


@scenario("Evidence worksheet: claims, sources, checklist and professional questions persist and delete")
def test_evidence_worksheet(page, context, errors):
    page.set_default_timeout(8000)
    goto(page)
    setup(page)
    visible(page, "#view-today")
    assert_text(page, "0 claims · 0 sources · 0 questions saved.")
    today_card = page.locator("#today-evidence-card")
    assert today_card.is_visible(), "Today card must show the Class 14 toolkit"
    today_text = today_card.inner_text().lower()
    assert "class 14 · debunking thumbpulling and palate expanders" in today_text, today_text
    assert "debunking thumbpulling and palate expanders toolkit" in today_text, today_text
    today_open = today_card.locator('[data-action="open-evidence"]')
    assert today_open.is_visible() and "open" in today_open.inner_text().lower(), "Today card needs a clear Open button"
    open_evidence(page)
    assert page.is_visible("#view-plan")
    assert_text(page, "Claim and evidence worksheet")
    toolkit_text = page.locator("#evidence-toolkit").inner_text().lower()
    assert "class 14 · debunking thumbpulling and palate expanders" in toolkit_text, "toolkit header must name the class"
    assert "debunking thumbpulling and palate expanders toolkit" in toolkit_text, "toolkit header must name the toolkit"
    guide = page.locator("#evidence-checklist-guide")
    assert guide.is_visible(), "Evidence-quality checklist must be visible before any claim is saved"
    guide_text = guide.inner_text().lower()
    assert "evidence-quality checklist" in guide_text, guide_text
    for label in ("source credibility", "strength of evidence", "conflicts and limitations", "uncertainty"):
        assert label in guide_text, f"checklist guide missing {label}: {guide_text}"
    assert "ticking starts once a claim is saved" in guide_text, guide_text
    assert page.locator('#evidence-toolkit input[type="checkbox"]').count() == 0, "checklist guide must not add interactive controls"
    assert page.locator("#evidence-toolkit script, #evidence-toolkit iframe, #evidence-toolkit img").count() == 0
    assert page.locator('#evidence-toolkit input[type="number"]').count() == 0, "worksheet must not ask for numeric measurements"
    assert page.locator(".evidence-claim").count() == 0
    assert_text(page, "No claims saved yet")
    assert_text(page, "No questions saved yet")
    for token in (
        "appliance", "manipulat", "prescrib", "dosage", "cure", "treatment",
        "guaranteed", "score out of", "how to use", "apply pressure", "turn the key",
        "safe or effective",
    ):
        assert token not in toolkit_text, f"forbidden instruction or verdict language in worksheet: {token}"

    # Empty claim refused.
    page.click('[data-form="evidence-claim"] button[type="submit"]')
    page.wait_for_timeout(180)
    assert page.locator("#evidence-claim-error").is_visible(), "empty claim must be refused"
    assert evidence_stored(page) is None, "refused claim must not be stored"

    # Create a claim with two sources and their plain notes.
    page.fill("#evidence-claim-text", "Mewing reshapes the jaw in adults.")
    page.fill("#evidence-source-1-name", "Clinic blog")
    page.fill("#evidence-source-1-note", "Says mewing reshapes the jaw in adults.")
    page.fill("#evidence-source-2-name", "Physiology textbook chapter")
    page.fill("#evidence-source-2-note", "Describes adult jaw growth as largely complete.")
    page.click('[data-form="evidence-claim"] button[type="submit"]')
    wait_text(page, "Mewing reshapes the jaw in adults.")
    data = evidence_stored(page)
    assert len(data["claims"]) == 1, data
    claim = data["claims"][0]
    assert claim["text"] == "Mewing reshapes the jaw in adults.", claim
    assert len(claim["sources"]) == 2, claim
    assert [source["name"] for source in claim["sources"]] == ["Clinic blog", "Physiology textbook chapter"], claim["sources"]
    assert claim["sources"][0]["note"] == "Says mewing reshapes the jaw in adults.", claim["sources"]
    assert claim["sources"][1]["note"] == "Describes adult jaw growth as largely complete.", claim["sources"]
    assert claim["checklist"] == {
        "credibility": False, "strength": False, "conflicts": False, "uncertainty": False,
    }, claim["checklist"]
    assert claim["updatedAt"] == "", claim
    assert page.locator(".evidence-claim").count() == 1
    claim_id = claim["id"]
    source1_id = claim["sources"][0]["id"]
    source2_id = claim["sources"][1]["id"]

    # Edit only the first source; the second must stay untouched.
    claim_card = page.locator(f'.evidence-claim[data-claim-id="{claim_id}"]')
    source_card = claim_card.locator(f'.evidence-source[data-source-id="{source1_id}"]')
    source_card.locator("summary", has_text="Edit source").click()
    source_card.locator('input[name="name"]').fill("Clinic blog (2024 post)")
    source_card.locator('textarea[name="note"]').fill("Claims mewing reshapes the jaw in adults; gives no citations.")
    source_card.locator('button[type="submit"]').click()
    wait_text(page, "Clinic blog (2024 post)")
    data = evidence_stored(page)
    claim = data["claims"][0]
    assert [source["id"] for source in claim["sources"]] == [source1_id, source2_id], claim["sources"]
    assert claim["sources"][0]["name"] == "Clinic blog (2024 post)", claim["sources"]
    assert claim["sources"][0]["note"] == "Claims mewing reshapes the jaw in adults; gives no citations.", claim["sources"]
    assert claim["sources"][1]["name"] == "Physiology textbook chapter", "second source must stay independent"
    assert claim["sources"][1]["note"] == "Describes adult jaw growth as largely complete.", "second source note must stay untouched"
    assert claim["updatedAt"], "editing a source must stamp claim updatedAt"

    # Evidence-quality checklist: each question toggles independently.
    claim_card = page.locator(f'.evidence-claim[data-claim-id="{claim_id}"]')
    claim_card.locator('[data-evidence-check][data-key="credibility"]').check()
    page.wait_for_timeout(150)
    checklist = evidence_stored(page)["claims"][0]["checklist"]
    assert checklist == {
        "credibility": True, "strength": False, "conflicts": False, "uncertainty": False,
    }, checklist
    claim_card.locator('[data-evidence-check][data-key="strength"]').check()
    page.wait_for_timeout(150)
    checklist = evidence_stored(page)["claims"][0]["checklist"]
    assert checklist == {
        "credibility": True, "strength": True, "conflicts": False, "uncertainty": False,
    }, checklist
    claim_card.locator('[data-evidence-check][data-key="strength"]').uncheck()
    page.wait_for_timeout(150)
    checklist = evidence_stored(page)["claims"][0]["checklist"]
    assert checklist == {
        "credibility": True, "strength": False, "conflicts": False, "uncertainty": False,
    }, checklist
    assert "1 of 4 considered" in claim_card.inner_text(), claim_card.inner_text()

    # Add a third source and delete it; two original sources then stay protected.
    claim_card = page.locator(f'.evidence-claim[data-claim-id="{claim_id}"]')
    claim_card.locator("summary", has_text="Add another source").click()
    add_form = claim_card.locator('[data-form="evidence-source-add"]')
    add_form.locator('input[name="name"]').fill("News summary")
    add_form.locator('textarea[name="note"]').fill("Summarises the clinic post without adding evidence.")
    add_form.locator('button[type="submit"]').click()
    wait_text(page, "News summary")
    sources = evidence_stored(page)["claims"][0]["sources"]
    assert len(sources) == 3, sources
    third_id = sources[2]["id"]
    page.click(f'[data-action="evidence-source-remove"][data-id="{third_id}"]')
    page.wait_for_timeout(180)
    sources = evidence_stored(page)["claims"][0]["sources"]
    assert [source["id"] for source in sources] == [source1_id, source2_id], sources
    page.click(f'[data-action="evidence-source-remove"][data-id="{source1_id}"]')
    page.wait_for_timeout(180)
    assert len(evidence_stored(page)["claims"][0]["sources"]) == 2, "deleting below two sources must be refused"

    # Second claim: edit its claim text and check checklist isolation between claims.
    page.fill("#evidence-claim-text", "Palate expanders widen the palate in adults.")
    page.fill("#evidence-source-1-name", "Orthodontist pamphlet")
    page.fill("#evidence-source-1-note", "Says expanders widen the palate in growing children.")
    page.fill("#evidence-source-2-name", "Study abstract")
    page.fill("#evidence-source-2-note", "Reports changes in growing children, not adults.")
    page.click('[data-form="evidence-claim"] button[type="submit"]')
    wait_text(page, "Palate expanders widen the palate in adults.")
    claims = evidence_stored(page)["claims"]
    assert len(claims) == 2, claims
    claim2_id = claims[1]["id"]
    claim2_card = page.locator(f'.evidence-claim[data-claim-id="{claim2_id}"]')
    claim2_card.locator("summary", has_text="Edit claim").click()
    claim2_card.locator('textarea[name="text"]').fill("Palate expanders widen the palate in adults only in some cases.")
    claim2_card.locator('[data-form="evidence-claim-edit"] button[type="submit"]').click()
    wait_text(page, "Palate expanders widen the palate in adults only in some cases.")
    claims = evidence_stored(page)["claims"]
    assert claims[1]["text"] == "Palate expanders widen the palate in adults only in some cases.", claims[1]
    assert len(claims[1]["sources"]) == 2, claims[1]
    claim2_card = page.locator(f'.evidence-claim[data-claim-id="{claim2_id}"]')
    claim2_card.locator('[data-evidence-check][data-key="uncertainty"]').check()
    page.wait_for_timeout(150)
    claims = evidence_stored(page)["claims"]
    assert claims[0]["checklist"] == {
        "credibility": True, "strength": False, "conflicts": False, "uncertainty": False,
    }, "first claim checklist must not change"
    assert claims[1]["checklist"] == {
        "credibility": False, "strength": False, "conflicts": False, "uncertainty": True,
    }, claims[1]["checklist"]
    assert page.locator('#evidence-toolkit input[type="checkbox"]').count() == 8, "only the two per-claim checklists may render checkboxes"
    assert guide.is_visible(), "checklist guide must stay visible without adding controls"

    # Questions for a qualified professional: create, edit, status and delete.
    page.click('[data-form="evidence-question"] button[type="submit"]')
    page.wait_for_timeout(180)
    assert page.locator("#evidence-question-error").is_visible(), "empty question must be refused"
    assert evidence_stored(page)["questions"] == []
    page.fill("#evidence-question-text", "What evidence would show whether this claim applies to adults?")
    page.select_option("#evidence-question-professional", "dentist")
    page.fill("#evidence-question-note", "General question about study design.")
    page.click('[data-form="evidence-question"] button[type="submit"]')
    wait_text(page, "What evidence would show whether this claim applies to adults?")
    questions = evidence_stored(page)["questions"]
    assert len(questions) == 1, questions
    question = questions[0]
    assert question["professional"] == "dentist", question
    assert question["status"] == "open", question
    assert question["note"] == "General question about study design.", question
    q_card = page.locator(f'.evidence-question[data-question-id="{question["id"]}"]')
    q_card.locator("summary", has_text="Edit question").click()
    q_card.locator('textarea[name="text"]').fill("What study design would show whether this claim applies to adults?")
    q_card.locator('select[name="professional"]').select_option("specialist")
    q_card.locator('textarea[name="note"]').fill("General question about how to weigh study designs.")
    q_card.locator('button[type="submit"]').click()
    wait_text(page, "What study design would show whether this claim applies to adults?")
    edited_question = evidence_stored(page)["questions"][0]
    assert edited_question["text"] == "What study design would show whether this claim applies to adults?", edited_question
    assert edited_question["professional"] == "specialist", edited_question
    assert edited_question["note"] == "General question about how to weigh study designs.", edited_question
    page.select_option(f'[data-evidence-question-status][data-id="{question["id"]}"]', "asked")
    page.wait_for_timeout(180)
    assert evidence_stored(page)["questions"][0]["status"] == "asked"
    page.fill("#evidence-question-text", "How do I weigh two sources that disagree?")
    page.select_option("#evidence-question-professional", "gp")
    page.click('[data-form="evidence-question"] button[type="submit"]')
    wait_text(page, "How do I weigh two sources that disagree?")
    questions = evidence_stored(page)["questions"]
    assert len(questions) == 2, questions
    second_q_id = questions[1]["id"]
    page.click(f'[data-action="evidence-question-remove"][data-id="{second_q_id}"]')
    page.wait_for_timeout(180)
    questions = evidence_stored(page)["questions"]
    assert len(questions) == 1 and questions[0]["id"] == question["id"], questions

    # Instruction, dose or verdict wording is refused in claims, sources and questions.
    page.fill("#evidence-claim-text", "How to use a palate expander at home: turn the key twice a day.")
    page.fill("#evidence-source-1-name", "Forum post")
    page.fill("#evidence-source-1-note", "Gives step-by-step instructions.")
    page.fill("#evidence-source-2-name", "Video")
    page.fill("#evidence-source-2-note", "Shows the appliance in use.")
    page.click('[data-form="evidence-claim"] button[type="submit"]')
    page.wait_for_timeout(180)
    assert page.locator("#evidence-claim-error").is_visible(), "instruction wording must be refused"
    assert len(evidence_stored(page)["claims"]) == 2, "refused claim must not be stored"
    page.fill("#evidence-question-text", "What dose should I take?")
    page.click('[data-form="evidence-question"] button[type="submit"]')
    page.wait_for_timeout(180)
    assert page.locator("#evidence-question-error").is_visible(), "dose wording must be refused"
    assert len(evidence_stored(page)["questions"]) == 1, "refused question must not be stored"

    # Reload: claims, independently edited sources, checklists and question survive.
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "2 claims · 4 sources · 1 question saved.")
    open_evidence(page)
    assert_text(page, "Clinic blog (2024 post)")
    assert_text(page, "Claims mewing reshapes the jaw in adults; gives no citations.")
    assert_text(page, "Palate expanders widen the palate in adults only in some cases.")
    assert_text(page, "What study design would show whether this claim applies to adults?")
    claim_card = page.locator(f'.evidence-claim[data-claim-id="{claim_id}"]')
    assert claim_card.locator('[data-evidence-check][data-key="credibility"]').is_checked()
    assert claim_card.locator('[data-evidence-check][data-key="strength"]').is_checked() is False
    assert claim_card.locator('[data-evidence-check][data-key="conflicts"]').is_checked() is False
    assert claim_card.locator('[data-evidence-check][data-key="uncertainty"]').is_checked() is False
    claim2_card = page.locator(f'.evidence-claim[data-claim-id="{claim2_id}"]')
    assert claim2_card.locator('[data-evidence-check][data-key="uncertainty"]').is_checked()
    assert claim2_card.locator('[data-evidence-check][data-key="credibility"]').is_checked() is False
    assert page.locator(f'[data-evidence-question-status][data-id="{question["id"]}"]').input_value() == "asked"
    assert page.locator(".evidence-question").count() == 1
    assert_no_overflow(page, "evidence worksheet at 390")
    shot_scrolled(page, "42-evidence-worksheet-390.png", "#evidence-toolkit")

    # Delete one claim and the question; the second claim and its sources remain.
    page.click(f'[data-action="evidence-claim-remove"][data-id="{claim_id}"]')
    page.wait_for_timeout(180)
    claims = evidence_stored(page)["claims"]
    assert len(claims) == 1 and claims[0]["id"] == claim2_id, claims
    page.click(f'[data-action="evidence-question-remove"][data-id="{question["id"]}"]')
    page.wait_for_timeout(180)
    assert evidence_stored(page)["questions"] == []
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "1 claim · 2 sources · 0 questions saved.")
    open_evidence(page)
    assert page.locator(".evidence-claim").count() == 1
    assert_text(page, "No questions saved yet")
    assert "Clinic blog (2024 post)" not in page.locator("#evidence-board").inner_text()
    print("      claim/source/question create, independent edit, checklist isolation, delete and reload all survived")


@scenario("Evidence worksheet opens from Today and from a cold #evidence link")
def test_evidence_entry_points(page, context, errors):
    page.set_default_timeout(8000)
    goto(page)
    setup(page)
    visible(page, "#view-today")
    assert_text(page, "0 claims · 0 sources · 0 questions saved.")
    assert page.locator("#today-evidence-card").is_visible()
    today_text = page.locator("#today-evidence-card").inner_text().lower()
    assert "class 14 · debunking thumbpulling and palate expanders" in today_text, today_text
    assert "debunking thumbpulling and palate expanders toolkit" in today_text, today_text
    open_evidence(page)
    assert page.is_visible("#view-plan")
    assert page.locator("#evidence-claim-text").is_visible()
    assert page.locator('.tab[data-view="plan"]').get_attribute("aria-current") == "page"
    page.wait_for_function(
        """() => {
            const r = document.getElementById('evidence-toolkit').getBoundingClientRect();
            return r.bottom > 0 && r.top < window.innerHeight;
        }""",
        timeout=4000,
    )
    placement = page.evaluate(
        """() => {
            const section = document.getElementById('evidence-toolkit');
            const r = section.getBoundingClientRect();
            const heading = section.querySelector('h2').getBoundingClientRect();
            return {
                top: Math.round(r.top), height: window.innerHeight, scrollY: Math.round(window.scrollY),
                headingTop: Math.round(heading.top), headingBottom: Math.round(heading.bottom),
            };
        }"""
    )
    assert -1 <= placement["top"] < placement["height"], placement
    assert -1 <= placement["headingTop"] and placement["headingBottom"] <= placement["height"], placement
    assert placement["scrollY"] > 0, f"evidence toolkit did not scroll into view: {placement}"
    assert_no_overflow(page, "evidence entry at 390")

    page.goto(BASE + "#evidence", wait_until="domcontentloaded")
    visible(page, "#evidence-toolkit")
    assert page.is_visible("#view-plan")
    assert page.locator(".evidence-claim").count() == 0
    page.reload(wait_until="domcontentloaded")
    visible(page, "#evidence-toolkit")
    assert page.is_visible("#view-plan")
    shot_scrolled(page, "43-evidence-entry-390.png", "#evidence-toolkit")

    # A cold entry without setup must not bypass setup. The labelled sample
    # profile completes setup and then honours the pending #evidence link.
    page.evaluate("() => localStorage.clear()")
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-setup")
    assert page.locator("#evidence-toolkit").count() == 0, "deep link must not bypass setup"
    page.click("#setup-load-sample")
    visible(page, "#evidence-toolkit")
    assert page.is_visible("#view-plan")
    assert stored(page)["sampleProfile"] is True
    assert page.locator(".evidence-claim").count() == 0, "sample profile must not invent claims"
    assert page.locator(".evidence-question").count() == 0, "sample profile must not invent questions"
    assert evidence_stored(page) is None, "sample profile must leave the evidence key empty"
    print("      Today button, cold/reload #evidence and setup-respecting sample entry all opened the worksheet")


@scenario("Evidence build is additive: existing goals, photos, progress and toolkits survive")
def test_evidence_additive_state(page, context, errors):
    page.set_default_timeout(8000)
    goto(page)
    seed_state = {
        "version": 1,
        "setup": {
            "completed": True, "step": 4, "ageBand": "18+", "priorities": ["skin"],
            "budget": "60", "noCost": False, "city": "Wellington", "minutes": 10,
            "bestTime": "evening", "timezone": "Pacific/Auckland",
        },
        "settings": {"units": "metric", "aiConsent": False},
        "face": {
            "results": [{
                "key": "skin", "name": "Existing sample focus",
                "visible": "Synthetic sample text kept from before this build.",
                "why": "It proves existing photo results survived.",
                "action": "Keep the existing record.",
                "actionShort": "Keep existing record",
                "pro": "Ask a pharmacist if needed.", "proType": "Pharmacist",
            }],
            "samplePhoto": True, "analysedAt": "2026-12-01T00:00:00.000Z", "skippedAt": None,
        },
        "plan": {
            "status": "confirmed",
            "actions": [{
                "id": "action-keep", "title": "Keep this action",
                "why": "Existing plan must survive the evidence build.",
                "day": "Mon", "status": "active",
            }],
            "createdAt": "2026-12-01T00:00:00.000Z", "confirmedAt": "2026-12-01T00:00:00.000Z",
        },
        "completions": {"2026-12-14": ["action-keep"]},
        "checkins": [{"id": "checkin-keep", "date": "2026-12-14", "did": "Existing progress", "felt": "Saved"}],
        "sampleProfile": False,
    }
    seed_hygiene = {"version": 1, "products": [], "daily": [], "weekly": [], "replenish": []}
    seed_fashion = {"version": 1, "wardrobe": [], "outfits": []}
    seed_puberty = {
        "version": 1,
        "terms": [{"id": "puberty-term-custom", "term": "Custom existing term", "definition": "An existing notebook entry."}],
        "resources": [],
        "questions": [],
    }
    seed_pharmacology = {
        "version": 1,
        "notes": [{"id": "pharm-note-keep", "title": "Existing pharmacology note", "body": "Kept from before this build.", "createdAt": "", "updatedAt": ""}],
        "terms": [{"id": "pharm-term-keep", "term": "Existing term", "definition": "Kept from before this build."}],
        "questions": [],
    }
    seed_endocrinology = {
        "version": 1,
        "terms": [{"id": "endo-term-keep", "term": "Existing endocrine term", "definition": "Kept from before this build."}],
        "questions": [],
    }
    seed_charisma = {
        "version": 1,
        "practice": [],
        "journal": [],
        "weeks": {"2025-01-06": {"greet": True, "question": False, "pace": False, "posture": False, "reflect": False}},
    }
    seed_debloat = {
        "version": 1,
        "journal": [{
            "id": "debloat-journal-keep", "date": "2025-03-04",
            "comfort": "Existing comfort note.", "hydration": "Existing hydration note.",
            "createdAt": "", "updatedAt": "",
        }],
        "routine": {"2025-03-04": {"stretch": True, "meals": False, "water": True, "move": False, "pause": False, "winddown": False}},
        "reflections": {"2025-03-03": "Existing weekly reflection."},
    }
    page.evaluate(
        "([entries]) => { for (const [key, value] of entries) localStorage.setItem(key, JSON.stringify(value)); }",
        [[
            [KEY, seed_state], [HYGIENE_KEY, seed_hygiene], [FASHION_KEY, seed_fashion],
            [PUBERTY_KEY, seed_puberty], [PHARMACOLOGY_KEY, seed_pharmacology],
            [ENDOCRINOLOGY_KEY, seed_endocrinology], [CHARISMA_KEY, seed_charisma],
            [DEBLOAT_KEY, seed_debloat],
        ]],
    )
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "Keep this action")
    page.click('.tab[data-view="face"]')
    visible(page, "#view-face")
    assert_text(page, "Existing sample focus")
    page.click('.tab[data-view="plan"]')
    visible(page, "#view-plan")
    assert_text(page, "Keep this action")
    page.click('.tab[data-view="progress"]')
    visible(page, "#view-progress")
    assert_text(page, "Existing progress")
    page.click('.tab[data-view="today"]')
    visible(page, "#view-today")

    old_keys = (KEY, HYGIENE_KEY, FASHION_KEY, PUBERTY_KEY, PHARMACOLOGY_KEY, ENDOCRINOLOGY_KEY, CHARISMA_KEY, DEBLOAT_KEY)
    before = {key: page.evaluate("(k) => localStorage.getItem(k)", key) for key in old_keys}
    open_evidence(page)
    page.fill("#evidence-claim-text", "Additive claim kept with its sources.")
    page.fill("#evidence-source-1-name", "First source")
    page.fill("#evidence-source-1-note", "First source note.")
    page.fill("#evidence-source-2-name", "Second source")
    page.fill("#evidence-source-2-note", "Second source note.")
    page.click('[data-form="evidence-claim"] button[type="submit"]')
    wait_text(page, "Additive claim kept with its sources.")
    claim_id = evidence_stored(page)["claims"][0]["id"]
    page.check(f'[data-evidence-check][data-id="{claim_id}"][data-key="conflicts"]')
    page.wait_for_timeout(200)
    page.fill("#evidence-question-text", "What should I ask a professional about this claim?")
    page.click('[data-form="evidence-question"] button[type="submit"]')
    wait_text(page, "What should I ask a professional about this claim?")

    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    after = {key: page.evaluate("(k) => localStorage.getItem(k)", key) for key in old_keys}
    for key in old_keys:
        assert after[key] == before[key], f"{key} must be byte-identical after evidence writes"
    saved = stored(page)
    assert saved["plan"]["actions"][0]["title"] == "Keep this action", saved["plan"]
    assert saved["completions"]["2026-12-14"] == ["action-keep"], saved["completions"]
    assert saved["checkins"][0]["did"] == "Existing progress", saved["checkins"]
    assert saved["face"]["results"][0]["name"] == "Existing sample focus", saved["face"]
    assert_text(page, "1 claim · 2 sources · 1 question saved.")
    evidence_data = evidence_stored(page)
    assert len(evidence_data["claims"]) == 1, evidence_data
    assert evidence_data["claims"][0]["text"] == "Additive claim kept with its sources.", evidence_data
    assert [source["name"] for source in evidence_data["claims"][0]["sources"]] == ["First source", "Second source"], evidence_data
    assert evidence_data["claims"][0]["checklist"]["conflicts"] is True, evidence_data
    assert evidence_data["questions"][0]["text"] == "What should I ask a professional about this claim?", evidence_data

    page.click("#settings-btn")
    visible(page, "#view-settings")
    with page.expect_download() as download_info:
        page.click('[data-action="export-all"]')
    download = download_info.value
    tmp = SHOTS / "exported-evidence-all.json"
    download.save_as(str(tmp))
    exported = json.loads(tmp.read_text(encoding="utf-8"))
    assert len(exported["evidence"]["claims"]) == 1, exported.get("evidence")
    assert exported["evidence"]["claims"][0]["text"] == "Additive claim kept with its sources.", exported["evidence"]
    assert exported["evidence"]["claims"][0]["checklist"]["conflicts"] is True, exported["evidence"]
    assert exported["evidence"]["claims"][0]["sources"][0]["name"] == "First source", exported["evidence"]
    assert exported["evidence"]["questions"][0]["text"] == "What should I ask a professional about this claim?", exported["evidence"]
    assert exported["debloating"]["journal"][0]["comfort"] == "Existing comfort note.", exported.get("debloating")
    assert exported["state"]["plan"]["actions"][0]["title"] == "Keep this action", exported["state"]["plan"]

    page.click('[data-action="delete-all"]')
    visible(page, '[data-action="delete-all-confirm"]')
    page.click('[data-action="delete-all-confirm"]')
    visible(page, "#view-today")
    assert_text(page, "Setup unfinished")
    assert page.evaluate(f"() => localStorage.getItem('{EVIDENCE_KEY}')") is None
    for key in old_keys:
        assert page.evaluate("(k) => localStorage.getItem(k)", key) is None, f"{key} must be cleared by delete-all"
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-setup")
    print("      old state, photo results and other toolkits stayed byte-identical; export and delete-all include evidence")


@scenario("Anti-Aging checklist and weekly reflection are editable, dated, persistent and deletable")
def test_habit_dashboard(page, context, errors):
    goto(page)
    setup(page)
    page.click('.tab[data-view="plan"]')
    visible(page, "#habit-dashboard")
    habits = page.locator('[data-form="habit-day"]')
    habits.locator('[name="date"]').fill('2025-01-07')
    habits.locator('[name="sleep"]').check()
    habits.locator('[name="sun"]').check()
    habits.get_by_role('button', name='Save checklist').click()
    entry = page.locator('#habit-history').get_by_text('2025-01-07', exact=True)
    assert entry.is_visible()
    week = page.locator('[data-form="habit-week"]')
    week.locator('[name="date"]').fill('2025-01-08')
    week.locator('[name="reflection"]').fill('Make time for a consistent routine.')
    week.get_by_role('button', name='Save reflection').click()
    journal = page.locator('#habit-journal')
    assert '2025-01-06' in journal.inner_text()
    assert 'Make time for a consistent routine.' in journal.inner_text()

    page.reload(wait_until='domcontentloaded')
    page.click('.tab[data-view="plan"]')
    assert entry.is_visible()
    page.locator('#habit-history').get_by_role('button', name='Edit checklist for 2025-01-07').click()
    assert habits.locator('[name="sleep"]').is_checked()
    assert habits.locator('[name="sun"]').is_checked()
    habits.locator('[name="sun"]').uncheck()
    habits.get_by_role('button', name='Save checklist').click()
    assert 'Sun protection: not checked' in page.locator('#habit-history').inner_text()
    journal.get_by_role('button', name='Edit reflection for 2025-01-06').click()
    assert week.locator('[name="reflection"]').input_value() == 'Make time for a consistent routine.'
    week.locator('[name="reflection"]').fill('Try a smaller next step.')
    week.get_by_role('button', name='Save reflection').click()
    assert 'Try a smaller next step.' in journal.inner_text()
    assert 'Make time for a consistent routine.' not in journal.inner_text()
    shot(page, "32-anti-aging-dashboard-390.png")

    page.locator('#settings-btn').click()
    page.click('[data-action="delete-all"]')
    page.click('[data-action="delete-all-confirm"]')
    page.reload(wait_until='domcontentloaded')
    page.click('.tab[data-view="plan"]')
    assert 'No checklist entries yet.' in page.locator('#habit-history').inner_text()
    assert 'No reflections yet.' in journal.inner_text()


@scenario("Anti-Aging toolkit opens from Today and from a direct #anti-aging link")
def test_habit_entry_points(page, context, errors):
    goto(page)
    setup(page)
    visible(page, "#view-today")
    assert_text(page, "Anti-Aging habits")
    page.get_by_role("button", name="Open anti-aging toolkit").click()
    visible(page, "#view-plan")
    visible(page, "#habit-dashboard")
    page.locator("#habit-dashboard").get_by_text("Sustainable habits").first.wait_for(state="visible", timeout=5000)

    page.goto(BASE + "#anti-aging", wait_until="domcontentloaded")
    visible(page, "#habit-dashboard")
    assert page.is_visible("#view-plan")
    shot(page, "33-anti-aging-deeplink-390.png")


@scenario("Guide is honest, products are not fabricated, export/delete work")
def test_guide_settings_products(page, context, errors):
    goto(page)
    setup(page)
    page.click('.tab[data-view="plan"]')
    page.click('[data-action="plan-build"]')
    visible(page, "#view-plan")
    page.click('[data-action="plan-confirm"]')
    wait_text(page, "Plan confirmed")

    page.click('.tab[data-view="guide"]')
    visible(page, "#view-guide")
    assert_text(page, "not an AI chat")
    page.click('[data-action="guide-q"][data-id="missed"]')
    wait_text(page, "Missed days don’t erase saved ones")
    assert_text(page, "Pick the smallest action")
    assert_text(page, "No external sources are cited")
    shot(page, "13-guide-390.png")

    page.click('.tab[data-view="plan"]')
    page.click('[data-action="open-products"]')
    visible(page, "#view-products")
    assert_text(page, "Product search is not connected in this demo")
    assert_text(page, "No live results, prices or retailer links")
    assert page.locator('#view-products a[href^="http"]').count() == 0
    assert page.locator('#view-products img').count() == 0
    shot(page, "14-products-390.png")

    page.click("#settings-btn")
    visible(page, "#view-settings")
    assert_text(page, "There is no server, account, email or auth")
    assert_text(page, "does not claim account isolation")
    shot(page, "15-settings-390.png")

    with page.expect_download() as download_info:
        page.click('[data-action="export-all"]')
    download = download_info.value
    assert download.suggested_filename == "ascension-pal-demo-data.json"
    tmp = SHOTS / "exported-all.json"
    download.save_as(str(tmp))
    exported = json.loads(tmp.read_text(encoding="utf-8"))["state"]
    assert exported["setup"]["completed"] is True
    assert exported["plan"]["status"] == "confirmed"
    print("      all-data export includes setup and confirmed plan")

    page.click('[data-action="delete-all"]')
    visible(page, '[data-action="delete-all-confirm"]')
    page.click('[data-action="delete-all-confirm"]')
    visible(page, "#view-today")
    assert_text(page, "Setup unfinished")
    assert page.evaluate(f"localStorage.getItem('{KEY}')") is None
    print("      delete-all cleared local storage and returned to an empty demo")


@scenario("Cloud mode: gate, sign-in pull, debounced upsert, demo bypass")
def test_cloud_mock(page, context, errors):
    route_cloud(page)
    goto(page)
    visible(page, "#auth-gate")
    gate_text = page.locator("#auth-gate").inner_text().lower()
    for label in ("sign in", "create account", "continue as demo"):
        assert label in gate_text, f"gate missing {label!r}: {gate_text}"
    assert page.locator("#auth-email").is_visible()
    assert page.locator("#auth-password").get_attribute("type") == "password"
    assert page.evaluate(f"localStorage.getItem('{KEY}')") is None
    page.set_viewport_size({"width": 320, "height": 700})
    assert_no_overflow(page, "auth gate at 320")
    page.set_viewport_size({"width": 390, "height": 844})
    print("      configured load shows the gate before any app data is written")

    page.evaluate(
        "(state) => localStorage.setItem('__mockSupabaseRow', JSON.stringify(state))",
        CLOUD_STATE,
    )
    page.fill("#auth-email", "cloud@example.com")
    page.fill("#auth-password", "correct-horse")
    with page.expect_navigation(wait_until="domcontentloaded", timeout=10000):
        page.click("#auth-signin")
    visible(page, "#view-today")
    assert_text(page, "Cloud City")
    page.wait_for_selector("#auth-gate", state="hidden")
    badge = page.locator("#account-badge")
    assert badge.is_visible(), "account badge missing after sign-in"
    assert "cloud@example.com" in badge.inner_text()
    page.set_viewport_size({"width": 320, "height": 700})
    assert_no_overflow(page, "signed-in today at 320")
    page.set_viewport_size({"width": 390, "height": 844})
    data = stored(page)
    assert data["setup"]["city"] == "Cloud City", data["setup"]
    assert data["settings"]["units"] == "metric", data["settings"]
    log = page.evaluate("() => JSON.parse(localStorage.getItem('__mockSupabaseLog') || '[]')")
    selects = [e for e in log if e["op"] == "select"]
    assert selects and selects[0]["filter"] == ["user_id", "user-123"], selects
    assert selects[0]["table"] == "ascension_state", selects[0]
    print("      sign-in pulled the existing row, replaced localStorage and reloaded")

    page.click("#settings-btn")
    visible(page, "#view-settings")
    page.select_option("#settings-units", "imperial")
    page.wait_for_timeout(1800)
    log = page.evaluate("() => JSON.parse(localStorage.getItem('__mockSupabaseLog') || '[]')")
    upserts = [e for e in log if e["op"] == "upsert"]
    assert upserts, f"no upsert after a storage write: {log}"
    payload = upserts[-1]["payload"]
    assert upserts[-1]["table"] == "ascension_state", upserts[-1]
    assert payload["user_id"] == "user-123", payload
    assert payload["data"]["setup"]["city"] == "Cloud City", payload
    assert payload["data"]["settings"]["units"] == "imperial", payload
    assert payload["updated_at"], payload
    assert upserts[-1]["options"] == {"onConflict": "user_id"}, upserts[-1]
    print("      app save debounced 1500ms and upserted the full snapshot")

    demo_context = context.browser.new_context(viewport={"width": 390, "height": 844})
    demo_page = demo_context.new_page()
    demo_errors = []
    demo_page.on("pageerror", lambda exc: demo_errors.append(f"pageerror: {exc}"))
    demo_page.on("console", lambda msg: demo_errors.append(f"console: {msg.text}") if msg.type == "error" else None)
    route_cloud(demo_page)
    demo_page.goto(BASE, wait_until="domcontentloaded")
    demo_page.wait_for_selector("#auth-gate", state="visible")
    demo_page.click("#auth-demo")
    demo_page.wait_for_selector("#auth-gate", state="hidden")
    demo_page.wait_for_selector("#view-setup", state="visible")
    assert demo_page.evaluate(f"localStorage.getItem('{KEY}')") is None
    assert demo_page.evaluate("localStorage.getItem('__mockSupabaseSession')") is None
    demo_page.check('input[name="ageBand"][value="18+"]')
    demo_page.click("#setup-primary")
    demo_page.wait_for_selector("#setup-step-2", state="visible")
    assert not demo_errors, demo_errors
    demo_context.close()
    print("      Continue as demo hides the gate and the original demo still works")

    signup_context = context.browser.new_context(viewport={"width": 390, "height": 844})
    signup_page = signup_context.new_page()
    signup_errors = []
    signup_page.on("pageerror", lambda exc: signup_errors.append(f"pageerror: {exc}"))
    signup_page.on("console", lambda msg: signup_errors.append(f"console: {msg.text}") if msg.type == "error" else None)
    route_cloud(signup_page)
    signup_page.goto(BASE, wait_until="domcontentloaded")
    signup_page.wait_for_selector("#auth-gate", state="visible")
    signup_state = json.loads(json.dumps(CLOUD_STATE))
    signup_state["setup"]["city"] = "Local Town"
    signup_page.evaluate(
        "([key, state]) => localStorage.setItem(key, JSON.stringify(state))",
        [KEY, signup_state],
    )
    signup_page.fill("#auth-email", "new@example.com")
    signup_page.fill("#auth-password", "correct-horse")
    signup_page.click("#auth-signup")
    signup_page.wait_for_selector("#auth-gate", state="hidden")
    signup_page.wait_for_selector("#account-badge", state="visible")
    signup_page.wait_for_function(
        "() => JSON.parse(localStorage.getItem('__mockSupabaseLog') || '[]').some(e => e.op === 'upsert')",
        timeout=5000,
    )
    signup_log = signup_page.evaluate("() => JSON.parse(localStorage.getItem('__mockSupabaseLog') || '[]')")
    signup_upserts = [e for e in signup_log if e["op"] == "upsert"]
    assert signup_upserts, f"sign-up with no row did not upload the local snapshot: {signup_log}"
    assert signup_upserts[-1]["payload"]["data"]["setup"]["city"] == "Local Town", signup_upserts[-1]
    assert signup_page.evaluate(f"localStorage.getItem('{KEY}')") is not None

    with signup_page.expect_navigation(wait_until="domcontentloaded", timeout=10000):
        signup_page.click("#account-signout")
    signup_page.wait_for_selector("#auth-gate", state="visible")
    assert signup_page.evaluate(f"localStorage.getItem('{KEY}')") is None
    signout_log = signup_page.evaluate("() => JSON.parse(localStorage.getItem('__mockSupabaseLog') || '[]')")
    assert any(e["op"] == "signOut" for e in signout_log), signout_log
    assert not signup_errors, signup_errors
    signup_context.close()
    print("      sign-up uploaded the local snapshot; sign-out cleared the local copy")


@scenario("Cloud restore: newer cloud row replaces a stale local snapshot")
def test_cloud_restore_stale_local(page, context, errors):
    route_cloud(page)
    goto(page)
    visible(page, "#auth-gate")
    stale = json.loads(json.dumps(CLOUD_STATE))
    stale["setup"]["city"] = "Stale Town"
    stale["settings"]["units"] = "imperial"
    seed_cloud(
        page,
        stale,
        {"data": CLOUD_STATE, "updated_at": "2026-12-09T00:00:00.000Z"},
        "2026-01-01T00:00:00.000Z",
    )
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "Cloud City")
    page.wait_for_selector("#auth-gate", state="hidden")
    data = stored(page)
    assert data["setup"]["city"] == "Cloud City", data["setup"]
    assert data["settings"]["units"] == "metric", data["settings"]
    log = page.evaluate("() => JSON.parse(localStorage.getItem('__mockSupabaseLog') || '[]')")
    selects = [e for e in log if e["op"] == "select"]
    assert selects, "restore skipped the cloud pull because local data existed"
    assert selects[0]["table"] == "ascension_state", selects[0]
    upserts = [e for e in log if e["op"] == "upsert"]
    assert not upserts, f"stale local snapshot must not be pushed to the cloud: {upserts}"
    print("      restore queried the row and hydrated the newer cloud snapshot")


@scenario("Cloud save: failed upsert keeps the snapshot and retries on reconnect")
def test_cloud_upsert_retry(page, context, errors):
    route_cloud(page)
    goto(page)
    visible(page, "#auth-gate")
    seed_cloud(
        page,
        CLOUD_STATE,
        {"data": CLOUD_STATE, "updated_at": "2026-12-09T00:00:00.000Z"},
        "2026-12-09T00:00:00.000Z",
    )
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    page.wait_for_selector("#account-badge", state="visible")

    page.evaluate("() => localStorage.setItem('__mockSupabaseFailUpsert', '1')")
    page.click("#settings-btn")
    visible(page, "#view-settings")
    page.select_option("#settings-units", "imperial")
    page.wait_for_timeout(1900)  # debounce fires, mocked upsert fails
    log = page.evaluate("() => JSON.parse(localStorage.getItem('__mockSupabaseLog') || '[]')")
    attempts = [e for e in log if e["op"] == "upsert"]
    assert attempts, f"no upsert attempt was made: {log}"
    assert attempts[-1]["payload"]["data"]["settings"]["units"] == "imperial", attempts[-1]
    cloud_row = page.evaluate("() => JSON.parse(localStorage.getItem('__mockSupabaseRow') || 'null')")
    assert cloud_row["data"]["settings"]["units"] == "metric", cloud_row

    page.evaluate(
        "() => { localStorage.setItem('__mockSupabaseFailUpsert', '0');"
        " window.dispatchEvent(new Event('online')); }"
    )
    page.wait_for_function(
        "() => JSON.parse(localStorage.getItem('__mockSupabaseLog') || '[]')"
        ".filter(e => e.op === 'upsert').length >= 2",
        timeout=5000,
    )
    log = page.evaluate("() => JSON.parse(localStorage.getItem('__mockSupabaseLog') || '[]')")
    upserts = [e for e in log if e["op"] == "upsert"]
    assert upserts[-1]["payload"]["data"]["settings"]["units"] == "imperial", upserts[-1]
    cloud_row = page.evaluate("() => JSON.parse(localStorage.getItem('__mockSupabaseRow') || 'null')")
    assert cloud_row["data"]["settings"]["units"] == "imperial", cloud_row
    print("      failed flush retained the snapshot; reconnect retried it")


@scenario("Cloud delete-all pushes an empty state so reload cannot resurrect the row")
def test_cloud_delete_all(page, context, errors):
    route_cloud(page)
    goto(page)
    visible(page, "#auth-gate")
    seed_cloud(
        page,
        CLOUD_STATE,
        {"data": CLOUD_STATE, "updated_at": "2026-12-09T00:00:00.000Z"},
        "2026-12-09T00:00:00.000Z",
    )
    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-today")
    assert_text(page, "Cloud City")

    page.click("#settings-btn")
    visible(page, "#view-settings")
    page.click('[data-action="delete-all"]')
    visible(page, '[data-action="delete-all-confirm"]')
    page.click('[data-action="delete-all-confirm"]')
    visible(page, "#view-today")
    assert page.evaluate(f"localStorage.getItem('{KEY}')") is None
    page.wait_for_function(
        "() => JSON.parse(localStorage.getItem('__mockSupabaseLog') || '[]')"
        ".some(e => e.op === 'upsert' && Object.keys(e.payload.data).length === 0)",
        timeout=5000,
    )
    cloud_row = page.evaluate("() => JSON.parse(localStorage.getItem('__mockSupabaseRow') || 'null')")
    assert cloud_row["data"] == {}, cloud_row

    page.reload(wait_until="domcontentloaded")
    visible(page, "#view-setup")
    assert_text(page, "How old are you?")
    body = page.locator("body").inner_text()
    assert "Cloud City" not in body, body[:300]
    print("      delete-all pushed an empty row; reload came back to an empty demo")


@scenario("Static files contain no uploads, analytics, network calls or external assets")
def test_static(page, context, errors):
    files = {
        name: (ROOT / name).read_text(encoding="utf-8")
        for name in ("app.js", "index.html", "styles.css", "cloud.js", "supabase-config.js")
    }
    app_text = files["app.js"]
    html_text = files["index.html"]
    css_text = files["styles.css"]
    config_text = files["supabase-config.js"]

    # app.js and cloud.js must not hand-roll network calls; cloud.js uses supabase-js.
    for label in ("app.js", "cloud.js"):
        for token in ("fetch(", "XMLHttpRequest", "WebSocket(", "navigator.sendBeacon", "FormData"):
            assert token not in files[label], f"network or upload token in {label}: {token}"

    # Only the supabase-js CDN, a configured Supabase origin and the curated
    # puberty, pharmacology and endocrinology source links may appear over
    # http(s). The source links are navigational only; the network-token checks
    # above still forbid any call.
    configured = re.search(r'url:\s*["\']([^"\']*)["\']', config_text)
    configured_url = (configured.group(1) if configured else "").strip().rstrip("/")
    allowed_urls = {"https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"}
    puberty_block = app_text.split("const PUBERTY_STARTER_RESOURCES = [", 1)[1].split("];", 1)[0]
    allowed_app_urls = set(re.findall(r"url:\s*['\"]([^'\"]+)['\"]", puberty_block))
    assert len(allowed_app_urls) == 5, f"expected 5 curated puberty resource URLs, found {allowed_app_urls}"
    assert all(url.startswith("https://") for url in allowed_app_urls), allowed_app_urls
    pharmacology_block = app_text.split("const PHARMACOLOGY_STARTER_SOURCES = [", 1)[1].split("];", 1)[0]
    pharmacology_urls = set(re.findall(r"url:\s*['\"]([^'\"]+)['\"]", pharmacology_block))
    assert len(pharmacology_urls) == 5, f"expected 5 curated pharmacology source URLs, found {pharmacology_urls}"
    assert all(url.startswith("https://") for url in pharmacology_urls), pharmacology_urls
    allowed_app_urls |= pharmacology_urls
    endocrinology_block = app_text.split("const ENDOCRINOLOGY_STARTER_SOURCES = [", 1)[1].split("];", 1)[0]
    endocrinology_urls = set(re.findall(r"url:\s*['\"]([^'\"]+)['\"]", endocrinology_block))
    assert len(endocrinology_urls) == 5, f"expected 5 curated endocrinology source URLs, found {endocrinology_urls}"
    assert all(url.startswith("https://") for url in endocrinology_urls), endocrinology_urls
    allowed_app_urls |= endocrinology_urls
    if configured_url:
        allowed_urls.add(configured_url)
    for label, text in files.items():
        for url in re.findall(r"https?://[^\s\"'<>()]+", text):
            cleaned = url.rstrip(".,;:")
            if label == "app.js" and cleaned in allowed_app_urls:
                continue
            assert cleaned in allowed_urls, f"external URL token in {label}: {cleaned}"

    # No uploads, analytics beacons, tracking pixels or third-party embeds.
    for token in (
        "googletagmanager", "google-analytics.com", "plausible.io", "posthog",
        "mixpanel", "hotjar", "segment.com", "facebook.net", "gtag(",
    ):
        for label, text in files.items():
            assert token not in text.lower(), f"analytics token in {label}: {token}"
    for token in ('type="file"', "type=file", "<input type=file"):
        assert token not in html_text, f"file upload control in index.html: {token}"
    assert not re.search(r'(src|href)="https?://', html_text), "remote asset in index.html"
    assert "src=\"supabase-config.js\"" in html_text
    assert "src=\"cloud.js\"" in html_text
    assert "src=\"app.js\"" in html_text
    assert css_text.count("@import") == 0
    assert "url(http" not in css_text
    assert "if (!PROJECT_URL || !ANON_KEY) return;" in files["cloud.js"]
    # Config may be empty (offline demo) or a real Supabase project (cloud mode).
    if configured_url:
        assert re.fullmatch(r"https://[a-z0-9]+\.supabase\.co", configured_url), f"unexpected Supabase URL: {configured_url}"
        key_match = re.search(r'anonKey:\s*["\']([^"\']+)["\']', config_text)
        assert key_match, "configured anon key is missing"
        assert re.match(r"(sb_publishable_|eyJ)[A-Za-z0-9._-]+$", key_match.group(1)), "anon key must be a publishable or JWT key"
        assert "sb_secret_" not in config_text, "secret key must never ship"
        print("      static scan clean: Supabase origin plus CDN only; publishable key, no secret")
    else:
        assert re.search(r'url:\s*["\']\s*["\']', config_text), "shipped Supabase URL must be empty"
        assert re.search(r'anonKey:\s*["\']\s*["\']', config_text), "shipped anon key must be empty"
        print("      static scan clean: local assets only; sole remote reference is the supabase-js CDN")


def main():
    global BASE
    SHOTS.mkdir(parents=True, exist_ok=True)
    server, BASE = start_server()
    print(f"Serving {ROOT} at {BASE}")
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(channel="chrome", headless=True)
            for test in (
                test_setup_resume,
                test_plan_persistence,
                test_photo_skip_delete,
                test_age_gate,
                test_failure,
                test_320,
                test_progress,
                test_sample_profile,
                test_hair_toolkit,
                test_today_hair_entry,
                test_diet_board,
                test_diet_hydration_shopping,
                test_training_toolkit,
                test_today_training_entry,
                test_skincare_toolkit,
                test_today_skincare_entry,
                test_hygiene_shelf,
                test_hygiene_routines_replenish,
                test_today_hygiene_entry,
                test_fashion_wardrobe,
                test_fashion_outfits,
                test_today_fashion_entry,
                test_puberty_glossary,
                test_puberty_resources,
                test_puberty_questions,
                test_puberty_privacy_export_delete,
                test_pharmacology_organizer,
                test_pharmacology_entry_points,
                test_pharmacology_additive_state,
                test_endocrinology_toolkit,
                test_endocrinology_entry_points,
                test_endocrinology_additive_state,
                test_charisma_toolkit,
                test_charisma_entry_points,
                test_charisma_additive_state,
                test_debloating_toolkit,
                test_debloating_entry_points,
                test_debloating_additive_state,
                test_evidence_worksheet,
                test_evidence_entry_points,
                test_evidence_additive_state,
                test_habit_dashboard,
                test_today_puberty_entry,
                test_habit_entry_points,
                test_guide_settings_products,
                test_cloud_mock,
                test_cloud_restore_stale_local,
                test_cloud_upsert_retry,
                test_cloud_delete_all,
                test_static,
            ):
                test(browser)
            browser.close()
    finally:
        server.shutdown()

    passed = sum(1 for _, ok, _ in RESULTS if ok)
    print("\n===== RESULTS =====")
    for name, ok, err in RESULTS:
        print(("PASS" if ok else "FAIL"), "-", name, ("" if ok else f"::{err}"))
    print(f"{passed}/{len(RESULTS)} scenarios passed")
    print("screenshots:", SHOTS)
    sys.exit(0 if passed == len(RESULTS) else 1)


if __name__ == "__main__":
    main()
