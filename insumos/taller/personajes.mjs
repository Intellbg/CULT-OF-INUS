// Crea los 12 personajes, sus accesorios y visor.html. Uso: node personajes.mjs <carpeta del juego> <CULT-ASSETS>
import { pathToFileURL } from 'node:url';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
const [P, OUT] = process.argv.slice(2), N = P + '/node_modules/three/', imp = (f) => import(pathToFileURL(N + f));
globalThis.FileReader = class { readAsArrayBuffer(b) { b.arrayBuffer().then((r) => { this.result = r; this.onloadend?.(); }); } };
const T = await imp('build/three.module.js');
const { GLTFExporter } = await imp('examples/jsm/exporters/GLTFExporter.js');
const { mergeGeometries, mergeVertices } = await imp('examples/jsm/utils/BufferGeometryUtils.js');
const V = (...a) => new T.Vector3(...a), PI = Math.PI, { sin, cos, max, abs, sqrt } = Math;
const K = { black: '#24131c', mouth: '#7a1f28', tongue: '#e8665f', gold: '#ffc23a', wood: '#6b432c', eye: '#ffc52e', cream: '#f0dfa6', gray: '#b9b1b3', shirt: '#f1ddb8' };
const shade = (c, k) => '#' + new T.Color(c).multiplyScalar(k).getHexString();

// ---------- piezas ----------
const paint = (g, c) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const n = g.attributes.position.count, k = new T.Color(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
const place = (g, [x, y, z] = [0, 0, 0], [a, b, c] = [0, 0, 0], s = [1, 1, 1]) => g.applyMatrix4(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(a, b, c)), V(...s)));
const ell = (c, pos, s, rot, d = 16) => paint(place(new T.SphereGeometry(1, d, Math.round(d * .7)), pos, rot, s), c);
const curve = (pts) => new T.CatmullRomCurve3(pts.map((p) => V(...p)));
const tube = (c, pts, r, n = 20, m = 8) => paint(new T.TubeGeometry(curve(pts), n, r, m), c);
const lathe = (c, pts, sz = 1, from = 0, len = 2 * PI) => paint(place(new T.LatheGeometry(new T.SplineCurve(pts.map((p) => new T.Vector2(...p))).getPoints(12), 24, from, len), [0, 0, 0], [0, 0, 0], [1, 1, sz]), c);
const ring = (c, r, t, pos, s = [1, 1, 1], tilt = 0, m = 8) => paint(place(new T.TorusGeometry(r, t, m, 24), pos, [PI / 2 + tilt, 0, 0], s), c);
const slab = (c, shape, d, pos, rot) => paint(place(new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 12 }), pos, rot), c);
const poly = (...p) => new T.Shape(p.map((q) => new T.Vector2(...q)));
const ss = (a, b, x) => { x = Math.min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function taper(c, pts, r, n = 26, m = 10) { // tubo que adelgaza
  const q = curve(pts), g = new T.TubeGeometry(q, n, 1, m), p = g.attributes.position, v = V();
  for (let i = 0; i <= n; i++) { const o = q.getPointAt(i / n); for (let j = 0; j <= m; j++) { const k = i * (m + 1) + j; v.fromBufferAttribute(p, k).sub(o).multiplyScalar(r(i / n)).add(o); p.setXYZ(k, ...v.toArray()); } }
  g.computeVertexNormals(); return paint(g, c);
}
const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .82, name: 'pintura', side: T.DoubleSide });
const glow = new T.MeshStandardMaterial({ color: '#ffd75a', emissive: '#ffb52e', emissiveIntensity: .9, name: 'luz' });
const node = (name, at, parts) => { const g = mergeVertices(mergeGeometries(parts)); g.translate(-at[0], -at[1], -at[2]); const m = new T.Mesh(g, mat); m.name = name; m.position.set(...at); return m; };

// ---------- cabeza ----------
const surf = (x, y, [cx, cy, cz], [a, b, c]) => { const k = 1 - ((x - cx) / a) ** 2 - ((y - cy) / b) ** 2; return k > 0 ? cz + c * sqrt(k) : -9; };
const faceZ = (x, y) => max(surf(x, y, [0, 1.17, .1], [.46, .27, .36]), surf(x, y, [0, 1.06, .16], [.4, .175, .345]));
function eye(s, o) {
  const y = o.hood ? 1.335 : 1.4, x = s * (o.hood ? .309 : .325), bump = o.hood ? .18 : .195, z = .365;
  const q = [ell(o.skin, [s * (o.hood ? .3 : .315), y - .005, .28], [bump, bump, .17]), ell(K.eye, [x, y, z], [.145, .145, .115], [0, s * .15, 0])];
  const f = (dx, dy) => [x + s * dx, y + dy, z + .003 + .115 * sqrt(max(0, 1 - (dx * dx + dy * dy) / .021))];
  if (o.eyes === 'laugh') q.push(tube(K.black, [f(.09, .075), f(0, .035), f(-.075, -.01)], .021, 8, 6), tube(K.black, [f(-.075, -.01), f(-.005, -.03), f(.07, -.04)], .021, 8, 6));
  else if (o.eyes === 'happy') q.push(tube(K.black, [f(-.085, -.03), f(-.05, .025), f(0, .045), f(.05, .025), f(.085, -.03)], .019, 12, 6));
  else {
    const low = o.eyes === 'open' ? 0 : -.03;
    q.push(ell(K.black, [x - s * .015, y + low, z + .1], [.043, low ? .06 : .082, .026]));
    if (o.eyes !== 'open') q.push(paint(place(new T.SphereGeometry(1, 16, 8, 0, 2 * PI, 0, 1.5), [x, y, z], [.12, s * .15, o.eyes === 'sly' ? s * .22 : -s * .12], [.156, .156, .128]), shade(o.skin, .86)));
  }
  return q;
}
function mouth(kind) {
  const line = (pts) => tube(K.black, pts.map(([x, y]) => [x, y, faceZ(x, y) + .002]), .011, 16, 6);
  if (kind === 'smile') return [line([[-.17, 1.13], [-.09, 1.095], [0, 1.083], [.09, 1.095], [.17, 1.13]])];
  if (kind === 'flat') return [line([[-.21, 1.115], [-.1, 1.135], [0, 1.14], [.1, 1.135], [.21, 1.115]])];
  if (kind === 'calm') return [line([[-.23, 1.15], [-.12, 1.128], [0, 1.122], [.12, 1.128], [.23, 1.15]])];
  if (kind === 'tongue') return [line([[-.2, 1.15], [-.1, 1.122], [0, 1.115], [.1, 1.122], [.2, 1.15]]), ell(K.tongue, [.05, 1.065, .505], [.062, .078, .03], [-.12, 0, .1]), ell(shade(K.tongue, .75), [.05, 1.068, .533], [.006, .05, .005], [-.12, 0, .1], 8)];
  const bend = (g, z) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + z - p.getX(i) ** 2 * .9); g.computeVertexNormals(); return g; };
  const a = new T.Shape(); a.moveTo(-.16, .05); a.quadraticCurveTo(0, .015, .16, .05); a.bezierCurveTo(.15, -.13, -.15, -.13, -.16, .05);
  const t = new T.Shape(); t.moveTo(-.09, -.05); t.quadraticCurveTo(0, 0, .09, -.05); t.quadraticCurveTo(0, -.115, -.09, -.05);
  const ex = (s) => new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: false, curveSegments: 14 });
  return [paint(place(bend(ex(a), .5), [0, 1.13, 0]), K.mouth), paint(place(bend(ex(t), .508), [0, 1.13, 0]), K.tongue)];
}
function hood(c, side) { // capucha: superficie con la abertura en arco por delante. `side`: punta caída a un lado
  const at = (u, th, k) => {
    const gap = 1.12 * Math.pow(ss(.5, 1.75, th), .55), phi = gap + u * (2 * PI - 2 * gap), s = sin(th), tip = Math.pow(max(0, 1 - th / .75), 2), flare = 1 + .1 * ss(1.3, 2.2, th);
    return V(sin(phi) * s * .66 * k * flare * (1 - tip * .35) - tip * side * .42, 1.18 + cos(th) * .56 * k + tip * (.3 - side * .1), cos(phi) * s * .56 * k * flare - .03 - tip * .1);
  };
  const shell = (col, k, inside) => {
    const U = 28, W = 16, pos = [], idx = [];
    for (let j = 0; j <= W; j++) for (let i = 0; i <= U; i++) pos.push(...at(i / U, .02 + j / W * 2.2, k).toArray());
    for (let j = 0; j < W; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, b = a + U + 1; idx.push(...(inside ? [a, a + 1, b, b, a + 1, b + 1] : [a, b, a + 1, b, b + 1, a + 1])); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return paint(g, col);
  };
  const edge = (u) => Array.from({ length: 15 }, (_, i) => at(u, .5 + i / 14 * 1.72, .985).toArray()), d = shade(c, .72), q = [shell(c, 1, false), shell(shade(c, .2), .965, true), tube(d, edge(0), .026, 16, 6), tube(d, edge(1), .026, 16, 6)];
  if (side) { const p = at(0, .02, 1); q.push(ell(shade(c, .9), [p.x - .03, p.y, p.z], [.095, .095, .095])); }
  return q;
}
function headOf(o) {
  const q = [ell(o.skin, [0, 1.17, .1], [.46, .27, .36], undefined, 24), ell(o.belly ?? K.cream, [0, 1.06, .16], [.4, .175, .345], undefined, 24), ...eye(-1, o), ...eye(1, o), ...mouth(o.mouth)];
  for (const s of [-1, 1]) {
    q.push(ell(shade(o.skin, .6), [s * .05, 1.235, .452], [.014, .01, .01], undefined, 8));
    if (o.spots) for (const [x, y, r] of [[.4, 1.16, .036], [.375, 1.22, .024]]) q.push(ell(o.spots, [s * x, y, surf(s * x, y, [0, 1.17, .1], [.46, .27, .36])], [r, r, r * .6], [0, s * .9, 0], 10));
    if (o.old) { // cejas y bigote
      q.push(ell(K.gray, [s * .335, 1.55, .38], [.17, .055, .09], [.2, s * .2, -s * .28]));
      q.push(taper(K.gray, [[s * .01, 1.12, .5], [s * .12, 1.115, .53], [s * .23, 1.05, .49], [s * .3, .97, .43]], (t) => .062 * sin(PI * (.28 + t * .68)) + .004, 14, 8));
    }
  }
  if (o.hood) q.push(...hood(o.cloth, o.side ?? 0));
  else q.push(paint(place(new T.CylinderGeometry(.25, .23, .4, 18), [0, .92, o.old ? -.02 : .03]), o.skin)); // cuello
  if (o.cap) {
    const b = [], c = o.cloth;
    b.push(lathe(c, [[.24, 0], [.3, .03], [.3, .1], [.4, .19], [.39, .25], [.2, .3], [.001, .3]], .88), ring(K.gold, .3, .03, [0, .075, 0], [1, .88, 1]), ell(shade(c, .5), [0, .02, .3], [.25, .025, .16], [.25, 0, 0]));
    for (const g of b) place(g, [0, 1.44, .06], [-.06, 0, -.08]);
    q.push(...b);
  }
  if (o.old) for (const g of q) g.translate(0, -.13, .13);
  if (o.headScale) for (const g of q) { g.translate(0, -.86, 0); g.scale(o.headScale, o.headScale, o.headScale); g.translate(0, .86, 0); }
  return node('Head', [0, .86, 0], q);
}

// ---------- cuerpo ----------
function emblem(z = .262, tilt = -.23, c = K.gold) {
  const d = new T.Shape(); d.moveTo(0, .1); d.bezierCurveTo(.025, .04, .065, .01, .065, -.03); d.bezierCurveTo(.065, -.09, -.065, -.09, -.065, -.03); d.bezierCurveTo(-.065, .01, -.025, .04, 0, .1);
  const h = new T.Path(); h.moveTo(0, .025); h.quadraticCurveTo(.05, -.05, 0, -.05); h.quadraticCurveTo(-.05, -.05, 0, .025); d.holes.push(h);
  const r = [slab(c, d, .03, [0, .56, z], [tilt, 0, 0])];
  for (const s of [-1, 1]) for (const [x, y, a] of [[.105, .035, .9], [.125, -.03, 1.57]]) r.push(paint(place(place(new T.SphereGeometry(1, 10, 8), [s * x, y, -.004], [0, 0, -s * a], [.013, .032, .018]), [0, .56, z], [tilt, 0, 0]), c));
  return r;
}
const ROBE = [[0, .17], [.34, .16], [.42, .15], [.425, .19], [.37, .38], [.31, .6], [.24, .8], [0, .84]];
const SHIRT = [[0, .28], [.33, .28], [.35, .34], [.33, .5], [.29, .66], [.23, .8], [0, .84]];
const collar = (c) => [ring(c, .27, .095, [0, .8, .02], [1.1, .85, 1], .06, 10), ring(shade(c, .72), .3, .055, [0, .725, .02], [1.08, .9, 1], .1)];
function cape(c, top, hem, r, waves = 0) {
  const g = new T.LatheGeometry(new T.SplineCurve([[r, hem], [r * .93, hem + .12], [.33, top - .12], [.22, top]].map((p) => new T.Vector2(...p))).getPoints(10), 48), p = g.attributes.position;
  if (waves) for (let i = 0; i < p.count; i++) { const k = 1 - ss(hem, hem + .16, p.getY(i)); p.setY(i, p.getY(i) + k * (.055 - .075 * abs(sin(Math.atan2(p.getX(i), p.getZ(i)) * waves / 2)))); }
  g.computeVertexNormals(); return paint(place(g, [0, 0, 0], [0, 0, 0], [1, 1, .9]), c);
}
const CLOTHES = {
  robe: (o) => [lathe(o.cloth, ROBE, .86), lathe(shade(o.cloth, .35), [[.39, .165], [.2, .19], [.001, .2]], .86), ...collar(o.cloth), ...emblem()],
  poncho: (o) => [lathe(shade(o.cloth, .78), ROBE, .86), cape(o.cloth, .84, .34, .5, 12), ...collar(o.cloth), ...emblem(.385, -.42, '#fff3c0')],
  young: () => { const pants = '#8a5a30', q = [lathe(K.shirt, SHIRT, .86), lathe(pants, [[0, .15], [.3, .15], [.365, .18], [.37, .34], [.34, .4], [0, .41]], .88), ...kerchief()];
    for (const s of [-1, 1]) q.push(tube('#6a3a63', [[s * .19, .38, .275], [s * .18, .55, .27], [s * .15, .72, .22], [s * .15, .8, .02], [s * .15, .7, -.21], [s * .17, .38, -.285]], .026, 20, 6)); return q; },
  adult: () => [lathe(K.shirt, SHIRT, .86), lathe('#4b2d22', [[0, .15], [.32, .15], [.385, .18], [.385, .34], [.35, .4], [0, .41]], .88), lathe('#7a4a2c', [[.4, .3], [.385, .42], [.345, .58], [.27, .78], [.22, .83]], .88, .5, 2 * PI - 1),
    lathe('#94623f', [[.415, .19], [.42, .3], [.385, .42]], .9, -.55, 1.1), lathe('#7a4a2c', [[.425, .36], [.4, .42], [.38, .44]], .9, -.57, 1.14), ...kerchief()],
  oldFolk: (o) => [lathe('#6b4527', ROBE, .86), ...shawl('#c98a2b')],
  oldCult: (o) => [lathe(o.cloth, ROBE, .86), ...shawl(shade(o.cloth, 1.12)), ...emblem(.355, -.15).map((g) => g.translate(0, -.27, 0).rotateY(.7))],
  officer: (o) => { const c = o.cloth, q = [lathe(c, ROBE, .88), ring('#5a3522', .385, .035, [0, .37, 0], [1, .88, 1.5]), paint(place(new T.TorusGeometry(.045, .014, 6, 4), [0, .37, .375], [0, 0, PI / 4], [1.2, 1, 1]), K.gold), ring(K.shirt, .25, .06, [0, .81, .02], [1.1, .9, 1], .06)];
    for (const s of [-1, 1]) q.push(slab(K.shirt, poly([0, .1], [s * .2, .08], [s * .13, -.07]), .035, [0, .7, .25], [-.3, s * .3, 0]));
    const b = new T.Shape(); b.moveTo(0, .065); b.lineTo(.055, .045); b.quadraticCurveTo(.055, -.04, 0, -.07); b.quadraticCurveTo(-.055, -.04, -.055, .045); b.closePath(); q.push(slab(K.gold, b, .03, [.17, .56, .245], [-.23, .45, 0])); return q; },
};
const kerchief = () => [ring('#eab02f', .265, .07, [0, .8, .02], [1.1, .88, 1], .06), slab('#eab02f', poly([-.23, .1], [.23, .1], [0, -.14]), .05, [0, .7, .235], [-.28, 0, 0])];
const shawl = (c) => [cape(c, .86, .42, .44), ell(c, [0, .72, -.12], [.34, .24, .28]), ring(shade(c, .85), .25, .085, [0, .8, .06], [1.1, .95, 1], .2)];

function arm(s, o, to) {
  const n = s < 0 ? 'HandL' : 'HandR', sh = V(s * .25, .7, .02), h = V(...(to ?? [s * .5, .43, .1])), dir = h.clone().sub(sh), q = new T.Quaternion().setFromUnitVectors(V(0, -1, 0), dir.clone().normalize()), k = dir.length() / .376;
  const c = o.sleeve ?? o.cloth, on = (g, t) => { g.applyQuaternion(q); return g.translate(...sh.clone().addScaledVector(dir, t).toArray()); };
  const cuff = new T.TorusGeometry(.14, .022, 8, 18); cuff.rotateX(PI / 2);
  return node(n, sh.toArray(), [paint(on(new T.CylinderGeometry(.095, .155, .29 * k, 18, 2), .42), c), paint(on(cuff, .8), shade(c, .78)), ell(o.skin, sh.clone().addScaledVector(dir, .85).toArray(), [.075, .075, .075]), ell(o.skin, h.toArray(), [.095, .105, .095]),
    ell(o.skin, [h.x - s * .055, h.y + .02, h.z + .075], [.036, .05, .036], undefined, 10), ell(o.skin, [h.x + s * .02, h.y - .055, h.z + .07], [.04, .05, .036], undefined, 10)]);
}
const foot = (s, o) => node(s < 0 ? 'FootL' : 'FootR', [s * .19, .18, 0], [ell(o.skin, [s * .19, .15, 0], [.095, .11, .1]), ell(o.skin, [s * .205, .06, .07], [.135, .062, .165]), ...[-1, 0, 1].map((t) => ell(o.skin, [s * .205 + t * .08, .045, .2 - abs(t) * .025], [.048, .045, .055], undefined, 10))]);
function tail(o) {
  const d = o.tail, pts = [[0, .27, -.26], [d * .28, .15, -.42], [d * .56, .15, -.36], [d * .73, .33, -.26], [d * .7, .52, -.22]], r = (t) => .125 - .05 * t, q = curve(pts);
  const p = [taper(o.skin, pts, r), ell(o.skin, pts[4], [.075, .075, .075])];
  for (const [t, a] of [[.35, .9], [.5, 1.4], [.64, .8], [.78, 1.3], [.92, .9]]) { const c = q.getPointAt(t), n = V(d * cos(a) * .5, sin(a) * .35, .8).normalize().multiplyScalar(r(t) * .9); p.push(ell(o.spots, c.add(n).toArray(), [.042, .042, .03], undefined, 10)); }
  return node('Tail', pts[0], p);
}

// ---------- animaciones ----------
const Q = 12, ts = (d) => Array.from({ length: Q + 1 }, (_, i) => i / Q * d), each = (f) => ts(1).flatMap((p) => f(p * 2 * PI));
const rot = (o, d, f) => new T.QuaternionKeyframeTrack(o.name + '.quaternion', ts(d), each((a) => new T.Quaternion().setFromEuler(new T.Euler(...f(a))).toArray()));
const mov = (o, d, f) => new T.VectorKeyframeTrack(o.name + '.position', ts(d), each((a) => { const v = f(a); return [o.position.x + v[0], o.position.y + v[1], o.position.z + v[2]]; }));
const sc = (o, d, f) => new T.VectorKeyframeTrack(o.name + '.scale', ts(d), each(f));
function build(id, o) {
  const root = new T.Group(); root.name = id;
  const body = node('Body', [0, .16, 0], CLOTHES[o.wear](o)), head = headOf(o), aL = arm(-1, o, o.handL), aR = arm(1, o, o.handR), fL = foot(-1, o), fR = foot(1, o), tl = o.tail ? tail(o) : null;
  root.add(body, head, aL, aR, fL, fR); if (tl) root.add(tl);
  const l = o.swingL ?? .55, r = o.swingR ?? .55, up = (a) => [0, abs(sin(a)) * .035, 0], D = o.old ? .8 : .6, hold = o.old ? 0 : 1;
  const idle = [sc(body, 2.2, (a) => [1 - sin(a) * .012, 1 + sin(a) * .02, 1 - sin(a) * .012]), mov(head, 2.2, (a) => [0, sin(a) * .015, 0]), rot(head, 2.2, (a) => [0, 0, sin(a) * .025]), rot(aL, 2.2, (a) => [0, 0, hold * (-.03 - sin(a) * .03)]), rot(aR, 2.2, (a) => [0, 0, hold * (.03 + sin(a) * .03)])];
  const walk = [mov(fL, D, (a) => [0, max(0, cos(a)) * .11, sin(a) * .24]), mov(fR, D, (a) => [0, max(0, -cos(a)) * .11, -sin(a) * .24]), mov(body, D, up), rot(body, D, (a) => [.05, 0, cos(a) * .06]), mov(head, D, (a) => [0, abs(sin(a)) * .045, .02]), rot(head, D, (a) => [.03, 0, -cos(a) * .05]), mov(aL, D, up), mov(aR, D, up), rot(aL, D, (a) => [sin(a) * l, 0, 0]), rot(aR, D, (a) => [-sin(a) * r, 0, 0])];
  if (tl) { idle.push(rot(tl, 2.2, (a) => [0, sin(a) * .12, 0])); walk.push(rot(tl, D, (a) => [0, sin(a) * .22, 0])); }
  const clips = [new T.AnimationClip('idle', 2.2, idle), new T.AnimationClip('walk', D, walk)];
  if (id.startsWith('jugador')) { // solo los jugadores cargan y trabajan
    const legs = (list) => list.filter((t) => !t.name.startsWith('Hand')), lift = (d) => [rot(aL, d, (a) => [-2 + sin(a) * .04, 0, -.1]), rot(aR, d, (a) => [-2 + sin(a) * .04, 0, .1])];
    clips.push(new T.AnimationClip('carry', 2.2, [...legs(idle), ...lift(2.2)]), new T.AnimationClip('carrywalk', D, [...legs(walk), mov(aL, D, up), mov(aR, D, up), ...lift(D)]),
      new T.AnimationClip('work', .45, [...legs(idle).filter((t) => t.name.startsWith('Tail')), rot(body, .45, () => [.12, 0, 0]), mov(head, .45, (a) => [0, -.02 + sin(a) * .015, .09]), rot(head, .45, () => [.12, 0, 0]), rot(aL, .45, (a) => [-.85 + sin(a) * .4, 0, .25]), rot(aR, .45, (a) => [-.85 - sin(a) * .4, 0, -.25])]));
  }
  return [root, clips];
}

// ---------- los 12 ----------
const frog = '#3f9a7c', dots = '#8fae5a', sal = '#53364f', plum = '#6a2f58';
const cult = { cloth: plum, skin: frog, spots: dots }, half = { swingL: .3 };
const LIST = [
  { id: 'jugador-rojo', label: 'Rojo', h: 1.8, skin: '#6fae2c', cloth: '#d23a3c', wear: 'robe', hood: 1, eyes: 'laugh', mouth: 'open', prop: { f: 'baston', to: 'HandL', pos: [-.31, -.27, .19], rot: [.12, PI, -.3] } },
  { id: 'jugador-azul', label: 'Azul', h: 1.8, skin: sal, belly: '#c9604f', spots: '#ef7f45', cloth: '#2f78dc', wear: 'robe', hood: 1, tail: 1, eyes: 'open', mouth: 'open', handL: [-.56, .56, .16], ...half, prop: { f: 'caldero', to: 'HandL', pos: [-.32, -.16, .2] } },
  { id: 'jugador-verde', label: 'Verde', h: 1.8, skin: frog, spots: dots, cloth: '#6fae22', wear: 'robe', hood: 1, eyes: 'sly', mouth: 'tongue', handR: [.56, .56, .16], swingR: .3, prop: { f: 'cetro', to: 'HandR', pos: [.36, -.2, .23], rot: [.12, 0, -.3] } },
  { id: 'jugador-amarillo', label: 'Amarillo', h: 1.8, skin: '#3c4a78', cloth: '#dd9d1a', wear: 'poncho', hood: 1, side: 1, eyes: 'open', mouth: 'open', handL: [-.56, .56, .18], ...half, prop: { f: 'farol', to: 'HandL', pos: [-.32, -.16, .22] } },
  { id: 'fiel', label: 'Fiel', h: 1.5, skin: sal, belly: '#d2694a', spots: '#ef7f45', cloth: plum, wear: 'robe', hood: 1, tail: -1, eyes: 'happy', mouth: 'smile' },
  { id: 'gobierno', label: 'Gobierno', h: 1.6, skin: frog, spots: dots, cloth: '#34508c', wear: 'officer', cap: 1, eyes: 'open', mouth: 'flat', handR: [.5, .54, .2], swingR: .15, prop: { f: 'pergamino', to: 'HandR', pos: [.26, -.08, .24], rot: [.1, 0, -.35] } },
  { id: 'gente-joven', label: 'Joven', h: 1.15, skin: frog, spots: dots, cloth: K.shirt, wear: 'young', headScale: 1.12, eyes: 'open', mouth: 'open' },
  { id: 'gente-adulta', label: 'Adulto', h: 1.45, skin: frog, spots: dots, cloth: K.shirt, wear: 'adult', eyes: 'open', mouth: 'calm' },
  { id: 'gente-mayor', label: 'Mayor', h: 1.3, skin: frog, spots: dots, cloth: '#6b4527', sleeve: K.shirt, wear: 'oldFolk', old: 1, eyes: 'tired', mouth: 'flat', handL: [-.07, .47, .47], handR: [.09, .52, .46], swingL: .06, swingR: -.06, prop: { f: 'baston-mayor', to: 'HandL', pos: [.26, -.2, .46] } },
  { id: 'culto-joven', label: 'Joven (culto)', h: 1.15, ...cult, wear: 'robe', headScale: 1.12, eyes: 'open', mouth: 'open' },
  { id: 'culto-adulto', label: 'Adulto (culto)', h: 1.45, ...cult, wear: 'robe', eyes: 'open', mouth: 'calm' },
  { id: 'culto-mayor', label: 'Mayor (culto)', h: 1.3, ...cult, wear: 'oldCult', old: 1, eyes: 'tired', mouth: 'flat', handL: [-.07, .47, .47], handR: [.09, .52, .46], swingL: .06, swingR: -.06, prop: { f: 'baston-mayor', to: 'HandL', pos: [.26, -.2, .46] } },
];
// ---------- accesorios: el origen es por donde se agarran ----------
const wood = K.wood, iron = '#4a4550', brass = '#d99a2b';
const thing = (parts, light) => { const g = new T.Group(); g.add(new T.Mesh(mergeVertices(mergeGeometries(parts)), mat)); if (light) g.add(new T.Mesh(light, glow)); return g; };
const arc = (c, r, t, y, from, len, x = 0) => paint(place(new T.TorusGeometry(r, t, 6, 18, len), [x, y, 0], [0, 0, from]), c);
const PROPS = {
  baston: () => thing([tube(wood, [[0, -.42, 0], [.012, 0, 0], [-.01, .45, 0], [.03, .62, 0], [-.05, .78, 0], [-.01, .93, 0], [.1, .93, 0], [.13, .83, 0], [.06, .79, 0]], .036, 32, 7), ell(wood, [.06, .79, 0], [.045, .045, .045], undefined, 8), ell(wood, [0, -.42, 0], [.04, .025, .04], undefined, 8)]),
  caldero: () => thing([arc(brass, .15, .02, -.17, 0, PI), lathe(iron, [[.001, -.47], [.13, -.45], [.2, -.33], [.17, -.22], [.15, -.19]]), ring(brass, .165, .026, [0, -.19, 0]), lathe('#8a3fa8', [[.15, -.2], [.08, -.195], [.001, -.19]]), ell('#a95cc4', [.05, -.18, .04], [.035, .03, .035], undefined, 8), ell('#a95cc4', [-.05, -.18, -.02], [.025, .02, .025], undefined, 8)]),
  cetro: () => thing([tube(wood, [[0, -.42, 0], [.01, 0, 0], [0, .52, 0]], .036, 16, 8), ell(wood, [0, -.42, 0], [.04, .025, .04], undefined, 8), paint(place(new T.CylinderGeometry(.06, .05, .1, 12), [0, .53, 0]), shade(wood, .75)), arc(K.gold, .13, .045, .72, PI * .68, PI * 1.64), ...[.68, 2.32].map((a) => ell(K.gold, [cos(a * PI) * .13, .72 + sin(a * PI) * .13, 0], [.045, .045, .045], undefined, 10))]),
  farol: () => thing([arc(iron, .075, .016, -.08, 0, 2 * PI), lathe(iron, [[.17, -.21], [.15, -.18], [.06, -.14], [.001, -.13]]), ring(iron, .15, .022, [0, -.21, 0]), lathe(iron, [[.001, -.47], [.16, -.47], [.17, -.44], [.14, -.42]]), ...[0, 1, 2, 3, 4, 5].map((i) => paint(place(new T.CylinderGeometry(.013, .013, .22, 6), [cos(i * PI / 3) * .14, -.32, sin(i * PI / 3) * .14]), brass)), ring(brass, .145, .014, [0, -.32, 0])], place(new T.CylinderGeometry(.115, .115, .21, 16), [0, -.32, 0])),
  pergamino: () => thing([paint(place(new T.CylinderGeometry(.06, .06, .42, 16), [0, .08, 0]), '#ecd3a2'), ...[-.13, .29].map((y) => ring('#c9a06b', .045, .017, [0, y, 0], undefined, 0, 6)), ...[-.131, .291].map((y) => paint(place(new T.CylinderGeometry(.022, .022, .012, 10), [0, y, 0]), '#8a5f3a')), ring('#a9343a', .062, .012, [0, .08, 0], undefined, 0, 6)]),
  'baston-mayor': () => thing([tube(wood, [[0, -.5, 0], [.008, -.25, 0], [0, 0, 0]], .034, 10, 8), ell(shade(wood, 1.3), [0, .015, 0], [.065, .045, .055], undefined, 12), ell(wood, [0, -.5, 0], [.042, .02, .042], undefined, 8)]),
};
const save = async (dir, f, o, animations = []) => { mkdirSync(`${OUT}/${dir}`, { recursive: true }); const b = Buffer.from(await new GLTFExporter().parseAsync(o, { binary: true, animations })); writeFileSync(`${OUT}/${dir}/${f}`, b); let n = 0; o.traverse((q) => { if (q.isMesh) n += (q.geometry.index ?? q.geometry.attributes.position).count / 3; }); console.log(`${dir}/${f}`, Math.round(b.length / 1024) + ' KB', Math.round(n) + ' tri'); return b.toString('base64'); };
const props = {}, people = [];
for (const k in PROPS) props[k] = await save('accesorios', (k === 'baston' ? 'baston-sencillo' : k) + '.glb', PROPS[k]());
for (const o of LIST) { const [g, clips] = build(o.id, o), file = o.id === 'jugador-rojo' ? 'rana-roja-sencilla.glb' : o.id + '-sencillo.glb'; people.push({ id: o.id, label: o.label, h: o.h, file, prop: o.prop, glb: await save(o.id, file, g, clips) }); }

// ---------- visor: un solo .html que se abre con doble clic y sin internet ----------
const url = (s) => 'data:text/javascript;base64,' + Buffer.from(s).toString('base64'), src = (f) => readFileSync(N + f, 'utf8');
const map = { three: url(src('build/three.module.min.js')), orbit: url(src('examples/jsm/controls/OrbitControls.js')), bgu: url(src('examples/jsm/utils/BufferGeometryUtils.js')), meshopt: url(src('examples/jsm/libs/meshopt_decoder.module.js')), gltf: url(src('examples/jsm/loaders/GLTFLoader.js').replace('../utils/BufferGeometryUtils.js', 'bgu')) };
writeFileSync(OUT + '/visor.html', readFileSync(new URL('visor-plantilla.html', import.meta.url), 'utf8').replace('/*MAPA*/', () => JSON.stringify({ imports: map })).replace('/*DATOS*/', () => `const PEOPLE=${JSON.stringify(people)},PROPS=${JSON.stringify(props)};`));
