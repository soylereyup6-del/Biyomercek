import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { kureKur } from "./kure";
import { yontu, type Parca } from "./yontu";
const v = (x: number, y: number, z = 0) => new T.Vector3(x, y, z);
const DERI = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, side: T.DoubleSide });
// Deri ve toprak dokusu: gürültüyle pürüz ve renk değişimi
DERI.onBeforeCompile = (s) => {
  s.vertexShader = "varying vec3 vP;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vP = position;");
  s.fragmentShader = `varying vec3 vP;
  float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.55); }
  float gur(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
    return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x), mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x), mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
  ` + s.fragmentShader
    .replace("#include <color_fragment>", "#include <color_fragment>\n diffuseColor.rgb *= 0.72 + 0.38*gur(vP*3.0) + 0.2*gur(vP*13.0);")
    .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      float yk = gur(vP*16.0)*0.022 + gur(vP*6.0)*0.03;
      vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px);
      float det = dot(px, r1);
      normal = normalize(abs(det)*normal - sign(det)*(dFdx(yk)*r1 + dFdy(yk)*r2));`);
};
// Gökyüzü kubbesi: ufuk rengi ve bulutlar
function gok(ust: number, alt: number, bulut: number) {
  return new T.Mesh(new T.SphereGeometry(70, 48, 24), new T.ShaderMaterial({
    side: T.BackSide, fog: false, depthWrite: false,
    uniforms: { a: { value: new T.Color(ust) }, b: { value: new T.Color(alt) }, m: { value: bulut } },
    vertexShader: "varying vec3 p; void main(){ p = position/70.0; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: `uniform vec3 a,b; uniform float m; varying vec3 p;
      void main(){ float y = clamp(p.y*2.2,0.0,1.0); vec2 q = p.xz/(p.y+0.25);
        float n = sin(q.x*3.1+sin(q.y*2.3))*sin(q.y*4.7+q.x) + 0.5*sin(q.x*9.0+q.y*7.0)*sin(q.y*11.0);
        gl_FragColor = vec4(mix(mix(b,a,y), vec3(1.0), m*smoothstep(0.15,1.1,n)*y), 1.0);
        #include <colorspace_fragment>
      }`,
  }));
}
type Canli = (t: number, d: number) => void;

// Kalınlığı değişen organik gövde: sırt koyu, karın açık, benekli
function tup(u: T.Object3D, n: T.Vector3[], r: number[], sirt: number, karin = sirt, ez = 1) {
  const egri = new T.CatmullRomCurve3(n), S = 56, K = 16, poz: number[] = [], ren: number[] = [], ix: number[] = [];
  const a = new T.Color(sirt), b = new T.Color(karin), c = new T.Color();
  for (let i = 0; i <= S; i++) {
    const s = i / S, p = egri.getPoint(s), t = egri.getTangent(s);
    const yan = Math.abs(t.z) < 0.9 ? v(0, 0, 1) : v(1, 0, 0), ust = yan.clone().cross(t).normalize(), diger = t.clone().cross(ust).normalize();
    const f = s * (r.length - 1), j = Math.min(Math.floor(f), r.length - 2), R = T.MathUtils.lerp(r[j], r[j + 1], f - j);
    for (let k = 0; k <= K; k++) {
      const q = (k / K) * Math.PI * 2, m = p.clone().addScaledVector(ust, Math.cos(q) * R).addScaledVector(diger, Math.sin(q) * R * ez);
      poz.push(m.x, m.y, m.z);
      c.copy(b).lerp(a, T.MathUtils.smoothstep(Math.cos(q), -0.6, 0.5)).multiplyScalar(0.86 + 0.14 * Math.sin(m.x * 11 + m.z * 9) * Math.sin(m.y * 13 + q * 3) + 0.05 * Math.sin(s * 140));
      ren.push(c.r, c.g, c.b);
      if (i < S && k < K) { const o = i * (K + 1) + k; ix.push(o, o + K + 1, o + 1, o + 1, o + K + 1, o + K + 2); }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(poz, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(ren, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return ekle(u, g, DERI);
}
function ekle(u: T.Object3D, g: T.BufferGeometry, m: T.Material | number, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(g, typeof m === "number" ? new T.MeshStandardMaterial({ color: m, roughness: 0.7, side: T.DoubleSide }) : m);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  u.add(o);
  return o;
}
const top = (u: T.Object3D, renk: number, x: number, y: number, z: number, sx: number, sy = sx, sz = sx) => { const o = ekle(u, new T.SphereGeometry(1, 24, 18), renk, x, y, z); o.scale.set(sx, sy, sz); return o; };
const grup = (u: T.Object3D, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); u.add(g); return g; };

// Bacak: kalça, diz ve ayak; yürüme döngüsü
function bacak(u: T.Object3D, liste: [T.Group, T.Group, number][], x: number, y: number, z: number, L: number, k: number, faz: number, renk: number) {
  const kalca = grup(u, x, y, z);
  tup(kalca, [v(0, 0.1), v(0.1 * L, -0.25 * L), v(0.04 * L, -0.52 * L)], [k * 1.9, k * 1.25, k * 0.65], renk);
  const diz = grup(kalca, 0.04 * L, -0.52 * L);
  tup(diz, [v(0, 0), v(-0.07 * L, -0.24 * L), v(0, -0.46 * L)], [k * 0.62, k * 0.42, k * 0.45], renk);
  top(diz, renk, k * 0.25, -0.46 * L, 0, k * 0.75, k * 0.3, k * 0.55);
  liste.push([kalca, diz, faz]);
}
const adimla = (l: [T.Object3D, T.Object3D, number][], t: number, g = 0.28) => l.forEach(([a, b, f]) => { a.rotation.z = Math.sin(t + f) * g; b.rotation.z = -Math.max(0, Math.cos(t + f)) * g * 1.6; });

type Dino = { sirt: number; karin: number; govde: [number[][], number[]]; boyun: [number[][], number[]]; bacaklar: number[][] };
function dino(u: T.Object3D, o: Dino) {
  const g = grup(u), parcalar: Parca[] = [], kemikler: T.Bone[] = [], b: [T.Bone, T.Bone, number][] = [];
  const kemik = (ata: T.Object3D | null, x: number, y: number, z = 0) => { const k = new T.Bone(); k.position.set(x, y, z); ata?.add(k); kemikler.push(k); return k; };
  const zincir = (n: T.Vector3[], r: number[], no: (i: number) => number, sis = 1) => { for (let i = 0; i < n.length - 1; i++) parcalar.push({ a: n[i], b: n[i + 1], r1: Math.max(0.035, r[i] * sis), r2: Math.max(0.035, r[i + 1] * sis), kemik: no(i) }); };
  const p = (a: number[][]) => a.map(([x, y]) => v(x, y));
  const govde = p(o.govde[0]), [ox, oy] = o.boyun[0][0];
  const kok = kemik(null, 0, 0);
  const kuyruk = kemik(kok, govde[2].x, govde[2].y), bas = kemik(kok, ox, oy);
  zincir(govde, o.govde[1], (i) => (i < 2 ? 1 : 0));
  const boyun = p(o.boyun[0]);
  zincir(boyun, o.boyun[1], () => 2);
  kuyruk.position.set(govde[2].x, govde[2].y, 0);
  o.bacaklar.forEach(([x, y, z, L, k], i) => {
    const kalca = kemik(kok, x, y, z), diz = kemik(kalca, 0.04 * L, -0.52 * L), no = kemikler.length - 2;
    const q = (a: number, c: number) => v(x + a, y + c, z);
    zincir([q(0, 0.1 * L), q(0.1 * L, -0.25 * L), q(0.04 * L, -0.52 * L)], [k * 1.9, k * 1.35, k * 0.72], () => no);
    zincir([q(0.04 * L, -0.52 * L), q(-0.03 * L, -0.76 * L), q(0.04 * L, -0.98 * L)], [k * 0.72, k * 0.48, k * 0.5], () => no + 1);
    for (const a of [-0.55, 0, 0.55]) zincir([q(0.04 * L, -0.98 * L), v(x + 0.04 * L + k * 1.15, y - 0.99 * L, z + a * k * 0.8)], [k * 0.42, k * 0.2], () => no + 1);
    b.push([kalca, diz, [0, Math.PI, Math.PI * 1.5, Math.PI / 2][i]]);
  });
  const mesh = new T.SkinnedMesh(yontu(parcalar, o.sirt, o.karin), DERI);
  mesh.add(kok);
  mesh.updateMatrixWorld(true);
  mesh.bind(new T.Skeleton(kemikler));
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  mesh.onBeforeRender = () => (kuyruk.rotation.y = Math.sin(performance.now() / 900 + ox) * 0.025);
  g.add(mesh);
  // gözler
  const uc = boyun[boyun.length - 2], R = o.boyun[1][o.boyun[1].length - 2];
  for (const z of [-1, 1]) {
    top(bas, 0xc98a1e, uc.x - ox, uc.y - oy + R * 0.3, z * R * 0.8, R * 0.2);
    top(bas, 0x0a0705, uc.x - ox + R * 0.05, uc.y - oy + R * 0.3, z * R * 0.95, R * 0.09);
  }
  return { g, bas, b };
}

const kutu = document.getElementById("sahne")!;
const cizer = new T.WebGLRenderer({ antialias: true, alpha: true });
cizer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
cizer.shadowMap.enabled = true;
cizer.toneMapping = T.ACESFilmicToneMapping;
kutu.appendChild(cizer.domElement);
const kamera = new T.PerspectiveCamera(42, 1, 0.1, 120);

// Ortak zemin ve ışık
function dunya(sis: number, zemin: number, gunes: number) {
  const s = new T.Scene();
  s.fog = new T.Fog(sis, 16, 52);
  const i = new T.DirectionalLight(gunes, 2.6);
  i.position.set(-6, 14, 9);
  i.castShadow = true;
  i.shadow.mapSize.set(2048, 2048);
  Object.assign(i.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18 });
  s.add(i, new T.HemisphereLight(0xdcefff, zemin, 1.3));
  const g = new T.PlaneGeometry(120, 80, 160, 110).rotateX(-Math.PI / 2), p = g.attributes.position, ren: number[] = [], c = new T.Color();
  for (let k = 0; k < p.count; k++) {
    const x = p.getX(k), z = p.getZ(k), h = Math.sin(x * 0.35) * Math.cos(z * 0.4) * 0.3 + Math.sin(x * 1.7 + z * 2.1) * 0.05;
    p.setY(k, h - 0.15);
    c.set(zemin).multiplyScalar(0.85 + h * 0.5 + 0.12 * Math.sin(x * 3.1) * Math.sin(z * 2.7));
    ren.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new T.Float32BufferAttribute(ren, 3));
  g.computeVertexNormals();
  ekle(s, g, DERI);
  // kayalar ve uzak tepeler
  const kaya = new T.IcosahedronGeometry(1, 2), kp = kaya.attributes.position;
  for (let k = 0; k < kp.count; k++) { const q = v(kp.getX(k), kp.getY(k), kp.getZ(k)); q.multiplyScalar(1 + 0.25 * Math.sin(q.x * 4) * Math.sin(q.y * 5 + q.z * 3)); kp.setXYZ(k, q.x, q.y, q.z); }
  kaya.computeVertexNormals();
  for (let k = 0; k < 70; k++) { const r = 0.05 + ((k * 37) % 11) * 0.022; const o = ekle(s, kaya, new T.MeshStandardMaterial({ color: new T.Color(zemin).multiplyScalar(0.7), roughness: 0.95 }), Math.sin(k * 12.9) * 16, -0.15, Math.cos(k * 7.7) * 9 - 2); o.scale.set(r * 1.6, r, r * 1.2); o.rotation.y = k; }
  for (let k = 0; k < 9; k++) ekle(s, kaya, new T.MeshStandardMaterial({ color: new T.Color(sis).multiplyScalar(0.75), roughness: 1 }), -32 + k * 8, -1.5, -30 - (k % 3) * 4).scale.set(7, 3 + (k % 4), 5);
  return s;
}
function puruzluKaya() {
  const g = new T.IcosahedronGeometry(1, 3), p = g.attributes.position;
  for (let k = 0; k < p.count; k++) { const q = v(p.getX(k), p.getY(k), p.getZ(k)); q.multiplyScalar(1 + 0.22 * Math.sin(q.x * 5) * Math.sin(q.y * 4 + q.z * 6)); p.setXYZ(k, q.x, q.y, q.z); }
  g.computeVertexNormals();
  return g;
}
// Yaprak: kavisli sap ve iki yanında yaprakçıklar
function yaprak(u: T.Object3D, boy: number, renk: number) {
  const g = grup(u), egri = new T.CatmullRomCurve3([v(0, 0), v(boy * 0.4, boy * 0.45), v(boy, boy * 0.25)]);
  tup(g, egri.points, [0.05, 0.03, 0.01], renk);
  const sekil = new T.CircleGeometry(1, 8).translate(0, 1, 0), m = new T.MeshStandardMaterial({ color: renk, side: T.DoubleSide, roughness: 0.8 });
  for (let i = 1; i < 13; i++) for (const z of [-1, 1]) {
    const o = ekle(g, sekil, m);
    o.position.copy(egri.getPoint(i / 13));
    o.scale.set(boy * 0.03, boy * 0.14 * (1 - i / 16), 1);
    o.rotation.set((z * Math.PI) / 2.3, 0, -0.5);
  }
  return g;
}
function agac(u: T.Object3D, x: number, z: number, H: number, tur: "lepido" | "kozalak" | "sikas" | "egrelti", sallanan: T.Object3D[]) {
  const a = grup(u, x, -0.2, z), tac = grup(a, 0, H);
  const govde = tur === "sikas" ? 0x6b4a2c : tur === "lepido" ? 0x5d6b3f : 0x5a4330;
  tup(a, [v(0, 0), v(0.08, H * 0.5), v(0, H)], tur === "sikas" ? [0.4, 0.36, 0.28] : [H * 0.055, H * 0.035, H * 0.018], govde);
  if (tur === "lepido")
    for (let i = 0; i < 6; i++) {
      const q = i * 1.05, uc = v(Math.cos(q) * 1.4, 0.9 + (i % 3) * 0.4, Math.sin(q) * 1.4);
      tup(tac, [v(0, -0.2), uc.clone().multiplyScalar(0.5).add(v(0, 0.4)), uc], [0.13, 0.08, 0.05], govde);
      for (let k = 0; k < 7; k++) { const y = yaprak(tac, 0.8, 0x4f7a32); y.position.copy(uc); y.rotation.set(0, k * 0.9, (k % 3) * 0.4 - 0.4); }
    }
  else
    for (let i = 0; i < (tur === "kozalak" ? 34 : 14); i++) {
      const y = yaprak(tac, tur === "kozalak" ? 2.2 - i * 0.045 : 2, tur === "kozalak" ? 0x2f5a34 : 0x4c8136);
      y.rotation.set(0, i * 2.4, tur === "kozalak" ? -0.35 : (i % 3) * 0.3);
      if (tur === "kozalak") y.position.y = -H * 0.5 + i * H * 0.016;
    }
  sallanan.push(tac);
}

function kur(no: number) {
  const canlilar: [T.Object3D, number, number][] = [], oyna: Canli[] = [], sallan: T.Object3D[] = [];
  const yeni = (s: T.Scene, a: number, b = 9, x = 0, y = 0, z = 0) => { const g = grup(s, x, y, z); canlilar.push([g, a, b]); return g; };
  const s = no === 0 ? dunya(0x0e5668, 0xb59a6a, 0xbdf3ff) : no === 1 ? dunya(0x4d6a55, 0x3f3a22, 0xfff0c8) : no === 2 ? dunya(0x9bbccb, 0x8a6f45, 0xffe6bd) : dunya(0xa8c4c0, 0x6e6a3e, 0xfff0d0);
  s.add(no === 0 ? gok(0x8fe0e6, 0x0e5668, 0) : no === 1 ? gok(0x8fa890, 0xb8c4a4, 0.35) : no === 2 ? gok(0x3f78b4, 0xd6dfd8, 0.7) : gok(0x4a86bc, 0xdce6d0, 0.85));
  if (no === 0) {
    // tabandaki ışık dalgaları
    const dalga = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 } },
      vertexShader: "varying vec2 q; void main(){ q = position.xz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader: "uniform float t; varying vec2 q; void main(){ float a = sin(q.x*2.1+t+sin(q.y*1.7+t*0.7))+sin(q.y*2.4-t*0.8+sin(q.x*1.9)); float c = pow(max(0.0,1.0-abs(a)),6.0); gl_FragColor = vec4(0.6,0.95,1.0, c*0.16*smoothstep(22.0,4.0,length(q))); }" });
    s.add(new T.Mesh(new T.PlaneGeometry(50, 40).rotateX(-Math.PI / 2).translate(0, 0.17, 0), dalga));
    oyna.push((t) => (dalga.uniforms.t.value = t));
    const huzme = new T.MeshBasicMaterial({ color: 0xbff6ff, transparent: true, opacity: 0.05, blending: T.AdditiveBlending, depthWrite: false });
    for (let i = 0; i < 6; i++) { const h = new T.Mesh(new T.CylinderGeometry(0.2, 1.4, 18, 16, 1, true), huzme); h.position.set(-11 + i * 4.3, 7, -5); h.rotation.z = 0.3; s.add(h); sallan.push(h); }
    for (let i = 0; i < 26; i++) {
      const g = grup(s, Math.sin(i * 7.3) * 11, -0.2, -2 - (i % 6) * 1.4 + (i % 4)), h = 0.6 + (i % 5) * 0.28, renk = [0xc98b4f, 0xb8607a, 0x8f9a4e][i % 3];
      const profil = [0.1, 0.22, 0.2, 0.34, 0.26].map((r, k) => new T.Vector2(r * (0.8 + h * 0.3), (k / 4) * h));
      ekle(g, new T.LatheGeometry(profil, 20), renk); sallan.push(g);
    }
    for (let i = 0; i < 6; i++) {
      const g = yeni(s, 1), ic = grup(g), renk = i % 2 ? 0x8a5a34 : 0x6e6a45, bac: T.Object3D[] = [];
      top(ic, renk, 0.55, 0.16, 0, 0.38, 0.2, 0.56);
      for (let k = 0; k < 10; k++) {
        const x = 0.18 - k * 0.11, w = 0.5 - k * 0.025;
        top(ic, renk, x, 0.17, 0, 0.075, 0.15, w * 0.35);
        for (const z of [-1, 1]) { top(ic, renk, x, 0.1, z * w * 0.62, 0.065, 0.07, w * 0.34).rotation.y = z * 0.25; bac.push(tup(ic, [v(x, 0.1, z * w * 0.7), v(x, 0.12, z * (w + 0.1)), v(x - 0.08, -0.08, z * (w + 0.2))], [0.025, 0.012], renk)); }
      }
      top(ic, renk, -0.98, 0.14, 0, 0.2, 0.11, 0.26);
      for (const z of [-1, 1]) { top(ic, 0x1a1408, 0.62, 0.34, z * 0.22, 0.07); tup(ic, [v(0.8, 0.2, z * 0.15), v(1.3, 0.3, z * 0.35), v(1.7, 0.15, z * 0.7)], [0.02, 0.008], renk); }
      oyna.push((t) => { g.position.set(((t * 0.25 + i * 3.7) % 18) - 9, 0.05, 1.5 - i * 0.9 + Math.sin(t * 0.3 + i) * 0.3); bac.forEach((b, k) => (b.rotation.x = Math.sin(t * 6 - k * 0.6) * 0.06)); });
    }
    for (let i = 0; i < 2; i++) {
      const g = yeni(s, 2), ic = grup(g), kanat: T.Object3D[] = [];
      tup(ic, [v(-2, 0), v(-0.8, 0.05), v(0.5, 0), v(1.3, 0)], [0.04, 0.34, 0.42, 0.2], 0x9a4a32, 0xe0a070, 1.3);
      for (let k = 0; k < 11; k++) for (const z of [-1, 1]) { const m = grup(ic, -1.3 + k * 0.22, -0.05, z * 0.3); top(m, 0xc4683e, 0, 0, z * 0.4, 0.13, 0.025, 0.45 - Math.abs(k - 5) * 0.035); kanat.push(m); }
      for (const z of [-1, 1]) { top(ic, 0x120c08, 1.15, 0.28, z * 0.28, 0.13); tup(ic, [v(1.25, -0.05, z * 0.14), v(1.95, 0, z * 0.2), v(2.1, -0.45, z * 0.15), v(1.8, -0.6, z * 0.1)], [0.13, 0.09, 0.02], 0xb05a36); tup(ic, [v(-1.9, 0), v(-2.5, 0.2, z * 0.4)], [0.12, 0.02], 0xc4683e, 0xc4683e, 0.3); }
      oyna.push((t) => { const x = ((t * 0.9 + i * 11) % 24) - 12; g.position.set(x, 2.6 + i * 1.3 + Math.sin(t + i) * 0.3, -1 - i * 3); kanat.forEach((m, k) => (m.rotation.x = Math.sin(t * 4 - Math.floor(k / 2) * 0.55) * 0.35 * (k % 2 ? 1 : -1))); });
    }
    for (let i = 0; i < 7; i++) {
      const g = yeni(s, 3), ic = grup(g);
      tup(ic, [v(-0.6, 0), v(-0.2, 0), v(0.2, 0), v(0.55, 0)], [0.01, 0.13, 0.11, 0.04], 0xc9a0b8, 0xf0d8d0, 0.35);
      oyna.push((t) => { g.position.set(((t * 0.6 + i * 1.3) % 16) - 8, 1.3 + Math.sin(i * 2) * 0.5, 0.5 + Math.cos(i * 3)); ic.rotation.y = Math.sin(t * 8 + i) * 0.2; });
    }
  }
  if (no === 1) {
    const su = ekle(s, new T.PlaneGeometry(60, 9).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x243d2e, roughness: 0.08, metalness: 0.5, transparent: true, opacity: 0.85 }), 0, 0.02, -5);
    su.castShadow = false;
    for (let i = 0; i < 12; i++) agac(s, -13 + i * 2.4 + Math.sin(i * 5), -4 - (i % 3) * 2.6, 4.5 + (i % 4), "lepido", sallan);
    for (let i = 0; i < 22; i++) { const g = grup(s, Math.sin(i * 4.7) * 10, -0.2, Math.cos(i * 3.1) * 2.5 - 1.5); for (let k = 0; k < 7; k++) yaprak(g, 0.8 + (i % 3) * 0.35, 0x5b8a34).rotation.set(0, k * 0.9, 0.2); sallan.push(g); }
    const a = yeni(s, 1), halka = Array.from({ length: 18 }, (_, k) => { const h = grup(a, -k * 0.24, 0.25); top(h, k % 2 ? 0x6e3f24 : 0x84502c, 0, 0, 0, 0.17, 0.11, 0.42 - Math.abs(k - 7) * 0.012); for (const z of [-1, 1]) tup(h, [v(0, 0, z * 0.3), v(0.02, 0.02, z * 0.55), v(0, -0.22, z * 0.66)], [0.05, 0.015], 0x4e2c18); return h; });
    oyna.push((t) => { a.position.set(((t * 0.3) % 18) - 7, 0, 2); halka.forEach((h, k) => (h.position.z = Math.sin(t * 1.6 - k * 0.45) * 0.18)); });
    for (let i = 0; i < 3; i++) {
      const g = yeni(s, 2), kanat: T.Object3D[] = [];
      tup(g, [v(-1.2, 0), v(-0.4, 0), v(0, 0), v(0.35, 0.02)], [0.03, 0.07, 0.17, 0.11], 0x3d5a2a, 0xa89a50);
      const km = new T.MeshPhysicalMaterial({ color: 0xd8e8d0, transparent: true, opacity: 0.45, roughness: 0.2, side: T.DoubleSide });
      for (const x of [0.02, -0.28]) for (const z of [-1, 1]) { const m = grup(g, x, 0.1, 0); ekle(m, new T.CircleGeometry(1, 24).scale(0.17, 0.85, 1).rotateX(Math.PI / 2), km, 0, 0, z * 0.85); for (const d of [-0.1, 0.05]) tup(m, [v(0, 0, 0), v(d, 0, z * 0.9), v(d * 0.6, 0, z * 1.65)], [0.012, 0.004], 0x55603a); kanat.push(m); }
      for (const z of [-1, 1]) top(g, 0x7a3a1c, 0.38, 0.08, z * 0.1, 0.11);
      oyna.push((t) => { const q = t * 0.35 + i * 2.1; g.position.set(Math.cos(q) * 6, 2.4 + Math.sin(q * 3) * 0.5 + i * 0.5, Math.sin(q) * 2 - 0.5); g.rotation.y = Math.atan2(-Math.cos(q) * 2, -Math.sin(q) * 6); kanat.forEach((m, k) => (m.rotation.x = Math.sin(t * 22) * 0.4 * (k % 2 ? -1 : 1))); });
    }
    const h = yeni(s, 3, 9, 0, 0, 3.2), d = dino(h, { sirt: 0x5c4a22, karin: 0xc0a868, govde: [[[-2, 0.25], [-1, 0.42], [0, 0.55], [0.55, 0.55]], [0.01, 0.1, 0.27, 0.17]], boyun: [[[0.45, 0.55], [0.85, 0.66], [1.15, 0.66], [1.4, 0.62]], [0.17, 0.16, 0.13, 0.02]], bacaklar: [[0.4, 0.5, 0.25, 0.52, 0.075], [0.4, 0.5, -0.25, 0.52, 0.075], [-0.3, 0.45, 0.27, 0.48, 0.085], [-0.3, 0.45, -0.27, 0.48, 0.085]] });
    oyna.push((t) => { d.g.position.x = Math.sin(t * 0.15) * 1.5; adimla(d.b, t * 3, 0.3); d.bas.rotation.y = Math.sin(t) * 0.25; });
  }
  if (no === 2) {
    for (let i = 0; i < 14; i++) agac(s, -20 + i * 3 + Math.sin(i * 3), -7 - (i % 3) * 3.5, 5 + (i % 4), "kozalak", sallan);
    for (let i = 0; i < 8; i++) agac(s, -12 + i * 3.6, i % 2 ? -3.5 : -5, 0.8 + (i % 3) * 0.3, i % 2 ? "sikas" : "egrelti", sallan);
    for (let i = 0; i < 26; i++) { const g = grup(s, Math.sin(i * 5.3) * 13, -0.2, Math.cos(i * 2.3) * 3 + 1); for (let k = 0; k < 6; k++) yaprak(g, 0.55, 0x66883a).rotation.set(0, k, 0.2); }
    const hayvan = (a: number, b: number, z: number, o: Dino, hiz: number, x0: number) => {
      const k = yeni(s, a, b, 0, 0, z), d = dino(k, o);
      oyna.push((t) => { d.g.position.set(x0 + Math.sin(t * hiz * 0.12) * 2, Math.abs(Math.sin(t * hiz)) * 0.05, 0); adimla(d.b, t * hiz, 0.2); d.bas.rotation.z = Math.sin(t * 0.5 + x0) * 0.07; });
      return d;
    };
    // Brachiosaurus: ön bacaklar uzun, boyun yüksek
    hayvan(9, 10, -2.5, { sirt: 0x6a6252, karin: 0xb8aa8a, govde: [[[-6, 1.2], [-4, 2.1], [-2, 3], [0, 3.8], [1.2, 3.9]], [0.02, 0.3, 0.95, 1.25, 0.8]], boyun: [[[1, 4], [2.2, 5.6], [3, 7.2], [3.6, 8], [4.3, 7.85]], [0.8, 0.45, 0.28, 0.3, 0.1]], bacaklar: [[1, 3.5, 0.75, 3.5, 0.36], [1, 3.5, -0.75, 3.5, 0.36], [-1.6, 2.9, 0.75, 2.9, 0.38], [-1.6, 2.9, -0.75, 2.9, 0.38]] }, 1.1, -3);
    // Diplodocus: yatay boyun, kırbaç kuyruk
    hayvan(9, 10, -5.5, { sirt: 0x55604a, karin: 0xa9a47e, govde: [[[-9, 1.4], [-6, 1.9], [-3, 2.7], [-0.5, 2.8], [1, 2.7]], [0.02, 0.12, 0.6, 1.05, 0.6]], boyun: [[[0.9, 2.8], [2.8, 3.3], [4.8, 3.8], [6, 3.9], [6.7, 3.65]], [0.6, 0.3, 0.17, 0.2, 0.07]], bacaklar: [[0.7, 2.4, 0.6, 2.4, 0.3], [0.7, 2.4, -0.6, 2.4, 0.3], [-1.6, 2.7, 0.65, 2.7, 0.36], [-1.6, 2.7, -0.65, 2.7, 0.36]] }, 1.2, 4);
    const st = hayvan(10, 10, 1, { sirt: 0x6e5a2c, karin: 0xc4ac74, govde: [[[-3.6, 1.3], [-2.2, 1.45], [-0.8, 2], [0.4, 1.8], [1.2, 1.3]], [0.03, 0.22, 0.75, 0.6, 0.35]], boyun: [[[1.1, 1.3], [1.7, 1.05], [2.2, 0.95], [2.65, 0.85]], [0.35, 0.2, 0.18, 0.04]], bacaklar: [[0.8, 1.2, 0.45, 1.2, 0.17], [0.8, 1.2, -0.45, 1.2, 0.17], [-1.2, 1.7, 0.5, 1.7, 0.25], [-1.2, 1.7, -0.5, 1.7, 0.25]] }, 1.4, -3);
    const plaka = new T.Shape([[-0.35, 0], [-0.28, 0.45], [0, 0.8], [0.28, 0.45], [0.35, 0]].map(([x, y]) => new T.Vector2(x, y)));
    for (let i = 0; i < 17; i++) { const x = -2.6 + i * 0.22, y = x < -0.8 ? 1.5 + (x + 2.6) * 0.64 : 2.65 - (x + 0.8) * 0.5; const p = ekle(st.g, new T.ExtrudeGeometry(plaka, { depth: 0.05, bevelSize: 0.03, bevelThickness: 0.02 }), 0xa8542c, x, y - 0.12, i % 2 ? 0.14 : -0.18); p.scale.setScalar(1.05 - Math.abs(i - 9) * 0.07); }
    for (const [x, z] of [[-3.4, 1], [-3.4, -1], [-3, 1], [-3, -1]]) tup(st.g, [v(x, 1.34), v(x - 0.3, 1.9, z * 0.35), v(x - 0.55, 2.3, z * 0.55)], [0.09, 0.05, 0.005], 0xd8c8a0);
    const al = hayvan(10, 10, 2.4, { sirt: 0x7a4a26, karin: 0xd0a870, govde: [[[-4, 2], [-2.4, 2.1], [-0.8, 2.25], [0.2, 2.35], [1, 2.55]], [0.02, 0.2, 0.65, 0.7, 0.4]], boyun: [[[0.85, 2.5], [1.4, 3], [1.75, 3.35], [2.4, 3.35], [2.9, 3.2]], [0.42, 0.28, 0.4, 0.24, 0.1]], bacaklar: [[-0.5, 2.1, 0.45, 2.1, 0.3], [-0.5, 2.1, -0.45, 2.1, 0.3]] }, 2, 5);
    tup(al.bas, [v(0.85, 0.65), v(1.45, 0.45), v(1.95, 0.5)], [0.2, 0.13, 0.04], 0x8a5a30, 0xd0a870);
    for (let i = 0; i < 9; i++) for (const z of [-1, 1]) ekle(al.bas, new T.ConeGeometry(0.025, 0.11, 6), 0xf0e8d0, 1.15 + i * 0.09, 0.66 - i * 0.008, z * (0.18 - i * 0.012)).rotation.z = Math.PI;
    for (const z of [-0.4, 0.4]) { tup(al.g, [v(0.6, 2.2, z), v(0.8, 1.6, z * 1.3), v(1.3, 1.45, z * 1.3)], [0.17, 0.11, 0.06], 0x7a4a26); for (const k of [-0.1, 0, 0.1]) tup(al.g, [v(1.3, 1.45, z * 1.3), v(1.55, 1.3 + k, z * 1.3 + k)], [0.04, 0.004], 0x2a1c10); }
    const ar = yeni(s, 11, 11), ic = grup(ar), kanat: T.Group[] = [];
    tup(ic, [v(-2, 0), v(-0.8, 0.02), v(0, 0), v(0.6, 0.25), v(0.95, 0.3), v(1.3, 0.2)], [0.02, 0.08, 0.3, 0.1, 0.17, 0.02], 0x2c2a30, 0xc8bca8);
    const tuy = (u: T.Object3D, x: number, z: number, boy: number, a: number) => { const g = grup(u, x, 0, z); g.rotation.y = a; top(g, 0x34303a, -boy / 2, 0, 0, boy / 2, 0.012, 0.07); };
    for (let i = 0; i < 16; i++) for (const z of [-1, 1]) tuy(ic, -0.8 - i * 0.08, 0, 0.55, z * (0.55 + i * 0.012));
    for (const z of [-1, 1]) {
      const w = grup(ic, 0.15, 0.1, z * 0.2); kanat.push(w);
      tup(w, [v(0, 0, 0), v(0.25, 0, z * 0.7), v(0.05, 0, z * 1.5)], [0.09, 0.05, 0.02], 0x2c2a30);
      for (let i = 0; i < 14; i++) tuy(w, 0.1, z * (0.1 + i * 0.11), 0.6 + i * 0.025, -z * i * 0.035);
      top(ic, 0x0a0806, 1.02, 0.36, z * 0.14, 0.04);
    }
    oyna.push((t) => { ar.position.set(Math.sin(t * 0.4) * 2.5, 3.6 + Math.sin(t * 1.3) * 0.25, 4); ar.rotation.y = Math.cos(t * 0.4) > 0 ? -0.3 : Math.PI + 0.3; ar.rotation.x = 0.65; kanat.forEach((w, i) => (w.rotation.x = Math.sin(t * 5) * 0.6 * (i ? -1 : 1))); });
  }
  if (no === 3) {
    const gokyuzu = s.children[s.children.length - 1] as T.Mesh, gu = (gokyuzu.material as T.ShaderMaterial).uniforms;
    const isik = s.children[0] as T.DirectionalLight;
    for (let i = 0; i < 12; i++) agac(s, -19 + i * 3.4 + Math.sin(i * 4), -9 - (i % 3) * 3, 4.5 + (i % 3), "kozalak", sallan);
    // çiçek: kıvrık taç yapraklar, ortada erkek ve dişi organlar
    const tac = new T.SphereGeometry(1, 14, 14, 0, 1.15, 0.75, 1.55).rotateY(-0.57).translate(0, 0, 0);
    const cicek = (u: T.Object3D, x: number, y: number, z: number, b: number) => {
      const g = grup(u, x, y, z), pm = new T.MeshPhysicalMaterial({ color: 0xf6ead8, roughness: 0.55, sheen: 1, sheenColor: 0xffb8c8, side: T.DoubleSide });
      for (let k = 0; k < 9; k++) { const p = ekle(g, tac, pm, 0, b * (k < 5 ? 0.55 : 0.68), 0); p.scale.setScalar(b * (k < 5 ? 0.62 : 0.5)); p.rotation.y = k * 1.26; }
      for (let k = 0; k < 18; k++) { const q = k * 2.4, r = b * 0.2; tup(g, [v(0, 0), v(Math.cos(q) * r, b * 0.28, Math.sin(q) * r), v(Math.cos(q) * r * 1.3, b * 0.45, Math.sin(q) * r * 1.3)], [b * 0.012, b * 0.01, b * 0.028], 0xe8b830); }
      top(g, 0x8aa83a, 0, b * 0.2, 0, b * 0.1, b * 0.22, b * 0.1);
      return g;
    };
    const yapGeo = new T.SphereGeometry(1, 16, 10).scale(0.26, 0.015, 0.13).translate(0.26, 0, 0), yapMat = new T.MeshStandardMaterial({ color: 0x3f7a34, roughness: 0.6 });
    const cali = (x: number, z: number, b: number) => {
      const g = grup(s, x, -0.15, z);
      for (let k = 0; k < 6; k++) {
        const q = k * 1.05, uc = v(Math.cos(q) * b * 0.55, b * (0.7 + (k % 3) * 0.2), Math.sin(q) * b * 0.55);
        tup(g, [v(0, 0), v(uc.x * 0.4, uc.y * 0.6, uc.z * 0.4), uc], [0.06, 0.035, 0.02], 0x5a4630);
        for (let j = 0; j < 7; j++) { const y = ekle(g, yapGeo, yapMat); y.position.copy(uc).multiplyScalar(0.55 + j * 0.065); y.rotation.set(0, q + j * 2.2, 0.25); }
        if (k % 2 === 0) cicek(g, uc.x, uc.y, uc.z, 0.32);
      }
      sallan.push(g);
    };
    for (let i = 0; i < 16; i++) cali(Math.sin(i * 4.9) * 12, -1.5 - (i % 5) * 1.3, 0.8 + (i % 3) * 0.35);
    // yakın plan çiçekleri ve arı
    const yakin = yeni(s, 12, 13);
    for (const [x, y, z] of [[-0.9, 0.9, 4.6], [1.2, 1.2, 3.9]]) { tup(yakin, [v(x * 0.7, -0.2, z - 0.3), v(x, y * 0.6, z), v(x, y, z)], [0.09, 0.06, 0.05], 0x4a6a2a); cicek(yakin, x, y, z, 0.8).rotation.x = 0.45; }
    const ari = yeni(s, 13, 13), ag = grup(ari), kanat: T.Object3D[] = [];
    [[-0.34, 0.09, 0x2a1c0c], [-0.22, 0.14, 0xd89a20], [-0.11, 0.15, 0x2a1c0c], [0, 0.1, 0xd89a20], [0.1, 0.13, 0x6a4a18], [0.24, 0.1, 0x1c140a]].forEach(([x, r, renk]) => top(ag, renk, x, 0, 0, r * 0.75, r, r));
    const zarKanat = new T.MeshPhysicalMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.4, side: T.DoubleSide, roughness: 0.15 });
    for (const z of [-1, 1]) {
      const w = grup(ag, 0.05, 0.11, 0); kanat.push(w);
      ekle(w, new T.CircleGeometry(1, 24).scale(0.11, 0.3, 1).rotateX(Math.PI / 2), zarKanat, -0.08, 0, z * 0.3);
      top(ag, 0x140c06, 0.28, 0.04, z * 0.07, 0.05);
      tup(ag, [v(0.3, 0.07, z * 0.04), v(0.42, 0.18, z * 0.1), v(0.5, 0.14, z * 0.14)], [0.01, 0.006], 0x1c140a);
      for (const x of [-0.08, 0.04, 0.15]) tup(ag, [v(x, -0.08, z * 0.08), v(x - 0.03, -0.18, z * 0.18), v(x - 0.08, -0.27, z * 0.19)], [0.018, 0.01], 0x1c140a);
      top(ag, 0xffd030, -0.09, -0.21, z * 0.19, 0.035);
    }
    oyna.push((t) => {
      const f = (t % 8) / 8, git = T.MathUtils.smoothstep(f, 0.35, 0.5) - T.MathUtils.smoothstep(f, 0.85, 1);
      const x = T.MathUtils.lerp(-0.9, 1.2, git), ucus = Math.sin(git * Math.PI);
      ari.position.set(x, T.MathUtils.lerp(1.57, 1.87, git) + ucus * 0.55 + Math.sin(t * 6) * 0.015, T.MathUtils.lerp(4.6, 3.9, git));
      ag.rotation.y = f > 0.6 ? Math.PI : 0;
      kanat.forEach((w, i) => (w.rotation.x = Math.sin(t * 45) * 0.55 * (i ? 1 : -1)));
    });
    // dinozorlar
    const hayvan = (z: number, x0: number, o: Dino, hiz: number) => {
      const d = dino(yeni(s, 14, 15, 0, 0, z), o);
      oyna.push((t) => { d.g.position.set(x0 + Math.sin(t * 0.18) * 1.2, Math.abs(Math.sin(t * hiz)) * 0.05, 0); adimla(d.b, t * hiz, 0.18); d.bas.rotation.z = Math.sin(t * 0.6 + x0) * 0.08; });
      return d;
    };
    const rex = hayvan(-0.5, 3.2, { sirt: 0x4a3a24, karin: 0xb09468, govde: [[[-5.2, 2.6], [-3.2, 2.7], [-1.2, 2.9], [0, 2.9], [0.9, 3.1]], [0.03, 0.3, 0.85, 0.95, 0.6]], boyun: [[[0.7, 3.1], [1.4, 3.7], [1.9, 4.05], [2.9, 3.95], [3.45, 3.75]], [0.62, 0.45, 0.58, 0.34, 0.18]], bacaklar: [[-0.5, 2.7, 0.62, 2.7, 0.42], [-0.5, 2.7, -0.62, 2.7, 0.42]] }, 1.6);
    tup(rex.bas, [v(1.0, 0.65), v(1.8, 0.35), v(2.6, 0.38)], [0.32, 0.22, 0.09], 0x54422a, 0xb09468);
    for (let i = 0; i < 11; i++) for (const z of [-1, 1]) ekle(rex.bas, new T.ConeGeometry(0.04, 0.17, 7), 0xefe6cc, 1.5 + i * 0.11, 0.62 - i * 0.008, z * (0.27 - i * 0.015)).rotation.z = Math.PI;
    for (const z of [-0.6, 0.6]) { tup(rex.g, [v(0.6, 2.6, z), v(0.95, 2.15, z * 1.15), v(1.35, 2.2, z * 1.15)], [0.14, 0.09, 0.05], 0x4a3a24); for (const k of [-0.06, 0.06]) tup(rex.g, [v(1.35, 2.2, z * 1.15), v(1.55, 2.08, z * 1.15 + k)], [0.035, 0.004], 0x1c140c); }
    const tri = hayvan(1.8, -3.2, { sirt: 0x5c5238, karin: 0xb6a680, govde: [[[-3.4, 1.3], [-2.2, 1.8], [-1, 2.15], [0.2, 2.05], [1, 1.9]], [0.03, 0.4, 1.05, 0.95, 0.65]], boyun: [[[0.9, 1.9], [1.5, 1.95], [2.0, 1.85], [2.6, 1.45], [3.05, 1.15]], [0.65, 0.55, 0.52, 0.3, 0.14]], bacaklar: [[0.7, 1.6, 0.68, 1.6, 0.3], [0.7, 1.6, -0.68, 1.6, 0.3], [-1.5, 1.9, 0.72, 1.9, 0.36], [-1.5, 1.9, -0.72, 1.9, 0.36]] }, 1.3);
    const yaka = ekle(tri.bas, new T.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.0, 0.22, 1.15), 0x8a6a44, 0.45, 0.4, 0);
    yaka.rotation.z = 1.05;
    for (const z of [-0.3, 0.3]) tup(tri.bas, [v(1.05, 0.3, z), v(1.65, 0.75, z * 1.3), v(2.3, 0.82, z * 1.2)], [0.13, 0.07, 0.008], 0xe6dcc0);
    tup(tri.bas, [v(1.75, -0.15), v(1.98, 0.12), v(2.02, 0.32)], [0.1, 0.055, 0.006], 0xe6dcc0);
    tup(tri.bas, [v(2.05, -0.72), v(2.3, -0.9), v(2.32, -1.1)], [0.14, 0.08, 0.01], 0x3a3020);
    // K–Pg: göktaşı, parlama, kararan gökyüzü
    const tas = grup(s), kor = new T.MeshStandardMaterial({ color: 0x3a241a, emissive: 0xff7a20, emissiveIntensity: 1.6, roughness: 1 });
    ekle(tas, puruzluKaya(), kor).scale.setScalar(0.9);
    const iz = new T.MeshBasicMaterial({ color: 0xffb060, transparent: true, opacity: 0.35, blending: T.AdditiveBlending, depthWrite: false, fog: false });
    for (const [r, l] of [[0.85, 9], [0.5, 14]]) ekle(tas, new T.ConeGeometry(r, l, 24, 1, true).translate(0, l / 2, 0).rotateZ(-0.95), iz);
    const parlak = ekle(s, new T.SphereGeometry(1, 32, 24), new T.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }), -9, 0, -32);
    const gunduz = [gu.a.value.clone(), gu.b.value.clone()], gece = [new T.Color(0x140c0a), new T.Color(0x6a3a22)], sisG = (s.fog as T.Fog).color.clone();
    let bas0 = -1;
    oyna.push((t) => {
      if (adim !== 15) bas0 = -1; else if (bas0 < 0) bas0 = t;
      const e = bas0 < 0 ? 0 : t - bas0, dus = Math.min(1, e / 5);
      tas.visible = adim === 15 && e < 5;
      tas.position.set(T.MathUtils.lerp(14, -9, dus), T.MathUtils.lerp(17, 0.5, dus), -32);
      tas.children[0].rotation.set(t, t * 0.7, 0);
      const patla = T.MathUtils.clamp((e - 5) / 2.5, 0, 1);
      parlak.visible = e > 5 && patla < 1;
      parlak.scale.setScalar(1 + patla * 16);
      (parlak.material as T.MeshBasicMaterial).opacity = 1 - patla;
      const kara = adim === 16 ? 0.3 : T.MathUtils.smoothstep(e, 6, 12);
      gu.a.value.copy(gunduz[0]).lerp(gece[0], kara); gu.b.value.copy(gunduz[1]).lerp(gece[1], kara);
      (s.fog as T.Fog).color.copy(sisG).lerp(gece[1], kara);
      isik.intensity = 2.6 - 2 * kara;
    });
    // sonrası: eğreltiler yayılıyor, kuşlar hayatta
    const sonra = yeni(s, 16, 16);
    for (let i = 0; i < 46; i++) { const g = grup(sonra, Math.sin(i * 3.7) * 9, -0.2, Math.cos(i * 5.1) * 3.5 + 1.5); for (let k = 0; k < 7; k++) yaprak(g, 0.6 + (i % 4) * 0.18, 0x5f9438).rotation.set(0, k * 0.9, 0.3); }
    for (let i = 0; i < 4; i++) {
      const g = grup(sonra), w: T.Object3D[] = [];
      tup(g, [v(-0.5, 0), v(-0.2, 0), v(0.1, 0.03), v(0.32, 0.08), v(0.48, 0.06)], [0.02, 0.1, 0.14, 0.09, 0.01], 0x3a3430, 0xc8a878);
      for (const z of [-1, 1]) { const k = grup(g, 0, 0.05, 0); w.push(k); top(k, 0x4a423a, -0.08, 0, z * 0.42, 0.15, 0.015, 0.42); }
      oyna.push((t) => { g.position.set(((t * 1.1 + i * 3.3) % 16) - 8, 2.6 + i * 0.4 + Math.sin(t * 2 + i) * 0.2, i - 1); w.forEach((k, n) => (k.rotation.x = Math.sin(t * 9 + i) * 0.6 * (n ? -1 : 1))); });
    }
  }
  canlilar.forEach(([g]) => g.scale.setScalar(0.001));
  return { s, canlilar, oyna, sallan };
}

// Kamera: her adım için konum ve bakış noktası
const KAM = [[0, 3, 12, 0, 1, 0], [-1, 2, 8, 0, 0.5, 0], [0, 3, 11, 0, 2, -1], [0, 2, 7, 0, 1.2, 0], [0, 4, 15, 0, 2.5, -2], [1, 1.8, 8, 0, 0.5, 1], [0, 3.5, 11, 0, 2.5, 0], [0, 1.6, 7.5, 0, 0.6, 3], [0, 5, 20, 0, 3, -3], [1, 5, 21, 0, 3.8, -3], [0, 3.5, 14, 0, 2, 1], [0, 5, 9, 0, 3.5, 4], [0, 3, 11, 0, 1.2, 0], [0.15, 2.2, 6.7, 0.15, 1.45, 4.2], [0, 4.2, 14.5, 0, 2.2, 0], [0, 4, 15, -2, 4.5, -8], [0, 2.6, 10, 0, 1.4, 0]];
const GOK = ["linear-gradient(#5cc4d0, #0e5668 55%)", "linear-gradient(#b9c8a0, #4d6a55 60%)", "linear-gradient(#5b92c4, #cfdcd6 60%)", "linear-gradient(#4a86bc, #dce6d0)"];
const sahneler: ReturnType<typeof kur>[] = [];
let adim = 0, aktif = -1;
function sahneSec(no: number) {
  if (no === aktif) return;
  const ilk = aktif < 0;
  aktif = no;
  kutu.style.opacity = "0";
  setTimeout(() => { sahneler[no] ??= kur(no); kutu.style.background = GOK[no]; kutu.style.opacity = "1"; }, ilk ? 0 : 450);
}
// Kart: canlıya yaklaş, sürükleyerek döndür
const kureYas = kureKur(document.getElementById("kure")!);
const kontrol = new OrbitControls(kamera, cizer.domElement);
kontrol.enabled = false;
kontrol.enablePan = false;
let odak: T.Object3D | null = null;
const merkez = new T.Box3(), don = document.getElementById("don")!;
const kartlar = document.querySelectorAll<HTMLButtonElement>("aside button");
function birak() { odak = null; kontrol.enabled = false; don.hidden = true; document.getElementById("kure")?.style.setProperty("opacity", "1"); kartlar.forEach((k) => k.classList.remove("secili")); }
don.onclick = birak;
kartlar.forEach((k) => (k.onclick = () => {
  const n = +k.dataset.adim!;
  document.getElementById(`a${n}`)!.scrollIntoView({ behavior: "auto" });
  setTimeout(() => {
    const g = sahneler[+k.dataset.s!]?.canlilar.filter((c) => c[1] === n)[+k.dataset.sira!]?.[0];
    if (!g) return;
    g.scale.setScalar(1);
    g.updateMatrixWorld(true);
    odak = g;
    const m = merkez.setFromObject(g).getCenter(v(0, 0, 0)), boy = merkez.getSize(v(0, 0, 0)).length();
    kontrol.target.copy(m);
    kamera.position.copy(m).add(v(0.45, 0.25, 0.9).setLength(boy * 1.15 + 0.4));
    kontrol.enabled = true;
    don.hidden = false;
    document.getElementById("kure")!.style.opacity = "0";
    k.classList.add("secili");
  }, 700);
}));
const bolumler = document.querySelectorAll<HTMLElement>("section");
const izle = new IntersectionObserver((l) => l.forEach((g) => {
  if (!g.isIntersecting) return;
  const e = g.target as HTMLElement;
  adim = +e.dataset.i!;
  bolumler.forEach((b) => b.classList.toggle("secili", b === e));
  document.querySelectorAll("nav a[href^='#']").forEach((a, i) => a.classList.toggle("secili", i === +e.dataset.s!));
  birak();
  kureYas(+e.dataset.yas!);
  sahneSec(+e.dataset.s!);
  kartlar.forEach((k) => (k.hidden = k.dataset.s !== e.dataset.s));
  document.querySelectorAll("footer a").forEach((a) => a.classList.toggle("secili", a.getAttribute("href") === ["#a0", "#a4", "#a8", "#a12"][+e.dataset.s!]));
}), { rootMargin: "-55% 0px -44% 0px" });
bolumler.forEach((b) => izle.observe(b));
sahneSec(0);

new ResizeObserver(() => { cizer.setSize(kutu.clientWidth, kutu.clientHeight); kamera.aspect = kutu.clientWidth / kutu.clientHeight; kamera.updateProjectionMatrix(); }).observe(kutu);
const sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
const bak = v(0, 1, 0);
let mx = 0;
addEventListener("pointermove", (e) => (mx = e.clientX / innerWidth - 0.5));
kamera.position.set(0, 3, 12);
cizer.setAnimationLoop((ms) => {
  const d = sahneler[aktif];
  if (!d) return;
  const t = sakin ? 4 : ms / 1000, [x, y, z, a, b, c] = KAM[adim], uzak = Math.max(1, 1.15 / kamera.aspect);
  if (odak) {
    const m = merkez.setFromObject(odak).getCenter(v(0, 0, 0)), fark = m.sub(kontrol.target);
    kontrol.target.add(fark);
    kamera.position.add(fark);
    kontrol.update();
    bak.copy(kontrol.target);
  } else {
    kamera.position.lerp(v(x + mx, y, z * uzak), 0.04);
    kamera.lookAt(bak.lerp(v(a, b, c), 0.04));
  }
  d.canlilar.forEach(([g, bas, son]) => { const hedef = adim >= bas && adim <= son ? 1 : 0.001; g.scale.setScalar(T.MathUtils.lerp(g.scale.x, hedef, 0.06)); g.visible = g.scale.x > 0.02; });
  d.oyna.forEach((f) => f(t, 0));
  d.sallan.forEach((g, i) => (g.rotation.x = Math.sin(t * 0.8 + i) * 0.02));
  cizer.render(d.s, kamera);
});
