/* ==========================================================================
   Interactive Postman-Style API Request & Schema Validation Simulator
   ========================================================================== */

import { showToast } from './interactions.js';

const API_PRESETS = {
  profile_ok: {
    id: 'profile_ok',
    label: 'GET Profile Schema (200 OK)',
    method: 'GET',
    url: '/api/qa-sandbox/profile',
    expectedStatus: 200,
    hasBody: false,
    defaultBody: '',
    validate: (status, elapsedMs, json) => [
      {
        name: 'Status code is 200 OK',
        passed: status === 200,
        detail: `Expected 200, received ${status}`,
      },
      {
        name: 'Response time is under 250ms',
        passed: elapsedMs < 250,
        detail: `${elapsedMs.toFixed(1)} ms`,
      },
      {
        name: 'Required string fields (name, role, location)',
        passed:
          typeof json?.name === 'string' &&
          typeof json?.role === 'string' &&
          typeof json?.location === 'string',
        detail:
          typeof json?.role === 'string'
            ? 'All required string keys present'
            : 'Missing or invalid "role" string field',
      },
      {
        name: 'Strict types: available is boolean & skills is non-empty array',
        passed:
          typeof json?.available === 'boolean' &&
          Array.isArray(json?.skills) &&
          json.skills.length > 0,
        detail:
          typeof json?.available === 'boolean' && Array.isArray(json?.skills)
            ? `boolean available + ${json.skills.length} skills`
            : `Received available=${typeof json?.available}, skills=${typeof json?.skills}`,
      },
    ],
    pmScript: `pm.test("Status code is 200 OK", () => {
  pm.response.to.have.status(200);
});

pm.test("Response matches QA profile schema", () => {
  const data = pm.response.json();
  pm.expect(data.name).to.be.a("string");
  pm.expect(data.role).to.be.a("string");
  pm.expect(data.available).to.be.a("boolean");
  pm.expect(data.skills).to.be.an("array").and.not.be.empty;
});`,
  },

  order_valid: {
    id: 'order_valid',
    label: 'POST Valid Order (201 Created)',
    method: 'POST',
    url: '/api/qa-sandbox/validate-order',
    expectedStatus: 201,
    hasBody: true,
    defaultBody: JSON.stringify(
      {
        orderId: 'ORD-2026-104',
        email: 'qa.reviewer@example.com',
        items: ['Playwright Suite', 'API Regression Pack'],
        total: 149.5,
      },
      null,
      2
    ),
    validate: (status, elapsedMs, json) => [
      {
        name: 'Status code is 201 Created',
        passed: status === 201,
        detail: `Expected 201, received ${status}`,
      },
      {
        name: 'Response time is under 250ms',
        passed: elapsedMs < 250,
        detail: `${elapsedMs.toFixed(1)} ms`,
      },
      {
        name: 'Business invariant: total > 0 and status === "accepted"',
        passed:
          typeof json?.total === 'number' &&
          json.total > 0 &&
          json?.status === 'accepted',
        detail: `total=${json?.total}, status=${json?.status}`,
      },
      {
        name: 'Email format & non-empty items array echoed cleanly',
        passed:
          typeof json?.email === 'string' &&
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(json.email) &&
          Array.isArray(json?.items) &&
          json.items.length > 0,
        detail: `email="${json?.email || ''}"`,
      },
    ],
    pmScript: `pm.test("Order accepted with 201 Created", () => {
  pm.response.to.have.status(201);
});

pm.test("Total is strictly positive & items valid", () => {
  const data = pm.response.json();
  pm.expect(data.total).to.be.above(0);
  pm.expect(data.status).to.eql("accepted");
  pm.expect(data.items).to.be.an("array").that.is.not.empty;
});`,
  },

  order_invalid: {
    id: 'order_invalid',
    label: 'POST Invalid Payload (Negative QA Test · 422)',
    method: 'POST',
    url: '/api/qa-sandbox/validate-order',
    expectedStatus: 422,
    hasBody: true,
    defaultBody: JSON.stringify(
      {
        orderId: '',
        email: 'not-an-email',
        items: [],
        total: -25,
      },
      null,
      2
    ),
    validate: (status, elapsedMs, json) => [
      {
        name: 'Server rejects invalid input with 422 Unprocessable Entity',
        passed: status === 422,
        detail: `Expected 422, received ${status}`,
      },
      {
        name: 'Response time is under 250ms',
        passed: elapsedMs < 250,
        detail: `${elapsedMs.toFixed(1)} ms`,
      },
      {
        name: 'Error payload provides descriptive details array',
        passed:
          typeof json?.error === 'string' &&
          Array.isArray(json?.details) &&
          json.details.length >= 1,
        detail: Array.isArray(json?.details)
          ? `${json.details.length} validation errors returned`
          : 'No details array returned (server accepted bad data)',
      },
    ],
    pmScript: `pm.test("Invalid payload rejected with 422", () => {
  pm.response.to.have.status(422);
});

pm.test("Validation details array explains failures", () => {
  const data = pm.response.json();
  pm.expect(data.details).to.be.an("array").and.not.be.empty;
});`,
  },

  auth_401: {
    id: 'auth_401',
    label: 'GET Protected Endpoint (401 Unauthorized)',
    method: 'GET',
    url: '/api/qa-sandbox/status/401',
    expectedStatus: 401,
    hasBody: false,
    defaultBody: '',
    validate: (status, elapsedMs, json) => [
      {
        name: 'Unauthenticated request returns 401 Unauthorized',
        passed: status === 401,
        detail: `Expected 401, received ${status}`,
      },
      {
        name: 'Response time is under 250ms',
        passed: elapsedMs < 250,
        detail: `${elapsedMs.toFixed(1)} ms`,
      },
      {
        name: 'Error response includes requestId & message without leaking stack',
        passed:
          typeof json?.requestId === 'string' &&
          typeof json?.message === 'string' &&
          !('stack' in (json || {})),
        detail: `requestId=${json?.requestId || 'missing'}`,
      },
    ],
    pmScript: `pm.test("Protected route enforces 401 Unauthorized", () => {
  pm.response.to.have.status(401);
});

pm.test("Error response excludes internal stack traces", () => {
  const data = pm.response.json();
  pm.expect(data).to.have.property("requestId");
  pm.expect(data).to.not.have.property("stack");
});`,
  },
};

export function initApiValidator() {
  const root = document.getElementById('qa-api-validator');
  if (!root) return;

  const presetSelect = document.getElementById('api-preset-select');
  const methodBadge = document.getElementById('api-method-badge');
  const urlDisplay = document.getElementById('api-url-display');
  const defectCheckbox = document.getElementById('api-simulate-defect');
  const defectToggleWrap = document.getElementById('api-defect-wrap');
  const bodyWrap = document.getElementById('api-body-wrap');
  const bodyTextarea = document.getElementById('api-request-body');
  const sendBtn = document.getElementById('api-send-btn');
  const copyPmBtn = document.getElementById('api-copy-pm-btn');
  const statusPill = document.getElementById('api-response-status');
  const latencyEl = document.getElementById('api-response-latency');
  const assertionsSummaryEl = document.getElementById('api-assertions-summary');
  const assertionsListEl = document.getElementById('api-assertions-list');
  const responseJsonEl = document.getElementById('api-response-json');

  let activePresetKey = 'profile_ok';

  const syncPresetUI = () => {
    const preset = API_PRESETS[activePresetKey] || API_PRESETS.profile_ok;
    const supportsDefect =
      preset.id === 'profile_ok' ||
      preset.id === 'order_valid' ||
      preset.id === 'order_invalid';

    if (methodBadge) methodBadge.textContent = preset.method;
    if (urlDisplay) {
      const defectSuffix = supportsDefect && defectCheckbox?.checked ? '?simulateDefect=1' : '';
      urlDisplay.textContent = `${preset.url}${defectSuffix}`;
    }

    if (defectToggleWrap) {
      defectToggleWrap.hidden = !supportsDefect;
    }

    if (bodyWrap && bodyTextarea) {
      bodyWrap.hidden = !preset.hasBody;
      bodyTextarea.value = preset.defaultBody;
    }
  };

  const renderAssertions = (results) => {
    if (!assertionsListEl || !assertionsSummaryEl) return;
    const passedCount = results.filter((r) => r.passed).length;
    const allPassed = passedCount === results.length;

    assertionsSummaryEl.textContent = allPassed
      ? `${passedCount}/${results.length} Assertions Passed`
      : `${passedCount}/${results.length} Passed · ${results.length - passedCount} Failed`;
    assertionsSummaryEl.className = `qa-api-assert-summary ${allPassed ? 'is-pass' : 'is-fail'}`;

    assertionsListEl.replaceChildren();
    results.forEach((item) => {
      const li = document.createElement('li');
      li.className = `qa-api-assert-item ${item.passed ? 'is-pass' : 'is-fail'}`;

      const badge = document.createElement('span');
      badge.className = 'qa-api-assert-tag';
      badge.textContent = item.passed ? 'PASS' : 'FAIL';

      const textWrap = document.createElement('div');
      const titleEl = document.createElement('strong');
      titleEl.textContent = item.name;
      const detailEl = document.createElement('span');
      detailEl.className = 'qa-api-assert-detail';
      detailEl.textContent = item.detail;

      textWrap.append(titleEl, detailEl);
      li.append(badge, textWrap);
      assertionsListEl.appendChild(li);
    });
  };

  const runRequest = async () => {
    const preset = API_PRESETS[activePresetKey] || API_PRESETS.profile_ok;
    const supportsDefect =
      preset.id === 'profile_ok' ||
      preset.id === 'order_valid' ||
      preset.id === 'order_invalid';
    const targetUrl =
      supportsDefect && defectCheckbox?.checked
        ? `${preset.url}?simulateDefect=1`
        : preset.url;

    const options = {
      method: preset.method,
      headers: { Accept: 'application/json' },
    };

    if (preset.hasBody && bodyTextarea) {
      try {
        JSON.parse(bodyTextarea.value);
      } catch {
        showToast('Invalid JSON in request body');
        return;
      }
      options.headers['Content-Type'] = 'application/json';
      options.body = bodyTextarea.value;
    }

    if (sendBtn) sendBtn.disabled = true;
    const start = performance.now();

    try {
      const res = await fetch(targetUrl, options);
      const elapsedMs = performance.now() - start;
      let parsed = null;
      const rawText = await res.text();
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = { raw: rawText };
      }

      if (statusPill) {
        statusPill.textContent = `HTTP ${res.status}`;
        statusPill.className = `qa-api-status ${res.status < 400 ? 'is-ok' : 'is-err'}`;
      }
      if (latencyEl) {
        latencyEl.textContent = `${elapsedMs.toFixed(1)} ms`;
      }
      if (responseJsonEl) {
        responseJsonEl.textContent = JSON.stringify(parsed, null, 2);
      }

      const checks = preset.validate(res.status, elapsedMs, parsed);
      const contentType = res.headers.get('content-type') || '';
      checks.splice(1, 0, {
        name: 'Content-Type header is application/json',
        passed: contentType.toLowerCase().includes('application/json'),
        detail: contentType || 'Missing header',
      });

      renderAssertions(checks);
    } catch (err) {
      if (statusPill) {
        statusPill.textContent = 'Network Error';
        statusPill.className = 'qa-api-status is-err';
      }
      if (responseJsonEl) {
        responseJsonEl.textContent = String(err);
      }
    } finally {
      if (sendBtn) sendBtn.disabled = false;
    }
  };

  presetSelect?.addEventListener('change', () => {
    activePresetKey = presetSelect.value;
    syncPresetUI();
    runRequest();
  });

  defectCheckbox?.addEventListener('change', () => {
    syncPresetUI();
    runRequest();
  });

  sendBtn?.addEventListener('click', runRequest);

  copyPmBtn?.addEventListener('click', async () => {
    const preset = API_PRESETS[activePresetKey] || API_PRESETS.profile_ok;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(preset.pmScript);
      }
      showToast('Copied Postman test script');
    } catch {
      showToast('Unable to copy Postman script');
    }
  });

  syncPresetUI();
  runRequest();
}
