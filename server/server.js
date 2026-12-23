'use strict';
// Entry point: loads server/.env if present (Node's built-in loader, no
// dotenv dependency), then starts the API (and, by default, the website).
const fs = require('node:fs');
const path = require('node:path');

const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile) && typeof process.loadEnvFile === 'function') process.loadEnvFile(envFile);

const { createApp } = require('./src/app');

const app = createApp();
const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || (process.env.RENDER ? '0.0.0.0' : '127.0.0.1');

const server = app.listen(port, host, () => {
  console.log(`Aditya AI server listening on http://${host === '0.0.0.0' ? 'localhost' : host}:${port}`);
  if (!process.env.GEMINI_API_KEY) console.warn('GEMINI_API_KEY is not set: the chat will answer with a "not available" message until you add it.');
});
server.requestTimeout = 30000;
server.headersTimeout = 15000;
