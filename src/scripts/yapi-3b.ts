// Ribozom, hücre zarı, hücre duvarı, koful, peroksizom, tRNA, DNA (temsilî, ölçekli değil)
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { organel3b, arac } from "./organel-3b";
import { bilgiler } from "./gercek";
type Mat = Parameters<typeof arac>[0];
type G = THREE.BufferGeometry;
export const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z), Y = V(0, 1);
export const kure = (p: THREE.Vector3, r: number, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 14, 10).scale(sx, sy, sz).translate(p.x, p.y, p.z);
export const boru = (n: THREE.Vector3[], r: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n), Math.max(8, n.length * 8), r, 8);
export const sil = (a: THREE.Vector3, b: THREE.Vector3, r: number, k = 10) => {
  const d = b.clone().sub(a), o = a.clone().add(b).multiplyScalar(.5);
  return new THREE.CylinderGeometry(r, r, d.length(), k).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, d.normalize())).translate(o.x, o.y, o.z);
};
// pürüzlü protein yüzeyi
export const yumru = (p: THREE.Vector3, a: number, b: number, c: number, puruz = .09) => {
  const g = new THREE.SphereGeometry(1, 72, 48), n = g.attributes.position, v = V(0, 0);
  for (let i = 0; i < n.count; i++) {
    v.fromBufferAttribute(n, i);
    const k = 1 + puruz * (Math.sin(v.x * 7 + v.y * 3) * Math.sin(v.y * 8 + v.z * 4) * Math.sin(v.z * 7 + v.x * 5) * 2 + Math.sin(v.x * 15) * Math.sin(v.y * 14) * Math.sin(v.z * 16));
    n.setXYZ(i, v.x * a * k + p.x, v.y * b * k + p.y, v.z * c * k + p.z);
  }
  g.computeVertexNormals(); return g;
};
// aynı adlı parçalar tek seçilebilir ağda birleşir
export function kur(mat: Mat) {
  const t = new Map<string, { renk: number; o: number; l: G[] }>();
  const ek = (ad: string, renk: number, geo: G, o = 1) => { const k = `${ad}|${renk}`; if (!t.has(k)) t.set(k, { renk, o, l: [] }); t.get(k)!.l.push(geo); };
  const bitir = () => {
    const g = new THREE.Group();
    for (const [k, v] of t) { const m = new THREE.Mesh(mergeGeometries(v.l), mat(v.renk, v.o)); m.name = k.split("|")[0]; if (v.o < 1) (m.material as THREE.Material).depthWrite = false; g.add(m); }
    return g;
  };
  return { ek, bitir };
}
// çift sarmal RNA kolu
function kol(ek: ReturnType<typeof kur>["ek"], ad: string, renk: number, a: THREE.Vector3, b: THREE.Vector3, n: number) {
  const d = b.clone().sub(a).normalize(), u = d.clone().cross(Math.abs(d.z) > .9 ? Y : V(0, 0, 1)).normalize(), w = d.clone().cross(u);
  const nokta = (s: number, f: number) => { const q = s * n / 11 * Math.PI * 2 + f; return a.clone().lerp(b, s).addScaledVector(u, Math.cos(q) * .3).addScaledVector(w, Math.sin(q) * .3); };
  for (const f of [0, 2.4]) ek(ad, renk, boru(Array.from({ length: n * 2 }, (_, i) => nokta(i / (n * 2 - 1), f)), .075));
  for (let i = 0; i < n; i++) { const s = (i + .5) / n; ek(ad, renk, sil(nokta(s, 0), nokta(s, 2.4), .04, 6)); for (const f of [0, 2.4]) ek(ad, renk, kure(nokta(s, f), .11)); }
}
const yarim = (a: number, b: number, c: number) => new THREE.SphereGeometry(1, 64, 40, Math.PI, Math.PI).scale(a, b, c);
const halkaYuz = (a: number, b: number, t: number) => { const s = new THREE.Shape().absellipse(0, 0, a, b, 0, Math.PI * 2, false, 0); s.holes.push(new THREE.Path().absellipse(0, 0, a - t, b - t, 0, Math.PI * 2, true, 0)); return new THREE.ShapeGeometry(s, 64); };
const kese = (ek: ReturnType<typeof kur>["ek"], ad: string, renk: number, a: number, b: number, c: number, t: number) => { ek(ad, renk, yarim(a, b, c)); ek(ad, renk, yarim(a - t, b - t, c - t)); ek(ad, renk, halkaYuz(a, b, t)); };

Object.assign(organel3b, {
  ribozom(mat) {
    const { ek, bitir } = kur(mat);
    ek("Büyük alt birim (60S)", 0x8a7bd0, yumru(V(0, .75), 2, 1.35, 1.25), .38);
    ek("Küçük alt birim (40S)", 0xe0a85a, yumru(V(0, -1), 1.85, .62, 1), .55);
    ek("mRNA", 0xd04a6a, boru(Array.from({ length: 17 }, (_, i) => V(-3.4 + i * .425, -.45 + (Math.abs(i - 8) > 4 ? Math.sin(i) * .18 : 0), .15)), .07));
    for (let i = 0; i < 39; i++) ek("mRNA kodonları", [0xf2c14e, 0x6fb3e0, 0x9bd17a][Math.floor(i / 3) % 3], sil(V(-2.9 + i * .15, -.43, .15), V(-2.9 + i * .15, -.17, .15), .035, 6));
    ([["E", -.85, 0x8fa3ad], ["P", 0, 0x4fc3a1], ["A", .85, 0x3f9fd0]] as const).forEach(([y, x, renk]) => {
      const ad = `tRNA (${y} bölgesi)`;
      ek(ad, renk, boru([V(x, -.15, .15), V(x + .05, .3, .2), V(x + .02, .75, .15), V(x - .3, .95, .1), V(x * .35, 1.15, .1)], .13));
      for (let k = -1; k < 2; k++) ek(ad, renk, sil(V(x + k * .15, -.17, .15), V(x + k * .1, .02, .17), .04, 6));
    });
    for (let i = 0; i < 16; i++) ek("Polipeptit zinciri", i % 3 ? 0x5ac09a : 0xb6e3a1, kure(V(Math.sin(i * .9) * .25 - (i > 8 ? (i - 8) * .18 : 0), 1.25 + i * .14, .1 + Math.cos(i * .9) * .2), .13));
    return bitir();
  },
  zar(mat) {
    const { ek, bitir } = kur(mat), proteinler = [[-2, 0], [.1, .1], [2.1, -.1]];
    for (let i = 0; i < 27; i++) for (let j = 0; j < 9; j++) {
      const x = -3.4 + i * .26 + (j % 2) * .13, z = -1.04 + j * .26;
      if (proteinler.some(([px, pz]) => Math.hypot(x - px, z - pz) < .56)) continue;
      for (const s of [1, -1]) {
        ek("Fosfolipit başı", 0xd8663a, kure(V(x, s * .62, z), .125));
        for (const k of [-.05, .05]) ek("Yağ asidi kuyrukları", 0xf0c46a, boru([V(x + k, s * .52, z), V(x + k * 1.9, s * .3, z + k), V(x + k, s * .06, z)], .028));
      }
      if ((i * 7 + j * 3) % 13 === 0) ek("Kolesterol", 0xf3ead0, sil(V(x + .13, .15, z), V(x + .13, .48, z), .06));
    }
    for (let k = 0; k < 6; k++) { const a = k * 1.047; ek("Kanal proteini", 0x6a58c0, yumru(V(-2 + Math.cos(a) * .3, 0, Math.sin(a) * .3), .19, .85, .19, .07)); }
    for (const s of [-.23, .23]) ek("Taşıyıcı protein", 0x4a86c8, yumru(V(.1 + s, 0, .1), .3, .82, .4));
    ek("Reseptör glikoprotein", 0x9a5ab8, yumru(V(2.1, .05, -.1), .42, .78, .42)); ek("Reseptör glikoprotein", 0x9a5ab8, yumru(V(2.1, .95, -.1), .35, .3, .35));
    const seker = (x: number, y: number, z: number) => { for (let i = 0; i < 6; i++) ek("Karbonhidrat zinciri", 0x7ccf6a, kure(V(x + Math.sin(i * 1.7) * .1 + (i > 3 ? (i - 3) * .15 : 0), y + Math.min(i, 3) * .17, z), .09)); };
    seker(2.1, 1.28, -.1); seker(-1, .82, .78); seker(1.15, .82, -.5);
    ek("Periferik protein", 0x3fa08a, yumru(V(-1, -.92, .7), .38, .24, .32));
    for (const z of [.6, -.4]) ek("Hücre iskeleti lifi", 0xc9756a, boru(Array.from({ length: 12 }, (_, i) => V(-3.4 + i * .62, -1.28 + Math.sin(i * 1.3) * .12, z)), .06));
    return bitir();
  },
  duvar(mat) {
    const { ek, bitir } = kur(mat), kutu = (w: number, h: number, x: number, y: number) => new THREE.BoxGeometry(w, h, 2.2).translate(x, y, 0);
    ek("Orta lamel", 0xd9a85a, kutu(3.6, .3, -1.2, 1.3));
    ek("Duvar matriksi (pektin)", 0x9fbf5f, kutu(4.8, 1.3, -.6, .48), .28);
    for (let k = 0; k < 4; k++) {
      const y = .98 - k * .33, a = [0, .7, -.7, 1.57][k];
      for (let i = -9; i <= 9; i++) {
        const d = i * .34, c = Math.cos(a), s = Math.sin(a), uc = [-4, 4].map((t) => V(t * c - d * s, y, t * s + d * c));
        // lifleri blok sınırında kırp
        let t0 = 0, t1 = 1; const p = uc[0], r = uc[1].clone().sub(p);
        for (const [q, w] of [[-r.x, p.x + 3], [r.x, 1.8 - p.x], [-r.z, p.z + 1.1], [r.z, 1.1 - p.z]]) { if (Math.abs(q) < 1e-6) { if (w < 0) t1 = -1; } else if (q < 0) t0 = Math.max(t0, w / q); else t1 = Math.min(t1, w / q); }
        if (t1 - t0 > .03) ek("Selüloz mikrofibrilleri", 0xe4f2b0, sil(p.clone().addScaledVector(r, t0), p.clone().addScaledVector(r, t1), .055, 8));
      }
    }
    for (let i = 0; i < 40; i++) { const x = -2.9 + (i * 1.37) % 4.6, z = -1 + (i * .71) % 2, y = .98 - (i % 3) * .33; ek("Hemiselüloz bağları", 0xe09a50, boru([V(x, y, z), V(x + .12, y - .16, z + .08), V(x + .04, y - .33, z)], .022)); }
    for (let i = 0; i < 32; i++) for (let j = 0; j < 11; j++) for (const y of [-.28, -.55]) ek("Hücre zarı", 0xd8663a, kure(V(-3 + i * .2, y, -1 + j * .2), .095));
    for (const x of [-1.6, .9]) for (let k = 0; k < 6; k++) ek("Selüloz sentaz (rozet)", 0x8a6ad0, yumru(V(x + Math.cos(k * 1.047) * .17, -.25, .6 + Math.sin(k * 1.047) * .17), .1, .2, .1));
    ek("Plazmodezma", 0x2f8f9a, new THREE.CylinderGeometry(.34, .34, 2.6, 32, 1, true).translate(2.2, .4, .4), .55);
    ek("Desmotübül (ER uzantısı)", 0x9a79c9, sil(V(2.2, -1.1, .4), V(2.2, 1.9, .4), .11));
    return bitir();
  },
  koful(mat) {
    const { ek, bitir } = kur(mat);
    kese(ek, "Tonoplast", 0x3f86b8, 2.8, 2, 1.4, .12);
    ek("Koful öz suyu", 0x8fd0ee, yarim(2.62, 1.82, 1.22), .35);
    for (let i = 0; i < 22; i++) ek("Rafit kristalleri", 0xf0f4ff, sil(V(-1.5 + i * .025, -.8 + i * .035, -.3), V(-.6 + i * .04, .05 + i * .025, -.25), .016, 5));
    for (let i = 0; i < 12; i++) ek("Druz kristali", 0xdfe8ff, new THREE.OctahedronGeometry(.28).scale(.5, 1.5, .5).rotateZ(i * .52).rotateX(i * .8).translate(1.25, -.6, -.35));
    for (let i = 0; i < 60; i++) { const a = i * 2.4, u = Math.sqrt((i + .5) / 60); ek(i % 3 ? "Çözünmüş iyon ve şekerler" : "Antosiyanin pigmenti", i % 3 ? 0xffd97a : 0xb0478f, kure(V(Math.cos(a) * u * 2.4, Math.sin(a) * u * 1.6, -.25 - (i % 4) * .1), i % 3 ? .055 : .12)); }
    for (let k = 0; k < 10; k++) {
      const a = k * .628 + .2, p = V(Math.cos(a) * 2.74, Math.sin(a) * 1.94, .04);
      if (k % 2) for (const s of [-.1, .1]) ek("Akuaporin", 0x5ac0a0, yumru(V(p.x + s, p.y, p.z), .11, .19, .15));
      else { ek("Proton pompası", 0xc86a9a, yumru(p, .18, .18, .18)); ek("Proton pompası", 0xc86a9a, kure(p.clone().multiplyScalar(1.11), .14)); }
    }
    return bitir();
  },
  peroksizom(mat) {
    const { ek, bitir } = kur(mat);
    kese(ek, "Peroksizom zarı (tek kat)", 0xb89a30, 2.2, 2.2, 1.5, .14);
    ek("Matriks", 0xf6e7a0, yarim(2.04, 2.04, 1.35), .25);
    for (let i = -2; i <= 2; i++) for (let j = -3; j <= 3; j++) { const x = i * .25 + (j % 2) * .125, y = j * .21; if (Math.hypot(x, y) < .75) ek("Kristal çekirdek (ürat oksidaz)", 0x8a6d1a, sil(V(x, y, -.7), V(x, y, -.05), .1, 6)); }
    for (let i = 0; i < 9; i++) { const a = i * .698, p = V(Math.cos(a) * 1.38, Math.sin(a) * 1.38, -.35); for (let k = 0; k < 4; k++) ek("Katalaz enzimi", 0xd8663a, yumru(V(p.x + (k % 2 - .5) * .22, p.y + (k > 1 ? .11 : -.11), p.z + (k === 1 || k === 2 ? .12 : -.12)), .15, .15, .15)); }
    for (let i = 0; i < 12; i++) { const a = i * .524 + .35, x = Math.cos(a) * 1.75, y = Math.sin(a) * 1.75; for (const s of [-.055, .055]) { ek("Hidrojen peroksit (H₂O₂)", 0xd83a3a, kure(V(x + s, y, -.1), .07)); ek("Hidrojen peroksit (H₂O₂)", 0xffffff, kure(V(x + s * 2.1, y + Math.sign(s) * .08, -.1), .042)); } }
    for (let i = 0; i < 8; i++) { const a = i * .785, x = Math.cos(a) * 2.13, y = Math.sin(a) * 2.13; ek("Zar taşıyıcısı (peroksin)", 0x4a86c8, yumru(V(x, y, .04), .17, .17, .2)); }
    return bitir();
  },
  rna(mat) {
    const { ek, bitir } = kur(mat), dirsek = V(-1.2, 1.2);
    kol(ek, "Akseptör kol", 0xb8441a, V(2.1, 1.2), V(.5, 1.2), 7);
    kol(ek, "TΨC kolu", 0x3f8f5a, V(.35, 1.2), V(-.75, 1.2), 5);
    kol(ek, "D kolu", 0x3f6fb0, V(-1.2, .75), V(-1.2, -.1), 4);
    kol(ek, "Antikodon kolu", 0x8a4fa8, V(-1.2, -.3), V(-1.2, -1.5), 5);
    ek("TΨC ilmeği", 0x6fbf8a, boru([V(-.75, 1.5), V(-1.3, 1.7), V(-1.8, 1.35), dirsek, V(-.75, .9)], .08));
    ek("D ilmeği", 0x7fa8e0, boru([V(-.9, -.1), V(-1.5, .2), V(-1.9, .8), V(-1.6, 1.4), dirsek, V(-1.5, .75)], .08));
    ek("Değişken ilmek", 0xe0a826, boru([V(-.9, -.3), V(-.45, .2), V(-.65, .75), V(-.75, .9)], .08));
    ek("Antikodon ilmeği", 0xc86a9a, boru([V(-.9, -1.5), V(-.7, -1.95), V(-1.2, -2.25), V(-1.7, -1.95), V(-1.5, -1.5)], .085));
    for (const x of [-1.45, -1.2, -.95]) ek("Antikodon (3 baz)", 0xf2c14e, sil(V(x, -2.2), V(x, -2.7), .09));
    ek("3′ CCA ucu", 0xe8862e, boru([V(2.1, 1.5), V(2.5, 1.55), V(2.95, 1.4)], .085));
    for (const x of [2.35, 2.65, 2.95]) ek("3′ CCA ucu", 0xe8862e, kure(V(x, 1.52 - (x > 2.8 ? .12 : 0)), .14));
    ek("5′ ucu (fosfat)", 0xd83a3a, kure(V(2.2, .9), .17));
    ek("Amino asit", 0x5ac09a, yumru(V(3.4, 1.4), .3, .3, .3, .05));
    return bitir();
  },
  dna(mat) {
    const { ek, bitir } = kur(mat), renk: Record<string, number> = { Adenin: 0xb8441a, Timin: 0xe0a826, Guanin: 0x3f6fb0, Sitozin: 0x8a4fa8 };
    const es: Record<string, string> = { Adenin: "Timin", Timin: "Adenin", Guanin: "Sitozin", Sitozin: "Guanin" };
    const dizi = "ATGCCGTAAGCTTACGGATCA", tam: Record<string, string> = { A: "Adenin", T: "Timin", G: "Guanin", C: "Sitozin" };
    const nokta = (i: number, f: number) => { const a = i * Math.PI * 2 / 10.5 + f; return V(Math.cos(a) * 1.15, (i - 10) * .3, -Math.sin(a) * 1.15); };
    ([["Şeker-fosfat omurgası (5′→3′)", 0, 0x2f8f6a], ["Karşı omurga (3′→5′)", 2.4, 0x2a5f8f]] as const).forEach(([ad, f, c]) => ek(ad, c, boru(Array.from({ length: 81 }, (_, i) => nokta(i / 4, f)), .1)));
    [...dizi].forEach((h, i) => {
      const a = nokta(i, 0), b = nokta(i, 2.4), d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(1, 0), d.clone().normalize());
      const baz = (ad: string, s0: number, s1: number) => { const p = a.clone().addScaledVector(d, (s0 + s1) / 2); ek(ad, renk[ad], new THREE.BoxGeometry(d.length() * (s1 - s0), .09, .26).applyQuaternion(q).translate(p.x, p.y, p.z)); };
      const ad = tam[h]; baz(ad, .14, .45); baz(es[ad], .55, .86);
      const n = h === "G" || h === "C" ? 3 : 2, yan = d.clone().cross(Y).normalize();
      for (let k = 0; k < n; k++) for (const s of [.47, .51]) ek("Hidrojen bağı", 0xffffff, kure(a.clone().addScaledVector(d, s).addScaledVector(yan, (k - (n - 1) / 2) * .08), .022));
      for (const [p, o] of [[a, b], [b, a]]) { ek("Fosfat grubu", 0xe8862e, kure(p, .17)); ek("Deoksiriboz şekeri", 0xd9d2b0, new THREE.CylinderGeometry(.14, .14, .09, 5).translate(...p.clone().lerp(o, .11).toArray())); }
    });
    return bitir();
  },
} satisfies Record<string, (mat: Mat) => THREE.Group>);

Object.assign(bilgiler, {
  "Büyük alt birim (60S)": "Peptit bağının kurulduğu alt birimdir; katalizi rRNA yapar.", "Küçük alt birim (40S)": "mRNA’yı bağlar ve kodonların okunmasını sağlar.",
  "mRNA kodonları": "Her üç nükleotit bir kodondur.", "tRNA (A bölgesi)": "Yeni amino asidi taşıyan tRNA buraya girer.", "tRNA (P bölgesi)": "Büyüyen polipeptidi taşıyan tRNA’nın yeridir.", "tRNA (E bölgesi)": "Yükü boşalan tRNA buradan ayrılır.",
  "Kolesterol": "Hayvan hücresi zarında akışkanlığı dengeler.", "Taşıyıcı protein": "Maddeyi bağlayıp biçim değiştirerek taşır.", "Reseptör glikoprotein": "Sinyal moleküllerini tanır.", "Karbonhidrat zinciri": "Hücrelerin tanınmasında görevlidir; zarın dış yüzündedir.",
  "Hemiselüloz bağları": "Selüloz liflerini birbirine bağlar.", "Selüloz sentaz (rozet)": "Hücre zarında selüloz mikrofibrili üretir.", "Desmotübül (ER uzantısı)": "Plazmodezmanın içinden geçen ER uzantısıdır.",
  "Antosiyanin pigmenti": "Kırmızı, mor ve mavi renk verir.", "Akuaporin": "Suyun geçişini kolaylaştırır.", "Proton pompası": "ATP ile kofula H⁺ pompalar.", "Druz kristali": "Kalsiyum oksalat kristal kümesidir.", "Rafit kristalleri": "İğne biçimli kalsiyum oksalat kristalleridir.",
  "Katalaz enzimi": "H₂O₂’yi su ve oksijene parçalar.", "Kristal çekirdek (ürat oksidaz)": "Bazı canlıların peroksizomunda görülür; insanda bulunmaz.",
  "Antikodon (3 baz)": "mRNA kodonuyla eşleşir.", "3′ CCA ucu": "Amino asit bu uca bağlanır.", "Hidrojen bağı": "A–T arasında iki, G–C arasında üç bağ bulunur.",
});
