import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createQaMockRouter } from './server/qa-mock-suite.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.use(express.json({ limit: '64kb' }));

// Return clean JSON on malformed request bodies for API sandbox endpoints
app.use('/api/qa-sandbox', (err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      status: 400,
      error: 'Bad Request',
      message: 'Malformed JSON request body could not be parsed.',
      timestamp: new Date().toISOString(),
    });
  }
  return next(err);
});

app.use('/api/qa-sandbox', createQaMockRouter());
app.use(express.static(__dirname));
app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
