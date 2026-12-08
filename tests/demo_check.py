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
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT / "tests" / "screenshots"
BASE = ""
KEY = "ascensionPal.demo.v1"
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


def stored(page):
    return page.evaluate(f"() => {{ const raw = localStorage.getItem('{KEY}'); return raw ? JSON.parse(raw) : null; }}")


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


@scenario("Setup saves and resumes at the saved step")
def test_setup_resume(page, context, errors):
    goto(page)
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


@scenario("Static files contain no uploads, network calls or external assets")
def test_static(page, context, errors):
    app_text = (ROOT / "app.js").read_text(encoding="utf-8")
    html_text = (ROOT / "index.html").read_text(encoding="utf-8")
    css_text = (ROOT / "styles.css").read_text(encoding="utf-8")

    for token in ("fetch(", "XMLHttpRequest", "WebSocket(", "navigator.sendBeacon"):
        assert token not in app_text, f"network token in app.js: {token}"
    for token in ("http://", "https://"):
        for label, text in (("app.js", app_text), ("index.html", html_text), ("styles.css", css_text)):
            assert token not in text, f"external URL token in {label}: {token}"
    assert 'type="file"' not in html_text and "type=file" not in html_text
    assert "<script src=" in html_text and 'src="app.js"' in html_text
    assert css_text.count("@import") == 0
    assert "url(http" not in css_text
    print("      offline/static scan clean for index.html, styles.css, app.js")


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
                test_guide_settings_products,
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
