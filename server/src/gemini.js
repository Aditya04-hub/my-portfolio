'use strict';
// Minimal Google Gemini REST client (generateContent). Uses the built-in fetch,
// so no SDK dependency is needed. The API key is sent in a header, never in
// the URL, so it cannot leak into access logs.

const API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

class GeminiError extends Error {
  constructor(kind, status, message) {
    super(message);
    this.name = 'GeminiError';
    this.kind = kind; // 'timeout' | 'rate_limited' | 'auth' | 'blocked' | 'empty' | 'upstream'
    this.status = status;
  }
}

function toContents(history, message) {
  const contents = history.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));
  contents.push({ role: 'user', parts: [{ text: message }] });
  return contents;
}

async function generateReply({ apiKey, model, systemPrompt, history, message, fetchImpl = fetch, timeoutMs = 20000, thinkingLevel = 'low' }) {
  const url = `${API_BASE}/models/${encodeURIComponent(model)}:generateContent`;
  const makeBody = (withThinking) => {
    const generationConfig = { maxOutputTokens: 2048 };
    if (withThinking && thinkingLevel) generationConfig.thinkingConfig = { thinkingLevel };
    return JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: toContents(history, message),
      generationConfig,
    });
  };

  const call = async (withThinking) => {
    let res;
    try {
      res = await fetchImpl(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
        body: makeBody(withThinking),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (err) {
      if (err && (err.name === 'TimeoutError' || err.name === 'AbortError')) throw new GeminiError('timeout', 504, 'Gemini request timed out');
      throw new GeminiError('upstream', 502, 'Could not reach Gemini');
    }
    let data = null;
    try { data = await res.json(); } catch { /* non-JSON body */ }
    return { res, data };
  };

  let { res, data } = await call(true);
  // Some models reject thinkingConfig; retry once without it.
  if (res.status === 400 && /thinking/i.test(JSON.stringify(data || ''))) ({ res, data } = await call(false));

  if (!res.ok) {
    if (res.status === 429) throw new GeminiError('rate_limited', 429, 'Gemini quota or rate limit reached');
    if (res.status === 401 || res.status === 403) throw new GeminiError('auth', res.status, 'Gemini rejected the API key');
    if (res.status === 400 && /api key/i.test(JSON.stringify(data || ''))) throw new GeminiError('auth', 400, 'Gemini rejected the API key');
    throw new GeminiError('upstream', res.status, `Gemini returned HTTP ${res.status}`);
  }

  if (data && data.promptFeedback && data.promptFeedback.blockReason) throw new GeminiError('blocked', 200, 'Prompt was blocked');
  const cand = data && data.candidates && data.candidates[0];
  const text = ((cand && cand.content && cand.content.parts) || [])
    .filter((p) => typeof p.text === 'string' && !p.thought)
    .map((p) => p.text)
    .join('')
    .trim();
  if (!text) {
    if (cand && /SAFETY|BLOCK|PROHIBITED/i.test(cand.finishReason || '')) throw new GeminiError('blocked', 200, 'Response was blocked');
    throw new GeminiError('empty', 200, 'Gemini returned an empty answer');
  }
  return text;
}

module.exports = { generateReply, GeminiError, API_BASE };
