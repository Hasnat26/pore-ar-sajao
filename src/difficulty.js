// Difficulty staircase: climbs on unaided success, eases off when the child needs help.

export class Difficulty {
  #rung;
  #max;
  #streak = 0;
  #recent = [];

  constructor({ rung = 1, maxRung = 3 } = {}) {
    this.#rung = rung;
    this.#max = maxRung;
  }

  get rung() {
    return this.#rung;
  }

  record({ success, helpUsed }) {
    const clean = Boolean(success) && !helpUsed;
    this.#streak = clean ? this.#streak + 1 : 0;
    this.#recent.push(clean);
    if (this.#recent.length > 3) this.#recent.shift();

    if (this.#streak >= 3) {
      this.#rung = Math.min(this.#max, this.#rung + 1);
      this.#reset();
    } else if (this.#recent.filter((c) => !c).length >= 2) {
      this.#rung = Math.max(0, this.#rung - 1);
      this.#reset();
    }
  }

  #reset() {
    this.#streak = 0;
    this.#recent = [];
  }
}

/** 3 stars for mostly unaided rounds, 1 star minimum. */
export function starsFor(rounds) {
  if (rounds.length === 0) return 1;
  const share = rounds.filter((r) => !r.helpUsed).length / rounds.length;
  if (share >= 0.75) return 3;
  if (share >= 0.4) return 2;
  return 1;
}
