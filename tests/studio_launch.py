"""Check the public launch and degraded network behavior with Chrome."""
import os
from playwright.sync_api import sync_playwright

base = os.getenv('BASE_URL', 'http://127.0.0.1:5140/').rstrip('/') + '/'
with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome')
    tab = browser.new_page(viewport={'width': 390, 'height': 844}, reduced_motion='no-preference')
    errors = []
    tab.on('pageerror', lambda e: errors.append(str(e)))
    tab.add_init_script("""window.launchCheck={};
    new MutationObserver(() => {
        const splash = document.getElementById("splash");
        if (!splash) return;
        if (!window.launchCheck.start) window.launchCheck.start=performance.now();
        if (splash.classList.contains("done") && !window.launchCheck.stop)
            window.launchCheck.stop=performance.now();
    }).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['class']})""")
    tab.goto(base+'#/settings', wait_until='domcontentloaded')
    tab.wait_for_selector('#vp-text')
    timing = tab.evaluate('window.launchCheck.stop-window.launchCheck.start')
    assert 2000 <= timing < 3100, timing
    assert tab.url.endswith('#/home')
    assert tab.locator('.wordmark').inner_text().strip() == 'VibePrompt'
    assert tab.locator('#splash').text_content().strip() == 'VibePrompt'
    assert tab.evaluate('document.fonts.check("800 32px Onest","ӘҒҚҢӨҰҮҺІ")')
    assert tab.evaluate('document.fonts.check("600 16px Golos Text","ӘҒҚҢӨҰҮҺІ")')
    tab.locator('[data-do=ideas]:visible').first.click()
    tab.emulate_media(reduced_motion='reduce')
    tab.route('**/signal.jpg', lambda route: route.abort())
    tab.reload(wait_until='domcontentloaded')
    tab.wait_for_selector('#vp-text')
    assert tab.url.endswith('#/home')
    assert tab.locator('#vp-signal').is_visible()
    assert 'radial-gradient' in tab.locator('#vp-signal').evaluate('el=>getComputedStyle(el).backgroundImage')
    assert tab.locator('#vp-motion').count() == 0
    assert tab.locator('#vp-signal').evaluate(
        "el=>getComputedStyle(el,'::before').animationName") == 'none'
    assert not errors, errors
    print('Launch, logo, local fonts, Studio route and background fallback passed',round(timing),'ms')
    browser.close()
