// The places added for the journey: campus, Dovvi's stand, the stage, the jetty, the finish.
import { T, C, R, V, Pile, M, box, cyl, ball, lump, tube, rod, rbox, sign } from './kit.js';
const G0 = .16;

export function campus(p, S) { // UAE University: two louvred shells facing each other over a long low hall
  const x = 11.3, z = -2.25;
  p.add(rbox(4.7, .08, 3.5, .06), C.plaster, M(x, G0 + .01, z + .75)); p.add(box(1.1, .012, 1.9), C.white, M(x, G0 + .056, z + 1.55));
  p.add(box(4.2, .46, 1.1), C.steel, M(x, G0 + .28, z)); p.add(box(4.06, .34, 1.14), C.dark, M(x, G0 + .23, z));
  p.add(rbox(4.5, .07, 1.5, .03), C.white, M(x, G0 + .54, z + .04));
  for (let i = 0; i < 25; i++) p.add(box(.026, .42, .03), C.white, M(x - 2.1 + i * .175, G0 + .27, z + .6));
  for (const s of [-1, 1]) { const N = 27; for (let i = 0; i < N; i++) { const u = i / (N - 1), X = s * (1.72 - u * 1.36), h = 1.02 * Math.pow(Math.sin((.1 + u * .9) * Math.PI / 2), .8), top = [C.white, C.steel, '#8d8f9c', C.white, '#c9cbc8'][(i * 7 + (s > 0 ? 2 : 0)) % 5];
      p.add(box(.04, h, .98), top, M(x + X, G0 + .57 + h / 2, z - .02, 0, 1, 0, s * -.06 * u)); }
    p.add(box(.06, .66, .9), C.dark, M(x + s * .31, G0 + .9, z - .02, 0, 1, 0, s * -.34)); }
  p.add(box(.62, .34, .8), C.sea, M(x, G0 + .73, z - .02)); p.add(rbox(.8, .05, .95, .02), C.white, M(x, G0 + .92, z - .02));
  // the pool
  p.add(rbox(1.5, .07, .56, .04), C.white, M(x - 1.45, G0 + .07, z + 1.65)); p.add(rbox(1.5, .07, .56, .04), C.white, M(x + 1.45, G0 + .07, z + 1.65));
  for (const s of [-1, 1]) { p.add(box(1.36, .012, .42), C.sea, M(x + s * 1.45, G0 + .108, z + 1.65)); for (let i = 0; i < 4; i++) { p.add(rbox(.24, .03, .08, .01), C.wood, M(x + s * (.95 + i * .36), G0 + .16, z + 1.18)); p.add(box(.16, .09, .03), C.steel, M(x + s * (.95 + i * .36), G0 + .1, z + 1.18)); } for (let i = 0; i < 7; i++) p.add(lump(.075, 2, .12), i % 2 ? C.leaf : C.leaf2, M(x + s * (.85 + i * .2), G0 + .1, z + .82), .04); }
  p.add(rbox(1.5, .24, .08, .02), C.ink, M(x + 1.5, G0 + .2, z + 2.18)); const t = sign('UAE University', 1.4, .2, { bg: C.ink, fg: C.white, size: .66, two: false }); t.position.set(x + 1.5, G0 + .2, z + 2.26); S.add(t);
}
export function dovvi(p, S, mat) {
  const x = 7.35, z = 2.95, y = G0;
  p.add(rbox(2.3, .1, 1.6, .08), C.white, M(x, y + .02, z)); p.add(box(2.05, .012, 1.35), '#f1dfe0', M(x, y + .075, z));
  p.add(rbox(1.9, 1.1, .08, .03), C.dovvi, M(x, y + .62, z - .62)); p.add(rbox(.08, 1.1, .8, .03), '#8f3547', M(x + .95, y + .62, z - .25));
  const t = sign('Dovvi', 1.1, .46, { bg: null, fg: '#fff6f2', size: .84, two: false }); t.position.set(x - .4, y + .84, z - .55); S.add(t);
  p.add(rbox(.95, .42, .36, .04), C.white, M(x + .4, y + .28, z - .3)); for (let i = 0; i < 5; i++) p.add(rbox(.13, .13, .1, .01), i % 2 ? C.dovvi : '#f3d9da', M(x + .05 + i * .16, y + .56, z - .34, i * .1)); for (let i = 0; i < 2; i++) p.add(rbox(.13, .13, .1, .01), C.dovvi, M(x + .13 + i * .17, y + .69, z - .34, -.1));
  // the wearable, big enough to see
  p.add(cyl(.24, .28, .3, 36), C.white, M(x + .06, y + .23, z + .12)); const g = new T.Group(), b = new Pile(); b.add(new T.TorusGeometry(.27, .03, 10, 44), '#eadfd6', M(0, 0, 0, 0, [1, 1, 1.9])); for (const s of [-1, 1]) { b.add(lump(.1, 5, 0), C.white, M(s * .13, -.2, .03, 0, [1, .72, 1])); b.add(cyl(.035, .035, .01, 20), C.dovvi, M(s * .13, -.2, .135, 0, 1, Math.PI / 2)); } g.add(b.mesh(mat)); g.position.set(x + .06, y + .68, z + .12); g.scale.setScalar(.84); S.add(g);
  // first place
  const cup = (X, Z, k) => { p.add(rbox(.2 * k, .08 * k, .2 * k, .02), C.dark, M(X, y + .12, Z)); p.add(cyl(.02 * k, .05 * k, .12 * k, 14), C.gold, M(X, y + .22, Z)); p.add(new T.CylinderGeometry(.12 * k, .045 * k, .2 * k, 22), C.gold, M(X, y + .37, Z)); for (const s of [-1, 1]) p.add(new T.TorusGeometry(.055 * k, .013 * k, 8, 18), C.gold, M(X + s * .125 * k, y + .39, Z)); }; cup(x + .8, z - .02, 1.1);
  const c = cheque('150,000 AED', 'First place, P2M 2025'); c.position.set(x + .5, y + .29, z + .56); c.rotation.set(-.22, -.1, 0); S.add(c); return g;
}
function cheque(a, b) { return sign([a, b], .82, .38, { bg: '#fbf6e6', fg: C.ink, size: .62 }); }

export const STAGE = { x: 7.05, z: -1.25 };
export function stage(p, S, mat) {
  const { x, z } = STAGE, y = G0;
  p.add(rbox(2.9, .16, 1.5, .1), C.white, M(x, y + .08, z)); p.add(rbox(2.7, .012, 1.3, .08), C.wall, M(x, y + .165, z)); p.add(rbox(.5, .08, .22, .02), C.white, M(x - .95, y + .04, z + .82));
  p.add(rbox(2.16, 1.4, .08, .03), C.dark, M(x, y + .98, z - .6)); for (const s of [-1, 1]) { p.add(rod(V(x + s * 1.28, y + .1, z - .62), V(x + s * 1.28, y + 1.95, z - .62), .03), C.steel); p.add(rod(V(x + s * 1.28, y + .1, z - .5), V(x + s * 1.28, y + 1.95, z - .5), .014), C.steel); } for (const k of [0, .1]) p.add(rod(V(x - 1.32, y + 1.95 - k, z - .6), V(x + 1.32, y + 1.95 - k, z - .6), .022), C.steel);
  for (let i = 0; i < 5; i++) { p.add(cyl(.045, .07, .12, 14), C.dark, M(x - 1 + i * .5, y + 1.83, z - .5, 0, 1, .7)); }
  const screen = new T.Mesh(new T.PlaneGeometry(2.04, 1.28), new T.MeshBasicMaterial({ color: '#ffffff' })); screen.position.set(x, y + .98, z - .53); S.add(screen);
  [['GITEX Global', -1.62, C.ink], ['Make it in the Emirates', 1.62, C.dovvi]].forEach(([t, dx, bg]) => { const s = sign(t, 1.35, .3, { bg, fg: C.white, size: .56 }); s.rotation.z = Math.PI / 2; s.position.set(x + dx, y + .85, z - .42); S.add(s); p.add(rod(V(x + dx, y, z - .44), V(x + dx, y + 1.6, z - .44), .016), C.dark); });
  const c = cheque('100,000 AED', 'R2C seed fund'); c.position.set(3.0, .42, 4.02); c.rotation.set(-.2, -.22, 0); S.add(c); // the seed fund, outside the greenhouse it pays for
  // people watching
  const kan = [C.white, '#39445a', C.white, C.wall, '#6c5b4b', C.white, C.dovvi];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { if (i === 1 && !r) continue; const X = x - 1.2 + i * .4 + r * .1, Z = z + 1.2 + r * .42; p.add(rbox(.2, .03, .2, .02), C.dark, M(X, y + .16, Z)); p.add(box(.2, .2, .02), C.dark, M(X, y + .27, Z + .1)); p.add(rod(V(X, y, Z), V(X, y + .15, Z), .02), C.steel); const k = (i * 3 + r * 2) % 7; p.add(new T.CapsuleGeometry(.075, .12, 5, 12), kan[k], M(X, y + .29, Z)); p.add(ball(.062, 2), C.skin, M(X, y + .46, Z)); p.add(new T.SphereGeometry(.068, 16, 10, 0, 6.3, 0, 1.75), kan[k] === C.white && i % 2 ? C.white : C.hair, M(X, y + .468, Z + .006)); }
  return screen;
}
export function jetty(p) {
  const z = 2.75; for (let i = 0; i < 24; i++) p.add(box(.1, .03, .5), i % 3 ? C.wood : '#b99a6a', M(.3 - i * .112, .2 + .003 * (i % 2), z, 0, 1, 0, .004)); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) p.add(cyl(.03, .03, 1.3, 9), C.trunk, M(.2 - i * .46, -.36, z + s * .24)); for (const s of [-1, 1]) p.add(cyl(.035, .035, .26, 10), C.dark, M(-2.15, .3, z + s * .2));
  p.add(new T.TorusGeometry(.1, .03, 8, 22), C.tomato, M(-1.1, .33, z - .25)); p.add(rod(V(-1.1, .1, z - .24), V(-1.1, .45, z - .24), .015), C.white);
}
export function finish(S, mat) { const G = new T.Group(), p = new Pile(); // the road goes on under a highway sign, the kind that hangs over the road to Al Ain
  const x = 12.35, z = -4.5, y = G0 + .02, w = .92, up = 1.62;
  for (const s of [-1, 1]) { p.add(cyl(.036, .045, up, 14), C.steel, M(x, y + up / 2, z + s * w)); p.add(rbox(.22, .07, .22, .02), C.white, M(x, y + .02, z + s * w)); }
  for (const h of [0, -.2]) p.add(rod(V(x, y + up + h, z - w - .04), V(x, y + up + h, z + w + .04), .022), C.steel); for (let i = 0; i < 10; i++) { const a = z - w + i * .184; p.add(rod(V(x, y + up - (i % 2 ? .2 : 0), a), V(x, y + up - (i % 2 ? 0 : .2), a + .184), .01), C.steel); }
  const W = 1.66, H = .72, c = document.createElement('canvas'); c.width = 1660; c.height = 720; const q = c.getContext('2d'), rr = (a, r, col) => { q.fillStyle = col; q.beginPath(); q.roundRect(a, a, c.width - 2 * a, c.height - 2 * a, r); q.fill(); };
  rr(0, 64, C.white); rr(16, 50, '#2f5a3a'); q.fillStyle = C.white; q.textBaseline = 'middle'; q.textAlign = 'left'; const big = (t, yy) => { let n = 168; q.font = `400 ${n}px Gambarino, Georgia, serif`; const k = 1270 / q.measureText(t).width; if (k < 1) q.font = `400 ${n * k}px Gambarino, Georgia, serif`; q.fillText(t, 96, yy); }, arrow = yy => { q.save(); q.translate(1500, yy); q.beginPath(); q.moveTo(0, -92); q.lineTo(66, -14); q.lineTo(24, -14); q.lineTo(24, 88); q.lineTo(-24, 88); q.lineTo(-24, -14); q.lineTo(-66, -14); q.closePath(); q.fill(); q.restore(); };
  big('Summer internship', 208); arrow(204); big('Research master’s', 520); arrow(516); q.fillRect(80, 360, 1500, 8);
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; const b = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: tx, transparent: true })); b.rotation.y = -Math.PI / 2; b.position.set(x - .075, y + up - .12, z); G.add(b); p.add(rbox(.03, H - .1, W - .1, .012), C.steel, M(x - .045, y + up - .12, z)); const m = p.mesh(mat); G.add(m); S.add(G); return G;
}
export const TRAIL = [[7.75, -4.36], [9.2, -4.9], [10.65, -5.2]];
export function trail(S, mat, land, yaw) { // one roadside sign per lab; each stands up as he reaches it and folds once he has passed
  const W = 1.16, U = .74, L = .4, gap = .04, H = U + gap + L, k = 1000;
  return [['mbzuai', 'airocs', 'Summer 2025'], ['uaeu', 'asl', 'Since 2025'], ['nyuad', 'ebrain', 'Since 2026']].map(([a, b, when], i) => {
    const G = new T.Group(), p = new Pile(), [x, z] = TRAIL[i], y = Math.min(land(x, z), .5), h = .42 + H / 2, r = V(Math.cos(yaw), 0, -Math.sin(yaw)), f = V(Math.sin(yaw), 0, Math.cos(yaw));
    for (const s of [-1, 1]) { const q = V(0, 0, 0).addScaledVector(r, s * W * .33).addScaledVector(f, -.03); p.add(rod(q.clone().setY(-.6), q.clone().setY(h + H * .42), .022), C.steel); p.add(cyl(.06, .07, .05, 14), C.white, M(q.x, .02, q.z)); }
    for (const [cy, ch] of [[h + H / 2 - U / 2, U], [h - H / 2 + L / 2, L]]) p.add(rbox(W - .06, ch - .06, .026, .012), C.steel, M(-f.x * .017, cy, -f.z * .017, yaw));
    const c = document.createElement('canvas'); c.width = W * k; c.height = H * k; const q = c.getContext('2d'), w = c.width, u = U * k, l = L * k, t0 = c.height - l, plate = (y0, hh, col, pad, rad) => { q.fillStyle = col; q.beginPath(); q.roundRect(pad, y0 + pad, w - 2 * pad, hh - 2 * pad, rad); q.fill(); };
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    const draw = (A, B) => { q.clearRect(0, 0, w, c.height); plate(0, u, '#2f5a3a', 0, 56); plate(0, u - 172, '#fff', 16, 42); q.fillStyle = '#fff'; q.fillRect(16, 70, w - 32, u - 258); plate(t0, l, '#2f5a3a', 0, 56); plate(t0, l, '#fff', 16, 42); q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '400 124px Gambarino, Georgia, serif'; q.fillText(when, w / 2, u - 86);
      const fit = (im, cx, cy, mw, mh) => { if (!im) return; const s = Math.min(mw / im.width, mh / im.height); q.drawImage(im, cx - im.width * s / 2, cy - im.height * s / 2, im.width * s, im.height * s); }; fit(A, w / 2, 16 + (u - 204) / 2, w - 150, u - 270); fit(B, w / 2, t0 + l / 2, w - 260, l - 110); t.needsUpdate = true; };
    draw(); const get = n => new Promise(f => { const im = new Image(); im.onload = () => f(im); im.onerror = () => f(null); im.src = 'img/logo-' + n + '.webp'; }); Promise.all([get(a), get(b)]).then(v => draw(...v));
    const m = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: t, transparent: true })); m.rotation.y = yaw; m.position.set(f.x * .01, h, f.z * .01); G.add(m, p.mesh(mat)); G.position.set(x, y, z); S.add(G); return G; });
}
