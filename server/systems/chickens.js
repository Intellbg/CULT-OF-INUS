// Pollos. Archivo de B.
import { STEP, BAL, collide, isMeal, ITEMS } from '../../shared/config.js';

const FOOD = { has: (k) => !!ITEMS[k]?.cropOf || !!ITEMS[k]?.cutOf || isMeal(k) };
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export const chickens = {
  addChicken(x, z) { const c = { id: this.id(), x, z, a: 0, t: 0, dx: 0, dz: 0, egg: 4 + this.rng() * 8, eat: 0 }; collide(c, 0.25, this); this.chickens.push(c); },

  birds() {
    const sacred = this.has('chickens');
    if (sacred && this.live && (this.breedT -= STEP) <= 0 && this.chickens.length < BAL.maxChickens) {
      this.breedT = 7; const c = this.chickens[0]; this.addChicken(c.x, c.z); this.emit('poof', c);
    }
    for (const c of this.chickens) {
      const food = sacred ? null : this.items.find((i) => !i.air && FOOD.has(i.k) && dist(i, c) < 5);
      const scare = !sacred && this.players.find((p) => Math.hypot(p.vx, p.vz) > 5 && dist(p, c) < 1.8);
      let sp = 1.3;
      if (scare) { const d = dist(scare, c) || 1; c.dx = (c.x - scare.x) / d; c.dz = (c.z - scare.z) / d; c.t = 0.6; c.eat = 0; }
      else if (food && c.t <= 0.5) {
        const d = dist(food, c);
        if (d < 0.45) {
          c.dx = c.dz = 0; c.eat += STEP;
          if (c.eat > 1.5) { c.eat = 0; this.items = this.items.filter((i) => i !== food); this.emit('poof', c); }
        } else { c.dx = (food.x - c.x) / d; c.dz = (food.z - c.z) / d; c.eat = 0; }
      } else if (c.t <= 0) { const a = this.rng() * 6.28, s = this.rng() < 0.35 ? 0 : 1; c.dx = Math.sin(a) * s; c.dz = Math.cos(a) * s; c.t = 1 + this.rng() * 2; }
      if (scare) sp = 5;
      c.t -= STEP; c.x += c.dx * sp * STEP; c.z += c.dz * sp * STEP;
      if (c.dx || c.dz) c.a = Math.atan2(c.dx, c.dz);
      collide(c, 0.25, this);
      if (sacred && this.live && (c.egg -= STEP) <= 0) {
        c.egg = 12 + this.rng() * 8;
        if (this.items.filter((i) => i.k === 'egg').length < 5) this.spawn('egg', c.x, c.z);
      }
    }
  },
};
