// Kurbağa, kelebek, örümcek, ahtapot, arke ve tarih öncesi hayvanlar (temsilî, ölçekli değil)
import * as THREE from "three";
import { organel3b } from "./organel-3b";
import { bilgiler } from "./gercek";
import { V, kure, boru, sil, yumru, kur } from "./yapi-3b";
type Ek = ReturnType<typeof kur>["ek"];
type N = [number, number, number, number]; // x, y, z, yarıçap
// kalınlığı değişen yumuşak gövde, bacak, kuyruk
export const konik = (n: N[]) => {
  const c = new THREE.CatmullRomCurve3(n.map((p) => V(p[0], p[1], p[2]))), s = n.length * 12, g = new THREE.TubeGeometry(c, s, 1, 20), a = g.attributes.position, v = V(0, 0);
  for (let i = 0; i <= s; i++) {
    const t = c.getUtoTmapping(i / s, 0) * (n.length - 1), k = Math.min(Math.floor(t), n.length - 2), r = n[k][3] + (n[k + 1][3] - n[k][3]) * (t - k), m = c.getPointAt(i / s);
    for (let j = 0; j <= 20; j++) { const x = i * 21 + j; v.fromBufferAttribute(a, x).sub(m).multiplyScalar(r).add(m); a.setXYZ(x, v.x, v.y, v.z); }
  }
  g.computeVertexNormals(); return g;
};
const uzuv = (ek: Ek, ad: string, renk: number, n: N[]) => { ek(ad, renk, konik(n)); for (const p of [n[0], n[n.length - 1]]) ek(ad, renk, kure(V(p[0], p[1], p[2]), p[3])); };
const goz = (ek: Ek, x: number, y: number, z: number, r: number, renk = 0xd9a030) => { ek("Göz", renk, kure(V(x, y, z), r)); ek("Göz", 0x100c08, kure(V(x, y, z + Math.sign(z || 1) * r * .75), r * .45)); };
const kanat = (p: [number, number][], z: number, k = 1, ox = 0, oy = 0) => new THREE.ShapeGeometry(new THREE.Shape(new THREE.SplineCurve(p.map(([x, y]) => new THREE.Vector2(ox + (x - ox) * k, oy + (y - oy) * k))).getPoints(60)), 2).translate(0, 0, z);
const tuy = (ek: Ek, ad: string, renk: number, x: number, y: number, z: number, aci: number, boy: number) => ek(ad, renk, new THREE.SphereGeometry(1, 10, 8).scale(boy / 2, .075, .018).translate(boy / 2, 0, 0).rotateZ(aci).translate(x, y, z));

Object.assign(organel3b, {
  kurbaga(mat) {
    const { ek, bitir } = kur(mat), deri = 0x5f9e3f;
    ek("Deri", deri, new THREE.SphereGeometry(1, 48, 32, Math.PI, Math.PI).scale(1.45, 2, .9));
    ek("Deri", deri, yumru(V(0, 2.05, -.25), 1.15, .85, .55, .02));
    for (const s of [-1, 1]) {
      goz(ek, s * .75, 2.4, .25, .33);
      ek("Timpan (kulak zarı)", 0x8a6a30, kure(V(s * .95, 1.85, .22), .18, 1, 1, .4));
      uzuv(ek, "Ön bacak", deri, [[s * 1.2, .9, 0, .3], [s * 2.1, .35, .1, .2], [s * 1.8, -.4, .3, .13]]);
      uzuv(ek, "Arka bacak", deri, [[s * .8, -1.5, 0, .55], [s * 2.5, -.9, .1, .33], [s * 1.5, -2.5, .2, .2], [s * 2.3, -3.1, .2, .14]]);
      for (let k = -2; k <= 2; k++) { uzuv(ek, "Perdeli ayak", 0x8fbf5a, [[s * 2.3, -3.1, .2, .09], [s * (2.75 + k * .14), -3.5 - (2 - Math.abs(k)) * .17, .2, .04]]); if (k > -2) uzuv(ek, "Ön bacak", 0x8fbf5a, [[s * 1.8, -.4, .3, .07], [s * (1.75 + k * .17), -.8, .35, .035]]); }
      ek("Akciğer", 0xe88a9a, yumru(V(s * .72, .45, -.25), .36, .75, .25, .08));
      ek("Böbrek", 0x8a2a3a, yumru(V(s * .35, -.85, -.5), .17, .55, .15, .03));
      ek("Kalp: kulakçık", 0x9a2a4a, kure(V(s * .17, 1.15, .12), .19));
    }
    ek("Kalp: karıncık", 0xc8303a, konik([[0, 1.05, .15, .24], [0, .75, .18, .15], [0, .58, .18, .01]]));
    for (const [x, y, a] of [[-.55, .35, .34], [.52, .38, .34], [0, .22, .25]]) ek("Karaciğer", 0x7a2e22, yumru(V(x, y, .15), a, .5, .24, .04));
    ek("Safra kesesi", 0x2f8a4a, kure(V(.08, .02, .42), .13));
    ek("Mide", 0xe0a070, konik([[.15, .75, -.15, .08], [.75, .25, .1, .28], [.6, -.35, .3, .22], [.1, -.5, .3, .09]]));
    ek("İnce bağırsak", 0xeab08a, boru(Array.from({ length: 30 }, (_, i) => V(Math.sin(i * 1.45) * .52, -.5 - i * .033, .32 + Math.cos(i * 1.45) * .15)), .09));
    ek("Kalın bağırsak", 0xb87a5a, konik([[0, -1.45, .3, .09], [0, -1.65, .35, .23], [0, -1.95, .25, .08]]));
    ek("Kloak", 0x6a4a3a, kure(V(0, -2, .22), .14));
    return bitir();
  },
  kelebek(mat) {
    const { ek, bitir } = kur(mat);
    for (const s of [-1, 1]) {
      const on: [number, number][] = [[.15, .5], [1.2, 2.2], [3.5, 2.8], [3.7, 1.9], [2.6, .6], [.15, .2]], arka: [number, number][] = [[.15, .15], [2.1, .2], [2.9, -1.1], [2, -2.4], [.8, -2], [.12, -.35]];
      for (const p of [on, arka]) {
        const q = p.map(([x, y]): [number, number] => [x * s, y]), ad = p === on ? "Ön kanat" : "Arka kanat";
        ek(ad, 0x1c1410, kanat(q, 0)); ek(ad, 0xe8761e, kanat(q, .012, .84, q[0][0], q[0][1]));
        for (let i = 1; i < 5; i++) ek("Kanat damarı", 0x2a1a10, boru([V(q[0][0], q[0][1], .03), V(q[i][0] * .55, q[i][1] * .65, .03), V(q[i][0] * .88, q[i][1] * .88, .03)], .022));
        for (let i = 1; i < 5; i++) for (const t of [.25, .6]) ek(ad, 0xfff4e0, kure(V((q[i][0] * (1 - t) + q[i + 1][0] * t) * .91 + q[0][0] * .09, (q[i][1] * (1 - t) + q[i + 1][1] * t) * .91 + q[0][1] * .09, .02), .06, 1, 1, .2));
      }
      ek("Bileşik göz", 0x5a1a1a, kure(V(s * .16, 1.05, .22), .15));
      ek("Anten", 0x201810, boru([V(s * .1, 1.15, .2), V(s * .55, 2, .35), V(s * 1, 2.6, .3)], .025)); ek("Anten", 0x201810, kure(V(s * 1, 2.6, .3), .09, 1, 1.7));
      for (const [y, u] of [[.55, 1.2], [.25, -.1], [0, -1.1]]) uzuv(ek, "Bacak", 0x2a2018, [[s * .15, y, 0, .06], [s * .7, y + u * .2, -.35, .045], [s * 1, y + u * .55, -.6, .025]]);
    }
    ek("Baş", 0x2a2018, kure(V(0, 1, .12), .22)); ek("Göğüs (toraks)", 0x33261a, yumru(V(0, .4, .1), .24, .5, .24, .05));
    for (let i = 0; i < 8; i++) ek("Karın (abdomen)", i % 2 ? 0x2a2018 : 0x5a3a20, kure(V(0, -.2 - i * .23, .08), .24 - i * .02, 1, .8));
    ek("Hortum (proboscis)", 0x8a5a2a, boru(Array.from({ length: 50 }, (_, i) => { const a = i * .27, r = .35 * (1 - i / 62); return V(0, .82 + Math.cos(a) * r - .15, .35 + Math.sin(a) * r); }), .03));
    return bitir();
  },
  orumcek(mat) {
    const { ek, bitir } = kur(mat), k = 0x4a3020;
    ek("Sefalotoraks (baş-göğüs)", k, yumru(V(0, .45), .8, .95, .5, .03)); ek("Karın (abdomen)", 0x5a3a28, yumru(V(0, -1.35), 1.05, 1.35, .8, .025));
    for (let i = 0; i < 6; i++) ek("Karın (abdomen)", 0xe8c890, kure(V(0, -.7 - i * .24, .76 - Math.abs(i - 2.5) * .03), .16 - i * .014, 1.4, .7, .4));
    for (const s of [-1, 1]) {
      [[1, 2.5], [.65, 1], [.3, -.5], [0, -2]].forEach(([y, u]) => {
        const n: N[] = [[s * .6, y, 0, .17], [s * 1.75, y + u * .45, .75, .13], [s * 2.6, y + u * .8, .2, .09], [s * 3.15, y + u * 1.15, -.7, .035]];
        for (let i = 0; i < 3; i++) uzuv(ek, "Yürüme bacağı", i % 2 ? 0x6a4a30 : k, [n[i], n[i + 1]]);
      });
      uzuv(ek, "Keliser", 0x2a1a10, [[s * .22, 1.25, .1, .2], [s * .24, 1.75, .05, .14]]); uzuv(ek, "Zehir dişi", 0x100a08, [[s * .24, 1.75, .05, .08], [s * .08, 2.05, -.15, .01]]);
      uzuv(ek, "Pedipalp", 0x7a5a3a, [[s * .45, 1.1, 0, .13], [s * .85, 1.75, .25, .09], [s * .65, 2.2, 0, .07]]);
      for (const [x, y, r] of [[.12, 1.18, .1], [.34, 1.1, .075], [.17, .93, .065], [.42, .88, .06]]) ek("Göz", 0x0a0808, kure(V(s * x, y, .4), r));
      uzuv(ek, "Ağ memesi", 0xc8a878, [[s * .18, -2.6, 0, .13], [s * .25, -2.95, 0, .05]]);
    }
    return bitir();
  },
  ahtapot(mat) {
    const { ek, bitir } = kur(mat), k = 0xc8553a;
    ek("Manto", k, konik([[0, .6, 0, .8], [0, 1.6, -.1, 1.25], [0, 2.6, -.4, 1], [0, 3.15, -.6, .05]])); ek("Baş", k, yumru(V(0, .55), .95, .65, .8, .03));
    for (const s of [-1, 1]) { ek("Göz", 0xf0c040, kure(V(s * .68, .75, .55), .3)); ek("Göz", 0x100c08, kure(V(s * .72, .75, .83), .1, 2, .55, .5)); }
    for (let i = 0; i < 8; i++) {
      const a = (i - 3.5) * .42, z = i % 2 ? .35 : -.35, s = i < 4 ? -1 : 1;
      const n: N[] = [[Math.sin(a) * .5, .2, z * .5, .33], [Math.sin(a) * 1.9, -.9, z, .25], [Math.sin(a) * 2.7, -2, z * 1.4, .16], [Math.sin(a) * 2.9 + s * .55, -2.7, z, .08], [Math.sin(a) * 2.9 + s * .75, -2.25, z, .015]];
      ek("Kol", k, konik(n));
      const c = new THREE.CatmullRomCurve3(n.map((p) => V(p[0], p[1], p[2])));
      for (let j = 1; j < 14; j++) { const t = j / 15, p = c.getPoint(t), r = .3 * (1 - t) + .025; ek("Vantuz", 0xf4c8b0, new THREE.TorusGeometry(r * .36, r * .15, 8, 16).translate(p.x, p.y, p.z + r)); }
    }
    ek("Sifon", 0xe07a5a, konik([[.5, .35, .5, .25], [1.25, .15, .75, .14]]));
    return bitir();
  },
  arke(mat) {
    const { ek, bitir } = kur(mat), yarim = (a: number, b: number, c: number) => new THREE.SphereGeometry(1, 64, 40, Math.PI, Math.PI).scale(a, b, c);
    ek("S-tabaka (dış protein kılıf)", 0x8a7a3a, yarim(2.5, 1.45, 1.1));
    for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2; ek("S-tabaka (dış protein kılıf)", 0xb8a450, new THREE.CylinderGeometry(.1, .1, .14, 6).rotateZ(Math.atan2(Math.sin(a) * 2.5, Math.cos(a) * 1.45) - Math.PI / 2).translate(Math.cos(a) * 2.5, Math.sin(a) * 1.45, 0)); }
    ek("Hücre zarı (eter bağlı lipit)", 0xd8663a, yarim(2.28, 1.24, .95)); ek("Sitoplazma", 0xf6e0b8, yarim(2.18, 1.14, .85), .45);
    ek("Nükleoid (DNA)", 0x6a48b0, boru(Array.from({ length: 90 }, (_, i) => V(Math.sin(i * .71) * .8 + Math.sin(i * .23) * .25, Math.cos(i * 1.13) * .5, -.3 + Math.sin(i * .47) * .2)), .04));
    for (let i = 0; i < 60; i++) { const a = i * 2.4, u = Math.sqrt((i + .5) / 60); ek("Ribozom (70S)", 0x3f8f8a, kure(V(Math.cos(a) * u * 1.95, Math.sin(a) * u * .95, -.1 - (i % 4) * .08), .065)); }
    for (const [x, y] of [[1.4, .35], [-1.5, -.3]]) ek("Plazmit", 0xe0a826, new THREE.TorusGeometry(.24, .035, 8, 36).translate(x, y, 0));
    for (let f = -2; f <= 2; f++) ek("Arkellum (arke kamçısı)", 0x5a8a4a, boru(Array.from({ length: 30 }, (_, i) => V(2.4 + i * .1, f * .25 + Math.sin(i * .6 + f) * .18 + f * i * .012, Math.cos(i * .6) * .15)), .045));
    return bitir();
  },
  allosaurus(mat) {
    const { ek, bitir } = kur(mat), d = 0x8a6a3a, dis = 0xf4f0d8;
    ek("Gövde ve kuyruk", d, konik([[4.6, .7, 0, .03], [3, .65, 0, .22], [1.4, .45, 0, .55], [0, .3, 0, .9], [-1.1, .55, 0, .72], [-1.8, 1.25, 0, .37], [-2.3, 1.75, 0, .32]]));
    ek("Baş", d, konik([[-2.15, 1.8, 0, .36], [-2.8, 1.95, 0, .42], [-3.5, 1.72, 0, .24], [-3.85, 1.62, 0, .1]]));
    ek("Alt çene", 0x75542e, konik([[-2.4, 1.52, 0, .2], [-3.1, 1.2, 0, .14], [-3.7, 1.18, 0, .05]]));
    for (let i = 0; i < 9; i++) for (const z of [-.14, .14]) { ek("Diş", dis, new THREE.ConeGeometry(.04, .18, 8).rotateX(Math.PI).translate(-2.8 - i * .11, 1.57 - i * .004, z)); ek("Diş", dis, new THREE.ConeGeometry(.03, .12, 8).translate(-2.8 - i * .1, 1.35 - i * .018, z)); }
    for (let i = 0; i < 12; i++) ek("Sırt deseni", 0x4a3018, kure(V(3 - i * .38, .88 + Math.sin(i / 11 * Math.PI) * .32, 0), .12, 1.2, .5, 2));
    for (const s of [-1, 1]) {
      goz(ek, -2.75, 2.12, s * .36, .11); ek("Göz üstü ibiği", 0xb5603a, konik([[-2.5, 2.25, s * .25, .05], [-2.8, 2.48, s * .27, .09], [-3.1, 2.2, s * .22, .03]]));
      const z = s * .55;
      uzuv(ek, "Arka bacak", d, [[.15, .15, z, .52], [-.4, -.8, z * 1.3, .3], [.3, -1.55, z * 1.3, .16], [0, -2.25, z * 1.3, .12]]);
      for (const t of [-.3, 0, .3]) { uzuv(ek, "Arka bacak", d, [[0, -2.25, z * 1.3, .11], [-.55, -2.38, z * 1.3 + t, .07]]); uzuv(ek, "Pençe", 0x201810, [[-.55, -2.38, z * 1.3 + t, .06], [-.82, -2.5, z * 1.3 + t * 1.15, .005]]); }
      uzuv(ek, "Ön kol", d, [[-1.15, .3, z, .2], [-1.25, -.3, z * 1.25, .12], [-1.75, -.45, z * 1.2, .08]]);
      for (const t of [-.12, .02, .16]) uzuv(ek, "Pençe", 0x201810, [[-1.75, -.45 + t * .4, z * 1.2 + t, .055], [-2.05, -.6 + t, z * 1.2 + t, .005]]);
    }
    return bitir();
  },
  arkeopteriks(mat) {
    const { ek, bitir } = kur(mat), d = 0x4a3a30;
    ek("Gövde", d, konik([[1, -.05, 0, .12], [.3, 0, 0, .55], [-.6, .25, 0, .45], [-1.1, .85, 0, .2], [-1.5, 1.2, 0, .2]]));
    ek("Baş", d, konik([[-1.35, 1.2, 0, .2], [-1.75, 1.32, 0, .24], [-2.35, 1.15, 0, .05]]));
    ek("Kemikli uzun kuyruk", d, konik([[.9, -.05, 0, .14], [2.2, -.1, 0, .08], [3.6, .05, 0, .02]]));
    for (let i = 0; i < 13; i++) for (const s of [-1, 1]) tuy(ek, "Kuyruk tüyleri", i % 2 ? 0x2a4a5a : 0x1c2c38, 1.2 + i * .19, -.08, s * .05, s * .42, .8);
    for (let i = 0; i < 6; i++) ek("Dişler", 0xf4f0d8, new THREE.ConeGeometry(.025, .09, 6).rotateX(Math.PI).translate(-1.95 - i * .07, 1.12, .07));
    for (const s of [-1, 1]) {
      goz(ek, -1.7, 1.42, s * .21, .09);
      const z = s * .45;
      uzuv(ek, "Kanat (ön üye)", d, [[-.55, .45, z, .16], [-.2, 1.15, z * 1.4, .1], [-.9, 1.85, z * 1.7, .07]]);
      for (let i = 0; i < 15; i++) { const t = i / 14, x = t < .5 ? -.55 + t * .7 : -.2 - (t - .5) * 1.4, y = t < .5 ? .45 + t * 1.4 : 1.15 + (t - .5) * 1.4; tuy(ek, "Uçuş tüyleri", i % 2 ? 0x2a4a5a : 0x1c2c38, x, y, z * (1 + t * .7) - s * .02 * (i % 2), -.5 + t * 1.5, 1.2 + Math.sin(t * 2.5) * .7); }
      for (const t of [-.18, 0, .18]) uzuv(ek, "Kanat pençesi", 0xd8c8a0, [[-.9, 1.85, z * 1.7, .045], [-1.25, 1.95 + t, z * 1.7, .005]]);
      uzuv(ek, "Arka bacak", d, [[.25, -.25, z * .7, .24], [-.15, -.8, z * .9, .11], [.15, -1.35, z * .9, .055], [0, -1.75, z * .9, .05]]);
      for (const [x, t] of [[-.4, -.18], [-.45, 0], [-.4, .18], [.25, 0]]) uzuv(ek, "Arka bacak", 0xc89a50, [[0, -1.75, z * .9, .045], [x, -1.86, z * .9 + t, .008]]);
    }
    return bitir();
  },
  mamut(mat) {
    const { ek, bitir } = kur(mat), d = 0x6a4028, kil = (x: number, y: number, z: number, b: number) => ek("Uzun kıl örtüsü", 0x8a5a38, konik([[x, y, z, .04], [x + .06, y - b * .5, z * 1.08, .025], [x + .04, y - b, z * 1.06, .003]]));
    const govde: N[] = [[2, .2, 0, .5], [1.1, .45, 0, 1.15], [0, .75, 0, 1.3], [-1, 1.25, 0, 1.25], [-1.7, 1.1, 0, .8]];
    ek("Gövde", d, konik(govde)); ek("Gövde", d, kure(V(2, .2), .5)); ek("Gövde", d, kure(V(-1.7, 1.1), .8));
    ek("Baş", d, yumru(V(-2.25, 1.35), .8, 1.05, .72, .02)); ek("Hortum", 0x5a3622, konik([[-2.75, 1.1, 0, .42], [-3.35, .1, 0, .25], [-3.35, -1.1, 0, .17], [-3.7, -1.75, 0, .11], [-4.05, -1.55, 0, .08]]));
    for (const s of [-1, 1]) {
      goz(ek, -2.75, 1.45, s * .6, .09, 0x8a5a20); ek("Küçük kulak", 0x5a3622, yumru(V(-1.75, 1.35, s * .82), .32, .52, .1, .03));
      ek("Kıvrık savunma dişi", 0xf0e6c8, konik([[-2.7, .65, s * .42, .17], [-3.3, -.65, s * .75, .15], [-4.35, -.75, s * .95, .11], [-4.75, .25, s * .6, .06], [-4.35, .9, s * .25, .008]]));
      for (const x of [-1.15, 1.35]) { uzuv(ek, "Bacak", d, [[x, .2, s * .7, .52], [x + (x > 0 ? .18 : -.05), -.9, s * .75, .34], [x, -2.1, s * .75, .31]]); for (let t = -1; t <= 1; t++) ek("Tırnak", 0xd8c8a0, kure(V(x - .26, -2.27, s * .75 + t * .18), .09)); }
    }
    const c = new THREE.CatmullRomCurve3(govde.map((p) => V(p[0], p[1], p[2])));
    for (let i = 0; i < 520; i++) { const t = (i % 40) / 39, p = c.getPoint(t), k = t * 4, j = Math.min(Math.floor(k), 3), r = govde[j][3] + (govde[j + 1][3] - govde[j][3]) * (k - j), a = i * 2.4; kil(p.x + Math.sin(i) * .08, p.y + Math.sin(a) * r * .98, Math.cos(a) * r * .98, .25 + (Math.sin(a) < 0 ? .45 : .08)); }
    ek("Kuyruk", d, konik([[2.25, .35, 0, .16], [2.8, -.25, 0, .09], [2.85, -.8, 0, .02]]));
    return bitir();
  },
  smilodon(mat) {
    const { ek, bitir } = kur(mat), d = 0xc08a48, acik = 0xe8cc98;
    ek("Gövde", d, konik([[1.9, .35, 0, .3], [1.2, .35, 0, .68], [.1, .25, 0, .65], [-.9, .6, 0, .85], [-1.65, 1, 0, .48], [-2.1, 1.3, 0, .42]])); ek("Gövde", d, kure(V(1.9, .35), .3));
    ek("Karın altı", acik, yumru(V(.1, -.1), 1.2, .32, .45, .02)); ek("Kısa kuyruk", d, konik([[2, .45, 0, .17], [2.45, .45, 0, .11], [2.7, .25, 0, .05]]));
    ek("Baş", d, yumru(V(-2.45, 1.45), .58, .55, .5, .015)); ek("Burun ve ağız", acik, konik([[-2.65, 1.33, 0, .36], [-3.15, 1.3, 0, .24]])); ek("Burun ve ağız", 0x3a2018, kure(V(-3.35, 1.4), .11, .8, .8, 1.3));
    ek("Alt çene", acik, konik([[-2.4, 1, 0, .24], [-2.85, .72, 0, .15], [-3.15, .72, 0, .08]]));
    for (let i = 0; i < 70; i++) { const x = -.8 + (i * .73) % 2.5, a = (i * 1.9) % 2.6 - 1; for (const s of [-1, 1]) ek("Benekler", 0x7a4a20, kure(V(x, .3 + Math.sin(a) * .64, s * Math.cos(a) * .64), .055)); }
    for (const s of [-1, 1]) {
      goz(ek, -2.85, 1.65, s * .33, .095); ek("Kulak", d, new THREE.ConeGeometry(.18, .38, 20).rotateZ(-.25).translate(-2.15, 2, s * .32));
      ek("Kılıç biçimli köpek dişi", 0xf8f2dc, konik([[-3.05, 1.17, s * .16, .085], [-3.15, .7, s * .18, .06], [-3, .15, s * .17, .004]]));
      for (const [x, y] of [[-1.05, .35], [1.35, .2]]) {
        const z = s * .5, on = x < 0;
        uzuv(ek, on ? "Güçlü ön bacak" : "Arka bacak", d, [[x, y, z, on ? .42 : .46], [x + (on ? .15 : -.35), -.75, z * 1.2, .22], [x + (on ? -.1 : .25), -1.35, z * 1.2, .14], [x - .1, -1.85, z * 1.2, .14]]);
        ek("Pati", acik, yumru(V(x - .25, -1.93, z * 1.2), .3, .15, .22, .02));
        for (const t of [-.12, 0, .12]) uzuv(ek, "Pati", 0x3a2a18, [[x - .5, -1.95, z * 1.2 + t, .035], [x - .65, -2.05, z * 1.2 + t, .004]]);
      }
    }
    return bitir();
  },
} satisfies Record<string, (mat: Parameters<typeof kur>[0]) => THREE.Group>);

Object.assign(bilgiler, {
  "Timpan (kulak zarı)": "Ses titreşimlerini iç kulağa iletir.", "Kloak": "Sindirim, boşaltım ve üreme kanallarının ortak açıklığıdır.", "Hortum (proboscis)": "Nektar emmeye yarar, dinlenirken kıvrılır.", "Bileşik göz": "Çok sayıda ommatidyumdan oluşur.",
  "Keliser": "Avı tutan ağız parçasıdır.", "Pedipalp": "Duyu ve besin tutmada görevlidir.", "Ağ memesi": "İpek salgılar.", "Sifon": "Suyu püskürterek tepkili hareket sağlar.", "Vantuz": "Tutunur, dokunma ve tat alır.",
  "Kemikli uzun kuyruk": "Günümüz kuşlarından farklı, sürüngen benzeri bir özelliktir.", "Kanat pençesi": "Sürüngen atalardan kalan bir özelliktir.", "Kılıç biçimli köpek dişi": "Uzun ve yassı üst köpek dişidir.",
});
