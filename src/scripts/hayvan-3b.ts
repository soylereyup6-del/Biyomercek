// Hayvan hücresi: kesit görünümlü 3B model (kamera ve etkileşim bitki-3b.ts ile aynı)
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { organelYap } from "./organel-model";
import { birlestir } from "./birlestir";
import { mitokondriKur } from "./mitokondri-anim";
import { cekirdekKur, golgiKur, erKur } from "./organel-anim-3";
import { ribozomKur } from "./ribozom-anim";
import { peroksizomKur } from "./peroksizom-anim";
import { zarKur, lizozomKur, sentrozomKur } from "./organel-anim-4";
import type { kloroplastKur } from "./kloroplast-anim";

const ANIMLAR = {
  zar: zarKur, cekirdek: cekirdekKur, mitokondri: mitokondriKur, ribozom: ribozomKur, golgi: golgiKur,
  er: erKur, peroksizom: peroksizomKur, lizozom: lizozomKur, sentrozom: sentrozomKur,
} as const;

const YERLER: [string, number, number, number][] = [
  ["cekirdek", -.35, .15, .95], ["er", .95, .35, .45], ["er", -.3, -1.15, .45], ["golgi", 1.75, -.55, .6],
  ["sentrozom", .95, 1.1, .35], ["ribozom", -1.75, .2, .32],
  ["mitokondri", -2.3, .85, .42], ["mitokondri", -2.35, -.75, .42], ["mitokondri", .2, 1.75, .42], ["mitokondri", 1.05, -1.7, .42], ["mitokondri", 2.5, .55, .42],
  ["lizozom", -1.55, -1.45, .3], ["lizozom", 1.75, 1.25, .3], ["lizozom", -1.05, 1.6, .3],
  ["peroksizom", 2.55, -.85, .24], ["peroksizom", -2.75, .05, .24],
];
const organelBul = (x: number, y: number) => {
  const e = (x / 3.45) ** 2 + (y / 2.5) ** 2;
  if (e > 1.1) return null;
  if (e > .86) return "zar";
  return YERLER.filter(([, a, b, r]) => Math.hypot(x - a, y - b) < r)[0]?.[0] ?? null;
};
const organelKonum = (id: string): [number, number, number] => {
  const k = YERLER.find((o) => o[0] === id);
  return k ? [k[1], k[2], .2] : [3.3, 0, .2];
};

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

  const v = new THREE.Vector3();
  const yer = (id: string) => YERLER.filter((o) => o[0] === id);
  const adla = (n: string) => hucre.children.forEach((o) => { o.name ||= n; });
  // --- hücre zarı: kase biçimli sitoplazma ve çift katlı kenar
  const kase = ekle(hucre, yarim, mat(0x8a4a5e, 1, 2), [0, 0, 0], [3.4, 2.45, 1.15]); (kase.material as THREE.Material).side = THREE.DoubleSide;
  for (const [k, c, kal] of [[1, 0xe0785a, .075], [.955, 0xf2b08a, .045]]) ekle(hucre, new THREE.TorusGeometry(1, kal / 2.9, 12, 140), mat(c), [0, 0, .02], [3.4 * k, 2.45 * k, 2.6]);
  const bas3 = mat(0xf0c46a);
  serp(hucre, .035, bas3, 420, () => { const a = r(0, 7), k = Math.random() < .5 ? .978 : 1.015; return V(3.4 * k * Math.cos(a), 2.45 * k * Math.sin(a), r(-.02, .1)); });
  adla("Hücre zarı ve sitoplazma");
  // --- çekirdek: çift zar, porlar, kromatin, çekirdekçik
  const cek = grup(-.35, .15, .05);
  ekle(cek, yarim, mat(0x8660c8, 1, 3), [0, 0, 0], .95); ekle(cek, yarim, mat(0xb79be8), [0, 0, .01], .86); ekle(cek, yarim, mat(0x6a46a8, 1, 5), [0, 0, .02], .8);
  for (const k of [.91, .83]) ekle(cek, new THREE.TorusGeometry(k, .028, 10, 90), mat(0xd9c8ff));
  const krom = mat(0x4a2d8c);
  for (let i = 0; i < 18; i++) { let p = V(r(-.45, .45), r(-.45, .45), r(-.35, -.05)); const n = [p]; for (let j = 0; j < 4; j++) { p = p.clone().add(V(r(-.18, .18), r(-.18, .18), r(-.08, .08))).clampLength(0, .68); n.push(p); } boru(cek, n, .025, krom); }
  ekle(cek, kure, mat(0x35206a, 1, 4), [.2, .15, -.12], .25);
  adla("Çekirdek");
  // --- granüllü ER, granülsüz ER
  const er = mat(0x4f8fd0, 1, 2), ribo = mat(0xf4ecc8, 1, 0);
  [1.1, 1.27, 1.44].forEach((R, i) => { const nok = Array.from({ length: 14 }, (_, j) => { const a = -.9 + (j / 13) * (2 - i * .2), k = R + Math.sin(j * 1.9 + i) * .05; return V(-.35 + k * Math.cos(a), .15 + k * Math.sin(a), .1); });
    const serit = boru(hucre, nok, .05, er); serit.scale.z = 3; serit.position.z = .1;
    serp(hucre, .022, ribo, 55, () => nok[Math.floor(r(0, 14))].clone().add(V(r(-.08, .08), r(-.08, .08), r(.1, .4)))); });
  const aer = mat(0x46b89a, 1, 1);
  adla("Granüllü ER");
  for (let i = 0; i < 6; i++) { const y = -.95 - i * .08; boru(hucre, [V(-1, y, r(0, .3)), V(-.55, y - r(0, .3), r(0, .3)), V(-.1, y + r(-.2, .2), r(0, .3)), V(.4, y - r(0, .3), r(0, .3))], .045, aer); }
  adla("Düz ER");
  // --- Golgi
  const gg = grup(1.75, -.55, .15, -.9);
  for (let i = 0; i < 6; i++) { const w = .62 - Math.abs(i - 2) * .06; boru(gg, Array.from({ length: 9 }, (_, j) => { const t = (j / 8 - .5) * 2; return V(t * w, i * .115 - .3 - t * t * .22, 0); }), .04, mat(0xd2487a)); }
  for (let i = 0; i < 9; i++) ekle(gg, kure, mat(0xf3a0bd), [r(-.75, .75), r(-.4, .6), r(-.1, .25)], r(.04, .08));
  adla("Golgi aygıtı");
  // --- mitokondriler
  const mt = [mat(0xc25f3c, 1, 2), mat(0xf4c09a), mat(0xe8855a)];
  yer("mitokondri").forEach(([, x, y], i) => { const g = grup(x, y, .3, [1.1, -1, .15, .4, -1.3][i]); g.userData.hareket = true;
    ekle(g, yarim, mt[0], [0, 0, 0], [.43, .2, .2]); ekle(g, yarim, mt[1], [0, 0, .006], [.385, .16, .16]);
    ekle(g, new THREE.TorusGeometry(1, .06, 8, 64), mt[0], [0, 0, 0], [.41, .185, .35]);
    boru(g, Array.from({ length: 17 }, (_, j) => V(-.31 + j * .039, (j % 2 ? .11 : -.11) * Math.sin((Math.PI * (j + 1)) / 18), -.04)), .02, mt[2]); });
  adla("Mitokondri");
  // --- lizozom, peroksizom, sentrozom
  for (const [, x, y] of yer("lizozom")) { const g = grup(x, y, .35); g.userData.hareket = true; ekle(g, kure, mat(0x6fae62, .6), [0, 0, 0], .23); for (let i = 0; i < 9; i++) ekle(g, kure, mat(0x2f6b34), [r(-.11, .11), r(-.11, .11), r(-.05, .12)], r(.025, .05)); }
  adla("Lizozom");
  for (const [, x, y] of yer("peroksizom")) { ekle(hucre, kure, mat(0xd9c25a, .55), [x, y, .45], .17); ekle(hucre, new THREE.OctahedronGeometry(.07), mat(0x8a6d1a), [x, y, .45]); }
  adla("Peroksizom");
  const sen = grup(.95, 1.1, .4), sm = mat(0xf2e6a0);
  for (let c = 0; c < 2; c++) for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, o = ekle(sen, new THREE.CylinderGeometry(.022, .022, .3, 8), sm, c ? [.17 + Math.cos(a) * .08, -.05, Math.sin(a) * .08] : [-.08, .03 + Math.cos(a) * .08, Math.sin(a) * .08]); if (!c) o.rotation.z = Math.PI / 2; }
  adla("Sentrozom");
  const iskelet = mat(0xbfe8d0, .22, 0);
  for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2; boru(hucre, [V(.95, 1.1, .15), V((.95 + 2.8 * Math.cos(a)) / 2, (1.1 + 2 * Math.sin(a)) / 2, -.4), V(3 * Math.cos(a), 2.1 * Math.sin(a), -.35)], .007, iskelet); }
  adla("Hücre iskeleti");
  // --- ribozomlar ve sitoplazma tanecikleri
  const icNokta = (z0: number, z1: number) => { const a = r(0, 7), k = Math.sqrt(Math.random()) * .9; return V(3.2 * k * Math.cos(a), 2.3 * k * Math.sin(a), r(z0, z1)); };
  serp(hucre, .013, ribo, 450, () => icNokta(-.6, -.1));
  serp(hucre, .02, mat(0xc98aa0, 1, 0), 600, () => icNokta(-.7, -.2));
  serp(hucre, .024, ribo, 28, () => V(-1.75 + r(-.25, .25), .2 + r(-.2, .2), r(.1, .4)));
  adla("Ribozom");
  // canlılık: organeller yavaşça salınır, kesecikler ER → Golgi → zar yolunu izler
  if ((kutu as any).al) { cizer.forceContextLoss(); return (kutu as any).al(hucre); }
  const gezen = hucre.children.filter((o) => o.userData.hareket).map((o, i) => ({ o: o as THREE.Group, i, x: o.position.x, y: o.position.y, z: o.rotation.z }));
  gezen.forEach((g) => birlestir(g.o));
  birlestir(hucre);
  const kesecikler = Array.from({ length: 10 }, (_, i) => ({ o: ekle(hucre, kure, mat(i < 5 ? 0x9ad0ff : 0xf6b0c8), [0, 0, .5], .065), a: i < 5 ? V(.9, .1, .5) : V(1.85, -.55, .5), b: i < 5 ? V(1.6, -.5, .5) : V(2.9, -1.2, .4), f: (i % 5) / 5 }));
  const canlandir = (s: number) => {
    for (const g of gezen) { g.o.position.x = g.x + Math.sin(s * .5 + g.i * 1.7) * .08; g.o.position.y = g.y + Math.cos(s * .4 + g.i) * .06; g.o.rotation.z = g.z + Math.sin(s * .35 + g.i * 2) * .1; }
    for (const k of kesecikler) k.o.position.lerpVectors(k.a, k.b, (s * .18 + k.f) % 1);
  };
  // --- kamera: yumuşak salınım, döndürme, yakınlaştırma, organele yaklaşma ve geri dönüş
  const kontrol = new OrbitControls(kamera, tuval);
  Object.assign(kontrol, { enableDamping: true, enablePan: false, minDistance: 2.2, maxDistance: 24, minAzimuthAngle: -1.15, maxAzimuthAngle: 1.15, minPolarAngle: .65, maxPolarAngle: 2.25, enableZoom: false });
  tuval.style.touchAction = "pan-y";
  let uzaklik = 14, serbest = false, kare = 0, gorunur = false;
  const genelKonum = () => V(.22, .2, 1).normalize().multiplyScalar(uzaklik * (detay ? .7 : 1));
  const genel = () => { kamera.position.copy(genelKonum()); kontrol.target.set(0, 0, 0); hucre.rotation.set(0, 0, 0); serbest = false; iste(); };
  let etiketler = ([["Hücre zarı", 3.15, -1, .3], ["Çekirdek", -.35, .15, .9], ["Granüllü ER", 1, .2, .5], ["Granülsüz ER", -.4, -1.3, .4], ["Golgi aygıtı", 1.8, -.6, .5], ["Mitokondri", -2.3, .85, .5], ["Lizozom", -1.55, -1.45, .6], ["Peroksizom", 2.55, -.85, .6], ["Sentrozom", .95, 1.1, .6], ["Ribozomlar", -1.75, .2, .5]] as const)
    .map(([a, x, y, z]) => { const e = document.createElement("span"); e.textContent = a; e.hidden = true; kutu.append(e); return { e, p: V(x, y, z) }; });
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
    for (const { e, p } of etiketler) {
      if (e.hidden) continue;
      v.copy(p).applyMatrix4((detay ?? hucre).matrixWorld).project(kamera);
      e.style.opacity = v.z > 1 ? "0" : "1";
      e.style.left = `${(v.x + 1) * 50}%`; e.style.top = `${(1 - v.y) * 50}%`;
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

  const bolum = kutu.closest("#hayvan")!;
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
