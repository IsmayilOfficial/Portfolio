import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.use(express.json({ limit: '64kb' }));
app.use(express.static(__dirname));
app.use(express.static(path.join(__dirname, 'public')));

// Live QA API Sandbox Routes for the Interactive Postman-Style Validator
app.get('/api/qa-sandbox/profile', (req, res) => {
  const simulateDefect = req.query.simulateDefect === '1';

  if (simulateDefect) {
    // Intentional regression payload to demonstrate automated schema assertion failures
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

app.post('/api/qa-sandbox/validate-order', (req, res) => {
  const simulateDefect = req.query.simulateDefect === '1';
  const payload = req.body && typeof req.body === 'object' ? req.body : {};
  const { orderId, email, items, total } = payload;

  if (simulateDefect) {
    // Intentional bug: server accepts negative total and malformed email with 201 Created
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
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/qa-sandbox/status/:code', (req, res) => {
  const requested = Number(req.params.code);
  const allowed = new Set([200, 400, 401, 404, 429, 500]);
  const status = allowed.has(requested) ? requested : 400;

  const messages = {
    200: 'OK — Service healthy',
    400: 'Bad Request — Invalid query parameters',
    401: 'Unauthorized — Missing or expired Bearer token',
    404: 'Not Found — Requested QA resource does not exist',
    429: 'Too Many Requests — Rate limit threshold reached',
    500: 'Internal Server Error — Upstream dependency failed',
  };

  return res.status(status).json({
    status,
    message: messages[status],
    requestId: `qa-${Date.now().toString(36)}`,
    timestamp: new Date().toISOString(),
  });
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
