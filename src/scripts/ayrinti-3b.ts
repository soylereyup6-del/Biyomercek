// Çekirdek, Golgi, lizozom, nöron, paramesyum, öglena, çiçek (temsilî, ölçekli değil)
import * as THREE from "three";
import { organel3b } from "./organel-3b";
import { hayvan } from "./hayvan-organ-3b";
import { bilgiler } from "./gercek";
const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
const top = new THREE.SphereGeometry(1, 28, 18), yarim = new THREE.SphereGeometry(1, 56, 36, Math.PI, Math.PI);
const ser = (n: number, f: (i: number, x: number, y: number) => void, a: number, b: number) => { for (let i = 0; i < n; i++) { const t = i * 2.4, u = Math.sqrt((i + .5) / n); f(i, Math.cos(t) * u * a, Math.sin(t) * u * b); } };

Object.assign(organel3b, {
  cekirdek(mat) {
    const { g, ek, tup, canak, organ } = hayvan(mat);
    canak("Dış zar", 2.1, 1.95, 1.4, 0x7a58b8, .08); canak("İç zar", 1.9, 1.76, 1.22, 0xae92dc, .06);
    ek("Nükleoplazma", yarim, 0xd9ccf0, V(0, 0), V(1.8, 1.66, 1.1));
    const por = new THREE.TorusGeometry(.085, .035, 8, 18);
    for (let i = 0; i < 26; i++) ek("Nükleer por", por, 0x35206a, V(Math.cos(i * .2417) * 2, Math.sin(i * .2417) * 1.85, .05));
    for (let k = 0; k < 14; k++) tup("Ökromatin", Array.from({ length: 12 }, (_, i) => { const a = k * .449 + Math.sin(i * 1.7 + k) * .45, r = .3 + i * .11; return V(Math.cos(a) * r, Math.sin(a) * r * .92, -.2 + Math.sin(i * 2 + k) * .12); }), .022, 0x6a48b0);
    ser(18, (i) => { const a = i * .35 + .1; organ("Heterokromatin", 0x452a82, Math.cos(a) * 1.55, Math.sin(a) * 1.42, .16, .11, .08, -.15); }, 1, 1);
    ser(45, (i, x, y) => organ("Çekirdekçik", i % 2 ? 0x2c1860 : 0x432a7c, .45 + x, .3 + y, .11, .11, .11, -.05), .45, .42);
    tup("Granüllü ER", [V(2.15, -1), V(2.55, -.3), V(2.5, .6), V(2.15, 1.2)], .11, 0x9a79c9);
    return g;
  },
  golgi(mat) {
    const { g, ek, organ } = hayvan(mat);
    const renkler = [0xb97a24, 0xd29532, 0xe2ad46, 0xeec260, 0xf6d67e, 0xfbe6a4], adlar = ["cis sarnıcı", "Orta sarnıçlar", "Orta sarnıçlar", "Orta sarnıçlar", "Orta sarnıçlar", "trans sarnıcı"];
    adlar.forEach((ad, k) => {
      const y = -1.25 + k * .48, u = 2 - Math.abs(k - 2.5) * .18;
      const yol = new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => { const t = i / 4 - 1; return V(t * u, y + t * t * .55); }));
      const m = ek(ad, new THREE.TubeGeometry(yol, 60, .13, 16), renkler[k]); m.scale.z = 4.2;
      for (const s of [-1, 1]) organ(ad, renkler[k], s * u, y + .55, .2, .2, .55);
    });
    ser(14, (i, x) => organ("cis kesecikleri", 0xb97a24, x * 2, -1.65 - (i % 3) * .16, .11 + (i % 3) * .025, .11, .11, (i % 5 - 2) * .2), 1, 1);
    for (let i = 0; i < 16; i++) { const x = Math.sin(i * 2.4) * 2, y = 1.75 + (i % 4) * .22 + Math.abs(x) * .2; organ("trans kesecikleri", 0xfbe6a4, x, y, .14, .14, .14, (i % 5 - 2) * .22); organ("Taşınan proteinler", 0xc05a7a, x, y, .05, .05, .05, (i % 5 - 2) * .22 + .14); }
    return g;
  },
  lizozom(mat) {
    const { g, ek, tup, canak, organ } = hayvan(mat);
    canak("Lizozom zarı", 1.9, 1.85, 1.35, 0x4f8a48, .12); ek("Asidik lümen (pH ≈ 5)", yarim, 0xbcd8a0, V(0, 0), V(1.7, 1.65, 1.2));
    for (let i = 0; i < 12; i++) { const a = i * .5236; organ("Proton pompası", 0xd8663a, Math.cos(a) * 1.9, Math.sin(a) * 1.85, .11, .11, .11, .08); }
    ser(55, (i, x, y) => organ("Sindirim enzimi", [0xe8c840, 0xd89a30, 0xf0e080][i % 3], x, y, .075, .055, .06, -.25 - (i % 4) * .08), 1.55, 1.5);
    organ("Sindirilen organel", 0xc8704a, .5, -.35, .6, .34, .14, -.12); tup("Sindirilen organel", Array.from({ length: 11 }, (_, i) => V(.05 + i * .09, -.35 + (i % 2 ? .18 : -.18), .05)), .03, 0x8a3a2a);
    organ("Besin kalıntısı", 0x8a6a4a, -.65, .55, .36, .3, .12, -.15);
    return g;
  },
  noron(mat) {
    const { g, ek, tup, organ, uzuv } = hayvan(mat), r = 0xd8a53a;
    organ("Soma (hücre gövdesi)", r, -2.5, 0, .62, .6, .45); organ("Çekirdek", 0x6a46a8, -2.5, .05, .25, .25, .1, .45); organ("Çekirdekçik", 0x3c2470, -2.45, .08, .09, .09, .05, .55);
    const dal = (p: THREE.Vector3, a: number, u: number, k: number, d: number) => {
      const q = p.clone().add(V(Math.cos(a) * u, Math.sin(a) * u, Math.sin(a * 3 + d) * .25)), o = p.clone().lerp(q, .5).add(V(-Math.sin(a) * .12, Math.cos(a) * .12));
      tup("Dendrit", [p, o, q], k, r); for (let i = 1; i < 4; i++) { const s = p.clone().lerp(q, i / 4); organ("Dendritik diken", 0xf0c860, s.x - Math.sin(a) * (k + .06), s.y + Math.cos(a) * (k + .06), .04, .04, .04, s.z); }
      if (d < 2) for (const s of [-.55, .55]) dal(q, a + s, u * .72, k * .6, d + 1);
    };
    for (const a of [1.5, 2.35, 3.2, 4.05, 4.8]) dal(V(-2.5 + Math.cos(a) * .45, Math.sin(a) * .45), a, .75, .1, 0);
    uzuv("Akson tepeciği", [[-2.05, 0, .3], [-1.75, 0, .14], [-1.5, 0, .09]], r); tup("Akson", [V(-1.55, 0), V(2.9, 0)], .085, 0xe6b84a);
    for (let i = 0; i < 5; i++) { const x = -1.35 + i * .86; ek("Miyelin kılıfı", new THREE.CapsuleGeometry(.24, .34, 8, 24), 0x8ab0d0, V(x, 0)).rotation.z = Math.PI / 2; organ("Schwann hücresi çekirdeği", 0x3f628a, x, .24, .13, .06, .09); if (i) organ("Ranvier boğumu", 0xd9534f, x - .43, 0, .045, .13, .13); }
    for (const y of [-1.2, -.4, .45, 1.25]) { tup("Akson terminali", [V(2.85, 0), V(3.35, y * .35), V(3.75, y)], .045, 0xc8601f); organ("Sinaptik uç (bouton)", 0xd9642c, 3.82, y, .15, .15); }
    return g;
  },
  paramesyum(mat) {
    const { g, tup, kabuk, organ } = hayvan(mat);
    const n: [number, number, number, number][] = [[-2.8, .1, .1, .1], [-2.2, .15, .65, .5], [-.8, .05, .85, .65], [.8, -.05, 1.05, .75], [2.1, -.1, .7, .55], [2.85, -.1, .05, .05]];
    kabuk("Pelikula (esnek örtü)", n, 0x6a9a7a, .32);
    const c = new THREE.SplineCurve(n.map(([x, , a]) => new THREE.Vector2(x, a)));
    for (let i = 0; i < 110; i++) { const p = c.getPoint(i / 109), y = .03; for (const s of [1, -1]) tup("Sil (kirpik)", [V(p.x, y + s * p.y), V(p.x + .08, y + s * (p.y + .13)), V(p.x + .2, y + s * (p.y + .21))], .012, 0x4a7a5a); }
    organ("Makronükleus", 0x6a46a8, .35, .05, .68, .36, .25); organ("Mikronükleus", 0x3c2470, .75, .42, .16, .16, .16, .12);
    tup("Ağız oluğu ve gırtlak", [V(-1.7, -.6, .3), V(-.6, -.55, .35), V(-.2, -.25, .2)], .14, 0xc8884a);
    for (const x of [-1.75, 1.85]) { organ("Kontraktil koful", 0x8fd0ee, x, .08, .22, .22); for (let i = 0; i < 8; i++) { const a = i * .785; tup("Kontraktil koful", [V(x + Math.cos(a) * .2, .08 + Math.sin(a) * .2), V(x + Math.cos(a) * .48, .08 + Math.sin(a) * .48)], .035, 0x8fd0ee); } }
    for (const [x, y] of [[-.55, .35], [1.15, -.45], [-1.05, -.05], [1.5, .3]]) { organ("Besin kofulu", 0xd9a04a, x, y, .2, .2); organ("Besin kofulu", 0x7a8a3a, x + .03, y, .09, .09, .09, .12); }
    return g;
  },
  oglena(mat) {
    const { g, tup, kabuk, organ } = hayvan(mat);
    kabuk("Pelikula (esnek örtü)", [[-2.2, 0, .18], [-1.6, 0, .6], [-.2, 0, .78], [1.3, -.05, .55], [2.8, -.15, .03]], 0x8ab858, .34);
    for (let k = -3; k <= 3; k++) tup("Pelikula şeritleri", Array.from({ length: 9 }, (_, i) => V(-1.9 + i * .52, k * .2 * Math.sin(.25 + i * .34) + .07 * i * Math.sign(k) * .3, .55 * Math.sin(.4 + i * .32))), .012, 0x5a8a38);
    tup("Kamçı", Array.from({ length: 30 }, (_, i) => V(-2.15 - i * .085, .05 + Math.sin(i * .55) * .3 * Math.min(1, i / 8))), .03, 0x3f6a2a);
    organ("Kamçı cebi (rezervuar)", 0xd8e8b0, -1.75, .02, .34, .24); organ("Göz lekesi (stigma)", 0xd8342a, -1.65, .36, .13, .15, .1, .15); organ("Kontraktil koful", 0x8fd0ee, -1.35, -.28, .22, .22, .2, .1);
    for (const [x, y, a] of [[-.9, .38, .5], [-.5, -.42, -.4], [.35, .45, -.2], [1.05, -.28, .6], [1.5, .15, -.7], [-.15, .08, 1.2]]) organ("Kloroplast", 0x2f7d32, x, y, .32, .14, .1, x === -.15 ? -.4 : .05).rotation.z = a;
    organ("Çekirdek", 0x6a46a8, .55, 0, .36, .33); organ("Çekirdekçik", 0x3c2470, .62, .05, .12, .12, .12, .3);
    for (const [x, y] of [[-.55, .1], [.1, -.4], [1.2, .15], [1.8, -.1]]) organ("Paramilon (besin deposu)", 0xf4f0d8, x, y, .15, .11, .08, .25);
    return g;
  },
  cicek(mat) {
    const { g, ek, tup, organ, uzuv } = hayvan(mat);
    const yaprak = (ad: string, renk: number, n: number, u: number, en: number, y: number, acik: number, faz: number) => {
      const geo = new THREE.PlaneGeometry(1, 1, 12, 20), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const t = p.getY(i) + .5, w = p.getX(i) * en * Math.sin(Math.PI * Math.min(.96, t * .92 + .04)); p.setXYZ(i, w, t * u, w * w * .5 / en + t * t * u * .28); }
      geo.computeVertexNormals();
      for (let k = 0; k < n; k++) { const a = faz + k * Math.PI * 2 / n, m = ek(ad, geo, renk, V(Math.sin(a) * .16, y, Math.cos(a) * .16)); m.rotation.order = "YXZ"; m.rotation.set(acik, a, 0); }
    };
    yaprak("Taç yaprak (petal)", 0xe0608c, 5, 2.1, 1.35, 0, .65, 0); yaprak("Çanak yaprak (sepal)", 0x4f8a34, 5, 1.2, .45, -.12, 1.15, .628);
    tup("Çiçek sapı", [V(0, -.3), V(.08, -1.4), V(0, -2.6)], .12, 0x5f8a34); organ("Çiçek tablası", 0x6f9a3a, 0, -.15, .3, .22);
    uzuv("Yumurtalık (ovaryum)", [[0, -.05, .16], [0, .35, .3], [0, .75, .09]], 0x9ac46a);
    for (const x of [-.1, .02, .13]) organ("Tohum taslağı (ovül)", 0xf4f0d0, x, .35 + x, .08, .09, .08, .3);
    tup("Dişicik borusu (stilus)", [V(0, .7), V(0, 1.75)], .065, 0xb8d878); organ("Tepecik (stigma)", 0xd8d040, 0, 1.82, .17, .12);
    for (let i = 0; i < 6; i++) { const a = i * 1.047, x = Math.cos(a), z = Math.sin(a), uc = V(x * .65, 1.5, z * .65); tup("Sapçık (filament)", [V(x * .2, 0, z * .2), V(x * .4, .8, z * .4), uc], .028, 0xf0e8c0); organ("Başçık (anter)", 0xd89a20, uc.x, uc.y + .08, .08, .17, .08, uc.z); }
    return g;
  },
} as typeof organel3b);
Object.assign(bilgiler, {
  "Nükleoplazma": "Çekirdeğin içini dolduran sıvıdır.", "Granüllü ER": "Çekirdek dış zarıyla süreklidir.", "cis kesecikleri": "ER’den gelen yükü getirir.", "trans kesecikleri": "Paketlenen yükü hedefine götürür.", "Taşınan proteinler": "Golgi’de işlenip paketlenir.",
  "Proton pompası": "H⁺ pompalayarak içeriyi asidik tutar.", "Makronükleus": "Günlük hücre etkinliklerini yönetir.", "Mikronükleus": "Eşeyli gen alışverişinde (konjugasyon) görev alır.", "Sil (kirpik)": "Hareket ve besin toplamaya yarar.",
  "Göz lekesi (stigma)": "Işığın yönünü algılamaya yardım eder.", "Paramilon (besin deposu)": "Öglenanın depo karbonhidratıdır.", "Kamçı": "Hareket sağlar.",
});
