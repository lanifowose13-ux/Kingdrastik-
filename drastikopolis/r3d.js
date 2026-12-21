import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';

// 3D renderer for the Drastikopolis simulation. It only reads the simulation globals defined in app.js.
const stage = document.getElementById('stage');
const glc = document.getElementById('gl');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, powerPreference: 'high-performance' }); } catch (e) { console.warn('WebGL unavailable, using 2D view', e); }
if (renderer) init();

function init() {
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, .5, 700);
  const target = new THREE.Vector3(64, 0, 42);
  camera.position.set(64, 62, 92);
  const controls = new OrbitControls(camera, glc);
  controls.target.copy(target); controls.enableDamping = true; controls.dampingFactor = .08;
  controls.maxPolarAngle = Math.PI * .485; controls.minDistance = 6; controls.maxDistance = 190;
  const W = W_, Hh = H_;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  // ---------- procedural textures ----------
  const rngT = (() => { let s = 12345; return () => (s = (s * 16807) % 2147483647) / 2147483647 })();
  function canvasTex(w, h, draw, repeat) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (repeat) t.repeat.set(repeat[0], repeat[1]); return t }
  function noise(g, w, h, n, a) { for (let i = 0; i < n; i++) { const v = Math.floor(rngT() * 255); g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + a + ')'; g.fillRect(rngT() * w, rngT() * h, 1 + rngT() * 2, 1 + rngT() * 2) } }
  const WIN = [[.14, .52], [.5, .52], [.82, .52], [.14, .22], [.5, .22], [.82, .22]];
  const wallTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#ece4d0'; g.fillRect(0, 0, w, h); noise(g, w, h, 2500, .07);
    g.strokeStyle = 'rgba(120,100,80,.18)'; g.lineWidth = 1; for (let y = 8; y < h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke() }
    g.fillStyle = 'rgba(110,90,70,.22)'; g.fillRect(0, h - 22, w, 22); // plinth
    WIN.forEach(([x, y]) => { const px = x * w - 16, py = (1 - y - .22) * h; g.fillStyle = '#fff6e0'; g.fillRect(px - 4, py - 4, 40, 50); g.fillStyle = '#2b3a52'; g.fillRect(px, py, 32, 42); g.fillStyle = 'rgba(180,210,240,.35)'; g.fillRect(px, py, 32, 14); g.fillStyle = '#fff6e0'; g.fillRect(px + 14, py, 3, 42); g.fillRect(px, py + 19, 32, 3) });
    g.fillStyle = '#5a3d28'; g.fillRect(w / 2 - 20, h - 70, 40, 70); g.fillStyle = '#c9a24a'; g.fillRect(w / 2 + 10, h - 38, 5, 5);
  });
  const winMask = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; WIN.forEach(([x, y]) => { g.fillRect(x * w - 16, (1 - y - .22) * h, 32, 42) }) });
  const roofTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#b8b8b8'; g.fillRect(0, 0, w, h); noise(g, w, h, 3000, .1);
    for (let r = 0; r < 8; r++) { const y = r * 32; for (let c = 0; c < 8; c++) { const x = c * 32 + (r % 2 ? 16 : 0); const v = 150 + Math.floor(rngT() * 70); g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; g.fillRect(x + 1, y + 1, 30, 30); g.strokeStyle = 'rgba(0,0,0,.35)'; g.strokeRect(x + .5, y + .5, 31, 31) } }
  }, [1, 1]);
  const grassTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#d0d0d0'; g.fillRect(0, 0, w, h); noise(g, w, h, 9000, .12);
    for (let i = 0; i < 900; i++) { const v = 150 + Math.floor(rngT() * 90); g.strokeStyle = 'rgba(' + v + ',' + v + ',' + v + ',.35)'; g.beginPath(); const x = rngT() * w, y = rngT() * h; g.moveTo(x, y); g.lineTo(x + rngT() * 4 - 2, y - 3 - rngT() * 4); g.stroke() }
  });

  // ---------- lights & sky ----------
  const hemi = new THREE.HemisphereLight(0xbfdcff, 0x4a5a3a, .7); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.2); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -80; sc.right = 80; sc.top = 60; sc.bottom = -60; sc.near = 1; sc.far = 400; sun.shadow.bias = -.0004;
  scene.add(sun); scene.add(sun.target); sun.target.position.copy(target);
  const moon = new THREE.DirectionalLight(0x6f8cff, .0); scene.add(moon);
  scene.fog = new THREE.Fog(0x9ad0f5, 120, 360);
  const starGeo = new THREE.BufferGeometry(); { const p = []; for (let i = 0; i < 700; i++) { const a = Math.random() * 6.283, b = Math.acos(Math.random() * .95 + .05); p.push(Math.sin(b) * Math.cos(a) * 420 + 64, Math.cos(b) * 420, Math.sin(b) * Math.sin(a) * 420 + 42) } starGeo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)) }
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, transparent: true, opacity: 0, fog: false })); scene.add(stars);

  // ---------- terrain ----------
  const N = W * Hh;
  const tPos = new Float32Array(N * 3), tCol = new Float32Array(N * 3), tTarget = new Float32Array(N);
  const idx = []; for (let j = 0; j < Hh - 1; j++) for (let i = 0; i < W - 1; i++) { const a = j * W + i; idx.push(a, a + W, a + 1, a + 1, a + W, a + W + 1) }
  for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) { const k = (j * W + i) * 3; tPos[k] = i; tPos[k + 1] = -3; tPos[k + 2] = j }
  const tGeo = new THREE.BufferGeometry(); tGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3)); tGeo.setAttribute('color', new THREE.BufferAttribute(tCol, 3)); tGeo.setIndex(idx); { const uv = new Float32Array(N * 2); for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) { uv[(j * W + i) * 2] = i * .35; uv[(j * W + i) * 2 + 1] = j * .35 } tGeo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)) }
  const terrain3 = new THREE.Mesh(tGeo, new THREE.MeshStandardMaterial({ vertexColors: true, map: grassTex, roughness: .95, metalness: 0 }));
  terrain3.receiveShadow = true; scene.add(terrain3);
  let RMs = new Float32Array(N);
  const col = new THREE.Color();
  function palette(h, f) {
    if (h < .2) col.set(0x0d3b57); else if (h < .28) col.set(0x15506e); else if (h < .36) col.set(0x1f6f90);
    else if (h < .4) col.set(0xd6c58a);
    else if (h < .62) { const v = hash(h * 913, h * 71); col.set(v < .33 ? 0x5f9a45 : v < .66 ? 0x6aa64d : 0x588f3f) }
    else if (h < .76) col.set(0x497f39); else col.set(0x8b8b80);
    if (f > .5) col.lerp(new THREE.Color(0x7fae5a), .35);
    col.multiplyScalar(1.28); return col;
  }
  function elev(i, j) {
    const h = H[j][i];
    let y = h < .36 ? (h - .36) * 7 : Math.pow((h - .36) / .5, 1.15) * 3.4;
    const f = RMs[j * W + i]; if (f > 0) y = lerp(y, .42, f);
    return y;
  }
  let lastTV = -1, terrainAnim = 0, firstDone = false, htDirty = true;
  function refreshTerrain() {
    // smooth the built-up mask
    const m = new Float32Array(N);
    for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) { let s = 0, c = 0; for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) { const x = i + di, y = j + dj; if (x < 0 || y < 0 || x >= W || y >= Hh) continue; s += RM[y * W + x]; c++ } m[j * W + i] = s / c > .45 ? 1 : s / c * 2.2 }
    RMs = m;
    for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) { const k = j * W + i; tTarget[k] = elev(i, j); const c = palette(H[j][i], RMs[k]); tCol[k * 3] = c.r; tCol[k * 3 + 1] = c.g; tCol[k * 3 + 2] = c.b }
    tGeo.attributes.color.needsUpdate = true; if (!firstDone) { for (let k = 0; k < N; k++) tPos[k * 3 + 1] = tTarget[k]; tGeo.attributes.position.needsUpdate = true; tGeo.computeVertexNormals(); firstDone = true; htDirty = true } else terrainAnim = 1.6; buildTrees();
  }
  function groundY(x, z) {
    const i = clamp(Math.floor(x), 0, W - 2), j = clamp(Math.floor(z), 0, Hh - 2), fx = x - i, fz = z - j;
    const y = k => tTarget[k], a = j * W + i;
    return lerp(lerp(y(a), y(a + 1), fx), lerp(y(a + W), y(a + W + 1), fx), fz);
  }
  // ---------- water (shader: waves, fresnel sky reflection, sun glint, depth colour, shore foam) ----------
  const hData = new Uint8Array(N * 4); const hTex = new THREE.DataTexture(hData, W, Hh, THREE.RGBAFormat); hTex.magFilter = hTex.minFilter = THREE.LinearFilter; hTex.needsUpdate = true;
  const wGeo = new THREE.PlaneGeometry(W * 3, Hh * 3, 150, 110); wGeo.rotateX(-Math.PI / 2);
  const wMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { time: { value: 0 }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color(1, .95, .8) }, skyCol: { value: new THREE.Color(0x9ad0f5) }, shallow: { value: new THREE.Color(0x55c9cf) }, deep: { value: new THREE.Color(0x1670a0) }, night: { value: 0 }, hTex: { value: hTex }, worldSize: { value: new THREE.Vector2(W, Hh) }, fogCol: { value: new THREE.Color() }, fogNear: { value: 100 }, fogFar: { value: 300 } },
    vertexShader: `uniform float time; varying vec3 vW; varying float vD;
      float wave(vec2 p){ return sin(p.x*.55+time*.9)*.07+sin(p.y*.43+time*.7)*.06+sin((p.x+p.y)*.9+time*1.4)*.03; }
      void main(){ vec4 w = modelMatrix*vec4(position,1.); w.y += wave(w.xz); vW = w.xyz; vec4 mv = viewMatrix*w; vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform float time,night,fogNear,fogFar; uniform vec3 sunDir,sunCol,skyCol,shallow,deep,fogCol; uniform sampler2D hTex; uniform vec2 worldSize; varying vec3 vW; varying float vD;
      vec2 grad(vec2 p){ float t=time; float dx=cos(p.x*.55+t*.9)*.55*.07+cos((p.x+p.y)*.9+t*1.4)*.9*.03+cos(p.x*2.3+p.y*1.7+t*1.9)*.02+cos(p.x*4.1-p.y*3.3+t*2.6)*.012;
        float dz=cos(p.y*.43+t*.7)*.43*.06+cos((p.x+p.y)*.9+t*1.4)*.9*.03+cos(p.x*2.3+p.y*1.7+t*1.9)*.014+cos(p.x*4.1-p.y*3.3+t*2.6)*-.01; return vec2(dx,dz); }
      void main(){
        vec2 uv = vW.xz/worldSize; float hs = texture2D(hTex, uv).r*7.-3.; float depth = clamp(-hs/2.2,0.,1.);
        vec2 g = grad(vW.xz)*7.; vec3 n = normalize(vec3(-g.x,1.,-g.y)); vec3 v = normalize(cameraPosition-vW);
        float fres = pow(1.-max(dot(n,v),0.),3.); vec3 base = mix(shallow,deep,smoothstep(0.,1.,depth)); base = mix(base, skyCol, fres*.65);
        vec3 r = reflect(-sunDir,n); float spec = pow(max(dot(r,v),0.),140.)*step(.01,sunDir.y);
        vec3 col = base*(1.-night*.8) + sunCol*spec*1.5*(1.-night);
        float foamBand = smoothstep(-.35,.02,hs)*(1.-smoothstep(.02,.22,hs)); float fn = sin(vW.x*1.7+vW.z*.9+time*1.1)*.5+.5; float foam = foamBand*(.45+.55*fn);
        col = mix(col, vec3(1.), foam*.75*(1.-night*.6));
        float a = mix(.5,.94,smoothstep(0.,.8,depth)); a = max(a, foam);
        float f = clamp((vD-fogNear)/(fogFar-fogNear),0.,1.); col = mix(col,fogCol,f);
        gl_FragColor = vec4(col,a); }`
  });
  const water = new THREE.Mesh(wGeo, wMat); water.position.set(W / 2, 0, Hh / 2); water.renderOrder = 1; scene.add(water);
  function updateHTex() { for (let k = 0; k < N; k++) { const v = clamp((tPos[k * 3 + 1] + 3) / 7, 0, 1) * 255; hData[k * 4] = v; hData[k * 4 + 1] = v; hData[k * 4 + 2] = v; hData[k * 4 + 3] = 255 } hTex.needsUpdate = true }

  // ---------- trees ----------
  const treeCone = new THREE.InstancedMesh(new THREE.ConeGeometry(.55, 1.7, 7), new THREE.MeshStandardMaterial({ color: 0x2c6a2e, roughness: .9 }), 3500);
  const treeTrunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.08, .1, .5, 5), new THREE.MeshStandardMaterial({ color: 0x5b4030 }), 3500);
  treeCone.castShadow = true; treeCone.frustumCulled = treeTrunk.frustumCulled = false; scene.add(treeCone); scene.add(treeTrunk);
  const dummy = new THREE.Object3D();
  function buildTrees() {
    let n = 0;
    for (let j = 1; j < Hh - 1; j++) for (let i = 1; i < W - 1; i++) {
      const h = H[j][i]; if (h < .42 || h > .78 || RMs[j * W + i] > 0 || DIST.some(d => Math.hypot(d.x - i, d.y - j) < (d.id === 'palace' ? 7 : 6))) continue;
      if (hash(i, j * 3) < (h > .62 ? .6 : .14) && n < 3500) {
        const x = i + hash(j, i) - .5, z = j + hash(i * 2, j) - .5, y = tTarget[j * W + i], s = .8 + hash(i + 5, j) * .7;
        dummy.position.set(x, y + .5 + .85 * s, z); dummy.scale.set(s, s, s); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); treeCone.setMatrixAt(n, dummy.matrix);
        dummy.position.set(x, y + .25 * s, z); dummy.updateMatrix(); treeTrunk.setMatrixAt(n, dummy.matrix); n++
      }
    }
    treeCone.count = n; treeTrunk.count = n; treeCone.instanceMatrix.needsUpdate = true; treeTrunk.instanceMatrix.needsUpdate = true;
  }

  // ---------- buildings, roads, zones ----------
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: wallTex, roughness: .85, emissive: 0xffc864, emissiveMap: winMask, emissiveIntensity: 0 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: roofTex, roughness: .75 });
  const walls = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), wallMat, 1600), roofs = new THREE.InstancedMesh(new THREE.ConeGeometry(.75, 1, 4).rotateY(Math.PI / 4), roofMat, 1600);
  walls.castShadow = walls.receiveShadow = roofs.castShadow = true; scene.add(walls); scene.add(roofs); [walls,roofs].forEach(m=>m.frustumCulled=false);
  const roadMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .95 });
  const roads = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), roadMat, 1400); roads.receiveShadow = true; roads.frustumCulled = false; scene.add(roads);
  const dirtMat = new THREE.MeshStandardMaterial({ color: 0x9a7b4f, roughness: 1 });
  const lotMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .22, depthWrite: false });
  const lots = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.7, 1.5).rotateX(-Math.PI / 2), lotMat, 1800); lots.frustumCulled = false; scene.add(lots);
  const decor = new THREE.Group(); scene.add(decor);
  const roadList = [];
  let sig = '';
  const zc = {}; const zcol = z => { if (!zc[z]) { const m = /rgba\((\d+),(\d+),(\d+)/.exec(z); zc[z] = new THREE.Color(+m[1] / 255, +m[2] / 255, +m[3] / 255) } return zc[z] };
  const cream = [0xeee3c8, 0xe6d9b8, 0xf2ead6, 0xdccfae];
  function clearDecor() { while (decor.children.length) { const o = decor.children.pop(); o.traverse(c => { if (c.geometry) c.geometry.dispose() }) } }
  function counts() {
    const cnt = {}, cm = {}, scn = {}; let tot = 0;
    RES.forEach(r => { if (r.born) { cnt[r.e.k] = (cnt[r.e.k] || 0) + 1; tot++; if (PROVS[r.e.s]) scn[r.e.s] = (scn[r.e.s] || 0) + 1; else cm[r.e.k] = (cm[r.e.k] || 0) + 1 } });
    return { cnt, cm, scn, tot };
  }
  const labels = [];
  function label(text, x, y, z, key) {
    let L = labels.find(l => l.key === key);
    if (!L) { const c = document.createElement('canvas'); c.width = 512; c.height = 96; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false })); s.renderOrder = 10; scene.add(s); L = { key, c, t, s, text: '' }; labels.push(L) }
    if (L.text !== text) { const g = L.c.getContext('2d'); g.clearRect(0, 0, 512, 96); g.font = '700 46px Georgia,serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = 'rgba(20,16,8,.9)'; g.fillStyle = '#fff'; g.strokeText(text, 256, 60); g.fillText(text, 256, 60); L.t.needsUpdate = true; L.text = text }
    L.s.position.set(x, y, z); L.seen = true;
  }
  function rebuild() {
    clearDecor(); const { cnt, cm, scn } = counts(); labels.forEach(l => l.seen = false);
    const blocks = [];
    DIST.forEach(d => { const c = d.id === 'palace' ? Math.max(cm.palace || 0, 1) : (cm[d.id] || 0); if (c) blocks.push({ d, c, z: ZONE[d.id] || ZONE.commons, roof: d.c }) });
    Object.keys(PROVS).forEach(s => { if (scn[s]) blocks.push({ d: PROVS[s], c: scn[s], z: hexPre(PROVS[s].c), roof: PROVS[s].c }) });
    let wn = 0, rn = 0, ln = 0, an = 0; const m4 = new THREE.Matrix4(), cc = new THREE.Color();
    const setBox = (mesh, n, x, y, z, sx, sy, sz, ry, color) => { dummy.position.set(x, y, z); dummy.scale.set(sx, sy, sz); dummy.rotation.set(0, ry || 0, 0); dummy.updateMatrix(); mesh.setMatrixAt(n, dummy.matrix); if (color !== undefined) mesh.setColorAt(n, cc.set(color)) };
    // houses
    const house = (x, z, k, st, roofColor) => {
      const gy = groundY(x, z); const w = 1.0 + (k % 3) * .12, hh = .7 + ((k * 7) % 5) * .07;
      if (st === 0) { setBox(walls, wn, x, gy + .15, z, w * .8, .3, w * .8, 0, 0x8a8a84); wn++; setBox(roofs, rn, x, gy + .38, z, w * .7, .2, w * .7, 0, 0x777770); rn++; return }
      if (st === 1) { setBox(walls, wn, x, gy + .22, z, w * .6, .44, w * .6, 0, cream[k % 4]); wn++; setBox(roofs, rn, x, gy + .58, z, w * .75, .35, w * .75, 0, roofColor); rn++; return }
      const tall = st === 3, H2 = hh * (tall ? 2.6 : 1), W2 = w * (tall ? 1.05 : 1);
      setBox(walls, wn, x, gy + H2 / 2, z, W2, H2, W2 * .9, 0, cream[k % 4]); wn++; setBox(roofs, rn, x, gy + H2 + (tall ? .55 : .32), z, W2 * 1.15, tall ? 1.1 : .65, W2 * 1.05, 0, roofColor); rn++;
    };
    blocks.forEach(({ d, c, z, roof }) => {
      const sl = slotsFor(d), stg = PROVS[d.s] ? (STGP[d.s] || []) : (STGD[d.id] || []);
      let mi = 0, mj = 0;
      for (let k = 0; k < Math.min(c, sl.length); k++) {
        mi = Math.max(mi, Math.abs(sl[k].i)); mj = Math.max(mj, Math.abs(sl[k].j));
        const st = stg[k] === undefined ? 2 : stg[k]; house(sl[k].x, sl[k].y, k, st, roof);
        setBox(lots, ln, sl[k].x, groundY(sl[k].x, sl[k].y) + .04, sl[k].y, 1, 1, 1, 0, 0xffffff); lots.setColorAt(ln, zcol(z)); ln++;
      }
      // streets
      const asph = lvl(c) >= 2; const mesh = roads;
      const seg = (x1, z1, x2, z2) => { const L = Math.hypot(x2 - x1, z2 - z1), cx = (x1 + x2) / 2, cz = (z1 + z2) / 2; setBox(mesh, rn2, cx, groundY(cx, cz) + .05, cz, L, .06, .34, -Math.atan2(z2 - z1, x2 - x1), asph ? 0x3a3a40 : 0x9a7b4f); rn2++ };
      const ei = Math.ceil((mi + 1) / 3) * 3, ej = Math.ceil((mj + 1) / 3) * 3;
      for (let i = -ei; i <= ei; i += 3) seg(d.x + i * GX, d.y - (mj + 1.6) * GY, d.x + i * GX, d.y + (mj + 1.6) * GY);
      for (let j = -ej; j <= ej; j += 3) seg(d.x - (mi + 1.6) * GX, d.y + j * GY, d.x + (mi + 1.6) * GX, d.y + j * GY);
    });
    // halls (district centres)
    const P = byId.palace;
    const hallOf = (d, c, color, isP) => {
      const l = lvl(c), s = 1.7 + Math.min(l, 8) * .16, gy = groundY(d.x, d.y); const g = new THREE.Group(); g.position.set(d.x, gy, d.y);
      const b = new THREE.Mesh(new THREE.BoxGeometry(s * 1.5, s * .9, s * 1.2), new THREE.MeshStandardMaterial({ color: 0xf1e9d4, map: wallTex, roughness: .8, emissive: 0xffc864, emissiveMap: winMask, emissiveIntensity: 0 })); b.position.y = s * .45; b.castShadow = b.receiveShadow = true; g.add(b);
      const r = new THREE.Mesh(new THREE.ConeGeometry(s * 1.15, s * .9, 4).rotateY(Math.PI / 4), new THREE.MeshStandardMaterial({ color, map: roofTex, roughness: .6 })); r.position.y = s * .9 + s * .45; r.castShadow = true; g.add(r);
      if (l >= 4) for (const sx of [-1, 1]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(.28, .32, s * 1.6, 8), new THREE.MeshStandardMaterial({ color: 0xd8cfb8 })); t.position.set(sx * s * .85, s * .8, 0); t.castShadow = true; g.add(t); const tr = new THREE.Mesh(new THREE.ConeGeometry(.42, .7, 8), new THREE.MeshStandardMaterial({ color })); tr.position.set(sx * s * .85, s * 1.6 + .3, 0); g.add(tr) }
      if (isP) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, s * 2.2, 6), new THREE.MeshStandardMaterial({ color: 0x222222 })); pole.position.set(s * .8, s * 1.1 + s * .9, 0); g.add(pole); const f1 = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .38), new THREE.MeshStandardMaterial({ color: CFG.c1, side: THREE.DoubleSide })), f2 = f1.clone(); f2.material = new THREE.MeshStandardMaterial({ color: CFG.c2, side: THREE.DoubleSide }); f1.position.set(s * .8 + .6, s * 2 + s * .9 - .2, 0); f2.position.set(s * .8 + .6, s * 2 + s * .9 - .58, 0); g.add(f1); g.add(f2) }
      decor.add(g);
    };
    DIST.forEach(d => { const c = d.id === 'palace' ? Math.max(cnt.palace || 0, 1) : (cnt[d.id] || 0); if (!c) return; hallOf(d, c, d.c, d.id === 'palace'); label(d.id === 'palace' ? CFG.name === 'Drastikopolis' ? 'Palace' : 'Palace' : d.n + '  L' + lvl(c), d.x, groundY(d.x, d.y) + 4.8, d.y, d.id) });
    Object.keys(PROVS).forEach(s => { if (!scn[s]) return; const d = PROVS[s]; hallOf(d, scn[s], d.c, false); label(d.n + '  L' + lvl(scn[s]), d.x, groundY(d.x, d.y) + 4.8, d.y, d.id) });
    // arterial roads and bridges
    roadList.length = 0;
    const art = (d, bridge) => {
      const cx = (P.x + d.x) / 2 + (P.y - d.y) * .08, cy = (P.y + d.y) / 2 + (d.x - P.x) * .08; const pts = [];
      for (let t = 0; t <= 1.001; t += .025) { const u = 1 - t; pts.push([u * u * P.x + 2 * u * t * cx + t * t * d.x, u * u * P.y + 2 * u * t * cy + t * t * d.y]) }
      for (let q = 0; q < pts.length - 1; q++) { const [x1, z1] = pts[q], [x2, z2] = pts[q + 1], L = Math.hypot(x2 - x1, z2 - z1) + .06, mx = (x1 + x2) / 2, mz = (z1 + z2) / 2; const gy = Math.max(groundY(mx, mz), bridge ? .25 : 0) + .06; setBox(roads, rn2, mx, gy, mz, L, bridge ? .16 : .08, bridge ? .7 : .5, -Math.atan2(z2 - z1, x2 - x1), bridge ? 0x8a6a3a : 0x2f2f35); rn2++ }
      roadList.push({ pts: pts, bridge })
    };
    DIST.forEach(d => { if (d !== P && (cnt[d.id] || 0) > 0) art(d, false) }); Object.keys(PROVS).forEach(s => { if (scn[s]) art(PROVS[s], true) });
    // services, mines
    SV.forEach(s => { if (s.day === null || s.day > day) return; const g = new THREE.Group(); const gy = groundY(s.x, s.y); g.position.set(s.x, gy, s.y); const b = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1, 1.2), new THREE.MeshStandardMaterial({ color: 0xf1ead8 })); b.position.y = .5; b.castShadow = true; g.add(b); const r = new THREE.Mesh(new THREE.ConeGeometry(1.2, .7, 4).rotateY(Math.PI / 4), new THREE.MeshStandardMaterial({ color: s.c })); r.position.y = 1.35; r.castShadow = true; g.add(r); decor.add(g); label(s.n, s.x, gy + 2.8, s.y, 'sv' + s.id) });
    MINES.forEach((m, mi) => { if (m.day > day) return; const g = new THREE.Group(); const gy = groundY(m.x, m.y); g.position.set(m.x, gy, m.y); const b = new THREE.Mesh(new THREE.BoxGeometry(1.4, .8, 1.1), new THREE.MeshStandardMaterial({ color: 0x5b5750 })); b.position.y = .4; b.castShadow = true; g.add(b); const r = new THREE.Mesh(new THREE.ConeGeometry(1, .8, 4).rotateY(Math.PI / 4), new THREE.MeshStandardMaterial({ color: m.type === 'gold' ? 0xe8c547 : 0xb5654a })); r.position.y = 1.2; g.add(r); const p = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.6, 5), new THREE.MeshStandardMaterial({ color: 0x222 })); p.position.set(.6, 1.6, 0); g.add(p); const f = new THREE.Mesh(new THREE.PlaneGeometry(.5, .3), new THREE.MeshStandardMaterial({ color: m.own === 'state' ? 0xc23a3a : 0x3b72c4, side: THREE.DoubleSide })); f.position.set(.85, 2.3, 0); g.add(f); decor.add(g) });
    FAILS.forEach(m => { if (m.day > day) return; const d = new THREE.Mesh(new THREE.CircleGeometry(.9, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x3c2814, transparent: true, opacity: .6 })); d.position.set(m.x, groundY(m.x, m.y) + .05, m.y); decor.add(d) });
    // graves for retired residents
    graveN = 0; RES.forEach(r => { if (r.dead) { const gx = byId.sanctuary.x + 5 + (graveN % 8) * .8, gz = byId.sanctuary.y + 5 + Math.floor(graveN / 8) * .8; const gv = new THREE.Mesh(new THREE.BoxGeometry(.3, .5, .1), new THREE.MeshStandardMaterial({ color: 0x9a9a94 })); gv.position.set(gx, groundY(gx, gz) + .25, gz); gv.castShadow = true; decor.add(gv); graveN++ } });
    walls.count = wn; roofs.count = rn; lots.count = ln; roads.count = rn2;
    [walls, roofs, roads, lots].forEach(m => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true });
    labels.forEach(l => { l.s.visible = l.seen });
  }
  let rn2 = 0, graveN = 0;
  const _rebuild = rebuild; rebuild = function () { rn2 = 0; _rebuild() };
  function rebuildSig() {
    const { cnt, cm, scn } = counts();
    const stg = EV.length && RES.filter(r => r.born).length;
    return JSON.stringify([cm, scn, cnt, SV.filter(s => s.day !== null && s.day <= day).length, MINES.filter(m => m.day <= day).length, FAILS.filter(m => m.day <= day).length, RES.filter(r => r.dead).length, showZone, stg, CFG.c1, CFG.c2, landSig]);
  }

  // ---------- people & cars ----------
  const MAXP = 700;
  const bodies = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.1, .3, 3, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .8 }), MAXP);
  const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(.09, 8, 6), new THREE.MeshStandardMaterial({ color: 0xe8c19a, roughness: .8 }), MAXP);
  bodies.frustumCulled = heads.frustumCulled = false; bodies.castShadow = heads.castShadow = true; scene.add(bodies); scene.add(heads);
  const carMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(.5, .2, .26), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .4, metalness: .3 }), 160); carMesh.castShadow = true; carMesh.frustumCulled = false; scene.add(carMesh);
  const cars = []; const carColor = new THREE.Color();
  const selRing = new THREE.Mesh(new THREE.RingGeometry(.35, .45, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, depthTest: false })); selRing.renderOrder = 11; selRing.visible = false; scene.add(selRing);
  // bubbles
  const bubPool = []; for (let i = 0; i < 14; i++) { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false })); s.renderOrder = 12; s.scale.set(3.4, .85, 1); s.visible = false; scene.add(s); bubPool.push({ c, t, s, text: '' }) }
  // rain
  const RN = 3000, rp = new Float32Array(RN * 3); for (let i = 0; i < RN; i++) { rp[i * 3] = Math.random() * 90 - 45; rp[i * 3 + 1] = Math.random() * 40; rp[i * 3 + 2] = Math.random() * 90 - 45 }
  const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  const rain = new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: 0xbfd6ee, size: .18, transparent: true, opacity: .55, fog: false })); rain.visible = false; rain.frustumCulled = false; scene.add(rain);

  // ---------- sizing, picking ----------
  function size() { const r = stage.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix() }
  new ResizeObserver(size).observe(stage); size();
  let down = null;
  glc.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY] });
  glc.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) { down = null; return } down = null;
    const r = glc.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top; let best = null, bd = 26; const v = new THREE.Vector3();
    RES.forEach(p => { if (!p.born || p.dead) return; v.set(p.x, groundY(p.x, p.y) + .35, p.y).project(camera); const sx = (v.x + 1) / 2 * r.width, sy = (1 - v.y) / 2 * r.height; const d = Math.hypot(sx - mx, sy - my); if (d < bd && v.z < 1) { bd = d; best = p } });
    selRes = best; whoCard();
  });

  // ---------- follow camera ----------
  let fmode = 0; const fh = { x: 0, z: 1 }; const resPos = r => new THREE.Vector3(r.x, groundY(r.x, r.y) + .45, r.y);
  const btnF = document.getElementById('follow'), btnN = document.getElementById('nextres');
  const pickRandom = () => { const c = RES.filter(r => r.born && !r.dead && r.act !== 'sleeping at home'); return c.length ? c[Math.floor(Math.random() * c.length)] : null };
  function setMode(m) {
    fmode = m;
    if (m === 0) { controls.enabled = true; controls.minDistance = 6; controls.target.copy(target); camera.position.set(target.x + 40, 45, target.z + 60) }
    else {
      if (!selRes || selRes.dead || !selRes.born) { selRes = pickRandom(); whoCard() }
      if (!selRes) { fmode = 0; return }
      const p = resPos(selRes);
      if (m === 1) { controls.enabled = true; controls.minDistance = 3; controls.target.copy(p); camera.position.set(p.x + 6, p.y + 5, p.z + 8) } else { controls.enabled = false }
    }
    btnF.textContent = ['Follow a resident', 'Following: chase view', 'Following: street view'][fmode];
  }
  btnF.onclick = () => setMode((fmode + 1) % 3);
  btnN.onclick = () => { selRes = pickRandom(); whoCard(); if (fmode === 0) setMode(1) };
  function followUpdate(dt) {
    if (!fmode) return;
    if (!selRes || selRes.dead || !selRes.born) { selRes = pickRandom(); whoCard(); if (!selRes) { setMode(0); return } }
    const p = resPos(selRes);
    if (fmode === 1) { const old = controls.target.clone(); controls.target.lerp(p, 1 - Math.pow(.001, dt)); camera.position.add(controls.target.clone().sub(old)) }
    else {
      const dx = selRes.tx - selRes.x, dz = selRes.ty - selRes.y, dl = Math.hypot(dx, dz);
      if (dl > .05) { fh.x = lerp(fh.x, dx / dl, .05); fh.z = lerp(fh.z, dz / dl, .05) } const fl = Math.hypot(fh.x, fh.z) || 1;
      const eye = new THREE.Vector3(p.x - fh.x / fl * .8, p.y + .75, p.z - fh.z / fl * .8);
      camera.position.lerp(eye, 1 - Math.pow(.0005, dt)); camera.lookAt(p.x + fh.x / fl * 3, p.y + .15, p.z + fh.z / fl * 3);
    }
  }
  // ---------- frame ----------
  const skyDay = new THREE.Color(0x9ad0f5), skyDusk = new THREE.Color(0xf0a070), skyNight = new THREE.Color(0x070d24), skyRain = new THREE.Color(0x6b7a88), sky = new THREE.Color();
  let lastSig = '', lastSigT = 0, lastV = 0;
  const api = { ready: false };
  window.R3D = api;
  api.render = function (now, dt) {
    if (now - (api.landT || 0) > 300) { api.landT = now; const q = counts(); let st0 = 1; STAGES.forEach((x, i) => { if (q.tot >= x[0]) st0 = i + 1 }); const g = landUpdate(q.cnt, st0, q.cm, q.scn); if (g > 25) showBanner('The land rises from the sea to make room for new residents.') }
    if (terrainVersion !== lastTV) { lastTV = terrainVersion; refreshTerrain() }
    if (now - lastSigT > 300) { lastSigT = now; const s = rebuildSig(); if (s !== lastSig) { lastSig = s; rebuild() } }
    // terrain easing (land rises from the sea)
    if (terrainAnim > 0) { terrainAnim -= dt; const f = 1 - Math.pow(.02, dt); for (let k = 0; k < N; k++) { const y = tPos[k * 3 + 1], t = tTarget[k]; tPos[k * 3 + 1] = Math.abs(t - y) > .003 ? y + (t - y) * f : t } htDirty = true; tGeo.attributes.position.needsUpdate = true; tGeo.computeVertexNormals(); if (terrainAnim <= 0) { for (let k = 0; k < N; k++) tPos[k * 3 + 1] = tTarget[k]; tGeo.attributes.position.needsUpdate = true; tGeo.computeVertexNormals() } }
    // sky, sun
    const h = hourOf(now), alt = Math.sin(Math.PI * (h - 6) / 12), nightF = clamp(1 - (alt + .12) / .35, 0, 1), dusk = clamp(1 - Math.abs(alt) / .35, 0, 1) * (1 - nightF * .6);
    const wk = Math.floor(now / 60000), rainOn = hash(wk, 3) < .22; const rainF = rainOn ? 1 : 0;
    sky.copy(skyDay).lerp(skyDusk, dusk * .8).lerp(skyNight, nightF).lerp(skyRain, rainF * .55 * (1 - nightF));
    scene.background = sky; scene.fog.color.copy(sky); scene.fog.near = rainOn ? 40 : 120; scene.fog.far = rainOn ? 190 : 360;
    const a = Math.PI * (h - 6) / 12; sun.position.set(64 + Math.cos(a) * 90, Math.max(8, Math.sin(a) * 90), 42 + 40); sun.intensity = Math.max(0, alt) * 2.6 * (1 - rainF * .5); sun.color.setHSL(.1, .5 + dusk * .3, .86 - dusk * .15);
    moon.position.set(64 - Math.cos(a) * 80, 70, 42 - 30); moon.intensity = nightF * .6; hemi.intensity = lerp(.8, .22, nightF) * (1 - rainF * .25); hemi.color.copy(sky);
    wallMat.emissiveIntensity = nightF * .55; stars.material.opacity = nightF * .9; stars.visible = nightF > .02;
    // water waves
    wMat.uniforms.time.value = now / 1000; wMat.uniforms.night.value = nightF; wMat.uniforms.skyCol.value.copy(sky); wMat.uniforms.sunDir.value.copy(sun.position).sub(target).normalize(); wMat.uniforms.sunCol.value.copy(sun.color); wMat.uniforms.fogCol.value.copy(sky); wMat.uniforms.fogNear.value = scene.fog.near; wMat.uniforms.fogFar.value = scene.fog.far; if (htDirty) { updateHTex(); htDirty = false }
    // people
    let pn = 0; const o = dummy;
    RES.forEach(r => {
      if (!r.born || r.dead || pn >= MAXP) return;
      const sleeping = r.act === 'sleeping at home' && Math.hypot(r.tx - r.x, r.ty - r.y) < .3;
      const gy = groundY(r.x, r.y), bob = r.walk ? Math.abs(Math.sin(now / 110 + r.e.i)) * .06 : 0, sk = sleeping ? .001 : (r.retired ? .8 : 1);
      o.position.set(r.x, gy + .27 * sk + bob, r.y); o.scale.set(sk, sk, sk); o.rotation.set(0, Math.atan2(r.tx - r.x, r.ty - r.y), 0); o.updateMatrix(); bodies.setMatrixAt(pn, o.matrix); bodies.setColorAt(pn, carColor.set(r.col));
      o.position.set(r.x, gy + .66 * sk + bob, r.y); o.updateMatrix(); heads.setMatrixAt(pn, o.matrix); pn++;
      if (r === selRes) { selRing.visible = true; selRing.position.set(r.x, gy + .07, r.y); selRing.scale.setScalar(1 + Math.sin(now / 200) * .1) }
    });
    if (!selRes || selRes.dead || !selRes.born) selRing.visible = false;
    bodies.count = pn; heads.count = pn; bodies.instanceMatrix.needsUpdate = true; heads.instanceMatrix.needsUpdate = true; if (bodies.instanceColor) bodies.instanceColor.needsUpdate = true;
    // cars
    const want = Math.min(150, Math.floor(RES.filter(r => r.born).length / 3)); while (cars.length < want) cars.push({ k: cars.length, t: Math.random(), dir: Math.random() < .5 ? 1 : -1, sp: .04 + Math.random() * .05 }); cars.length = want;
    let cn = 0; if (roadList.length) cars.forEach(c => { const R = roadList[c.k % roadList.length]; c.t += c.dir * c.sp * dt; if (c.t > 1 || c.t < 0) { c.dir *= -1; c.t = clamp(c.t, 0, 1) } const f = c.t * (R.pts.length - 1), i0 = Math.floor(f), i1 = Math.min(R.pts.length - 1, i0 + 1), fr = f - i0; const x = lerp(R.pts[i0][0], R.pts[i1][0], fr), z = lerp(R.pts[i0][1], R.pts[i1][1], fr); const dx = R.pts[i1][0] - R.pts[i0][0], dz = R.pts[i1][1] - R.pts[i0][1]; const nx = -dz, nz = dx, nl = Math.hypot(nx, nz) || 1; const off = .2 * c.dir; o.position.set(x + nx / nl * off, Math.max(groundY(x, z), R.bridge ? .25 : 0) + .2, z + nz / nl * off); o.scale.set(1, 1, 1); o.rotation.set(0, -Math.atan2(dz, dx) + (c.dir < 0 ? Math.PI : 0), 0); o.updateMatrix(); carMesh.setMatrixAt(cn, o.matrix); carMesh.setColorAt(cn, carColor.setHSL((c.k * .13) % 1, .7, .5)); cn++ });
    carMesh.count = cn; carMesh.instanceMatrix.needsUpdate = true; if (carMesh.instanceColor) carMesh.instanceColor.needsUpdate = true;
    // bubbles
    let bi = 0; const pv = new THREE.Vector3(); RES.forEach(r => { if (!r.born || r.dead || !r.bubble || bi >= bubPool.length) return; const B = bubPool[bi++]; if (B.text !== r.bubble) { const g = B.c.getContext('2d'); g.clearRect(0, 0, 256, 64); g.fillStyle = 'rgba(255,255,255,.96)'; g.beginPath(); g.roundRect(4, 6, 248, 46, 12); g.fill(); g.fillStyle = '#222'; g.font = '600 24px Georgia,serif'; g.textAlign = 'center'; g.fillText(r.bubble.slice(0, 28), 128, 38); B.t.needsUpdate = true; B.text = r.bubble } B.s.position.set(r.x, groundY(r.x, r.y) + 1.5, r.y); B.s.visible = true });
    for (; bi < bubPool.length; bi++) bubPool[bi].s.visible = false;
    // labels scale with distance
    const cd = camera.position.distanceTo(controls.target); const ls = clamp(cd / 60, .5, 1.9); labels.forEach(l => { if (l.s.visible) l.s.scale.set(4.6 * ls, .86 * ls, 1) });
    // rain
    rain.visible = rainOn; if (rainOn) { const p = rainGeo.attributes.position.array; for (let i = 0; i < RN; i++) { p[i * 3 + 1] -= 28 * dt; if (p[i * 3 + 1] < 0) p[i * 3 + 1] = 40 } rain.position.set(controls.target.x, 0, controls.target.z); rainGeo.attributes.position.needsUpdate = true }
    // lots opacity
    lotMat.opacity = showZone ? .75 : .2;
    if (fmode === 2) labels.forEach(l => { l.s.visible = false });
    followUpdate(dt); if (fmode !== 2) controls.update(); renderer.render(scene, camera);
  };
  // reveal 3D and hide 2D after the first successful frame
  glc.style.display = 'block'; document.getElementById('cv').style.display = 'none'; api.ready = true;
  api.groundY = groundY; api.camera = camera; api.controls = controls; api.THREE = THREE;
}
