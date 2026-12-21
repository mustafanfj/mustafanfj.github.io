// The world: one block of land from the Gulf coast to Al Ain, with one road through it.
import { T, C, rnd, R, clamp, sm, V, Pile, M, box, cyl, ball, lump, tube, rod, rbox, sign } from './kit.js';
import { campus, dovvi, stage, jetty, finish, trail, STAGE } from './places.js';
import { me as makeMe, buggy } from './me.js';
import * as model from './body.js';
import { look } from './look.js';
import { playground, VIEWS } from './play.js';
import { lens } from './lens.js';

/* ---- land ---- */
const X0 = -5.5, X1 = 14, Z0 = -6.8, Z1 = 4.3, W = X1 - X0, D = Z1 - Z0, BASE = -2.05, SEA = -.13, RN = 420;
const coast = z => -1.15 + .42 * Math.sin(z * .85 + .4) - .1 * z;
const ROAD = new T.CatmullRomCurve3([[14, 1.3], [12.6, 1.2], [11, 1.05], [9.2, 1.3], [7.3, 1.12], [5.5, 1.35], [3.8, 1.25], [2.4, 1.6], [1.35, 1.35], [.95, .3], [1.15, -.9], [.85, -2.1], [1.3, -3.1], [2.5, -3.5], [4.1, -3.15], [5.7, -3.05], [7.2, -3.3], [8.8, -4], [10.6, -4.4], [12.2, -4.5], [14, -4.7]].map(([x, z]) => V(x, 0, z)));
ROAD.arcLengthDivisions = 800;
const RP = ROAD.getSpacedPoints(RN);
const roadD = (x, z) => { let m = 9; for (const p of RP) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < m) m = d; } return Math.sqrt(m); };
const LOW = [[4.9, -3.9], [7.75, -4.4], [9.2, -4.9], [10.8, -5.2]]; // low ground beside the road, so the signs stand clear
function duneH(x, z) {
  const e = sm(1.2, 3.2, x) * sm(-3.5, -4.9, z);
  if (e <= 0) return 0;
  const u = x * .92 + z * .62 + .55 * Math.sin(z * .95 + .5), s = (u * .42 % 1 + 1) % 1;
  const ridge = s < .72 ? sm(0, .72, s) : 1 - sm(.72, 1, s);
  let d = 9; for (let i = 1; i < LOW.length; i++) { const [a, b] = LOW[i - 1], [c, g] = LOW[i], k = clamp(((x - a) * (c - a) + (z - b) * (g - b)) / ((c - a) ** 2 + (g - b) ** 2), 0, 1); d = Math.min(d, Math.hypot(a + (c - a) * k - x, b + (g - b) * k - z)); }
  return sm(.55, 1.5, d) * e * (.3 + 1.0 * ridge * (.75 + .25 * Math.sin(z * 1.3 + x * .4)));
}
function land(x, z) {
  const d = x - coast(z);
  if (d < 0) return -1.62 * sm(0, 2.1, -d) - .02 + .05 * Math.sin(x * 3.1) * Math.sin(z * 2.7) * sm(0, 1, -d);
  return .16 * sm(0, .7, d) + duneH(x, z) * sm(.3, .75, roadD(x, z)) + .018 * Math.sin(x * 2.3 + z) * Math.sin(z * 3.1);
}
function terrain(pile) {
  const nx = 230, nz = 132, g = new T.PlaneGeometry(W, D, nx, nz); g.rotateX(-Math.PI / 2); g.translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
  const a = g.attributes.position, col = new Float32Array(a.count * 3), k = new T.Color(), q = new T.Color();
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i), z = a.getZ(i), y = land(x, z), d = x - coast(z); a.setY(i, y);
    k.set(d < 0 ? C.bed : C.sand).lerp(q.set(C.wet), d > -.25 && d < .22 ? 1 - Math.abs(d) / .25 : 0);
    if (d > 0) k.lerp(q.set(C.sand2), sm(.3, 1.1, y) * .35);
    k.offsetHSL(0, 0, Math.sin((x * .9 + z * 2.2 + Math.sin(x * 2)) * 9) * .008 * (d > 0));
    col.set([k.r, k.g, k.b], i * 3);
  }
  g.computeVertexNormals(); g.setAttribute('color', new T.BufferAttribute(col, 3)); pile.add(g);
  // the cut sides of the block, with two layers of ground showing
  const wall = (n, f, nor) => { const P = [], N = [], K = []; const top = new T.Color(C.cut), low = new T.Color(C.cut2);
    for (let i = 0; i < n; i++) { const A = f(i / n), B = f((i + 1) / n), la = land(...A), lb = land(...B), ma = Math.max(BASE, la - .42 - .08 * Math.sin(i * .12)), mb = Math.max(BASE, lb - .42 - .08 * Math.sin((i + 1) * .12));
      for (const [t0, t1, b0, b1, c] of [[la, lb, ma, mb, top], [ma, mb, BASE, BASE, low]]) { P.push(A[0], t0, A[1], A[0], b0, A[1], B[0], b1, B[1], A[0], t0, A[1], B[0], b1, B[1], B[0], t1, B[1]); for (let j = 0; j < 6; j++) { N.push(...nor); K.push(c.r, c.g, c.b); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); pile.add(g); };
  wall(230, t => [X0 + t * W, Z1], [0, 0, 1]); wall(120, t => [X0, Z0 + t * D], [-1, 0, 0]);
  wall(120, t => [X1, Z1 - t * D], [1, 0, 0]); wall(230, t => [X1 - t * W, Z0], [0, 0, -1]);
}
function ribbon(w, y, col, pile, from = 0, to = RN, off = 0) {
  const P = [], N = [];
  for (let i = from; i < to; i++) { const q = [i, i + 1].map(j => { const p = RP[j], t = ROAD.getTangentAt(clamp(j / RN, 0, 1)), s = V(-t.z, 0, t.x), c = p.clone().addScaledVector(s, off); const h = land(c.x, c.z) + y; return [c.clone().addScaledVector(s, w / 2).setY(h), c.clone().addScaledVector(s, -w / 2).setY(h)]; });
    for (const v of [q[0][0], q[1][0], q[0][1], q[0][1], q[1][0], q[1][1]]) { P.push(v.x, v.y, v.z); N.push(0, 1, 0); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); pile.add(g, col);
}

/* ---- plants ---- */
function palm(p, x, z, h = 1.1, lean = .12) {
  const y = land(x, z), a = R(0, 6.28), tip = V(x + Math.cos(a) * lean, y + h, z + Math.sin(a) * lean);
  p.add(tube([V(x, y - .05, z), V(x + Math.cos(a) * lean * .3, y + h * .5, z + Math.sin(a) * lean * .3), tip], .035, 8, 8), C.trunk, null, .02);
  for (let i = 1; i < 9; i++) { const t = i / 9; p.add(new T.TorusGeometry(.037, .008, 4, 9), C.wood, M(x + Math.cos(a) * lean * t * t, y + h * t, z + Math.sin(a) * lean * t * t, 0, 1, Math.PI / 2)); }
  const n = 15;
  for (let i = 0; i < n; i++) { const up = i % 3, A = i / n * 6.28 + R(-.15, .15), L = R(.46, .58) * h / 1.1, P = [], N = [], S = 11, rise = [.2, .34, .05][up], drop = [.36, .16, .5][up];
    const at = t => V(tip.x + Math.cos(A) * L * t, tip.y + rise * t * 1.6 - (rise * 1.6 + drop - rise) * t * t, tip.z + Math.sin(A) * L * t), side = V(-Math.sin(A), 0, Math.cos(A));
    for (let j = 1; j < S; j++) for (const s of [-1, 1]) { const t = j / S, b = at(t), b2 = at(t + .055), w = .15 * Math.sin(Math.PI * clamp(t * .92 + .1, 0, 1)) * h / 1.1, e = at(Math.min(1.08, t + .13)).addScaledVector(side, s * w).add(V(0, -.035, 0)); for (const v of s > 0 ? [b, e, b2] : [b, b2, e]) { P.push(v.x, v.y, v.z); N.push(s * side.x * .3, .95, s * side.z * .3); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); p.add(g, [C.leaf, C.leaf2, C.leaf3][up], null, .03); }
  for (let i = 0; i < 4; i++) { const A = i * 1.6 + a; p.add(lump(.045, 2, .1), C.amber, M(tip.x + Math.cos(A) * .07, tip.y - .06, tip.z + Math.sin(A) * .07, 0, [1, 1.5, 1])); }
}
function bush(p, x, z, s = .16, col = C.leaf2) { const y = land(x, z); for (let i = 0; i < 5; i++) p.add(lump(s * R(.5, .8), 2, .12), col, M(x + R(-s, s) * .8, y + s * .45, z + R(-s, s) * .8, 0, [1, .8, 1]), .04); }
function rock(p, x, z, s, y = land(x, z), c = C.cut) { p.add(new T.DodecahedronGeometry(s, 0), c, M(x, y + s * .25, z, R(0, 3), [R(.8, 1.3), R(.5, .8), 1], R(-.3, .3)), .04); }

/* ---- 1. reef ---- */
function reef(p) {
  const on = (x, z) => land(x, z);
  const branch = (o, dir, r, L, n, col) => { const e = o.clone().addScaledVector(dir, L); p.add(rod(o, e, r, 6, r * .75), col, null, .02); p.add(ball(r * .78, 1), col, M(e.x, e.y, e.z)); if (n) for (let i = 0; i < (n > 1 ? 3 : 2); i++) branch(e, dir.clone().add(V(R(-.75, .75), R(.1, .5), R(-.75, .75))).normalize(), r * .74, L * R(.68, .86), n - 1, col); };
  const stag = (x, z, s, col) => { for (let i = 0; i < 4; i++) branch(V(x, on(x, z) - .02, z), V(R(-.6, .6), 1, R(-.6, .6)).normalize(), .042 * s, .2 * s, 3, col); };
  const table = (x, z, s, col) => { const y = on(x, z); p.add(cyl(.05 * s, .1 * s, .24 * s, 9), col, M(x, y + .1 * s, z)); for (let i = 0; i < 3; i++) { const g = new T.CylinderGeometry((.36 - i * .07) * s, (.22 - i * .04) * s, 0.05 * s, 48), a = g.attributes.position; for (let j = 0; j < a.count; j++) { const A = Math.atan2(a.getZ(j), a.getX(j)), k = 1 + .09 * Math.sin(A * 5 + i) + .05 * Math.sin(A * 11); a.setX(j, a.getX(j) * k); a.setZ(j, a.getZ(j) * k); } g.computeVertexNormals(); p.add(g, col, M(x + i * .05 * s, y + (.24 + i * .1) * s, z - i * .03 * s, 0, 1, .06, -.05), .03); } };
  const brain = (x, z, s, col) => { const g = new T.SphereGeometry(s, 36, 24), a = g.attributes.position, o = R(0, 8); for (let i = 0; i < a.count; i++) { const v = V(a.getX(i), a.getY(i), a.getZ(i)).divideScalar(s), k = 1 + .045 * Math.sin(v.x * 15 + 3 * Math.sin(v.z * 5 + o) + o) * Math.sin(v.y * 13 + 2 * Math.sin(v.x * 6)); a.setXYZ(i, v.x * s * k, v.y * s * k * .8, v.z * s * k); } g.computeVertexNormals(); p.add(g, col, M(x, on(x, z) + s * .4, z), .02); };
  const fan = (x, z, s, col, ry) => { const y = on(x, z); for (let i = -4; i <= 4; i++) { const A = i * .21; p.add(tube([V(x, y, z), V(x + Math.sin(A) * .22 * s * Math.cos(ry), y + .22 * s, z + Math.sin(A) * .22 * s * Math.sin(ry)), V(x + Math.sin(A) * .5 * s * Math.cos(ry), y + Math.cos(A) * .52 * s, z + Math.sin(A) * .5 * s * Math.sin(ry))], .012 * s, 7, 5), col, null, .03); } for (let j = 1; j < 5; j++) { const q = []; for (let i = -4; i <= 4; i++) { const A = i * .21, r = j * .125 * s; q.push(V(x + Math.sin(A) * r * Math.cos(ry), y + Math.cos(A) * r, z + Math.sin(A) * r * Math.sin(ry))); } p.add(tube(q, .007 * s, 14, 4), col); } };
  const sponge = (x, z, s, col) => { for (let i = 0; i < 4; i++) { const h = R(.22, .42) * s; p.add(new T.CylinderGeometry(.065 * s, .045 * s, h, 11, 1, true), col, M(x + R(-.11, .11) * s, on(x, z) + h / 2, z + R(-.11, .11) * s, 0, 1, R(-.2, .2), R(-.2, .2)), .03); } };
  stag(-4.35, 3.35, 1.15, C.pink); stag(-3.1, 3.75, .95, C.amber); stag(-4.95, 1.2, 1.05, C.rose); stag(-4.9, -.9, .95, C.amber);
  table(-3.65, 2.65, 1.25, C.lilac); table(-4.75, 2.35, 1.05, C.leaf2); table(-5, .1, 1.1, C.pink); table(-4.6, -2.5, 1.1, C.lilac);
  brain(-5, 3.85, .27, C.leaf2); brain(-3.75, 3.95, .22, C.rose); brain(-4.2, 1.55, .28, C.amber); brain(-3.35, 1.1, .2, C.leaf2); brain(-4.2, -1.6, .25, C.rose);
  fan(-4.75, 3.1, 1, C.rose, .7); fan(-3.45, 3.3, .85, C.lilac, .2); fan(-5.1, -1.7, .95, C.pink, 1);
  sponge(-2.75, 3.1, .9, C.amber); sponge(-4.15, .5, 1, C.lilac); sponge(-4.1, 4.1, .75, C.pink);
  // the bleached patch: same corals, no colour left
  stag(-4.6, -4.4, 1, C.pink); brain(-3.9, -5.2, .25, C.amber); table(-4.9, -5.8, 1, C.leaf2);
  stag(-2.55, 2.1, .85, C.bleach); brain(-2.95, 1.75, .19, C.bleach); table(-3.15, 2.3, .6, C.bleach);
  { const g = new T.SphereGeometry(.15, 32, 22), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const v = V(a.getX(i), a.getY(i), a.getZ(i)).divideScalar(.15), k = 1 + .05 * Math.sin(v.x * 15 + 3 * Math.sin(v.z * 5)) * Math.sin(v.y * 13 + 2 * Math.sin(v.x * 6)); a.setXYZ(i, v.x * .15 * k, v.y * .125 * k, v.z * .15 * k); } g.computeVertexNormals(); p.add(g, C.rose, M(-2.83, on(-2.83, 2.22) + .07, 2.22)); } // one of them made it
  for (let i = 0; i < 46; i++) { const z = R(-6.6, 4.1), x = R(-5.3, coast(z) - 1); rock(p, x, z, R(.04, .13), land(x, z), C.wet); }
  for (let i = 0; i < 26; i++) { const z = R(-3.8, 4), x = R(-5.2, coast(z) - 1.2), y = land(x, z); for (let k = 0; k < 4; k++) { const h = R(.1, .24), a = R(-.06, .06); p.add(tube([V(x + a, y, z), V(x + a * 1.5, y + h * .6, z + .02), V(x + a * 2.4, y + h, z + R(-.05, .05))], .008, 5, 4), C.leaf, null, .05); } }
}
function boat(G, mat) {
  const p = new Pile(), hull = new T.SphereGeometry(.5, 24, 14, 0, 6.2832, Math.PI / 2, Math.PI / 2); hull.scale(1, .38, .36); p.add(hull, C.white);
  p.add(new T.TorusGeometry(.47, .055, 8, 36), C.ink, M(0, 0, 0, 0, [1, .76, 1], Math.PI / 2)); p.add(cyl(.45, .45, .03, 30), C.wood, M(0, -.02, 0, 0, [1, 1, .72]));
  p.add(rbox(.2, .2, .2, .03), C.white, M(-.1, .1, 0)); p.add(box(.02, .12, .17), C.deep, M(.01, .15, 0, 0, 1, 0, -.25)); p.add(rbox(.13, .18, .12, .03), C.dark, M(-.46, .05, 0));
  p.add(rod(V(.22, 0, .1), V(.3, .34, .26), .012), C.steel); p.add(rod(V(.22, 0, -.1), V(.3, .34, .26), .012), C.steel); p.add(cyl(.035, .035, .05, 12), C.dark, M(.3, .34, .26, 0, 1, Math.PI / 2));
  const b = p.mesh(mat), g = new T.Group(); g.add(b);
  const q = new Pile(); q.add(rbox(.17, .11, .12, .03), C.amber, M(0, -.04, 0)); q.add(cyl(.042, .042, .05, 16), C.dark, M(-.09, -.04, 0, 0, 1, 0, Math.PI / 2)); q.add(ball(.028, 2), C.sea, M(-.11, -.04, 0)); for (const s of [-1, 1]) q.add(cyl(.026, .026, .13, 10), C.dark, M(0, -.04, s * .085, 0, 1, 0, Math.PI / 2));
  const cam = q.mesh(mat); cam.position.set(.3, -.5, .26); g.add(cam); g.scale.setScalar(1.5); G.add(g); return { g, cam };
}

/* ---- 2. greenhouse ---- */
const GH = { x: 3.55, z: 2.95, L: 2.75, r: .84 };
const SICK = []; // these three live their own lives, see demos.js
function greenhouse(p0) {
  let p = p0;
  const { x, z, L, r } = GH, y = .15;
  p.add(rbox(L + .3, .1, r * 2 + .3, .06), C.plaster, M(x, y + .02, z)); p.add(box(L - .02, .03, r * 2 - .06), C.soil, M(x, y + .075, z));
  const H = .34;
  for (let i = 0; i <= 8; i++) { const X = x - L / 2 + i * L / 8; p.add(new T.TorusGeometry(r, i % 8 ? .014 : .026, 6, 30, Math.PI), C.white, M(X, y + H, z, Math.PI / 2)); for (const s of [-1, 1]) p.add(rod(V(X, y, z + s * r), V(X, y + H, z + s * r), i % 8 ? .014 : .026), C.white); }
  for (const a of [0, .5, 1, Math.PI / 2, 2.14, 2.64, Math.PI]) p.add(rod(V(x - L / 2, y + H + Math.sin(a) * r, z + Math.cos(a) * r), V(x + L / 2, y + H + Math.sin(a) * r, z + Math.cos(a) * r), .011, 6), C.white);
  for (const s of [-1, 1]) for (const k of [-.24, .24]) p.add(rod(V(x + s * L / 2, y, z + k), V(x + s * L / 2, y + H + r * .88, z + k), .014), C.white);
  let n = 0;
  for (const row of [-.56, -.19, .19, .56]) {
    p.add(rbox(L - .3, .1, .2, .03), C.trunk, M(x, y + .12, z + row));
    for (let i = 0; i < 9; i++) { const X = x - L / 2 + .28 + i * (L - .56) / 8, Z = z + row, h = R(.5, .64) * (Math.abs(row) > .4 ? .8 : 1.05), sick = row > .5 && (i === 0 || i === 4 || i === 6); n++; p = p0; if (sick) { SICK.push({ x: X, z: Z, h }); p = new Pile(); }
      p.add(rod(V(X, y + .15, Z), V(X + R(-.02, .02), y + .15 + h, Z), .009, 5), sick ? C.trunk : C.leaf3);
      for (let k = 0; k < 11; k++) { const t = (k + 1) / 11, A = k * 2.4 + n, lr = .1 * (1.1 - t * .55), g = new T.ConeGeometry(.042, .14, 4); g.scale(1, 1, .28); p.add(g, sick ? (k % 3 ? C.sick : C.trunk) : [C.leaf, C.leaf2, C.leaf3][k % 3], M(X + Math.cos(A) * lr, y + .16 + h * t - (sick ? .03 : 0), Z + Math.sin(A) * lr, -A, 1, 0, sick ? -2.5 : -1.2), .05); }
      if (!sick) for (let k = 0; k < 4; k++) { const A = k * 1.9 + n * 1.3; p.add(ball(.026, 1), k % 4 ? C.tomato : C.amber, M(X + Math.cos(A) * .085, y + .2 + h * (.2 + k * .16), Z + Math.sin(A) * .085)); } } }
  p = p0; // water tank, crates, path
  p.add(cyl(.2, .2, .4, 24), C.white, M(5.12, y + .2, 3.85)); p.add(new T.ConeGeometry(.21, .1, 24), C.ink, M(5.12, y + .45, 3.85)); p.add(tube([V(4.95, y + .08, 3.8), V(4.9, y + .05, 3.5), V(4.92, y + .08, 3.25)], .015), C.dark);
  for (const [a, b, c] of [[1.75, 3.95, 0], [1.98, 3.93, .2], [1.86, 3.94, .1]]) { const h = c === .1 ? .14 : 0; p.add(rbox(.2, .12, .15, .01), C.wood, M(a, y + .06 + h, b, c)); for (let i = 0; i < 6; i++) p.add(ball(.03, 1), C.tomato, M(a + R(-.07, .07), y + .13 + h, b + R(-.045, .045))); }
}

/* ---- 4. robot bench ---- */
const LAB = { x: 9.75, z: 2.95 };
function lab(p) {
  const { x, z } = LAB, y = .15;
  p.add(rbox(1.75, .1, 1.55, .08), C.white, M(x, y + .02, z)); p.add(box(1.5, .012, 1.3), C.plaster, M(x, y + .075, z));
  p.add(rbox(1.6, .85, .07, .02), C.wall, M(x, y + .49, z - .68)); p.add(rbox(.07, .85, .9, .02), C.wall, M(x + .77, y + .49, z - .27));
  p.add(rbox(1.72, .06, .5, .03), C.white, M(x + .02, y + .95, z - .52));
  for (let i = 0; i < 3; i++) p.add(rbox(.36, .24, .02, .01), i === 1 ? C.sea : C.dark, M(x - .48 + i * .42, y + .58, z - .63));
  p.add(rbox(1.06, .05, .8, .03), C.wood, M(x - .12, y + .38, z + .19)); for (const a of [-.46, .46]) for (const b of [-.32, .32]) p.add(rod(V(x - .12 + a, y + .07, z + .19 + b), V(x - .12 + a, y + .37, z + .19 + b), .018), C.dark);
  p.add(rbox(.2, .015, .2, .02), C.plaster, M(x - .45, y + .41, z + .2)); p.add(rbox(.2, .015, .2, .02), C.plaster, M(x + .25, y + .41, z + .24));
}
function arm(G, mat) {
  const part = (f) => { const p = new Pile(); f(p); return p.mesh(mat); }, j = (parent, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const joint = (p, y = 0, r = .062) => { p.add(cyl(r, r, .15, 20), C.steel, M(0, y, 0, 0, 1, Math.PI / 2)); for (const s of [-1, 1]) p.add(cyl(r * .72, r * .72, .012, 20), C.ink, M(0, y, s * .079, 0, 1, Math.PI / 2)); };
  const link = (p, L, r) => { p.add(new T.CapsuleGeometry(r, L - r, 6, 16), C.white, M(0, L / 2, 0)); };
  const b = j(G, LAB.x - .12, .15 + .41, LAB.z - .08); b.scale.setScalar(1.12); b.add(part(p => { p.add(cyl(.1, .12, .05, 24), C.dark, M(0, .02, 0)); p.add(cyl(.07, .09, .12, 24), C.white, M(0, .09, 0)); }));
  const a0 = j(b, 0, .17, 0); a0.add(part(p => joint(p))); const a1 = j(a0, 0, 0, 0); a1.add(part(p => link(p, .4, .05)));
  const a2 = j(a1, 0, .42, 0); a2.add(part(p => { joint(p, 0, .056); link(p, .34, .043); }));
  const a3 = j(a2, 0, .36, 0); a3.add(part(p => { joint(p, 0, .048); p.add(cyl(.034, .038, .1, 16), C.white, M(0, .06, 0)); p.add(rbox(.12, .03, .05, .01), C.dark, M(0, .12, 0)); for (const s of [-1, 1]) p.add(box(.016, .07, .03), C.steel, M(s * .036, .16, 0)); }));
  const cube = new T.Mesh(rbox(.085, .085, .085, .012), new T.MeshStandardMaterial({ color: C.tomato, roughness: .8 })); G.add(cube);
  const tip = new T.Object3D(); tip.position.set(0, .175, 0); a3.add(tip); return { b, a1, a2, a3, tip, cube };
}

/* ---- 3. drone ---- */
function drone(G, mat) {
  const p = new Pile(), g = new T.Group(), rotors = [];
  p.add(rbox(.34, .1, .2, .05), C.white); p.add(rbox(.2, .05, .13, .03), C.ink, M(0, .06, 0));
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { p.add(rod(V(a * .1, .01, b * .06), V(a * .34, .05, b * .3), .02, 10, .015), C.white); p.add(cyl(.036, .03, .08, 16), C.ink, M(a * .34, .065, b * .3)); p.add(rod(V(a * .12, -.02, b * .08), V(a * .17, -.17, b * .13), .009), C.dark);
    const r = new Pile(); r.add(rbox(.4, .006, .028, .012), C.dark, M(0, 0, 0, 0, 1, .12)); const m = r.mesh(mat); m.position.set(a * .34, .112, b * .3); g.add(m); rotors.push(m);
    const d = new T.Mesh(new T.CircleGeometry(.2, 30), new T.MeshBasicMaterial({ color: C.ink, transparent: true, opacity: .1, depthWrite: false, side: T.DoubleSide })); d.rotation.x = -Math.PI / 2; d.position.copy(m.position); g.add(d); }
  for (const b of [-1, 1]) p.add(rod(V(-.2, -.17, b * .13), V(.2, -.17, b * .13), .01), C.dark);
  p.add(ball(.05, 2), C.dark, M(-.15, -.06, 0)); p.add(cyl(.024, .024, .03, 14), C.sea, M(-.19, -.07, 0, 0, 1, 0, Math.PI / 2));
  g.add(p.mesh(mat)); g.scale.setScalar(1.3); G.add(g); return { g, rotors };
}

/* ---- fields, road things ---- */
function extras(p) {
  // farm plots the drone looks down on
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const x = 3.05 + a * 1.25, z = -.72 + b * .82; p.add(rbox(1.1, .06, .64, .03), C.soil, M(x, land(x, z) + .02, z)); for (let r = 0; r < 5; r++) for (let i = 0; i < 12; i++) p.add(lump(.042, 2, .1), (a + b) % 2 ? C.leaf2 : C.leaf, M(x - .47 + i * .086, .22, z - .24 + r * .12, 0, [1, 1.15, 1]), .05); }
  ribbon(.46, .022, C.road, p); ribbon(.018, .028, C.line, p, 0, RN, .2); ribbon(.018, .028, C.line, p, 0, RN, -.2); for (let i = 1; i < RN - 2; i += 6) ribbon(.016, .029, C.line, p, i, i + 2);
  for (const i of [46, 78, 114, 150, 182, 214, 244]) { const c = RP[i], t = ROAD.getTangentAt(i / RN), s = V(-t.z, 0, t.x).multiplyScalar(i % 4 ? .36 : -.36), b = c.clone().add(s), y = land(b.x, b.z); p.add(rod(b.clone().setY(y), b.clone().setY(y + .74), .012, 7, .009), C.dark); const e = b.clone().addScaledVector(s, -.5).setY(y + .76); p.add(rod(b.clone().setY(y + .74), e, .008), C.dark); p.add(rbox(.1, .02, .04, .01), C.line, M(e.x, e.y - .01, e.z, Math.atan2(-s.z, s.x))); }
  for (const [x, z, h] of [[-.35, 1.65, 1.05], [-.2, .55, 1.2], [-.3, -.85, 1.1], [.1, 3.75, .95], [.75, 3.55, 1.15], [13.5, 2.7, .95], [13.3, 3.9, 1.05], [9.75, -.35, 1.15], [9.55, -1.2, 1], [12.95, -.3, 1.1], [13.25, -1.1, 1], [10.35, -.3, .8], [12.35, -.3, .8], [3.1, -4.7, 1], [.7, -6.2, 1.05], [.2, -4.6, 1], [-.2, -5.6, 1.1]]) palm(p, x, z, h);
  for (const [x, z] of [[.35, -.1], [1.95, -2.2], [2.1, .75], [-.1, 2.1], [4.5, 1.85], [1.6, 2.2], [.35, -3.7], [2.1, -2.75], [3, 1.95], [6.1, 2.1], [8.5, 1.9], [12.4, 2.5], [5.6, -.1], [8.7, .3], [13.4, .3], [4.7, -2.5]]) bush(p, x, z, R(.1, .17), rnd() > .5 ? C.leaf2 : C.leaf);
  for (let i = 0; i < 44; i++) { const z = R(-6.5, 4.1), x = R(coast(z) + .25, 13.8); if (roadD(x, z) > .4 && !(x > 1.5 && z > -2.6 && z < 4.2 && !(x > 5.2 && x < 5.7))) rock(p, x, z, R(.03, .08)); }
}
function puff() { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); for (const [a, b, r, o] of [[64, 64, 62, .55], [46, 70, 40, .4], [82, 58, 42, .4]]) { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgba(255,255,255,${o})`); g.addColorStop(.5, `rgba(255,255,255,${o * .45})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } return new T.CanvasTexture(c); }


/* ---- one day: morning on campus, noon in the greenhouse, sunset on stage, night over the whole map ----
   [place, sky, light above, light below, strength, sun colour, strength, direction, height, night] */
const DAY = [
  [0, '#f1eadd', '#fff6ea', '#cbbfa6', 1.5, '#ffe3bd', 2.35, -.3, .62, 0],
  [2, '#edebe2', '#fffaf0', '#c8bda4', 1.6, '#ffefd4', 2.25, .75, .8, 0],
  [4, '#e8ecea', '#fffefa', '#c3bba3', 1.7, '#fffaf0', 2.15, .2, 1.18, 0],
  [5, '#dfeae9', '#f8fffe', '#bfbfa8', 1.7, '#fff8ea', 2.1, -.2, 1.05, 0],
  [6, '#dddfdb', '#fbfbf6', '#bdb8a6', 1.75, '#fff3df', 1.15, -.5, .8, 0],
  [7, '#f2e6cc', '#fff4dc', '#c9b795', 1.45, '#ffd79a', 2.6, -.75, .52, 0],
  [8, '#f4e0bd', '#fff0d6', '#cbb493', 1.45, '#ffcb8a', 2.6, -.9, .45, .1],
  [9, '#f5dcbb', '#ffeed8', '#cbb296', 1.5, '#ffc88c', 2.45, -1.0, .42, .14],
  [11, '#f3d6b4', '#ffe9d4', '#c6ab92', 1.5, '#ffbe88', 2.2, -1.12, .34, .34],
  [12, '#f0cdae', '#ffe2cf', '#b09688', 1.45, '#ffb083', 2.0, -1.22, .28, .5],
  [13, '#2e4a58', '#c3dbe6', '#6d6270', 1.62, '#ffcfa8', 1.15, -.9, .42, .84]
].map(k => k.map((v, i) => typeof v === 'string' ? new T.Color(v) : v));

/* ---- the journey ---- */



const near = (x, z) => { let m = 9e9, k = 0; RP.forEach((p, i) => { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < m) { m = d; k = i; } }); return k / RN; };
const DK = .3, SY = .335; // boat deck and stage floor heights
// c: what to look at, w/h: how much must fit, spot: where he stands [x, z, y?], yaw: which way he faces
const TY = -1.28;
export const STOPS = [
  { c: [11.15, .56, .42], az: -1.62, el: .05, w: 1.0, h: 1.08, spot: [11.15, .42], yaw: -1.5, pose: 'greet' },
  { c: [11.3, .62, -1.4], az: .02, el: .3, w: 4.7, h: 2.4, spot: [11.15, .42], yaw: .05, pose: 'show' },
  { c: [9.5, .62, 2.95], az: -.42, el: .22, w: 2.5, h: 1.6, spot: [8.68, 3.4], yaw: .5, pose: 'press' },
  { c: [7.25, .66, 2.95], az: -.3, el: .2, w: 2.7, h: 1.75, spot: [6.67, 3.4, .235], yaw: -.15, pose: 'show' },
  { c: [2.85, .72, 3.0], cn: [2.75, .78, 3.1], az: -.5, el: .26, w: 2.9, h: 1.9, hn: 2.0, spot: [1.78, 3.5], yaw: .35, pose: 'hold' },
  { c: [-3.75, -.35, 2.2], cn: [-3.5, -.33, 2.2], hn: 2.45, eln: .4, az: -.72, el: .2, w: 3.6, h: 2.3, spot: null, yaw: 0, pose: 'sail' },
  { c: [1.75, .34, -3.05], az: -1.36, el: .31, w: 2.7, h: 1.75, spot: null, yaw: 0, pose: 'look' },
  { c: [3.55, 1.05, -.6], cn: [3.4, .36, -.4], az: -.62, el: .34, w: 3.1, h: 2.4, spot: [2.5, -.1], yaw: .5, pose: 'fly' },
  { c: [STAGE.x, .98, STAGE.z], az: -.06, el: .3, w: 3.5, h: 2.2, spot: [STAGE.x - .72, STAGE.z + .32, SY], yaw: -.05, pose: 'talk' },
  // where he has worked: one sign at a time, with him beside it
  { c: [7.85, 1.0, -4.02], az: TY, el: .13, w: 2.35, h: 1.95, hn: 2.05, spot: [7.62, -3.44], yaw: TY + .12, pose: 'show' },
  { c: [9.3, 1.0, -4.56], az: TY, el: .13, w: 2.35, h: 1.95, hn: 2.05, spot: [9.1, -3.98], yaw: TY + .12, pose: 'show' },
  { c: [10.75, 1.0, -4.86], az: TY, el: .13, w: 2.35, h: 1.95, hn: 2.05, spot: [10.55, -4.28], yaw: TY + .12, pose: 'show' },
  { c: [12.2, .98, -4.45], az: -1.42, el: .13, w: 2.75, h: 1.95, spot: [11.85, -4.2], yaw: -1.35, pose: 'wave' },
  { c: [4.3, -.3, -1.25], az: -.3, el: .6, w: 19.6, h: 12.4, azn: -1.02, eln: .7, wn: 15, hn: 16.5, spot: [11.85, -4.2], yaw: -1.2, pose: 'wave' } // the whole map
];
const PARK = [near(13, 1.25), near(13, 1.25), near(9.2, 1.3), near(6.6, 1.2), near(2.15, 1.6), near(1.25, 1.2), near(1.1, -2.75), near(3.1, -3.4), near(5.75, -3.05), near(8.7, -3.95), near(10.1, -4.3), near(11.6, -4.46), near(12.95, -4.6), near(12.95, -4.6)];
const at3 = q => V(q[0], q[2] ?? land(q[0], q[1]), q[1]);
const pathLen = P => { let l = 0; for (let i = 1; i < P.length; i++) l += P[i].distanceTo(P[i - 1]); return l; };
const along = (P, f) => { let l = pathLen(P) * clamp(f, 0, 1); for (let i = 1; i < P.length; i++) { const d = P[i].distanceTo(P[i - 1]); if (l <= d || i === P.length - 1) return { p: P[i - 1].clone().lerp(P[i], d ? Math.min(1, l / d) : 1), y: Math.atan2(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z) }; l -= d; } };
const carAt = u => { const p = ROAD.getPointAt(clamp(u, 0, 1)), g = ROAD.getTangentAt(clamp(u, 0, 1)); p.x += -g.z * .1; p.z += g.x * .1; p.y = land(p.x, p.z) + .025; return { p, y: Math.atan2(g.x, g.z) }; };
const door = u => { const c = carAt(u); return V(c.p.x - Math.cos(c.y) * .42, 0, c.p.z + Math.sin(c.y) * .42); };
const onLand = v => (v.y = land(v.x, v.z), v);
const SEAP = [V(-2.62, 0, 2.25), V(-3.2, 0, 1.9), V(-3.9, 0, 1.75), V(-4.0, 0, 1.45)], SAIL = new T.CatmullRomCurve3(SEAP);
const boatAt = k => { const p = SAIL.getPointAt(clamp(k, 0, 1)), g = SAIL.getTangentAt(clamp(k, .001, 1)); p.y = SEA + .07; return { p, y: Math.atan2(g.x, g.z) }; };
// every leg is a list of steps; a step knows how long it takes
function leg(i) {
  const a = STOPS[i], b = STOPS[i + 1], A = a.spot && at3(a.spot), B = b.spot && at3(b.spot), L = [], walk = P => L.push({ k: 'walk', P, d: pathLen(P) * 1.05 + .05 }), inn = u => L.push({ k: 'in', u, d: .6 }), out = u => L.push({ k: 'out', u, d: .6 }), drive = (u, v) => L.push({ k: 'drive', u, v, d: .35 + Math.abs(v - u) * ROAD.getLength() * .34 });
  const JT = [V(.42, .2, 2.75), V(-2.12, .22, 2.75)], u = PARK[i], v = PARK[i + 1], D = q => onLand(door(q));
  const VIA = { 2: [[8.62, 2.0]], 3: [[6.27, 3.39, .235], [6.13, 3.37], [6.0, 3.2], [6.02, 1.95]], 4: [[1.86, 1.82]] }, via = n => (VIA[n] || []).map(at3), viaIn = n => via(n).reverse(); // around walls, from where he stands out to the car
  if (i === 0) return [{ k: 'stay', d: 1 }];
  if (i === 4) { walk([A, ...via(4), D(u)]); inn(u); drive(u, v); out(v); walk([D(v), onLand(V(.9, 0, 2.3)), ...JT]); L.push({ k: 'board', d: .5 }); L.push({ k: 'sail', f: 0, t: 1, d: 1.3 }); return L; }
  if (i === 5) { L.push({ k: 'sail', f: 1, t: 0, d: 1.1 }); L.push({ k: 'land', d: .5 }); walk([...JT].reverse().concat(onLand(V(.9, 0, 2.3)), D(u))); inn(u); drive(u, v); return L; }
  if (i === 6) { drive(u, v); out(v); walk([D(v), onLand(V(2.55, 0, -2.4)), B]); return L; }
  if (i === 7) { walk([A, onLand(V(2.5, 0, -1.6)), D(u)]); inn(u); drive(u, v); out(v); walk([D(v), onLand(V(5.38, 0, -2.3)), onLand(V(5.35, 0, -1.6)), onLand(V(5.4, 0, -.22)), onLand(V(6.1, 0, -.15)), V(6.1, .25, -.5), B]); return L; }
  if (i === 8) { walk([A, V(6.1, .25, -.5), onLand(V(6.1, 0, -.15)), onLand(V(5.4, 0, -.22)), onLand(V(5.35, 0, -1.6)), onLand(V(5.38, 0, -2.3)), D(u)]); inn(u); drive(u, v); out(v); walk([D(v), B]); return L; }
  if (i === 12) return [{ k: 'hold', d: 1 }];
  walk([A, ...via(i), D(u)]); inn(u); drive(u, v); out(v); walk([D(v), ...viaIn(i + 1), B]); return L;
}
// a walk that leaves or reaches the car door goes round the front or back of the car, never through it
function rounds(L) {
  const HW = .28, HL = .56, loc = (c, v) => { const dx = v.x - c.p.x, dz = v.z - c.p.z; return [-dx * Math.cos(c.y) + dz * Math.sin(c.y), dx * Math.sin(c.y) + dz * Math.cos(c.y)]; }, wld = (c, l, f) => onLand(V(c.p.x - Math.cos(c.y) * l + Math.sin(c.y) * f, 0, c.p.z + Math.sin(c.y) * l + Math.cos(c.y) * f));
  const hits = (c, a, b) => { for (let t = .04; t <= .96; t += .02) { const [l, f] = loc(c, a.clone().lerp(b, t)); if (Math.abs(l) < HW && Math.abs(f) < HL) return true; } return false; };
  const path = (c, dr, q, sg) => { if (!hits(c, dr, q)) return []; const [lq, fq] = loc(c, q), fs = fq >= 0 ? 1 : -1, c1 = wld(c, .4 * sg, fs * (HL + .14)), o = [c1]; if (hits(c, c1, q)) o.push(wld(c, -.4 * sg, fs * (HL + .14))); return o; };
  // he gets in and out on whichever side is nearer where he comes from or goes to
  const pick = (st, P, end) => { const c = carAt(st.u), T = end ? P[P.length - 2] : P[1], sg = loc(c, T)[0] < 0 ? -1 : 1; st.sd = sg; st.door = wld(c, .37 * sg, 0); if (end) P[P.length - 1] = st.door.clone(); else P[0] = st.door.clone(); return [c, sg]; };
  L.forEach((q, j) => { if (q.k !== 'walk') return; const pr = L[j - 1], nx = L[j + 1]; let P = q.P.slice();
    if (pr?.k === 'out') { const [c, sg] = pick(pr, P, false); P = [P[0], ...path(c, P[0], P[1], sg), ...P.slice(1)]; }
    if (nx?.k === 'in') { const [c, sg] = pick(nx, P, true), n = P.length; P = [...P.slice(0, n - 1), ...path(c, P[n - 1], P[n - 2], sg).reverse(), P[n - 1]]; }
    q.P = P; q.d = pathLen(P) * 1.05 + .05; });
  return L;
}
const LEGS = STOPS.slice(0, -1).map((_, i) => { const L = rounds(leg(i)), n = L.reduce((s, q) => s + q.d, 0); let t = 0; for (const q of L) { q.a = t / n; t += q.d; q.b = t / n; } return L; });
function act(s) { // where everyone is at journey position s
  const i = clamp(Math.floor(s), 0, STOPS.length - 2), f = clamp(s - i, 0, 1), L = LEGS[i], q = L.find(e => f <= e.b + 1e-9) || L[L.length - 1], k = clamp((f - q.a) / (q.b - q.a), 0, 1), e = sm(0, 1, k), near = f < .0005 ? i : f > .9995 ? i + 1 : -1;
  const dr = L.find(e => e.k === 'drive'); let u = PARK[i]; if (dr) u = q === dr ? mixn(dr.u, dr.v, e) : f > dr.b ? dr.v : dr.u; const boat = i === 4 ? (q.k === 'sail' ? e : 0) : i === 5 ? (q.k === 'sail' ? 1 - e : 0) : 0;
  const car = carAt(u), B = boatAt(boat), seat = V(car.p.x - Math.sin(car.y) * .085, car.p.y + .1, car.p.z - Math.cos(car.y) * .085), deck = V(B.p.x, SEA + DK - .16, B.p.z); let p, y, pose, walk = 0, drive = 0;
  const hop = (a, b, k, h) => { const v = a.clone().lerp(b, sm(0, 1, k)); v.y += Math.sin(k * Math.PI) * h; return v; }, D = v => onLand(door(v)), J = V(-2.12, .22, 2.75);
  if (q.k === 'stay') { p = at3(STOPS[0].spot); y = mixn(STOPS[0].yaw, STOPS[1].yaw, f); pose = f < .3 ? 'greet' : f < .6 ? 'ready' : 'show'; }
  else if (q.k === 'hold') { const H = STOPS[i]; p = at3(H.spot); y = mixn(H.yaw, STOPS[i + 1].yaw, f); pose = H.pose; }
  else if (q.k === 'walk') { const w = along(q.P, k); p = w.p; y = w.y; pose = 'walk'; walk = pathLen(q.P) * k; }
  else if (q.k === 'drive') { p = seat; y = car.y; pose = 'sit'; drive = 1; }
  else if (q.k === 'sail') { p = deck; y = B.y; pose = 'sail'; }
  else if (q.k === 'in' || q.k === 'out') {
    // In: he steps up beside the seat, takes the frame, and climbs over the edge; he only rises once his legs are inside the car, so he never stands on the seat. Out is the same in reverse, facing the way he leaves.
    const side = V(-Math.cos(car.y), 0, Math.sin(car.y)).multiplyScalar(q.sd || 1), sd = q.door ? q.door.clone() : D(q.u), b0 = onLand(seat.clone().addScaledVector(side, .3)), inside = (x, z) => Math.abs((x - seat.x) * side.x + (z - seat.z) * side.z) < .2;
    const face = Math.atan2(-side.x, -side.z), away = face + Math.PI, dA = sd.distanceTo(b0), dB = .3;
    const prev = L[L.indexOf(q) - 1], base = prev?.k === 'walk' ? pathLen(prev.P) : 0, climb = (e, dir) => { const lat = dir > 0 ? sm(0, 1, e) : 1 - sm(0, 1, e), d = .3 * (1 - lat), up = 1 - sm(.13, .27, d), v = b0.clone().lerp(seat, lat); v.y = mixn(b0.y, seat.y, up) + Math.sin(Math.PI * up) * .016; return v; }; // how high he is depends only on how far over the edge he is, so he is at seat height whenever he is inside the car
    if (q.k === 'in') {
      if (k < .3) { const e = sm(0, 1, k / .3); p = sd.clone().lerp(b0, e); y = turn(Math.atan2(b0.x - sd.x, b0.z - sd.z), face, sm(.2, 1, e)); pose = 'walk'; walk = base + dA * e; }
      else if (k < .82) { const e = (k - .3) / .52; p = climb(e, 1); y = turn(face, car.y, sm(.25, .95, e)); pose = inside(p.x, p.z) ? 'sit' : 'climb'; walk = base + dA + dB * sm(0, 1, e); }
      else { const e = (k - .82) / .18; p = seat.clone(); p.y -= Math.sin(Math.PI * e) * .012; y = car.y; pose = 'sit'; }
    } else {
      if (k < .14) { const e = k / .14; p = seat.clone(); p.y += sm(0, 1, e) * .01; y = turn(car.y, away, sm(.5, 1, e) * .15); pose = 'climb'; walk = -(dA + dB); }
      else if (k < .64) { const e = (k - .14) / .5; p = climb(e, -1); p.y += (1 - sm(0, .3, e)) * .01; y = turn(car.y, away, .15 + .85 * sm(.05, .8, e)); pose = inside(p.x, p.z) ? 'sit' : 'climb'; walk = -(dA + dB) + dB * sm(0, 1, e); }
      else { const e = sm(0, 1, (k - .64) / .36); p = b0.clone().lerp(sd, e); y = turn(away, Math.atan2(sd.x - b0.x, sd.z - b0.z), e); pose = 'walk'; walk = -dA + dA * e; }
    }
  }
  else if (q.k === 'board') { const prev = L[L.indexOf(q) - 1]; p = hop(J, deck, sm(0, 1, k), .14); y = -2; pose = k > .92 ? 'sail' : 'walk'; walk = (prev?.P ? pathLen(prev.P) : 0) + J.distanceTo(deck) * k; } else { p = hop(deck, J, sm(0, 1, k), .14); y = 1; pose = k < .08 ? 'sail' : 'walk'; walk = -J.distanceTo(deck) * (1 - k); }
  if (near >= 0) { const S = STOPS[near]; pose = S.pose; if (S.spot) { p = at3(S.spot); y = S.yaw; } else if (near === 5) { p = deck; y = -.5; } }
  return { p, y, pose, walk, car, u, boat: B, boatK: boat, drive, i, f, near, step: q.k };
}
const mixn = (a, b, k) => a + (b - a) * k;
const turn = (a, b, k) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * k; };

export async function start(canvas, { still = false, small = false, seen = false, onFrame, onSky = () => {}, tell = () => {}, step = () => {}, landed = () => {} } = {}) {
  const nap = k => { step(k); return new Promise(f => setTimeout(f, 16)); }; await nap(.45);
  await Promise.race([document.fonts.load('400 64px Gambarino'), new Promise(f => setTimeout(f, 2500))]);
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 2.4 : 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.NoToneMapping;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(22, 1, .5, 90), mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .86, metalness: 0, side: T.DoubleSide });
  const hemi = new T.HemisphereLight('#fffefa', '#c3bba3', 1.7); S.add(hemi); const sun = new T.DirectionalLight('#fff5e6', 2.05); sun.position.set(-1.5, 10.5, 1.2); sun.target.position.set(4.25, 0, -1.25); S.add(sun.target); sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 2048 : 4096); sun.shadow.bias = -.0006; sun.shadow.normalBias = .028; sun.shadow.radius = small ? 2.5 : 4;
  Object.assign(sun.shadow.camera, { left: -12.5, right: 12.5, top: 9, bottom: -9, near: 1, far: 36 }); S.add(sun);
  // the ground mesh grows out of the plate, starting where he stands
  const LK = look({ r, S, X0, X1, Z0, Z1, SEA, small }); LK.patch(mat); const uG = { value: still ? 1 : 0 }, matW = new T.MeshStandardMaterial({ vertexColors: true, roughness: .86, metalness: 0, side: T.DoubleSide }); matW.onBeforeCompile = q => { q.uniforms.uG = uG; q.vertexShader = 'uniform float uG;\n' + q.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    float gk = clamp(uG * 1.95 - distance(position.xz, vec2(11.2, .4)) * .052, 0., 1.) - 1.; gk = 1. + 2.3 * gk * gk * gk + 1.3 * gk * gk; if (transformed.y > .17) transformed.y = .17 + (transformed.y - .17) * gk;`); }; LK.patch(matW);
  const p = new Pile(); terrain(p); await nap(.55); reef(p); await nap(.62); greenhouse(p); await nap(.7); lab(p); extras(p); campus(p, S); await nap(.78); const stand = dovvi(p, S, mat); const screen = stage(p, S, mat); jetty(p); const road = finish(S, mat), way = trail(S, mat, land, TY); await nap(.84); const all = p.mesh(matW); await nap(.9); all.castShadow = all.receiveShadow = true; S.add(all);
  const mkTex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return new T.CanvasTexture(c); };
  { const m = new T.Mesh(new T.PlaneGeometry(W * 1.5, D * 1.56), new T.MeshBasicMaterial({ map: mkTex(256, 256, x => { x.filter = 'blur(18px)'; x.fillStyle = 'rgba(56,60,30,.5)'; x.fillRect(48, 48, 160, 160); }), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set((X0 + X1) / 2 + .3, BASE - .01, (Z0 + Z1) / 2); S.add(m); }
  // sea
  const wg = new T.PlaneGeometry(1, D, 24, 76); wg.rotateX(-Math.PI / 2); { const a = wg.attributes.position; for (let i = 0; i < a.count; i++) { const z = a.getZ(i) + (Z0 + Z1) / 2, u = a.getX(i) + .5; a.setXYZ(i, X0 + u * (coast(z) + .06 - X0), SEA, z); } } const wb = wg.attributes.position.array.slice();
  const water = new T.Mesh(wg, LK.water); water.renderOrder = 2; S.add(water);
  const side = (pts, nor) => { const P = [], N = [], K = [], a = new T.Color('#7fb5a6'), b = new T.Color(C.deep); for (let i = 0; i < pts.length - 1; i++) { const A = pts[i], B = pts[i + 1], la = Math.min(SEA, land(...A)), lb = Math.min(SEA, land(...B)); for (const [q, y] of [[A, SEA], [A, la], [B, lb], [A, SEA], [B, lb], [B, SEA]]) { P.push(q[0], y, q[1]); N.push(...nor); const c = a.clone().lerp(b, clamp((SEA - y) / 1.6, 0, 1)); K.push(c.r, c.g, c.b); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .24, depthWrite: false, side: T.DoubleSide })); m.renderOrder = 3; S.add(m); };
  side(Array.from({ length: 60 }, (_, i) => [X0 + i / 59 * (coast(Z1) - X0), Z1 + .004]), [0, 0, 1]); side(Array.from({ length: 50 }, (_, i) => [X0 - .004, Z0 + i / 49 * D]), [-1, 0, 0]);
  { const g = new T.CylinderGeometry(GH.r + .012, GH.r + .012, GH.L, 30, 1, true, Math.PI * .02, Math.PI * .6); g.rotateZ(Math.PI / 2); const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .42, roughness: .4, side: T.DoubleSide, depthWrite: false })); m.rotation.x = Math.PI * .62; m.position.set(GH.x, .49, GH.z); m.renderOrder = 4; S.add(m); }
  const A = arm(S, mat), Q = drone(S, mat), B = boat(S, mat), K = buggy(S, mat), U = makeMe(S, LK.patch, model);
  // what he brought back from each lab stands under its sign: the arm, a drone over a coral, a car that can see its lane
  const A2 = arm(S, mat), Q2 = drone(S, mat), K2 = buggy(S, mat), SF = V(Math.sin(TY), 0, Math.cos(TY)); A2.cube.visible = false; const set = (i, g, f, y, k, ry = 0) => { way[i].add(g); g.position.copy(SF).multiplyScalar(f).setY(y); g.scale.setScalar(k); g.rotation.y = TY + ry; }, base = (i, w, d, f) => { const q = new Pile(); q.add(rbox(w, .06, d, .05), C.white); f?.(q); const m = q.mesh(mat); m.castShadow = m.receiveShadow = true; set(i, m, .26, .05, 1); };
  base(0, .46, .34); set(0, A2.b, .3, .08, .62); base(1, .46, .34, q => { const g = new T.SphereGeometry(.1, 30, 20), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const v = V(a.getX(i), a.getY(i), a.getZ(i)).divideScalar(.1), k = 1 + .06 * Math.sin(v.x * 15 + 3 * Math.sin(v.z * 5)) * Math.sin(v.y * 13); a.setXYZ(i, v.x * .1 * k, v.y * .08 * k, v.z * .1 * k); } g.computeVertexNormals(); q.add(g, C.rose, M(-.08, .07, 0)); for (let i = 0; i < 9; i++) { const A = i * 2.4, e = V(.1 + Math.cos(A) * .07, .17 + .03 * Math.sin(i * 3), Math.sin(A) * .07); q.add(rod(V(.1, .02, 0), e, .014, 7, .01), C.amber); q.add(ball(.013, 1), C.amber, M(e.x, e.y, e.z)); } }); set(1, Q2.g, .26, .42, .52, .4);
  base(2, .62, .4, q => { q.add(box(.6, .008, .3), '#4b4d47', M(0, .033, 0)); for (const z of [-.125, .125]) q.add(box(.6, .008, .022), '#35c79a', M(0, .039, z)); for (let i = -2; i < 3; i++) q.add(box(.06, .008, .012), C.white, M(i * .12, .039, 0)); }); set(2, K2.g, .26, .085, .42, Math.PI / 2);
  const bt = mkTex(64, 64, x => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(50,50,25,.55)'); g.addColorStop(1, 'rgba(50,50,25,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  const blob = (w, d) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: bt, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 1; S.add(m); return m; }, kb = blob(.72, 1.2), qb = blob(1.1, .9), ub = blob(.42, .42);
  const fg = new Pile(); fg.add(ball(.05, 2), '#ffffff', M(0, 0, 0, 0, [1.5, .85, .45])); { const t = new T.ConeGeometry(.04, .06, 4); t.scale(1, 1, .25); fg.add(t, '#ffffff', M(-.095, 0, 0, 0, 1, 0, -Math.PI / 2)); }
  const FN = 30, fish = new T.InstancedMesh(fg.mesh(mat).geometry, mat.clone(), FN), FS = [...Array(FN)].map((_, i) => ({ c: [V(-4.2, -.82, 2.9), V(-4.45, -.8, -.4), V(-4.4, -.85, -4.8)][i % 5 === 4 ? 2 : i % 2], r: R(.45, 1), h: R(-.28, .2), s: R(.16, .3), o: R(0, 6.28), k: R(.7, 1.1) })); FS.forEach((f, i) => fish.setColorAt(i, new T.Color([C.amber, C.white, C.tomato, '#e8c765'][i % 4]))); S.add(fish); fish.frustumCulled = false;
  const ft = puff(), fog = [...Array(28)].map((_, i) => { const m = new T.Sprite(new T.SpriteMaterial({ map: ft, transparent: true, depthWrite: false, color: '#eef0ec' })), c = ROAD.getPointAt(mixn(PARK[6] - .045, PARK[6] + .06, i / 27)); m.userData = { x: c.x + R(-.8, .8), y: R(.2, 1.05), z: c.z + R(-.6, .5), s: R(1, 1.9), o: R(0, 6.28), w: .16 + .84 * sm(11, 18, i) }; m.renderOrder = 6; S.add(m); return m; });
  // what glows after dark: street lamps, windows, the greenhouse, the stage
  const halo = mkTex(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.12, 'rgba(255,255,255,.55)'); g.addColorStop(.45, 'rgba(255,255,255,.13)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }), glow = [];
  const shine = (x, y, z, k, c, o = 1) => { const m = new T.Sprite(new T.SpriteMaterial({ map: halo, color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); m.position.set(x, y, z); m.scale.setScalar(k); m.renderOrder = 7; glow.push([m, o]); S.add(m); }, pool = (x, z, k, c, o = 1, y = land(x, z) + .04) => { const m = new T.Mesh(new T.PlaneGeometry(k, k), new T.MeshBasicMaterial({ map: halo, color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 4; glow.push([m, o]); S.add(m); }, pane = (w, h, x, y, z, c, ry = 0, o = 1) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false })); m.position.set(x, y, z); m.rotation.y = ry; glow.push([m, o]); S.add(m); };
  for (const i of [46, 78, 114, 150, 182, 214, 244]) { const c = RP[i], t = ROAD.getTangentAt(i / RN), q = V(-t.z, 0, t.x).multiplyScalar(i % 4 ? .36 : -.36), b = c.clone().add(q), y = land(b.x, b.z), e = b.clone().addScaledVector(q, -.5); shine(e.x, y + .73, e.z, .95, '#ffc98a', 1); pool(e.x, e.z, 3.3, '#ff9a45', .8); }
  for (const i of [282, 312, 342, 372, 400]) pool(RP[i].x, RP[i].z, 2.6, '#ff9a45', .5);
  pane(4.0, .3, 11.3, .39, -1.672, '#ffcf8a', 0, .9); for (const q of [10.2, 11.3, 12.4]) pool(q, -1.1, 1.7, '#ffb765', .5, .24); pane(.6, .32, 11.3, .89, -1.86, '#ffd9a0', 0, .9);
  for (const q of [-.8, 0, .8]) { shine(GH.x + q, .78, GH.z, 2.3, '#ff6fbe', .5); pool(GH.x + q, GH.z + .2, 2.8, '#ff4fa8', .55, .3); } shine(LAB.x, .95, LAB.z + .2, 1.5, '#ffdba8', .5); shine(7.35, 1.05, 3, 1.7, '#ffb3a0', .42); for (const q of [-1, -.5, 0, .5, 1]) shine(STAGE.x + q, 1.94, STAGE.z - .42, .5, '#fff1d6', .9); pool(STAGE.x, STAGE.z + .2, 3, '#ffd9a6', .4, .345);
  const reefGlow = [[-4.35, 3.35, '#ff6fb1'], [-3.65, 2.65, '#b27bff'], [-5, .1, '#ff7fa8'], [-4.2, 1.55, '#ffb45c'], [-4.95, 1.2, '#ff5f86'], [-4.6, -2.5, '#a98bff'], [-4.2, -1.6, '#5fe0d0'], [-3.4, 1.1, '#5fe0d0'], [-4.9, -4.2, '#ff8fb0']]; reefGlow.forEach(([x, z, c]) => shine(x, land(x, z) + .3, z, 1.9, c, .6));
  let bgs = '', nightV = -1; const bg = new T.Color(), LA = [0, 0]; function sky(v, force) { let i = 1; while (i < DAY.length - 1 && v > DAY[i][0]) i++; const a = DAY[i - 1], b = DAY[i], k = clamp((v - a[0]) / (b[0] - a[0]), 0, 1), kk = sm(0, 1, k); bg.copy(a[1]).lerp(b[1], kk); hemi.color.copy(a[2]).lerp(b[2], kk); hemi.groundColor.copy(a[3]).lerp(b[3], kk); hemi.intensity = mixn(a[4], b[4], kk); sun.color.copy(a[5]).lerp(b[5], kk); sun.intensity = mixn(a[6], b[6], kk); const az = mixn(a[7], b[7], kk), el = mixn(a[8], b[8], kk), n = mixn(a[9], b[9], kk);
    if (force || Math.abs(az - LA[0]) + Math.abs(el - LA[1]) > (small ? .018 : .006)) { LA[0] = az; LA[1] = el; sun.position.copy(sun.target.position).add(V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(17)); r.shadowMap.needsUpdate = true; }
    if (Math.abs(n - nightV) > .004 || force) { nightV = n; glow.forEach(([m, o]) => { m.material.opacity = Math.min(1, o * 1.45 * Math.pow(n, 1.6)); m.visible = n > .05; }); fog.forEach(m => m.material.color.setRGB(mixn(.87, .16, n), mixn(.875, .2, n), mixn(.86, .33, n))); }
    LK.U.skyc.value.copy(bg); LK.U.lit.value.setRGB(0, 0, 0).add(hemi.color.clone().multiplyScalar(hemi.intensity * .34)).add(sun.color.clone().multiplyScalar(sun.intensity * .24)); LK.U.nt.value = n; LK.U.sunv.value.copy(sun.position).sub(sun.target.position); const h = '#' + bg.getHexString(); if (h !== bgs) { bgs = h; onSky(h, n, bg.r * .3 + bg.g * .6 + bg.b * .1); } }
  // a real photograph of the reef, taken by the camera that is down there
  const eye = new T.PerspectiveCamera(44, 4 / 3, .04, 12); function shoot(from, to, rt, rm, at, R, b1, b2) { eye.position.copy(from); eye.lookAt(to); eye.updateMatrixWorld(); const v = B.g.visible; B.g.visible = fish.visible = false; r.setRenderTarget(rt); r.setClearColor('#9fd0c8', 1); r.clear(); r.render(S, eye); r.readRenderTargetPixels(rt, 0, 0, rt.width, rt.height, b1); Lens.flat(eye, rm, at, R); r.readRenderTargetPixels(rm, 0, 0, rm.width, rm.height, b2); r.setRenderTarget(null); r.setClearColor(0, 0); B.g.visible = v; fish.visible = true; }
  const VW = {}, P5 = playground({ S, mat, cam, LAB, A, reach, Q, land, ROAD, PARK, RN, carAt, B, U, K, GH, sickAt: SICK, boatHome: boatAt(1).p, shoot, tell, still, small, stand, view: () => (VW.W = W0, VW.H = H0, VW.pan = pan, VW.D = dist, VW.lift = lift, VW) }), Lens = lens({ S, r, cam }); Lens.mark(); let pk = 0, pv = VIEWS.arm, dist = 10, pan = 200;
  const grown = S.children.filter(m => m !== all && m !== road && !way.includes(m) && !glow.some(g => g[0] === m) && (m.isGroup || (m.isMesh && m.position.y > .2 && !m.isInstancedMesh && m !== water))).map(m => ({ m, k: m.scale.clone() }));
  const grow = g => { uG.value = g; sun.shadow.intensity = sm(.35, 1, g); for (const { m, k } of grown) { const q = clamp(g * 1.95 - Math.hypot(m.position.x - 11.2, m.position.z - .4) * .052, 0, 1) - 1; m.scale.copy(k).multiplyScalar(Math.max(.001, 1 + 2.3 * q * q * q + 1.3 * q * q)); } };
  // photos on the big screen
  const TL = new T.TextureLoader(), pics = {}; const show = src => { const put = t => { const a = t.image.width / t.image.height, b = 2.04 / 1.28; a > b ? (t.repeat.set(b / a, 1), t.offset.set((1 - b / a) / 2, 0)) : (t.repeat.set(1, a / b), t.offset.set(0, (1 - a / b) * .6)); screen.material.map = t; screen.material.needsUpdate = true; kick(); }; if (pics[src]) return put(pics[src]); TL.load(src, t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; pics[src] = t; put(t); }); };

  let W0 = 1, H0 = 1, s = 0, goal = 0, t = 3.2, last = 0, raf = 0, on = true, hid = false, rev = 0, baked = false, yawU = null, px = 0, py = 0, mx = 0, my = 0, gr = 1, it = still ? 1 : seen ? .6 : 0, wt = 9, told = still, cv = still ? 1 : 0, lift = 1, lg = 1, hp = null, hk = 0; const o = new T.Object3D(), tgt = V(), FR = [];
  const smA = (a, b, k) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * k; };
  function reach(x, y, z) { const s = A.b.scale.x, dx = (x - A.b.position.x) / s, dz = (z - A.b.position.z) / s, h = (y - A.b.position.y) / s - .17 + .175, q = Math.hypot(dx, dz), a = .42, b = .36, d = clamp(Math.hypot(q, h), .1, a + b - .002), e = Math.acos(clamp((d * d - a * a - b * b) / (2 * a * b), -1, 1)), sh = Math.atan2(q, h) - Math.atan2(b * Math.sin(e), a + b * Math.cos(e)); A.b.rotation.y = Math.atan2(-dz, dx); A.a1.rotation.z = -sh; A.a2.rotation.z = -e; A.a3.rotation.z = -(Math.PI - sh - e); }
  let dtA = .016, lockV = null; function ambient() { for (const [g, a, b] of [[way[0], 8.2, 9.3], [way[1], 9.4, 10.3], [way[2], 10.4, 11.3], [road, 11.12, 99]]) { const k = baked ? sm(a, a + .34, s) * (1 - sm(b, b + .24, s)) : 1; g.visible = k > .01; g.userData.y ??= g.position.y; g.position.y = g.userData.y - (1 - k) * 2; }
    if (s > 3.6 && s < 6) { const a = wg.attributes.position; for (let i = 0; i < a.count; i++) { const x = wb[i * 3], z = wb[i * 3 + 2]; a.array[i * 3 + 1] = SEA + (.016 * Math.sin(x * 3.2 + t * 1.1) + .013 * Math.sin(z * 4.1 - t * .9 + x)) * clamp((coast(z) - x) * 1.5, 0, 1) * (z > Z1 - .05 || z < Z0 + .05 || x < X0 + .05 ? 0 : 1); } a.needsUpdate = true; wg.computeVertexNormals(); }
    FS.forEach((f, i) => { const q = t * f.s * f.k + f.o; o.position.set(f.c.x + Math.cos(q) * f.r, f.c.y + f.h + .05 * Math.sin(t + f.o), f.c.z + Math.sin(q) * f.r * .95); o.rotation.set(0, -q - Math.PI / 2 + .12 * Math.sin(t * 7 + f.o), 0); o.scale.setScalar(f.k); o.updateMatrix(); fish.setMatrixAt(i, o.matrix); }); fish.instanceMatrix.needsUpdate = true;
    const dx = 3.8 + .5 * Math.sin(t * .5), dz = -.55 + .32 * Math.sin(t * .7 + 1); Q.g.position.set(dx, 1.62 + .07 * Math.sin(t * 1.3), dz); Q.g.rotation.set(.07 * Math.sin(t * .7 + 2.4), .35 + .25 * Math.sin(t * .2), -.09 * Math.cos(t * .5)); Q.rotors.forEach((m, i) => m.rotation.y = t * (i % 2 ? 31 : -31) + i); qb.position.set(dx + .3, land(dx, dz) + .12, dz);
    if (s > 8.1 && s < 11.4) { A2.b.rotation.y = TY + .7 * Math.sin(t * .8); A2.a1.rotation.z = -.5 - .25 * Math.sin(t * 1.1); A2.a2.rotation.z = -1.35 + .3 * Math.sin(t * 1.3 + 1); A2.a3.rotation.z = -.9; Q2.g.position.y = .42 + .03 * Math.sin(t * 1.7); Q2.g.rotation.y = TY + .4 + .5 * Math.sin(t * .5); Q2.rotors.forEach((m, i) => m.rotation.y = t * (i % 2 ? 31 : -31) + i); K2.wheels.forEach(m => m.rotation.x = t * 6); K2.g.position.y = .085 + .003 * Math.sin(t * 21); }
    LK.U.t.value = t; const pr = P5.run(t, dtA, s); sky(lockV ?? (hp ? hp.sky : s));
    fog.forEach(m => { const q = m.userData; m.position.set(q.x + .14 * Math.sin(t * .3 + q.o), q.y + .04 * Math.sin(t * .4 + q.o), q.z + .1 * Math.cos(t * .25 + q.o)); m.scale.setScalar(q.s); m.material.opacity = Math.min(1, (.62 + .12 * Math.sin(t * .4 + q.o)) * pr.fog * mixn(1, q.w, pr.dark)); });
  }
  function pose(dt) {
    const a = P5.steer(act(s)), ds = goal - s; if (Math.abs(ds) > .01) rev += ((ds < 0 ? 1 : 0) - rev) * (still ? 1 : 1 - Math.exp(-dt * 6));
    const turn = a.drive ? Math.PI * sm(0, 1, rev) : 0, inCar = a.near === 6 || a.pose === 'sit'; K.g.visible = kb.visible = !P5.away; K.g.position.copy(a.car.p); K.g.rotation.y = a.car.y + turn; K.wheels.forEach(m => m.rotation.x = a.u * ROAD.getLength() / .105 * (rev > .5 ? -1 : 1)); if (a.drive) K.g.position.y += .006 * Math.sin(a.u * 900); K.light(Math.max(sm(5.75, 5.95, s) * sm(6.25, 6.08, s), sm(.55, .85, Math.max(0, nightV)) * .8)); kb.position.set(a.car.p.x + .03, a.car.p.y + .004, a.car.p.z); kb.rotation.z = a.car.y;
    B.g.position.copy(a.boat.p); B.g.position.y += .016 * Math.sin(t * 1.2); B.g.rotation.set(0, a.boat.y - Math.PI / 2, .02 * Math.sin(t * .9)); B.cam.visible = a.boatK > .9; B.cam.position.set(.3, mixn(0, -.5, sm(.9, 1, a.boatK)), .26); B.g.updateMatrixWorld(); if (P5.gaze.key === 'reef') { B.cam.position.lerp(B.g.worldToLocal(P5.gaze.rov.clone()), sm(.97, 1, a.boatK)); const c = B.cam.getWorldPosition(V()); c.y += .02; P5.tether(B.g.localToWorld(V(.3, .34, .26)), c, true); const g = P5.gaze, v = B.g.worldToLocal(g.o.clone()).sub(B.cam.position); B.cam.rotation.y = Math.atan2(v.z, -v.x); }
    let p = a.p.clone(), y = a.y; if (a.near === 6 || (a.drive && inCar)) { p = V(a.car.p.x, a.car.p.y + .1, a.car.p.z); const yy = a.car.y + turn; p.x -= Math.sin(yy) * .085; p.z -= Math.cos(yy) * .085; y = yy; } if (a.pose === 'walk' && a.step === 'walk' && rev > .5) y += Math.PI; if (a.boatK > 0) p.y += .016 * Math.sin(t * 1.2);
    if (U.look.k && a.i + Math.round(a.f) === 7) y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z) - .35;
    yawU = yawU === null || still ? y : smA(yawU, y, a.drive ? 1 : 1 - Math.exp(-dt * 10)); if (wt > 0 && wt < .5) p.y += Math.sin(wt / .5 * Math.PI) * .1; U.root.visible = !(a.near === 6 && P5.away); U.root.position.copy(p); U.root.rotation.y = yawU; U.set(a.near === 6 ? (P5.stopped > .5 ? 'look' : 'sit') : it < .7 ? 'fly' : s < .28 ? ((hi += dt) < 4.2 || hi % 11 < 2.8 || wt < 2.4 || still ? 'hi' : 'ready') : wt < 2.4 && !a.walk && a.pose !== 'sit' && a.pose !== 'sail' ? 'wave' : a.pose === 'wave' && !still && t % 9 > 4.2 ? 'stand' : a.pose, Math.round(s) === 1 ? 1 : Math.round(s), a.walk, t, dt, still); { // he works; once per stop he looks up at the visitor, then goes back to it
      const st = Math.abs(s - Math.round(s)) < .02 && Math.abs(goal - s) < .02 ? Math.round(s) : -1; if (st !== gs) { gs = st; gt = st < 0 ? -9 : 0; } else if (st >= 0) gt += dt; if (peek > 0) peek -= dt; const on = !still && (peek > 0 || (st > 0 && st < 13 && !P5.mode && gt > 6.8 && gt < (st > 1 && st < 8 ? 9.9 : 8.6))), lk0 = (lookOn = on), q = U.root.position, dx = cam.position.x - q.x, dz = cam.position.z - q.z; let yy = Math.atan2(dx, dz) - yawU; yy = Math.atan2(Math.sin(yy), Math.cos(yy)); const hi = st === 0 && it > .8; U.look.k = on ? 1 : hi ? .85 : 0; P5.hold = on; if (on || hi) { if (hi) yy += mx * .5; U.look.y = Math.abs(yy) > 2.75 ? 1.25 : yy; U.look.x = -Math.atan2(cam.position.y - q.y - .55, Math.hypot(dx, dz)); } }
    ub.visible = !inCar; ub.position.set(p.x, p.y + .012 + (a.boatK ? -.01 : 0), p.z);
    // camera
    const i = a.i, f = a.f, X = STOPS[i], Y = STOPS[i + 1], e = i === 12 ? sm(.1, 1, f) : sm(0, 1, f), end = i === 12 ? e : 0, tall = small && W0 / H0 < 1, Z = (P, k) => tall && P[k + 'n'] !== undefined ? P[k + 'n'] : P[k], q = i === 0 || i === 12 ? 0 : sm(0, .28, f) * sm(1, .72, f), far = i === 0 ? 0 : 1, up = 1 - lift, qv = Math.max(q, up); tgt.set(...(i ? Z(X, 'c') : X.c)).lerp(V(...Z(Y, 'c')), e).lerp(V(p.x, p.y + .34, p.z), q * .92);
    const zz = sm(.66, 1, it); const n = small && W0 / H0 < 1, w = mixn(X.w, Z(Y, 'w'), e) + far * (n ? qv * .9 : q * 2.6), h = mixn(i === 0 ? n ? .82 : X.h : Z(X, 'h'), Z(Y, 'h'), e) + (n ? qv : q) * far * 1.1, az = mixn(X.az, Z(Y, 'az'), e) + mx * .05 , el = mixn(i ? Z(X, 'el') : X.el, Z(Y, 'el'), e) + q * (n ? .4 * far : .2) + my * .025 , fw = n ? 1 : mixn(mixn(.62, .9, q), .86, end), Fa = FR[i] || [0, H0 * .5], Fb = FR[i + 1] || Fa, ft = mixn(Fa[0], Fb[0], e), room = i === 0 ? sm(0, 1, cv) : 1, fb = mixn(mixn(H0 * .93, Fa[1], room), Fb[1], e), fh = n ? mixn((fb - ft) / H0 * .96, .72, up) : mixn(.84, (fb - ft) / H0, end), tn = Math.tan((cam.fov = mixn(62, mixn(47, 22, sm(0, .75, s)), zz)) * Math.PI / 360);
    const d = Math.max(h / 2 / tn / fh, w / 2 / tn / (W0 / H0) / fw); pk += ((P5.mode ? 1 : 0) - pk) * (still ? 1 : 1 - Math.exp(-dt * 4.2)); if (pk < .0005) pk = 0; dist = d; let D = d, AZ = az, EL = el; if (pk) { const free = (H0 - pan - 24) / H0, dp = Math.max(pv.h / 2 / tn / free, (n ? pv.wn ?? pv.w : pv.w) / 2 / tn / (W0 / H0) / (n ? .96 : .8)), pc = V(...(n && pv.cn || pv.c)); const fo = P5.focus(); tgt.lerp(fo ? pc.add(fo) : pc, pk); D = mixn(d, dp, pk); AZ = mixn(az, pv.az + mx * .04, pk); EL = mixn(el, pv.el, pk); dist = D; }
    hk = 0; if (hp) { // a far jump is one flight: the camera lifts until both places fit, drifts from one toward the other without ever stopping, the page changes at the top, and it settles at the new place
      const h = hp, p = clamp(h.t / h.T, 0, 1), S5 = x => x * x * x * (x * (x * 6 - 15) + 10), O3 = x => 1 - (1 - x) ** 3, g = 1 - (1 - p) ** 2.4; hk = p < .4 ? O3(p / .4) : p < .5 ? 1 : 1 - S5((p - .5) / .5); h.sky = mixn(h.s0, h.s1, g); // it moves the moment it is asked, and lands softly
      if (!h.fired && p >= .45) { h.fired = true; h.mid(); } if (!h.near && p >= .58) { h.near = true; h.end?.(); } if (p >= 1 && hp === h) hp = null;
      tgt.lerp(h.A.clone().lerp(h.B, mixn(.3, .7, g)), hk); D = Math.exp(mixn(Math.log(Math.max(D, .01)), Math.log(h.D), hk)); AZ = smA(AZ, smA(h.az, h.azB, g), hk); EL = mixn(EL, h.el, hk); cam.fov = mixn(cam.fov, h.fov, hk); dist = D;
      if (hk > .985) { U.root.visible = K.g.visible = ub.visible = kb.visible = false; } }
    cam.position.set(tgt.x + Math.sin(AZ) * Math.cos(EL) * D, tgt.y + Math.sin(EL) * D, tgt.z + Math.cos(AZ) * Math.cos(EL) * D); cam.aspect = W0 / H0; cam.near = Math.max(.3, D - (hk ? 20 : 14)); cam.far = D + 30;
    const hello = clamp(1 - s, 0, 1), ox = n ? 0 : -(1 - end) * room * mixn(.18, .13, hello) * (1 - .75 * q) * W0, oy = n ? mixn(.5 - (ft + fb) / 2 / H0, -.05, up) * H0 : mixn(0, -.185, hello) * H0 + end * (.5 - (ft + fb) / 2 / H0) * H0; cam.setViewOffset(W0, H0, mixn(ox, 0, pk) * (1 - hk), mixn(oy, pan / 2 - 6, pk) * (1 - hk), W0, H0); cam.lookAt(tgt); cam.updateMatrixWorld(); if (it < 1) fly(zz, dt);
  }
  let hi = 0, gs = -1, gt = -9, peek = 0, lookOn = false; const ray = new T.Raycaster(), bx = (x0, y0, z0, x1, y1, z1) => new T.Box3(V(x0, y0, z0), V(x1, y1, z1)), PLACE = { 1: [bx(9, .1, -3.4, 13.6, 2.2, -1.5)], 2: [bx(LAB.x - 1.05, .2, LAB.z - .75, LAB.x + 1.05, 1.5, LAB.z + .65)], 3: [bx(6.3, .15, 2.3, 8.35, 1.5, 3.75)], 4: [bx(GH.x - 1.6, .15, GH.z - .85, GH.x + 1.6, 1.3, GH.z + .85)], 5: [bx(X0, -1.2, 0, -2.3, -.1, Z1)], 6: [], 7: [bx(2.9, .1, -.95, 4.45, .3, .35)], 8: [bx(STAGE.x - 1.5, .2, STAGE.z - .7, STAGE.x + 1.5, 2.1, STAGE.z + .9)] }, box6 = new T.Box3(), boxB = new T.Box3();
  function hit(x, y) { const i = Math.round(s); if (Math.abs(s - i) > .04 || P5.mode || !PLACE[i]) return 0; ray.setFromCamera({ x: x / W0 * 2 - 1, y: 1 - y / H0 * 2 }, cam); const L = [...PLACE[i]]; if (i === 5) L.push(boxB.setFromCenterAndSize(B.g.position, V(1.5, 1.3, 1.5))); if (i === 6) L.push(box6.setFromCenterAndSize(K.g.position.clone().add(V(0, .35, 0)), V(1, .8, 1)), box6.clone().translate(V(.5, 0, 0))); if (i === 7) L.push(box6.setFromCenterAndSize(Q.g.position, V(1, .5, 1))); return L.some(b => ray.ray.intersectsBox(b)) ? i : 0; }
  // always at least as sharp as the first release; a phone that truly struggles loses the moving light on the seabed first, then the extra pixels
  const FLOOR = small ? 1.75 : 2, DPR = devicePixelRatio || 1; let slow = 0, cnt = 0, tier = 0; const pace = ms => { if (it < 1 || ms > 400 || tier > 1 || location.search.includes('test')) return; cnt++; if (ms > 42) slow++; if (cnt >= 120) { if (slow > 70) { tier++; LK.U.fine.value = 0; if (tier > 1) { r.setPixelRatio(Math.min(DPR, FLOOR)); r.setSize(W0, H0, false); } } cnt = slow = 0; } };
  // the visitor arrives as his drone: in from the sea, low over the work, and down in front of him
  const COPTER = new T.Group(), blades = []; { for (const q of [-1, 1]) { const g = new T.Group(); const d = new T.Mesh(new T.CircleGeometry(.36, 40), new T.MeshBasicMaterial({ color: '#23260f', transparent: true, opacity: .16, depthWrite: false, side: T.DoubleSide })); d.rotation.x = -Math.PI / 2; const b = new Pile(); b.add(rbox(.72, .008, .05, .02), C.dark); const m = b.mesh(mat); blades.push(m); g.add(d, m); const a = new Pile(); a.add(cyl(.05, .042, .1, 18), C.ink, M(0, -.05, 0)); a.add(rod(V(0, -.07, 0), V(q * .9, .25, .5), .045, 12, .03), C.white); g.add(a.mesh(mat)); COPTER.add(g); } COPTER.visible = false; S.add(COPTER); }
  const PATH = [V(-6.6, .9, 3.5), V(-4.7, .34, 2.1), V(-2.5, .36, 1.2), V(-.3, .46, 1.1), V(1.1, .78, 1.3), V(2.5, 1.02, 1.5), V(4.6, 1.0, 1.4), V(6.7, .86, 1.25), V(8.4, .76, 1.3), V(9.4, .66, 1.12)], FV = V(), FL = V(); let roll = 0;
  function fly(zz, dt) { const k = clamp(it / .8, 0, 1), u = k < .55 ? k * 1.18 : .649 + .351 * Math.sin((k - .55) / .45 * Math.PI / 2), C3 = new T.CatmullRomCurve3([...PATH, cam.position.clone()], false, 'centripetal'), q = C3.getPoint(u), a = C3.getPoint(Math.min(1, u + .075)), b = sm(.6, .9, u);
    FL.copy(a); FL.y -= .1 * (1 - b); if (u > .92) FL.copy(tgt); FV.copy(tgt).sub(q).normalize(); FL.sub(q).normalize(); FL.lerp(FV, b).normalize(); const tv = C3.getTangent(u), tw = C3.getTangent(Math.min(1, u + .05)), want = clamp((tv.x * tw.z - tv.z * tw.x) * 2.2, -.3, .3) * (1 - b); roll += (want - roll) * (1 - Math.exp(-dt * 5));
    cam.position.copy(q); cam.position.y += Math.sin(t * 3.1) * .006 * (1 - zz); FL.multiplyScalar(2).add(cam.position); const keep = sm(.72, 1, it), vx = cam.view.offsetX * keep, vy = cam.view.offsetY * keep; cam.near = .12; cam.far = 60; cam.setViewOffset(W0, H0, vx, vy, W0, H0); cam.lookAt(FL); cam.rotateZ(roll); cam.updateMatrixWorld();
    const hh = Math.tan(cam.fov * Math.PI / 360) * 1.1, hw = hh * W0 / H0, up = sm(.6, .78, it) * .9, sc = clamp(hw / .9, .5, 1); COPTER.visible = up < .88; COPTER.position.copy(cam.position); COPTER.quaternion.copy(cam.quaternion); COPTER.translateZ(-1.1); COPTER.translateY(hh * .9 + up); COPTER.children.forEach((g, i) => { g.position.x = (i ? 1 : -1) * Math.max(hw * .96, .34); g.scale.setScalar(sc); }); blades.forEach((m, i) => m.rotation.y = t * 31 * (i ? 1 : -1)); }
  function arrive(lag) {if (it < 1) { it = Math.min(1, it + lag / (goal > .02 ? 1.3 : 5.6)); if (it >= 1) COPTER.visible = false; } if (wt < 9) wt += lag; if (it > .86) told = true; if (told && cv < 1) { const c0 = cv; cv = Math.min(1, cv + lag / 1.05); if (c0 < .3 && cv >= .3) landed(); } }
  function tick(now) { raf = 0; const dt = clamp((now - last) / 1000 || 0, 0, .05), lag = clamp((now - last) / 1000 || 0, 0, .12), raw = clamp((now - last) / 1000 || 0, 0, .25); pace(now - last); last = now; if (!still || P5.mode) t += dt; s = still ? Math.round(goal) : Math.abs(goal - s) < .0004 ? goal : s + (goal - s) * (1 - Math.exp(-dt * (Math.abs(goal - s) > 1.2 ? 3 : 4.5))); lift = still ? lg : lift + (lg - lift) * (1 - Math.exp(-dt * 11)); if (hp) hp.t += raw; // opening shot: one eased move, then he hops and waves, then the page is told he has landed
    arrive(lag); mx += (px - mx) * .06; my += (py - my) * .06; dtA = dt; ambient(); pose(dt); shadeTick(); Lens.draw(P5.gaze, t); onFrame?.(s, P5.mode); if ((!still || P5.mode) && on && !hid) raf = requestAnimationFrame(tick); }
  function shadeTick() { if (baked && hk < .35 && (tier < 1 || r.info.render.frame % 2 === 0)) r.shadowMap.needsUpdate = true; } // high in the air, shadows wait // shadows follow what casts them
  function kick() { if (!raf && on && !hid) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  const size = () => { W0 = canvas.clientWidth || 1; H0 = canvas.clientHeight || 1; r.setSize(W0, H0, false); kick(); }; W0 = canvas.clientWidth || 1; H0 = canvas.clientHeight || 1; r.setSize(W0, H0, false);
  document.addEventListener('visibilitychange', () => { hid = document.hidden; kick(); }); if (!still && matchMedia('(pointer: fine)').matches) addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; });
  // compile and draw one hidden full frame, so shadows bake and the first visible frame doesn't stutter
  grow(1); LK.bake([all, A.b, K.g].filter(m => m === all)); sky(0, true); ambient(); pose(.016); { const off = []; S.traverse(o => { if (!o.visible) { off.push(o); o.visible = true; } }); try { await r.compileAsync(S, cam); } catch {} off.forEach(o => o.visible = false); S.traverse(o => { const m = o.material; for (const q of Array.isArray(m) ? m : m ? [m] : []) for (const k of ['map', 'alphaMap', 'emissiveMap', 'normalMap']) if (q[k]?.isTexture && q[k].image) try { r.initTexture(q[k]); } catch {} }); } r.render(S, cam); /* everything, hidden things and pictures included, is ready before the first flight over the whole island */ r.shadowMap.autoUpdate = false; baked = true;  grow(gr); step(1); on = false; new ResizeObserver(size).observe(canvas);
  return { where: () => [s, goal, P5.mode], looking: () => lookOn, land, head(h = 1.0) { const p = U.root.position, v = V(p.x, p.y + h, p.z).project(cam); return [(v.x + 1) / 2 * W0, (1 - v.y) / 2 * H0]; }, play(m, panel) { if (m) { pv = VIEWS[m]; pan = panel || pan; } P5.set(m); kick(); }, act(k, v) { P5.act(k, v, t); kick(); }, touch(k, x, y) { P5.touch(k, x / W0 * 2 - 1, 1 - y / H0 * 2, t); kick(); }, wave() { wt = 0; kick(); }, hit, dress(m) { U.use(m); wt = 0; kick(); }, intro() { it = 0; hi = 0; cv = 0; told = false; s = goal = 0; lift = lg = 1; roll = 0; yawU = null; }, draw(ov) { if (baked) r.shadowMap.needsUpdate = true; if (ov) { cam.clearViewOffset(); cam.position.set(ov[0], ov[1], ov[2]); cam.lookAt(ov[3], ov[4], ov[5]); cam.updateMatrixWorld(); } Lens.draw(P5.gaze, t); }, hop(v, mid, end, force) { if (still || ((!on || hid) && !force)) { mid(); end?.(); return; } const p = cam.position, dx = p.x - tgt.x, dy = p.y - tgt.y, dz = p.z - tgt.z, d0 = Math.hypot(dx, dy, dz) || 1, Y = STOPS[clamp(Math.round(v), 0, STOPS.length - 1)], B = V(...Y.c), sep = Math.hypot(B.x - tgt.x, B.z - tgt.z), tn = Math.tan(cam.fov * Math.PI / 360), el0 = Math.asin(clamp(dy / d0, -1, 1)), az0 = Math.atan2(dx, dz); hp = { t: 0, T: clamp(.85 + sep * .022, .9, 1.15), fired: false, near: false, mid, end, s0: s, s1: v, sky: s, A: tgt.clone(), B, D: clamp(Math.max(d0 * 1.3, (sep * .3 + .9) / tn / Math.min(W0 / H0, 1.4)), d0, 34), az: az0, azB: smA(az0, Y.az ?? az0, 1), el: clamp(el0 + .42, .62, 1.12), fov: cam.fov }; kick(); },
    camPos: () => [cam.position.x, cam.position.y, cam.position.z, hk], headcam(a, d = .75, h = .5, rel) { if (rel) a += U.root.rotation.y; const q = U.root.position, c = V(q.x + Math.sin(a) * d, q.y + h + .25, q.z + Math.cos(a) * d); this.draw([c.x, c.y, c.z, q.x, q.y + h, q.z]); }, car: () => [K.g.position.x, K.g.position.y, K.g.position.z, K.g.rotation.y], peek(v = 1.5) { peek = v; kick(); }, skip(sec) { for (let i = 0; i < sec * 30; i++) { t += dtA = 1 / 30; if (hp) hp.t += dtA; arrive(dtA); ambient(); pose(dtA); } kick(); }, day(v) { lockV = v; sky(v ?? s, true); }, go() { on = true; size(); ambient(); pose(0); r.render(S, cam); }, frame(i, a, b) { FR[i] = [a, b]; kick(); }, jump(v, l = lg) { lift = lg = l; s = goal = clamp(v, 0, STOPS.length - 1); yawU = null; it = 1; COPTER.visible = false; wt = 9; if (cv < 1) landed(); cv = 1; told = true; if (gr < 1) grow(gr = 1); kick(); }, to(v, l = lg) { lg = l; goal = clamp(v, 0, STOPS.length - 1); kick(); }, awake(v) { if (v !== on) { on = v; kick(); } }, show, at(x, y, z) { const v = V(x, y, z).project(cam); return [(v.x + 1) / 2 * W0, (1 - v.y) / 2 * H0]; }, shot(v, time, l = 1) { lift = lg = l; s = goal = v; it = 1; COPTER.visible = false; wt = 9; cv = 1; told = true; if (gr < 1) grow(gr = 1); t = time ?? t; yawU = null; ambient(); pose(.016); U.set(act(s).near === 6 ? 'look' : act(s).pose, Math.round(s), act(s).walk, t, .016, true); Lens.draw(P5.gaze, t); }, info: () => r.info.render };
}
