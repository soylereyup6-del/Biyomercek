import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { yerel } from "./gorsel";

const kutu = document.getElementById("olcek-sahne")!;
const tuval = kutu.querySelector("canvas")!, figur = kutu.querySelector("figure")!;
const DUZEY = JSON.parse(kutu.dataset.duzeyler!) as [string, string][];
const az = matchMedia("(prefers-reduced-motion: reduce)").matches;
const r = (a: number, b: number) => a + Math.random() * (b - a);
const mat = (color: number, opacity = 1) => new THREE.MeshStandardMaterial({ color, roughness: .45, metalness: .05, transparent: true, opacity, depthWrite: opacity === 1, side: THREE.DoubleSide });
const kure = new THREE.SphereGeometry(1, 24, 18), silindir = new THREE.CylinderGeometry(1, 1, 1, 20);
type G = THREE.Group;
const ekle = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, p: number[] = [0, 0, 0], s: number | number[] = 1) => {
  const o = new THREE.Mesh(geo, m); o.position.set(p[0], p[1], p[2]); typeof s === "number" ? o.scale.setScalar(s) : o.scale.set(s[0], s[1], s[2]); g.add(o); return o;
};
const bag = (g: G, a: THREE.Vector3, b: THREE.Vector3, m: THREE.Material, k = .07) => {
  const o = ekle(g, silindir, m, a.clone().add(b).multiplyScalar(.5).toArray(), [k, a.distanceTo(b), k]); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
};
const agac = (g: G, x: number, z: number, b: number, renk = 0x4f9a4a, yaprak = 260) => {
  const k = mat(0x7a573a); ekle(g, silindir, k, [x, -1.6 + b * .8, z], [b * .12, b * 1.6, b * .12]);
  for (let i = 0; i < 5; i++) { const a = i * 1.26; bag(g, new THREE.Vector3(x, -1.6 + b * 1.1, z), new THREE.Vector3(x + Math.cos(a) * b * .7, -1.6 + b * 2, z + Math.sin(a) * b * .7), k, b * .045); }
  const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), mat(renk), yaprak), n = new THREE.Object3D();
  for (let i = 0; i < yaprak; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(Math.cbrt(Math.random()) * b); n.position.set(x + v.x * 1.15, -1.6 + b * 2.1 + v.y * .75, z + v.z); n.scale.setScalar(b * r(.09, .17)); n.rotation.set(r(0, 6), r(0, 6), 0); n.updateMatrix(); im.setMatrixAt(i, n.matrix); im.setColorAt(i, new THREE.Color(renk).offsetHSL(r(-.03, .03), 0, r(-.08, .08))); }
  g.add(im);
};
const kloroplast = (g: G, p: number[], s: number) => { const o = ekle(g, kure, mat(0x4fbf5a), p, [s * 1.5, s * .8, s]); o.rotation.z = r(-.6, .6); };

// pürüzlü, ıslak görünümlü canlı yüzey + kenar ışıması (yüzey altı saçılma hissi)
const puru = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const k = c.getContext("2d")!; k.fillStyle = "#808080"; k.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) { const v = 60 + Math.random() * 140; k.fillStyle = `rgba(${v},${v},${v},.6)`; k.beginPath(); k.arc(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3, 0, 7); k.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
const kesit = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
function ten(renk: number, opacity = 1, cizgi = 0, parlak = 1) {
  const m = new THREE.MeshPhysicalMaterial({ color: renk, roughness: .42, clearcoat: .55, clearcoatRoughness: .3, sheen: .4, sheenColor: new THREE.Color(renk).offsetHSL(0, 0, .25), bumpMap: puru, bumpScale: 1.4, transparent: true, opacity, depthWrite: opacity === 1, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = "varying vec3 vy;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vy = position;");
    s.fragmentShader = "varying vec3 vy;\n" + s.fragmentShader
      .replace("#include <color_fragment>", cizgi ? `#include <color_fragment>\n diffuseColor.rgb *= .72 + .42*smoothstep(-.25,.25,sin(vy.x*${cizgi.toFixed(1)}));` : "#include <color_fragment>")
      .replace("#include <opaque_fragment>", `float kenar = pow(1.-abs(dot(normal, normalize(vViewPosition))), 2.6);\n outgoingLight += diffuse * kenar * ${(.9 * parlak).toFixed(2)};\n #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `ten${cizgi}-${parlak}`;
  return m;
}
// vücut yüzeyi: saydam, kenarları parlayan "röntgen" görünümü
const rontgen = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 1 } },
  vertexShader: `varying vec3 n, g; void main(){ n = normalize(normalMatrix*normal); vec4 m = modelViewMatrix*vec4(position,1.); g = -m.xyz; gl_Position = projectionMatrix*m; }`,
  fragmentShader: `uniform float k; varying vec3 n, g; void main(){ float f = pow(1.-abs(dot(normalize(n), normalize(g))), 1.8); gl_FragColor = vec4(mix(vec3(.12,.45,.6), vec3(.55,1.,.95), f), (.05 + .75*f)*k); }` });
// dallanabilen, çizgili kalp kası hücresi (ayrintili: açık kesitte miyofibril, mitokondri, çekirdek)
function miyosit(g: THREE.Object3D, nokta: number[][], R: number, ayrintili: boolean) {
  const yol = new THREE.CatmullRomCurve3(nokta.map((p) => new THREE.Vector3(...(p as [number, number, number]))));
  ekle(g, new THREE.TubeGeometry(yol, 120, R, 40), ten(0xc4545a, ayrintili ? .2 : .88, 26, ayrintili ? 1 : .7)).renderOrder = 2;
  for (const u of [0, 1]) { const p = yol.getPoint(u), o = ekle(g, new THREE.CylinderGeometry(R * 1.02, R * 1.02, .07, 40, 1), ten(0xf2c9a0), p.toArray()); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), yol.getTangent(u)); }
  const boy = yol.getLength();
  if (!ayrintili) { ekle(g, kure, ten(0x5b3a9e), yol.getPoint(r(.35, .65)).add(new THREE.Vector3(0, 0, R * .7)).toArray(), [R * .75, R * .42, R * .42]); return; }
  const fib = ten(0xd9646a, 1, 30), mito = ten(0xf0a24a);
  for (let i = 0; i < 9; i++) { const a = Math.PI * .75 + (i / 8) * Math.PI * 1.5, alt = new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, j) => yol.getPoint(j / 8).add(new THREE.Vector3(0, Math.sin(a) * R * .66, Math.cos(a) * R * .66))));
    ekle(g, new THREE.TubeGeometry(alt, 80, R * .13, 10), fib); }
  for (let i = 0; i < boy * 8; i++) { const a = r(0, 6.3), p = yol.getPoint(Math.random()).add(new THREE.Vector3(0, Math.sin(a) * R * .42, Math.cos(a) * R * .42)); const o = ekle(g, new THREE.CapsuleGeometry(R * .075, R * .16, 4, 10), mito, p.toArray()); o.rotation.z = 1.57 + r(-.2, .2); }
  if (boy > 4) { ekle(g, kure, ten(0x6a46b8), yol.getPoint(.47).toArray(), [R * .72, R * .4, R * .4]); ekle(g, kure, ten(0x2c1860), yol.getPoint(.47).add(new THREE.Vector3(.2, .05, R * .3)).toArray(), R * .14); }
}
// gerçek anatomi modelleri
const yukleyici = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), dosyalar: Record<string, Promise<THREE.Group>> = {};
const durum = kutu.querySelector(".yukleniyor")!;
function yukle(ad: string, hazirla: (m: THREE.Group) => void) {
  durum.textContent = "Model yükleniyor…";
  (dosyalar[ad] ||= yukleyici.loadAsync(`/anatomi/${ad}.glb`).then((g) => g.scene)).then((m) => { hazirla(m); durum.textContent = ""; ciz(); }, () => (durum.textContent = "Model yüklenemedi (public/anatomi klasörü)."));
}
// modeli ortalayıp verilen yüksekliğe getirir
const sar = (m: THREE.Object3D, boy: number) => { const kut = new THREE.Box3().setFromObject(m), o = boy / (kut.max.y - kut.min.y), g = new THREE.Group(), ic = new THREE.Group().add(m); ic.position.copy(kut.getCenter(new THREE.Vector3())).negate(); g.add(ic); g.scale.setScalar(o); return g; };
const atar = ten(0xd23b3f), toplar = ten(0x3f6fd0), kas = ten(0xa8444c), kapak = ten(0xf0d0b0);
for (const m of [atar, toplar, kas, kapak]) { m.clippingPlanes = []; m.bumpMap = null; }
function model(g: G, adlar_: string[], boy: number) {
  const hepsi = new THREE.Group(); let kalan = adlar_.length;
  adlar_.forEach((ad) => yukle(ad, (asil) => {
    const m = asil.clone();
    m.traverse((o: any) => { if (!o.isMesh) return; const yol: string[] = []; for (let p = o; p; p = p.parent) yol.push(p.name); const s = yol.join(" ").toLowerCase();
      if (ad === "vucut") { o.material = rontgen; o.renderOrder = 5; } else o.material = /valve|chord/.test(s) ? kapak : /vein|venous|vena|pulmonary_art/.test(s) ? toplar : /arter|aort|trunk/.test(s) ? atar : kas; });
    hepsi.add(m);
    if (!--kalan) g.add(sar(hepsi, boy));
  }));
}

const YAP: ((g: G) => void)[] = [
  (g) => { // karbon: 6 proton + 6 nötron, 2 + 4 elektron
    for (let i = 0; i < 12; i++) ekle(g, kure, mat(i % 2 ? 0xff6b6b : 0x8fa4d8), new THREE.Vector3().randomDirection().multiplyScalar(i ? .26 : 0).toArray(), .2);
    for (const [R, n] of [[1.1, 2], [2.1, 4]]) { const t = ekle(g, new THREE.TorusGeometry(R, .008, 6, 120), mat(0x3fd0c9, .5)); t.rotation.x = R; for (let i = 0; i < n; i++) ekle(t, kure, mat(0x7ff5ea), [Math.cos((i / n) * 6.283) * R, Math.sin((i / n) * 6.283) * R, 0], .11); }
    const p = new Float32Array(2400); for (let i = 0; i < 800; i++) new THREE.Vector3().randomDirection().multiplyScalar(r(.7, 2.4)).toArray(p, i * 3);
    g.add(new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(p, 3)), new THREE.PointsMaterial({ color: 0x3fd0c9, size: .025, transparent: true, opacity: .55 })));
  },
  (g) => { // glikoz (halka biçimi): C gri, O kırmızı, H beyaz
    const C = mat(0x6b7280), O = mat(0xff5a5a), H = mat(0xf2f4f8), B = mat(0xaab4cc);
    const halka = Array.from({ length: 6 }, (_, i) => new THREE.Vector3(Math.cos((i / 6) * 6.283) * 1.3, i % 2 ? .3 : -.3, Math.sin((i / 6) * 6.283) * 1.3));
    halka.forEach((v, i) => { ekle(g, kure, i ? C : O, v.toArray(), .34); bag(g, v, halka[(i + 1) % 6], B); if (!i) return;
      const d = v.clone().setY(0).normalize(), y = i % 2 ? 1 : -1, uc = v.clone().addScaledVector(d, .8), h = v.clone().add(new THREE.Vector3(0, y * .75, 0));
      bag(g, v, uc, B, .05); bag(g, v, h, B, .05); ekle(g, kure, H, h.toArray(), .18);
      const o = i === 5 ? uc.clone().addScaledVector(d, .7) : uc; if (i === 5) { ekle(g, kure, C, uc.toArray(), .3); bag(g, uc, o, B, .05); for (const s of [-.5, .5]) ekle(g, kure, H, [uc.x, uc.y + s, uc.z], .15); }
      ekle(g, kure, O, o.toArray(), .28); ekle(g, kure, H, o.clone().addScaledVector(d, .42).toArray(), .16); });
  },
  (g) => { // DNA
    const renk = [0xffa24a, 0x5aa9ff, 0x6fe08a, 0xc78bff].map((c) => mat(c)), o1 = mat(0x3fd0c9), o2 = mat(0xa78bfa);
    let a0: THREE.Vector3 | null = null, b0: THREE.Vector3 | null = null;
    for (let i = 0; i < 40; i++) { const t = (i / 10) * 6.283, y = (i - 20) * .14, a = new THREE.Vector3(Math.cos(t), y, Math.sin(t)), b = new THREE.Vector3(Math.cos(t + 2.5), y, Math.sin(t + 2.5)), o = a.clone().add(b).multiplyScalar(.5), k = Math.floor(r(0, 2)) * 2;
      ekle(g, kure, o1, a.toArray(), .13); ekle(g, kure, o2, b.toArray(), .13); bag(g, a, o, renk[k], .055); bag(g, o, b, renk[k + 1], .055); if (a0) { bag(g, a0, a, o1); bag(g, b0!, b, o2); } a0 = a; b0 = b; }
  },
  (g) => { // mitokondri: yarısı açık dış zar, kıvrımlı iç zar
    const dis = ekle(g, new THREE.SphereGeometry(1, 64, 48, Math.PI, Math.PI), ten(0xc8603f), [0, 0, 0], [2.8, 1.45, 1.45]);
    ekle(g, new THREE.SphereGeometry(1, 64, 48, Math.PI, Math.PI), ten(0xf2b48c), [0, 0, 0], [2.6, 1.28, 1.28]); dis.renderOrder = 1;
    const k = ten(0xf08a5a);
    for (let i = 0; i < 11; i++) { const x = -2.05 + i * .41, h = 1.18 * Math.sqrt(1 - (x / 2.6) ** 2), y = i % 2 ? 1 : -1;
      const yol = new THREE.CatmullRomCurve3(Array.from({ length: 7 }, (_, j) => new THREE.Vector3(x + Math.sin(j * 2.1 + i) * .09, y * h - y * j * h * .24, -.2 + Math.sin(j + i) * .2)));
      ekle(g, new THREE.TubeGeometry(yol, 40, .12, 10), k); }
    const dna = ekle(g, new THREE.TorusKnotGeometry(.2, .018, 90, 6, 3, 5), ten(0x7ff5ea), [.55, -.15, .5]); dna.rotation.x = .6;
    for (let i = 0; i < 90; i++) ekle(g, kure, ten(0xffe7c4), [r(-2, 2), r(-.8, .8), r(-.2, .7)], .032);
  },
  (g) => { // kalp kası hücresi
    miyosit(g, [[-3, 0, 0], [-1, .05, 0], [1, 0, 0], [3, .1, 0]], .95, true);
    miyosit(g, [[.3, .5, 0], [1.3, 1.25, 0], [2.6, 1.75, 0]], .55, true);
  },
  (g) => { // kalp kası dokusu
    for (let s = -2; s <= 2; s++) for (const z of [-.8, 0]) { const y = s * .82 + (z ? .4 : 0);
      miyosit(g, [[-3.2, y, z], [-1, y + r(-.15, .15), z], [1, y + r(-.15, .15), z], [3.2, y, z]], .36, false);
      if (s < 2) miyosit(g, [[r(-2, 1), y, z], [r(-.4, .6) + .6, y + .82, z]], .2, false); }
    const kan = ten(0xb3202c);
    for (const y of [-1.2, .45, 1.3]) { const yol = new THREE.CatmullRomCurve3(Array.from({ length: 8 }, (_, i) => new THREE.Vector3(-3.3 + i * .95, y + Math.sin(i * 1.7) * .16, .38)));
      ekle(g, new THREE.TubeGeometry(yol, 90, .09, 12), ten(0xd8505c, .45));
      for (let i = 0; i < 12; i++) { const o = ekle(g, new THREE.TorusGeometry(.045, .032, 8, 18), kan, yol.getPoint(i / 12).toArray()); o.rotation.set(r(0, 3), r(0, 3), 0); } }
  },
  (g) => model(g, ["kalp"], 4.2),
  (g) => model(g, ["damar"], 4.8),
  (g) => model(g, ["vucut", "damar", "kalp"], 4.8),
  (g) => { yukle("vucut-uzak", (m) => { for (let i = 0; i < 45; i++) { const k = m.clone(); k.traverse((o: any) => o.isMesh && (o.material = ten([0x3fd0c9, 0xa78bfa, 0x5ee0a0, 0xe7c46a][i % 4]))); const s = sar(k, r(1.1, 1.5)); s.position.set(((i % 9) - 4) * .78 + r(-.2, .2), -1 + r(-.04, .04), (Math.floor(i / 9) - 2) * .95 + r(-.2, .2)); s.rotation.y = r(0, 6); g.add(s); } }); ekle(g, silindir, mat(0x25385a), [0, -1.72, 0], [4, .08, 4]); },
  (g) => { // komünite
    yukle("vucut-uzak", (m) => { for (const [x, z] of [[-.9, 1.6], [-.3, 1.9], [1.2, 1.2], [.2, .4]]) { const k = m.clone(); k.traverse((o: any) => o.isMesh && (o.material = ten(0x7fa8ff))); const s = sar(k, 1.1); s.position.set(x, -1.1, z); g.add(s); } });
    agac(g, -2, -.5, 1); agac(g, 1.7, -1.1, .8); agac(g, -.2, -2, .65);
    for (let i = 0; i < 24; i++) ekle(g, new THREE.IcosahedronGeometry(1, 2), ten(0x5d9b45), [r(-3, 3), -1.5, r(-1, 2.6)], r(.1, .26));
    for (const [x, z] of [[2.2, 1.5], [2.5, 1.9], [-2.3, 1.8]]) { ekle(g, silindir, ten(0xeadfc8), [x, -1.45, z], [.07, .35, .07]); ekle(g, kure, ten(0xd9623f), [x, -1.25, z], [.22, .13, .22]); }
    ekle(g, silindir, mat(0x35663a), [0, -1.7, 0], [3.5, .1, 3.5]);
  },
  (g) => { // ekosistem
    ekle(g, silindir, ten(0x5b4632), [0, -2.05, 0], [3.5, .7, 3.5]); ekle(g, silindir, ten(0x3c7a3e), [0, -1.66, 0], [3.5, .12, 3.5]); ekle(g, silindir, mat(0x3aa0d8, .85), [.9, -1.56, .9], [1.3, .1, 1.3]);
    for (let i = 0; i < 26; i++) { const a = r(1.6, 6), R = r(.9, 3.1); agac(g, Math.cos(a) * R, Math.sin(a) * R, r(.25, .45), 0x4f9a4a, 70); }
    for (let i = 0; i < 9; i++) { const x = r(-1.6, .1), z = r(.6, 2.2); ekle(g, new THREE.BoxGeometry(1, 1, 1), ten(0xd8c8b0), [x, -1.45, z], [.24, .2, .24]); ekle(g, new THREE.ConeGeometry(.2, .16, 4), ten(0xa8503a), [x, -1.27, z]).rotation.y = .785; }
    ekle(g, kure, new THREE.MeshBasicMaterial({ color: 0xffd76a, transparent: true }), [-2.6, 2.1, -1], .45);
    for (let i = 0; i < 7; i++) ekle(g, kure, mat(0xe8eef8, .8), [1.2 + r(-.8, .8), 1.7 + r(-.2, .2), r(-.4, .4)], r(.25, .5));
  },
  (g) => { // biyosfer
    ekle(g, new THREE.SphereGeometry(2.3, 64, 48), new THREE.MeshStandardMaterial({ map: new THREE.TextureLoader().load("/dunya.jpg", () => ciz()), color: 0xffffff, roughness: .9, transparent: true }));
    ekle(g, new THREE.SphereGeometry(2.42, 48, 32), mat(0x5ab4ff, .14));
  },
];

const cizer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, alpha: true });
cizer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
const sahne = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(38, 1, .1, 50);
kamera.position.set(0, .8, 9); kamera.lookAt(0, 0, 0);
const gunes = new THREE.DirectionalLight(0xfff2dc, 2.4); gunes.position.set(3, 5, 4);
sahne.add(new THREE.HemisphereLight(0xcfe4ff, 0x1a2438, 1.8), gunes);
cizer.toneMapping = THREE.ACESFilmicToneMapping; cizer.localClippingEnabled = true;
sahne.environment = new THREE.PMREMGenerator(cizer).fromScene(new RoomEnvironment(), .04).texture; sahne.environmentIntensity = .35;
const arka = new THREE.DirectionalLight(0x7f6bff, 2.2); arka.position.set(-4, 1, -3); sahne.add(arka);
const kesitDugme = kutu.querySelector<HTMLButtonElement>(".kesit")!;
const kesitAyarla = (acik: boolean) => { kesitDugme.setAttribute("aria-pressed", String(acik)); for (const m of [atar, toplar, kas, kapak]) m.clippingPlanes = acik ? [kesit] : []; };
kesitDugme.onclick = () => { kesitAyarla(kesitDugme.getAttribute("aria-pressed") !== "true"); ciz(); };
const hazir: (THREE.Group | undefined)[] = [];
const grup = (i: number) => {
  if (hazir[i]) return hazir[i]!;
  const g = new THREE.Group(), ic = new THREE.Group(); YAP[i](ic); g.add(ic); g.visible = false; sahne.add(g); return (hazir[i] = g);
};
const solukluk = (g: THREE.Object3D, k: number) => g.traverse((o: any) => { const m = o.material; if (!m) return; m.userData.o ??= m.opacity; m.opacity = m.userData.o * k; });

const kat = [...kutu.querySelectorAll<HTMLElement>(".kat")], adlar = [...kutu.querySelectorAll<HTMLButtonElement>("[data-i]")];
const noktalar = [...kutu.querySelectorAll(".nokta")], surgu = kutu.querySelector("input")!, tur = kutu.querySelector<HTMLButtonElement>(".tur")!;
let no = -1, eski = -1, gecis = 1, yon = 1, saat = 0, don = 0, sur: number | null = null;
async function gercek(ad: string) {
  figur.hidden = true; if (!ad) return;
  let y = await yerel(ad);
  if (!y) try { const v = await (await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${ad}`)).json(); y = [v.thumbnail.source, `https://en.wikipedia.org/wiki/${ad}`]; } catch { return; }
  if (DUZEY[no][1] !== ad) return;
  const img = figur.querySelector("img")!; img.onload = () => (figur.hidden = false); img.src = y[0]; img.alt = ad.replace(/_/g, " "); figur.querySelector("a")!.href = y[1];
}
function sec(i: number) {
  i = (i + DUZEY.length) % DUZEY.length;
  if (i === no) return;
  if (eski >= 0 && hazir[eski]) hazir[eski]!.visible = false;
  yon = i > no ? 1 : -1; eski = no; no = i; don = 0; gecis = az || eski < 0 ? 1 : 0; grup(i).visible = true;
  kat.forEach((k, j) => (k.hidden = j !== i)); adlar.forEach((b, j) => b.setAttribute("aria-pressed", String(j === i))); noktalar.forEach((n, j) => n.classList.toggle("on", j === i));
  surgu.value = String(i); kesitDugme.hidden = DUZEY[i][0] !== "Organ"; kesitAyarla(false); durum.textContent = ""; gercek(DUZEY[i][1]); ciz();
}
const durdur = () => { clearInterval(saat); saat = 0; tur.textContent = "▶ Tur"; };
tur.onclick = () => { if (saat) return durdur(); tur.textContent = "❚❚ Durdur"; sec(no + 1); saat = window.setInterval(() => sec(no + 1), 5000); };
adlar.forEach((b, i) => (b.onclick = () => { durdur(); sec(i); }));
kutu.querySelectorAll<HTMLButtonElement>("[data-yon]").forEach((b) => (b.onclick = () => { durdur(); sec(no + Number(b.dataset.yon)); }));
surgu.addEventListener("input", () => { durdur(); sec(Number(surgu.value)); });
kutu.tabIndex = 0;
kutu.addEventListener("keydown", (e) => { if ((e.target as Element).tagName !== "INPUT" && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { durdur(); sec(no + (e.key === "ArrowRight" ? 1 : -1)); } });
tuval.addEventListener("pointerdown", (e) => { sur = e.clientX; tuval.setPointerCapture(e.pointerId); });
tuval.addEventListener("pointermove", (e) => { if (sur !== null) { don += (e.clientX - sur) * .01; sur = e.clientX; if (az) ciz(); } });
["pointerup", "pointercancel"].forEach((o) => tuval.addEventListener(o, () => (sur = null)));

let gorunur = false, kare = 0, once = 0;
function ciz(t = performance.now()) {
  cancelAnimationFrame(kare);
  const g = tuval.clientWidth, y = tuval.clientHeight;
  if (!g || !y || no < 0) return;
  const dt = Math.min(.05, (t - once) / 1000 || 0); once = t;
  gecis = Math.min(1, gecis + dt * 1.3);
  if (!az && sur === null) don += dt * .22;
  const k = 1 - Math.pow(1 - gecis, 3), yeni = grup(no);
  // büyüğe geçerken eski model küçülüp merkeze çekilir; küçüğe inerken büyüyerek kaybolur
  if (eski >= 0 && hazir[eski]) { const o = hazir[eski]!; o.visible = gecis < 1; o.scale.setScalar(yon > 0 ? 1 - .9 * k : 1 + 2 * k); solukluk(o, 1 - k); o.rotation.y = don; }
  yeni.scale.setScalar(yon > 0 ? 2.6 - 1.6 * k : .15 + .85 * k); solukluk(yeni, k); yeni.rotation.y = don;
  if (cizer.domElement.width !== Math.floor(g * cizer.getPixelRatio()) || cizer.domElement.height !== Math.floor(y * cizer.getPixelRatio())) { cizer.setSize(g, y, false); kamera.aspect = g / y; kamera.position.z = 9 / Math.min(1, (g / y) * .95); kamera.updateProjectionMatrix(); }
  // kalp atışı (yaklaşık 70/dk)
  if (DUZEY[no][0] === "Organ" && gecis === 1 && !az) { const f = (t / 857) % 1; yeni.scale.multiplyScalar(1 + .035 * Math.exp(-((f - .1) ** 2) * 300) + .022 * Math.exp(-((f - .32) ** 2) * 300)); }
  rontgen.uniforms.k.value = DUZEY[no][0] === "Organizma" ? k : 0;
  cizer.render(sahne, kamera);
  if (gorunur && !az) kare = requestAnimationFrame(ciz);
}
new IntersectionObserver(([e]) => { gorunur = e.isIntersecting; if (gorunur) { if (no < 0) sec(0); ciz(); } else durdur(); }).observe(kutu);
new ResizeObserver(() => ciz()).observe(tuval);
