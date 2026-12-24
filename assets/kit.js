// small modelling kit: colours, random, merged geometry, text labels
import * as T from './three.module.min.js';

const C = {
  sand:'#ddd2b4', sand2:'#cfc09a', wet:'#bfb08a', bed:'#e2dac0', cut:'#cdbf9c', cut2:'#b3a27a',
  ink:'#38450f', leaf:'#5c7029', leaf2:'#78893a', leaf3:'#42561f', sick:'#a88a3c', trunk:'#8a7350',
  white:'#f5f2ea', plaster:'#e6e1d3', steel:'#b9bbb2', dark:'#2f3427', road:'#7c786c', line:'#efe9d6',
  wood:'#a98a5c', tomato:'#cf4b2c', pink:'#f07a66', rose:'#d24a5c', amber:'#eba22e', lilac:'#b583b8',
  bleach:'#f4efe4', sea:'#3c8f92', deep:'#1f5f68', soil:'#7a6445', wall:'#66752f', skin:'#d9a37c', hair:'#231d19', robe:'#fbf9f3', dovvi:'#b4465c', gold:'#e0ae3f', rubber:'#34362f'
};
const rnd = (s => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) ^ Math.imul(s ^ s >>> 13, 3266489917)), (s ^= s >>> 16) >>> 0) / 4294967296)(20271);
const R = (a, b) => a + (b - a) * rnd();
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sm = (a, b, x) => (x = clamp((x - a) / (b - a), 0, 1), x * x * (3 - 2 * x));
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---- merging ---- */
class Pile {
  constructor() { this.p = []; this.n = []; this.c = []; }
  add(g, color, m, jitter = 0) {
    g = g.index ? g.toNonIndexed() : g; if (m) g.applyMatrix4(m);
    const P = g.attributes.position.array, N = g.attributes.normal.array, K = g.attributes.color?.array;
    const k = new T.Color(color); if (jitter) k.offsetHSL(R(-.01, .01), R(-.04, .04), R(-jitter, jitter));
    for (let i = 0; i < P.length; i++) { this.p.push(P[i]); this.n.push(N[i]); }
    for (let i = 0; i < P.length; i += 3) K ? this.c.push(K[i], K[i + 1], K[i + 2]) : this.c.push(k.r, k.g, k.b);
    return this;
  }
  mesh(mat) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    return new T.Mesh(g, mat);
  }
}
const M = (x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) => new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), Array.isArray(s) ? V(...s) : V(s, s, s));
const box = (w, h, d) => new T.BoxGeometry(w, h, d);
const cyl = (a, b, h, n = 14) => new T.CylinderGeometry(a, b, h, n);
const ball = (r, d = 2) => new T.IcosahedronGeometry(r, d);
function lump(r, d, amt) { // a soft irregular ball with smooth normals
  const g = new T.SphereGeometry(r, d * 4, d * 3), a = g.attributes.position, o = R(0, 9);
  for (let i = 0; i < a.count; i++) { const x = a.getX(i) / r, y = a.getY(i) / r, z = a.getZ(i) / r, k = 1 + amt * (Math.sin(x * 4 + o) * Math.cos(z * 5 + o) + .6 * Math.sin(y * 7 + x * 3 + o)); a.setXYZ(i, x * r * k, y * r * k, z * r * k); }
  g.computeVertexNormals(); return g;
}
const tube = (pts, r, seg = 12, n = 7) => new T.TubeGeometry(new T.CatmullRomCurve3(pts), seg, r, n, false);
function rod(a, b, r, n = 8, r2 = r) { const d = b.clone().sub(a), g = cyl(r2, r, d.length(), n); g.applyMatrix4(new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))); return g; }
function rbox(w, h, d, r = .04) { // a box with softened vertical edges and a bevel
  const s = new T.Shape(), x = w / 2 - r, z = d / 2 - r;
  s.moveTo(-x, -d / 2); s.lineTo(x, -d / 2); s.absarc(x, -z, r, -Math.PI / 2, 0); s.lineTo(w / 2, z); s.absarc(x, z, r, 0, Math.PI / 2); s.lineTo(-x, d / 2); s.absarc(-x, z, r, Math.PI / 2, Math.PI); s.lineTo(-w / 2, -z); s.absarc(-x, -z, r, Math.PI, Math.PI * 1.5);
  const b = Math.min(r * .5, h * .3), g = new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 4 });
  g.rotateX(-Math.PI / 2); g.translate(0, -h / 2 + b, 0); return g;
}


// text drawn on a small canvas, as a sign in the world
export function sign(text, w, h, { bg = C.white, fg = C.ink, size = .5, face = 'Gambarino', r = .03, two = true } = {}) {
  const s = 400, c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s);
  const x = c.getContext('2d', { willReadFrequently: true }); if (bg) { x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); } x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
  const L = [].concat(text), one = c.height * size / L.length; L.forEach((l, i) => { let f = one; x.font = `400 ${f}px "${face}", Georgia, serif`; const k = (c.width * .88) / x.measureText(l).width; if (k < 1) x.font = `400 ${f * k}px "${face}", Georgia, serif`; x.fillText(l, c.width / 2, c.height / 2 + (i - (L.length - 1) / 2) * one * 1.12 + one * .04); });
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx, transparent: !bg, side: two ? T.DoubleSide : T.FrontSide }));
}
// how far each hands-on place has moved in the larger world
export const TO = { arm: [40.75, -4.05], farm: [29.45, -4.15], reef: [22.5, 0], kick: [34.65, -4.05], drone: [27.5, -23.2] };
export { T, C, rnd, R, clamp, sm, V, Pile, M, box, cyl, ball, lump, tube, rod, rbox };

// drawings that change while the site runs. Safari wants them kept in ordinary memory; everywhere else they stay on the graphics chip, and go across
// as plain numbers whose colours are worked out in the last step: Chrome on Windows takes 25 ms to send one drawing any other way
export const APPLE = /^Apple/.test(navigator.vendor), ctx2 = c => c.getContext('2d', { willReadFrequently: APPLE });
export const live = (tx, m) => { if (APPLE) tx.colorSpace = T.SRGBColorSpace; else { tx.colorSpace = T.NoColorSpace; m.defines = { ...m.defines, DECODE_VIDEO_TEXTURE: '' }; } return m; };
