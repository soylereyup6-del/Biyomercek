// Doku, organizma ve molekül modelleri (temsilî, ölçekli değil). Mesh adı = seçilebilir parça.
import * as THREE from "three";
import { arac, organel3b } from "./organel-3b";
import { bilgiler } from "./gercek";
const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
const top = new THREE.SphereGeometry(1, 28, 18);
const saydam = (m: THREE.Mesh) => { (m.material as THREE.Material).depthWrite = false; m.raycast = () => {}; return m; };
const altigen = (r: number, ic: number, d: number) => {
  const nokta = (k: number) => Array.from({ length: 6 }, (_, i) => new THREE.Vector2(Math.cos(i * Math.PI / 3) * k, Math.sin(i * Math.PI / 3) * k));
  const s = new THREE.Shape(nokta(r)); s.holes.push(new THREE.Path(nokta(ic).reverse()));
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelThickness: .02, bevelSize: .02, bevelSegments: 2 });
};
// dalgalı yol: a'dan b'ye, kıvrımlı tübül
const kivrim = (a: THREE.Vector3, b: THREE.Vector3, n: number, g: number) => Array.from({ length: n + 1 }, (_, i) => a.clone().lerp(b, i / n).add(i && i < n ? V(Math.sin(i * 2.1) * g * .5, (i % 2 ? g : -g), Math.cos(i * 1.7) * g) : V(0, 0)));

Object.assign(organel3b, {
  nefron(mat) {
    const { g, ek, tup } = arac(mat);
    ek("Bowman kapsülü", new THREE.SphereGeometry(1, 48, 32, Math.PI, Math.PI), 0xe8c9a0, V(-2.4, 1.5), .75);
    tup("Glomerulus", Array.from({ length: 60 }, (_, i) => V(-2.4 + Math.sin(i * 2.3) * .45 * Math.sin(i * .7 + 1), 1.5 + Math.cos(i * 1.7) * .45, Math.sin(i * 1.1) * .3)), .065, 0xb8342f);
    tup("Getirici arteriyol", [V(-3.9, 2.5), V(-3.2, 2.1), V(-2.6, 1.7)], .14, 0xc0392b);
    tup("Götürücü arteriyol", [V(-2.6, 1.3), V(-3.2, .9), V(-3.7, .1)], .09, 0x9b2d4a);
    tup("Proksimal kıvrımlı tübül", [V(-1.7, 1.45), ...kivrim(V(-1.4, 1.5), V(.2, .8), 9, .36), V(-.5, .2)], .15, 0xe0a642);
    tup("Henle kulpu: inen kol", [V(-.5, .2), V(-.55, -1), V(-.4, -2.4), V(-.15, -2.7)], .075, 0x4f86c6);
    tup("Henle kulpu: çıkan kol", [V(-.15, -2.7), V(.15, -2.4), V(.3, -1), V(.35, .4)], .15, 0x3566a8);
    tup("Distal kıvrımlı tübül", [V(.35, .4), ...kivrim(V(.5, 1), V(1.8, 1.2), 7, .28), V(2.25, 1.1)], .14, 0x4f9a5a);
    tup("Toplama kanalı", [V(2.25, 1.9), V(2.3, 1.1), V(2.3, -1), V(2.4, -3)], .22, 0x8a5aa8);
    for (const z of [.3, -.3]) tup("Peritübüler kılcallar", [V(-3.7, .1), V(-1.5, .4, z), V(-.9, -1.2, z), V(-.2, -3, z), V(.8, -1.4, z), V(.9, .4, z), V(1.6, .5, z)], .035, 0xa8456a);
    return g;
  },
  epitel(mat) {
    const { g, ek } = arac(mat);
    const hucre = new THREE.CylinderGeometry(.33, .33, 1.7, 6), tuy = new THREE.CylinderGeometry(.018, .018, .22, 6);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) {
      const x = i * .58 - 2.03 + (j % 2) * .29, z = -j * .54, kadeh = (i + j * 3) % 7 === 3;
      saydam(ek(kadeh ? "Kadeh hücresi" : "Prizmatik hücre", hucre, kadeh ? 0x9fc6d8 : 0xe9b49c, V(x, 0, z), 1, .5));
      ek("Çekirdek", top, 0x6a46a8, V(x, -.45 + ((i + j) % 2) * .08, z), V(.15, .27, .15));
      if (kadeh) for (let k = 0; k < 9; k++) ek("Mukus taneciği", top, 0x5f9fc0, V(x + Math.sin(k * 2.4) * .14, .2 + k * .065, z + Math.cos(k * 2.4) * .14), .075);
      else for (let k = 0; k < 14; k++) ek("Mikrovillus", tuy, 0xc9705f, V(x + Math.cos(k * 2.4) * .06 * Math.sqrt(k), .96, z + Math.sin(k * 2.4) * .06 * Math.sqrt(k)));
    }
    ek("Bazal lamina", new THREE.BoxGeometry(5.1, .1, 1.9), 0x8a5a9a, V(0, -.92, -.54));
    ek("Alttaki bağ doku", new THREE.BoxGeometry(5.1, .55, 1.9), 0xf0d9c4, V(0, -1.26, -.54));
    return g;
  },
  bagdoku(mat) {
    const { g, ek, tup } = arac(mat);
    const yol = (y: number, z: number, f: number, k: number) => Array.from({ length: 9 }, (_, i) => V(i * .75 - 3, y + Math.sin(i * f + y * 3) * k, z + Math.cos(i * f + z) * .2));
    for (let b = 0; b < 5; b++) for (let t = 0; t < 5; t++) tup("Kolajen lif demeti", yol(b * .85 - 1.7 + Math.sin(t * 2.5) * .11, -.6 + (b % 2) * .4 + Math.cos(t * 2.5) * .11, .8, .25), .055, 0xe8b8b0);
    for (let i = 0; i < 6; i++) tup("Elastik lif", yol(i * .7 - 1.8, .1, 1.5 + (i % 3) * .3, .45), .018, 0xd0a820);
    for (const [x, y, a] of [[-2, .45, .3], [.3, 1.35, -.2], [1.8, -.4, .25], [-.6, -1.25, -.1]]) {
      const f = ek("Fibroblast", top, 0x9a6ab8, V(x, y, .15), V(.55, .13, .12)); f.rotation.z = a;
      ek("Fibroblast çekirdeği", top, 0x4a2a78, V(x, y, .27), V(.18, .07, .05)).rotation.z = a;
    }
    for (const [x, y] of [[-2.3, -.9], [-1.75, -.65], [2.5, 1.1]]) { ek("Yağ hücresi", top, 0xf5dc8a, V(x, y, .1), .38); ek("Yağ hücresi çekirdeği", top, 0x6a46a8, V(x + .3, y + .18, .25), V(.07, .12, .07)); }
    for (let k = 0; k < 8; k++) ek("Makrofaj", top, 0xd98a5a, V(1 + Math.cos(k) * .18, .45 + Math.sin(k * 1.3) * .18, .3), .16);
    for (let k = 0; k < 30; k++) ek("Mast hücresi", top, 0x7a3a8a, V(-.5 + Math.cos(k * 2.4) * .045 * Math.sqrt(k), .25 + Math.sin(k * 2.4) * .045 * Math.sqrt(k), .35), .065);
    tup("Kılcal damar", [V(-3, -1.9), V(-1, -1.75, .3), V(1, -2, .2), V(3, -1.7)], .19, 0xb8342f);
    return g;
  },
  bitkidoku(mat) {
    const { g, ek } = arac(mat);
    const grup = (ad: string, cx: number, cy: number, r: number, ic: number, renk: number, ek2?: (x: number, y: number) => void) => {
      const geo = altigen(r, ic, .5);
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
        const x = i * r * 1.5, y = (j + (i & 1) * .5) * r * 1.732;
        if (Math.hypot(x, y) > 1.15) continue;
        ek(ad, geo, renk, V(cx + x, cy + y, -.5)); ek2?.(cx + x, cy + y);
      }
    };
    grup("Meristem (bölünen hücreler)", -1.5, 1.35, .25, .22, 0x9ac46a, (x, y) => ek("Büyük çekirdek", top, 0x6a46a8, V(x, y, -.25), .11));
    grup("Parankima", 1.5, 1.35, .44, .41, 0xb8d890, (x, y) => { ek("Koful", top, 0x9fd4e8, V(x, y, -.42), V(.27, .27, .1)); for (let k = 0; k < 5; k++) ek("Kloroplast", top, 0x2f7d32, V(x + Math.cos(k * 1.3) * .3, y + Math.sin(k * 1.3) * .3, -.25), V(.075, .055, .05)); });
    grup("Kollenkima", -1.5, -1.35, .36, .31, 0x6fae72, (x, y) => { for (let k = 0; k < 6; k++) ek("Köşe kalınlaşması", top, 0x3f8a55, V(x + Math.cos(k * 1.047) * .33, y + Math.sin(k * 1.047) * .33, -.05), V(.09, .09, .07)); });
    grup("Sklerenkima (kalın duvar)", 1.5, -1.35, .36, .12, 0xa8743a);
    return g;
  },
  maya(mat) {
    const { g, ek, tup, canak, serp, halka } = arac(mat);
    canak("Hücre duvarı", 1.75, 1.55, 1.2, 0xc9a86a, .12); canak("Hücre zarı", 1.6, 1.4, 1.05, 0xe08a5a, .04);
    ek("Sitoplazma", new THREE.SphereGeometry(1, 48, 32, Math.PI, Math.PI), 0xf4e8c8, V(0, 0), V(1.5, 1.3, .95));
    ek("Çekirdek", top, 0x6a46a8, V(.4, .25, -.35), .45); ek("Çekirdekçik", top, 0x3c2470, V(.5, .3, .05), .15);
    ek("Koful", top, 0x8fd0ee, V(-.65, .25, -.3), V(.55, .6, .35));
    tup("Endoplazmik retikulum", Array.from({ length: 12 }, (_, i) => V(.4 + Math.cos(i * .4) * (.62 + (i % 2) * .07), .25 + Math.sin(i * .4) * (.62 + (i % 2) * .07), -.2)), .05, 0x9a79c9);
    for (const [x, y, a] of [[-.5, -.7, .5], [.75, -.65, -.4], [-1.05, -.2, 1.2]]) ek("Mitokondri", top, 0xd8663a, V(x, y, -.15), V(.3, .14, .12)).rotation.z = a;
    serp("Ribozom", 0x8a6a20, 60, 1.35, 1.15, .025);
    halka("Doğum izi", -1.2, -.95, .18, 0x9a7a40);
    canak("Tomurcuk", .8, .75, .6, 0xd8bc82, .09); g.children.slice(-3).forEach((o) => { o.position.set(1.85, 1.4, 0); });
    return g;
  },
  protein(mat) {
    const { g, ek, tup } = arac(mat);
    const aa = [0xd8663a, 0x4f86c6, 0x4f9a5a, 0xe0b040, 0x8a5aa8];
    const dizi = Array.from({ length: 22 }, (_, i) => V(i * .26 - 2.7, 1.9 + Math.sin(i * .7) * .25));
    dizi.forEach((p, i) => ek("Birincil yapı: amino asit dizisi", top, aa[(i * 7) % 5], p, .15));
    tup("İkincil yapı: alfa sarmalı", Array.from({ length: 80 }, (_, i) => V(-2.1 + Math.cos(i * .63) * .45, .9 - i * .028, Math.sin(i * .63) * .45)), .11, 0xc94a3a);
    const ok = new THREE.Shape([[-.18, .65], [.18, .65], [.18, -.4], [.32, -.4], [0, -.85], [-.32, -.4], [-.18, -.4]].map(([x, y]) => new THREE.Vector2(x, y)));
    const geo = new THREE.ExtrudeGeometry(ok, { depth: .08, bevelThickness: .03, bevelSize: .03 });
    for (let i = 0; i < 4; i++) ek("İkincil yapı: beta tabakası", geo, 0xe0a830, V(-.6 + i * .42, -.2, i * .08)).rotation.z = i % 2 ? Math.PI : 0;
    tup("Üçüncül yapı: katlanmış zincir", Array.from({ length: 50 }, (_, i) => V(2.2 + Math.sin(i * .9) * .75 * Math.cos(i * .23), -.15 + Math.cos(i * .67) * .8, Math.sin(i * .41) * .6)), .12, 0x3f6fb0);
    return g;
  },
  bitki(mat) {
    const { g, ek, tup } = arac(mat);
    tup("Gövde", [V(0, -.8), V(.08, .4), V(-.04, 1.5), V(0, 2.35)], .11, 0x5f8a34);
    tup("Kök", [V(0, -.8), V(.06, -1.7), V(-.05, -2.9)], .09, 0xb89060);
    for (let i = 0; i < 12; i++) {
      const y = -.95 - i * .14, s = i % 2 ? 1 : -1, u = 1.2 - i * .07, z = Math.sin(i * 2.4) * .5;
      const uc = V(s * u, y - .55, z); tup("Kök", [V(0, y), V(s * u * .55, y - .15, z * .6), uc], .035, 0xc4a070);
      tup("Kök", [V(s * u * .55, y - .15, z * .6), V(s * u * .65, y - .65, -z)], .016, 0xd8bc90);
    }
    const yp = new THREE.Shape(); yp.moveTo(0, 0); yp.bezierCurveTo(.3, .65, 1.1, .55, 1.6, 0); yp.bezierCurveTo(1.1, -.55, .3, -.65, 0, 0);
    const yaprak = new THREE.ShapeGeometry(yp, 24);
    for (const [y, s] of [[-.2, 1], [.35, -1], [.95, 1], [1.45, -1]]) {
      const h = (ad: string, o: THREE.Mesh) => { o.position.set(0, y, 0); o.rotation.set(.35, s > 0 ? -.25 : Math.PI + .25, .3); o.name = ad; };
      h("Yaprak", ek("Yaprak", yaprak, 0x3f8f3a)); h("Yaprak damarı", tup("Yaprak damarı", [V(0, 0, .02), V(.7, 0, .02), V(1.45, 0, .02)], .022, 0x9ac46a));
      for (let k = 1; k < 5; k++) for (const u of [1, -1]) h("Yaprak damarı", tup("Yaprak damarı", [V(k * .26, 0, .02), V(k * .26 + .25, u * .25, .02)], .01, 0x9ac46a));
    }
    for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 7, p = ek("Çiçek: taç yaprak", top, 0xd9578a, V(Math.cos(a) * .42, 2.5 + Math.sin(a) * .42), V(.38, .22, .07)); p.rotation.z = a; }
    for (let k = 0; k < 14; k++) ek("Çiçek: üreme organları", top, 0xe8b830, V(Math.cos(k * 2.4) * .06 * Math.sqrt(k), 2.5 + Math.sin(k * 2.4) * .06 * Math.sqrt(k), .12), .06);
    tup("Meyve sapı", [V(0, 1.25), V(-1.2, 1.5, .2), V(-1.75, 1.25, .2)], .035, 0x5f8a34);
    ek("Meyve (kesit)", new THREE.SphereGeometry(1, 40, 28, Math.PI, Math.PI), 0xc8382c, V(-1.75, .85, .2), .42);
    for (const x of [-.12, .04, .16]) ek("Tohum", top, 0xf0dca0, V(-1.75 + x, .85 - x * .5, .05), V(.07, .11, .05));
    return g;
  },
} as typeof organel3b);
Object.assign(bilgiler, {
  "Bowman kapsülü": "Süzüntüyü toplar.", "Glomerulus": "Kanın süzüldüğü kılcal yumağıdır.", "Proksimal kıvrımlı tübül": "Su, glikoz ve iyonların çoğu burada geri emilir.", "Henle kulpu: inen kol": "Su geçirgendir; süzüntü derinleştikçe yoğunlaşır.", "Henle kulpu: çıkan kol": "Tuz dışarı taşınır; suya geçirgen değildir.", "Toplama kanalı": "ADH etkisiyle su geri emilimi ayarlanır.",
  "Kadeh hücresi": "Mukus salgılar.", "Mikrovillus": "Emilim yüzeyini artırır.", "Bazal lamina": "Epiteli alttaki bağ dokudan ayırır.", "Kolajen lif demeti": "Çekmeye karşı dayanıklılık sağlar.", "Elastik lif": "Dokunun esneyip eski hâline dönmesini sağlar.", "Fibroblast": "Lifleri ve ara maddeyi üretir.", "Makrofaj": "Yabancı maddeleri fagositozla alır.", "Mast hücresi": "Histamin içeren tanecikler taşır.",
  "Doğum izi": "Önceki tomurcuğun ayrıldığı yerdir.", "Tomurcuk": "Yeni maya hücresi olacak çıkıntıdır.",
});
