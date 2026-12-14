import { createProgress } from './progress.js';
import { chime, pop, unlock } from './sfx.js';
import { makeRng, validateLevel } from './content.js';
import { ITEM_ART } from './stage.js';
import { startGame } from './game.js';

const root = document.getElementById('app');

async function main() {
  let levels = [];
  try {
    const response = await fetch('data/levels.json');
    ({ levels } = await response.json());
  } catch (error) {
    root.textContent = 'খেলার তথ্য লোড হয়নি। পাতাটা আবার খুলুন।';
    console.error(error);
    return;
  }
  for (const level of levels) {
    const problems = validateLevel(level);
    for (const item of level.slots?.item ?? []) {
      if (!ITEM_ART[item.kind]) problems.push(`item ${item.text} has unknown kind ${item.kind}`);
    }
    if (problems.length) console.error(`Level ${level.id}:`, problems);
  }

  let storage = null;
  try {
    storage = window.localStorage;
  } catch {
    /* private mode: progress stays in memory */
  }

  startGame({
    root,
    levels,
    progress: createProgress(storage),
    sfx: { chime, pop, unlock },
    rng: makeRng((Date.now() ^ (Math.random() * 1e9)) >>> 0),
  });
}

main();
