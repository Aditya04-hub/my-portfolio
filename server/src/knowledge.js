'use strict';
// Loads the structured knowledge base (server/knowledge/*.json) and picks the
// sections most relevant to a question. The knowledge base is small today, so
// with the default budget every section is included, ranked by relevance; the
// ranking starts to matter as more sections are added.
const fs = require('node:fs');
const path = require('node:path');

const KB_DIR = path.join(__dirname, '..', 'knowledge');

function loadKnowledge(dir = KB_DIR) {
  return fs.readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => {
      const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      if (!data.section || !data.content) throw new Error(`Knowledge file ${f} needs "section" and "content"`);
      return {
        file: f,
        section: data.section,
        always: Boolean(data.always),
        keywords: (data.keywords || []).map((k) => k.toLowerCase()),
        text: JSON.stringify(data.content, null, 1),
      };
    });
}

function score(entry, query) {
  let s = 0;
  for (const k of entry.keywords) if (query.includes(k)) s += k.includes(' ') ? 3 : 2;
  return s;
}

// query: the latest question plus a little recent history, so follow-ups such
// as "what accuracy did it get?" still pull in the project they refer to.
function retrieve(entries, query, maxChars = 24000) {
  const q = String(query || '').toLowerCase();
  const ranked = entries
    .map((e) => ({ e, s: (e.always ? 100 : 0) + score(e, q) }))
    .sort((a, b) => b.s - a.s);
  const picked = [];
  let used = 0;
  for (const { e } of ranked) {
    if (used + e.text.length > maxChars && picked.length) continue;
    picked.push(e);
    used += e.text.length;
  }
  return picked;
}

function formatKnowledge(entries) {
  return entries.map((e) => `### ${e.section}\n${e.text}`).join('\n\n');
}

module.exports = { loadKnowledge, retrieve, formatKnowledge };
