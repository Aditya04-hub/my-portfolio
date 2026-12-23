'use strict';
const path = require('node:path');
const express = require('express');
const { loadKnowledge, retrieve, formatKnowledge } = require('./knowledge');
const { buildSystemPrompt } = require('./systemPrompt');
const { generateReply, GeminiError } = require('./gemini');
const { createRateLimiter } = require('./rateLimit');

const LIMITS = {
  messageChars: 1000,
  historyItems: 12, // last 6 exchanges are sent to the model
  historyItemChars: 3000,
  bodyBytes: '32kb',
};

const SITE_ROOT = path.join(__dirname, '..', '..');
// Only these files are served when SERVE_STATIC is on. Nothing else in the
// project (server code, .env, node_modules) can be reached over HTTP.
const STATIC_FILES = ['index.html', 'style.css', 'script.js', 'chatbot.css', 'chatbot.js', 'ribbon.js'];
const STATIC_DIRS = ['images', 'assets'];

// Strip control characters except newline and tab.
const clean = (s) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();

function validate(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { error: 'Request body must be a JSON object.' };
  const { message, history = [] } = body;
  if (typeof message !== 'string') return { error: 'Please type a question.' };
  const msg = clean(message);
  if (!msg) return { error: 'Please type a question.' };
  if (msg.length > LIMITS.messageChars) return { error: `Please keep questions under ${LIMITS.messageChars} characters.` };
  if (!Array.isArray(history)) return { error: 'Invalid conversation history.' };
  const hist = [];
  for (const h of history.slice(-LIMITS.historyItems)) {
    if (!h || (h.role !== 'user' && h.role !== 'assistant') || typeof h.content !== 'string') return { error: 'Invalid conversation history.' };
    const c = clean(h.content).slice(0, LIMITS.historyItemChars);
    if (c) hist.push({ role: h.role, content: c });
  }
  // Gemini expects the conversation to start with a user turn.
  while (hist.length && hist[0].role !== 'user') hist.shift();
  return { message: msg, history: hist };
}

function createApp(opts = {}) {
  const config = {
    apiKey: opts.apiKey !== undefined ? opts.apiKey : process.env.GEMINI_API_KEY,
    model: opts.model || process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
    // Tried automatically when the main model is busy, slow or unavailable. Set to "none" to disable.
    fallbackModel: opts.fallbackModel ?? process.env.GEMINI_FALLBACK_MODEL ?? 'gemini-3.1-flash-lite',
    thinkingLevel: opts.thinkingLevel !== undefined ? opts.thinkingLevel : (process.env.GEMINI_THINKING_LEVEL ?? 'low'),
    allowedOrigins: (opts.allowedOrigins ?? process.env.ALLOWED_ORIGINS ?? '')
      .split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean),
    serveStatic: opts.serveStatic ?? (process.env.SERVE_STATIC ?? 'true') !== 'false',
    trustProxy: opts.trustProxy ?? process.env.TRUST_PROXY ?? '1',
    perMinute: Number(opts.perMinute ?? process.env.RATE_LIMIT_PER_MINUTE ?? 8),
    perDay: Number(opts.perDay ?? process.env.RATE_LIMIT_PER_DAY ?? 80),
    globalPerDay: Number(opts.globalPerDay ?? process.env.GLOBAL_DAILY_LIMIT ?? 1000),
    timeoutMs: Number(opts.timeoutMs ?? process.env.GEMINI_TIMEOUT_MS ?? 15000), // per model attempt
    fetchImpl: opts.fetchImpl || fetch,
    log: opts.log || ((...a) => console.log(...a)),
  };
  if (config.apiKey) config.apiKey = config.apiKey.trim();

  const knowledge = loadKnowledge();
  const perMinute = createRateLimiter({ windowMs: 60_000, max: config.perMinute });
  const perDay = createRateLimiter({ windowMs: 86_400_000, max: config.perDay });
  const globalDay = createRateLimiter({ windowMs: 86_400_000, max: config.globalPerDay });

  const app = express();
  app.disable('x-powered-by');
  // Render (and most hosts) sit behind one proxy; this makes req.ip the real client IP.
  app.set('trust proxy', /^\d+$/.test(String(config.trustProxy)) ? Number(config.trustProxy) : config.trustProxy);

  app.use((req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'SAMEORIGIN',
    });
    next();
  });

  // CORS for the API: same-origin requests have no Origin header (or a matching
  // one) and are always fine; cross-origin callers must be in ALLOWED_ORIGINS.
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    const origin = req.get('origin');
    if (!origin) return next();
    const self = `${req.protocol}://${req.get('host')}`;
    const allowed = origin === self || config.allowedOrigins.includes(origin);
    if (allowed) {
      res.set({ 'Access-Control-Allow-Origin': origin, Vary: 'Origin' });
      if (req.method === 'OPTIONS') {
        res.set({ 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '600' });
        return res.sendStatus(204);
      }
      return next();
    }
    return res.status(403).json({ error: 'This origin is not allowed to use the chat API.', code: 'ORIGIN_NOT_ALLOWED' });
  });

  app.get('/api/health', (req, res) => res.json({ ok: true, aiConfigured: Boolean(config.apiKey) }));

  app.post('/api/chat', express.json({ limit: LIMITS.bodyBytes, strict: true }), async (req, res) => {
    const started = Date.now();
    const done = (status, payload, note = '') => {
      // Safe logging: status, timing and sizes only. Never message text or keys.
      config.log(`[chat] ${status} ${Date.now() - started}ms${note ? ' ' + note : ''}`);
      return res.status(status).json(payload);
    };

    const v = validate(req.body);
    if (v.error) return done(400, { error: v.error, code: 'INVALID_INPUT' });

    const ip = req.ip || 'unknown';
    for (const [lim, label] of [[perMinute, 'minute'], [perDay, 'day']]) {
      const r = lim.take(ip);
      if (!r.ok) {
        res.set('Retry-After', String(r.retryAfter));
        return done(429, { error: label === 'minute' ? 'You are sending messages a little fast. Please wait a moment and try again.' : 'You have reached today\'s message limit. Please email Aditya directly at adityaarai004@gmail.com.', code: 'RATE_LIMITED', retryAfter: r.retryAfter });
      }
    }

    if (!config.apiKey) return done(503, { error: 'Aditya AI is not available right now. You can reach Aditya at adityaarai004@gmail.com.', code: 'NOT_CONFIGURED' }, 'no-api-key');

    const g = globalDay.take('all');
    if (!g.ok) return done(503, { error: 'Aditya AI has reached its daily limit. Please try again tomorrow or email adityaarai004@gmail.com.', code: 'DAILY_CAP' });

    const recent = v.history.slice(-4).map((h) => h.content).join(' ');
    const kb = formatKnowledge(retrieve(knowledge, `${v.message} ${recent}`));
    const models = [config.model];
    if (config.fallbackModel && config.fallbackModel !== 'none' && config.fallbackModel !== config.model) models.push(config.fallbackModel);
    const ask = (model) => generateReply({
      apiKey: config.apiKey,
      model,
      thinkingLevel: config.thinkingLevel,
      systemPrompt: buildSystemPrompt(kb),
      history: v.history,
      message: v.message,
      fetchImpl: config.fetchImpl,
      timeoutMs: config.timeoutMs,
    });
    try {
      let reply, lastErr, used = 0;
      for (; used < models.length; used++) {
        try { reply = await ask(models[used]); break; } catch (err) {
          lastErr = err;
          // Only switch models for "busy / slow / unavailable" problems, not for a bad key or blocked content.
          const retryable = err instanceof GeminiError && (err.kind === 'timeout' || err.kind === 'rate_limited' || (err.kind === 'upstream' && (err.status >= 500 || err.status === 404)));
          if (!retryable) throw err;
        }
      }
      if (reply === undefined) throw lastErr;
      if (used > 0) config.log('[chat] answered by fallback model');
      // Belt and braces: never echo the key, whatever the model produced.
      if (reply.includes(config.apiKey)) reply = reply.split(config.apiKey).join('[redacted]');
      return done(200, { reply: reply.slice(0, 6000) }, `in=${v.message.length} out=${reply.length}`);
    } catch (err) {
      const kind = err instanceof GeminiError ? err.kind : 'internal';
      const map = {
        timeout: [504, 'The answer took too long. Please try again.'],
        rate_limited: [503, 'Aditya AI is busy right now. Please try again in a minute.'],
        auth: [503, 'Aditya AI is not available right now. You can reach Aditya at adityaarai004@gmail.com.'],
        blocked: [200, null],
        empty: [502, 'I could not put an answer together. Please try rephrasing your question.'],
      };
      if (kind === 'blocked') return done(200, { reply: 'I can only help with questions about Aditya, his projects, skills and how to contact him.' }, 'blocked');
      const [status, message] = map[kind] || [502, 'Something went wrong on my side. Please try again.'];
      return done(status, { error: message, code: kind.toUpperCase() }, `error=${kind}${err.status ? ':' + err.status : ''}`);
    }
  });

  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

  if (config.serveStatic) {
    const opts = { dotfiles: 'ignore', index: false, maxAge: '1h' };
    for (const d of STATIC_DIRS) app.use(`/${d}`, express.static(path.join(SITE_ROOT, d), opts));
    app.get('/', (req, res) => res.sendFile(path.join(SITE_ROOT, 'index.html')));
    for (const f of STATIC_FILES) app.get(`/${f}`, (req, res) => res.sendFile(path.join(SITE_ROOT, f)));
  }

  // Body parser errors (bad JSON, too large) and anything unexpected.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const status = err.type === 'entity.too.large' ? 413 : err.type === 'entity.parse.failed' ? 400 : (err.status || 500);
    config.log(`[error] ${status} ${err.type || err.name}`);
    const message = status === 413 ? 'Message is too long.' : status === 400 ? 'Invalid request.' : 'Something went wrong.';
    res.status(status).json({ error: message, code: status === 413 ? 'TOO_LARGE' : status === 400 ? 'INVALID_INPUT' : 'INTERNAL' });
  });

  app.use((req, res) => res.status(404).type('text').send('Not found'));
  return app;
}

module.exports = { createApp, validate, LIMITS };
