// Progress persistence. Never throws: falls back to memory when storage is unavailable.

const KEY = 'bangla-reader/progress/v1';
const fresh = () => ({ version: 1, unlocked: 1, stars: {}, name: '' });

const isValid = (s) =>
  !!s &&
  s.version === 1 &&
  Number.isInteger(s.unlocked) &&
  s.unlocked >= 1 &&
  !!s.stars &&
  typeof s.stars === 'object' &&
  !Array.isArray(s.stars) &&
  typeof s.name === 'string';

function clean(s) {
  const stars = {};
  for (const [k, v] of Object.entries(s.stars)) {
    if (Number.isFinite(v)) stars[k] = Math.max(0, Math.min(3, v | 0));
  }
  return { version: 1, unlocked: s.unlocked, stars, name: s.name.slice(0, 40) };
}

const encode = (text) => {
  let binary = '';
  new TextEncoder().encode(text).forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary);
};
const decode = (code) => {
  const binary = atob(code.trim());
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
};

export function createProgress(storage) {
  let state = load();

  function load() {
    try {
      const raw = storage?.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (isValid(parsed)) return clean(parsed);
      }
    } catch {
      /* fall through to defaults */
    }
    return fresh();
  }

  function save() {
    try {
      storage?.setItem(KEY, JSON.stringify(state));
    } catch {
      /* keep going in memory */
    }
  }

  return {
    get: () => ({ ...state, stars: { ...state.stars } }),
    completeLevel(levelId, index, stars) {
      state.stars[levelId] = Math.max(state.stars[levelId] ?? 0, stars);
      state.unlocked = Math.max(state.unlocked, index + 2);
      save();
    },
    setName(name) {
      state.name = String(name).trim().slice(0, 40);
      save();
    },
    unlockAll(total) {
      state.unlocked = Math.max(state.unlocked, total);
      save();
    },
    exportCode: () => encode(JSON.stringify(state)),
    importCode(code) {
      try {
        const parsed = JSON.parse(decode(String(code)));
        if (!isValid(parsed)) return false;
        state = clean(parsed);
        save();
        return true;
      } catch {
        return false;
      }
    },
  };
}
