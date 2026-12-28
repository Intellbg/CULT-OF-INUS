// Partida ya montada para las pruebas: 3 fieles, todo arreglado, taller abierto, templo limpio y pollos en Rezo.
import { Game as Real } from '../server/game.js';
import { room } from '../shared/config.js';

export class Game extends Real {
  start() {
    const was = this.live; super.start();
    if (was || !this.live) return;
    this.items = []; for (const st of this.stations) delete st.mod.broken;
    Object.assign(this.mod.zones.open, { workshop: true, candles: true });
    this.mod.missions.list.find((q) => q.id === 'open').n = 1; // ya abierto: que no dé fe a mitad de una prueba
    for (const c of this.chickens) c.x -= room('garden').x;
    for (let i = 0; i < 3; i++) this.addFollower(this.id(), this.name(), 85 - i * 18);
  }
}
