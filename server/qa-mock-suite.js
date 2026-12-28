import express from 'express';

const MAX_DELAY_MS = 8000;
const MAX_FLAKY_KEYS = 100;
const DEFAULT_RATE_LIMIT = 5;

const ALLOWED_STATUS_CODES = new Set([
  200, 201, 204, 400, 401, 403, 404, 408, 409, 422, 429, 500, 502, 503, 504,
]);

const STATUS_MESSAGES = {
  200: 'OK — Service healthy',
  201: 'Created — Resource persisted',
  204: 'No Content',
  400: 'Bad Request — Invalid query parameters',
  401: 'Unauthorized — Missing or expired Bearer token',
  403: 'Forbidden — Insufficient role permissions',
  404: 'Not Found — Requested QA resource does not exist',
  408: 'Request Timeout — Server timed out waiting for client',
  409: 'Conflict — Resource state conflict detected',
  422: 'Unprocessable Entity — Validation failed',
  429: 'Too Many Requests — Rate limit threshold reached',
  500: 'Internal Server Error — Upstream dependency failed',
  502: 'Bad Gateway — Invalid response from upstream service',
  503: 'Service Unavailable — Temporary overload, retry later',
  504: 'Gateway Timeout — Upstream service did not respond in time',
};

const SUITE_CATALOG = [
  { method: 'GET', path: '/api/qa-sandbox/endpoints', status: 200, description: 'Catalog of all mock QA endpoints and supported parameters' },
  { method: 'GET', path: '/api/qa-sandbox/profile', status: 200, query: ['simulateDefect=1', 'delayMs'], description: 'Profile JSON schema contract check with regression toggle' },
  { method: 'POST', path: '/api/qa-sandbox/validate-order', status: '201 | 422', query: ['simulateDefect=1', 'delayMs'], description: 'Strict payload validator for positive and negative order tests' },
  { method: 'GET', path: '/api/qa-sandbox/status/:code', status: 'allowlisted HTTP status', query: ['delayMs'], description: 'Returns any allowlisted HTTP status code with structured metadata' },
  { method: 'GET', path: '/api/qa-sandbox/edge/timeout', status: '200 | 408 | 504', query: ['delayMs=0..8000', 'mode=slow|request-timeout|gateway-timeout'], description: 'Simulates slow responses and server-side timeouts with abort cleanup' },
  { method: 'GET', path: '/api/qa-sandbox/edge/rate-limit', status: 429, query: ['simulateDefect=1', 'delayMs'], description: 'Returns 429 with Retry-After and X-RateLimit-* headers' },
  { method: 'GET', path: '/api/qa-sandbox/edge/malformed-json', status: 200, query: ['delayMs'], description: 'Sends truncated invalid JSON body to verify client parse resilience' },
  { method: 'GET', path: '/api/qa-sandbox/edge/wrong-content-type', status: 200, query: ['delayMs'], description: 'Responds with text/plain instead of application/json' },
  { method: 'GET', path: '/api/qa-sandbox/edge/empty-200', status: 200, query: ['delayMs'], description: 'Responds with HTTP 200 and an empty payload body' },
  { method: 'GET', path: '/api/qa-sandbox/edge/partial-502', status: 502, query: ['simulateDefect=1', 'delayMs'], description: 'Structured 502 upstream gateway error with correlation ID' },
  { method: 'GET', path: '/api/qa-sandbox/edge/flaky', status: '503 -> 503 -> 200', query: ['runKey', 'reset=1', 'delayMs'], description: 'Fails twice with 503 before recovering with 200 OK on attempt 3' },
  { method: 'POST', path: '/api/qa-sandbox/edge/conflict', status: 409, query: ['simulateDefect=1', 'delayMs'], description: 'Simulates duplicate resource / idempotency 409 Conflict' },
];

function clampDelayMs(raw) {
  const num = Number(raw);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.min(Math.round(num), MAX_DELAY_MS);
}

function makeRequestId() {
  return `qa-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function sanitizeRunKey(raw) {
  if (typeof raw !== 'string') return 'default';
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  return cleaned || 'default';
}

function respondAfterDelay(req, res, delayMs, sendFn) {
  const bounded = clampDelayMs(delayMs);
  res.setHeader('X-Simulated-Delay-Ms', String(bounded));

  if (bounded === 0) {
    sendFn();
    return;
  }

  let finished = false;
  const timer = setTimeout(() => {
    if (finished || res.headersSent || res.writableEnded) return;
    finished = true;
    sendFn();
  }, bounded);

  const cleanup = () => {
    if (finished || res.writableEnded) return;
    finished = true;
    clearTimeout(timer);
  };

  res.on('close', cleanup);
  req.on('aborted', cleanup);
}

export function createQaMockRouter() {
  const router = express.Router();
  const flakyAttempts = new Map();

  // Disable caching so repeated QA assertions always observe live server output
  router.use((req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-QA-Mock-Suite', 'v2');
    next();
  });

  // Self-documenting catalog of all available sandbox endpoints
  router.get('/endpoints', (req, res) => {
    return res.status(200).json({
      suite: 'Portfolio QA Mock Endpoint Suite',
      count: SUITE_CATALOG.length,
      maxDelayMs: MAX_DELAY_MS,
      endpoints: SUITE_CATALOG,
      timestamp: new Date().toISOString(),
    });
  });

  // Core profile schema endpoint
  router.get('/profile', (req, res) => {
    const simulateDefect = req.query.simulateDefect === '1';

    respondAfterDelay(req, res, req.query.delayMs, () => {
      if (simulateDefect) {
        return res.status(200).json({
          name: 'Ismayil Tahmazov',
          location: 'Baku, Azerbaijan',
          available: 'yes',
          skills: 'Playwright, Pytest, Postman',
          updatedAt: new Date().toISOString(),
        });
      }

      return res.status(200).json({
        name: 'Ismayil Tahmazov',
        role: 'QA Engineer | IT Specialist',
        location: 'Baku, Azerbaijan',
        available: true,
        skills: ['Manual Testing', 'Playwright', 'Pytest', 'Postman', 'SQL', 'Active Directory'],
        updatedAt: new Date().toISOString(),
      });
    });
  });

  // Core order payload validator
  router.post('/validate-order', (req, res) => {
    const simulateDefect = req.query.simulateDefect === '1';
    const payload = req.body && typeof req.body === 'object' ? req.body : {};
    const { orderId, email, items, total } = payload;

    respondAfterDelay(req, res, req.query.delayMs, () => {
      if (simulateDefect) {
        return res.status(201).json({
          orderId: orderId || 'ORD-ERR',
          email: email || '',
          items: Array.isArray(items) ? items : [],
          total: typeof total === 'number' ? total : -45,
          status: 'accepted',
          checkedBy: 'QA Validator Sandbox',
        });
      }

      const errors = [];
      if (typeof orderId !== 'string' || !orderId.trim()) {
        errors.push('orderId must be a non-empty string');
      }
      if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push('email must be a valid email address');
      }
      if (!Array.isArray(items) || items.length === 0) {
        errors.push('items must be a non-empty array');
      }
      if (typeof total !== 'number' || Number.isNaN(total) || total <= 0) {
        errors.push('total must be a positive number greater than 0');
      }

      if (errors.length > 0) {
        return res.status(422).json({
          error: 'Validation failed',
          details: errors,
          requestId: makeRequestId(),
          timestamp: new Date().toISOString(),
        });
      }

      return res.status(201).json({
        orderId: orderId.trim(),
        email,
        items,
        total,
        status: 'accepted',
        checkedBy: 'QA Validator Sandbox',
        requestId: makeRequestId(),
        timestamp: new Date().toISOString(),
      });
    });
  });

  // Parameterized HTTP status endpoint
  router.get('/status/:code', (req, res) => {
    const requested = Number(req.params.code);
    const status = ALLOWED_STATUS_CODES.has(requested) ? requested : 400;

    respondAfterDelay(req, res, req.query.delayMs, () => {
      if (status === 429) {
        res.setHeader('Retry-After', '30');
      }
      if (status === 204) {
        return res.status(204).end();
      }
      return res.status(status).json({
        status,
        message: STATUS_MESSAGES[status] || 'Status simulated',
        requestId: makeRequestId(),
        timestamp: new Date().toISOString(),
      });
    });
  });

  // Edge case 1: Configurable latency and server-side timeout simulation
  router.get('/edge/timeout', (req, res) => {
    const mode = typeof req.query.mode === 'string' ? req.query.mode : 'slow';
    const defaultDelay = mode === 'gateway-timeout' ? 1000 : 1200;
    const requestedDelay = req.query.delayMs !== undefined ? req.query.delayMs : defaultDelay;

    respondAfterDelay(req, res, requestedDelay, () => {
      const appliedDelay = clampDelayMs(requestedDelay);

      if (mode === 'gateway-timeout') {
        return res.status(504).json({
          status: 504,
          error: 'Gateway Timeout',
          message: 'Upstream dependency exceeded the allowed response deadline.',
          retryable: true,
          simulatedDelayMs: appliedDelay,
          requestId: makeRequestId(),
          timestamp: new Date().toISOString(),
        });
      }

      if (mode === 'request-timeout') {
        return res.status(408).json({
          status: 408,
          error: 'Request Timeout',
          message: 'Server closed the request before completion deadline.',
          retryable: true,
          simulatedDelayMs: appliedDelay,
          requestId: makeRequestId(),
          timestamp: new Date().toISOString(),
        });
      }

      return res.status(200).json({
        status: 200,
        mode: 'slow',
        message: 'Delayed response completed successfully',
        simulatedDelayMs: appliedDelay,
        requestId: makeRequestId(),
        timestamp: new Date().toISOString(),
      });
    });
  });

  // Edge case 2: Rate limiting (429 + Retry-After + X-RateLimit-* headers)
  router.get('/edge/rate-limit', (req, res) => {
    const simulateDefect = req.query.simulateDefect === '1';

    respondAfterDelay(req, res, req.query.delayMs, () => {
      res.setHeader('X-RateLimit-Limit', String(DEFAULT_RATE_LIMIT));
      res.setHeader('X-RateLimit-Remaining', '0');
      res.setHeader('X-RateLimit-Reset', String(Math.floor(Date.now() / 1000) + 30));

      if (!simulateDefect) {
        res.setHeader('Retry-After', '30');
      }

      return res.status(429).json({
        status: 429,
        error: 'Too Many Requests',
        message: 'Rate limit exceeded. Wait before retrying the request.',
        retryAfterSeconds: simulateDefect ? undefined : 30,
        retryable: true,
        requestId: makeRequestId(),
        timestamp: new Date().toISOString(),
      });
    });
  });

  // Edge case 3: Malformed / truncated JSON with application/json header
  router.get('/edge/malformed-json', (req, res) => {
    respondAfterDelay(req, res, req.query.delayMs, () => {
      res.status(200);
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      return res.send('{"status":"ok","items":[{"id":1,"name":"truncated-payload');
    });
  });

  // Edge case 4: Incorrect Content-Type header (text/plain instead of JSON)
  router.get('/edge/wrong-content-type', (req, res) => {
    respondAfterDelay(req, res, req.query.delayMs, () => {
      res.status(200);
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      return res.send('OK: plain text body returned where application/json was expected');
    });
  });

  // Edge case 5: HTTP 200 with empty body
  router.get('/edge/empty-200', (req, res) => {
    respondAfterDelay(req, res, req.query.delayMs, () => {
      res.status(200);
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      return res.send('');
    });
  });

  // Edge case 6: Upstream 502 Bad Gateway
  router.get('/edge/partial-502', (req, res) => {
    const simulateDefect = req.query.simulateDefect === '1';

    respondAfterDelay(req, res, req.query.delayMs, () => {
      if (simulateDefect) {
        // Intentional defect: exposes generic HTML/raw text error instead of structured JSON
        res.status(502);
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        return res.send('502 Bad Gateway — upstream proxy returned unstructured text');
      }

      return res.status(502).json({
        status: 502,
        error: 'Bad Gateway',
        upstream: 'inventory-service',
        message: 'Upstream dependency returned an invalid response.',
        retryable: true,
        requestId: makeRequestId(),
        timestamp: new Date().toISOString(),
      });
    });
  });

  // Edge case 7: Deterministic flaky service (503 -> 503 -> 200 OK)
  router.get('/edge/flaky', (req, res) => {
    const runKey = sanitizeRunKey(req.query.runKey);
    const shouldReset = req.query.reset === '1';

    respondAfterDelay(req, res, req.query.delayMs, () => {
      if (shouldReset) {
        flakyAttempts.delete(runKey);
      }

      if (!flakyAttempts.has(runKey) && flakyAttempts.size >= MAX_FLAKY_KEYS) {
        const oldestKey = flakyAttempts.keys().next().value;
        if (oldestKey !== undefined) flakyAttempts.delete(oldestKey);
      }

      const nextAttempt = (flakyAttempts.get(runKey) || 0) + 1;
      const cycleAttempt = ((nextAttempt - 1) % 3) + 1;
      flakyAttempts.set(runKey, nextAttempt);

      res.setHeader('X-Mock-Attempt', String(cycleAttempt));
      res.setHeader('X-Mock-Run-Key', runKey);

      if (cycleAttempt < 3) {
        res.setHeader('Retry-After', '1');
        return res.status(503).json({
          status: 503,
          error: 'Service Unavailable',
          attempt: cycleAttempt,
          recoversOnAttempt: 3,
          message: `Transient failure (${cycleAttempt}/2). Retry to verify recovery.`,
          retryable: true,
          requestId: makeRequestId(),
          timestamp: new Date().toISOString(),
        });
      }

      return res.status(200).json({
        status: 200,
        attempt: cycleAttempt,
        recovered: true,
        message: 'Service recovered cleanly on attempt 3.',
        requestId: makeRequestId(),
        timestamp: new Date().toISOString(),
      });
    });
  });

  // Edge case 8: Duplicate resource / idempotency 409 Conflict
  router.post('/edge/conflict', (req, res) => {
    const simulateDefect = req.query.simulateDefect === '1';
    const payload = req.body && typeof req.body === 'object' ? req.body : {};
    const resourceId =
      typeof payload.orderId === 'string' && payload.orderId.trim()
        ? payload.orderId.trim().slice(0, 64)
        : 'ORD-DUP-001';

    respondAfterDelay(req, res, req.query.delayMs, () => {
      if (simulateDefect) {
        return res.status(200).json({
          status: 200,
          orderId: resourceId,
          duplicateAccepted: true,
          message: 'Regression: duplicate request was processed twice without conflict check.',
          requestId: makeRequestId(),
          timestamp: new Date().toISOString(),
        });
      }

      return res.status(409).json({
        status: 409,
        error: 'Conflict',
        code: 'DUPLICATE_IDEMPOTENCY_KEY',
        orderId: resourceId,
        message: `Resource "${resourceId}" already exists. Reusing this idempotency key is rejected.`,
        requestId: makeRequestId(),
        timestamp: new Date().toISOString(),
      });
    });
  });

  // Return structured JSON 404 for unknown routes inside /api/qa-sandbox
  router.use((req, res) => {
    return res.status(404).json({
      status: 404,
      error: 'Not Found',
      message: `Unknown QA mock endpoint: ${req.method} ${req.originalUrl}`,
      catalogUrl: '/api/qa-sandbox/endpoints',
      requestId: makeRequestId(),
      timestamp: new Date().toISOString(),
    });
  });

  return router;
}
