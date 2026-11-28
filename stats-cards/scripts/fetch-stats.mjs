// Fetches live OpenRouter stats and writes per-composition props files.
import {mkdir, writeFile} from 'node:fs/promises';
import {buildProps} from './stats.mjs';

const get = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.json();
};

const getText = async (url) => {
  const res = await fetch(url, {headers: {'user-agent': 'Mozilla/5.0'}});
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.text();
};

const [find, providers, rankings, homepage] = await Promise.all([
  // Full marketplace listing (all modalities), unlike /api/v1/models which
  // only covers chat-completions models.
  get('https://openrouter.ai/api/frontend/v1/models/find'),
  get('https://openrouter.ai/api/v1/providers'),
  // Monthly window to match the homepage's canonical "Monthly Tokens" stat.
  get('https://openrouter.ai/api/frontend/v1/rankings/models?view=month').catch(
    () => null // undocumented endpoint — tolerate failure
  ),
  // No public API exposes the user count; the homepage stat card is the
  // canonical source ("10M+ Global Users"). Tolerate failure.
  getText('https://openrouter.ai/').catch(() => null),
]);

await mkdir('out', {recursive: true});

const props = buildProps({find, providers, rankings, homepage});

for (const [id, p] of Object.entries(props)) {
  await writeFile(`out/props-${id}.json`, JSON.stringify(p));
  console.log(`${id}: ${p.value}${p.suffix}`);
}
