// Mini Mustafa: jointed, about one unit tall before scaling, facing +z.
import { T, C, clamp, sm, V, Pile, M, box, cyl, ball, lump, tube, rod, rbox } from './kit.js';
const HP = Math.PI / 2;
export function me(S, mat) {
  const root = new T.Group(), body = new T.Group(); root.add(body); S.add(root);
  const part = (parent, f, x = 0, y = 0, z = 0) => { const p = new Pile(), g = new T.Group(); f(p); g.add(p.mesh(mat)); g.position.set(x, y, z); parent.add(g); return g; };
  const lathe = (pts, sx = 1, sz = 1, a0 = 0, a1 = 6.2832) => { const g = new T.LatheGeometry(pts.map(q => new T.Vector2(...q)), 36, a0, a1); g.scale(sx, 1, sz); return g; };
  // kandura
  part(body, p => {
    p.add(lathe([[0, .05], [.165, .045], [.172, .06], [.16, .2], [.142, .36], [.132, .48], [.138, .57], [.128, .635], [.085, .685], [.05, .705], [.047, .735]], 1, .82), C.robe);
    p.add(rbox(.012, .2, .006, .002), '#e4dfd0', M(0, .57, .113, 0, 1, -.06)); for (let i = 0; i < 3; i++) p.add(ball(.006, 1), C.steel, M(0, .52 + i * .045, .12 - i * .004)); p.add(cyl(.043, .046, .07, 18), C.skin, M(0, .745, 0));
  });
  const feet = [-1, 1].map(s => part(body, p => { p.add(rbox(.06, .022, .13, .02), C.trunk, M(0, 0, .02)); p.add(lump(.034, 3, 0), C.skin, M(0, .024, .02, 0, [.8, .62, 1.6])); }, s * .062, .012, .03));
  // head
  const head = part(body, p => {
    p.add(new T.SphereGeometry(.135, 36, 26), C.skin, M(0, 0, 0, 0, [.93, 1.06, .95]));
    for (const s of [-1, 1]) p.add(lump(.026, 3, 0), C.skin, M(s * .126, -.005, -.005, 0, [.6, 1.1, .9])); p.add(lump(.021, 3, 0), '#d0976f', M(0, -.014, .131, 0, [.85, 1.15, .9]));
    // beard along the jaw, fuller at the chin, and a moustache
    p.add(new T.SphereGeometry(.1375, 34, 8, -.12, Math.PI + .24, 2.04, .44), C.hair, M(0, 0, 0, 0, [.94, 1.07, .96])); p.add(lump(.043, 4, .03), C.hair, M(0, -.104, .085, 0, [1.05, .85, .72]));
    p.add(tube([V(-.05, -.066, .117), V(-.025, -.05, .131), V(0, -.047, .135), V(.025, -.05, .131), V(.05, -.066, .117)], .0095, 16, 8), C.hair); p.add(tube([V(-.026, -.07, .126), V(0, -.076, .129), V(.026, -.07, .126)], .0058, 8, 6), '#b5655a');
    for (const s of [-1, 1]) { p.add(tube([V(s * .022, .052, .128), V(s * .05, .062, .12), V(s * .078, .05, .104)], .0068, 8, 6), C.hair); }
  }, 0, .875, .004);
  const eyes = part(head, p => { for (const s of [-1, 1]) { p.add(lump(.0125, 3, 0), '#1d1813', M(s * .045, .014, .1255, 0, [.9, 1.25, .5])); p.add(ball(.0035, 1), '#ffffff', M(s * .045 + .004, .02, .133)); } });
  part(head, p => { for (const s of [-1, 1]) { p.add(new T.TorusGeometry(.035, .0042, 8, 28), '#2a2722', M(s * .046, .012, .133, s * .16)); p.add(rod(V(s * .08, .018, .126), V(s * .126, .016, .0), .0036), '#2a2722'); } p.add(rod(V(-.013, .018, .139), V(.013, .018, .139), .0038), '#2a2722'); });
  const hair = part(head, p => {
    p.add(new T.SphereGeometry(.1415, 30, 16, 0, 6.2832, 0, 1.32), C.hair, M(0, .006, -.014, 0, [.95, 1.07, .98], -.2)); p.add(new T.SphereGeometry(.139, 26, 14, Math.PI + .15, Math.PI - .3, .9, 1.02), C.hair, M(0, 0, -.004, 0, [.95, 1.06, .97]));
    for (let i = 0; i < 46; i++) { const y = 1 - i / 46 * .72, a = i * 2.4, r = Math.sqrt(1 - y * y); if (r * Math.sin(a) > .62 && y < .62) continue; p.add(lump(.031, 2, .1), C.hair, M(r * Math.cos(a) * .128, y * .142 + .012, r * Math.sin(a) * .13 - .012)); }
  });
  // arms: shoulder, elbow, hand
  const arm = s => { const sh = part(body, p => { p.add(new T.CapsuleGeometry(.039, .13, 6, 16), C.robe, M(0, -.075, 0)); }, s * .128, .625, 0), el = part(sh, p => { p.add(new T.CylinderGeometry(.036, .045, .13, 18), C.robe, M(0, -.06, 0)); p.add(ball(.0375, 2), C.robe); p.add(lump(.031, 3, 0), C.skin, M(0, -.147, .004, 0, [.8, 1.15, .95])); p.add(new T.CapsuleGeometry(.0095, .022, 4, 8), C.skin, M(-s * .02, -.142, .024, 0, 1, .5)); }, 0, -.165, 0); const hd = new T.Group(); hd.position.set(0, -.155, 0); el.add(hd); return { sh, el, hd }; };
  const A = [arm(-1), arm(1)];
  /* ---- things he wears or carries; each belongs to one or more places ---- */
  const kit = [], wear = (places, parent, f, x, y, z) => { const g = part(parent, f, x, y, z); g.userData = { places, k: 0 }; g.visible = false; kit.push(g); return g; };
  wear([8], head, p => { // ghutra and agal
    p.add(new T.SphereGeometry(.152, 36, 16, 0, 6.2832, 0, 1.36), C.robe, M(0, .014, -.012, 0, [.97, 1.04, 1], -.1));
    const g = new T.CylinderGeometry(.15, .205, .31, 60, 6, true, .95, 6.2832 - 1.9), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const y = .5 - a.getY(i) / .31, q = Math.atan2(a.getX(i), a.getZ(i)), k = 1 + .075 * y * Math.sin(q * 11) + .03 * y * Math.sin(q * 5); a.setX(i, a.getX(i) * k); a.setZ(i, a.getZ(i) * k - y * .035); } g.computeVertexNormals(); p.add(g, C.robe, M(0, -.125, -.012));
    for (const d of [0, .021]) p.add(new T.TorusGeometry(.1445, .0115, 10, 44), '#1b1a17', M(0, .066 + d, -.014 - d * .2, 0, [1, 1.03, 1], HP + .12)); });
  wear([8, 6], body, p => { for (const s of [-1, 1]) p.add(tube([V(s * .05, .69, .05), V(s * .052, .6, .11), V(s * .012, .46, .124)], .006, 10, 6), C.tomato); p.add(rbox(.085, .11, .008, .008), C.white, M(0, .405, .132, 0, 1, -.06)); p.add(rbox(.06, .03, .004, .004), C.sea, M(0, .43, .138, 0, 1, -.06)); p.add(rbox(.05, .008, .004, .002), C.ink, M(0, .395, .138, 0, 1, -.06)); });
  wear([5], body, p => { const v = [[.155, .36], [.16, .38], [.158, .52], [.15, .61], [.125, .645]]; p.add(lathe(v, 1, .86, .18, Math.PI * 2 - .36), '#e58a2a'); for (const y of [.42, .52]) p.add(new T.TorusGeometry(.16, .008, 6, 36), C.dark, M(0, y, 0, 0, [1, .86, 1], HP)); for (const y of [.42, .52]) p.add(rbox(.05, .026, .014, .004), C.white, M(0, y, .14)); });
  wear([7], head, p => { p.add(new T.SphereGeometry(.152, 32, 14, 0, 6.2832, 0, 1.4), C.ink, M(0, .022, -.008, 0, [.96, 1, 1], -.08)); p.add(new T.CylinderGeometry(.115, .115, .012, 28, 1, false, -HP, Math.PI), C.ink, M(0, .043, .085, 0, [1, 1, 1.05], .16)); p.add(ball(.012, 1), C.white, M(0, .172, -.006)); });
  wear([9, 10, 11, 12, 13], body, p => { p.add(rbox(.2, .25, .1, .03), C.dovvi, M(0, .53, -.165)); p.add(rbox(.15, .1, .05, .02), '#8f3547', M(0, .47, -.225)); for (const s of [-1, 1]) p.add(tube([V(s * .07, .66, -.1), V(s * .08, .68, .02), V(s * .078, .58, .12), V(s * .085, .44, .1)], .011, 16, 8), '#8f3547'); });
  wear([4], body, p => { p.add(rbox(.2, .145, .012, .012), C.dark, M(0, 0, 0, 0, 1, .95)); p.add(box(.18, .126, .002), '#dfe5bf', M(0, .004, -.006, 0, 1, .95)); for (let i = 0; i < 3; i++) p.add(new T.ConeGeometry(.014, .045, 5), C.leaf, M(-.04 + i * .04, .006, -.008, 0, [1, 1, .4], .95)); }, 0, .5, .215);
  wear([7], body, p => { p.add(rbox(.17, .035, .09, .02), C.dark); for (const s of [-1, 1]) { p.add(cyl(.006, .006, .035, 8), C.steel, M(s * .045, .03, 0)); p.add(ball(.011, 1), C.tomato, M(s * .045, .048, 0)); p.add(rod(V(s * .06, .01, .04), V(s * .07, .12, .06), .004), C.dark); } }, 0, .5, .235);
  wear([3], A[1].hd, p => { p.add(lump(.046, 4, 0), C.white, M(0, -.03, .02, 0, [1, .55, 1])); p.add(cyl(.016, .016, .004, 16), C.dovvi, M(0, -.004, .02)); });
  wear([8], A[0].hd, p => { p.add(cyl(.011, .014, .1, 12), C.dark, M(0, 0, .02, 0, 1, HP * .2)); p.add(ball(.021, 2), C.steel, M(0, .055, .03)); });
  wear([2], A[0].hd, p => { p.add(rbox(.075, .016, .12, .012), C.dark, M(0, -.01, .035)); p.add(cyl(.012, .012, .012, 12), C.tomato, M(0, .003, .055)); });

  // joint targets: [left shoulder x,z, elbow x], [right ...], head x,y, lean
  const P = {
    stand: [[.02, .13, -.18], [.02, .13, -.18], 0, 0, 0], wave: [[.02, .14, -.2], [-.15, 2.55, -.25], -.05, -.08, 0], hold: [[-.62, -.16, -.95], [-.62, -.16, -.95], .28, 0, .04], show: [[.02, .14, -.2], [-1.15, .18, -.75], .06, .1, 0],
    sit: [[-1.0, -.12, -.42], [-1.0, -.12, -.42], 0, 0, .06], look: [[-1.0, -.12, -.42], [-1.0, -.12, -.42], 0, -.95, .04], press: [[-.75, -.1, -.85], [.02, .14, -.2], .05, -.5, 0], sail: [[-.75, .22, -.5], [.05, .2, -.2], .1, .15, 0], fly: [[-.6, -.14, -.98], [-.6, -.14, -.98], -.3, 0, -.03], talk: [[-.62, .05, -1.75], [-.35, 1.25, -.3], -.02, -.12, 0], cheer: [[-.2, 2.5, -.25], [-.2, 2.5, -.25], -.14, 0, -.04]
  };
  const J = [[0, .1, 0], [0, .1, 0], 0, 0, 0]; let first = true, stepPh = 0;
  root.scale.setScalar(.62);
  return { root, body, set(pose, place, walk, t, dt, still) {
    const g = P[pose] || P.stand, k = first || still ? 1 : 1 - Math.exp(-dt * 9), kf = first || still ? 1 : 1 - Math.exp(-dt * 11); first = false;
    for (const i of [0, 1]) for (const n of [0, 1, 2]) J[i][n] += (g[i][n] - J[i][n]) * k; for (const n of [2, 3, 4]) J[n] += (g[n] - J[n]) * k;
    stepPh = walk * 17; const w = pose === 'walk' ? 1 : 0, sw = Math.sin(stepPh) * w, br = Math.sin(t * 1.9) * .012;
    const wv = pose === 'wave' ? Math.sin(t * 6.5) * .28 : pose === 'cheer' ? Math.sin(t * 9) * .12 : pose === 'talk' ? Math.sin(t * 2.2) * .14 : 0;
    A.forEach((a, i) => { const s = i ? 1 : -1, o = J[i]; a.sh.rotation.set(o[0] + (w ? s * sw * .55 : br), 0, s * o[1] + (i || pose === 'cheer' ? wv * (pose === 'talk' ? 1 : .3) : 0)); a.el.rotation.set(o[2], 0, i || pose === 'cheer' ? s * wv : 0); });
    feet.forEach((f, i) => { const s = i ? 1 : -1; f.position.z = .03 + s * -sw * .075; f.position.y = .012 + Math.max(0, Math.cos(stepPh) * s) * .035 * w; f.visible = pose !== 'sit' && pose !== 'look'; });
    head.rotation.set(J[2] + Math.sin(t * .9) * .025, J[3] + Math.sin(t * .6) * .07, Math.sin(t * .75) * .025); const hop = pose === 'cheer' ? Math.abs(Math.sin(t * 4.5)) * .12 : 0;
    body.position.y = hop + Math.abs(sw) * .018; body.rotation.set(J[4], 0, sw * .035); body.scale.set(1, 1 + br * .6, 1); eyes.scale.y = t % 3.7 > 3.58 ? .12 : 1;
    const cap = place === 7, gh = place === 8; hair.scale.setScalar(cap || gh ? .93 : 1);
    for (const q of kit) { const u = q.userData, on = u.places.includes(place) ? 1 : 0; u.k += (on - u.k) * kf; q.visible = u.k > .03; const v = u.k; q.scale.setScalar(v < .99 ? v * (1 + .35 * Math.sin(v * Math.PI)) : 1); }
  } };
}
export function buggy(S, mat) { // faces +z
  const p = new Pile(), g = new T.Group();
  p.add(rbox(.44, .1, .86, .07), C.wall, M(0, .17, 0)); p.add(rbox(.42, .1, .27, .05), C.wall, M(0, .25, .29)); p.add(rbox(.44, .12, .13, .04), C.wall, M(0, .27, -.36)); p.add(rbox(.36, .02, .4, .02), C.dark, M(0, .226, -.05));
  p.add(rbox(.32, .07, .18, .03), '#e9dcc0', M(0, .25, -.14)); p.add(rbox(.32, .2, .05, .02), '#e9dcc0', M(0, .36, -.25, 0, 1, -.14));
  for (const s of [-1, 1]) { p.add(rod(V(s * .19, .29, .17), V(s * .17, .5, .09), .011), C.white); p.add(tube([V(s * .19, .27, -.3), V(s * .185, .56, -.31), V(s * .14, .62, -.31), V(0, .63, -.31)], .015, 14, 8), C.white); p.add(cyl(.042, .042, .03, 20), C.line, M(s * .14, .25, .43, 0, 1, HP)); p.add(new T.TorusGeometry(.043, .007, 8, 20), C.steel, M(s * .14, .25, .444)); p.add(box(.06, .025, .01), C.tomato, M(s * .16, .27, -.428)); p.add(rbox(.03, .03, .5, .01), C.dark, M(s * .235, .13, 0)); }
  p.add(rod(V(-.17, .5, .09), V(.17, .5, .09), .011), C.white); for (let i = 0; i < 5; i++) p.add(box(.016, .05, .01), C.dark, M(-.06 + i * .03, .25, .43)); p.add(new T.TorusGeometry(.05, .009, 8, 22), C.dark, M(0, .36, .05, 0, 1, -.9)); p.add(rod(V(0, .27, .12), V(0, .355, .055), .009), C.dark);
  p.add(new T.TorusGeometry(.075, .032, 10, 24), C.rubber, M(0, .31, -.46)); p.add(cyl(.045, .045, .03, 16), C.line, M(0, .31, -.46, 0, 1, HP)); g.add(p.mesh(mat));
  const w = []; for (const x of [-1, 1]) for (const z of [-1, 1]) { const q = new Pile(); q.add(new T.TorusGeometry(.075, .034, 12, 26), C.rubber, M(0, 0, 0, HP)); q.add(cyl(.054, .054, .06, 18), C.line, M(0, 0, 0, 0, 1, 0, HP)); for (let i = 0; i < 5; i++) q.add(box(.066, .02, .02), C.dark, M(0, Math.sin(i * 1.257) * .03, Math.cos(i * 1.257) * .03)); const m = q.mesh(mat); m.position.set(x * .225, .105, z * .28); g.add(m); w.push(m); }
  const beam = new T.Group(); for (const s of [-1, 1]) { const c = new T.ConeGeometry(.3, 1.5, 24, 1, true); c.translate(0, -.75, 0); c.rotateX(-HP); const m = new T.Mesh(c, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { k: { value: 0 } }, vertexShader: 'varying float d;void main(){d=position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float k;varying float d;void main(){float a=(1.-smoothstep(0.,1.5,d));gl_FragColor=vec4(1.,.95,.74,a*a*.42*k);}' })); m.position.set(s * .14, .25, .44); m.renderOrder = 7; beam.add(m); } g.add(beam);
  S.add(g); return { g, wheels: w, light(k) { beam.visible = k > .02; beam.children.forEach(m => m.material.uniforms.k.value = k); } };
}
