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
    supportsDefect: true,
    hasBody: false,
    defaultBody: '',
    defaultDelayMs: 0,
    defaultTimeoutMs: 3000,
    expectJson: true,
    validate: ({ status, elapsedMs, json }) => [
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
    supportsDefect: true,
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
    defaultDelayMs: 0,
    defaultTimeoutMs: 3000,
    expectJson: true,
    validate: ({ status, elapsedMs, json }) => [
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
    supportsDefect: true,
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
    defaultDelayMs: 0,
    defaultTimeoutMs: 3000,
    expectJson: true,
    validate: ({ status, elapsedMs, json }) => [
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
    supportsDefect: false,
    hasBody: false,
    defaultBody: '',
    defaultDelayMs: 0,
    defaultTimeoutMs: 3000,
    expectJson: true,
    validate: ({ status, elapsedMs, json }) => [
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

  edge_rate_limit: {
    id: 'edge_rate_limit',
    label: 'GET Rate Limit Exceeded (429 + Retry-After)',
    method: 'GET',
    url: '/api/qa-sandbox/edge/rate-limit',
    supportsDefect: true,
    hasBody: false,
    defaultBody: '',
    defaultDelayMs: 0,
    defaultTimeoutMs: 3000,
    expectJson: true,
    validate: ({ status, headers, json }) => {
      const retryAfter = headers.get('retry-after');
      const remaining = headers.get('x-ratelimit-remaining');
      return [
        {
          name: 'Status code is 429 Too Many Requests',
          passed: status === 429,
          detail: `Expected 429, received ${status}`,
        },
        {
          name: 'Retry-After header is present and numeric',
          passed: Boolean(retryAfter && Number(retryAfter) > 0),
          detail: retryAfter ? `Retry-After: ${retryAfter}s` : 'Missing Retry-After header',
        },
        {
          name: 'X-RateLimit-Remaining reports 0',
          passed: remaining === '0',
          detail: remaining !== null ? `Remaining: ${remaining}` : 'Missing header',
        },
        {
          name: 'Response flags retryable: true with requestId',
          passed: json?.retryable === true && typeof json?.requestId === 'string',
          detail: `retryable=${json?.retryable}, requestId=${json?.requestId || 'missing'}`,
        },
      ];
    },
    pmScript: `pm.test("Rate limiter returns 429", () => {
  pm.response.to.have.status(429);
});

pm.test("Retry-After & rate limit headers are set", () => {
  pm.response.to.have.header("Retry-After");
  pm.expect(pm.response.headers.get("X-RateLimit-Remaining")).to.eql("0");
  pm.expect(pm.response.json().retryable).to.eql(true);
});`,
  },

  edge_502: {
    id: 'edge_502',
    label: 'GET Upstream Gateway Error (502 Bad Gateway)',
    method: 'GET',
    url: '/api/qa-sandbox/edge/partial-502',
    supportsDefect: true,
    hasBody: false,
    defaultBody: '',
    defaultDelayMs: 0,
    defaultTimeoutMs: 3000,
    expectJson: true,
    validate: ({ status, json, jsonValid }) => [
      {
        name: 'Status code is 502 Bad Gateway',
        passed: status === 502,
        detail: `Expected 502, received ${status}`,
      },
      {
        name: 'Error body is structured JSON (no raw proxy text)',
        passed: jsonValid && typeof json?.error === 'string',
        detail: jsonValid ? `error="${json?.error}"` : 'Unstructured non-JSON error returned',
      },
      {
        name: 'Includes correlation requestId & retryable flag',
        passed: typeof json?.requestId === 'string' && json?.retryable === true,
        detail: `requestId=${json?.requestId || 'missing'}, retryable=${json?.retryable}`,
      },
    ],
    pmScript: `pm.test("Returns structured 502 Bad Gateway JSON", () => {
  pm.response.to.have.status(502);
  pm.response.to.be.json;
  const data = pm.response.json();
  pm.expect(data).to.have.property("requestId");
  pm.expect(data.retryable).to.eql(true);
});`,
  },

  edge_flaky: {
    id: 'edge_flaky',
    label: 'GET Flaky Service (503 -> 503 -> 200 Retry)',
    method: 'GET',
    url: '/api/qa-sandbox/edge/flaky?runKey=validator',
    supportsDefect: false,
    isFlaky: true,
    hasBody: false,
    defaultBody: '',
    defaultDelayMs: 0,
    defaultTimeoutMs: 3000,
    expectJson: true,
    validate: ({ status, headers, json }) => {
      const attempt = Number(headers.get('x-mock-attempt') || json?.attempt || 0);
      const retryAfter = headers.get('retry-after');
      return [
        {
          name: 'Attempt returns 503 (attempts 1–2) or recovers with 200 (attempt 3)',
          passed: (attempt < 3 && status === 503) || (attempt === 3 && status === 200),
          detail: `Attempt #${attempt || '?'} returned HTTP ${status}`,
        },
        {
          name: 'Transient 503 includes Retry-After; attempt 3 sets recovered: true',
          passed: attempt < 3 ? Boolean(retryAfter) : json?.recovered === true,
          detail:
            attempt < 3
              ? retryAfter
                ? `Retry-After: ${retryAfter}s`
                : 'Missing Retry-After on 503'
              : `recovered=${json?.recovered}`,
        },
        {
          name: 'No internal stack trace exposed',
          passed: !('stack' in (json || {})),
          detail: 'Safe error envelope verified',
        },
      ];
    },
    pmScript: `const attempt = Number(pm.response.headers.get("X-Mock-Attempt") || 0);
pm.test("Flaky endpoint behaves deterministically across retries", () => {
  if (attempt < 3) {
    pm.response.to.have.status(503);
    pm.response.to.have.header("Retry-After");
  } else {
    pm.response.to.have.status(200);
    pm.expect(pm.response.json().recovered).to.eql(true);
  }
});`,
  },

  edge_conflict: {
    id: 'edge_conflict',
    label: 'POST Duplicate Resource (409 Conflict)',
    method: 'POST',
    url: '/api/qa-sandbox/edge/conflict',
    supportsDefect: true,
    hasBody: true,
    defaultBody: JSON.stringify(
      {
        orderId: 'ORD-DUP-001',
        reason: 'Idempotency retry check',
      },
      null,
      2
    ),
    defaultDelayMs: 0,
    defaultTimeoutMs: 3000,
    expectJson: true,
    validate: ({ status, json }) => [
      {
        name: 'Duplicate request is rejected with 409 Conflict',
        passed: status === 409,
        detail: `Expected 409, received ${status}`,
      },
      {
        name: 'Includes machine-readable DUPLICATE_IDEMPOTENCY_KEY code',
        passed: json?.code === 'DUPLICATE_IDEMPOTENCY_KEY',
        detail: `code=${json?.code || 'missing'}`,
      },
      {
        name: 'Duplicate was not silently accepted',
        passed: json?.duplicateAccepted !== true,
        detail:
          json?.duplicateAccepted === true
            ? 'Regression: duplicate accepted with 200'
            : 'Idempotency guard enforced',
      },
    ],
    pmScript: `pm.test("Duplicate resource returns 409 Conflict", () => {
  pm.response.to.have.status(409);
  const data = pm.response.json();
  pm.expect(data.code).to.eql("DUPLICATE_IDEMPOTENCY_KEY");
});`,
  },

  edge_malformed_json: {
    id: 'edge_malformed_json',
    label: 'GET Malformed JSON Response (Parse Error)',
    method: 'GET',
    url: '/api/qa-sandbox/edge/malformed-json',
    supportsDefect: false,
    hasBody: false,
    defaultBody: '',
    defaultDelayMs: 0,
    defaultTimeoutMs: 3000,
    expectJson: true,
    validate: ({ status, jsonValid, parseError }) => [
      {
        name: 'Server responded with HTTP 200',
        passed: status === 200,
        detail: `Received HTTP ${status}`,
      },
      {
        name: 'Response body is valid JSON',
        passed: jsonValid,
        detail: jsonValid
          ? 'JSON parsed cleanly'
          : `JSON parse failed: ${parseError || 'truncated payload'}`,
      },
    ],
    pmScript: `pm.test("Response body parses as valid JSON", () => {
  pm.expect(() => pm.response.json()).to.not.throw();
});`,
  },

  edge_wrong_ct: {
    id: 'edge_wrong_ct',
    label: 'GET Wrong Content-Type (text/plain vs JSON)',
    method: 'GET',
    url: '/api/qa-sandbox/edge/wrong-content-type',
    supportsDefect: false,
    hasBody: false,
    defaultBody: '',
    defaultDelayMs: 0,
    defaultTimeoutMs: 3000,
    expectJson: true,
    validate: ({ status, jsonValid }) => [
      {
        name: 'Server responded with HTTP 200',
        passed: status === 200,
        detail: `Received HTTP ${status}`,
      },
      {
        name: 'Response body matches JSON contract',
        passed: jsonValid,
        detail: jsonValid
          ? 'Valid JSON body'
          : 'Plain text received where JSON schema was expected',
      },
    ],
    pmScript: `pm.test("Response declares application/json Content-Type", () => {
  pm.response.to.have.header("Content-Type");
  pm.expect(pm.response.headers.get("Content-Type")).to.include("application/json");
});`,
  },

  edge_empty_200: {
    id: 'edge_empty_200',
    label: 'GET Empty 200 Body (Null-Safety Check)',
    method: 'GET',
    url: '/api/qa-sandbox/edge/empty-200',
    supportsDefect: false,
    hasBody: false,
    defaultBody: '',
    defaultDelayMs: 0,
    defaultTimeoutMs: 3000,
    expectJson: true,
    validate: ({ status, rawLength, jsonValid }) => [
      {
        name: 'Server responded with HTTP 200',
        passed: status === 200,
        detail: `Received HTTP ${status}`,
      },
      {
        name: 'Response payload is non-empty',
        passed: rawLength > 0,
        detail: `Body length: ${rawLength} bytes`,
      },
      {
        name: 'Response parses as valid JSON object',
        passed: jsonValid,
        detail: jsonValid ? 'Valid JSON' : 'Empty body cannot be parsed as JSON',
      },
    ],
    pmScript: `pm.test("HTTP 200 response body is not empty", () => {
  pm.response.to.have.status(200);
  pm.expect(pm.response.text().length).to.be.above(0);
  pm.response.to.be.json;
});`,
  },

  timeout_slow: {
    id: 'timeout_slow',
    label: 'GET Slow Response (1200ms Delay · SLA Check)',
    method: 'GET',
    url: '/api/qa-sandbox/edge/timeout?mode=slow',
    supportsDefect: false,
    hasBody: false,
    defaultBody: '',
    defaultDelayMs: 1200,
    defaultTimeoutMs: 3000,
    expectJson: true,
    validate: ({ status, elapsedMs, json }) => [
      {
        name: 'Delayed request completes with HTTP 200',
        passed: status === 200,
        detail: `Received HTTP ${status} in ${elapsedMs.toFixed(0)} ms`,
      },
      {
        name: 'Latency SLA check (< 500ms budget)',
        passed: elapsedMs < 500,
        detail: `${elapsedMs.toFixed(0)} ms (simulated delay: ${json?.simulatedDelayMs ?? 0} ms)`,
      },
      {
        name: 'Response completed before client timeout',
        passed: true,
        detail: `Completed cleanly without abort`,
      },
    ],
    pmScript: `pm.test("Slow endpoint completes with 200 OK", () => {
  pm.response.to.have.status(200);
});

pm.test("Response latency meets 500ms SLA", () => {
  pm.expect(pm.response.responseTime).to.be.below(500);
});`,
  },

  timeout_abort: {
    id: 'timeout_abort',
    label: 'GET Client Timeout Abort (2500ms vs 800ms Limit)',
    method: 'GET',
    url: '/api/qa-sandbox/edge/timeout?mode=slow',
    supportsDefect: false,
    hasBody: false,
    defaultBody: '',
    defaultDelayMs: 2500,
    defaultTimeoutMs: 800,
    expectJson: true,
    validate: ({ status, elapsedMs }) => [
      {
        name: 'Request completes within 800ms client timeout budget',
        passed: status === 200 && elapsedMs < 800,
        detail: `Received HTTP ${status} in ${elapsedMs.toFixed(0)} ms`,
      },
    ],
    pmScript: `pm.test("Response finishes before client timeout deadline", () => {
  pm.response.to.have.status(200);
  pm.expect(pm.response.responseTime).to.be.below(800);
});`,
  },

  timeout_504: {
    id: 'timeout_504',
    label: 'GET Gateway Timeout (504 after 1000ms)',
    method: 'GET',
    url: '/api/qa-sandbox/edge/timeout?mode=gateway-timeout',
    supportsDefect: false,
    hasBody: false,
    defaultBody: '',
    defaultDelayMs: 1000,
    defaultTimeoutMs: 3000,
    expectJson: true,
    validate: ({ status, elapsedMs, json }) => [
      {
        name: 'Server returns 504 Gateway Timeout',
        passed: status === 504,
        detail: `Expected 504, received ${status} in ${elapsedMs.toFixed(0)} ms`,
      },
      {
        name: 'Timeout envelope flags retryable: true with requestId',
        passed: json?.retryable === true && typeof json?.requestId === 'string',
        detail: `retryable=${json?.retryable}, requestId=${json?.requestId || 'missing'}`,
      },
      {
        name: 'Reports applied server delay metadata',
        passed: typeof json?.simulatedDelayMs === 'number',
        detail: `simulatedDelayMs=${json?.simulatedDelayMs ?? 'missing'}`,
      },
    ],
    pmScript: `pm.test("Upstream timeout surfaces as 504 Gateway Timeout", () => {
  pm.response.to.have.status(504);
  const data = pm.response.json();
  pm.expect(data.retryable).to.eql(true);
  pm.expect(data).to.have.property("requestId");
});`,
  },

  suite_index: {
    id: 'suite_index',
    label: 'GET Mock Suite Endpoint Catalog (200 OK)',
    method: 'GET',
    url: '/api/qa-sandbox/endpoints',
    supportsDefect: false,
    hasBody: false,
    defaultBody: '',
    defaultDelayMs: 0,
    defaultTimeoutMs: 3000,
    expectJson: true,
    validate: ({ status, json }) => [
      {
        name: 'Status code is 200 OK',
        passed: status === 200,
        detail: `Expected 200, received ${status}`,
      },
      {
        name: 'Returns catalog array of mock endpoints',
        passed: Array.isArray(json?.endpoints) && json.endpoints.length >= 10,
        detail: `${json?.endpoints?.length || 0} endpoints registered`,
      },
      {
        name: 'Exposes maxDelayMs safety cap',
        passed: typeof json?.maxDelayMs === 'number' && json.maxDelayMs <= 8000,
        detail: `maxDelayMs=${json?.maxDelayMs ?? 'missing'}`,
      },
    ],
    pmScript: `pm.test("Mock suite catalog lists endpoints", () => {
  pm.response.to.have.status(200);
  const data = pm.response.json();
  pm.expect(data.endpoints).to.be.an("array").and.not.be.empty;
});`,
  },
};

function clampNumber(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(Math.max(Math.round(num), min), max);
}

function buildTargetUrl(preset, options) {
  const [basePath, existingQuery = ''] = preset.url.split('?');
  const params = new URLSearchParams(existingQuery);

  if (preset.supportsDefect && options.simulateDefect) {
    params.set('simulateDefect', '1');
  }
  if (options.delayMs > 0) {
    params.set('delayMs', String(options.delayMs));
  }
  if (preset.isFlaky && options.resetFlaky) {
    params.set('reset', '1');
  }

  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

function formatKeyHeaders(headers) {
  const INTERESTING = [
    'content-type',
    'retry-after',
    'x-ratelimit-limit',
    'x-ratelimit-remaining',
    'x-simulated-delay-ms',
    'x-mock-attempt',
    'x-qa-mock-suite',
  ];
  const entries = [];
  INTERESTING.forEach((key) => {
    const val = headers.get(key);
    if (val !== null) entries.push(`${key}: ${val}`);
  });
  return entries.join(' · ');
}

const BATCH_SUITE_KEYS = [
  'profile_ok',
  'order_valid',
  'order_invalid',
  'auth_401',
  'edge_rate_limit',
  'edge_502',
  'edge_flaky',
  'edge_conflict',
  'edge_malformed_json',
  'edge_wrong_ct',
  'edge_empty_200',
  'timeout_slow',
  'timeout_abort',
  'timeout_504',
  'suite_index',
];

const POSTMAN_COLLECTION_FOLDERS = [
  {
    name: 'Core Contract Tests',
    keys: ['profile_ok', 'order_valid', 'order_invalid', 'auth_401', 'suite_index'],
  },
  {
    name: 'Edge-Case Errors & Resilience',
    keys: [
      'edge_rate_limit',
      'edge_502',
      'edge_flaky',
      'edge_conflict',
      'edge_malformed_json',
      'edge_wrong_ct',
      'edge_empty_200',
    ],
  },
  {
    name: 'Timeout & Latency Simulations',
    keys: ['timeout_slow', 'timeout_abort', 'timeout_504'],
  },
];

function createCollectionId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function buildPostmanItem(preset) {
  const [basePath, existingQuery = ''] = preset.url.split('?');
  const activeParams = new URLSearchParams(existingQuery);
  if (preset.defaultDelayMs > 0) {
    activeParams.set('delayMs', String(preset.defaultDelayMs));
  }

  const queryEntries = [];
  activeParams.forEach((value, key) => {
    queryEntries.push({ key, value });
  });

  if (preset.supportsDefect) {
    queryEntries.push({
      key: 'simulateDefect',
      value: '1',
      disabled: true,
      description: 'Enable to simulate an intentional backend regression',
    });
  }
  if (preset.isFlaky) {
    queryEntries.push({
      key: 'reset',
      value: '1',
      disabled: true,
      description: 'Enable to reset the flaky retry counter back to attempt 1',
    });
  }

  const activeQs = activeParams.toString();
  const fullPath = activeQs ? `${basePath}?${activeQs}` : basePath;

  const headers = [{ key: 'Accept', value: 'application/json', type: 'text' }];
  if (preset.hasBody) {
    headers.push({ key: 'Content-Type', value: 'application/json', type: 'text' });
  }

  const notes = [];
  if (preset.supportsDefect) {
    notes.push('Toggle the disabled simulateDefect=1 query param to test regression detection.');
  }
  if (preset.isFlaky) {
    notes.push('Send 3 times in a row to observe the 503 -> 503 -> 200 retry recovery cycle.');
  }
  if (preset.id === 'timeout_abort') {
    notes.push(
      `Server delays ${preset.defaultDelayMs}ms; set Postman request timeout to ${preset.defaultTimeoutMs}ms to reproduce client abort.`
    );
  }
  if (
    ['edge_malformed_json', 'edge_wrong_ct', 'edge_empty_200', 'timeout_slow'].includes(preset.id)
  ) {
    notes.push('Includes assertions that intentionally fail to demonstrate defect reporting.');
  }

  const request = {
    method: preset.method,
    header: headers,
    url: {
      raw: `{{baseUrl}}${fullPath}`,
      host: ['{{baseUrl}}'],
      path: basePath.split('/').filter(Boolean),
      ...(queryEntries.length > 0 ? { query: queryEntries } : {}),
    },
    ...(notes.length > 0 ? { description: notes.join(' ') } : {}),
  };

  if (preset.hasBody) {
    request.body = {
      mode: 'raw',
      raw: preset.defaultBody,
      options: { raw: { language: 'json' } },
    };
  }

  const baseExec = preset.pmScript.split('\n');
  const shouldAddContentTypeCheck =
    preset.expectJson && !preset.pmScript.includes('Content-Type');
  const testScriptLines = shouldAddContentTypeCheck
    ? [
        ...baseExec,
        '',
        'pm.test("Content-Type header is application/json", () => {',
        '  pm.expect(pm.response.headers.get("Content-Type") || "").to.include("application/json");',
        '});',
      ]
    : baseExec;

  return {
    name: preset.label,
    event: [
      {
        listen: 'test',
        script: {
          type: 'text/javascript',
          exec: testScriptLines,
        },
      },
    ],
    request,
    response: [],
  };
}

export function buildPostmanCollection(baseOrigin = 'http://localhost:3000') {
  const cleanOrigin = String(baseOrigin || 'http://localhost:3000').replace(/\/+$/, '');
  const folders = POSTMAN_COLLECTION_FOLDERS.map((folder) => ({
    name: folder.name,
    item: folder.keys
      .map((key) => API_PRESETS[key])
      .filter(Boolean)
      .map((preset) => buildPostmanItem(preset)),
  }));

  return {
    info: {
      _postman_id: createCollectionId(),
      name: 'Portfolio QA API Sandbox Collection',
      description:
        'Exported from Ismayil Tahmazov\'s interactive Postman-style API Validator. Covers contract checks, edge-case HTTP errors (429, 502, 503 flaky retry, 409, malformed JSON, wrong Content-Type, empty 200), and latency/timeout simulations against {{baseUrl}}/api/qa-sandbox.',
      schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
    },
    variable: [
      {
        key: 'baseUrl',
        value: cleanOrigin,
        type: 'string',
      },
    ],
    item: folders,
  };
}

function shellSingleQuote(value) {
  return `'${String(value).replace(/'/g, "'\\''")}'`;
}

export function buildCurlCommand(preset, options = {}) {
  const origin = String(options.baseOrigin || 'http://localhost:3000').replace(/\/+$/, '');
  const delayMs = clampNumber(options.delayMs, 0, 8000, 0);
  const timeoutMs = clampNumber(options.timeoutMs, 200, 10000, 3000);
  const pathWithQuery = buildTargetUrl(preset, {
    simulateDefect: Boolean(options.simulateDefect),
    delayMs,
    resetFlaky: Boolean(options.resetFlaky),
  });
  const fullUrl = `${origin}${pathWithQuery}`;
  const maxTimeSec = (timeoutMs / 1000).toFixed(timeoutMs % 1000 === 0 ? 0 : 1);

  const lines = [
    `curl -sS -i --max-time ${maxTimeSec} -X ${preset.method} ${shellSingleQuote(fullUrl)}`,
    `  -H ${shellSingleQuote('Accept: application/json')}`,
  ];

  if (preset.hasBody) {
    lines.push(`  -H ${shellSingleQuote('Content-Type: application/json')}`);
    let payload = typeof options.body === 'string' ? options.body : preset.defaultBody;
    try {
      payload = JSON.stringify(JSON.parse(payload));
    } catch {
      // Preserve raw text so malformed JSON edge cases remain reproducible
      payload = payload.trim();
    }
    lines.push(`  -d ${shellSingleQuote(payload)}`);
  }

  return lines.join(' \\\n');
}

function downloadJsonFile(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function copyTextToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand('copy');
  textarea.remove();
  return ok;
}

export function initApiValidator() {
  const root = document.getElementById('qa-api-validator');
  if (!root) return;

  const presetSelect = document.getElementById('api-preset-select');
  const methodBadge = document.getElementById('api-method-badge');
  const urlDisplay = document.getElementById('api-url-display');
  const defectCheckbox = document.getElementById('api-simulate-defect');
  const defectToggleWrap = document.getElementById('api-defect-wrap');
  const delayInput = document.getElementById('api-delay-ms');
  const timeoutInput = document.getElementById('api-timeout-ms');
  const bodyWrap = document.getElementById('api-body-wrap');
  const bodyTextarea = document.getElementById('api-request-body');
  const sendBtn = document.getElementById('api-send-btn');
  const exportPostmanBtn = document.getElementById('api-export-postman-btn');
  const runAllBtn = document.getElementById('api-run-all-btn');
  const resetFlakyBtn = document.getElementById('api-reset-flaky-btn');
  const copyPmBtn = document.getElementById('api-copy-pm-btn');
  const copyCurlBtn = document.getElementById('api-copy-curl-btn');
  const statusPill = document.getElementById('api-response-status');
  const latencyEl = document.getElementById('api-response-latency');
  const headersBarEl = document.getElementById('api-response-headers');
  const assertionsSummaryEl = document.getElementById('api-assertions-summary');
  const assertionsListEl = document.getElementById('api-assertions-list');
  const responseJsonEl = document.getElementById('api-response-json');

  // Batch suite report elements
  const suiteReportPanel = document.getElementById('api-suite-report');
  const suiteSummaryEl = document.getElementById('api-suite-summary');
  const suiteListEl = document.getElementById('api-suite-list');
  const suiteExportBtn = document.getElementById('api-suite-export-btn');
  const suiteClearBtn = document.getElementById('api-suite-clear-btn');

  let activePresetKey = 'profile_ok';
  let activeController = null;
  let abortedByUser = false;
  let batchRunning = false;
  let lastBatchReport = null;

  const getDelayMs = () => clampNumber(delayInput?.value, 0, 8000, 0);
  const getTimeoutMs = () => clampNumber(timeoutInput?.value, 200, 10000, 3000);

  const getCurrentOrigin = () =>
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'http://localhost:3000';

  const getCurrentCurlCommand = () => {
    const preset = API_PRESETS[activePresetKey] || API_PRESETS.profile_ok;
    return buildCurlCommand(preset, {
      baseOrigin: getCurrentOrigin(),
      simulateDefect: Boolean(defectCheckbox?.checked),
      delayMs: getDelayMs(),
      timeoutMs: getTimeoutMs(),
      body: preset.hasBody && bodyTextarea ? bodyTextarea.value : preset.defaultBody,
    });
  };

  const updateUrlPreview = () => {
    const preset = API_PRESETS[activePresetKey] || API_PRESETS.profile_ok;
    const url = buildTargetUrl(preset, {
      simulateDefect: Boolean(defectCheckbox?.checked),
      delayMs: getDelayMs(),
      resetFlaky: false,
    });
    if (methodBadge) methodBadge.textContent = preset.method;
    if (urlDisplay) urlDisplay.textContent = url;
    if (copyCurlBtn) copyCurlBtn.title = getCurrentCurlCommand();
  };

  const syncPresetUI = () => {
    const preset = API_PRESETS[activePresetKey] || API_PRESETS.profile_ok;

    if (defectToggleWrap) {
      defectToggleWrap.hidden = !preset.supportsDefect;
      if (!preset.supportsDefect && defectCheckbox) {
        defectCheckbox.checked = false;
      }
    }

    if (resetFlakyBtn) {
      resetFlakyBtn.hidden = !preset.isFlaky;
    }

    if (delayInput) {
      delayInput.value = String(preset.defaultDelayMs ?? 0);
    }
    if (timeoutInput) {
      timeoutInput.value = String(preset.defaultTimeoutMs ?? 3000);
    }

    if (bodyWrap && bodyTextarea) {
      bodyWrap.hidden = !preset.hasBody;
      bodyTextarea.value = preset.defaultBody;
    }

    updateUrlPreview();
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

  const setInFlightUI = (running) => {
    if (!sendBtn) return;
    sendBtn.textContent = running ? 'Abort Request' : 'Send Request';
    sendBtn.classList.toggle('btn--secondary', running);
    sendBtn.classList.toggle('btn--primary', !running);
  };

  const executeSingleCheck = async (preset, cfg) => {
    const targetUrl = buildTargetUrl(preset, {
      simulateDefect: Boolean(cfg.simulateDefect),
      delayMs: cfg.delayMs,
      resetFlaky: Boolean(cfg.resetFlaky),
    });

    const controller = new AbortController();
    if (cfg.attachGlobalController) {
      activeController = controller;
      abortedByUser = false;
    }

    const fetchOpts = {
      method: preset.method,
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    };

    if (preset.hasBody) {
      fetchOpts.headers['Content-Type'] = 'application/json';
      fetchOpts.body = cfg.body;
    }

    const start = performance.now();
    const timeoutTimer = window.setTimeout(() => {
      controller.abort();
    }, cfg.timeoutMs);

    try {
      const res = await fetch(targetUrl, fetchOpts);
      const elapsedMs = performance.now() - start;
      const rawText = await res.text();
      let parsed = null;
      let jsonValid = false;
      let parseError = '';

      if (rawText.trim().length > 0) {
        try {
          parsed = JSON.parse(rawText);
          jsonValid = true;
        } catch (err) {
          parseError = err instanceof Error ? err.message : 'SyntaxError';
        }
      } else {
        parseError = 'Empty response body';
      }

      const contentType = res.headers.get('content-type') || '';
      const checks = preset.validate({
        status: res.status,
        elapsedMs,
        headers: res.headers,
        json: parsed,
        jsonValid,
        parseError,
        rawLength: rawText.length,
      });

      if (preset.expectJson) {
        checks.splice(1, 0, {
          name: 'Content-Type header is application/json',
          passed: contentType.toLowerCase().includes('application/json'),
          detail: contentType || 'Missing Content-Type header',
        });
      }

      const passedChecks = checks.filter((c) => c.passed).length;
      return {
        key: preset.id,
        label: preset.label,
        method: preset.method,
        url: targetUrl,
        statusLabel: `HTTP ${res.status}`,
        httpOk: res.status < 400,
        elapsedMs,
        headersText: formatKeyHeaders(res.headers),
        bodyDisplay: jsonValid ? JSON.stringify(parsed, null, 2) : rawText || '(empty response body)',
        checks,
        passedChecks,
        totalChecks: checks.length,
        passed: passedChecks === checks.length,
        aborted: false,
      };
    } catch (err) {
      const elapsedMs = performance.now() - start;
      const isAbort = Boolean(err && err.name === 'AbortError');
      const userCancelled = cfg.attachGlobalController && abortedByUser;
      const checks = [
        {
          name: userCancelled
            ? 'Request cancelled cleanly by user'
            : `Request completed within ${cfg.timeoutMs}ms client timeout`,
          passed: false,
          detail: userCancelled
            ? `Aborted after ${elapsedMs.toFixed(0)} ms`
            : `Timed out after ${elapsedMs.toFixed(0)} ms (server delay was ${cfg.delayMs} ms)`,
        },
        {
          name: 'AbortController cleanup prevents hanging UI state',
          passed: true,
          detail: 'Client socket aborted and server timer cleared cleanly',
        },
      ];
      return {
        key: preset.id,
        label: preset.label,
        method: preset.method,
        url: targetUrl,
        statusLabel: isAbort ? (userCancelled ? 'ABORTED' : 'TIMEOUT') : 'ERR',
        httpOk: false,
        elapsedMs,
        headersText: isAbort
          ? `Client AbortController triggered after ${elapsedMs.toFixed(0)} ms (limit: ${cfg.timeoutMs} ms)`
          : '',
        bodyDisplay: isAbort
          ? JSON.stringify(
              {
                clientError: userCancelled ? 'Request aborted by user' : 'Client Timeout Exceeded',
                timeoutLimitMs: cfg.timeoutMs,
                simulatedServerDelayMs: cfg.delayMs,
                elapsedMs: Math.round(elapsedMs),
                endpoint: targetUrl,
              },
              null,
              2
            )
          : String(err),
        checks,
        passedChecks: checks.filter((c) => c.passed).length,
        totalChecks: checks.length,
        passed: false,
        aborted: isAbort,
      };
    } finally {
      window.clearTimeout(timeoutTimer);
      if (cfg.attachGlobalController) {
        activeController = null;
        abortedByUser = false;
      }
    }
  };

  const applySingleResultToUI = (result) => {
    if (statusPill) {
      statusPill.textContent = result.statusLabel;
      statusPill.className = `qa-api-status ${result.httpOk ? 'is-ok' : 'is-err'}`;
    }
    if (latencyEl) {
      latencyEl.textContent = `${result.elapsedMs.toFixed(result.aborted ? 0 : 1)} ms`;
    }
    if (headersBarEl) {
      headersBarEl.textContent = result.headersText;
    }
    if (responseJsonEl) {
      responseJsonEl.textContent = result.bodyDisplay;
    }
    renderAssertions(result.checks);
  };

  const runRequest = async (opts = {}) => {
    if (activeController) {
      abortedByUser = true;
      activeController.abort();
      return;
    }

    const preset = API_PRESETS[activePresetKey] || API_PRESETS.profile_ok;
    const delayMs = getDelayMs();
    const timeoutMs = getTimeoutMs();

    let bodyStr = preset.defaultBody;
    if (preset.hasBody && bodyTextarea) {
      try {
        JSON.parse(bodyTextarea.value);
        bodyStr = bodyTextarea.value;
      } catch {
        showToast('Invalid JSON in request body');
        return;
      }
    }

    const previewUrl = buildTargetUrl(preset, {
      simulateDefect: Boolean(defectCheckbox?.checked),
      delayMs,
      resetFlaky: Boolean(opts.resetFlaky),
    });
    if (urlDisplay) urlDisplay.textContent = previewUrl;

    setInFlightUI(true);
    if (statusPill) {
      statusPill.textContent = 'Sending...';
      statusPill.className = 'qa-api-status';
    }
    if (latencyEl) latencyEl.textContent = `timeout ${timeoutMs}ms`;
    if (headersBarEl) headersBarEl.textContent = '';

    const result = await executeSingleCheck(preset, {
      simulateDefect: Boolean(defectCheckbox?.checked),
      delayMs,
      timeoutMs,
      resetFlaky: Boolean(opts.resetFlaky),
      body: bodyStr,
      attachGlobalController: true,
    });

    applySingleResultToUI(result);
    setInFlightUI(false);
  };

  const renderBatchReport = (results, totalDurationMs, inProgressCount = null) => {
    if (!suiteReportPanel || !suiteSummaryEl || !suiteListEl) return;
    suiteReportPanel.hidden = false;

    const passed = results.filter((r) => r.passed).length;
    const failed = results.length - passed;
    const avgLatency =
      results.length > 0
        ? results.reduce((sum, r) => sum + r.elapsedMs, 0) / results.length
        : 0;

    if (inProgressCount !== null) {
      suiteSummaryEl.textContent = `Running ${results.length}/${inProgressCount} · ${passed} Passed · ${failed} Failed`;
      suiteSummaryEl.className = 'qa-suite-summary';
    } else {
      suiteSummaryEl.textContent = `${results.length} Tests · ${passed} Passed · ${failed} Failed · Avg ${avgLatency.toFixed(0)}ms · Total ${(totalDurationMs / 1000).toFixed(2)}s`;
      suiteSummaryEl.className = `qa-suite-summary ${failed === 0 ? 'is-pass' : 'is-mixed'}`;
    }

    suiteListEl.replaceChildren();
    results.forEach((res) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `qa-suite-row ${res.passed ? 'is-pass' : 'is-fail'}`;
      btn.title = 'Click to load and inspect this endpoint above';

      const methodEl = document.createElement('span');
      methodEl.className = 'qa-api-method';
      methodEl.textContent = res.method;

      const labelEl = document.createElement('span');
      labelEl.className = 'qa-suite-row__label';
      labelEl.textContent = res.label;

      const metaEl = document.createElement('span');
      metaEl.className = 'qa-suite-row__meta tabular-nums';
      metaEl.textContent = `${res.statusLabel} · ${res.elapsedMs.toFixed(0)}ms · ${res.passedChecks}/${res.totalChecks}`;

      const tagEl = document.createElement('span');
      tagEl.className = 'qa-api-assert-tag';
      tagEl.textContent = res.passed ? 'PASS' : 'FAIL';

      btn.append(methodEl, labelEl, metaEl, tagEl);
      btn.addEventListener('click', () => {
        activePresetKey = res.key;
        if (presetSelect) presetSelect.value = res.key;
        syncPresetUI();
        applySingleResultToUI(res);
      });
      suiteListEl.appendChild(btn);
    });
  };

  const runBatchSuite = async () => {
    if (batchRunning) return;
    if (activeController) {
      abortedByUser = true;
      activeController.abort();
    }

    batchRunning = true;
    if (runAllBtn) {
      runAllBtn.disabled = true;
      runAllBtn.textContent = 'Running Suite...';
    }
    if (sendBtn) sendBtn.disabled = true;

    const results = [];
    const suiteStart = performance.now();

    for (const key of BATCH_SUITE_KEYS) {
      const preset = API_PRESETS[key];
      if (!preset) continue;
      // Use preset's own default timing & reset flaky state for deterministic reporting
      const res = await executeSingleCheck(preset, {
        simulateDefect: false,
        delayMs: preset.defaultDelayMs ?? 0,
        timeoutMs: preset.defaultTimeoutMs ?? 3000,
        resetFlaky: Boolean(preset.isFlaky),
        body: preset.defaultBody,
        attachGlobalController: false,
      });
      results.push(res);
      renderBatchReport(results, performance.now() - suiteStart, BATCH_SUITE_KEYS.length);
    }

    const totalMs = performance.now() - suiteStart;
    renderBatchReport(results, totalMs, null);

    lastBatchReport = {
      generatedAt: new Date().toISOString(),
      suite: 'Portfolio QA API Sandbox Collection',
      totalTests: results.length,
      passedTests: results.filter((r) => r.passed).length,
      failedTests: results.filter((r) => !r.passed).length,
      totalDurationMs: Math.round(totalMs),
      results: results.map((r) => ({
        key: r.key,
        method: r.method,
        url: r.url,
        label: r.label,
        status: r.statusLabel,
        latencyMs: Math.round(r.elapsedMs),
        assertionsPassed: r.passedChecks,
        assertionsTotal: r.totalChecks,
        passed: r.passed,
      })),
    };

    batchRunning = false;
    if (runAllBtn) {
      runAllBtn.disabled = false;
      runAllBtn.textContent = 'Run All Tests';
    }
    if (sendBtn) sendBtn.disabled = false;

    showToast(
      `Suite complete: ${lastBatchReport.passedTests} passed, ${lastBatchReport.failedTests} failed`
    );
  };

  presetSelect?.addEventListener('change', () => {
    if (activeController) {
      abortedByUser = true;
      activeController.abort();
    }
    activePresetKey = presetSelect.value;
    syncPresetUI();
    runRequest();
  });

  defectCheckbox?.addEventListener('change', () => {
    updateUrlPreview();
    if (!activeController && !batchRunning) runRequest();
  });

  delayInput?.addEventListener('change', updateUrlPreview);
  timeoutInput?.addEventListener('change', updateUrlPreview);
  bodyTextarea?.addEventListener('input', () => {
    if (copyCurlBtn) copyCurlBtn.title = getCurrentCurlCommand();
  });

  sendBtn?.addEventListener('click', () => runRequest());
  runAllBtn?.addEventListener('click', runBatchSuite);

  copyCurlBtn?.addEventListener('click', async () => {
    const preset = API_PRESETS[activePresetKey] || API_PRESETS.profile_ok;
    let invalidJson = false;
    if (preset.hasBody && bodyTextarea) {
      try {
        JSON.parse(bodyTextarea.value);
      } catch {
        invalidJson = true;
      }
    }
    const curlCmd = getCurrentCurlCommand();
    try {
      await copyTextToClipboard(curlCmd);
      const original = copyCurlBtn.textContent;
      copyCurlBtn.textContent = 'Copied!';
      window.setTimeout(() => {
        copyCurlBtn.textContent = original;
      }, 1600);
      showToast(
        invalidJson
          ? 'Copied cURL command (note: request body is not valid JSON)'
          : 'Copied executable cURL command'
      );
    } catch {
      showToast('Unable to copy cURL command');
    }
  });

  exportPostmanBtn?.addEventListener('click', () => {
    const collection = buildPostmanCollection(getCurrentOrigin());
    downloadJsonFile('portfolio-qa-api-suite.postman_collection.json', collection);
    showToast('Downloaded Postman v2.1 collection');
  });

  suiteExportBtn?.addEventListener('click', () => {
    if (!lastBatchReport) {
      showToast('Run the test suite first to export a report');
      return;
    }
    downloadJsonFile('qa-api-suite-report.json', lastBatchReport);
    showToast('Downloaded qa-api-suite-report.json');
  });

  suiteClearBtn?.addEventListener('click', () => {
    lastBatchReport = null;
    if (suiteReportPanel) suiteReportPanel.hidden = true;
    if (suiteListEl) suiteListEl.replaceChildren();
  });

  resetFlakyBtn?.addEventListener('click', () => {
    if (activeController) {
      abortedByUser = true;
      activeController.abort();
    }
    runRequest({ resetFlaky: true });
    showToast('Flaky counter reset — replaying attempt 1');
  });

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
