/* ==========================================================================
   Interactive Test Scenario & Python/Pytest Template Generator
   ========================================================================== */

import { showToast } from './interactions.js';
import { burstSuccessParticles } from './animations.js';

const APP_PROFILES = {
  web: {
    label: 'Web Application (UI)',
    filename: 'test_web_app.py',
    defaultUrl: 'https://app.example.com',
    scenarios: {
      positive: [
        {
          id: 'TC-UI-01',
          title: 'Primary user login and dashboard navigation',
          expected: 'Authenticated user lands on dashboard with visible navigation items.',
        },
        {
          id: 'TC-UI-02',
          title: 'Core form submission with valid inputs',
          expected: 'Success confirmation renders and submitted state persists after reload.',
        },
      ],
      negative: [
        {
          id: 'TC-UI-03',
          title: 'Empty or malformed credentials rejected gracefully',
          expected: 'Inline validation message appears; unauthenticated session cannot bypass route.',
        },
        {
          id: 'TC-UI-04',
          title: 'Mobile viewport (390x844) layout integrity',
          expected: 'Primary actions remain visible without horizontal overflow.',
        },
      ],
    },
  },
  api: {
    label: 'REST API Service',
    filename: 'test_rest_api.py',
    defaultUrl: 'https://api.example.com/v1',
    scenarios: {
      positive: [
        {
          id: 'TC-API-01',
          title: 'GET resource collection returns HTTP 200 and expected schema',
          expected: 'Response JSON contains required keys, valid types, and non-empty list.',
        },
        {
          id: 'TC-API-02',
          title: 'POST creates record and returns HTTP 201 with resource ID',
          expected: 'Subsequent GET by ID matches created payload fields.',
        },
      ],
      negative: [
        {
          id: 'TC-API-03',
          title: 'Unauthenticated request blocked with HTTP 401',
          expected: 'Protected endpoint rejects missing or invalid bearer token.',
        },
        {
          id: 'TC-API-04',
          title: 'Malformed JSON payload returns HTTP 400/422 validation error',
          expected: 'Server responds with structured error detail without 500 tracebacks.',
        },
      ],
    },
  },
  ecommerce: {
    label: 'E-Commerce Checkout',
    filename: 'test_checkout_flow.py',
    defaultUrl: 'https://shop.example.com',
    scenarios: {
      positive: [
        {
          id: 'TC-EC-01',
          title: 'Add item to cart and verify subtotal recalculation',
          expected: 'Cart badge count and line-item total match unit price * quantity.',
        },
        {
          id: 'TC-EC-02',
          title: 'Complete checkout form with valid shipping details',
          expected: 'Order summary displays accurate total and confirmation reference.',
        },
      ],
      negative: [
        {
          id: 'TC-EC-03',
          title: 'Invalid promo code or zero/negative quantity rejected',
          expected: 'Discount is not applied and quantity stays within valid bounds.',
        },
        {
          id: 'TC-EC-04',
          title: 'Out-of-stock item cannot proceed to payment step',
          expected: 'Checkout action stays disabled with clear stock notice.',
        },
      ],
    },
  },
  admin: {
    label: 'Admin & RBAC Portal',
    filename: 'test_admin_rbac.py',
    defaultUrl: 'https://admin.example.com',
    scenarios: {
      positive: [
        {
          id: 'TC-ADM-01',
          title: 'Admin role creates, updates, and filters user records',
          expected: 'Table state updates accurately and audit log records the change.',
        },
        {
          id: 'TC-ADM-02',
          title: 'Role permission enforcement across restricted routes',
          expected: 'Authorized administrator views management controls cleanly.',
        },
      ],
      negative: [
        {
          id: 'TC-ADM-03',
          title: 'Standard user denied access to admin endpoints and routes',
          expected: 'Application returns HTTP 403 or redirects to access-denied state.',
        },
        {
          id: 'TC-ADM-04',
          title: 'Duplicate identifier or invalid role assignment blocked',
          expected: 'Server rejects conflict with clear validation feedback.',
        },
      ],
    },
  },
};

function sanitizePythonString(value, fallback) {
  const cleaned = (value || '').trim() || fallback;
  return cleaned.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, '');
}

function buildPytestTemplate({ appType, runner, baseUrl, includePositive, includeNegative, includeParametrize, includeFixtures }) {
  const safeUrl = sanitizePythonString(baseUrl, APP_PROFILES[appType].defaultUrl);
  const lines = [];

  if (appType === 'api') {
    lines.push('import pytest');
    lines.push('import requests');
    lines.push('');
    lines.push(`BASE_URL = "${safeUrl}"`);
    lines.push('');
    if (includeFixtures) {
      lines.push('@pytest.fixture(scope="module")');
      lines.push('def api_session():');
      lines.push('    session = requests.Session()');
      lines.push('    session.headers.update({"Accept": "application/json"})');
      lines.push('    yield session');
      lines.push('    session.close()');
      lines.push('');
    }
    const arg = includeFixtures ? 'api_session' : '';
    const client = includeFixtures ? 'api_session' : 'requests';

    if (includePositive) {
      lines.push(`def test_get_resources_returns_200(${arg}):`);
      lines.push(`    response = ${client}.get(f"{BASE_URL}/items", timeout=10)`);
      lines.push('    assert response.status_code == 200');
      lines.push('    payload = response.json()');
      lines.push('    assert isinstance(payload, (list, dict))');
      lines.push('');
    }

    if (includeNegative) {
      if (includeParametrize) {
        lines.push('@pytest.mark.parametrize("bad_payload", [{}, {"name": ""}, {"invalid_field": 123}])');
        lines.push(`def test_reject_invalid_payload(${arg ? `${arg}, ` : ''}bad_payload):`);
        lines.push(`    response = ${client}.post(f"{BASE_URL}/items", json=bad_payload, timeout=10)`);
        lines.push('    assert response.status_code in (400, 422)');
      } else {
        lines.push(`def test_unauthorized_request_blocked(${arg}):`);
        lines.push(`    response = ${client}.get(f"{BASE_URL}/admin/audit", timeout=10)`);
        lines.push('    assert response.status_code in (401, 403)');
      }
      lines.push('');
    }
    return lines.join('\n').trimEnd() + '\n';
  }

  // UI App Types (web, ecommerce, admin)
  const useSelenium = runner === 'selenium';
  lines.push('import pytest');
  if (useSelenium) {
    lines.push('from selenium import webdriver');
    lines.push('from selenium.webdriver.common.by import By');
    lines.push('from selenium.webdriver.support.ui import WebDriverWait');
    lines.push('from selenium.webdriver.support import expected_conditions as EC');
  } else {
    lines.push('from playwright.sync_api import Page, expect');
  }
  lines.push('');
  lines.push(`BASE_URL = "${safeUrl}"`);
  lines.push('');

  if (includeFixtures) {
    if (useSelenium) {
      lines.push('@pytest.fixture');
      lines.push('def driver():');
      lines.push('    options = webdriver.ChromeOptions()');
      lines.push('    options.add_argument("--headless=new")');
      lines.push('    browser = webdriver.Chrome(options=options)');
      lines.push('    yield browser');
      lines.push('    browser.quit()');
    } else {
      lines.push('@pytest.fixture(autouse=True)');
      lines.push('def open_app(page: Page):');
      lines.push('    page.goto(BASE_URL, wait_until="domcontentloaded")');
      lines.push('    yield page');
    }
    lines.push('');
  }

  const arg = useSelenium ? 'driver' : 'page: Page';
  const gotoLine = useSelenium
    ? '    driver.get(BASE_URL)'
    : '    page.goto(BASE_URL, wait_until="domcontentloaded")';

  if (appType === 'web') {
    if (includePositive) {
      lines.push(`def test_primary_landing_and_navigation(${arg}):`);
      if (!includeFixtures || useSelenium) lines.push(gotoLine);
      if (useSelenium) {
        lines.push('    heading = WebDriverWait(driver, 10).until(EC.visibility_of_element_located((By.TAG_NAME, "h1")))');
        lines.push('    assert heading.is_displayed()');
      } else {
        lines.push('    expect(page.locator("h1").first).to_be_visible()');
        lines.push('    expect(page).to_have_url(BASE_URL if BASE_URL.endswith("/") else f"{BASE_URL}/")');
      }
      lines.push('');
    }
    if (includeNegative) {
      if (includeParametrize) {
        lines.push('@pytest.mark.parametrize("email,password", [("", "secret"), ("invalid-email", "123")])');
        lines.push(`def test_invalid_login_rejected(${arg}, email, password):`);
      } else {
        lines.push(`def test_empty_login_shows_validation(${arg}):`);
        lines.push('    email, password = "", ""');
      }
      if (!includeFixtures || useSelenium) lines.push(gotoLine);
      if (useSelenium) {
        lines.push('    driver.find_element(By.CSS_SELECTOR, "[type=\'email\']").send_keys(email)');
        lines.push('    driver.find_element(By.CSS_SELECTOR, "[type=\'password\']").send_keys(password)');
        lines.push('    driver.find_element(By.CSS_SELECTOR, "button[type=\'submit\']").click()');
        lines.push('    assert "dashboard" not in driver.current_url');
      } else {
        lines.push('    page.get_by_label("Email").fill(email)');
        lines.push('    page.get_by_label("Password").fill(password)');
        lines.push('    page.get_by_role("button", name="Sign in").click()');
        lines.push('    expect(page.get_by_role("alert")).to_be_visible()');
      }
      lines.push('');
    }
  } else if (appType === 'ecommerce') {
    if (includePositive) {
      lines.push(`def test_add_to_cart_updates_subtotal(${arg}):`);
      if (!includeFixtures || useSelenium) lines.push(gotoLine);
      if (useSelenium) {
        lines.push('    driver.find_element(By.CSS_SELECTOR, "[data-testid=\'add-to-cart\']").click()');
        lines.push('    badge = driver.find_element(By.CSS_SELECTOR, "[data-testid=\'cart-count\']")');
        lines.push('    assert badge.text == "1"');
      } else {
        lines.push('    page.get_by_test_id("add-to-cart").first.click()');
        lines.push('    expect(page.get_by_test_id("cart-count")).to_have_text("1")');
      }
      lines.push('');
    }
    if (includeNegative) {
      if (includeParametrize) {
        lines.push('@pytest.mark.parametrize("promo_code", ["EXPIRED2020", "INVALID!", ""])');
        lines.push(`def test_invalid_promo_code_rejected(${arg}, promo_code):`);
      } else {
        lines.push(`def test_invalid_promo_code_rejected(${arg}):`);
        lines.push('    promo_code = "EXPIRED2020"');
      }
      if (!includeFixtures || useSelenium) lines.push(gotoLine);
      if (useSelenium) {
        lines.push('    driver.find_element(By.NAME, "promo").send_keys(promo_code)');
        lines.push('    driver.find_element(By.CSS_SELECTOR, "[data-testid=\'apply-promo\']").click()');
        lines.push('    assert driver.find_element(By.CSS_SELECTOR, "[role=\'alert\']").is_displayed()');
      } else {
        lines.push('    page.get_by_label("Promo code").fill(promo_code)');
        lines.push('    page.get_by_test_id("apply-promo").click()');
        lines.push('    expect(page.get_by_role("alert")).to_be_visible()');
      }
      lines.push('');
    }
  } else if (appType === 'admin') {
    if (includePositive) {
      lines.push(`def test_admin_filters_audit_table(${arg}):`);
      if (!includeFixtures || useSelenium) lines.push(gotoLine);
      if (useSelenium) {
        lines.push('    table = WebDriverWait(driver, 10).until(EC.visibility_of_element_located((By.TAG_NAME, "table")))');
        lines.push('    assert table.is_displayed()');
      } else {
        lines.push('    expect(page.get_by_role("table")).to_be_visible()');
        lines.push('    page.get_by_placeholder("Filter users...").fill("qa")');
        lines.push('    expect(page.get_by_role("row").first).to_be_visible()');
      }
      lines.push('');
    }
    if (includeNegative) {
      if (includeParametrize) {
        lines.push('@pytest.mark.parametrize("restricted_path", ["/admin/users", "/admin/settings"])');
        lines.push(`def test_non_admin_blocked_from_restricted_routes(${arg}, restricted_path):`);
      } else {
        lines.push(`def test_non_admin_blocked_from_admin_route(${arg}):`);
        lines.push('    restricted_path = "/admin/users"');
      }
      if (useSelenium) {
        lines.push('    driver.get(f"{BASE_URL}{restricted_path}")');
        lines.push('    assert "/login" in driver.current_url or "403" in driver.page_source');
      } else {
        lines.push('    page.goto(f"{BASE_URL}{restricted_path}")');
        lines.push('    expect(page.get_by_text("Access denied")).to_be_visible()');
      }
      lines.push('');
    }
  }

  return lines.join('\n').trimEnd() + '\n';
}

export function initTestScenarioGenerator() {
  const appTabs = Array.from(document.querySelectorAll('[data-gen-app]'));
  const runnerSelect = document.getElementById('gen-runner');
  const urlInput = document.getElementById('gen-url');
  const chkPositive = document.getElementById('gen-opt-positive');
  const chkNegative = document.getElementById('gen-opt-negative');
  const chkParam = document.getElementById('gen-opt-param');
  const chkFixture = document.getElementById('gen-opt-fixture');
  const scenarioList = document.getElementById('gen-scenarios-list');
  const codeOutput = document.getElementById('gen-code-output');
  const filenameEl = document.getElementById('gen-filename');
  const regenerateBtn = document.getElementById('gen-regenerate-btn');
  const copyBtn = document.getElementById('gen-copy-btn');
  const downloadBtn = document.getElementById('gen-download-btn');

  if (!scenarioList || !codeOutput) return;

  let currentApp = 'web';

  const render = () => {
    const profile = APP_PROFILES[currentApp];
    const includePositive = chkPositive ? chkPositive.checked : true;
    const includeNegative = chkNegative ? chkNegative.checked : true;
    const includeParametrize = chkParam ? chkParam.checked : true;
    const includeFixtures = chkFixture ? chkFixture.checked : true;

    // Ensure at least one scenario group stays enabled
    if (!includePositive && !includeNegative && chkPositive) {
      chkPositive.checked = true;
    }

    if (runnerSelect) {
      const apiOpt = runnerSelect.querySelector('option[value="requests"]');
      if (currentApp === 'api') {
        runnerSelect.value = 'requests';
        runnerSelect.disabled = true;
      } else {
        runnerSelect.disabled = false;
        if (runnerSelect.value === 'requests') {
          runnerSelect.value = 'playwright';
        }
        if (apiOpt) apiOpt.disabled = true;
      }
      if (currentApp === 'api' && apiOpt) {
        apiOpt.disabled = false;
      }
    }

    const runner = runnerSelect ? runnerSelect.value : 'playwright';
    const baseUrl = urlInput ? urlInput.value : profile.defaultUrl;

    // Render Scenario Checklist
    const items = [
      ...(chkPositive?.checked ? profile.scenarios.positive : []),
      ...(chkNegative?.checked ? profile.scenarios.negative : []),
    ];

    scenarioList.innerHTML = '';
    items.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'qa-scenario-item';

      const head = document.createElement('div');
      head.className = 'qa-scenario-item__head';
      const idSpan = document.createElement('span');
      idSpan.className = 'qa-scenario-item__id';
      idSpan.textContent = item.id;
      const titleSpan = document.createElement('strong');
      titleSpan.textContent = item.title;
      head.append(idSpan, titleSpan);

      const expectedP = document.createElement('p');
      expectedP.className = 'qa-scenario-item__expected';
      expectedP.textContent = `Expected: ${item.expected}`;

      li.append(head, expectedP);
      scenarioList.appendChild(li);
    });

    if (filenameEl) filenameEl.textContent = profile.filename;

    codeOutput.textContent = buildPytestTemplate({
      appType: currentApp,
      runner,
      baseUrl,
      includePositive: Boolean(chkPositive?.checked),
      includeNegative: Boolean(chkNegative?.checked),
      includeParametrize,
      includeFixtures,
    });
  };

  appTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      currentApp = tab.getAttribute('data-gen-app') || 'web';
      appTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      if (urlInput) {
        urlInput.value = APP_PROFILES[currentApp].defaultUrl;
      }
      render();
    });
  });

  [runnerSelect, urlInput, chkPositive, chkNegative, chkParam, chkFixture].forEach((el) => {
    el?.addEventListener('change', render);
    if (el === urlInput) el.addEventListener('input', render);
  });

  regenerateBtn?.addEventListener('click', () => {
    render();
    showToast(`Generated ${APP_PROFILES[currentApp].filename}`);
  });

  copyBtn?.addEventListener('click', async () => {
    const code = codeOutput.textContent || '';
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        const tmp = document.createElement('textarea');
        tmp.value = code;
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        tmp.remove();
      }
      burstSuccessParticles(copyBtn);
      showToast(`Copied ${APP_PROFILES[currentApp].filename}`);
    } catch {
      showToast('Unable to copy automatically');
    }
  });

  downloadBtn?.addEventListener('click', () => {
    const code = codeOutput.textContent || '';
    const filename = APP_PROFILES[currentApp].filename;
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    burstSuccessParticles(downloadBtn);
    showToast(`Downloaded ${filename}`);
  });

  render();
}
