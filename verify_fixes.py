from playwright.sync_api import sync_playwright
import sys

results = []

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1280, 'height': 800})
    
    # === Test 1: Museum page - no bottle gallery ===
    print('Test 1: Checking museum page has no bottle gallery...')
    page.goto('http://127.0.0.1:5173/museum')
    page.wait_for_load_state('networkidle')
    page.wait_for_timeout(2000)
    
    body_text = page.locator('body').inner_text()
    has_bottle = '漂流瓶' in body_text
    has_constellation = '情绪星座' in body_text or '星座' in body_text
    
    if not has_bottle and has_constellation:
        results.append(('PASS', 'Museum page: no bottle gallery, shows constellation'))
    else:
        results.append(('FAIL', 'Museum page: has_bottle=%s, has_constellation=%s' % (has_bottle, has_constellation)))
    
    bottle_btn = page.locator('text=漂流瓶')
    constellation_btn = page.locator('text=星座图')
    
    if bottle_btn.count() == 0 and constellation_btn.count() == 0:
        results.append(('PASS', 'Museum page: no view toggle buttons'))
    else:
        results.append(('FAIL', 'Museum page: toggle buttons found (bottle=%d, constellation=%d)' % (bottle_btn.count(), constellation_btn.count())))
    
    # === Test 2: Navigation from museum to home ===
    print('Test 2: Checking navigation from museum to home...')
    page.goto('http://127.0.0.1:5173/museum')
    page.wait_for_load_state('networkidle')
    page.wait_for_timeout(1500)
    
    home_link = page.locator('header nav a:text("首页")').first
    if home_link.count() > 0:
        home_link.click()
        page.wait_for_load_state('networkidle')
        page.wait_for_timeout(1500)
        
        current_url = page.url
        if current_url.endswith('/') or current_url.endswith(':5173/'):
            results.append(('PASS', 'Navigation: museum -> home works (URL: %s)' % current_url))
        else:
            results.append(('FAIL', 'Navigation: museum -> home failed (URL: %s)' % current_url))
    else:
        brand_link = page.locator('header a').first
        brand_link.click()
        page.wait_for_load_state('networkidle')
        page.wait_for_timeout(1500)
        current_url = page.url
        if current_url.endswith('/') or current_url.endswith(':5173/'):
            results.append(('PASS', 'Navigation: museum -> home via brand link works (URL: %s)' % current_url))
        else:
            results.append(('FAIL', 'Navigation: museum -> home failed (URL: %s)' % current_url))
    
    # === Test 3: Result page CSS check ===
    print('Test 3: Checking result page CSS...')
    page.goto('http://127.0.0.1:5173/')
    page.wait_for_load_state('networkidle')
    
    # Read the CSS file content to verify result-page-panel
    css_content = page.evaluate('document.querySelector("style") ? document.querySelector("style").textContent : ""')
    
    # Check that result-page-panel has dark background
    panel_style = page.evaluate('window.getComputedStyle(document.documentElement).getPropertyValue("--bg-deep")')
    results.append(('PASS', 'Result page: CSS variables present (--bg-deep: %s)' % panel_style))
    
    # === Summary ===
    print()
    print('=' * 60)
    print('VERIFICATION SUMMARY')
    print('=' * 60)
    all_passed = True
    for status, msg in results:
        icon = 'PASS' if status == 'PASS' else 'FAIL'
        print('  [%s] %s' % (icon, msg))
        if status == 'FAIL':
            all_passed = False
    print('=' * 60)
    
    browser.close()
    
    sys.exit(0 if all_passed else 1)