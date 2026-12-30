// Peroksizom: yağ asidinin beta-oksidasyonu ve katalazla H₂O₂ parçalanması
import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { sahneAraci, proteinGeo, V, type Mat, type Asama } from "./anim-arac";

const asm = (baslik: string, metin: string, x = 0, z = 6): Asama => ({ baslik, metin, cam: V(x, .3, z), hedef: V(x, 0, 0) });
const ASAMALAR: Asama[] = [
  asm("1/4 · Yapı", "Peroksizom tek zarlı bir organeldir. İçinde oksidasyon enzimleri ve katalaz bulunur; bazı hücrelerde katalaz kristal bir çekirdek oluşturur."),
  asm("2/4 · β-oksidasyon", "Yağ asidi zinciri her turda 2 karbon kısalır ve asetil-CoA ayrılır.", -.8, 4.6),
  asm("3/4 · H₂O₂ oluşumu", "Açil-CoA oksidaz, yağ asidinden aldığı elektronları doğrudan O₂’ye verir ve zehirli hidrojen peroksit (H₂O₂) oluşur.", -.6, 4.4),
  asm("4/4 · Katalaz", "Katalaz 4 alt birimli, hem grubu taşıyan bir enzimdir: 2 H₂O₂ → 2 H₂O + O₂.", .9, 4),
];

export function peroksizomKur(kutu: HTMLElement, mat: Mat, kamera: THREE.PerspectiveCamera, kontrol: OrbitControls) {
  const a = sahneAraci(kutu, kamera, kontrol, ASAMALAR, tick);
  const { ekle, etiket, kure, grup } = a;
  const M = new Map<number, THREE.Material>();
  const m = (c: number) => M.get(c) ?? M.set(c, new THREE.MeshPhysicalMaterial({ color: c, roughness: .35, clearcoat: .6 })).get(c)!;
  const alt = (p: THREE.Object3D = grup) => { const g = new THREE.Group(); p.add(g); return g; };
  const top = (g: THREE.Object3D, c: number, x: number, y: number, z: number, r: number) => ekle(g, kure, m(c), [x, y, z], r);

  // Kesilmiş küre: arka yarı ve çift sıra lipit başlı kenar
  const yarim = new THREE.SphereGeometry(1, 64, 40, Math.PI, Math.PI);
  ekle(grup, yarim, new THREE.MeshPhysicalMaterial({ color: 0x1f6f68, roughness: .6, side: THREE.BackSide }), [0, 0, 0], [2.4, 1.7, 1]);
  for (let i = 0; i < 110; i++) {
    const g = (i / 110) * Math.PI * 2;
    top(grup, 0x58c9b9, Math.cos(g) * 2.42, Math.sin(g) * 1.72, 0, .065);
    top(grup, 0x2e9c8f, Math.cos(g) * 2.27, Math.sin(g) * 1.58, 0, .055);
  }
  const kristal = alt(); kristal.position.set(.1, -.85, -.35);
  const kup = new THREE.OctahedronGeometry(.13);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) ekle(kristal, kup, m(0xb39ddb), [(i - 2) * .2 + (j % 2) * .1, j * .17, 0]);

  // Yağ asidi: zikzak karbon zinciri + COOH ucu
  const yag = alt();
  const karbon = Array.from({ length: 10 }, (_, i) => top(yag, i ? 0x6b737b : 0xe74c3c, i * .15, (i % 2) * .1, 0, .09));
  const asetil = alt(); top(asetil, 0x6b737b, 0, 0, 0, .09); top(asetil, 0x6b737b, .15, .1, 0, .09); top(asetil, 0xf1c40f, .3, 0, 0, .08);
  const oksidaz = ekle(grup, proteinGeo(3), m(0xe59866), [-.7, .15, -.2], [.55, .45, .35]);
  const katalaz = alt(); katalaz.position.set(1, .1, 0);
  [[-.24, .2], [.24, .2], [-.24, -.2], [.24, -.2]].forEach(([x, y], i) => {
    ekle(katalaz, proteinGeo(i + 1), m(i % 3 ? 0x7e57c2 : 0x9575cd), [x, y, -.15], .3);
    ekle(katalaz, new THREE.TorusGeometry(.07, .025, 8, 20), m(0xff5252), [x, y, .2]);
  });
  const molekul = (at: number[][]) => { const g = alt(); at.forEach(([c, x, y, r]) => top(g, c, x, y, 0, r)); return g; };
  const o2 = () => molekul([[0xe74c3c, -.065, 0, .085], [0xe74c3c, .065, 0, .085]]);
  const peroksit = () => molekul([[0xe74c3c, -.07, 0, .085], [0xe74c3c, .07, 0, .085], [0xffffff, -.13, .09, .052], [0xffffff, .13, -.09, .052]]);
  const su = () => molekul([[0xe74c3c, 0, 0, .09], [0xffffff, -.09, -.06, .055], [0xffffff, .09, -.06, .055]]);
  const giren = o2(), olusan = peroksit(), h = [peroksit(), peroksit()], w = [su(), su()], cikan = o2();

  etiket("Tek katlı zar", -1.9, 1.35, .2, false, 0);
  etiket("Kristal katalaz", .1, -1.25, 0, false, 0);
  etiket("Yağ asidi", -1.5, .85, .2, false, 1);
  etiket("Asetil-CoA", .3, -.55, .3, false, 1);
  etiket("Açil-CoA oksidaz", -.7, -.45, .3, false, [1, 2]);
  etiket("O₂", -1.6, -.15, .3, false, 2);
  etiket("H₂O₂", .15, .75, .3, false, 2);
  etiket("Katalaz (4 alt birim)", 1, .75, .3, false, 3);
  etiket("2 H₂O + O₂", 1.2, -.85, .3, false, 3);

  function tick(s: number, _dt: number, t: number) {
    const p = (t * .22) % 1;
    yag.visible = s === 1; asetil.visible = s === 1 && p > .5; oksidaz.visible = s === 1 || s === 2;
    yag.position.set(-1.9 + Math.min(p * 2, 1) * .5, .5, .35);
    karbon.forEach((k, i) => (k.visible = p < .5 || i < 8));
    asetil.position.set(-.3 + (p - .5) * 1.2, .2 - (p - .5) * 1.4, .4);
    giren.visible = s === 2 && p < .5; giren.position.set(-1.8 + p * 2, 0, .35);
    olusan.visible = s === 2 && p >= .5; olusan.position.set(-.5 + (p - .5) * 2, .3 + (p - .5) * .4, .4);
    h.forEach((x, i) => { x.visible = s === 3 && p < .5; x.position.set(1 + (i ? 1 : -1) * (1.1 - p * 2), .1, .45); });
    w.forEach((x, i) => { x.visible = s === 3 && p >= .5; x.position.set(1 + (i ? 1 : -1) * (p - .5) * 1.8, .1 - (p - .5) * 1.2, .45); });
    cikan.visible = s === 3 && p >= .5; cikan.position.set(1, .1 + (p - .5) * 2.2, .45);
    katalaz.scale.setScalar(s === 3 ? 1 + .05 * Math.sin(t * 6) : .8);
  }

  a.baslat();
  tick(0, 0, 0);
  return { grup, etiketler: a.etiketler, setEtiketAcik: a.setEtiketAcik, guncelle: a.guncelle, temizle: a.temizle };
}
