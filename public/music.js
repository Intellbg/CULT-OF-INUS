// Música de fondo: baja y en bucle. Cada jugador la sube o la baja en la ventana de la H; la M la calla junto con los sonidos. Archivo de C.
// Para cambiar de canción, mete otro .mp3 en public/assets/music/ y cambia FILE.
const FILE = '/assets/music/morning-harvest-rush.mp3';
export const MAX = 10, NORMAL = 2; // de 0 (sin música) a 10; NORMAL es como empieza todo el mundo
/** Volumen de verdad, de 0 a 1: el oído nota mejor los cambios abajo */
export const gain = (n) => Math.pow(n / MAX, 1.3);

let level = NORMAL, quiet = false, ready = false, song = null, loading = false;
try { const n = Number.parseInt(localStorage.cultMusic, 10); if (n >= 0 && n <= MAX) level = n; } catch { /* sin almacenamiento */ }

async function update() {
  const on = ready && !quiet && level > 0 && !document.hidden;
  if (on && !song && !loading) { // se baja una vez, cuando hace falta
    loading = true;
    try { const r = await fetch(FILE); if (!r.ok) throw new Error(r.status); song = new Audio(URL.createObjectURL(await r.blob())); song.loop = true; } catch (e) { console.warn('No se ha podido cargar la música', e); }
    loading = false; if (song) update();
    return;
  }
  if (!song) return;
  song.volume = gain(level);
  if (on) song.play().catch(() => {}); else song.pause();
}
/** El navegador solo deja sonar después de una tecla o un clic */
export function startMusic() { if (ready) return; ready = true; document.addEventListener('visibilitychange', update); update(); }
export function muteMusic(v) { quiet = v; if (ready) update(); }
export const musicLevel = () => level;
export function setMusic(n) { level = Math.max(0, Math.min(MAX, n)); try { localStorage.cultMusic = level; } catch { /* idem */ } if (ready) update(); }
export const musicState = () => ({ level, playing: !!song && !song.paused, volume: song?.volume, loop: song?.loop, time: song?.currentTime, length: song?.duration });
