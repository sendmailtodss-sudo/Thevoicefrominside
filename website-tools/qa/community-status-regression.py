"""Offline community status regression: no accounts or production requests.

Run with the QA Playwright environment; QA_CHROMIUM may select an installed browser.
"""
import os
from pathlib import Path
import unittest

from playwright.sync_api import sync_playwright

SCRIPT = Path(__file__).resolve().parents[2] / "website/public/workshop-community.js"
MESSAGES = {
    "no": "Vi får ikke kontakt med fellesrommet akkurat nå. Utkast du har skrevet her, er ikke sendt.",
    "en": "We cannot reach the community room right now. Drafts you have written here have not been sent.",
}


class CommunityStatusTest(unittest.TestCase):
    def test_unavailable_message_once_and_retry_to_closed(self):
        with sync_playwright() as playwright:
            options = {"headless": True}
            if os.environ.get("QA_CHROMIUM"):
                options["executable_path"] = os.environ["QA_CHROMIUM"]
            browser = playwright.chromium.launch(**options)
            try:
                for lang, message in MESSAGES.items():
                    with self.subTest(lang=lang):
                        page = browser.new_page()
                        calls = []
                        errors = []
                        page.on("pageerror", lambda error: errors.append(str(error)))

                        def route(request):
                            url = request.request.url
                            if "/api/workshop/me?" in url:
                                calls.append(url)
                                closed = len(calls) > 2
                                request.fulfill(
                                    status=200 if closed else 503,
                                    content_type="application/json",
                                    body='{"enabled":false}' if closed else '{"error":"service_unavailable"}',
                                )
                            elif url.endswith("/workshop-community.js"):
                                request.fulfill(path=SCRIPT, content_type="application/javascript")
                            elif url.endswith("/creative-studio.js"):
                                # Independent component is outside this regression's scope.
                                request.fulfill(body="", content_type="application/javascript")
                            elif url == "https://community.test/":
                                request.fulfill(content_type="text/html", body=(
                                    f'<!doctype html><html lang="{lang}"><meta charset="utf-8"><body>'
                                    '<div id="community-root"></div>'
                                    '<script src="/workshop-community.js"></script></body></html>'
                                ))
                            else:
                                request.abort()

                        page.route("**/*", route)
                        page.goto("https://community.test/")
                        for attempt in range(2):
                            page.wait_for_function("document.querySelector('#community-root').getAttribute('aria-busy') === 'false'")
                            self.assertEqual(page.locator("body").inner_text().count(message), 1)
                            self.assertEqual(page.locator("#community-status").inner_text(), message)
                            self.assertEqual(page.locator("#community-status").get_attribute("role"), "status")
                            self.assertTrue(page.locator("#community-retry").is_visible())
                            self.assertTrue(page.locator("#community-retry").is_enabled())
                            self.assertFalse(page.locator("#community-enabled").is_visible())
                            page.locator("#community-retry").click()
                        page.wait_for_function("document.querySelector('#community-root').getAttribute('aria-busy') === 'false'")
                        self.assertTrue(page.locator("#community-closed").is_visible())
                        self.assertFalse(page.locator("#community-unavailable").is_visible())
                        self.assertEqual(page.locator("#community-status").inner_text(), "")
                        self.assertEqual(len(calls), 3)
                        self.assertTrue(all(url.endswith("?lang=" + lang) for url in calls))
                        self.assertEqual(errors, [])
                        page.close()
            finally:
                browser.close()


if __name__ == "__main__":
    unittest.main()
