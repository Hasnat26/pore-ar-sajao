// Tolerant Bangla text matching for checking what a child read aloud.

const ZERO_WIDTH = /[​-‍﻿]/g;
const PUNCTUATION = /[.,!?;:"'()\[\]{}<>\-–—…।|/\\*_~`@#$%^&+=]/g;

/** NFC, drop zero-width characters and punctuation, collapse whitespace. */
export function normalize(text) {
  return String(text ?? '')
    .normalize('NFC')
    .replace(ZERO_WIDTH, '')
    .replace(PUNCTUATION, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenize(text) {
  const n = normalize(text);
  return n ? n.split(' ') : [];
}

// Sounds a recogniser (or a child) commonly confuses: short/long vowels, three sibilants, ণ/ন, ড়/ঢ়/র (চুড়ি is often written চুরি).
const FOLD = { 'ী': 'ি', 'ূ': 'ু', 'ঈ': 'ই', 'ঊ': 'উ', 'শ': 'স', 'ষ': 'স', 'ণ': 'ন' };

export function fold(word) {
  return [...String(word).normalize('NFC').replace(/\u09A1\u09BC|\u09DC|\u09A2\u09BC|\u09DD/g, '\u09B0')].map((c) => FOLD[c] ?? c).join('');
}

function levenshtein(a, b) {
  const x = [...a];
  const y = [...b];
  let prev = Array.from({ length: y.length + 1 }, (_, j) => j);
  for (let i = 1; i <= x.length; i++) {
    const cur = [i];
    for (let j = 1; j <= y.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[y.length];
}

export function similarity(a, b) {
  const fa = fold(a);
  const fb = fold(b);
  const longest = Math.max([...fa].length, [...fb].length);
  if (longest === 0) return 1;
  return 1 - levenshtein(fa, fb) / longest;
}

/**
 * In-order greedy alignment of the target words against what was heard.
 * Heard words may be skipped (fillers); each heard word is used at most once.
 */
export function matchSentence(target, heard, threshold = 0.7) {
  const tokens = tokenize(heard);
  const matched = target.map(() => false);
  let from = 0;
  target.forEach((word, i) => {
    for (let j = from; j < tokens.length; j++) {
      if (similarity(word, tokens[j]) >= threshold) {
        matched[i] = true;
        from = j + 1;
        break;
      }
    }
  });
  return { matched, complete: matched.length > 0 && matched.every(Boolean) };
}
