"""Run from a checkout with Python Playwright and Chromium installed."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check(page):
    note = page.locator("#tip-note")
    expect(note).to_be_hidden()
    page.locator("#intro .primary").click()
    expect(note).to_have_attribute("data-tip", "city", timeout=30000)
    expect(page.locator(".tip-focus")).to_be_visible()
    note.locator(".ack").click()
    expect(note).to_have_attribute("data-tip", "desks")
    note.locator(".off").click()
    expect(page.locator(".tip-notice")).to_contain_text("Tips off")
    expect(page.locator(".tip-log details")).to_have_count(2)
    page.reload()
    page.locator("#cover").click()
    expect(page.locator(".tip-settings select")).to_have_value("off")
    page.locator(".tip-settings button").click()
    expect(note).to_have_attribute("data-tip", "city", timeout=30000)
    expect(page.locator(".tip-log details")).to_have_count(0)
    for name in ('city', 'desks', 'stamps', 'shifts', 'file'):
        expect(note).to_have_attribute("data-tip", name)
        expect(page.locator(".tip-focus")).to_be_visible()
        note.locator(".ack").click()
    expect(note).to_be_hidden()
    expect(page.locator(".tip-log details")).to_have_count(5)
    page.click('#sign')
    expect(page.locator('main[inert]')).to_be_visible()
    expect(note).to_be_hidden()
    expect(note).to_have_attribute("data-tip", "north", timeout=5000)
    expect(page.locator("main[inert], .playing")).to_have_count(0)
    expect(page.locator('.north-reply.tip-focus')).to_be_visible()
    note.locator(".off").click()
    page.reload()
    expect(page.locator(READY).first).to_be_visible(timeout=30000)
    for width in (320, 1280, 390):
        page.set_viewport_size({"width": width, "height": 844})
        assert page.evaluate("document.body.scrollWidth <= innerWidth")

    def sign(mode="normal", cue=None):
        page.locator(SIGN).click()
        skip = page.locator("#skip")
        if mode == "instant":
            expect(skip).to_be_hidden(timeout=150)
        else:
            expect(skip).to_be_visible()
            if cue:
                page.wait_for_function("selector => !!document.querySelector(selector)", arg=cue, timeout=3200)
            if mode == "tap":
                page.mouse.click(20, 140)
            elif mode == "escape":
                page.keyboard.press("Escape")
            elif mode == "reduce":
                page.emulate_media(reduced_motion="reduce")
            expect(skip).to_be_hidden(timeout=3500 if mode == "normal" else 600)
        expect(page.locator("main[inert], .playing, .flying")).to_have_count(0)

    click = page.click
    click('#verb [value="R"]')
    click('#scope [value="3"]')
    click('#undo')
    expect(page.locator('#scope [value="2"]')).to_have_attribute('aria-pressed', 'true')
    click('#scope [value="3"]')
    expect(page.locator('.carbon.levy')).to_be_visible()
    expect(page.locator('.wall em')).to_have_count(6)
    sign(cue='.chair.open')
    expect(page.locator('[data-trace="-1"]')).to_be_visible()
    for mode in ("tap", "escape", "reduce", "instant"):
        sign(mode)
    expect(page.locator('#replies article')).to_have_count(10)
    expect(page.locator('#round')).to_contain_text("Round 6")


READY, SIGN = "#city .ward", "#sign"


def main():
    root = Path(__file__).resolve().parents[1]
    handler = partial(Handler, directory=str(root))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=which("chromium"))
        page = browser.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        try:
            page.goto(f"http://127.0.0.1:{server.server_port}/")
            check(page)
            assert not errors, errors
        finally:
            browser.close()
            server.shutdown()


if __name__ == "__main__":
    main()
