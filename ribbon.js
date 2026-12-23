'use strict';
// Cursor ribbon: an orange comet trail behind the whole site. Decorative only.
// It follows the mouse; after ~1.5 s without movement (or on touch screens)
// it draws figure-8 loops by itself. Reduced motion: hidden.
(() => {
  const cv = document.getElementById('ribbon-bg');
  if (!cv || !cv.getContext) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { cv.style.display = 'none'; return; }

  const ctx = cv.getContext('2d');
  const touchOnly = matchMedia('(hover: none)').matches;
  if (touchOnly) cv.style.opacity = '0.6';

  const LEN = 42, IDLE = 90, FRAME_MS = 1000 / 60;
  let w = 0, h = 0, raf = 0, frame = 0, last = 0;
  let tx = 0, ty = 0, sx = 0, sy = 0, moved = false, lastMove = -Infinity;
  const trail = [];

  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  size();
  sx = w / 2; sy = h * 0.45;
  addEventListener('resize', size, { passive: true });

  if (!touchOnly) {
    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      tx = e.clientX; ty = e.clientY; moved = true; lastMove = frame;
    }, { passive: true });
  }

  const tick = (t) => {
    // Count frames in 60 fps units so 120 Hz screens don't loop twice as fast.
    if (last) frame += Math.min((t - last) / FRAME_MS, 4);
    last = t;

    if (!moved || frame - lastMove > IDLE) {
      const a = frame * 0.018;
      tx = w / 2 + Math.sin(a) * w * 0.3;
      ty = h * 0.45 + Math.sin(2 * a) * h * 0.18;
    }
    // The same easing for mouse and loop, so switching between them glides.
    sx += (tx - sx) * 0.15; sy += (ty - sy) * 0.15;

    trail.push(sx, sy);
    if (trail.length > LEN * 2) trail.splice(0, trail.length - LEN * 2);

    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const n = trail.length / 2;
    for (let i = 1; i < n; i++) {
      const k = i / n;
      ctx.strokeStyle = `rgba(255,${Math.round(90 + 80 * (1 - k))},31,${(k * 0.85).toFixed(3)})`;
      ctx.lineWidth = 1 + k * 9;
      ctx.beginPath();
      ctx.moveTo(trail[i * 2 - 2], trail[i * 2 - 1]);
      ctx.lineTo(trail[i * 2], trail[i * 2 + 1]);
      ctx.stroke();
    }

    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 120);
    g.addColorStop(0, 'rgba(255,90,31,0.15)');
    g.addColorStop(1, 'rgba(255,90,31,0)');
    ctx.fillStyle = g;
    ctx.fillRect(sx - 120, sy - 120, 240, 240);

    raf = requestAnimationFrame(tick);
  };

  const start = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  if (!document.hidden) start();
})();
