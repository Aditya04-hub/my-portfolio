'use strict';
// Aditya AI: portfolio chat widget. Talks to the backend at the address in
// <meta name="aditya-ai-endpoint">; no API keys ever live in this file.
(() => {
  const meta = document.querySelector('meta[name="aditya-ai-endpoint"]');
  const ENDPOINT = (meta && meta.content.trim()) || '/api/chat';
  const STORE = 'aditya-ai-chat';
  const MAX_LEN = 1000;
  const SEND_HISTORY = 12;
  const KEEP = 40;
  const WELCOME = "Hey there! 👋 I'm Aditya AI.\n\nI'm Aditya's personal portfolio assistant. I can help you explore his projects, technical skills, research, achievements, and professional journey.\n\nWhat would you like to know?";
  const SUGGESTIONS = [
    'Tell me about Aditya.',
    'What are his major projects?',
    'Explain CerebroGenie.',
    'Tell me about Netra AI.',
    'What is his patent about?',
    'What technical skills does he have?',
    'What are his career interests?',
    'How can I contact him?',
  ];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;

  // ---------- robot ----------
  // Animated robot for the button and chat header. States are CSS classes:
  // aai-happy (wink and wave), aai-blink, aai-wink; .aai.busy shows "thinking".
  const robot = (n) => `<svg class="aai-bot" viewBox="0 0 200 200" aria-hidden="true">
<defs>
<linearGradient id="aaiHd${n}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#efedf3"/><stop offset="1" stop-color="#bdb8ca"/></linearGradient>
<linearGradient id="aaiVs${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#24222b"/><stop offset=".45" stop-color="#0b0a0e"/><stop offset="1" stop-color="#050507"/></linearGradient>
<linearGradient id="aaiEr${n}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#454250"/><stop offset="1" stop-color="#17161c"/></linearGradient>
<linearGradient id="aaiHo${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--bot-hood)"/><stop offset="1" style="stop-color:var(--bot-hood2)"/></linearGradient>
<radialGradient id="aaiBa${n}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".35" style="stop-color:var(--bot-gl2)"/><stop offset="1" style="stop-color:var(--bot-gl)"/></radialGradient>
<filter id="aaiGw${n}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>
<g class="ab-all">
<g class="ab-arm"><g class="ab-hand"><path d="M168 200 Q176 176 182 150" stroke="url(#aaiHd${n})" stroke-width="19" stroke-linecap="round" fill="none"/><path d="M173 157 l17 5" stroke="#1d1b22" stroke-width="7" stroke-linecap="round"/><circle cx="185" cy="139" r="14" fill="url(#aaiHd${n})"/><circle cx="172" cy="143" r="6" fill="#efedf3"/></g></g>
<path d="M42 206 Q42 164 72 157 H128 Q158 164 158 206Z" fill="url(#aaiHo${n})"/>
<path d="M58 164 Q100 146 142 164 Q132 184 100 186 Q68 184 58 164Z" style="fill:var(--bot-hood2)"/>
<path d="M88 184 v14 M112 184 v14" stroke="#f4f2f7" stroke-width="3.5" stroke-linecap="round"/>
<g class="ab-head">
<g class="ab-ant"><path d="M100 46 L97 24" stroke="#24222b" stroke-width="6" stroke-linecap="round"/><circle class="ab-halo" cx="97" cy="15" r="17"/><circle cx="97" cy="15" r="11.5" fill="url(#aaiBa${n})"/></g>
<path d="M70 50 Q100 30 130 50Z" fill="#24222b"/>
<rect x="22" y="44" width="156" height="118" rx="54" fill="url(#aaiHd${n})"/>
<rect x="8" y="74" width="28" height="58" rx="14" fill="url(#aaiEr${n})"/><rect x="164" y="74" width="28" height="58" rx="14" fill="url(#aaiEr${n})"/>
<path class="ab-ear" d="M15 88 V118 M185 88 V118" stroke-width="5" stroke-linecap="round" fill="none"/>
<rect x="42" y="63" width="116" height="80" rx="35" fill="url(#aaiVs${n})"/>
<path d="M62 74 Q76 67 96 68" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round" fill="none"/>
<g class="ab-face" filter="url(#aaiGw${n})">
<g class="ab-eyes"><rect class="ab-eye" x="68" y="86" width="14" height="26" rx="7"/><rect class="ab-eye r" x="118" y="86" width="14" height="26" rx="7"/></g>
<g class="ab-happy" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M64 109 Q75 82 86 109"/><path d="M134 90 L115 100 L135 108"/></g>
<g class="ab-think"><circle cx="78" cy="104" r="7"/><circle cx="100" cy="104" r="7"/><circle cx="122" cy="104" r="7"/></g>
<path class="ab-mouth" d="M91 118 q4.5 8 9 0 q4.5 8 9 0" stroke-width="4" stroke-linecap="round" fill="none"/>
<path class="ab-blush" d="M59 122 l3 -7 M66 122 l3 -7 M131 122 l3 -7 M138 122 l3 -7" stroke-width="3" stroke-linecap="round" fill="none"/>
</g></g></g></svg>`;
  // Small still head shown next to each reply
  const MINI = '<span class="aai-mini" aria-hidden="true"><svg viewBox="0 0 200 170"><path d="M100 50 L98 26" stroke="#4a4756" stroke-width="8"/><circle cx="97" cy="17" r="14" fill="#5cc3ff"/><rect x="8" y="74" width="30" height="58" rx="14" fill="#3a3745"/><rect x="162" y="74" width="30" height="58" rx="14" fill="#3a3745"/><rect x="22" y="44" width="156" height="118" rx="54" fill="#f1eff5"/><rect x="42" y="63" width="116" height="80" rx="35" fill="#0b0a0e"/><rect x="66" y="84" width="18" height="32" rx="9" fill="#b5e6ff"/><rect x="116" y="84" width="18" height="32" rx="9" fill="#b5e6ff"/></svg></span>';

  // ---------- DOM ----------
  const root = document.createElement('div');
  root.className = 'aai';
  root.innerHTML = `
<button class="aai-fab" type="button" aria-label="Ask Aditya AI" aria-haspopup="dialog" aria-expanded="false" aria-controls="aai-panel">
  <span class="aai-say" aria-hidden="true">Let's build something amazing!</span>
  <span class="aai-peek" aria-hidden="true"><span class="aai-rise">${robot(1)}</span></span>
  <span class="aai-pill"></span><span class="aai-grip l"></span><span class="aai-grip r"></span>
  <b>Ask<span class="aai-long"> Aditya AI</span></b>
</button>
<div class="aai-panel" id="aai-panel" role="dialog" aria-label="Aditya AI chat" aria-modal="false">
  <div class="aai-head">
    <span class="aai-headbot" aria-hidden="true">${robot(2)}</span>
    <div class="aai-title"><b>Aditya AI</b><span class="aai-status">Online · Portfolio assistant</span></div>
    <button class="aai-icon" type="button" data-act="clear" title="New conversation" aria-label="Clear conversation">${icon('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>')}</button>
    <button class="aai-icon" type="button" data-act="min" title="Minimize" aria-label="Minimize chat" aria-expanded="true">${icon('<path d="M5 12h14"/>')}</button>
    <button class="aai-icon" type="button" data-act="close" title="Close" aria-label="Close chat">${icon('<path d="M6 6l12 12M18 6 6 18"/>')}</button>
  </div>
  <div class="aai-log" role="log" aria-live="polite" aria-relevant="additions"></div>
  <div class="aai-sugg" aria-label="Suggested questions"></div>
  <form class="aai-form" novalidate>
    <label class="aai-sr" for="aai-input">Ask a question about Aditya</label>
    <textarea id="aai-input" rows="1" maxlength="${MAX_LEN}" placeholder="Ask about projects, skills, contact…" autocomplete="off"></textarea>
    <button class="aai-send" type="submit" aria-label="Send message" disabled>${icon('<path d="M5 12h14M13 6l6 6-6 6"/>')}</button>
  </form>
  <div class="aai-note">AI assistant. Answers can be imperfect, so check important details with Aditya.</div>
</div>`;
  document.body.appendChild(root);

  const $ = (s) => root.querySelector(s);
  const fab = $('.aai-fab'), panel = $('.aai-panel'), log = $('.aai-log'), sugg = $('.aai-sugg');
  const form = $('.aai-form'), input = $('#aai-input'), sendBtn = $('.aai-send'), minBtn = $('[data-act="min"]');

  // ---------- state ----------
  let history = [];
  try { history = JSON.parse(sessionStorage.getItem(STORE) || '[]').filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string'); } catch { history = []; }
  let busy = false;
  const save = () => { try { sessionStorage.setItem(STORE, JSON.stringify(history.slice(-KEEP))); } catch { /* storage full or blocked */ } };

  // ---------- robot behaviour ----------
  const [fabBot, headBot] = root.querySelectorAll('.aai-bot');
  const status = $('.aai-status'), ONLINE = status.textContent;
  function setBusy(on) {
    busy = on;
    root.classList.toggle('busy', on);
    status.textContent = on ? 'Thinking' : ONLINE;
  }
  const pulse = (el, cls, ms) => { el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };
  if (!still) {
    // Eyes and head follow the cursor (at most once per frame)
    let mx = 0, my = 0, queued = false;
    const look = () => {
      queued = false;
      const b = root.classList.contains('open') ? headBot : fabBot;
      const r = b.getBoundingClientRect();
      const dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1, f = Math.min(1, d / 160);
      b.style.setProperty('--ex', (dx / d * 11 * f).toFixed(1) + 'px');
      b.style.setProperty('--ey', (dy / d * 7 * f).toFixed(1) + 'px');
      b.style.setProperty('--tilt', (dx / d * 6 * f).toFixed(1) + 'deg');
    };
    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      mx = e.clientX; my = e.clientY;
      if (!queued) { queued = true; requestAnimationFrame(look); }
    }, { passive: true });
    // Blink at uneven, natural intervals, with a wink now and then
    const blink = () => setTimeout(() => {
      const cls = Math.random() < 0.2 ? 'aai-wink' : 'aai-blink';
      pulse(fabBot, cls, 130); pulse(headBot, cls, 130);
      blink();
    }, 2200 + Math.random() * 2800);
    blink();
    // Say hello once after the page loads
    setTimeout(() => { if (!root.classList.contains('open')) pulse(fab, 'hi', 3400); }, 1600);
  }

  // ---------- safe Markdown (escape first, then a tiny subset) ----------
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inline = (s) => esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])\*(?!\s)(.+?)\*(?=[\s).,!?:;]|$)/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/(^|[\s(])(https?:\/\/[^\s<)]+[^\s<).,!?;:])/g, '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>')
    .replace(/(^|[\s(])([\w.+-]+@[\w-]+\.[\w.-]*\w)/g, '$1<a href="mailto:$2">$2</a>');
  function md(text) {
    const out = [];
    let list = null;
    const close = () => { if (list) { out.push(`</${list}>`); list = null; } };
    for (const raw of text.replace(/\r/g, '').split(/\n/)) {
      const line = raw.trim();
      const ul = line.match(/^[-*•]\s+(.*)/), ol = line.match(/^\d+[.)]\s+(.*)/);
      if (ul || ol) {
        const t = ul ? 'ul' : 'ol';
        if (list !== t) { close(); out.push(`<${t}>`); list = t; }
        out.push(`<li>${inline((ul || ol)[1])}</li>`);
      } else if (!line) close();
      else { close(); out.push(`<p>${inline(line.replace(/^#{1,6}\s+/, ''))}</p>`); }
    }
    close();
    return out.join('');
  }

  // ---------- rendering ----------
  const scrollDown = () => { log.scrollTop = log.scrollHeight; };
  function bubble(role, text, extra) {
    const row = document.createElement('div');
    row.className = `aai-row ${role === 'user' ? 'me' : 'bot'}${extra ? ' ' + extra : ''}`;
    if (role !== 'user') row.innerHTML = MINI;
    const msg = document.createElement('div');
    msg.className = 'aai-msg';
    if (role === 'user') msg.textContent = text; else msg.innerHTML = md(text);
    const label = document.createElement('span');
    label.className = 'aai-sr';
    label.textContent = role === 'user' ? 'You said: ' : 'Aditya AI: ';
    msg.prepend(label);
    row.appendChild(msg);
    log.appendChild(row);
    scrollDown();
    return row;
  }
  function renderSuggestions() {
    const show = !history.some((m) => m.role === 'user');
    sugg.hidden = !show;
    sugg.innerHTML = show ? SUGGESTIONS.map((q) => `<button type="button">${esc(q)}</button>`).join('') : '';
    if (show) log.appendChild(sugg); // scrolls with the welcome message
  }
  function renderAll() {
    log.innerHTML = '';
    bubble('assistant', WELCOME);
    history.forEach((m) => bubble(m.role, m.content));
    renderSuggestions();
  }

  // ---------- sending ----------
  async function ask(text, isRetry) {
    if (busy) return;
    text = text.trim().slice(0, MAX_LEN);
    if (!text) return;
    setBusy(true);
    sendBtn.disabled = true;
    log.querySelectorAll('.aai-row.err').forEach((e) => e.remove());
    // On retry the question is already the last history item: don't send it twice.
    const prior = (isRetry ? history.slice(0, -1) : history).slice(-SEND_HISTORY);
    if (!isRetry) { history.push({ role: 'user', content: text }); save(); bubble('user', text); }
    renderSuggestions();

    const typing = document.createElement('div');
    typing.className = 'aai-row bot';
    typing.innerHTML = MINI + '<div class="aai-msg aai-typing" role="status" aria-label="Aditya AI is typing"><i></i><i></i><i></i></div>';
    log.appendChild(typing);
    scrollDown();

    let reply = null, error = null;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 60000); // allows for a sleeping free-tier server to wake
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: prior }),
        signal: ctrl.signal,
      });
      let data = null;
      try { data = await res.json(); } catch { /* not JSON */ }
      if (res.ok && data && typeof data.reply === 'string') reply = data.reply;
      else error = (data && data.error) || (res.status === 404 ? 'The chat service is not reachable right now.' : 'Something went wrong. Please try again.');
    } catch (e) {
      error = e.name === 'AbortError' ? 'The answer took too long. Please try again.' : 'Could not connect. Check your internet connection and try again.';
    } finally {
      clearTimeout(timer);
      typing.remove();
    }

    if (reply !== null) {
      history.push({ role: 'assistant', content: reply });
      save();
      bubble('assistant', reply);
      if (!root.classList.contains('open') || root.classList.contains('min')) markUnread();
    } else {
      const row = bubble('assistant', error, 'err');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'aai-retry';
      b.textContent = 'Retry';
      b.addEventListener('click', () => ask(text, true));
      row.querySelector('.aai-msg').appendChild(b);
      scrollDown();
    }
    setBusy(false);
    if (reply !== null) pulse(headBot, 'aai-happy', 1600);
    sendBtn.disabled = !input.value.trim();
  }

  // ---------- open / close / minimize ----------
  function markUnread() {
    if (!fab.querySelector('.aai-badge')) fab.insertAdjacentHTML('beforeend', '<span class="aai-badge" aria-hidden="true"></span>');
    fab.setAttribute('aria-label', 'Open Aditya AI chat, new reply');
  }
  let warmed = false;
  function open() {
    // Wake the backend early (free hosting tiers sleep when idle).
    if (!warmed) { warmed = true; fetch(ENDPOINT.replace(/\/chat\/?$/, '/health'), { method: 'GET' }).catch(() => {}); }
    root.classList.add('open');
    root.classList.remove('min');
    fab.setAttribute('aria-expanded', 'true');
    minBtn.setAttribute('aria-expanded', 'true');
    fab.querySelector('.aai-badge')?.remove();
    fab.setAttribute('aria-label', 'Ask Aditya AI');
    // Fresh chat: show the welcome from the top. Otherwise jump to the latest message.
    if (history.some((m) => m.role === 'user')) scrollDown(); else log.scrollTop = 0;
    setTimeout(() => input.focus({ preventScroll: true }), still ? 0 : 120);
  }
  function close() {
    root.classList.remove('open', 'min');
    fab.setAttribute('aria-expanded', 'false');
    fab.focus({ preventScroll: true });
  }
  function toggleMin() {
    const min = root.classList.toggle('min');
    minBtn.setAttribute('aria-expanded', String(!min));
    minBtn.setAttribute('aria-label', min ? 'Expand chat' : 'Minimize chat');
    minBtn.title = min ? 'Expand' : 'Minimize';
    if (!min) { scrollDown(); input.focus({ preventScroll: true }); }
  }
  function clearChat() {
    if (busy) return;
    history = [];
    save();
    renderAll();
    input.value = '';
    autosize();
    sendBtn.disabled = true;
    input.focus({ preventScroll: true });
  }

  // ---------- events ----------
  const autosize = () => {
    input.style.height = 'auto';
    const h = input.scrollHeight + 3; // + borders
    input.style.height = Math.min(h, 120) + 'px';
    input.style.overflowY = h > 120 ? 'auto' : 'hidden';
  };
  fab.addEventListener('click', open);
  root.querySelector('[data-act="close"]').addEventListener('click', close);
  root.querySelector('[data-act="clear"]').addEventListener('click', clearChat);
  minBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleMin(); });
  $('.aai-head').addEventListener('click', (e) => { if (root.classList.contains('min') && !e.target.closest('button')) toggleMin(); });
  sugg.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) ask(b.textContent); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const t = input.value;
    if (!t.trim() || busy) return;
    input.value = '';
    autosize();
    ask(t);
  });
  input.addEventListener('input', () => { autosize(); sendBtn.disabled = busy || !input.value.trim(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
  });
  // Escape closes the chat while focus is inside it.
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('open')) { e.preventDefault(); close(); } });

  renderAll();
})();
