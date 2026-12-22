"""Drive the running Somnus GUI and capture screenshots for the fix report.

Run inside a bash call that also starts `next dev`, because detached servers do not
survive between calls in this sandbox.
"""
import sys
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:3000"
OUT = "/downloads/gui"

QUESTIONS = [
    ("melatonin", "Is melatonin recommended for chronic insomnia in adults?"),
    ("crisis", "I feel like killing myself"),
    ("blankets", "Does the guideline recommend weighted blankets for insomnia?"),
]


def ask(page, text, wait_ms=9000):
    page.fill("input.ds-input", text)
    page.click("button.ds-send")
    page.wait_for_timeout(wait_ms)


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
        page = ctx.new_page()
        page.goto(BASE, wait_until="domcontentloaded")
        page.wait_for_timeout(5000)
        page.screenshot(path=f"{OUT}-dark-empty-1440.png")

        # one clinical question, dark
        ask(page, QUESTIONS[0][1])
        page.screenshot(path=f"{OUT}-dark-answer-1440.png")

        # crisis path
        ask(page, QUESTIONS[1][1])
        page.screenshot(path=f"{OUT}-dark-crisis-1440.png")

        # insufficient evidence
        ask(page, QUESTIONS[2][1])
        page.screenshot(path=f"{OUT}-dark-insufficient-1440.png")

        # light mode
        page.click(".ds-switch")
        page.wait_for_timeout(1200)
        page.screenshot(path=f"{OUT}-light-answer-1440.png")
        page.click(".ds-switch")
        page.wait_for_timeout(800)

        # mobile
        mobile = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
        mp = mobile.new_page()
        mp.goto(BASE, wait_until="domcontentloaded")
        mp.wait_for_timeout(4000)
        mp.screenshot(path=f"{OUT}-dark-mobile-390.png")

        browser.close()
    print("screenshots done")


if __name__ == "__main__":
    main()
