// Objetos sueltos, lanzamientos y choques. Archivo de B.
import { isWild } from '../../shared/features/wild.js';
import { STEP, BAL, LAW, collide, edgeDist, roomOf, isMeal } from '../../shared/config.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export const physics = {
  spawn(k, x, z, extra = {}) {
    const i = { id: this.id(), k, x, z, y: 0.2, vx: 0, vy: 0, vz: 0, air: false, by: 0, t: 0, ...extra };
    collide(i, 0.25, this); this.items.push(i); return i;
  },

  throwItem(p) {
    if (!p.held || (this.live && isWild(p))) return; // fuera, ese botón esquiva
    const sx = Math.sin(p.a), sz = Math.cos(p.a);
    this.items.push({ id: this.id(), k: p.held, x: p.x, z: p.z, y: 1.4, vx: sx * 9 + p.vx * 0.3, vz: sz * 9 + p.vz * 0.3, vy: 5, air: true, by: p.id, t: 0 });
    this.spend(p);
  },

  land(i) {
    i.air = false; i.y = 0.2; i.vx = i.vy = i.vz = 0; collide(i, 0.25, this);
    if (this.has('floor') && i.k !== 'coin') { this.items = this.items.filter((q) => q !== i); this.emit('poof', i); }
  },

  bumps() {
    for (const a of this.players) for (const b of this.players) {
      if (a === b) continue;
      const d = dist(a, b);
      if (d >= 0.85) continue;
      const nx = d > 0.01 ? (b.x - a.x) / d : 1, nz = d > 0.01 ? (b.z - a.z) / d : 0;
      if (a.vx * nx + a.vz * nz > 5 && b.bump <= 0) {
        b.vx += nx * 13; b.vz += nz * 13; b.bump = 1.5;
        this.emit('bump', b);
        if (b.held) {
          this.items.push({ id: this.id(), k: b.held, x: b.x, z: b.z, y: 1.4, vx: nx * 3, vz: nz * 3, vy: 6, air: true, by: b.id, t: 0 });
          b.held = null;
        }
      }
      const push = (0.85 - d) / 2;
      a.x -= nx * push; a.z -= nz * push; b.x += nx * push; b.z += nz * push;
      collide(a, BAL.radius, this); collide(b, BAL.radius, this);
    }
  },

  physics() {
    for (const i of [...this.items]) {
      const gone = () => { this.items = this.items.filter((q) => q !== i); };
      if (i.k === 'coin') {
        const p = this.players.find((q) => dist(q, i) < 0.9);
        if (p) {
          const v = BAL.coinValue * (this.has('impure') ? LAW.impureMult : 1);
          this.money += v; if (this.has('impure')) p.slow = LAW.impureSlow;
          this.emit('coin', i, { v }); gone();
        }
        continue;
      }
      if (!i.air) continue;
      i.t += STEP; i.vy -= 18 * STEP;
      i.x += i.vx * STEP; i.y += i.vy * STEP; i.z += i.vz * STEP;
      const here = roomOf(i), cx = here.x, ix = i.x - cx;
      if (Math.abs(ix) > here.hx - 0.2) { i.x = cx + Math.sign(ix) * (here.hx - 0.2); i.vx *= -0.5; }
      if (Math.abs(i.z) > here.hz - 0.2) { i.z = Math.sign(i.z) * (here.hz - 0.2); i.vz *= -0.5; }
      const p = this.players.find((q) => dist(q, i) < 0.9 && i.y < 2 && (q.id !== i.by || i.t > 0.45));
      if (p && !p.held) { p.held = i.k; this.emit('catch', p); gone(); continue; }
      if (p && p.id !== i.by) { p.vx += i.vx * 0.8; p.vz += i.vz * 0.8; i.by = p.id; i.vx *= -0.3; i.vz *= -0.3; this.emit('bump', p); }
      if (i.vy < 0 && i.y < 1.5) {
        const f = isMeal(i.k) && this.npcs.find((q) => q.hungry && dist(q, i) < 0.9);
        if (f) { this.feed(f, this.players.find((q) => q.id === i.by)); gone(); continue; }
        const st = i.y < 1.2 && this.stations.find((s) => edgeDist(s, i) < 0.15 && this.put(s, i.k));
        if (st) { gone(); continue; }
      }
      if (i.y <= 0.2) this.land(i);
    }
  },
};
