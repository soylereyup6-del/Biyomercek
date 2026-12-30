// Kloroplast: anatomi, ışık tepkimeleri (tilakoit zarı) ve Calvin döngüsü
import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { sahneAraci, V, type Mat, type Asama } from "./anim-arac";

const uzak = { cam: V(0, .4, 6.8), hedef: V(0, 0, 0) };
const asm = (baslik: string, metin: string, k = uzak): Asama => ({ baslik, metin, ...k });
const yakin = (x: number): typeof uzak => ({ cam: V(x, .5, 4.3), hedef: V(x, 0, 0) });
const ASAMALAR: Asama[] = [
  asm("1/9 · Kloroplast", "Çift zarın içinde sıvı stroma ve tilakoit yığınları (granum) bulunur. Işık tepkimeleri tilakoit zarında, Calvin döngüsü stromada gerçekleşir."),
  asm("2/9 · Fotosistem II", "Foton enerjisi pigmentten pigmente aktarılıp P680’e ulaşır. P680’in uyarılan elektronu birincil elektron alıcısına geçer.", yakin(-1.5)),
  asm("3/9 · Suyun fotolizi", "H₂O → 2H⁺ + 2e⁻ + ½O₂. Elektronlar P680’in açığını kapatır, H⁺ lümende kalır; iki su molekülünden bir O₂ çıkar.", yakin(-1.7)),
  asm("4/9 · Doğrusal elektron akışı", "PSII → plastokinon (Pq) → sitokrom b6f → plastosiyanin (Pc) → PSI (P700). b6f H⁺’yı lümene taşır. İkinci ışık uyarımından sonra ferredoksin (Fd) ve NADP⁺ redüktaz: NADP⁺ + 2e⁻ + H⁺ → NADPH."),
  asm("5/9 · Kemiozmoz", "Lümende biriken H⁺, ATP sentazın F₀ kısmından stromaya akar; rotor döner ve F₁ başında ADP + Pᵢ → ATP olur.", yakin(1.6)),
  asm("6/9 · Döngüsel elektron akışı", "Fd elektronu yeniden sitokrom b6f’ye verir; Pc ile PSI’e döner. H⁺ pompalanır ve ATP yapılır, ancak NADPH ve O₂ oluşmaz.", yakin(0)),
  asm("7/9 · Calvin: karbon fiksasyonu", "Rubisko, 3 CO₂’yi 3 RuBP’ye (5C) bağlar. Kararsız 6C ara ürünler parçalanır ve 6 molekül 3-fosfogliserat (3C) oluşur."),
  asm("8/9 · Calvin: indirgenme", "6 ATP ile 6 tane 1,3-bifosfogliserat oluşur. 6 NADPH bunları 6 G3P’ye indirger; 6 NADP⁺ ve 6 Pᵢ açığa çıkar."),
  asm("9/9 · Calvin: RuBP yenilenmesi", "1 G3P döngüden çıkar (glikoz ve diğer organikler için). Kalan 5 G3P, 3 ATP harcanarak 3 RuBP’ye dönüşür. Toplam: 9 ATP ve 6 NADPH."),
];

export function kloroplastKur(kutu: HTMLElement, mat: Mat, kamera: THREE.PerspectiveCamera, kontrol: OrbitControls) {
  const a = sahneAraci(kutu, kamera, kontrol, ASAMALAR, tick);
  const { ekle, boru, etiket, kure, grup } = a;
  const M = new Map<number, THREE.Material>();
  const m = (c: number) => M.get(c) ?? M.set(c, mat(c, 1, 0)).get(c)!;
  const alt = (p: THREE.Object3D = grup) => { const g = new THREE.Group(); p.add(g); return g; };
  const top = (g: THREE.Object3D, c: number, x: number, y: number, z: number, r: number) => ekle(g, kure, m(c), [x, y, z], r);
  const anatomi = alt(), zar = alt(), calvin = alt();

  // --- Anatomi
  const yarim = new THREE.SphereGeometry(1, 48, 28, Math.PI, Math.PI);
  ekle(anatomi, yarim, m(0x2d7a31), [0, 0, 0], [2.7, 1.55, .95]);
  ekle(anatomi, yarim, m(0x9fd16b), [0, 0, .01], [2.45, 1.35, .82]);
  for (const [x, y, c] of [[2.68, 1.53, 0x2d7a31], [2.45, 1.35, 0x6ab04c]]) ekle(anatomi, new THREE.TorusGeometry(1, .035, 8, 80), m(c), [0, 0, 0], [x, y, 1]);
  const disk = new THREE.CylinderGeometry(.34, .34, .085, 24);
  const yer = [[-1.4, .1], [-.5, .45], [.2, -.4], [1.2, .2]];
  yer.forEach(([x, y], i) => {
    for (let j = 0; j < 6; j++) ekle(anatomi, disk, m(0x1f6b2c), [x, y - .28 + j * .105, -.25]);
    if (i) boru([V(yer[i - 1][0], yer[i - 1][1], -.3), V(x, y, -.3)], .04, m(0x4f9a3a), anatomi);
  });

  // --- Tilakoit zarı: fosfolipit = baş + iki kuyruk
  const kuyruk = new THREE.CylinderGeometry(.012, .012, .2, 5);
  for (let x = -2.8; x <= 2.8; x += .16)
    for (const z of [-.35, -.15])
      for (const yon of [1, -1]) {
        top(zar, 0x8fbf6a, x, yon * .27, z, .065);
        for (const dx of [-.025, .025]) ekle(zar, kuyruk, m(0xd8c56a), [x + dx, yon * .12, z]);
      }
  // Protein kompleksi: alt birim kümesi
  const protein = (c: number, x: number, y: number, r: number, n = 9) => {
    for (let i = 0; i < n; i++) top(zar, c, x + Math.cos(i * 2.4) * r * (i % 3) / 2.5, y + (i / n - .5) * r * 2.2, .05 + Math.sin(i * 2.4) * r * .5, r * .6);
  };
  protein(0x2e9e4f, -1.9, 0, .32, 14); protein(0xc9772e, -.6, 0, .24); protein(0x1f8a70, .55, 0, .3, 14);
  protein(0x6c7fd8, -1.25, 0, .1, 3); protein(0x4aa3df, 0, -.45, .11, 3); protein(0xb0568f, .8, .55, .11, 3); protein(0x9a6b4f, 1.3, .45, .18, 6);
  // ATP sentaz: F0 rotoru, sap, F1 başı
  const rotor = alt(zar); rotor.position.set(2.2, 0, 0);
  for (let i = 0; i < 10; i++) ekle(rotor, new THREE.CapsuleGeometry(.05, .4, 3, 8), m(0x8e44ad), [Math.cos(i * .628) * .17, 0, Math.sin(i * .628) * .17]);
  ekle(rotor, new THREE.CylinderGeometry(.05, .05, .5, 8), m(0xd7bde2), [0, .45, 0]);
  for (let i = 0; i < 6; i++) top(zar, i % 2 ? 0xbb8fce : 0x7d3c98, 2.2 + Math.cos(i * 1.047) * .18, .82, Math.sin(i * 1.047) * .18, .16);

  // --- Moleküller
  const molekul = (g: THREE.Object3D, atomlar: number[][]) => { const q = alt(g); atomlar.forEach(([c, x, y, r]) => top(q, c, x, y, 0, r)); return q; };
  const su = molekul(zar, [[0xe74c3c, 0, 0, .09], [0xffffff, -.09, -.06, .055], [0xffffff, .09, -.06, .055]]);
  const o2 = molekul(zar, [[0xe74c3c, -.065, 0, .085], [0xe74c3c, .065, 0, .085]]);
  const atp = molekul(zar, [[0x3498db, -.2, 0, .09], [0xecf0f1, -.08, 0, .065], [0xf39c12, .03, 0, .055], [0xf39c12, .13, .03, .055], [0xf1c40f, .23, 0, .055]]);
  const nadph = molekul(zar, [[0x3498db, -.1, 0, .08], [0x76d7c4, .06, 0, .1], [0xffffff, .15, .07, .045]]);
  const fotonlar = [-1.9, .55].map((x) => {
    const f = alt(zar);
    boru([0, 1, 2, 3, 4, 5].map((i) => V((i % 2) * .12 - i * .08, i * .13, 0)), .022, m(0xffe45c), f);
    return { f, x };
  });
  const parcacik = (n: number, c: number, r: number) => Array.from({ length: n }, () => top(zar, c, 0, 0, .3, r));
  const elektron = parcacik(5, 0x35c8ff, .06), proton = parcacik(12, 0xff5c7a, .05);
  const dogrusal = new THREE.CatmullRomCurve3([V(-1.9, 0, .3), V(-1.8, .55, .3), V(-1.25, .05, .3), V(-.6, 0, .3), V(0, -.45, .3), V(.55, 0, .3), V(.55, .7, .3), V(.8, .6, .3), V(1.3, .5, .3)]);
  const dongu = new THREE.CatmullRomCurve3([V(.55, .7, .3), V(.8, .6, .3), V(.1, .5, .3), V(-.6, 0, .3), V(0, -.45, .3), V(.55, 0, .3)], true);

  // --- Calvin döngüsü: karbon iskeletleri (gri) ve fosfatlar (sarı)
  const zincir = (c: number, p: number, x: number, y: number) => {
    const at = Array.from({ length: c }, (_, i) => [0x8b959c, i * .14, 0, .08]);
    if (p) at.push([0xf1c40f, -.13, 0, .065]);
    if (p > 1) at.push([0xf1c40f, c * .14 - .01, 0, .065]);
    const q = molekul(calvin, at); q.position.set(x - (c - 1) * .07, y, 0); return q;
  };
  ekle(calvin, new THREE.TorusGeometry(1.35, .035, 8, 80), m(0x48c9b0));
  zincir(5, 2, -1.35, .5); zincir(3, 1, 1.35, .5); zincir(3, 2, 1.3, -.55); zincir(3, 1, 0, -1.35); zincir(3, 1, -1.3, -.55);
  for (let i = 0; i < 8; i++) top(calvin, i % 2 ? 0x2e86ab : 0x48a9c5, Math.cos(i * .785) * .2, 1.35 + Math.sin(i * .785) * .2, -.2, .14);
  const co2 = molekul(calvin, [[0xe74c3c, -.14, 0, .08], [0x555f66, 0, 0, .09], [0xe74c3c, .14, 0, .08]]);
  const g3p = zincir(3, 1, 0, -1.4);
  const tasiyici = Array.from({ length: 3 }, () => top(calvin, 0x35c8ff, 0, 0, .1, .06));

  // --- Etiketler [yazı, x, y, aşamalar]
  const E: [string, number, number, number[]][] = [
    ["Dış ve iç zar", -2.4, .8, [0]], ["Stroma", .2, 1, [0]], ["Granum", -1.4, .7, [0]], ["Stroma lameli", -.1, .05, [0]],
    ["Stroma", -2.6, 1, [1, 2, 3, 4, 5]], ["Tilakoit lümeni", -2.6, -.75, [1, 2, 3, 4, 5]],
    ["PSII (P680)", -1.9, -.55, [1, 2, 3]], ["Pq", -1.25, .42, [3]], ["Sitokrom b6f", -.6, .52, [3, 5]], ["Pc", 0, -.75, [3, 5]],
    ["PSI (P700)", .55, -.55, [3, 5]], ["Fd", .8, .82, [3, 5]], ["NADP⁺ redüktaz", 1.4, .25, [3]], ["ATP sentaz", 2.2, 1.15, [3, 4, 5]],
    ["Rubisko", 0, 1.75, [6, 7, 8]], ["RuBP (5C)", -1.5, .75, [6, 8]], ["3-fosfogliserat", 1.55, .75, [6, 7]],
    ["1,3-bifosfogliserat", 1.55, -.8, [7]], ["G3P", 0, -1.65, [7, 8]],
    ["6 ATP → 6 ADP", 1.9, .05, [7]], ["6 NADPH → 6 NADP⁺ + 6 Pᵢ", .9, -1.05, [7]], ["3 ATP → 3 ADP", -1.9, .05, [8]],
  ];
  E.forEach(([y, x, yy, s]) => etiket(y, x, yy, .15, false, s));

  function tick(s: number, dt: number, t: number) {
    anatomi.visible = s === 0; zar.visible = s >= 1 && s <= 5; calvin.visible = s >= 6;
    const p = (t * .3) % 1;
    fotonlar.forEach(({ f, x }, i) => { const q = (t * .8) % 1; f.position.set(x - .5 * (1 - q), .35 + .9 * (1 - q), .4); f.visible = i === 0 ? s >= 1 && s <= 3 : s === 3 || s === 5; });
    su.visible = o2.visible = s === 2;
    su.position.set(-2.6 + Math.min(p * 2, 1) * .6, -.6, .35);
    o2.position.set(-2 - p * .6, -.55 - p * .5, .35);
    elektron.forEach((e, i) => {
      const u = (t * .12 + i / 5) % 1;
      if (s === 1) e.position.set(-1.9, u * .6, .3); else if (s === 2) e.position.set(-2 + .1 * u, -.55 + .55 * u, .35); else (s === 5 ? dongu : dogrusal).getPoint(u, e.position);
      e.visible = s >= 1 && s !== 4;
    });
    proton.forEach((h, i) => {
      const u = (t * .25 + i / 12) % 1;
      if (s === 4) h.position.set(2.2 + Math.sin(i) * .08, -.65 + u * 1.3, .28);
      else if (s === 2) h.position.set(-2.4 + (i % 4) * .25, -.45 - u * .3, .3);
      else h.position.set(-.6 + Math.sin(i) * .15, .5 - u * 1.1, .3);
      h.visible = s >= 2;
    });
    rotor.rotation.y += dt * (s === 4 ? 4 : .5);
    atp.visible = s === 4; atp.position.set(2.2 + p * .6, 1.05 + p * .4, .3);
    nadph.visible = s === 3; nadph.position.set(1.3 + p * .4, .6 + p * .6, .3);
    co2.visible = s === 6; co2.position.set(-1.1 + p * 1.1, 2 - p * .65, .1);
    g3p.visible = s === 8; g3p.position.set(-.14, -1.45 - p * .7, .2);
    const [bas, son] = s === 6 ? [1.571, 0] : s === 7 ? [0, -1.571] : [-1.571, -3.665];
    tasiyici.forEach((c, i) => { const g = bas + (son - bas) * ((p + i / 3) % 1); c.position.set(Math.cos(g) * 1.35, Math.sin(g) * 1.35, .1); });
  }

  tick(0, 0, 0);
  a.baslat();
  return { grup, etiketler: a.etiketler, setEtiketAcik: a.setEtiketAcik, guncelle: a.guncelle, temizle: a.temizle };
}
