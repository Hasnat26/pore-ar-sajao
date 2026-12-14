// Sentence generation from level templates, distractor choice and level validation.
import { tokenize } from './bangla.js';

/** mulberry32 */
export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const index = (n, rng) => Math.floor(rng() * n);

export function generateSentence(level, rung, rng) {
  const r = Math.max(0, Math.min(rung, level.rungs.length - 1));
  const template = level.rungs[r];
  const { color: colors, item: items } = level.slots;
  const second = /\{(color2|item2)\}/.test(template);

  const c1 = index(colors.length, rng);
  const i1 = index(items.length, rng);
  let c2 = 0;
  let i2 = 0;
  if (second) {
    // The second thing is always a different kind, so two hats never land on one head.
    const kinds = items.map((_, k) => k).filter((k) => items[k].kind !== items[i1].kind);
    i2 = kinds.length ? kinds[index(kinds.length, rng)] : i1;
    c2 = index(colors.length, rng);
    if (i2 === i1 && colors[c2].value === colors[c1].value) c2 = (c1 + 1) % colors.length;
  }

  const text = template
    .replace('{color}', colors[c1].text)
    .replace('{item}', items[i1].text)
    .replace('{color2}', colors[c2]?.text ?? '')
    .replace('{item2}', items[i2]?.text ?? '');
  const answer = [{ kind: items[i1].kind, color: colors[c1].value }];
  if (second) answer.push({ kind: items[i2].kind, color: colors[c2].value });
  return { words: tokenize(text), text: tokenize(text).join(' '), answer };
}

export function pickDistractors(level, answer, count, rng) {
  const pool = [];
  for (const c of level.slots.color) {
    for (const it of level.slots.item) {
      const ref = { kind: it.kind, color: c.value };
      if (!answer.some((a) => a.kind === ref.kind && a.color === ref.color)) pool.push(ref);
    }
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = index(i + 1, rng);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

export function validateLevel(level) {
  if (!level || typeof level !== 'object') return ['level is not an object'];
  const errors = [];
  if (!level.id) errors.push('missing id');
  if (!level.title) errors.push('missing title');
  if (!Array.isArray(level.rungs) || level.rungs.length === 0) errors.push('rungs must be a non-empty array');
  if (!(level.roundsToComplete >= 1)) errors.push('roundsToComplete must be at least 1');

  const slots = level.slots ?? {};
  for (const needed of ['color', 'item']) {
    if (!Array.isArray(slots[needed]) || slots[needed].length === 0) errors.push(`slots.${needed} is missing or empty`);
  }
  for (const [name, list] of Object.entries(slots)) {
    (Array.isArray(list) ? list : []).forEach((entry, i) => {
      if (!entry || !String(entry.text ?? '').trim()) errors.push(`slots.${name}[${i}] has empty text`);
    });
  }

  let previous = 0;
  (level.rungs ?? []).forEach((rung, i) => {
    for (const m of String(rung).matchAll(/\{(\w+)\}/g)) {
      if (!slots[m[1].replace(/2$/, '')]) errors.push(`rung ${i}: unknown placeholder {${m[1]}}`);
    }
    const words = String(rung).trim().split(/\s+/).length;
    if (words < previous) errors.push(`rung ${i}: has ${words} words, fewer than the previous rung (${previous})`);
    previous = words;
  });
  return errors;
}
