// Mitokondri: anatomi, pirüvat oksidasyonu, Krebs döngüsü, ETS ve ATP sentezi
import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { sahneAraci, proteinGeo, V, type Mat, type Asama } from "./anim-arac";

const asm = (baslik: string, metin: string, x = 0, z = 6.8): Asama => ({ baslik, metin, cam: V(x, .4, z), hedef: V(x, 0, 0) });
const ASAMALAR: Asama[] = [
  asm("1/6 · Mitokondri", "Porinli dış zar, zarlar arası boşluk ve krista denen derin kıvrımlar yapan iç zar. Krebs döngüsü matrikste, elektron taşıma sistemi iç zarda gerçekleşir."),
  asm("2/6 · Pirüvat oksidasyonu", "Glikolizden gelen pirüvat (3C) matrikse taşınır. Bir CO₂ ayrılır, NADH oluşur ve kalan 2C’li asetil grubu koenzim A’ya bağlanır."),
  asm("3/6 · Krebs döngüsü", "Asetil (2C) + oksaloasetat (4C) → sitrat (6C). Her turda 2 CO₂, 3 NADH, 1 FADH₂ ve 1 ATP (veya GTP) çıkar; oksaloasetat yenilenir."),
  asm("4/6 · Elektron taşıma sistemi", "NADH elektronlarını 1. komplekse, FADH₂ ise 2. komplekse verir. Elektronlar ubikinon (Q) → 3. kompleks → sitokrom c → 4. kompleks yolunu izler. 1, 3 ve 4 H⁺ pompalar; 2 pompalamaz."),
  asm("5/6 · Son elektron alıcısı O₂", "4. komplekste O₂ + 4e⁻ + 4H⁺ → 2H₂O. O₂ olmazsa elektron akışı durur.", 1.2, 4.3),
  asm("6/6 · Kemiozmoz ve ATP", "H⁺, derişimin yüksek olduğu zarlar arası boşluktan ATP sentaz içinden matrikse döner; rotor döndükçe ADP + Pᵢ → ATP. Bir glikozdan toplam yaklaşık 30–32 ATP elde edilir.", 2.2, 4.3),
];

export function mitokondriKur(kutu: HTMLElement, mat: Mat, kamera: THREE.PerspectiveCamera, kontrol: OrbitControls) {
  const a = sahneAraci(kutu, kamera, kontrol, ASAMALAR, tick);
  const { ekle, etiket, kure, grup } = a;
  const M = new Map<number, THREE.Material>();
  const m = (c: number) => M.get(c) ?? M.set(c, mat(c, 1, 0)).get(c)!;
  const alt = (p: THREE.Object3D = grup) => { const g = new THREE.Group(); p.add(g); return g; };
  const top = (g: THREE.Object3D, c: number, x: number, y: number, z: number, r: number) => ekle(g, kure, m(c), [x, y, z], r);
  const anatomi = alt(), matriks = alt(), zar = alt();

  // --- Anatomi: dış zar, iç zar ve kristalar
  const yarim = new THREE.SphereGeometry(1, 48, 28, Math.PI, Math.PI);
  ekle(anatomi, yarim, m(0xa8432f), [0, 0, 0], [2.8, 1.5, .95]);
  ekle(anatomi, yarim, m(0xf0b27a), [0, 0, .01], [2.55, 1.28, .82]);
  for (let i = 0; i < 8; i++) {
    const x = -1.9 + i * .54, ust = i % 2 ? 1 : -1, h = Math.sqrt(1 - (x / 2.55) ** 2) * 1.2;
    const yol = new THREE.CatmullRomCurve3([V(x, ust * h, -.1), V(x + .09, ust * h * .5, -.05), V(x - .07, 0, 0), V(x + .02, -ust * h * .3, 0)]);
    for (const [r, c, z] of [[.15, 0xc0501a, 0], [.075, 0xf8c9a0, .11]]) {
      ekle(anatomi, new THREE.TubeGeometry(yol, 40, r, 16), m(c), [0, 0, z]);
      top(anatomi, c, x + .02, -ust * h * .3, z, r);
    }
  }
  for (const [x, y] of [[2.8, 1.5], [2.55, 1.28]]) ekle(anatomi, new THREE.TorusGeometry(1, .035, 8, 80), m(0x873222), [0, 0, 0], [x, y, 1]);
  for (let i = 0; i < 12; i++) ekle(anatomi, new THREE.TorusGeometry(.07, .03, 6, 12), m(0x6c8ebf), [Math.cos(i * .524) * 2.68, Math.sin(i * .524) * 1.39, .12]);

  const molekul = (g: THREE.Object3D, atomlar: number[][]) => { const q = alt(g); atomlar.forEach(([c, x, y, r]) => top(q, c, x, y, 0, r)); return q; };
  const karbon = (g: THREE.Object3D, n: number) => molekul(g, Array.from({ length: n }, (_, i) => [0x59636b, (i - (n - 1) / 2) * .13, (i % 2) * .06, .085]));
  const co2 = (g: THREE.Object3D) => molekul(g, [[0xe74c3c, -.13, 0, .075], [0x59636b, 0, 0, .085], [0xe74c3c, .13, 0, .075]]);
  const tasiyici = (g: THREE.Object3D, c: number) => molekul(g, [[0x3498db, -.1, 0, .08], [c, .06, 0, .1], [0xffffff, .16, .07, .045]]);

  // --- Matriks: pirüvat ve Krebs döngüsü
  const piruvat = karbon(matriks, 3), asetil = karbon(matriks, 2), pco2 = co2(matriks);
  const pdh = alt(matriks);
  for (let i = 0; i < 9; i++) top(pdh, i % 2 ? 0x9b7bc8 : 0x7d5fb2, Math.cos(i * 2.4) * .28, Math.sin(i * 2.4) * .28, -.3, .18);
  const krebs = alt(matriks);
  ekle(krebs, new THREE.TorusGeometry(1.2, .035, 8, 80), m(0xf5b041));
  karbon(krebs, 6).position.set(.9, .8, 0);
  karbon(krebs, 5).position.set(1.1, -.55, 0);
  karbon(krebs, 4).position.set(-1.1, -.55, 0);
  const kco2 = [co2(krebs), co2(krebs)];
  const nadh = [0, 1, 2].map(() => tasiyici(krebs, 0x76d7c4));
  const fadh = tasiyici(krebs, 0xf7dc6f);
  const donen = top(krebs, 0xffffff, 0, 0, .1, .08);

  // --- İç zar: fosfolipitler, kompleksler, ATP sentaz; üstte porinli dış zar
  const kuyruk = new THREE.CylinderGeometry(.012, .012, .18, 5);
  for (let x = -2.8; x <= 2.8; x += .17)
    for (const yon of [1, -1]) {
      for (const z of [-.4, -.2]) {
        top(zar, 0xe59866, x, yon * .25, z, .072);
        for (const dx of [-.025, .025]) ekle(zar, kuyruk, m(0xd8c56a), [x + dx, yon * .11, z]);
      }
      top(zar, 0xc0705a, x, 1.45 + yon * .09, -.2, .068);
    }
  for (const x of [-1.6, .9]) ekle(zar, new THREE.TorusGeometry(.16, .08, 8, 18), m(0x6c8ebf), [x, 1.45, -.1]).rotation.x = Math.PI / 2;
  const protein = (c: number, x: number, y: number, r: number, n: number) =>
    ekle(zar, proteinGeo(n + x), m(c), [x, y, 0], [r * .95, n > 8 ? r * 1.4 : r, r * .8]);
  protein(0x2e86c1, -2, 0, .34, 14); protein(0x2e86c1, -2.2, -.4, .24, 7); // I (L biçimli)
  protein(0x27ae60, -1.15, -.22, .24, 9); protein(0x8e5ab5, -.25, 0, .32, 14);
  protein(0xc0392b, .45, .42, .11, 3); protein(0xd68910, 1.2, 0, .3, 14);
  const rotor = alt(zar); rotor.position.x = 2.25;
  for (let i = 0; i < 10; i++) ekle(rotor, new THREE.CapsuleGeometry(.05, .35, 3, 8), m(0x8e44ad), [Math.cos(i * .628) * .17, 0, Math.sin(i * .628) * .17]);
  ekle(rotor, new THREE.CylinderGeometry(.05, .05, .5, 8), m(0xd7bde2), [0, -.42, 0]);
  for (let i = 0; i < 6; i++) top(zar, i % 2 ? 0xbb8fce : 0x7d3c98, 2.25 + Math.cos(i * 1.047) * .18, -.78, Math.sin(i * 1.047) * .18, .16);

  const parcacik = (n: number, c: number, r: number) => Array.from({ length: n }, () => top(zar, c, 0, 0, .3, r));
  const elektron = parcacik(6, 0x35c8ff, .06), proton = parcacik(15, 0xff5c7a, .05);
  const yolI = new THREE.CatmullRomCurve3([V(-2.2, -.6, .3), V(-2, 0, .3), V(-1.2, .02, .3), V(-.25, 0, .3), V(.45, .45, .3), V(1.2, 0, .3)]);
  const yolII = new THREE.CatmullRomCurve3([V(-1.15, -.55, .3), V(-1.15, -.15, .3), V(-.8, .02, .3), V(-.25, 0, .3)]);
  const nadhE = tasiyici(zar, 0x76d7c4), fadhE = tasiyici(zar, 0xf7dc6f);
  const oksijen = molekul(zar, [[0xe74c3c, -.065, 0, .085], [0xe74c3c, .065, 0, .085]]);
  const su = [0, 1].map(() => molekul(zar, [[0xe74c3c, 0, 0, .09], [0xffffff, -.09, -.06, .055], [0xffffff, .09, -.06, .055]]));
  const atp = molekul(zar, [[0x3498db, -.2, 0, .09], [0xecf0f1, -.08, 0, .065], [0xf39c12, .03, 0, .055], [0xf39c12, .13, .03, .055], [0xf1c40f, .23, 0, .055]]);

  const E: [string, number, number, number[]][] = [
    ["Dış zar (porinli)", -2.3, 1.2, [0]], ["İç zar (krista)", .2, .8, [0]], ["Matriks", -.4, -.9, [0]], ["Zarlar arası boşluk", 2.1, 1.05, [0]],
    ["Pirüvat (3C)", -2, .7, [1]], ["Pirüvat dehidrojenaz", 0, -.6, [1]], ["Asetil-CoA", 1.7, .55, [1]],
    ["Oksaloasetat (4C)", -1.5, -.8, [2]], ["Sitrat (6C)", 1.2, 1.05, [2]], ["CO₂", 2, .1, [1, 2]], ["NADH / FADH₂", -1.9, .8, [2]],
    ["Zarlar arası boşluk", -2.4, .85, [3, 4, 5]], ["Matriks", -2.6, -1.1, [3, 4, 5]],
    ["1. Kompleks", -2, .55, [3]], ["2. Kompleks", -1.15, -.75, [3]], ["Q", -.75, .15, [3]], ["3. Kompleks", -.25, .6, [3, 4]], ["Sit c", .45, .7, [3, 4]], ["4. Kompleks", 1.2, .55, [3, 4]],
    ["O₂ → H₂O", 1.3, -.95, [4]], ["ATP sentaz", 2.25, .55, [3, 5]], ["ADP + Pᵢ → ATP", 2.25, -1.2, [5]],
  ];
  E.forEach(([y, x, yy, s]) => etiket(y, x, yy, .15, false, s));

  function tick(s: number, dt: number, t: number) {
    anatomi.visible = s === 0; matriks.visible = s === 1 || s === 2; zar.visible = s >= 3;
    const p = (t * .22) % 1;
    piruvat.visible = pdh.visible = s === 1; asetil.visible = s === 1 && p > .5; pco2.visible = asetil.visible;
    piruvat.visible = s === 1 && p <= .5; piruvat.position.set(-2.2 + p * 4.4, .4 - p * .8, 0);
    asetil.position.set((p - .5) * 3.6, (p - .5) * .6, 0); pco2.position.set((p - .5) * 3, (p - .5) * 2.6, .2);
    krebs.visible = s === 2;
    donen.position.set(Math.cos(1.57 - p * 6.28) * 1.2, Math.sin(1.57 - p * 6.28) * 1.2, .1);
    kco2.forEach((c, i) => c.position.set(1.35 + p * .8, .4 - i * .7, .1 + p * .2));
    nadh.forEach((n, i) => { const g = [.3, -1, 2.6][i]; n.position.set(Math.cos(g) * (1.35 + p * .6), Math.sin(g) * (1.35 + p * .5), .1); });
    fadh.position.set(-.5 - p * .2, -1.3 - p * .4, .1);
    elektron.forEach((e, i) => { const u = (t * .14 + i / 6) % 1; (i % 3 === 2 && u < .5 ? yolII : yolI).getPoint(u, e.position); e.visible = s === 3 || s === 4; });
    proton.forEach((h, i) => {
      const u = (t * .25 + i / 15) % 1;
      if (s === 5) h.position.set(2.25 + Math.sin(i) * .08, .9 - u * 1.8, .28);
      else h.position.set([-2, -.25, 1.2][i % 3] + Math.sin(i) * .15, -.55 + u * 1.45, .3);
    });
    rotor.rotation.y += dt * (s === 5 ? 4 : .4);
    nadhE.visible = fadhE.visible = s === 3;
    nadhE.position.set(-2.55, -.75 + Math.sin(t) * .05, .35); fadhE.position.set(-1.35, -.75, .35);
    oksijen.visible = s === 4; oksijen.position.set(1.2, -1.2 + Math.min(p * 2, 1) * .7, .35);
    su.forEach((w, i) => { w.visible = s === 4 && p > .5; w.position.set(1.2 + (i ? 1 : -1) * (p - .5), -.5 - (p - .5) * .8, .4); });
    oksijen.visible = s === 4 && p <= .5;
    atp.visible = s === 5; atp.position.set(2.25 - p * .7, -1 - p * .4, .35);
  }

  tick(0, 0, 0);
  a.baslat();
  return { grup, etiketler: a.etiketler, setEtiketAcik: a.setEtiketAcik, guncelle: a.guncelle, temizle: a.temizle };
}
