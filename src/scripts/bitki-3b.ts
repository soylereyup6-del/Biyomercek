// Bitki hücresi: kesit görünümlü 3B model (Aşama 1: yalnızca yapı; organel süreç animasyonu yok)
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { organelYap } from "./organel-model";
import { organelBul, organelKonum } from "./organel-surec";
import { kloroplastKur } from "./kloroplast-anim";
import { mitokondriKur } from "./mitokondri-anim";
import { cekirdekKur, erKur, golgiKur, duvarKur } from "./organel-anim-3";
import { kofulKur, zarKur } from "./organel-anim-4";
import { peroksizomKur } from "./peroksizom-anim";
import { ribozomKur } from "./ribozom-anim";
import { birlestir } from "./birlestir";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const ANIMLAR = {
  kloroplast: kloroplastKur, mitokondri: mitokondriKur,
  cekirdek: cekirdekKur, ribozom: ribozomKur, golgi: golgiKur, er: erKur,
  koful: kofulKur, zar: zarKur, duvar: duvarKur, peroksizom: peroksizomKur,
} as const;

export function kur(kutu: HTMLElement) {
  const tuval = kutu.querySelector("canvas")!, az = false; // animasyonlar her cihazda kendiliğinden oynar
  const cizer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, alpha: true });
  cizer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.3 : 1.75)); cizer.toneMapping = THREE.ACESFilmicToneMapping; cizer.shadowMap.enabled = innerWidth >= 700; // telefonda gölge kapalı
  const sahne = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(32, 1, .1, 60), hucre = new THREE.Group();
  sahne.environment = new THREE.PMREMGenerator(cizer).fromScene(new RoomEnvironment(), .04).texture; sahne.environmentIntensity = .4;
  const isik = new THREE.DirectionalLight(0xfff0dc, 2.4); isik.position.set(3, 5, 7); isik.castShadow = true; isik.shadow.mapSize.setScalar(1024); isik.shadow.normalBias = .03;
  Object.assign(isik.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 });
  const arka = new THREE.DirectionalLight(0x7fb4ff, 1.4); arka.position.set(-6, 1, 2);
  sahne.add(hucre, isik, arka, new THREE.HemisphereLight(0xdfffe8, 0x14202a, .9));

  const r = (a: number, b: number) => a + Math.random() * (b - a), V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const puru = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const k = c.getContext("2d")!; k.fillStyle = "#808080"; k.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3000; i++) { const v = r(50, 205); k.fillStyle = `rgba(${v},${v},${v},.55)`; k.beginPath(); k.arc(r(0, 256), r(0, 256), r(1, 4), 0, 7); k.fill(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t; })();
  const doku = (ciz: (k: CanvasRenderingContext2D) => void, zemin: string, tekrar: number) => { const c = document.createElement("canvas"); c.width = c.height = 512; const k = c.getContext("2d")!; k.fillStyle = zemin; k.fillRect(0, 0, 512, 512); ciz(k); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(tekrar, tekrar); t.anisotropy = 8; return t; };
  const benek = doku((k) => { for (let i = 0; i < 2600; i++) { const v = r(165, 255) | 0; k.fillStyle = `rgba(${v},${v},${v},.5)`; k.beginPath(); k.arc(r(0, 512), r(0, 512), r(2, 11), 0, 7); k.fill(); } }, "#eeeeee", 2); benek.colorSpace = THREE.SRGBColorSpace;
  const lifli = doku((k) => { for (let i = 0; i < 1400; i++) { const x = r(0, 512), y = r(0, 512), a = (i % 2 ? .6 : -.6) + r(-.15, .15), v = r(40, 230) | 0; k.strokeStyle = `rgb(${v},${v},${v})`; k.lineWidth = r(1, 3); k.beginPath(); k.moveTo(x, y); k.lineTo(x + Math.cos(a) * 90, y + Math.sin(a) * 90); k.stroke(); } }, "#808080", .6);
  const mat = (color: number, opacity = 1, kabarti = 1.5) => new THREE.MeshPhysicalMaterial({ color, map: benek, sheen: .5, sheenColor: new THREE.Color(color).offsetHSL(0, 0, .2), sheenRoughness: .5, roughness: .45, clearcoat: .45, clearcoatRoughness: .35, bumpMap: puru, bumpScale: kabarti, transparent: opacity < 1, opacity, depthWrite: opacity === 1, side: THREE.DoubleSide });
  const ekle = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, p = [0, 0, 0], s: number | number[] = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(p[0], p[1], p[2]); typeof s === "number" ? o.scale.setScalar(s) : o.scale.set(s[0], s[1], s[2]); o.castShadow = m.opacity === 1; o.receiveShadow = true; g.add(o); return o; };
  const grup = (x: number, y: number, z: number, don = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.z = don; hucre.add(g); return g; };
  const boru = (g: THREE.Object3D, n: THREE.Vector3[], k: number, m: THREE.Material) => ekle(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n), n.length * 10, k, 8), m);
  const kure = new THREE.SphereGeometry(1, 28, 20), yarim = new THREE.SphereGeometry(1, 48, 28, Math.PI, Math.PI); // arka yarı: içi görünür
  const serp = (g: THREE.Object3D, k: number, m: THREE.Material, n: number, yer: () => THREE.Vector3) => { const o = new THREE.InstancedMesh(new THREE.SphereGeometry(k, 8, 6), m, n), d = new THREE.Object3D(); for (let i = 0; i < n; i++) { d.position.copy(yer()); d.updateMatrix(); o.setMatrixAt(i, d.matrix); } g.add(o); };

  // --- duvar, orta lamel, zar, sitoplazma
  const adla = (n: string) => hucre.children.forEach((o) => { o.name ||= n; });
  const cerceve = (w: number, h: number, k: number, yol: THREE.Path = new THREE.Shape()) => { const x = w / 2, y = h / 2; yol.moveTo(-x + k, -y); yol.lineTo(x - k, -y); yol.quadraticCurveTo(x, -y, x, -y + k); yol.lineTo(x, y - k); yol.quadraticCurveTo(x, y, x - k, y); yol.lineTo(-x + k, y); yol.quadraticCurveTo(-x, y, -x, y - k); yol.lineTo(-x, -y + k); yol.quadraticCurveTo(-x, -y, -x + k, -y); return yol; };
  const halka = (w: number, h: number, kal: number, derin: number, m: THREE.Material, z: number) => { const s = cerceve(w, h, .55) as THREE.Shape; s.holes.push(cerceve(w - 2 * kal, h - 2 * kal, .55 - kal / 2, new THREE.Path()) as THREE.Path);
    return ekle(hucre, new THREE.ExtrudeGeometry(s, { depth: derin, bevelEnabled: true, bevelSize: .025, bevelThickness: .04, bevelSegments: 3, curveSegments: 24 }), m, [0, 0, z]); };
  halka(7, 5, .04, 2.2, mat(0xd9e8a8), -1.1); const duvarMat = mat(0x7f9f45, 1, 5); duvarMat.bumpMap = lifli; halka(6.92, 4.92, .24, 2.2, duvarMat, -1.1); adla("Hücre duvarı"); halka(6.44, 4.44, .06, 2.24, mat(0xf0c46a), -1.12);
  adla("Hücre zarı");
  ekle(hucre, new THREE.ExtrudeGeometry(cerceve(6.92, 4.92, .55) as THREE.Shape, { depth: .12, bevelEnabled: false }), mat(0x5f7f35, 1, 4), [0, 0, -1.22]);
  adla("Hücre duvarı");
  ekle(hucre, new THREE.ShapeGeometry(cerceve(6.34, 4.34, .5) as THREE.Shape), mat(0x3f6b52, 1, 2), [0, 0, -1.08]);
  adla("Sitoplazma");
  const lif = mat(0xb8d478);
  for (let i = 0; i < 70; i++) { const ust = i % 2, yan = i < 44; const x = yan ? r(-3, 3) : (ust ? 3.34 : -3.34), y = yan ? (ust ? 2.34 : -2.34) : r(-2, 2); boru(hucre, [V(x - (yan ? .3 : .06), y - (yan ? .06 : .3), 1.14), V(x, y, 1.16), V(x + (yan ? .3 : .06), y + (yan ? .06 : .3), 1.14)], .012, lif); }
  for (const [x, y, d] of [[-1.6, 2.33, 0], [-1.4, 2.33, 0], [1.9, -2.33, 0], [2.1, -2.33, 0], [3.33, .5, 1], [3.33, .7, 1]]) ekle(hucre, new THREE.CylinderGeometry(.045, .045, .34, 12), mat(0x2f6f7a), [x, y, .2]).rotation.z = d ? 1.571 : 0; // plazmodezm

  adla("Plazmodezma");
  // --- büyük merkezi koful (tonoplast)
  const kofulGeo = new THREE.SphereGeometry(1, 96, 64), kp = kofulGeo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < kp.count; i++) { v.fromBufferAttribute(kp, i); v.multiplyScalar(1 + .07 * Math.sin(v.x * 4 + v.y * 2) * Math.cos(v.y * 3.5) + .04 * Math.sin(v.z * 6 + v.x * 3)); kp.setXYZ(i, v.x, v.y, v.z); } kofulGeo.computeVertexNormals();
  const koful = grup(.55, -.1, -.2);
  ekle(koful, kofulGeo, new THREE.MeshPhysicalMaterial({ color: 0x8fd0ee, roughness: .08, clearcoat: 1, transparent: true, opacity: .34, depthWrite: false }), [0, 0, 0], [2.1, 1.48, .9]);
  ekle(koful, kofulGeo, mat(0x6fb4dc, .12, 0), [0, 0, 0], [2.02, 1.4, .85]);

  adla("Merkezi koful (tonoplast)");
  // --- çekirdek: çift zar, porlar, kromatin, çekirdekçik
  const cek = grup(-2.02, .8, .05);
  ekle(cek, yarim, mat(0x8660c8, 1, 3), [0, 0, 0], .9); ekle(cek, yarim, mat(0xb79be8), [0, 0, .01], .82);
  ekle(cek, yarim, mat(0x6a46a8, 1, 5), [0, 0, .02], .76);
  for (const [k, c] of [[.86, 0xd9c8ff], [.79, 0x9a78d8]]) ekle(cek, new THREE.TorusGeometry(k, .028, 10, 90), mat(c));
  const por = new THREE.TorusGeometry(.04, .016, 8, 16), porMat = mat(0x3d2a72);
  for (let i = 0; i < 46; i++) { v.randomDirection(); v.z = -Math.abs(v.z) * .9 + .12; v.normalize(); ekle(cek, por, porMat, v.clone().multiplyScalar(.905).toArray()).lookAt(cek.position.clone().add(v.clone().multiplyScalar(3))); }
  const krom = mat(0x4a2d8c);
  for (let i = 0; i < 16; i++) { let p = V(r(-.45, .45), r(-.45, .45), r(-.4, -.05)); const n = [p]; for (let j = 0; j < 5; j++) { p = p.clone().add(V(r(-.18, .18), r(-.18, .18), r(-.08, .08))).clampLength(0, .66); p.z = Math.min(p.z, .02); n.push(p); } boru(cek, n, .022, krom); }
  ekle(cek, kure, mat(0x35206a, 1, 4), [.2, .15, -.12], .24);

  adla("Çekirdek");
  // --- granüllü ER (çekirdek zarıyla bağlantılı) ve ribozomlar
  const er = mat(0x4f8fd0, 1, 2), ribo = mat(0xf4ecc8, 1, 0);
  [1.04, 1.2, 1.36].forEach((R, i) => { const bas = 3.5 + i * .15, boy = 2.5 - i * .25, nok = Array.from({ length: 14 }, (_, j) => { const a = bas + (j / 13) * boy, k = R + Math.sin(j * 1.9 + i) * .045; return V(cek.position.x + Math.cos(a) * k, cek.position.y + Math.sin(a) * k, -.12); });
    const serit = boru(hucre, nok, .05, er); serit.scale.z = 4; serit.position.z = .36;
    serp(hucre, .022, ribo, 60, () => { const q = nok[Math.floor(r(0, 13))].clone().lerp(nok[Math.floor(r(0, 13)) + 1] || nok[13], 0); const u = q.clone().sub(cek.position).setZ(0).normalize(); return q.addScaledVector(u, Math.random() < .5 ? .065 : -.065).setZ(r(-.2, .15)); }); });
  boru(hucre, [V(-2.9, .55, 0), V(-3.02, .2, 0), V(-2.8, -.15, 0)], .05, er);
  adla("Granüllü ER");
  // --- granülsüz ER: dallanan boru ağı
  const aer = mat(0x46b89a, 1, 1);
  for (let i = 0; i < 6; i++) { const y = -.55 - i * .09; boru(hucre, [V(-2.95, y - r(0, .5), r(-.3, .2)), V(-2.5, y + r(-.2, .2), r(-.3, .2)), V(-2.1, y - r(0, .4), r(-.3, .2)), V(-1.7, y + r(-.25, .15), r(-.3, .2))], .045, aer); }

  adla("Düz ER");
  // --- Golgi: kıvrık sarnıçlar ve kesecikler
  for (const [x, y, don, b] of [[-2.35, -1.55, .25, 1], [2.55, 1.6, 3.5, .75]]) { const g = grup(x, y, .15, don); g.scale.setScalar(b);
    for (let i = 0; i < 6; i++) { const w = .62 - Math.abs(i - 2) * .06, n = Array.from({ length: 9 }, (_, j) => { const t = (j / 8 - .5) * 2; return V(t * w, i * .115 - t * t * .22, 0); }); const s = boru(g, n, .038, mat(i < 2 ? 0xd8a53a : i < 4 ? 0xecc257 : 0xf6da8a)); s.scale.z = 5; for (const t of [n[0], n[8]]) ekle(g, kure, mat(0xecc257), t.toArray(), .06); }
    for (let i = 0; i < 9; i++) ekle(g, kure, mat(0xf3d67e), [r(-.85, .85), r(-.2, .85), r(-.1, .3)], r(.04, .085)); }

  adla("Golgi aygıtı");
  // --- kloroplastlar: çift zar, granum yığınları, stroma lamelleri
  const kl = [mat(0x2f7d32, 1, 2), mat(0x9ed06a), mat(0x1f6b2c, 1, 1), mat(0x66ad4a)], disk = new THREE.CylinderGeometry(.075, .075, .026, 18);
  for (const [x, y, don, b] of [[-.95, 1.72, .05, 1], [.45, 1.78, -.08, 1.08], [1.75, 1.62, -.25, .9], [2.72, .55, 1.45, 1], [2.72, -.75, 1.75, .95], [1.55, -1.75, .2, 1.05], [.1, -1.82, -.05, 1], [-1.15, -1.72, -.3, .9]]) {
    const g = grup(x, y, .2, don); g.scale.setScalar(b); g.userData.hareket = true;
    ekle(g, yarim, kl[0], [0, 0, 0], [.58, .31, .3]); ekle(g, yarim, kl[1], [0, 0, .008], [.53, .265, .25]);
    for (const [k, m] of [[1, kl[0]], [.9, kl[3]]] as const) { const t = ekle(g, new THREE.TorusGeometry(1, .032, 8, 64), m); t.scale.set(.57 * k, .3 * k, .6); }
    [[-.33, 0], [-.14, .07], [.06, -.06], [.24, .05], [.39, -.03]].forEach(([gx, gy], i, l) => { for (let j = 0; j < 5; j++) ekle(g, disk, kl[2], [gx, gy - .07 + j * .033, -.08]); if (i) boru(g, [V(l[i - 1][0], l[i - 1][1], -.08), V((gx + l[i - 1][0]) / 2, gy, -.1), V(gx, gy, -.08)], .011, kl[3]); });
  }
  adla("Kloroplast");
  // --- mitokondriler: dış zar, iç zarın kristaları
  const mt = [mat(0xc25f3c, 1, 2), mat(0xf4c09a), mat(0xe8855a)];
  for (const [x, y, don, b] of [[-2.65, -.55, 1.2, .9], [-1.05, 1.05, -.5, .85], [-1.25, -1.22, .5, 1], [2.45, -1.5, -.7, .85], [2.75, 1.05, .9, .65], [1.15, 1.36, .15, .7]]) {
    const g = grup(x, y, .3, don); g.scale.setScalar(b); g.userData.hareket = true;
    ekle(g, yarim, mt[0], [0, 0, 0], [.43, .2, .2]); ekle(g, yarim, mt[1], [0, 0, .006], [.385, .16, .16]);
    const t = ekle(g, new THREE.TorusGeometry(1, .06, 8, 64), mt[0]); t.scale.set(.41, .185, .35);
    boru(g, Array.from({ length: 17 }, (_, i) => V(-.31 + i * .039, (i % 2 ? .11 : -.11) * Math.sin((Math.PI * (i + 1)) / 18), -.04)), .02, mt[2]);
  }
  adla("Mitokondri");
  // --- peroksizomlar, serbest ribozomlar, hücre iskeleti
  for (const [x, y] of [[-1.35, .1], [-1.75, -1.05], [2.7, -.1], [-.25, 1.38]]) { ekle(hucre, kure, mat(0xd9c25a, .55), [x, y, .45], .17); ekle(hucre, new THREE.OctahedronGeometry(.07), mat(0x8a6d1a), [x, y, .45]); }
  adla("Peroksizom");
  serp(hucre, .011, ribo, 500, () => V(r(-3.05, 3.05), r(-2.05, 2.05), r(-1, -.4)));
  adla("Ribozom");
  const iskelet = mat(0xbfe8d0, .1, 0);
  for (let i = 0; i < 18; i++) boru(hucre, [V(r(-3, 3), r(-2, 2), -.95), V(r(-2, 2), r(-1.5, 1.5), -.8), V(r(-3, 3), r(-2, 2), -.95)], .006, iskelet);

  adla("Hücre iskeleti");
  // canlı hücre: kloroplast ve mitokondriler sitoplazmada yavaşça dolaşır, kesecikler taşınır
  if ((kutu as any).al) { cizer.forceContextLoss(); return (kutu as any).al(hucre); }
  const gezen = hucre.children.filter((o) => o.userData.hareket).map((o, i) => ({ o: o as THREE.Group, i, x: o.position.x, y: o.position.y, z: o.rotation.z }));
  gezen.forEach((g) => birlestir(g.o));
  const bozulan = new Set<THREE.BufferGeometry>(), n3 = new THREE.Vector3();
  hucre.traverse((o) => { if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh || bozulan.has(o.geometry) || !(o.geometry instanceof THREE.SphereGeometry) || o.geometry.parameters.widthSegments < 40) return; bozulan.add(o.geometry); const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { n3.fromBufferAttribute(p, i); n3.multiplyScalar(1 + .035 * Math.sin(n3.x * 9 + n3.y * 4) * Math.cos(n3.y * 7 - n3.z * 5)); p.setXYZ(i, n3.x, n3.y, n3.z); } o.geometry.computeVertexNormals(); });
  for (const [renk, boy, adet] of [[0x9ccfae, .016, 900], [0xd6c98a, .024, 350], [0x7fb0c8, .034, 140]]) serp(hucre, boy, mat(renk, 1, 0), adet, () => { let x = 0, y = 0; do { x = r(-3, 3); y = r(-2.02, 2.02); } while (((x - .55) / 2.15) ** 2 + ((y + .1) / 1.52) ** 2 < 1); return V(x, y, r(-1.02, -.2)); });
  birlestir(hucre);
  const kesecikler = Array.from({ length: 10 }, (_, i) => ({ o: ekle(hucre, kure, mat(i < 5 ? 0x9ad0ff : 0xf6da8a), [0, 0, .5], .065), a: i < 5 ? V(-2.15, -.55, .5) : V(-2.4, -1.45, .5), b: i < 5 ? V(-2.35, -1.45, .5) : V(-3.05, -1.85, .5), f: (i % 5) / 5 }));
  const canlandir = (s: number) => {
    for (const g of gezen) { g.o.position.x = g.x + Math.sin(s * .5 + g.i * 1.7) * .09; g.o.position.y = g.y + Math.cos(s * .4 + g.i) * .07; g.o.rotation.z = g.z + Math.sin(s * .35 + g.i * 2) * .1; }
    for (const k of kesecikler) k.o.position.lerpVectors(k.a, k.b, (s * .18 + k.f) % 1);
  };

  // --- kamera: yumuşak salınım, döndürme, yakınlaştırma, organele yaklaşma ve geri dönüş
  const kontrol = new OrbitControls(kamera, tuval);
  Object.assign(kontrol, { enableDamping: true, enablePan: false, minDistance: 2.2, maxDistance: 24, minAzimuthAngle: -1.15, maxAzimuthAngle: 1.15, minPolarAngle: .65, maxPolarAngle: 2.25, enableZoom: false });
  tuval.style.touchAction = "pan-y";
  let uzaklik = 14, serbest = false, kare = 0, gorunur = false;
  const genelKonum = () => V(.22, .2, 1).normalize().multiplyScalar(uzaklik * (detay ? .7 : 1));
  const genel = () => { kamera.position.copy(genelKonum()); kontrol.target.set(0, 0, 0); hucre.rotation.set(0, 0, 0); serbest = false; iste(); };
  let etiketler = ([["Hücre duvarı", -2.7, 2.38, 1.15], ["Hücre zarı", 3.17, -1.4, 1.1], ["Merkezi koful", .6, -.1, .75], ["Çekirdek", -2, .8, .5], ["Granüllü ER", -2.35, -.35, .4], ["Granülsüz ER", -1.9, -.9, .1], ["Golgi aygıtı", -2.35, -1.55, .4], ["Kloroplast", .45, 1.8, .5], ["Mitokondri", -1.25, -1.22, .55], ["Peroksizom", 2.7, -.1, .7], ["Ribozomlar", -1.2, .5, .1]] as const).map(([ad, x, y, z]) => { const e = document.createElement("span"); e.textContent = ad; e.hidden = true; kutu.append(e); return { e, p: V(x, y, z) }; });
  let detay: THREE.Group | null = null, aktifId: string | null = null, sonHedef = V(0, 0, .2);
  let organelAnim: ReturnType<typeof kloroplastKur> | null = null;
  const genelAdlar = etiketler;
  let oynuyor = false, once = 0;
  let gecis: { basP: THREE.Vector3; basH: THREE.Vector3; p: THREE.Vector3; h: THREE.Vector3; sure: number; bitince: () => void; t: number } | null = null;
  const gecisBaslat = (h: THREE.Vector3, p: THREE.Vector3, sure: number, bitince: () => void) => {
    gecis = { basP: kamera.position.clone(), basH: kontrol.target.clone(), p, h, sure, bitince, t: performance.now() };
    iste();
  };
  function ciz(t = 0) {
    const g = tuval.clientWidth, y = tuval.clientHeight;
    if (!g || !y) return;
    if (!serbest && !az && !detay && !gecis) hucre.rotation.y = Math.sin(t / 4200) * .16;
    const dt = once ? Math.min((t - once) / 1000, .05) : 0; once = t;
    if (gecis) {
      const k = Math.min((performance.now() - gecis.t) / gecis.sure, 1), s = k * k * (3 - 2 * k);
      kontrol.target.lerpVectors(gecis.basH, gecis.h, s);
      kamera.position.lerpVectors(gecis.basP, gecis.p, s);
      if (k === 1) { const bitince = gecis.bitince; gecis = null; bitince(); }
    }
    if (!detay) canlandir(t / 1000);
    if (organelAnim) organelAnim.guncelle(dt, t / 1000);
    kontrol.update();
    cizer.render(sahne, kamera);
    // Etiketleri yerleştir; üst üste gelenleri en yakın boş yere kaydır
    const G = tuval.clientWidth, Y = tuval.clientHeight;
    const liste: { e: HTMLElement; x: number; y: number; g: number; h: number }[] = [];
    for (const { e, p } of etiketler) {
      if (e.hidden) continue;
      v.copy(p).applyMatrix4((detay ?? hucre).matrixWorld).project(kamera);
      const disarida = v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1;
      e.style.opacity = disarida ? "0" : "1";
      if (!disarida) liste.push({ e, x: ((v.x + 1) / 2) * G, y: ((1 - v.y) / 2) * Y, g: e.offsetWidth + 4, h: e.offsetHeight + 3 });
    }
    const dolu: typeof liste = [];
    for (const l of liste.sort((m, n) => m.y - n.y)) {
      const carpar = (y: number) => dolu.some((d) => Math.abs(d.x - l.x) < (d.g + l.g) / 2 && Math.abs(d.y - y) < (d.h + l.h) / 2);
      let y = l.y;
      for (let i = 1; carpar(y) && i <= 12; i++) y = l.y + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * l.h;
      l.y = y; dolu.push(l);
      l.e.style.left = `${(l.x / G) * 100}%`; l.e.style.top = `${(l.y / Y) * 100}%`;
    }
    if (gorunur && (!az || oynuyor || gecis)) kare = requestAnimationFrame(ciz);
  }
  const iste = () => { cancelAnimationFrame(kare); if (gorunur) kare = requestAnimationFrame(ciz); };
  kontrol.addEventListener("start", () => (serbest = true)); kontrol.addEventListener("change", () => az && iste());
  addEventListener("wheel", (e) => (kontrol.enableZoom = e.ctrlKey || e.shiftKey || document.fullscreenElement === kutu), { capture: true, passive: true });
  tuval.addEventListener("pointerdown", (e) => e.pointerType === "touch" && (kontrol.enableZoom = true), true);
  const yakin = (k: number) => {
    const fark = kamera.position.clone().sub(kontrol.target).multiplyScalar(k).clampLength(kontrol.minDistance, kontrol.maxDistance);
    kamera.position.copy(kontrol.target).add(fark);
    iste();
  };
  kutu.querySelector<HTMLButtonElement>("[data-is=yakin]")!.onclick = () => yakin(.82);
  kutu.querySelector<HTMLButtonElement>("[data-is=uzak]")!.onclick = () => yakin(1.22);
  kutu.querySelector<HTMLButtonElement>("[data-is=sifirla]")!.onclick = () => { gecis = null; genel(); };
  const ad = kutu.querySelector<HTMLButtonElement>("[data-is=adlar]")!;
  ad.onclick = () => {
    const ac = ad.getAttribute("aria-pressed") !== "true";
    ad.setAttribute("aria-pressed", String(ac));
    if (organelAnim) organelAnim.setEtiketAcik(ac);
    else etiketler.forEach((x) => (x.e.hidden = !ac));
    iste();
  };

  const bolum = kutu.closest("#hucre")!;
  const secimDugmeleri = [...bolum.querySelectorAll<HTMLButtonElement>("[data-organel]")];
  const oAd = bolum.querySelector<HTMLElement>(".o-ad"), oBilgi = bolum.querySelector<HTMLElement>(".o-bilgi");
  const panelGuncelle = (id: string | null) => {
    secimDugmeleri.forEach((b) => {
      const aktif = b.dataset.organel === id;
      b.setAttribute("aria-pressed", String(aktif));
      if (aktif) b.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    });
    const secilen = id ? secimDugmeleri.find((b) => b.dataset.organel === id) : null;
    if (oAd) oAd.textContent = secilen?.dataset.ad ?? "Hücreyi keşfet";
    if (oBilgi) oBilgi.textContent = secilen?.dataset.bilgi ?? "Yukarıdaki düğmelerden veya 3B hücreden bir organel seç.";
  };

  // organel düğmesi: ayrıntılı modeli aç ve geri dön
  const don = document.createElement("button"); don.type = "button"; don.textContent = "Tüm hücre"; don.hidden = true; kutu.querySelector(".arac3b")!.prepend(don);
  const detayTemizle = () => {
    if (organelAnim) { organelAnim.temizle(); organelAnim = null; }
    etiketler.forEach((x) => (x.e.hidden = true));
    if (detay) { sahne.remove(detay); detay.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } }); etiketler.forEach((x) => x.e.remove()); detay = null; }
  };
  const goster = (id: string | null) => {
    aktifId = id;
    detayTemizle();
    panelGuncelle(id);
    const kurucu = id ? ANIMLAR[id as keyof typeof ANIMLAR] : undefined;
    if (kurucu) {
      organelAnim = kurucu(kutu, mat, kamera, kontrol);
      detay = organelAnim.grup;
      etiketler = organelAnim.etiketler;
      sahne.add(detay);
    } else if (id) {
      const o = organelYap(id, mat); detay = o.grup; birlestir(detay); if (id === "ribozom") detay.position.y = -.5; sahne.add(detay);
      etiketler = o.adlar.map(([a, x, y, z]) => { const e = document.createElement("span"); e.textContent = a; kutu.append(e); return { e, p: V(x, y, z) }; });
    } else etiketler = genelAdlar;
    hucre.visible = true; hucre.rotation.set(0, 0, 0); gecis = null; oynuyor = false;
    tuval.style.background = "";
    if (id && detay) { detay.visible = false; hucre.visible = true; genel(); cizer.toneMappingExposure = .14; cizer.render(sahne, kamera); tuval.style.background = `url(${tuval.toDataURL()}) center / cover`; cizer.toneMappingExposure = 1; detay.visible = true; hucre.visible = false; }
    don.hidden = !id; if (!az) tuval.animate([{ opacity: .15 }, { opacity: 1 }], { duration: 450, easing: "ease-out" });
    const acik = !!id && innerWidth >= 600;
    ad.setAttribute("aria-pressed", String(acik));
    if (organelAnim) organelAnim.setEtiketAcik(acik);
    else { etiketler.forEach((x) => (x.e.hidden = !acik)); genel(); }
  };
  const hucreyeDon = () => {
    if (!detay || gecis) return;
    aktifId = null;
    detayTemizle();
    panelGuncelle(null);
    etiketler = genelAdlar;
    hucre.visible = true; hucre.rotation.set(0, 0, 0); tuval.style.background = "";
    don.hidden = true; ad.setAttribute("aria-pressed", "false");
    kamera.position.copy(sonHedef).add(V(0, 0, 4.2));
    kontrol.target.copy(sonHedef);
    serbest = true;
    gecisBaslat(V(0, 0, 0), genelKonum(), 650, () => { serbest = false; });
  };
  don.onclick = hucreyeDon;

  const dugme = (yazi: string) => { const b = document.createElement("button"); b.type = "button"; b.textContent = yazi; b.hidden = true; don.after(b); return b; };
  const tam = dugme("Tam ekran"); tam.hidden = !document.fullscreenEnabled;
  tam.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : kutu.requestFullscreen());
  document.addEventListener("fullscreenchange", () => (tam.textContent = document.fullscreenElement ? "Tam ekrandan çık" : "Tam ekran"));

  const yaklasVeAc = (id: string, hedefNokta?: THREE.Vector3) => {
    if (gecis || aktifId === id) return;
    if (detay) { goster(id); return; }
    hucre.updateMatrixWorld();
    const nokta = hedefNokta ? hedefNokta.clone() : V(...organelKonum(id)).applyMatrix4(hucre.matrixWorld);
    sonHedef.copy(nokta);
    serbest = true;
    gecisBaslat(nokta, nokta.clone().add(V(0, 0, 3.8)), 650, () => goster(id));
  };

  // modele tıklama ve üzerine gelme: kamera yaklaşır, sonra organel açılır
  const isin = new THREE.Raycaster(), duzlem = new THREE.Plane(V(0, 0, 1), -.3); let bas = [0, 0];
  const fareKonum = (e: PointerEvent) => {
    const k = tuval.getBoundingClientRect();
    isin.setFromCamera(new THREE.Vector2(((e.clientX - k.left) / k.width) * 2 - 1, 1 - ((e.clientY - k.top) / k.height) * 2), kamera);
    return isin.ray.intersectPlane(duzlem, new THREE.Vector3());
  };
  tuval.addEventListener("pointerdown", (e) => { bas = [e.clientX, e.clientY]; if (!detay) tuval.style.cursor = "grabbing"; });
  tuval.addEventListener("pointermove", (e) => {
    if (detay || gecis || e.buttons) return;
    const nokta = fareKonum(e);
    if (!nokta) { tuval.style.cursor = "grab"; return; }
    hucre.updateMatrixWorld();
    const yerel = hucre.worldToLocal(nokta.clone());
    tuval.style.cursor = organelBul(yerel.x, yerel.y) ? "pointer" : "grab";
  });
  tuval.addEventListener("pointerup", (e) => {
    if (detay || gecis || Math.hypot(e.clientX - bas[0], e.clientY - bas[1]) > 6) { tuval.style.cursor = "grab"; return; }
    const nokta = fareKonum(e); if (!nokta) return;
    hucre.updateMatrixWorld(); const yerel = hucre.worldToLocal(nokta.clone()), id = organelBul(yerel.x, yerel.y); if (!id) return;
    yaklasVeAc(id, nokta);
  });
  const eski = bolum.querySelector<HTMLElement>(".detay"); if (eski) eski.hidden = true;
  secimDugmeleri.forEach((b) => b.addEventListener("click", () => yaklasVeAc(b.dataset.organel!)));
  new ResizeObserver(() => { const g = tuval.clientWidth, y = tuval.clientHeight; if (!g || !y) return; cizer.setSize(g, y, false); kamera.aspect = g / y; kamera.updateProjectionMatrix(); uzaklik = 11.8 / Math.min(1, g / y / 1.38); if (!gecis) genel(); }).observe(tuval);
  new IntersectionObserver(([e]) => { gorunur = e.isIntersecting; iste(); }).observe(kutu);
}
