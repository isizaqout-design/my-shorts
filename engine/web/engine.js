// Cartoon short engine: flat 2D cartoon cards in a toon-shaded 3D world with ink outlines, depth of field,
// colour grade and a 2D overlay (captions, phone UI, subscribe bar). Pure function of the frame number.
// Story modules (stories/<slug>/story.js) export: TOTAL, build(E), frame(E, f) -> { cam, dof, light, flash }.
import * as THREE from "./three.module.js";

export const W = 1080, H = 1920;
export { THREE };

const canvas = document.getElementById("c");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 600);
scene.add(camera);

// ---------------- toon materials ----------------
const grad = (() => {
  const d = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const texCache = new Map();
/** painted canvas texture, cached by key */
export const tex = (key, w, h, draw, rx = 1, ry = 1) => {
  const k = key + "|" + rx + "|" + ry;
  if (texCache.has(k)) return texCache.get(k);
  let base = texCache.get(key + "|base");
  if (!base) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d"); draw(g, rng(hash(key)), w, h);
    base = c; texCache.set(key + "|base", c);
  }
  const t = new THREE.CanvasTexture(base);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  texCache.set(k, t); return t;
};
export const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
export const rng = (seed) => { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x6d2b79f5 >>> 0) / 4294967296); };

const matCache = new Map();
/** toon material from a colour or a texture; opts.emissive for lamps/screens */
export const mat = (c, opts = {}) => {
  const key = (typeof c === "string" ? c : c.uuid) + JSON.stringify(opts);
  if (matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshToonMaterial({ gradientMap: grad, side: opts.side ?? THREE.FrontSide });
  if (typeof c === "string") m.color.set(c); else { m.map = c; if (opts.tint) m.color.set(opts.tint); }
  if (opts.emissive) { m.emissive.set(opts.emissive); m.emissiveIntensity = opts.ei ?? 1; if (opts.emap) m.emissiveMap = opts.emap; }
  if (opts.transparent) { m.transparent = true; m.opacity = opts.opacity ?? 1; }
  if (opts.noink) m.userData.noink = true;
  matCache.set(key, m); return m;
};

const add = (o, parent) => { (parent || scene).add(o); return o; };
const shadowed = (m, cast = true) => { m.castShadow = cast; m.receiveShadow = true; return m; };
/** box with its base at y (x, y, z = bottom centre) */
export const box = (w, h, d, m, x = 0, y = 0, z = 0, ry = 0, parent) => {
  const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0);
  const o = shadowed(new THREE.Mesh(g, m)); o.position.set(x, y, z); o.rotation.y = ry; return add(o, parent);
};
export const cyl = (rt, rb, h, m, x = 0, y = 0, z = 0, seg = 24, parent) => {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg); g.translate(0, h / 2, 0);
  const o = shadowed(new THREE.Mesh(g, m)); o.position.set(x, y, z); return add(o, parent);
};
export const sphere = (r, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, parent) => {
  const o = shadowed(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), m)); o.position.set(x, y, z); o.scale.set(sx, sy, sz); return add(o, parent);
};
/** flat textured plane (posters, windows, screens); faces +z unless rotated */
export const plane = (w, h, m, x = 0, y = 0, z = 0, ry = 0, rx = 0, parent) => {
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0, "YXZ"); o.receiveShadow = true; return add(o, parent);
};
export const group = (x = 0, y = 0, z = 0, parent) => { const g = new THREE.Group(); g.position.set(x, y, z); return add(g, parent); };

// ---------------- lights ----------------
const hemi = add(new THREE.HemisphereLight(0xffffff, 0x444444, 0.6));
const amb = add(new THREE.AmbientLight(0xffffff, 0.2));
const sun = new THREE.DirectionalLight(0xffffff, 1.5);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
const sc = sun.shadow.camera; sc.left = -8; sc.right = 8; sc.top = 8; sc.bottom = -8; sc.near = 0.5; sc.far = 60;
add(sun); add(sun.target);
const points = [0, 1, 2, 3].map(() => { const p = new THREE.PointLight(0xffffff, 0, 6, 1.6); return add(p); });
/** light rig per shot: {sky, ground, hemi, amb, sun:{color,i,dir:[x,y,z],at:[x,y,z]}, points:[{color,i,pos,dist}], bg, fog:[near,far], tint} */
const applyLight = (L) => {
  hemi.color.set(L.sky ?? "#ffffff"); hemi.groundColor.set(L.ground ?? "#555555"); hemi.intensity = L.hemi ?? 0.6;
  amb.color.set(L.ambCol ?? "#ffffff"); amb.intensity = L.amb ?? 0.2;
  const s = L.sun ?? { i: 0 };
  sun.color.set(s.color ?? "#ffffff"); sun.intensity = s.i ?? 0;
  const at = s.at ?? [0, 0, 0], d = s.dir ?? [1, 2, 1], n = Math.hypot(...d);
  sun.target.position.set(...at); sun.position.set(at[0] + (d[0] / n) * 25, at[1] + (d[1] / n) * 25, at[2] + (d[2] / n) * 25);
  const sz = s.size ?? 8; sc.left = -sz; sc.right = sz; sc.top = sz; sc.bottom = -sz; sc.updateProjectionMatrix();
  points.forEach((p, i) => { const q = (L.points ?? [])[i]; p.intensity = q ? q.i : 0; if (q) { p.color.set(q.color); p.position.set(...q.pos); p.distance = q.dist ?? 6; p.decay = q.decay ?? 1.6; } });
  scene.background = new THREE.Color(L.bg ?? "#000000");
  scene.fog = L.fog ? new THREE.Fog(L.bg ?? "#000000", L.fog[0], L.fog[1]) : null;
  cardTint.set(L.tint ?? "#ffffff");
};

// ---------------- cards (2D characters / fx) ----------------
// design canvas 600 x 1000 for people (soles at y = 975); cards are drawn at 1.2x into 720 x 1200
const cardTint = new THREE.Color(1, 1, 1);
const cardGeo = (() => { const g = new THREE.PlaneGeometry(1, 1); g.translate(0, 0.5, 0); return g; })();
const cardTex = new Map(); // key -> {tex, used}
let cardFrame = 0;
const getCardTex = (key, cw, ch, draw, scale) => {
  let e = cardTex.get(key);
  if (!e) {
    const c = document.createElement("canvas"); c.width = Math.round(cw * scale); c.height = Math.round(ch * scale);
    const g = c.getContext("2d"); g.scale(scale, scale); draw(g);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
    e = { tex: t }; cardTex.set(key, e);
  }
  e.used = cardFrame;
  return e.tex;
};
const sweepCards = () => {
  if (cardTex.size < 160) return;
  for (const [k, e] of cardTex) if (e.used < cardFrame - 2) { e.tex.dispose(); cardTex.delete(k); }
};
const cardPool = [];
let cardUsed = 0;
const cardMesh = () => {
  if (cardUsed < cardPool.length) return cardPool[cardUsed++];
  const m = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.08, side: THREE.DoubleSide, fog: true });
  const o = new THREE.Mesh(cardGeo, m);
  o.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.5 });
  o.castShadow = true; o.userData.card = true; o.renderOrder = 1;
  scene.add(o); cardPool.push(o); cardUsed++; return o;
};
const camPos = new THREE.Vector3();
/** place a card: {key, cw, ch, draw(g), h (metres), x,y,z, yaw ('cam' | radians), shadow, tint, lit, scale, flip, rx, opacity} */
export const card = (c) => {
  const t = getCardTex(c.key, c.cw ?? 600, c.ch ?? 1000, c.draw, c.scale ?? 1.2);
  const o = cardMesh();
  o.visible = true;
  o.material.map = t; o.customDepthMaterial.map = t; o.material.needsUpdate = o.material.userData.lastMap !== t; o.material.userData.lastMap = t;
  o.customDepthMaterial.needsUpdate = true;
  o.material.color.copy(cardTint); if (c.tint) o.material.color.multiply(new THREE.Color(c.tint)); if (c.lit) o.material.color.multiplyScalar(c.lit);
  o.material.opacity = c.opacity ?? 1;
  o.material.depthWrite = (c.opacity ?? 1) > 0.95;
  o.castShadow = c.shadow !== false;
  const h = c.h, w = (h * (c.cw ?? 600)) / (c.ch ?? 1000);
  o.scale.set(c.flip ? -w : w, h, 1);
  o.position.set(c.x, c.y, c.z);
  const yaw = c.yaw === undefined || c.yaw === "cam" ? Math.atan2(camPos.x - c.x, camPos.z - c.z) : c.yaw;
  o.rotation.set(c.rx ?? 0, yaw, c.rz ?? 0, "YXZ");
  o.userData.noink = true;
  return o;
};

// ---------------- post: normal/depth, ink, DOF, grade, overlay ----------------
const rtOpts = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true };
const rtColor = new THREE.WebGLRenderTarget(W, H, { ...rtOpts, samples: 4 });
const rtND = new THREE.WebGLRenderTarget(W, H, { ...rtOpts, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtA = new THREE.WebGLRenderTarget(W, H, rtOpts);
const rtB = new THREE.WebGLRenderTarget(W, H, rtOpts);

const ndWorld = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; uniform float inkOn; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*0.5+0.5, vD*(inkOn>0.5?1.:-1.)); }`,
  uniforms: { inkOn: { value: 1 } }, side: THREE.DoubleSide,
});
const ndNoInk = ndWorld.clone(); ndNoInk.uniforms = { inkOn: { value: 0 } };
const ndCard = new THREE.ShaderMaterial({
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv = uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec2 vUv; varying float vD; uniform sampler2D map; void main(){ if(texture2D(map,vUv).a<0.5) discard; gl_FragColor = vec4(0.5,0.5,1.,-vD); }`,
  uniforms: { map: { value: null } }, side: THREE.DoubleSide,
});
const ndCardMats = new Map();

const fsQuad = (() => {
  const s = new THREE.Scene(), c = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null); s.add(m);
  return (material, target) => { m.material = material; renderer.setRenderTarget(target); renderer.render(s, c); };
})();
const res = new THREE.Vector2(W, H);
const inkMat = new THREE.ShaderMaterial({
  uniforms: { tC: { value: null }, tN: { value: null }, res: { value: res }, rad: { value: 2.4 }, inkCol: { value: new THREE.Color("#0a090c") }, far: { value: 60 }, amt: { value: 1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `varying vec2 vUv; uniform sampler2D tC,tN; uniform vec2 res; uniform float rad,far,amt; uniform vec3 inkCol;
  void main(){
    vec4 c = texture2D(tC,vUv); vec4 nd = texture2D(tN,vUv);
    float dc = nd.a;
    float e = 0.;
    if(dc>0. && dc<500.){
      vec3 nc = nd.rgb*2.-1.;
      for(int i=0;i<8;i++){
        float a = float(i)*0.785398;
        vec2 o = vec2(cos(a),sin(a))*rad/res;
        vec4 q = texture2D(tN, vUv+o);
        if(q.a<0.) continue;
        float dq = q.a==0. ? 1000. : q.a;
        if(dq - dc > max(0.035*dc, 0.04)) e = max(e, 1.);
        else { vec3 nq = q.rgb*2.-1.; float k = dot(nc,nq); if(k<0.8) e = max(e, smoothstep(0.8,0.55,k)); }
      }
      e *= 1. - smoothstep(far*0.5, far, dc);
    }
    gl_FragColor = vec4(mix(c.rgb, inkCol, e*amt), 1.);
  }`,
});
const dofMat = new THREE.ShaderMaterial({
  uniforms: { tC: { value: null }, tN: { value: null }, res: { value: res }, focus: { value: 3 }, cInf: { value: 0 }, maxC: { value: 22 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `varying vec2 vUv; uniform sampler2D tC,tN; uniform vec2 res; uniform float focus,cInf,maxC;
  float D(vec2 uv){ float a = abs(texture2D(tN,uv).a); return a==0.?1000.:a; }
  float coc(float d){ return min(maxC, cInf*abs(1.-focus/d)); }
  void main(){
    vec3 c0 = texture2D(tC,vUv).rgb; float d0 = D(vUv); float r0 = coc(d0);
    if(cInf<0.01 || r0<0.6){ gl_FragColor=vec4(c0,1.); return; }
    vec3 acc = c0; float wsum = 1.;
    for(int i=1;i<48;i++){
      float fi = float(i); float rr = sqrt(fi/48.)*r0; float a = fi*2.39996;
      vec2 uv = vUv + vec2(cos(a),sin(a))*rr/res;
      float dq = D(uv); float rq = coc(dq);
      float w = (dq < d0 - 0.05) ? step(rr, rq) : 1.;
      acc += texture2D(tC,uv).rgb*w; wsum += w;
    }
    gl_FragColor = vec4(acc/wsum,1.);
  }`,
});
const overlayCanvas = document.createElement("canvas"); overlayCanvas.width = W; overlayCanvas.height = H;
export const overlay = overlayCanvas.getContext("2d");
const overlayTex = new THREE.CanvasTexture(overlayCanvas); overlayTex.colorSpace = THREE.SRGBColorSpace;
/** true = overlay colours are shown exactly as drawn (opt-in per story; older stories were tuned with the darker decode) */
export const overlayRaw = (on) => { overlayTex.colorSpace = on ? THREE.NoColorSpace : THREE.SRGBColorSpace; overlayTex.needsUpdate = true; };
const finalMat = new THREE.ShaderMaterial({
  uniforms: { tC: { value: null }, tO: { value: overlayTex }, sat: { value: 1.08 }, gain: { value: new THREE.Vector3(1, 1, 1) }, lift: { value: new THREE.Vector3(0, 0, 0) },
    vig: { value: 0.28 }, flash: { value: 0 }, flashCol: { value: new THREE.Color(1, 1, 1) }, fade: { value: 0 },
    ir: { value: 0 }, fish: { value: 0 }, zoom: { value: new THREE.Vector3(0.5, 0.5, 1) }, seed: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `varying vec2 vUv; uniform sampler2D tC,tO; uniform float sat,vig,flash,fade,ir,fish,seed; uniform vec3 gain,lift,flashCol,zoom;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + seed*7.31) * 43758.5453); }
  vec3 toS(vec3 c){ return mix(c*12.92, 1.055*pow(max(c,0.),vec3(1./2.4))-0.055, step(0.0031308,c)); }
  void main(){
    vec2 q0 = vUv - 0.5; vec2 qa = q0*vec2(0.5625,1.); float r2 = dot(qa,qa);
    vec2 uv = zoom.xy + (q0*(1. + fish*r2*2.2))/zoom.z;
    vec3 c = texture2D(tC,uv).rgb;
    if (uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) c = vec3(0.);
    c = c*gain + lift;
    if (ir > 0.5) {
      float l0 = dot(c, vec3(.3,.59,.11));
      l0 = pow(clamp(l0*1.9,0.,1.), 0.8);
      l0 += (hash(floor(vUv*vec2(540.,960.))) - 0.5)*0.09;
      l0 *= 0.93 + 0.07*sin(vUv.y*960.*3.1416);
      c = vec3(l0)*vec3(0.92,1.0,0.94);
      c *= 1. - 0.75*smoothstep(0.12, 0.42, r2*1.4);
    }
    float l = dot(c, vec3(.2126,.7152,.0722)); c = mix(vec3(l), c, sat);
    vec2 q = vUv-0.5; q.x *= 0.62; c *= 1. - vig*smoothstep(0.18, 0.62, length(q));
    c = toS(clamp(c,0.,1.));
    c = mix(c, flashCol, flash); c = mix(c, vec3(0.), fade);
    vec4 o = texture2D(tO,vUv); c = c*(1.-o.a) + o.rgb;
    gl_FragColor = vec4(c,1.);
  }`,
});
finalMat.uniforms.tO.value.premultiplyAlpha = true;

// ---------------- frame ----------------
let story = null;
export const E = { THREE, scene, camera, renderer, W, H, tex, mat, box, cyl, sphere, plane, group, card, overlay, rng, hash };
export const setStory = async (s) => { story = s; await s.build(E); };

const look = new THREE.Vector3();
export const renderFrame = (f) => {
  cardFrame = f; cardUsed = 0;
  overlay.setTransform(1, 0, 0, 1, 0, 0); overlay.clearRect(0, 0, W, H);
  const st = story.frame(E, f);
  // camera
  const c = st.cam;
  camera.position.set(...c.pos); camPos.copy(camera.position);
  camera.fov = c.fov ?? 40; camera.updateProjectionMatrix();
  look.set(...c.look); camera.up.set(0, 1, 0);
  camera.lookAt(look);
  if (c.roll) camera.rotateZ(c.roll);
  applyLight(st.light);
  story.place(E, f, st);
  for (let i = cardUsed; i < cardPool.length; i++) cardPool[i].visible = false;
  // 1. colour
  renderer.setRenderTarget(rtColor); renderer.clear(); renderer.render(scene, camera);
  // 2. normal/depth
  const saved = [], fog = scene.fog, bg = scene.background, shadowOn = renderer.shadowMap.enabled;
  scene.fog = null; scene.background = null; renderer.shadowMap.enabled = false;
  scene.traverse((o) => {
    if (!o.isMesh || !o.visible) return;
    saved.push([o, o.material]);
    if (o.userData.card) {
      const t = o.material.map; let m = ndCardMats.get(t);
      if (!m) { m = ndCard.clone(); m.uniforms = { map: { value: t } }; ndCardMats.set(t, m); }
      o.material = m;
    } else if (o.userData.noInk || o.material.userData?.noink || o.userData.skipND) {
      if (o.userData.skipND || o.material.transparent) { o.visible = false; saved[saved.length - 1].push(true); } else o.material = ndNoInk;
    } else o.material = ndWorld;
  });
  renderer.setClearColor(0x000000, 0); renderer.setRenderTarget(rtND); renderer.clear(); renderer.render(scene, camera);
  for (const s of saved) { s[0].material = s[1]; if (s[2]) s[0].visible = true; }
  scene.fog = fog; scene.background = bg; renderer.shadowMap.enabled = shadowOn; renderer.setClearColor(0x000000, 1);
  if (ndCardMats.size > 300) { for (const m of ndCardMats.values()) m.dispose(); ndCardMats.clear(); }
  // 3. ink
  inkMat.uniforms.tC.value = rtColor.texture; inkMat.uniforms.tN.value = rtND.texture;
  inkMat.uniforms.amt.value = st.ink ?? 1; inkMat.uniforms.far.value = st.inkFar ?? 60;
  fsQuad(inkMat, rtA);
  // 4. DOF
  const d = st.dof ?? { cInf: 0 };
  dofMat.uniforms.tC.value = rtA.texture; dofMat.uniforms.tN.value = rtND.texture;
  dofMat.uniforms.focus.value = d.focus ?? 3; dofMat.uniforms.cInf.value = d.cInf ?? 0;
  fsQuad(dofMat, rtB);
  // 5. grade + overlay
  const g = st.grade ?? {};
  finalMat.uniforms.tC.value = rtB.texture;
  finalMat.uniforms.sat.value = g.sat ?? 1.08; finalMat.uniforms.vig.value = g.vig ?? 0.28;
  finalMat.uniforms.gain.value.set(...(g.gain ?? [1, 1, 1])); finalMat.uniforms.lift.value.set(...(g.lift ?? [0, 0, 0]));
  finalMat.uniforms.flash.value = st.flash ?? 0; finalMat.uniforms.fade.value = st.fade ?? 0;
  const cm = st.camfx ?? {};
  finalMat.uniforms.ir.value = cm.ir ? 1 : 0; finalMat.uniforms.fish.value = cm.fish ?? 0; finalMat.uniforms.seed.value = f % 97;
  finalMat.uniforms.zoom.value.set(cm.cx ?? 0.5, cm.cy ?? 0.5, cm.zoom ?? 1);
  overlayTex.needsUpdate = true;
  fsQuad(finalMat, null);
  sweepCards();
};
window.renderFrame = renderFrame;
window.snap = () => canvas.toDataURL("image/jpeg", 0.93);

/** canvas texture redrawn on demand (screens, clocks): returns {tex, set(key, draw)} — redraws only when key changes */
export const dynTex = (w, h) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d"), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  let last = null;
  return { tex: t, g, set(key, draw) { if (key === last) return; last = key; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); draw(g, w, h); t.needsUpdate = true; } };
};
E.dynTex = dynTex;
