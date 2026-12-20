// How the world catches light: shade where things meet, wind ripples in the sand, light moving on the seabed, water with a shore.
import { T, C } from './kit.js';
export function look({ r, S, X0, X1, Z0, Z1, SEA, small }) {
  const W = X1 - X0, D = Z1 - Z0, pad = .4, U = { tH: { value: null }, rc: { value: new T.Vector4(X0 - pad, Z0 - pad, 1 / (W + pad * 2), 1 / (D + pad * 2)) }, t: { value: 0 }, sea: { value: SEA }, sand: { value: new T.Color(C.sand) }, sand2: { value: new T.Color(C.sand2) }, bed: { value: new T.Color(C.bed) }, lit: { value: new T.Color(1, 1, 1) }, skyc: { value: new T.Color(1, 1, 1) }, nt: { value: 0 }, on: { value: 1 }, fine: { value: 1 }, sunv: { value: new T.Vector3(0, 1, 0) } };
  const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;
  const patch = m => { const old = m.onBeforeCompile; m.onBeforeCompile = (q, rr) => { old?.call(m, q, rr); Object.assign(q.uniforms, { lkH: U.tH, lkR: U.rc, lkT: U.t, lkS: U.sea, lkA: U.sand, lkB: U.sand2, lkC: U.bed, lkK: U.skyc, lkN: U.nt, lkO: U.on, lkF1: U.fine, lkD: { value: new T.Color(C.cut) }, lkE: { value: new T.Color(C.cut2) }, lkF: { value: new T.Color(C.wet) } });
    q.vertexShader = 'varying vec3 lkP;\n' + q.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 lkW=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nlkW=instanceMatrix*lkW;\n#endif\nlkP=(modelMatrix*lkW).xyz;');
    q.fragmentShader = `varying vec3 lkP;uniform sampler2D lkH;uniform vec4 lkR;uniform float lkT,lkS,lkN,lkO,lkF1;uniform vec3 lkA,lkB,lkC,lkK,lkD,lkE,lkF;${NOISE}
float lkCau(vec2 p,float t){p=mod(p*2.6,6.28318)-250.;vec2 i=p;float c=1.;for(int n=0;n<4;n++){float q=t*(1.-3.5/float(n+1));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)/.005),p.y/(cos(i.y+q)/.005)));}c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}
` + q.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
float lkM=0.;
#ifdef USE_COLOR
{ float a=min(distance(vColor.rgb,lkA),distance(vColor.rgb,lkB));lkM=(1.-smoothstep(.05,.13,a))*smoothstep(lkS-.02,lkS+.12,lkP.y)*lkO;
if(lkM>.01){ vec2 p=lkP.xz;float wr=ns(p*1.1)*5.+ns(p*2.7+7.)*1.6,ph=(p.x*.42+p.y*.9)*46.+wr*2.4,fw=fwidth(ph);float am=lkM*smoothstep(.38,.72,ns(p*.8+3.))*(1.-smoothstep(1.,2.6,fw))*.34;vec3 dv=normalize((viewMatrix*vec4(.42,0.,.9,0.)).xyz);normal=normalize(normal+dv*cos(ph)*am); } }
#endif`).replace('#include <opaque_fragment>', `{ vec2 u=(lkP.xz-lkR.xy)*lkR.zw;vec4 h=texture2D(lkH,u);float o1=clamp((h.r-lkP.y)*5.5,0.,1.),o2=clamp((h.g-lkP.y)*1.5,0.,1.);float oc=(o1*.42+o2*.42)*lkO;outgoingLight*=mix(vec3(1.),vec3(.50,.43,.42),oc);
float fr=pow(1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),3.);outgoingLight+=mix(lkK,outgoingLight*1.4,.6)*fr*.11*(1.-oc)*(1.-lkN*.75)*lkO;
float gr=h21(floor(lkP.xz*210.)+floor(lkP.y*210.)*7.3);outgoingLight*=1.+(gr-.5)*.045*lkM;

#ifdef USE_COLOR
{ float ck=(1.-smoothstep(.03,.09,min(distance(vColor.rgb,lkD),min(distance(vColor.rgb,lkE),distance(vColor.rgb,lkF)))))*smoothstep(.75,.35,abs(inverseTransformDirection(normal,viewMatrix).y))*lkO;if(ck>.01){float yy=lkP.y+(ns(vec2(lkP.x+lkP.z,0.)*.55)-.5)*.5+(ns(vec2((lkP.x-lkP.z)*2.6,lkP.y*3.))-.5)*.05,l=yy*5.5,b=floor(l),e=fract(l);float v=mix(h21(vec2(b,3.)),h21(vec2(b+1.,3.)),smoothstep(.82,1.,e));outgoingLight*=mix(vec3(1.),mix(vec3(.74,.68,.62),vec3(1.12,1.08,1.0),v),ck*.8);} }
#endif
float dp=lkS-lkP.y;if(dp>.03&&lkF1>.5){float k=smoothstep(.03,.3,dp)*lkO;float c=lkCau(lkP.xz*.9+lkP.y*.5,lkT*.55)+.6*lkCau(lkP.zx*1.3+4.,lkT*.42+2.);outgoingLight=outgoingLight*mix(vec3(1.),vec3(.80,.97,.97),k*min(1.,dp))+outgoingLight*c*k*(.62-.42*lkN)*max(0.,normal.y*.5+.75);} }
#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'look' + (old ? 1 : 0); m.needsUpdate = true; return m; };
  // a map of heights seen from above, kept sharp in blue and softened twice in red and green
  function bake(list) { const w = small ? 768 : 1152, h = Math.round(w * (D + pad * 2) / (W + pad * 2)), rt = () => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: true, minFilter: T.LinearFilter, magFilter: T.LinearFilter }), a = rt(), b = rt(), c = rt(), cam = new T.OrthographicCamera(-W / 2 - pad, W / 2 + pad, D / 2 + pad, -D / 2 - pad, .1, 20); cam.position.set((X0 + X1) / 2, 9, (Z0 + Z1) / 2); cam.up.set(0, 0, -1); cam.lookAt((X0 + X1) / 2, 0, (Z0 + Z1) / 2); cam.updateMatrixWorld();
    const hm = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: 'varying float y;void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\nvec4 q=modelMatrix*p;y=q.y;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: 'varying float y;void main(){gl_FragColor=vec4(y,y,y,1.);}' }), was = new Map(); S.traverse(m => { if (m !== S && m.parent === S) { was.set(m, m.visible); m.visible = list.includes(m); } });
    const cc = new T.Color(), ca = r.getClearAlpha(); r.getClearColor(cc); r.setClearColor(new T.Color(-1.2, -1.2, -1.2), 1); const sh = r.shadowMap.enabled; r.shadowMap.enabled = false; S.overrideMaterial = hm; r.setRenderTarget(a); r.clear(); r.render(S, cam); S.overrideMaterial = null; was.forEach((v, m) => m.visible = v);
    const qs = new T.Scene(), qm = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { s: { value: null }, d: { value: new T.Vector2() }, a: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D s;uniform vec2 d;void main(){float r=0.,g=0.,k=0.;for(int i=-9;i<=9;i++){float f=float(i)/9.,w=exp(-f*f*2.6);r+=min(texture2D(s,u+d*f*.16).r,1.6)*w;g+=min(texture2D(s,u+d*f*.62).g,1.1)*w;k+=w;}gl_FragColor=vec4(r/k,g/k,texture2D(s,u).b,1.);}' }); qs.add(new T.Mesh(new T.PlaneGeometry(2, 2), qm)); const qc = new T.Camera();
    for (let i = 0; i < 2; i++) { qm.uniforms.s.value = (i ? c : a).texture; qm.uniforms.d.value.set(U.rc.value.z, 0); r.setRenderTarget(b); r.render(qs, qc); qm.uniforms.s.value = b.texture; qm.uniforms.d.value.set(0, U.rc.value.w); r.setRenderTarget(c); r.render(qs, qc); } // twice, so no square edges
    r.setRenderTarget(null); r.setClearColor(cc, ca); r.shadowMap.enabled = sh; a.dispose(); b.dispose(); c.texture.generateMipmaps = false; U.tH.value = c.texture; }
  const water = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 p;varying vec3 v;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;v=cameraPosition-q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `varying vec3 p;varying vec3 v;uniform sampler2D tH;uniform vec4 rc;uniform float t,sea,nt;uniform vec3 lit,skyc,sunv;${NOISE}
void main(){vec2 u=(p.xz-rc.xy)*rc.zw;float d=sea-texture2D(tH,u).b;vec2 q=p.xz;float e=.04;vec2 a=q*3.1+vec2(t*.22,-t*.16),b=q*6.3+vec2(-t*.3,t*.21);float n0=ns(a)+.5*ns(b),nx=ns(a+vec2(e*3.1,0.))+.5*ns(b+vec2(e*6.3,0.)),nz=ns(a+vec2(0.,e*3.1))+.5*ns(b+vec2(0.,e*6.3));vec3 n=normalize(vec3((n0-nx)*.55/e*.16,1.,(n0-nz)*.55/e*.16)),V=normalize(v);
float f=pow(1.-max(dot(n,V),0.),4.);vec3 deep=vec3(.030,.245,.270),sh=vec3(.165,.530,.500);float k=smoothstep(0.,1.15,d);vec3 c=mix(sh,deep,k)*lit;float al=mix(.20,.56,k);c=mix(c,skyc,f*.65);al=mix(al,.92,f*.65);
float sp=pow(max(dot(reflect(-V,n),normalize(sunv)),0.),140.);c+=lit*sp*.9;al=min(1.,al+sp*.8);
float w=ns(q*9.+t*.25)*.5+ns(q*22.-t*.3)*.5,l=d+(w-.5)*.07;float fo=(1.-smoothstep(.012,.05,l))*.85+smoothstep(.55,.9,sin(d*52.-t*1.25+w*3.))*(1.-smoothstep(.03,.17,d))*.45;fo*=step(.0,d);c=mix(c,vec3(.97,.98,.95)*lit,fo*(1.-nt*.45));al=max(al,fo*.9);gl_FragColor=vec4(c,al);
#include <colorspace_fragment>
}` });
  return { U, patch, bake, water };
}
