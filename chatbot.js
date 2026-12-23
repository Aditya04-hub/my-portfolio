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

  // ---------- DOM ----------
  const root = document.createElement('div');
  root.className = 'aai';
  root.innerHTML = `
<button class="aai-fab" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="aai-panel">
  <span class="aai-av" aria-hidden="true">AI<span class="aai-dot"></span></span><b>Ask Aditya AI</b>
</button>
<div class="aai-panel" id="aai-panel" role="dialog" aria-label="Aditya AI chat" aria-modal="false">
  <div class="aai-head">
    <span class="aai-av" aria-hidden="true">AI<span class="aai-dot"></span></span>
    <div class="aai-title"><b>Aditya AI</b><span>Online · Portfolio assistant</span></div>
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
    if (role !== 'user') row.innerHTML = '<span class="aai-av" aria-hidden="true">AI</span>';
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
    busy = true;
    sendBtn.disabled = true;
    log.querySelectorAll('.aai-row.err').forEach((e) => e.remove());
    // On retry the question is already the last history item: don't send it twice.
    const prior = (isRetry ? history.slice(0, -1) : history).slice(-SEND_HISTORY);
    if (!isRetry) { history.push({ role: 'user', content: text }); save(); bubble('user', text); }
    renderSuggestions();

    const typing = document.createElement('div');
    typing.className = 'aai-row bot';
    typing.innerHTML = '<span class="aai-av" aria-hidden="true">AI</span><div class="aai-msg aai-typing" role="status" aria-label="Aditya AI is typing"><i></i><i></i><i></i></div>';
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
    busy = false;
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
    fab.removeAttribute('aria-label');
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
