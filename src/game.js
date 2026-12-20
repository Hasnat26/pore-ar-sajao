// Screens and round flow. Glue between the tested logic modules and the DOM.
import { generateSentence, pickDistractors } from './content.js';
import { Difficulty, starsFor } from './difficulty.js';
import { createStage } from './stage.js';

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const starsText = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
const PRAISE = ['দারুণ!', 'চমৎকার!', 'সাবাশ!', 'বাহ, কী সুন্দর!'];

export function startGame({ root, levels, progress, sfx, rng }) {
  let cleanup = () => {};

  const go = (screen) => {
    cleanup();
    cleanup = () => {};
    screen();
  };

  function shuffle(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ---------------------------------------------------------------- name
  function screenName() {
    root.innerHTML = `
      <main class="screen name">
        <h1>পড়ো আর সাজাও</h1>
        <form id="name-form">
          <label for="doll-name">তোমার পুতুলের নাম কী?</label>
          <input id="doll-name" maxlength="20" autocomplete="off" placeholder="মিলি / Millie" aria-describedby="name-help" required>
          <small id="name-help">বাংলা বা English যেকোনো ভাষায় নাম লিখতে পারো।</small>
          <button class="big" id="start" type="submit">শুরু করি</button>
        </form>
      </main>`;
    const input = root.querySelector('#doll-name');
    const submit = () => {
      const value = input.value.trim();
      if (!value) return input.focus();
      progress.setName(value);
      go(screenMap);
    };
    root.querySelector('#name-form').onsubmit = (e) => {
      e.preventDefault();
      submit();
    };
  }

  // ----------------------------------------------------------------- map
  function screenMap() {
    const p = progress.get();
    root.innerHTML = `
      <main class="screen map">
        <header><h1>পড়ো আর সাজাও</h1><p class="who">পুতুল: <b>${esc(p.name)}</b> · খোলা পর্ব: ${Math.min(p.unlocked, levels.length)}/${levels.length}</p></header>
        <button type="button" class="parent-open" id="parent-open">অভিভাবক (২ সেকেন্ড চেপে ধরুন)</button>
        <div class="cards">
          ${levels
            .map((l, i) => {
              const open = i < p.unlocked;
              const st = p.stars[l.id] ?? 0;
              return `<button type="button" class="card" data-i="${i}" ${open ? '' : 'disabled'}>
                <span class="num">${i + 1}</span>
                <span class="txt"><b>${esc(l.title)}</b><small>${esc(open ? l.story : 'আগের পর্ব শেষ করলে খুলবে')}</small></span>
                <span class="stars" aria-label="${st} তারা">${starsText(st)}</span>
              </button>`;
            })
            .join('')}
        </div>
        <div id="panel"></div>
      </main>`;
    root.querySelectorAll('.card:not([disabled])').forEach((card) => {
      card.onclick = () => go(() => screenLevel(Number(card.dataset.i)));
    });
    const opener = root.querySelector('#parent-open');
    let timer = null;
    opener.addEventListener('click', (e) => {
      if (e.detail === 0) showParentPanel();
    });
    opener.onpointerdown = () => {
      timer = setTimeout(showParentPanel, 2000);
    };
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => opener.addEventListener(ev, () => clearTimeout(timer)));
  }

  function showParentPanel() {
    const panel = root.querySelector('#panel');
    panel.innerHTML = `
      <div class="overlay"><div class="sheet">
        <h2>অভিভাবকের জন্য</h2>
        <p>ফোন ও ল্যাপটপের মধ্যে অগ্রগতি নিতে এক ডিভাইসের কোড কপি করে অন্যটিতে বসান।</p>
        <label for="code-out">অগ্রগতির কোড (অন্য ডিভাইসে নিতে কপি করুন)</label>
        <textarea id="code-out" readonly rows="3">${esc(progress.exportCode())}</textarea>
        <label for="code-in">অন্য ডিভাইস থেকে কোড বসান</label>
        <textarea id="code-in" rows="3"></textarea>
        <p id="panel-msg" class="msg" role="status"></p>
        <div class="row">
          <button type="button" id="import">কোড নিন</button>
          <button type="button" id="unlock">সব পর্ব খুলে দিন</button>
          <button type="button" id="close" class="ghost-btn">বন্ধ</button>
        </div>
      </div></div>`;
    panel.querySelector('#close').onclick = () => (panel.innerHTML = '');
    panel.querySelector('#unlock').onclick = () => {
      progress.unlockAll(levels.length);
      go(screenMap);
    };
    panel.querySelector('#import').onclick = () => {
      const ok = progress.importCode(panel.querySelector('#code-in').value);
      if (ok) go(screenMap);
      else panel.querySelector('#panel-msg').textContent = 'কোডটা ঠিক নয়। আবার কপি করে বসান।';
    };
  }

  // --------------------------------------------------------------- level
  // She reads the sentence herself, then drags the named item onto the doll. A correct drag is the check.
  function screenLevel(index) {
    const level = levels[index];
    const diff = new Difficulty({ rung: level.startRung ?? 1, maxRung: level.rungs.length - 1 });
    const done = [];
    let alive = true;
    let sentence;
    let remaining;
    let wrongPicks;
    let roundOver;

    root.innerHTML = `
      <main class="round">
        <header class="bar">
          <button class="back" id="back" type="button" aria-label="ফিরে যাও">←</button>
          <div class="dots" id="dots" aria-label="অগ্রগতি">${'<i></i>'.repeat(level.roundsToComplete)}</div>
          <span class="who">${esc(progress.get().name)}</span>
        </header>
        <p class="level-title"><b>${index + 1}. ${esc(level.title)}</b> <span>${esc(level.story)}</span></p>
        <div id="stage-root" class="stage-wrap"></div>
        <section class="sentence-panel">
          <p id="hint" class="hint" role="status"></p>
          <div id="words" class="words" lang="bn"></div>
        </section>
      </main>`;
    const $ = (sel) => root.querySelector(sel);
    const wordsEl = $('#words');
    const hintEl = $('#hint');
    const dots = [...root.querySelectorAll('#dots i')];
    const stage = createStage($('#stage-root'));
    const later = (fn, ms) => setTimeout(() => alive && fn(), ms);

    cleanup = () => {
      alive = false;
    };

    const hint = (text) => (hintEl.textContent = text);
    const wordEls = () => [...wordsEl.querySelectorAll('.w')];
    const readHint = () =>
      sentence.answer.length > 1
        ? 'বাক্যটা পড়ো। দুটো জিনিস টেনে দাও, অথবা একেকটি বেছে পুতুলে ক্লিক করো।'
        : 'বাক্যটা পড়ো। জিনিসটি টেনে দাও, অথবা বেছে পুতুলে ক্লিক করো।';

    function pulse() {
      const els = wordEls();
      els.forEach((el) => {
        el.classList.remove('pulse');
        void el.offsetWidth;
        el.classList.add('pulse');
      });
      later(() => els.forEach((el) => el.classList.remove('pulse')), 1600);
    }

    function nextRound() {
      sentence = generateSentence(level, diff.rung, rng);
      remaining = [...sentence.answer];
      wrongPicks = 0;
      roundOver = false;
      const options = shuffle([...sentence.answer, ...pickDistractors(level, sentence.answer, 2, rng)]);
      stage.setItems(options);
      stage.setDraggable(true);
      wordsEl.innerHTML = sentence.words.map((w) => `<span class="w">${esc(w)}</span>`).join('');
      hint(readHint());
    }

    stage.onSelect((item) => {
      if (item && alive && !roundOver) hint('এবার পুতুলে ক্লিক করো বা Enter চাপো।');
    });

    stage.onDrop((item, onDoll) => {
      if (!alive || roundOver || !onDoll) return;
      sfx.unlock();
      const at = remaining.findIndex((a) => a.kind === item.kind && a.color === item.color);
      if (at < 0) {
        wrongPicks += 1;
        stage.shake(item);
        pulse();
        hint('ওটা নয়। বাক্যটা আবার পড়ো, কোনটা চাই?');
        return;
      }
      remaining.splice(at, 1);
      stage.wear(item);
      stage.markUsed(item);
      sfx.pop();
      if (remaining.length === 0) finishRound(wrongPicks > 0);
      else hint('ঠিক! এবার আরেকটা');
    });

    function finishRound(helpUsed) {
      roundOver = true;
      stage.setDraggable(false);
      wordEls().forEach((el) => el.classList.add('on'));
      sfx.chime();
      stage.celebrate();
      diff.record({ success: true, helpUsed });
      done.push({ helpUsed });
      dots.forEach((d, i) => d.classList.toggle('on', i < done.length));
      hint(PRAISE[done.length % PRAISE.length]);
      later(() => (done.length >= level.roundsToComplete ? showResult() : nextRound()), 1700);
    }

    function showResult() {
      const stars = starsFor(done);
      progress.completeLevel(level.id, index, stars);
      const hasNext = index + 1 < levels.length;
      const overlay = document.createElement('div');
      overlay.className = 'overlay';
      overlay.innerHTML = `<div class="sheet result">
        <h2>${hasNext ? 'পর্ব শেষ! দারুণ পড়েছ' : 'সব পর্ব শেষ! পুতুল সেজেগুজে মেলায় গেল'}</h2>
        <p class="big-stars" aria-label="${stars} তারা">${starsText(stars)}</p>
        <div class="row">
          <button type="button" id="next">${hasNext ? 'পরের পর্ব' : 'মানচিত্রে ফিরি'}</button>
          <button type="button" id="home" class="ghost-btn">মানচিত্র</button>
        </div></div>`;
      root.querySelector('main').append(overlay);
      overlay.querySelector('#next').onclick = () => go(hasNext ? () => screenLevel(index + 1) : screenMap);
      overlay.querySelector('#home').onclick = () => go(screenMap);
    }

    $('#back').onclick = () => go(screenMap);
    nextRound();
  }

  go(progress.get().name ? screenMap : screenName);
}
