import { config } from '../../config/index.js';
import { AppError } from '../../utils/AppError.js';

// Each adapter takes { system, messages: [{role:'user'|'assistant', content}] } and returns text.
// API keys never leave the server.

async function call(url, options, label) {
  let res;
  try {
    res = await fetch(url, { ...options, signal: AbortSignal.timeout(30000) });
  } catch (err) {
    throw new AppError(503, `${label} could not be reached (${err.name === 'TimeoutError' ? 'timed out' : 'network error'}). Try again.`);
  }
  if (!res.ok) {
    const detail = (await res.text().catch(() => '')).slice(0, 200);
    if (res.status === 401 || res.status === 403) throw new AppError(503, `${label} rejected the server API key.`);
    if (res.status === 429) throw new AppError(503, `${label} is rate limited right now. Please wait a moment.`);
    throw new AppError(502, `${label} returned an error (${res.status}). ${detail}`);
  }
  return res.json();
}

const gemini = {
  label: 'Gemini',
  available: () => Boolean(config.ai.gemini.key),
  async generate({ system, messages }) {
    const { key, model } = config.ai.gemini;
    const data = await call(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: messages.map((m) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.content }],
          })),
          generationConfig: { temperature: 0.4, maxOutputTokens: 700 },
        }),
      },
      'Gemini'
    );
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
    if (!text) throw new AppError(502, 'Gemini returned an empty answer.');
    return text.trim();
  },
};

const nemotron = {
  label: 'NVIDIA Nemotron',
  available: () => Boolean(config.ai.nemotron.key),
  async generate({ system, messages }) {
    const { key, model } = config.ai.nemotron;
    const data = await call(
      'https://integrate.api.nvidia.com/v1/chat/completions',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model,
          temperature: 0.4,
          max_tokens: 700,
          messages: [{ role: 'system', content: system }, ...messages],
        }),
      },
      'NVIDIA Nemotron'
    );
    const text = data?.choices?.[0]?.message?.content || '';
    if (!text) throw new AppError(502, 'Nemotron returned an empty answer.');
    return text.trim();
  },
};

export const providers = { gemini, nemotron };

export function getProvider(name) {
  const p = providers[name];
  if (!p) throw new AppError(400, 'Unknown AI provider.');
  if (!p.available()) {
    throw new AppError(503, `${p.label} is not configured on the server. Add its API key to server/.env or try the other model.`);
  }
  return p;
}
