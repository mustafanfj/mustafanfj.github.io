// Where one of his machines looks, the world turns into its answer: healthy is green, trouble lights up.
import { T, C } from './kit.js?v=c03d6e00';
import { UI } from './mind.js?v=c03d6e00';
const KIND = { leaf: 1, leaf2: 1, leaf3: 1, pink: 1, rose: 1, amber: 1, lilac: 1, tomato: 1, sick: 2, bleach: 2, sand: 0, sand2: 0, wet: 0, bed: 0, cut: 0, cut2: 0, soil: 0, road: 0 };
export function lens({ S, r, cam, pal }) {
  const o = new T.Vector3(), U = { o: { value: o }, R: { value: 0 }, t: { value: 0 }, pal: { value: pal } }, over = new T.ShaderMaterial({ side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, uniforms: U,
    vertexShader: `attribute float kind;attribute vec4 info8;uniform sampler2D pal;varying vec3 w;varying vec3 n;varying float k;void main(){vec4 p=vec4(position,1.);vec3 q=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;q=mat3(instanceMatrix)*q;
#endif
vec4 a=modelMatrix*p;w=a.xyz;n=mat3(modelMatrix)*q;k=info8.y>.002?texelFetch(pal,ivec2(int(info8.x*255.+.5),0),0).a:kind;gl_Position=projectionMatrix*viewMatrix*a;}`,
    fragmentShader: `uniform vec3 o;uniform float R,t;varying vec3 w;varying vec3 n;varying float k;void main(){float d=distance(w,o);if(d>R)discard;float up=.62+.38*clamp(.5+.5*normalize(n).y+.25*normalize(n).z,0.,1.);
vec3 c=k>1.5?mix(vec3(1.,.30,.25),vec3(1.,.62,.42),.5+.5*sin(t*4.2)):k>.5?vec3(.24,.84,.60):k<-.5?vec3(.40,.47,.62):vec3(.085,.13,.20);c*=up;float e=smoothstep(R-.045,R-.012,d);gl_FragColor=vec4(mix(c*1.25,vec3(1.,1.15,1.08),e),1.);}` });
  // the circle is small: whatever does not reach into it is left out of this second drawing
  const off = [], bc = new T.Vector3(), near = (g, o, R) => { for (const m of g.children) { if (!m.visible) continue; if (m.isMesh && !m.children.length) { if (m.isInstancedMesh) { if (m.userData.wide) off.push(m); continue; } const G = m.geometry; if (!G.boundingSphere) G.computeBoundingSphere(); const e = m.matrixWorld.elements; bc.copy(G.boundingSphere.center).applyMatrix4(m.matrixWorld); const k = Math.sqrt(Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], e[4] * e[4] + e[5] * e[5] + e[6] * e[6], e[8] * e[8] + e[9] * e[9] + e[10] * e[10])), d = G.boundingSphere.radius * k + R; if (bc.distanceToSquared(o) > d * d) off.push(m); } else if (m.children.length) near(m, o, R); } };
  const cone = new T.Mesh(new T.ConeGeometry(1, 1, 40, 1, true).translate(0, -.5, 0).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { a: { value: 0 } }, vertexShader: 'varying float z;void main(){z=position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float a;varying float z;void main(){gl_FragColor=vec4(.80,1.,.92,a*(1.-z*.72));}' })); cone.renderOrder = 8; cone.visible = false; S.add(cone);
  // which pixels of a photograph belong to one coral (red), which of those have lost their colour (green), and all that is pale anywhere (blue)
  const UF = { o: { value: new T.Vector3() }, R: { value: 1 }, pal: { value: pal } }, plain = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: UF, vertexShader: over.vertexShader, fragmentShader: 'uniform vec3 o;uniform float R;varying vec3 w;varying vec3 n;varying float k;void main(){float i=distance(w.xz,o.xz)<R&&k>.5?1.:0.;gl_FragColor=vec4(i,k>1.5?i:0.,k>1.5?1.:0.,1.);}' });
  return {
    flat(eye, rt, at, R) { UF.o.value.copy(at); UF.R.value = R; S.overrideMaterial = plain; r.setRenderTarget(rt); r.setClearColor(0, 1); r.clear(); r.render(S, eye); S.overrideMaterial = null; r.setRenderTarget(null); r.setClearColor(0, 0); },
    mark() { // sort every surface once: ground, living, in trouble, or something else
      const names = Object.keys(C), P = names.map(n => new T.Color(C[n])), memo = new Map();
      S.traverse(m => { if ((m.isSprite || m.material?.transparent) && !(m.layers.mask & 4)) m.layers.set(1); if (!m.isMesh || m.userData.kind || m.geometry.attributes.kind || m.geometry.userData.kind) return; const a = m.geometry.attributes.color, N = m.geometry.attributes.position.count, q = new Int8Array(N).fill(-1); if (a && !m.isInstancedMesh) for (let i = 0; i < N; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), key = (x * 63 | 0) << 12 | (y * 63 | 0) << 6 | (z * 63 | 0); let b = memo.get(key); if (b === undefined) { let d = 9; P.forEach((p, j) => { const e = (p.r - x) ** 2 + (p.g - y) ** 2 + (p.b - z) ** 2; if (e < d) { d = e; b = KIND[names[j]] ?? -1; } }); memo.set(key, b); } q[i] = b; } m.geometry.setAttribute('kind', new T.BufferAttribute(new Float32Array(q), 1)); });
      cam.layers.enable(1);
    },
    pre(g) { const R = g.R; cone.visible = R > .03; if (cone.visible) { cone.position.copy(g.from); cone.lookAt(g.o); const L = g.from.distanceTo(g.o); cone.scale.set(R * .92, R * .92, L); cone.material.uniforms.a.value = .34 * Math.min(1, R / g.max); } },
    over(g, t) { const R = g.R; if (R < .03) return; o.copy(g.o); U.R.value = R; U.t.value = t; const a = r.autoClear, sh = r.shadowMap.needsUpdate; r.shadowMap.needsUpdate = false; r.autoClear = false; cam.layers.set(0); S.overrideMaterial = over; const e = S.environment; off.length = 0; near(S, o, R); for (const m of off) m.visible = false; r.render(S, cam); for (const m of off) m.visible = true; S.overrideMaterial = null; S.environment = e; cam.layers.enable(1); r.autoClear = a; r.shadowMap.needsUpdate = sh; },
    ui() { if (!UI.some(q => q.visible && (!q.parent || q.parent.visible !== false))) return; const a = r.autoClear, tm = r.toneMapping; r.setRenderTarget(null); r.toneMapping = 0; r.autoClear = false; r.clearDepth(); cam.layers.set(2); r.render(S, cam); cam.layers.set(0); cam.layers.enable(1); r.autoClear = a; r.toneMapping = tm; }
  };
}
