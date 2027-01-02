// Hayvan anatomisi modelleri (temsilî, ölçekli değil). Baş solda. Mesh adı = seçilebilir parça.
import * as THREE from "three";
import { arac, organel3b } from "./organel-3b";
import { bilgiler } from "./gercek";
const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
const top = new THREE.SphereGeometry(1, 28, 18);
type N = [number, number, number, number?, number?]; // x, y, dikey yarıçap, yanal yarıçap, z
// değişen kalınlıkta pürüzsüz gövde
export function govde(n: N[]) {
  const c = new THREE.CatmullRomCurve3(n.map(([x, y, , , z]) => V(x, y, z ?? 0))), r = new THREE.CatmullRomCurve3(n.map(([, , a, b], i) => V(i, a, b ?? a)));
  const S = 90, K = 36, geo = new THREE.TubeGeometry(c, S, 1, K), p = geo.attributes.position;
  for (let i = 0; i <= S; i++) {
    const t = i / S, o = c.getPointAt(t), u = r.getPoint(c.getUtoTmapping(t, 0));
    for (let j = 0; j <= K; j++) { const k = i * (K + 1) + j; p.setXYZ(k, o.x + (p.getX(k) - o.x) * u.y, o.y + (p.getY(k) - o.y) * u.y, o.z + (p.getZ(k) - o.z) * u.z); }
  }
  geo.computeVertexNormals(); return geo;
}
type Mat = Parameters<(typeof organel3b)[string]>[0];
export function hayvan(mat: Mat) {
  const a = arac(mat);
  const kabuk = (ad: string, n: N[], renk: number, o = .26) => { const m = a.ek(ad, govde(n), renk, V(0, 0), 1, o); (m.material as THREE.Material).depthWrite = false; m.raycast = () => {}; return m; };
  const organ = (ad: string, renk: number, x: number, y: number, sx: number, sy: number, sz = sy, z = 0) => a.ek(ad, top, renk, V(x, y, z), V(sx, sy, sz));
  const uzuv = (ad: string, n: N[], renk: number) => a.ek(ad, govde(n), renk);
  const goz = (x: number, y: number, z: number, s: number) => { for (const y2 of [z, -z]) { organ("Göz", 0xd9a030, x, y, s, s, s, y2); organ("Göz", 0x14100c, x - s * .25, y, s * .55, s * .55, s * .4, y2 + Math.sign(y2) * s * .75); } };
  const bagirsak = (x0: number, x1: number, y: number, g: number, k: number) => a.tup("Bağırsak", Array.from({ length: 17 }, (_, i) => V(x0 + (x1 - x0) * i / 16 + Math.sin(i * 1.9) * g * .5, y + Math.sin(i * 2.5) * g, Math.cos(i * 2.1) * g)), k, 0xd9a06a);
  return { ...a, kabuk, organ, uzuv, goz, bagirsak };
}

Object.assign(organel3b, {
  balik(mat) {
    const { g, ek, tup, kabuk, organ, goz, bagirsak } = hayvan(mat);
    kabuk("Gövde", [[-3, 0, .06], [-2.4, .02, .55, .35], [-1.2, .05, 1.05, .55], [.4, .05, .85, .45], [1.8, .05, .35, .18], [2.5, .05, .22, .09]], 0x6aa6bc);
    const yuzgec = (ad: string, n: [number, number][], z = 0) => { const s = new THREE.Shape(n.map(([x, y]) => new THREE.Vector2(x, y))); ek(ad, new THREE.ShapeGeometry(s), 0x4f8aa6, V(0, 0, z), 1, .85); for (const [x, y] of n.slice(1, -1)) tup(ad, [V(n[0][0], n[0][1], z), V(x, y, z)], .012, 0x2f5f78); };
    yuzgec("Kuyruk yüzgeci", [[2.4, .05], [3.4, 1], [3.15, .45], [3, .05], [3.15, -.35], [3.4, -.9], [2.4, .05]]);
    yuzgec("Sırt yüzgeci", [[-1, 1], [-.5, 1.75], [0, 1.6], [.6, 1.25], [1.1, .6]]);
    yuzgec("Anüs yüzgeci", [[.7, -.65], [1.1, -1.25], [1.5, -.95], [1.8, -.3]]);
    for (const z of [.58, -.58]) yuzgec("Göğüs yüzgeci", [[-1.5, -.35], [-.7, -.4], [-.65, -.75], [-1, -.9]], z);
    goz(-2.35, .2, .32, .13);
    for (let i = 0; i < 4; i++) { const x = -1.95 + i * .17; tup("Solungaç", [V(x, .45, .2), V(x + .2, 0, .34), V(x, -.48, .2)], .045, 0xc4303a); for (let k = 0; k < 9; k++) tup("Solungaç", [V(x + .17 - Math.abs(k - 4) * .03, .36 - k * .09, .3), V(x + .32 - Math.abs(k - 4) * .03, .34 - k * .09, .3)], .013, 0xe0606a); }
    organ("Beyin", 0xe8b8c0, -2.2, .42, .24, .11);
    organ("Kalp: kulakçık", 0x9a2a3a, -1.42, -.55, .15, .14); organ("Kalp: karıncık", 0xc83a3a, -1.65, -.62, .17, .15);
    organ("Karaciğer", 0x8a3a2a, -.95, -.38, .42, .24); organ("Mide", 0xd88a5a, -.35, -.3, .38, .18);
    organ("Yüzme kesesi", 0xe8e4c8, -.15, .3, .85, .22); bagirsak(0, 1.35, -.35, .13, .065);
    tup("Böbrek", [V(-1.4, .62), V(-.2, .68), V(1.1, .38)], .07, 0x6a2a3a);
    organ("Eşey bezi", 0xe8a84a, .55, -.12, .5, .16);
    tup("Omurga", [V(-2, .55), V(-.5, .82), V(1, .45), V(2.4, .08)], .045, 0xe9dfc4);
    for (let i = 0; i < 18; i++) { const x = -1.6 + i * .23, y = x < -.5 ? .65 + (x + 1.6) * .16 : .82 - (x + .5) * .25; tup("Omurga", [V(x, y + .18), V(x, y), V(x + .12, y - .2)], .016, 0xe9dfc4); }
    return g;
  },
  surungen(mat) {
    const { g, tup, kabuk, organ, uzuv, goz, bagirsak } = hayvan(mat);
    kabuk("Gövde", [[-3.1, .35, .08], [-2.6, .4, .32, .35], [-2, .3, .24], [-1, .15, .62, .65], [.4, .1, .58, .6], [1.3, .05, .3], [2.6, -.15, .15], [3.8, -.05, .03]], 0x7a8a3a, .34);
    for (const [x, s] of [[-1.35, -1], [.85, 1]]) for (const z of [1, -1]) {
      uzuv("Bacak", [[x, -.1, .22, .22, .4 * z], [x - .35 * s, -.55, .15, .15, .95 * z], [x - .15, -1.15, .09, .09, 1.05 * z]], 0x8a9a44);
      for (let k = -2; k <= 2; k++) tup("Parmaklar", [V(x - .15, -1.15, 1.05 * z), V(x - .5, -1.25, (1.05 + k * .13) * z)], .028, 0x5f6a28);
    }
    goz(-2.65, .52, .3, .085); organ("Beyin", 0xe8b8c0, -2.4, .5, .2, .11);
    tup("Soluk borusu", [V(-2.7, .25), V(-2, .22), V(-1.2, .3)], .045, 0xd8d0c0);
    for (const z of [.25, -.25]) organ("Akciğer", 0xe89a9a, -.7, .36, .58, .2, .18, z);
    organ("Kalp: kulakçık", 0x9a2a3a, -1.32, .08, .15, .13); organ("Kalp: karıncık", 0xc83a3a, -1.18, -.1, .17, .15);
    organ("Karaciğer", 0x8a3a2a, -.6, -.17, .45, .19); organ("Mide", 0xd88a5a, .05, .05, .42, .2);
    bagirsak(.3, 1.15, -.1, .17, .07); organ("Böbrek", 0x6a2a3a, .95, .22, .3, .09); organ("Kloaka", 0xb89070, 1.5, -.15, .13, .11);
    tup("Omurga", [V(-2.3, .52), V(-1, .62), V(.5, .55), V(1.7, .18), V(3.4, -.03)], .045, 0xe9dfc4);
    return g;
  },
  kus(mat) {
    const { g, tup, kabuk, organ, uzuv, goz, bagirsak } = hayvan(mat);
    kabuk("Gövde", [[-2.25, 1.55, .1], [-1.85, 1.6, .4], [-1.35, 1.2, .25], [-.9, .45, .6], [.1, 0, .95, .7], [1.2, .05, .55, .45], [1.9, .25, .15]], 0x8aa0c0);
    uzuv("Gaga", [[-2.15, 1.58, .16], [-2.55, 1.5, .07], [-2.95, 1.4, .01]], 0xe0a030);
    for (let i = 0; i < 9; i++) { const y = .65 - i * .03; uzuv("Kanat tüyleri", [[-.5 + i * .16, y, .05, .03, -.72], [.3 + i * .25, y + .6 - i * .07, .13, .02, -.8], [.9 + i * .3, y + 1.1 - i * .15, .01, .01, -.85]], i % 2 ? 0x5a6a9a : 0x7486b4); }
    for (let i = 0; i < 6; i++) uzuv("Kuyruk tüyleri", [[1.65, .22, .05], [2.4, .35 - i * .09, .11, .02, (i - 2.5) * .07], [3.1, .4 - i * .15, .01, .01, (i - 2.5) * .14]], 0x5a6a9a);
    for (const z of [.3, -.3]) {
      uzuv("Bacak", [[.35, -.65, .2, .2, z], [.1, -1.25, .08, .08, z], [.35, -1.95, .055, .055, z]], 0xd8953a);
      for (const [dx, dz] of [[-.55, .2], [-.6, 0], [-.55, -.2], [.3, 0]]) tup("Parmaklar", [V(.35, -1.95, z), V(.35 + dx, -2.07, z + dz)], .035, 0xc07a28);
    }
    goz(-1.95, 1.72, .36, .1); organ("Beyin", 0xe8b8c0, -1.65, 1.78, .2, .15);
    tup("Sirinks (ses organı)", [V(-2.1, 1.45), V(-1.4, 1.1), V(-.75, .38)], .045, 0xd8d0c0);
    organ("Kursak", 0xd8a070, -.95, .3, .27, .23, .25, .2); organ("Kalp (4 odacıklı)", 0xb8342f, -.55, -.25, .2, .25);
    for (const z of [.25, -.25]) { organ("Akciğer", 0xe89a9a, -.1, .45, .35, .17, .15, z); organ("Ön hava keseleri", 0xbfe0f0, -.65, .22, .25, .2, .18, z * 1.6); organ("Arka hava keseleri", 0x9ac8e8, .85, .3, .45, .28, .2, z * 1.4); }
    organ("Karaciğer", 0x8a3a2a, -.15, -.45, .38, .24); organ("Taşlık", 0xa8604a, .45, -.35, .32, .28);
    bagirsak(.7, 1.35, -.2, .18, .065); organ("Böbrek", 0x6a2a3a, .8, .02, .35, .09);
    return g;
  },
  memeli(mat) {
    const { g, ek, tup, kabuk, organ, uzuv, goz, bagirsak } = hayvan(mat);
    kabuk("Gövde", [[-3.25, .75, .08], [-2.6, 1, .45, .4], [-2.05, .75, .3], [-1.4, .25, .72, .55], [.1, .15, .75, .6], [1.25, .2, .62, .5], [1.75, .25, .15]], 0xb8906a);
    uzuv("Kuyruk", [[1.65, .35, .12], [2.4, .6, .09], [2.9, 1.2, .03]], 0xa87c58);
    for (const z of [.22, -.22]) uzuv("Kulak", [[-2.4, 1.35, .14, .06, z], [-2.3, 1.75, .11, .04, z * 1.4], [-2.2, 2.05, .01, .01, z * 1.6]], 0xc49a78);
    for (const z of [.36, -.36]) for (const [x, d] of [[-1.25, .12], [1.15, -.25]]) uzuv("Bacak", [[x, -.1, .27, .2, z], [x + d, -.85, .12, .11, z], [x - .02, -1.6, .08, .08, z], [x - .25, -1.72, .07, .1, z]], 0xb08864);
    goz(-2.75, 1.12, .33, .08); organ("Beyin", 0xe8b8c0, -2.4, 1.15, .26, .18);
    tup("Soluk borusu", [V(-3, .75), V(-2.1, .65), V(-1.3, .45)], .055, 0xd8d0c0);
    for (const z of [.25, -.25]) organ("Akciğer", 0xe89a9a, -1, .35, .45, .32, .2, z);
    organ("Kalp (4 odacıklı)", 0xb8342f, -1.1, -.12, .22, .25);
    const d = ek("Diyafram", new THREE.SphereGeometry(.65, 32, 16, 0, Math.PI * 2, 0, .9), 0xc86a6a, V(-.08, .15), 1, .8); d.rotation.z = Math.PI / 2;
    organ("Karaciğer", 0x8a3a2a, -.25, -.08, .27, .42); organ("Mide", 0xd88a5a, .25, -.05, .32, .26);
    bagirsak(.35, 1.4, -.12, .27, .075); organ("Böbrek", 0x6a2a3a, .65, .52, .2, .11, .11, .2); organ("İdrar kesesi", 0xe8d070, 1.4, -.2, .16, .13);
    tup("Omurga", [V(-2.15, .95), V(-1.2, .82), V(.1, .75), V(1.3, .65), V(2.2, .55)], .055, 0xe9dfc4);
    return g;
  },
  bocek(mat) {
    const { g, ek, tup, kabuk, organ, uzuv, goz } = hayvan(mat);
    kabuk("Baş", [[-2.75, .1, .08], [-2.4, .2, .48, .45], [-1.9, .2, .15]], 0x8a9a30, .4);
    kabuk("Göğüs (toraks)", [[-1.85, .2, .15], [-1.2, .25, .6, .55], [-.35, .2, .2]], 0x7a8a28, .4);
    kabuk("Karın (abdomen)", [[-.35, .15, .2], [.05, .12, .5], [.4, .1, .4], [.5, .1, .54], [.95, .07, .43], [1.05, .06, .53], [1.55, 0, .38], [1.65, 0, .45], [2.5, -.1, .06]], 0xb89a30);
    goz(-2.42, .35, .38, .2);
    for (const z of [.2, -.2]) tup("Anten", [V(-2.55, .55, z), V(-3.1, 1.25, z * 2), V(-3.7, 1.4, z * 3.5)], .025, 0x3f4418);
    [[-1.65, -.9], [-1.15, .1], [-.65, 1.1]].forEach(([x, d]) => { for (const z of [1, -1]) { uzuv("Bacak", [[x, -.15, .11, .11, .3 * z], [x + d * .5, .05 - .45, .08, .08, .95 * z], [x + d, -1.35, .045, .045, 1.15 * z]], 0x5f6a20); tup("Ayak (tarsus)", [V(x + d, -1.35, 1.15 * z), V(x + d - .35, -1.45, 1.3 * z)], .03, 0x3f4418); } });
    const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.8, .75, 2.4, .65, 3, .15); s.bezierCurveTo(2.2, -.2, .8, -.15, 0, 0);
    for (const [x, z, o] of [[-1.35, -.35, .35], [-.95, -.55, .12]]) {
      ek("Kanat", new THREE.ShapeGeometry(s, 24), 0xd8e8f0, V(x, .75, z), 1, .5).rotation.z = o;
      for (const u of [.5, .25, 0]) tup("Kanat damarları", [V(x, .75, z), V(x + 1.4 * Math.cos(o) - u * Math.sin(o), .75 + 1.4 * Math.sin(o) + u * Math.cos(o), z), V(x + 2.8 * Math.cos(o), .75 + 2.8 * Math.sin(o), z)], .012, 0x6a7a88);
    }
    organ("Beyin", 0xe8b8c0, -2.3, .36, .17, .13);
    tup("Sinir kordonu", [V(-2.25, .2), V(-2.1, -.15), V(-1, -.2), V(.8, -.28), V(2, -.2)], .03, 0xf0e0a0);
    for (const x of [-1.4, -.9, 0, .7, 1.4]) organ("Sinir kordonu", 0xe8c860, x, -.24, .09, .06);
    tup("Kalp (sırt damarı)", [V(-2, .48), V(-1, .62), V(.5, .45), V(1.9, .18)], .055, 0xc83a3a);
    tup("Bağırsak", [V(-2.6, -.02), V(-1.7, .08), V(-.6, 0)], .07, 0xd9a06a); organ("Kursak", 0xd8a070, -.25, 0, .35, .22); organ("Mide", 0xd88a5a, .55, -.02, .45, .19);
    tup("Bağırsak", [V(.95, -.02), V(1.4, .1, .15), V(1.8, -.1), V(2.4, -.1)], .075, 0xd9a06a);
    for (let i = 0; i < 12; i++) { const a = i * 2.4; tup("Malpighi tüpleri", [V(1, 0), V(.8 + Math.sin(i) * .3, Math.sin(a) * .3, Math.cos(a) * .3), V(.35 + (i % 4) * .15, Math.sin(a + 1) * .33, Math.cos(a + 1) * .33)], .016, 0xe0d040); }
    for (const z of [.3, -.3]) { tup("Trake", [V(-2, .25, z), V(-.5, .15, z), V(2, -.05, z * .6)], .025, 0x8ac8e0); for (const x of [-1.2, .1, .65, 1.2, 1.7]) { tup("Trake", [V(x, .12, z), V(x + .15, -.2, z * .4)], .015, 0x8ac8e0); tup("Trake", [V(x, .12, z), V(x, 0, z * 1.4)], .015, 0x8ac8e0); organ("Stigma (solunum deliği)", 0x2f3410, x, 0, .055, .055, .03, z * 1.45); } }
    return g;
  },
} as typeof organel3b);
Object.assign(bilgiler, {
  "Beyin": "Duyu bilgisini işler ve davranışı yönetir.", "Bağırsak": "Besinlerin sindirimi ve emilimi sürer.", "Omurga": "Gövdeyi destekler ve omuriliği korur.", "Eşey bezi": "Üreme hücrelerini üretir.", "İdrar kesesi": "İdrarı depolar.", "Sinir kordonu": "Böceklerde karın tarafında uzanan ana sinir yoludur.", "Anten": "Koku ve dokunma algılar.",
});
