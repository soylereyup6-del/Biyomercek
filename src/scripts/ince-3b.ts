// Kromozom, T4 fajı, ATP, protein ve bitki (temsilî, ölçekli değil)
import * as THREE from "three";
import { organel3b } from "./organel-3b";
import { bilgiler } from "./gercek";
import { V, kure, boru, sil, yumru, kur } from "./yapi-3b";
import { konik } from "./hayvan-yeni-3b";
type P = THREE.Vector3;

Object.assign(organel3b, {
  kromozom(mat) {
    const { ek, bitir } = kur(mat);
    for (const s of [-1, 1]) {
      const ad = "Kardeş kromatit", renk = s < 0 ? 0x8a4fc0 : 0xa862d0;
      for (const uc of [V(s * 1.5, 2.9), V(s * 1.7, -3.1)]) {
        const a = V(s * .24, 0), yon = uc.clone().sub(a).normalize(), yan = V(-yon.y, yon.x), nokta = (t: number, q: number, r: number) => a.clone().lerp(uc, t).addScaledVector(yan, Math.cos(q) * r).add(V(0, 0, Math.sin(q) * r));
        const kalin = (t: number) => .16 + .34 * Math.min(1, t * 2.4);
        ek(ad, renk, konik([0, .25, .5, .75, 1].map((t) => { const p = nokta(t, 0, 0); return [p.x, p.y, 0, kalin(t) * .82] as [number, number, number, number]; })));
        ek(ad, renk, boru(Array.from({ length: 261 }, (_, i) => nokta(i / 260, i * .75, kalin(i / 260) * (.95 + Math.sin(i * 2.3) * .08))), .085));
        ek("Telomer", 0xf2c14e, yumru(uc, .36, .36, .36, .12));
      }
      ek("Kinetokor", 0xe0503a, yumru(V(s * .55, 0), .13, .3, .26, .08));
      for (let k = -2; k <= 2; k++) ek("İğ ipliği", 0x5ac0a0, boru([V(s * .65, k * .08), V(s * 1.9, k * .32), V(s * 3.4, k * .5)], .025));
    }
    ek("Sentromer", 0x4a2a7a, yumru(V(0, 0), .42, .25, .3, .06));
    return bitir();
  },
  virus(mat) {
    const { ek, bitir } = kur(mat);
    const bas = new THREE.IcosahedronGeometry(1.25, 0).scale(1, 1.3, 1).translate(0, 2.1, 0);
    ek("Baş (kapsid)", 0x4a86c8, bas, .42);
    const a = bas.attributes.position;
    for (let i = 0; i < a.count; i += 3) { const p = [0, 1, 2].map((k) => V(a.getX(i + k), a.getY(i + k), a.getZ(i + k))); for (let k = 0; k < 3; k++) { ek("Kapsid kenarı", 0x9ac8f0, sil(p[k], p[(k + 1) % 3], .035, 6)); ek("Kapsomer", 0xc8e0ff, kure(p[k], .11)); ek("Kapsomer", 0xc8e0ff, kure(p[k].clone().lerp(p[(k + 1) % 3], .5), .065)); } }
    ek("DNA", 0xe0503a, boru(Array.from({ length: 220 }, (_, i) => { const r = .62 + Math.sin(i * .17) * .2; return V(Math.cos(i * .52) * r, 1.2 + i * .0082 + Math.sin(i * .9) * .08, Math.sin(i * .52) * r); }), .045));
    ek("Boyun", 0xd9a85a, new THREE.CylinderGeometry(.5, .35, .22, 6).translate(0, .42, 0));
    ek("İç tüp", 0xf2e040, sil(V(0, -2.15), V(0, .4), .13));
    for (let h = 0; h < 13; h++) for (let k = 0; k < 6; k++) { const q = k * 1.047 + h * .3; ek("Kuyruk kılıfı", h % 2 ? 0x5a9a6a : 0x7ab888, kure(V(Math.cos(q) * .28, .2 - h * .17, Math.sin(q) * .28), .14, 1, .65, 1)); }
    ek("Taban plakası", 0xc8884a, new THREE.CylinderGeometry(.65, .65, .18, 6).translate(0, -2.1, 0));
    for (let k = 0; k < 6; k++) {
      const q = k * 1.047, y = (r: number, h: number) => V(Math.cos(q) * r, h, Math.sin(q) * r);
      ek("Kuyruk lifleri", 0xb06a9a, boru([y(.55, -2.08), y(1.15, -1.7), y(1.6, -1.35)], .055)); ek("Kuyruk lifleri", 0xb06a9a, boru([y(1.6, -1.35), y(1.95, -2.2), y(2.15, -2.9)], .04)); ek("Kuyruk lifleri", 0xb06a9a, kure(y(1.6, -1.35), .09));
      ek("Taban iğnesi", 0x8a5a30, sil(y(.5, -2.15), y(.65, -2.55), .045));
    }
    return bitir();
  },
  atp(mat) {
    const { ek, bitir } = kur(mat), C = 0x50555c, N = 0x3a62d0, O = 0xd8342a, Pp = 0xe8921e;
    const atom = (ad: string, renk: number, p: P) => ek(ad, renk, kure(p, renk === Pp ? .34 : .25));
    const bag = (ad: string, a: P, b: P, renk = 0xc8ccd4) => ek(ad, renk, sil(a, b, .075));
    const h = (x: number, y: number) => V(x, y);
    const ad = "Adenin";
    const alti = [h(-4.3, .9), h(-3.6, 1.3), h(-2.9, .9), h(-2.9, .1), h(-3.6, -.3), h(-4.3, .1)], bes = [h(-2.15, 1.15), h(-1.7, .5), h(-2.15, -.15)];
    alti.forEach((p, i) => { atom(ad, [N, C, C, C, N, C][i], p); bag(ad, p, alti[(i + 1) % 6]); });
    bes.forEach((p, i) => atom(ad, [N, C, N][i], p)); [alti[2], ...bes, alti[3]].reduce((a, b) => (bag(ad, a, b), b));
    atom(ad, N, h(-3.6, 2.1)); bag(ad, alti[1], h(-3.6, 2.1));
    const r = "Riboz (şeker)", halka = [V(-1.5, -.9), V(-.75, -.45, .25), V(0, -.9), V(-.3, -1.75, -.2), V(-1.2, -1.75, -.2)];
    halka.forEach((p, i) => { atom(r, i === 1 ? O : C, p); bag(r, p, halka[(i + 1) % 5]); }); bag(r, bes[2], halka[0]);
    for (const [p, q] of [[halka[3], V(-.05, -2.5)], [halka[4], V(-1.45, -2.5)]]) { atom(r, O, q); bag(r, p, q); }
    const c5 = V(.6, -.35), o5 = V(1.1, .15); atom(r, C, c5); bag(r, halka[2], c5); atom(r, O, o5); bag(r, c5, o5);
    let onceki = o5;
    ["Alfa fosfat", "Beta fosfat", "Gama fosfat"].forEach((f, i) => {
      const p = V(1.75 + i * 1.35, .35);
      atom(f, Pp, p); bag(i ? "Yüksek enerjili bağ" : f, onceki, p, i ? 0xf6e040 : undefined);
      for (const q of [V(p.x, 1.2), V(p.x, -.5)]) { atom(f, O, q); bag(f, p, q); }
      const k = V(p.x + .68, .35 + (i % 2 ? -.1 : .1)); atom(f, O, k); bag(f, p, k); onceki = k;
    });
    return bitir();
  },
  protein(mat) {
    const { ek, bitir } = kur(mat);
    const sarmal = (x: number, y0: number, y1: number, renk: number) => { ek("Alfa sarmal", renk, boru(Array.from({ length: 81 }, (_, i) => { const t = i / 80, q = t * Math.PI * 10; return V(x + Math.cos(q) * .55, y0 + (y1 - y0) * t, Math.sin(q) * .55); }), .19)); };
    sarmal(-2.4, -2, 2, 0xd8503a); sarmal(2.5, 2, -2, 0x8a4fc0);
    [-.7, .1, .9].forEach((x, i) => {
      const yon = i % 2 ? -1 : 1, s = new THREE.Shape([[-.2, -1.8], [.2, -1.8], [.2, 1.2], [.42, 1.2], [0, 1.85], [-.42, 1.2], [-.2, 1.2]].map(([a, b]) => new THREE.Vector2(a, b)));
      ek("Beta yaprak", 0xe8b830, new THREE.ExtrudeGeometry(s, { depth: .14, bevelThickness: .04, bevelSize: .04 }).rotateZ(yon < 0 ? Math.PI : 0).translate(x, 0, -.07));
      if (i < 2) for (let k = -3; k <= 3; k++) for (let n = 1; n < 4; n++) ek("Hidrojen bağı", 0xffffff, kure(V(x + .2 + n * .1, k * .42), .035));
    });
    const L = (n: [number, number, number][]) => ek("İlmek", 0x4a9a8a, boru(n.map((p) => V(...p)), .09));
    L([[-1.85, 2, 0], [-1.6, 2.7, .4], [-.9, -2.4, .7], [-.7, -1.8, 0]]);
    L([[-.7, 1.85, 0], [-.3, 2.35, -.3], [.1, 1.8, 0]]); L([[.1, -1.85, 0], [.5, -2.35, .3], [.9, -1.8, 0]]);
    L([[.9, 1.85, 0], [1.8, 2.8, .3], [3.05, 2, 0]]);
    ek("N ucu", 0x3a62d0, kure(V(-1.85, -2), .25)); ek("C ucu", 0xd8342a, kure(V(3.05, -2), .25));
    ek("Disülfür bağı", 0xf6e040, boru([V(-1.9, .6, .2), V(-1.4, .9, .5), V(-.9, .6, .1)], .07));
    return bitir();
  },
  bitki(mat) {
    const { ek, bitir } = kur(mat);
    const yaprak = (p: P, aci: number, boy: number, don: number) => {
      const g = new THREE.SphereGeometry(1, 32, 16).scale(boy / 2, boy * .24, .035), a = g.attributes.position;
      for (let i = 0; i < a.count; i++) { const x = a.getX(i) / (boy / 2), y = a.getY(i); a.setY(i, y * (x > .4 ? 1 - (x - .4) * 1.4 : 1)); a.setZ(i, a.getZ(i) + Math.abs(y) * .45 - x * x * .25); }
      g.computeVertexNormals();
      const yer = (geo: THREE.BufferGeometry) => geo.translate(boy / 2, 0, 0).rotateX(don).rotateZ(aci).translate(p.x, p.y, p.z);
      ek("Yaprak", 0x3f9a3a, yer(g));
      ek("Yaprak damarı", 0xa8d878, yer(boru([V(-boy / 2, 0, -.2), V(0, 0, .05), V(boy * .45, 0, -.18)], .028)));
      for (let k = -2; k <= 2; k++) for (const s of [-1, 1]) ek("Yaprak damarı", 0xa8d878, yer(boru([V(k * boy * .14, 0, .045), V(k * boy * .14 + boy * .1, s * boy * .16, .11)], .012)));
    };
    ek("Gövde", 0x5a8a30, konik([[0, -1.2, 0, .19], [.12, .3, 0, .16], [-.05, 1.6, 0, .12], [0, 2.8, 0, .085]]));
    [[-.9, 2.7, 1.7], [-.25, .35, 1.9], [.5, 2.5, 1.5], [1.1, .6, 1.4], [1.75, 2.3, 1.1]].forEach(([y, a, b], i) => yaprak(V(.05, y), a, b, i % 2 ? .5 : -.4));
    for (let i = 0; i < 7; i++) { const a = i * .898; yaprak(V(0, 2.85), a, .85, 1.1); ek("Taç yaprak", 0xf08ab0, yumru(V(Math.cos(a + .45) * .55, 2.85 + Math.sin(a + .45) * .55, .15), .36, .36, .08, .05)); }
    ek("Dişi organ (pistil)", 0xb8d840, konik([[0, 2.85, .1, .2], [0, 2.9, .5, .09], [0, 2.95, .75, .13]]));
    for (let i = 0; i < 8; i++) { const a = i * .785; const u = V(Math.cos(a) * .32, 2.85 + Math.sin(a) * .32, .7); ek("Erkek organ (stamen)", 0xf2d040, boru([V(0, 2.85, .2), u], .02)); ek("Erkek organ (stamen)", 0xf2b020, kure(u, .08)); }
    ek("Yan dal", 0x5a8a30, boru([V(.05, 1), V(1, 1.5), V(1.35, 2.1)], .06)); ek("Tomurcuk", 0x8aba50, yumru(V(1.4, 2.25), .17, .27, .17, .08));
    ek("Yan dal", 0x5a8a30, boru([V(0, .1), V(-.9, .5), V(-1.3, .25)], .05)); ek("Meyve", 0xd83a2a, yumru(V(-1.35, -.05), .33, .36, .33, .015));
    ek("Kök", 0xd8c49a, konik([[0, -1.2, 0, .2], [.1, -2.2, 0, .12], [0, -3.4, 0, .01]]));
    for (let i = 0; i < 14; i++) { const y = -1.35 - i * .12, s = i % 2 ? 1 : -1, z = Math.sin(i * 2) * .6, u = 1.5 - i * .06; const n = [V(0, y), V(s * u * .55, y - .25, z * .6), V(s * u, y - .7, z)]; ek("Kök", 0xd8c49a, boru(n, .045 - i * .0018)); ek("Emici tüyler", 0xf4ead0, boru([n[1], n[1].clone().add(V(s * .2, -.4, .15))], .012)); }
    ek("Toprak", 0x6a4428, new THREE.CylinderGeometry(2.1, 1.8, 2.3, 48, 1, true, Math.PI / 2, Math.PI).translate(0, -2.35, 0), .55);
    return bitir();
  },
} satisfies Record<string, (mat: Parameters<typeof kur>[0]) => THREE.Group>);

Object.assign(bilgiler, {
  "Kinetokor": "İğ ipliklerinin sentromere tutunduğu protein yapısıdır.", "İğ ipliği": "Kromatitleri kutuplara çeker.", "Kardeş kromatit": "Eşlenmiş DNA’nın iki özdeş kopyasından biridir.",
  "Kapsomer": "Kapsidi oluşturan protein birimidir.", "Kuyruk kılıfı": "Kasılarak iç tüpü konağa iter.", "Kuyruk lifleri": "Konak bakteriyi tanıyıp tutunur.",
  "Gama fosfat": "ATP ADP’ye dönüşürken genellikle bu grup ayrılır.", "Yüksek enerjili bağ": "Hidrolizinde kullanılabilir enerji açığa çıkar.",
  "Alfa sarmal": "Hidrojen bağlarıyla kararlı ikincil yapıdır.", "Beta yaprak": "Yan yana zincirlerin oluşturduğu ikincil yapıdır.", "Disülfür bağı": "İki sistein arasındaki kovalent bağdır.",
});
