// Mitoz ve mayozun 3B modeli (2n = 4; pembe ve mavi iki ebeveynden gelir)
import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { type Mat, V } from "./anim-arac";
import { kur } from "./organel-anim-3";

type Y = [number, number]; // konum
type Evre = { ad: string; metin: string; huc: [number, number, number][]; yer: (k: number, kr: number) => Y; ig?: Y[]; gevsek?: boolean; zar?: boolean; cross?: boolean };
// k: kromozom (0,1 uzun homolog çifti; 2,3 kısa çift), kr: kardeş kromatit (0,1)
const tek: [number, number, number][] = [[0, 0, 1.9]], iki: [number, number, number][] = [[-1.55, 0, 1.45], [1.55, 0, 1.45]];
const dort: [number, number, number][] = [[-1.6, .95, .9], [-1.6, -.95, .9], [1.6, .95, .9], [1.6, -.95, .9]];
const dag: Y[] = [[-.7, .55], [.6, .65], [-.55, -.65], [.7, -.5]];
const yan = (k: number) => (k % 2 ? 1 : -1), sira = (k: number) => (k < 2 ? .65 : -.65), k4 = (kr: number) => (kr ? .06 : -.06);

const MITOZ: Evre[] = [
  { ad: "İnterfaz", metin: "Hücre büyür ve DNA eşlenir. Kromatin henüz gevşek iplikler hâlindedir.", huc: tek, yer: (k) => dag[k], gevsek: true, zar: true },
  { ad: "Profaz", metin: "Kromozomlar kısalıp kalınlaşır; her biri iki kardeş kromatitten oluşur. Çekirdek zarı dağılır, iğ iplikleri oluşur.", huc: tek, yer: (k, kr) => [dag[k][0] + k4(kr), dag[k][1]], ig: [[-1.7, 0], [1.7, 0]] },
  { ad: "Metafaz", metin: "Kromozomlar hücrenin ekvator düzleminde tek sıra dizilir.", huc: tek, yer: (k, kr) => [k4(kr), 1.2 - k * .8], ig: [[-1.7, 0], [1.7, 0]] },
  { ad: "Anafaz", metin: "Sentromerler ayrılır; kardeş kromatitler zıt kutuplara çekilir.", huc: tek, yer: (k, kr) => [kr ? 1.1 : -1.1, 1.2 - k * .8], ig: [[-1.7, 0], [1.7, 0]] },
  { ad: "Telofaz ve sitokinez", metin: "Çekirdek zarları yeniden kurulur ve sitoplazma bölünür. Hayvan hücresi boğumlanır; bitki hücresinde hücre plağı oluşur.", huc: iki, yer: (k, kr) => [(kr ? 1.55 : -1.55) + (k - 1.5) * .28, (k % 2 - .5) * .5], zar: true },
  { ad: "Sonuç", metin: "Ana hücreyle aynı genetik bilgiyi taşıyan iki diploit (2n = 4) hücre oluşur.", huc: iki, yer: (k, kr) => [(kr ? 1.55 : -1.55) + (k - 1.5) * .3, (k % 2 - .5) * .6], gevsek: true, zar: true },
];
const MAYOZ: Evre[] = [
  MITOZ[0],
  { ad: "Profaz I", metin: "Homolog kromozomlar eşleşir (sinaps). Kardeş olmayan kromatitler arasında parça değişimi (krossing over) olur.", huc: tek, yer: (k, kr) => [yan(k) * .22 + k4(kr), sira(k)], cross: true },
  { ad: "Metafaz I", metin: "Homolog çiftler ekvatorda karşılıklı dizilir.", huc: tek, yer: (k, kr) => [yan(k) * .34 + k4(kr), sira(k)], ig: [[-1.7, 0], [1.7, 0]], cross: true },
  { ad: "Anafaz I", metin: "Homolog kromozomlar ayrılır; kardeş kromatitler birlikte kalır.", huc: tek, yer: (k, kr) => [yan(k) * 1.15 + k4(kr), sira(k)], ig: [[-1.7, 0], [1.7, 0]], cross: true },
  { ad: "Telofaz I", metin: "İki haploit hücre oluşur. Kromozomlar hâlâ iki kromatitlidir.", huc: iki, yer: (k, kr) => [yan(k) * 1.55 + k4(kr), sira(k) * .7], zar: true, cross: true },
  { ad: "Metafaz II", metin: "Her hücrede kromozomlar yeniden ekvatora dizilir; DNA tekrar eşlenmez.", huc: iki, yer: (k, kr) => [yan(k) * 1.55 + k4(kr) * 2.4, sira(k) * .7], cross: true },
  { ad: "Anafaz II", metin: "Kardeş kromatitler ayrılır ve zıt kutuplara gider.", huc: iki, yer: (k, kr) => [yan(k) * 1.55, (kr ? -.9 : .9) + (k < 2 ? .18 : -.18)], cross: true },
  { ad: "Telofaz II", metin: "Genetik olarak birbirinden farklı dört haploit (n = 2) hücre oluşur.", huc: dort, yer: (k, kr) => [yan(k) * 1.6 + (k < 2 ? -.2 : .2), kr ? -.95 : .95], zar: true, cross: true },
];

function bolunme(E: Evre[]) {
  return (kutu: HTMLElement, _m: Mat, kamera: THREE.PerspectiveCamera, kontrol: OrbitControls) => {
    let simdi = 0;
    const k = kur(kutu, kamera, kontrol, E.map((e) => [e.ad, e.metin, 0, 7]), (s) => (simdi = s));
    const cam = (c: number, o: number) => new THREE.MeshPhysicalMaterial({ color: c, transparent: true, opacity: o, roughness: .2, clearcoat: 1, depthWrite: false });
    const huc = [0, 1, 2, 3].map(() => k.a.ekle(k.a.grup, k.a.kure, cam(0x80cbc4, .16)));
    const zar = [0, 1, 2, 3].map(() => k.a.ekle(k.a.grup, k.a.kure, cam(0xb39ddb, .2)));
    const renk = (i: number) => k.m(i % 2 ? 0x42a5f5 : 0xec407a);
    // kromatit: ortadan boğumlu, iki kollu gövde
    const kro = Array.from({ length: 8 }, (_, i) => {
      const c = i >> 1, yon = i & 1 ? 1 : -1, boy = c < 2 ? .36 : .24, g = k.alt();
      const kol = (u: number) => k.a.boru([V(yon * .15, u * boy), V(yon * .07, u * boy * .55), V(0, 0)], .07, renk(c), g);
      const uc = (u: number) => k.a.ekle(g, k.a.kure, renk(c), [yon * .15, u * boy, 0], .07);
      return { g, c, kr: i & 1, ust: [kol(1), uc(1)], alt: [kol(-1), uc(-1)], ic: (c % 2 === 0 && i & 1) || (c % 2 === 1 && !(i & 1)) };
    });
    const iplik = [0, 1, 2, 3].map((c) => k.a.boru(Array.from({ length: 14 }, (_, i) => V(Math.sin(i * 2.3 + c) * .35, Math.cos(i * 1.7 + c * 2) * .35, Math.sin(i + c) * .2)), .018, renk(c), k.a.grup));
    const lif = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffe082, transparent: true, opacity: .7 }));
    k.a.grup.add(lif);
    const kutup = [0, 1].map(() => k.prot(0x26c6da, 0, 0, 0, [.14, .14, .14]));
    k.et("Pembe: anneden, mavi: babadan", 0, -2.2, 0);
    const son = k.bitir();
    const hedef = new THREE.Vector3(), olcek = new THREE.Vector3();
    const guncelle = son.guncelle;
    son.guncelle = (dt: number, t: number) => {
      guncelle(dt, t);
      const e = E[simdi], h = Math.min(1, dt * 2.4);
      huc.forEach((m, i) => { const c = e.huc[i] ?? e.huc[e.huc.length - 1]; m.position.lerp(hedef.set(c[0], c[1], 0), h); m.scale.lerp(olcek.set(c[2], c[2], c[2] * .55), h); m.visible = i < e.huc.length; });
      zar.forEach((m, i) => { const c = e.huc[i]; m.visible = !!e.zar && !!c; if (c) { m.position.set(c[0], c[1], 0); m.scale.setScalar(c[2] * .6); } });
      const uclar: number[] = [];
      for (const q of kro) {
        const [x, y] = e.yer(q.c, q.kr);
        q.g.position.lerp(hedef.set(x, y, .2), h);
        q.g.visible = !e.gevsek;
        const degis = e.cross && q.ic;
        q.alt.forEach((m) => (m.material = renk(degis ? q.c + 1 : q.c)));
        if (e.ig) { const p = e.ig[q.g.position.x < -.02 || (Math.abs(x) < .5 && x < 0) ? 0 : 1]; uclar.push(p[0], p[1], 0, q.g.position.x, q.g.position.y, .2); }
      }
      iplik.forEach((m, c) => { m.visible = !!e.gevsek; const cc = e.huc.length > 1 ? e.huc[c % 2] : e.huc[0]; m.position.set(cc[0] + (e.huc.length > 1 ? (c > 1 ? .2 : -.2) : dag[c][0] * .5), cc[1] + (e.huc.length > 1 ? 0 : dag[c][1] * .5), .1); });
      lif.geometry.setAttribute("position", new THREE.Float32BufferAttribute(uclar, 3)); lif.visible = !!e.ig;
      kutup.forEach((m, i) => { m.visible = !!e.ig; if (e.ig) m.position.set(e.ig[i][0], e.ig[i][1], 0); });
    };
    son.guncelle(1, 0);
    return son;
  };
}
export const mitozKur = bolunme(MITOZ), mayozKur = bolunme(MAYOZ);
