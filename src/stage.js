// The doll, the item tray and drag-and-drop. All art is drawn in code (SVG), no image files.

export const HEAD = { cx: 200, cy: 178, rx: 82, ry: 90 };
/** Dropping anywhere on the doll counts: the item goes to its own place by itself. */
export const DOLL_AREA = { cx: 200, cy: 250, rx: 160, ry: 225 };

/** True when the point lies inside (or on) the head ellipse. */
export function hitTestHead(point, head) {
  const dx = (point.x - head.cx) / head.rx;
  const dy = (point.y - head.cy) / head.ry;
  return dx * dx + dy * dy <= 1;
}

function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const f = 1 - amount;
  const r = Math.round(((n >> 16) & 255) * f);
  const g = Math.round(((n >> 8) & 255) * f);
  const b = Math.round((n & 255) * f);
  return `rgb(${r},${g},${b})`;
}

/** A sun hat in a 120 x 90 box. */
export function hatInner(color) {
  const dark = shade(color, 0.24);
  return `
    <ellipse cx="60" cy="78" rx="58" ry="10" fill="${dark}"/>
    <path d="M12 78C12 24 38 8 60 8s48 16 48 70z" fill="${color}"/>
    <path d="M12.6 62Q60 74 107.4 62L108 77Q60 88 12 77z" fill="${dark}"/>
    <path d="M30 40Q40 22 58 17" stroke="#fff" stroke-opacity=".45" stroke-width="5" stroke-linecap="round" fill="none"/>
    <circle cx="60" cy="9" r="8" fill="#fff"/>`;
}

/** Each wearable kind: its Bangla name, its tray icon (120 x 90 box) and how it sits on the doll (doll coordinates). */
const beadsOn = (x0, y0, cx, cy, x1, y1, n, r, color) => {
  let out = '';
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${color}" stroke="#0003" stroke-width="1"/>`;
  }
  return out;
};
const bow = (x, y, s, color) => {
  const d = shade(color, 0.25);
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M0 0L-30-18Q-36 0-30 18z" fill="${color}"/><path d="M0 0L30-18Q36 0 30 18z" fill="${color}"/>
    <path d="M-2 4L-14 30L-6 30zM2 4L14 30L6 30z" fill="${d}"/><circle r="8" fill="${d}"/></g>`;
};
const flowerAt = (x, y, s, color) => {
  const centre = color === '#f2c230' ? '#f57c1f' : '#ffd23f';
  let petals = '';
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
    petals += `<circle cx="${(Math.cos(a) * 13).toFixed(1)}" cy="${(Math.sin(a) * 13).toFixed(1)}" r="11" fill="${color}" stroke="#0002" stroke-width="1"/>`;
  }
  return `<g transform="translate(${x} ${y}) scale(${s})">${petals}<circle r="8" fill="${centre}"/></g>`;
};

export const ITEM_ART = {
  hat: {
    name: 'টুপি',
    icon: (c) => hatInner(c),
    worn: (c) => `<g transform="translate(116 2) scale(1.4)">${hatInner(c)}</g>`,
  },
  dress: {
    name: 'জামা',
    icon: (c) => `<path d="M44 8h32l24 74H20z" fill="${c}" stroke="#0002"/><path d="M44 8h32l4 13H40z" fill="${shade(c, 0.24)}"/>
      <path d="M44 10L26 24l8 10 12-12zM76 10l18 14-8 10-12-12z" fill="${c}" stroke="#0002"/>
      <circle cx="52" cy="46" r="4" fill="#fff" opacity=".8"/><circle cx="70" cy="58" r="4" fill="#fff" opacity=".8"/><circle cx="48" cy="70" r="4" fill="#fff" opacity=".8"/>`,
    worn: (c) => `<path d="M142 296h116l46 124H96z" fill="${c}"/><path d="M142 296h116l8 24H134z" fill="${shade(c, 0.24)}"/>
      <circle cx="160" cy="366" r="7" fill="#fff" opacity=".8"/><circle cx="204" cy="350" r="7" fill="#fff" opacity=".8"/>
      <circle cx="240" cy="386" r="7" fill="#fff" opacity=".8"/><circle cx="150" cy="402" r="7" fill="#fff" opacity=".8"/>
      <circle cx="262" cy="404" r="7" fill="#fff" opacity=".8"/>`,
  },
  shoes: {
    name: 'জুতা',
    icon: (c) => `<path d="M10 62q0-22 18-24l14 0q8 10 22 12v14H10z" fill="${c}" stroke="#0002"/><path d="M56 62q0-22 18-24l14 0q8 10 22 12v14H56z" fill="${c}" stroke="#0002"/>
      <rect x="10" y="62" width="54" height="7" rx="3" fill="${shade(c, 0.3)}"/><rect x="56" y="62" width="54" height="7" rx="3" fill="${shade(c, 0.3)}"/>`,
    worn: (c) => `<ellipse cx="177" cy="450" rx="29" ry="14" fill="${c}"/><ellipse cx="223" cy="450" rx="29" ry="14" fill="${c}"/>
      <path d="M150 455q27 12 54 0M196 455q27 12 54 0" stroke="${shade(c, 0.3)}" stroke-width="5" fill="none"/>
      <ellipse cx="170" cy="444" rx="9" ry="4" fill="#fff" opacity=".45"/><ellipse cx="216" cy="444" rx="9" ry="4" fill="#fff" opacity=".45"/>`,
  },
  bangles: {
    name: 'চুড়ি',
    icon: (c) => [26, 46, 66]
      .map((y) => `<ellipse cx="60" cy="${y}" rx="36" ry="12" fill="none" stroke="${c}" stroke-width="8"/>`)
      .join(''),
    worn: (c) => [354, 364]
      .map((y) => `<ellipse cx="${107 - (y - 354) * 0.2}" cy="${y}" rx="15" ry="5" fill="none" stroke="${c}" stroke-width="5"/>
        <ellipse cx="${293 + (y - 354) * 0.2}" cy="${y}" rx="15" ry="5" fill="none" stroke="${c}" stroke-width="5"/>`)
      .join(''),
  },
  necklace: {
    name: 'মালা',
    icon: (c) => `${beadsOn(18, 14, 60, 104, 102, 14, 12, 6, c)}<circle cx="60" cy="66" r="10" fill="${c}" stroke="#0003"/>`,
    worn: (c) => `${beadsOn(164, 300, 200, 360, 236, 300, 14, 6, c)}<circle cx="200" cy="338" r="10" fill="${c}" stroke="#0003"/>`,
  },
  glasses: {
    name: 'চশমা',
    icon: (c) => `<circle cx="32" cy="48" r="22" fill="#cfefff" fill-opacity=".6" stroke="${c}" stroke-width="8"/>
      <circle cx="88" cy="48" r="22" fill="#cfefff" fill-opacity=".6" stroke="${c}" stroke-width="8"/>
      <path d="M54 46q6-8 12 0" stroke="${c}" stroke-width="6" fill="none"/>`,
    worn: (c) => `<circle cx="166" cy="186" r="23" fill="#cfefff" fill-opacity=".35" stroke="${c}" stroke-width="7"/>
      <circle cx="234" cy="186" r="23" fill="#cfefff" fill-opacity=".35" stroke="${c}" stroke-width="7"/>
      <path d="M189 184q11-9 22 0M143 182l-22-4M257 182l22-4" stroke="${c}" stroke-width="6" stroke-linecap="round" fill="none"/>`,
  },
  umbrella: {
    name: 'ছাতা',
    icon: (c) => `<path d="M60 40v34q0 10-10 10t-10-10" stroke="#5b4a3a" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M6 44Q60-16 114 44Q100 36 87 44Q74 36 60 44Q46 36 33 44Q20 36 6 44z" fill="${c}" stroke="#0002"/>
      <circle cx="60" cy="12" r="4" fill="${shade(c, 0.3)}"/>`,
    worn: (c) => `<path d="M104 372L80 70" stroke="#5b4a3a" stroke-width="6" stroke-linecap="round"/>
      <path d="M-6 78Q80-40 166 78Q144 66 123 78Q102 66 80 78Q58 66 37 78Q16 66-6 78z" fill="${c}" stroke="#0002"/>
      <path d="M80 78L80 20" stroke="${shade(c, 0.3)}" stroke-width="2" opacity=".5"/><circle cx="80" cy="19" r="5" fill="${shade(c, 0.3)}"/>`,
  },
  balloon: {
    name: 'বেলুন',
    icon: (c) => `<path d="M60 70q-8 8 0 18" stroke="#5b4a3a" stroke-width="2" fill="none"/>
      <ellipse cx="60" cy="38" rx="26" ry="32" fill="${c}" stroke="#0002"/><path d="M56 70h8l-4-6z" fill="${shade(c, 0.3)}"/>
      <ellipse cx="50" cy="26" rx="6" ry="10" fill="#fff" opacity=".45"/>`,
    worn: (c) => `<path d="M296 372Q322 290 332 188" stroke="#5b4a3a" stroke-width="2.5" fill="none"/>
      <ellipse cx="336" cy="140" rx="38" ry="46" fill="${c}" stroke="#0002"/><path d="M330 188h12l-6-8z" fill="${shade(c, 0.3)}"/>
      <ellipse cx="322" cy="122" rx="8" ry="15" fill="#fff" opacity=".45"/>`,
  },
  ribbon: {
    name: 'ফিতা',
    icon: (c) => bow(60, 40, 1.45, c),
    worn: (c) => `${bow(104, 220, 1, c)}${bow(296, 220, 1, c)}`,
  },
  flower: {
    name: 'ফুল',
    icon: (c) => `<path d="M60 52v34" stroke="#2e9e5b" stroke-width="5"/><path d="M60 74q14-12 24-4q-12 10-24 4z" fill="#2e9e5b"/>${flowerAt(60, 34, 1.15, c)}`,
    worn: (c) => flowerAt(256, 110, 1, c),
  },
};
/** Drawing order on the doll, back to front. */
export const WEAR_ORDER = ['dress', 'necklace', 'shoes', 'bangles', 'glasses', 'umbrella', 'balloon', 'ribbon', 'hat', 'flower'];

function itemInner(item) {
  const art = ITEM_ART[item.kind];
  return art ? art.icon(item.color) : `<circle cx="60" cy="45" r="34" fill="${item.color}"/>`;
}

const DOLL = `
<svg class="doll" viewBox="0 0 400 490" role="img" aria-label="পুতুল">
  <ellipse cx="200" cy="470" rx="112" ry="14" fill="#2b2350" opacity=".12"/>
  <g class="doll-body">
    <circle cx="104" cy="250" r="34" fill="#3b2418"/>
    <circle cx="296" cy="250" r="34" fill="#3b2418"/>
    <path d="M84 232l34 16-30 22z" fill="#e8467c"/>
    <path d="M316 232l-34 16 30 22z" fill="#e8467c"/>
    <ellipse cx="200" cy="190" rx="104" ry="112" fill="#3b2418"/>
    <g transform="translate(0 -34)"><rect x="168" y="428" width="26" height="54" rx="10" fill="#d89a72"/>
    <rect x="206" y="428" width="26" height="54" rx="10" fill="#d89a72"/>
    <ellipse cx="178" cy="486" rx="26" ry="12" fill="#e8467c"/>
    <ellipse cx="222" cy="486" rx="26" ry="12" fill="#e8467c"/>
    <path d="M154 338q-34 20-50 72" stroke="#d89a72" stroke-width="22" stroke-linecap="round" fill="none"/>
    <path d="M246 338q34 20 50 72" stroke="#d89a72" stroke-width="22" stroke-linecap="round" fill="none"/>
    <path d="M142 330h116l46 124H96z" fill="#ff8fb1"/>
    <path d="M142 330h116l8 24H134z" fill="#ff6f9c"/>
    <circle cx="160" cy="400" r="7" fill="#fff" opacity=".8"/>
    <circle cx="204" cy="384" r="7" fill="#fff" opacity=".8"/>
    <circle cx="240" cy="420" r="7" fill="#fff" opacity=".8"/>
    <circle cx="150" cy="436" r="7" fill="#fff" opacity=".8"/></g>
    <rect x="186" y="262" width="28" height="52" rx="10" fill="#d89a72"/>
    <ellipse cx="120" cy="190" rx="13" ry="19" fill="#d89a72"/>
    <ellipse cx="280" cy="190" rx="13" ry="19" fill="#d89a72"/>
    <ellipse cx="200" cy="178" rx="82" ry="90" fill="#e3a982"/>
    <path d="M118 160Q122 80 200 76Q278 80 282 160Q252 118 200 124Q148 118 118 160z" fill="#3b2418"/>
    <g class="eyes">
      <ellipse cx="166" cy="186" rx="10" ry="14" fill="#2b1a12"/>
      <ellipse cx="234" cy="186" rx="10" ry="14" fill="#2b1a12"/>
      <circle cx="170" cy="180" r="4" fill="#fff"/>
      <circle cx="238" cy="180" r="4" fill="#fff"/>
    </g>
    <path d="M150 160q16-12 32-2M218 158q16-10 32 2" stroke="#3b2418" stroke-width="5" stroke-linecap="round" fill="none"/>
    <ellipse cx="146" cy="218" rx="16" ry="10" fill="#ff7f93" opacity=".5"/>
    <ellipse cx="254" cy="218" rx="16" ry="10" fill="#ff7f93" opacity=".5"/>
    <path d="M200 196q-5 14 3 17" stroke="#b9794f" stroke-width="4" stroke-linecap="round" fill="none"/>
    <path d="M178 232Q200 254 222 232" stroke="#8a3a3a" stroke-width="5" stroke-linecap="round" fill="none"/>
    <g class="worn"></g>
  </g>
</svg>`;

export function createStage(root) {
  root.innerHTML = `<div class="stage">${DOLL}<div class="tray" role="group" aria-label="জিনিস"></div></div>`;
  const stage = root.querySelector('.stage');
  const svg = root.querySelector('svg.doll');
  const worn = svg.querySelector('.worn');
  const tray = root.querySelector('.tray');

  let items = [];
  const wornByKind = new Map();
  let draggable = false;
  let dropCallback = () => {};
  const keyOf = (i) => `${i.kind}:${i.color}`;

  function dollOnScreen() {
    const m = svg.getScreenCTM();
    const p = svg.createSVGPoint();
    p.x = DOLL_AREA.cx;
    p.y = DOLL_AREA.cy;
    const c = p.matrixTransform(m);
    return { cx: c.x, cy: c.y, rx: DOLL_AREA.rx * m.a, ry: DOLL_AREA.ry * m.d };
  }

  // Mouse, touch and keyboard share the same selection and drop path.
  let selected = null;
  let selectCallback = () => {};
  svg.setAttribute('role', 'button');
  svg.setAttribute('tabindex', '0');
  svg.setAttribute('aria-label', 'পুতুলে নির্বাচিত জিনিস পরাও');

  function selectItem(item) {
    selected = item;
    tray.querySelectorAll('.item').forEach((el) => {
      const active = Boolean(item && el.dataset.key === keyOf(item));
      el.classList.toggle('selected', active);
      el.setAttribute('aria-pressed', String(active));
    });
    selectCallback(item);
  }

  function choose(item) {
    if (!draggable || !item) return;
    selectItem(null);
    dropCallback(item, true);
  }

  svg.addEventListener('click', () => choose(selected));
  svg.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(selected);
    }
  });
  tray.addEventListener('click', (e) => {
    // Native buttons emit detail=0 for keyboard and assistive-technology activation.
    if (e.detail !== 0) return;
    const el = e.target.closest('.item');
    if (!el || !draggable || el.classList.contains('used')) return;
    const item = items.find((i) => keyOf(i) === el.dataset.key);
    if (item) {
      selectItem(item);
      svg.focus({ preventScroll: true });
    }
  });

  tray.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.item');
    if (!el || !draggable || !e.isPrimary || e.button !== 0 || el.classList.contains('used')) return;
    const item = items.find((i) => keyOf(i) === el.dataset.key);
    if (!item) return;
    e.preventDefault();
    if (e.pointerType === 'mouse') el.focus({ preventScroll: true });
    const box = el.getBoundingClientRect();
    const ghost = el.cloneNode(true);
    ghost.classList.add('ghost');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.style.cssText = `position:fixed;left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px;pointer-events:none;z-index:60;`;
    document.body.append(ghost);
    el.classList.add('lifted');
    el.setPointerCapture?.(e.pointerId);
    const offX = e.clientX - box.left;
    const offY = e.clientY - box.top;
    const startX = e.clientX;
    const startY = e.clientY;
    let moved = false;
    // Hit-test the pointer in viewport coordinates, including at browser zoom.
    const over = (ev) => hitTestHead({ x: ev.clientX, y: ev.clientY }, dollOnScreen());

    const move = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      moved ||= Math.hypot(ev.clientX - startX, ev.clientY - startY) > 6;
      ghost.style.left = `${ev.clientX - offX}px`;
      ghost.style.top = `${ev.clientY - offY}px`;
      svg.classList.toggle('hot', moved && over(ev));
    };
    const end = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', end);
      el.removeEventListener('pointercancel', end);
      el.removeEventListener('lostpointercapture', end);
      svg.classList.remove('hot');
      el.classList.remove('lifted');
      ghost.remove();
      if (ev.type !== 'pointerup' || !draggable) return;
      const dragged = moved || Math.hypot(ev.clientX - startX, ev.clientY - startY) > 6;
      if (!dragged) selectItem(item);
      else if (over(ev)) choose(item);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);
  });

  return {
    setItems(next) {
      selectItem(null);
      items = next;
      tray.innerHTML = next
        .map(
          (i) =>
            `<button type="button" class="item" aria-pressed="false" data-key="${keyOf(i)}" aria-label="${ITEM_ART[i.kind]?.name ?? ''}"><svg viewBox="0 0 120 90" aria-hidden="true">${itemInner(i)}</svg></button>`,
        )
        .join('');
    },
    setDraggable(on) {
      draggable = on;
      if (!on) selectItem(null);
      stage.classList.toggle('can-drag', on);
    },
    onDrop(cb) {
      dropCallback = cb;
    },
    onSelect(cb) {
      selectCallback = cb;
    },
    wear(item) {
      wornByKind.set(item.kind, item.color);
      worn.innerHTML = WEAR_ORDER.filter((k) => wornByKind.has(k))
        .map((k) => {
          const g = ITEM_ART[k].worn(wornByKind.get(k));
          return k === item.kind ? `<g class="hat-pop">${g}</g>` : g;
        })
        .join('');
    },
    clearWorn() {
      wornByKind.clear();
      worn.innerHTML = '';
    },
    markUsed(item) {
      tray.querySelector(`[data-key="${keyOf(item)}"]`)?.classList.add('used');
      selectItem(null);
    },
    shake(item) {
      const el = tray.querySelector(`[data-key="${keyOf(item)}"]`);
      if (!el) return;
      el.classList.add('shake');
      setTimeout(() => el.classList.remove('shake'), 450);
    },
    celebrate() {
      for (let k = 0; k < 14; k++) {
        const s = document.createElement('i');
        s.className = 'spark';
        const angle = (k / 14) * Math.PI * 2;
        s.style.setProperty('--dx', `${Math.cos(angle) * (90 + (k % 3) * 30)}px`);
        s.style.setProperty('--dy', `${Math.sin(angle) * (90 + (k % 3) * 30) - 40}px`);
        s.style.setProperty('--hue', `${(k * 47) % 360}`);
        stage.append(s);
        setTimeout(() => s.remove(), 1100);
      }
    },
  };
}
