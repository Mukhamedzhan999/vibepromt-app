"""Check one-time theme migration and the shared backdrop in an isolated browser."""
import os

from playwright.sync_api import sync_playwright


def exercise(page):
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.set_default_timeout(10000)
    page.goto(os.environ.get("BASE_URL", "http://127.0.0.1:5000/"),
              wait_until="domcontentloaded", timeout=60000)
    password = page.locator("input[type=password]")
    if password.count():
        password.fill(os.environ["VIBEAUDIT_PASSWORD"])
        password.press("Enter")
    page.wait_for_selector("#vp-text")

    def click(key):
        page.locator(f'[data-do="{key}"]:visible').first.click()

    def reload():
        page.reload(wait_until="domcontentloaded", timeout=60000)
        page.wait_for_selector("#vp-text")
        return page.evaluate("document.body.dataset.theme")

    for old in ("navy", "dark", "studio", "light"):
        page.evaluate("""theme => localStorage.setItem('vibe-preferences',
          JSON.stringify({theme, lang:'kk', ai:'gemini'}))""", old)
        assert reload() == ("light" if old == "light" else "crimson"), old
        saved = page.evaluate("JSON.parse(localStorage.getItem('vibe-preferences'))")
        assert saved["ai"] == "gemini" and saved["workspacePalette"] == 1

    click("settings")
    page.select_option("#theme-choice", "studio")
    page.keyboard.press("Escape")
    page.wait_for_url("**/#/home")
    assert reload() == "studio"
    click("settings")
    page.select_option("#theme-choice", "crimson")
    page.keyboard.press("Escape")
    page.wait_for_url("**/#/home")
    page.emulate_media(reduced_motion="no-preference")
    for key in ("ideas", "tools", "academic", "home", "audit"):
        click(key)
        assert page.locator("#vp-signal").is_visible(), key
        assert page.locator("#vp-motion:visible").count() == 1, key
        click("motion")
        assert page.locator("#vp-signal.still").count() == 1, key
        click("motion")
        assert page.locator("#vp-signal.still").count() == 0, key
    assert page.evaluate("""async () => {
      const bg = getComputedStyle(document.querySelector('#vp-signal'), '::before');
      const img = new Image();
      img.src = bg.backgroundImage.slice(5, -2);
      await img.decode();
      return img.naturalWidth > 0 && bg.animationName === 'signal-drift';
    }""")
    for lang, title in [("en", "Website and PDF review"), ("ru", "Анализ сайта и PDF"),
                        ("kk", "Сайт пен PDF талдауы")]:
        page.select_option("#vp-lang", lang)
        page.wait_for_selector("#audit .audit-intro h1:visible")
        assert page.inner_text("#audit h1") == title
        for width in (320, 390, 768, 1366):
            page.set_viewport_size({"width": width, "height": 768})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (lang, width)
            tabs = page.locator("#audit-form .tabs button").evaluate_all(
                "els => els.map(el=>el.getBoundingClientRect().top)")
            assert len(tabs) == 3 and len(set(tabs)) == 1, tabs
    for key, selector in [("projects", "#studio-modal"), ("settings", "#settings-dialog")]:
        click(key)
        assert "signal.jpg" in page.locator(selector).evaluate(
            "el=>getComputedStyle(el,'::backdrop').backgroundImage")
        page.keyboard.press("Escape")
        page.wait_for_url("**/#/audit")
    assert not errors, errors
    print("Theme migration, saved choice, backdrop, motion, translations and tabs passed.")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        exercise(browser.new_page(reduced_motion="reduce"))
        browser.close()
