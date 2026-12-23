'use strict';
// Small in-memory rate limiters (no extra dependency). Counts reset when the
// process restarts, which is fine for a single-instance portfolio backend.

function createRateLimiter({ windowMs, max }) {
  const hits = new Map(); // key -> { count, reset }
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [k, v] of hits) if (v.reset <= now) hits.delete(k);
  }, Math.min(windowMs, 60000));
  timer.unref();

  return {
    // Returns { ok, retryAfter } and counts the hit when allowed.
    take(key) {
      const now = Date.now();
      let e = hits.get(key);
      if (!e || e.reset <= now) { e = { count: 0, reset: now + windowMs }; hits.set(key, e); }
      if (e.count >= max) return { ok: false, retryAfter: Math.ceil((e.reset - now) / 1000) };
      e.count += 1;
      return { ok: true, retryAfter: 0 };
    },
  };
}

module.exports = { createRateLimiter };
