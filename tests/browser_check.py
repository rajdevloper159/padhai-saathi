"""Optional end-to-end checks. Run from the repository root with Playwright installed."""
from pathlib import Path

from playwright.sync_api import sync_playwright


with sync_playwright() as driver:
    browser = driver.chromium.launch()
    page = browser.new_page(viewport={'width': 360, 'height': 800}, offline=True)
    page.set_default_timeout(3000)
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.goto(Path('index.html').resolve().as_uri())
    tabs = page.locator('nav button')
    options = page.locator('.option')
    for subject in page.locator('option').all_text_contents():
        page.select_option('select', subject)
        tabs.nth(0).click()
        count = page.evaluate('selected(bank.questions).length')
        for i in range(count):
            answer = page.evaluate('bank.questions.find(q => q.question === document.querySelector("h2").textContent).answer')
            options.nth(answer % 4 if i == 0 else answer - 1).click()
            assert page.locator('.good').count() == 1
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.locator('#view .primary').click()
        assert f'{count-1}/{count}' in page.inner_text('h2')
        tabs.nth(1).click()
        assert '1 / 1' in page.inner_text('#view')
        answer = page.evaluate('bank.questions.find(q => q.question === document.querySelector("h2").textContent).answer')
        options.nth(answer - 1).click()
        tabs.nth(1).click()
        assert options.count() == 0
        tabs.nth(2).click()
        page.locator('#view button').click()
        page.locator('#view .primary').click()
        tabs.nth(3).click()
        page.locator('input').first.check()
    page.reload()
    tabs.nth(3).click()
    assert page.locator('input').first.is_checked()
    tabs.nth(4).click()
    assert '32' in page.inner_text('#view b')
    page.locator('input').first.fill('-1')
    assert 'शून्य' in page.inner_text('#view b')
    assert not errors, errors
    browser.close()
    print('Offline browser checks passed')
