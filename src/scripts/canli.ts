// Temsilî işleyiş animasyonları ile alveol ve çift dolaşım modelleri (ölçekli değil)
import * as THREE from "three";
import { organel3b } from "./organel-3b";
import { bilgiler } from "./gercek";
import { V, kure, boru, yumru, kur } from "./yapi-3b";
import { konik } from "./hayvan-yeni-3b";
type Mat = Parameters<typeof kur>[0];
type Mesh = THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
const egri = (n: THREE.Vector3[], kapali = false) => new THREE.CatmullRomCurve3(n, kapali);

// yol boyunca ilerleyen tanecik
function tanecik(g: THREE.Group, mat: Mat, ad: string, yol: THREE.Curve<THREE.Vector3>, adet: number, renk: number, r: number, hiz: number, renkler?: [number, number]) {
  for (let i = 0; i < adet; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), mat(renk)); m.name = ad;
    m.userData = { yol, faz: i / adet, hiz, renkler }; ilerlet(m as Mesh, 0); g.add(m);
  }
}
function ilerlet(m: Mesh, t: number) {
  const { yol, faz, hiz, renkler } = m.userData, u = (faz + t * hiz) % 1;
  m.position.copy(yol.getPointAt(u)); if (renkler) m.material.color.setHex(renkler[u < .5 ? 0 : 1]);
}
// mesh’i verilen noktaya göre büyütüp küçültür
function buyut(o: THREE.Object3D, merkez: THREE.Vector3, k: number) {
  const b = (o.userData.taban ??= { p: o.position.clone(), s: o.scale.clone(), c: o.worldToLocal(merkez.clone()) });
  o.scale.copy(b.s).multiplyScalar(k);
  o.position.copy(b.c).multiply(b.s).applyQuaternion(o.quaternion).multiplyScalar(1 - k).add(b.p);
}
const orta = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());
// boru biçimli organın yukarıdan aşağı orta hattı (sağ ve sol ayrı)
function ortaHat(grup: THREE.Group, desen: RegExp) {
  const n: THREE.Vector3[] = [];
  grup.traverse((o) => { if (o instanceof THREE.Mesh && desen.test(o.name)) { const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i += 3) n.push(grup.worldToLocal(o.localToWorld(new THREE.Vector3().fromBufferAttribute(a, i)))); } });
  if (n.length < 30) return [];
  const x0 = n.reduce((t, p) => t + p.x, 0) / n.length, iki = /Üreter/.test(desen.source);
  return (iki ? [n.filter((p) => p.x < x0), n.filter((p) => p.x >= x0)] : [n]).map((l) => {
    const ys = l.map((p) => p.y), alt = ys.reduce((a, b) => Math.min(a, b)), ust = ys.reduce((a, b) => Math.max(a, b));
    const kova = Array.from({ length: 12 }, () => ({ t: new THREE.Vector3(), n: 0 }));
    for (const p of l) { const k = kova[Math.min(11, Math.floor((ust - p.y) / (ust - alt || 1) * 12))]; k.t.add(p); k.n++; }
    return kova.filter((k) => k.n).map((k) => k.t.divideScalar(k.n));
  }).filter((l) => l.length > 2).map((l) => egri(l));
}
const vuru = (t: number, faz: number) => Math.max(0, Math.sin((t * 1.2 - faz) * Math.PI * 2)) ** 3;

// true dönerse bu modelin hareketi burada yönetilmiştir
export function yasat(id: string, grup: THREE.Group, t: number, mat: Mat): boolean {
  const ag: Mesh[] = []; grup.traverse((o) => { if (o instanceof THREE.Mesh) ag.push(o as Mesh); });
  const gerekli = ["kalp", "solunum", "bosaltim", "idrar-kesesi", "sindirim", "ince-bagirsak", "kalin-bagirsak", "damarlar"];
  if (gerekli.includes(id) && !grup.userData.hazir) {
    grup.userData.hazir = true; grup.updateMatrixWorld(true);
    grup.userData.merkez = orta(grup); for (const o of ag) o.userData.orta = orta(o);
    const akis = new THREE.Group();
    if (id === "bosaltim") for (const y of ortaHat(grup, /Üreter/)) tanecik(akis, mat, "İdrar akışı (temsilî)", y, 6, 0xf4d03c, .04, .18);
    if (id === "solunum") for (const y of ortaHat(grup, /Soluk borusu|Karina/)) tanecik(akis, mat, "Hava akışı (temsilî)", y, 10, 0x9fe4ff, .045, .3);
    for (const m of akis.children as Mesh[]) m.raycast = () => {};
    grup.add(akis);
  }
  for (const o of ag) if (o.userData.yol) ilerlet(o, t);
  for (const o of ag) o.userData.hareket?.(o, t);
  if (!gerekli.includes(id)) return ag.some((o) => o.userData.yol || o.userData.hareket);
  const n = (1 - Math.cos(t * 1.6)) / 2;
  for (const o of ag) {
    if (o.userData.yol) continue;
    const ad = o.name, c = grup.userData.merkez as THREE.Vector3, kendi = o.userData.orta as THREE.Vector3;
    if (id === "kalp") buyut(o, c, /atriyum/i.test(ad) ? 1 - .08 * vuru(t, 0) : 1 - .065 * vuru(t, .28));
    else if (id === "solunum") { if (!/Soluk borusu|Karina|Epiglot/.test(ad)) buyut(o, c, 1 + n * (/Bronş/.test(ad) ? .03 : .075)); }
    else if (id === "bosaltim" || id === "idrar-kesesi") { if (/kesesi|Kesesi/.test(ad)) buyut(o, kendi, 1 + .13 * ((t * .1) % 1)); }
    else if (id === "damarlar") { const r = o.material.color; o.material.emissive.copy(r); o.material.emissiveIntensity = r.r > r.b ? .6 * vuru(t, -kendi.y * .12) : .08 + .08 * Math.sin(t * 2); }
    else if (!/Karaciğer|Pankreas|safra|Dalak/i.test(ad)) buyut(o, kendi, 1 + .05 * Math.max(0, Math.sin(t * 3 + kendi.y * 4)));
  }
  return true;
}

const ekle = (g: THREE.Group, mat: Mat, ad: string, renk: number, geo: THREE.BufferGeometry, o = 1) => { const m = new THREE.Mesh(geo, mat(renk, o)); m.name = ad; g.add(m); };
const K = 0xd3303a, M = 0x2f62c4;
Object.assign(organel3b, {
  dolasim(mat) {
    const { ek, bitir } = kur(mat);
    for (const [ad, c, x, y, a, b] of [["Sağ atriyum", 0x5a90e0, -.55, .35, .48, .42], ["Sağ ventrikül", 0x2a54ac, -.48, -.45, .5, .6], ["Sol atriyum", 0xe8605a, .55, .35, .48, .42], ["Sol ventrikül", 0xb82834, .48, -.45, .54, .65]] as const) ek(ad, c, yumru(V(x, y), a, b, .45, .02), .55);
    for (const s of [-1, 1]) ek("Akciğer", 0xe8a0a8, yumru(V(s * 1.15, 2.65), .85, .75, .45, .05), .45);
    ek("Vücut kılcal ağı", 0xd8a888, yumru(V(0, -2.75), 2.1, .65, .45, .07), .35);
    const P = (l: [number, number][]) => l.map(([x, y]) => V(x, y, .1));
    const yollar: [string, number, [number, number][]][] = [
      ["Akciğer atardamarı", M, [[-.5, -.4], [-.15, .35], [-.2, 1.4], [-1, 2], [-1.6, 2.6]]], ["Akciğer toplardamarı", K, [[-.6, 3], [.8, 2.9], [1.6, 2.3], [1.35, 1.1], [.6, .4]]],
      ["Aort", K, [[.5, -.45], [.3, .4], [.9, 1], [2, .5], [2.3, -1.4], [1.3, -2.7]]], ["Ana toplardamar (vena cava)", M, [[-1.3, -2.7], [-2.3, -1.4], [-1.8, .1], [-.6, .35]]],
    ];
    for (const [ad, c, l] of yollar) ek(ad, c, boru(P(l), .13), .6);
    ek("Akciğer kılcalları", 0x9a58b0, boru(P([[-1.6, 2.6], [-1.3, 3.1], [-.6, 3]]), .07), .6);
    ek("Vücut kılcalları", 0x9a58b0, boru(P([[1.3, -2.7], [.4, -3.05], [-.4, -2.5], [-1.3, -2.7]]), .07), .6);
    const g = bitir();
    const kucuk = egri(P([[-.55, .35], [-.5, -.4], [-.15, .35], [-.2, 1.4], [-1, 2], [-1.6, 2.6], [-1.3, 3.1], [-.6, 3], [.8, 2.9], [1.6, 2.3], [1.35, 1.1], [.55, .35]]), true);
    const buyuk = egri(P([[.55, .35], [.5, -.45], [.3, .4], [.9, 1], [2, .5], [2.3, -1.4], [1.3, -2.7], [.4, -3.05], [-.4, -2.5], [-1.3, -2.7], [-2.3, -1.4], [-1.8, .1], [-.55, .35]]), true);
    tanecik(g, mat, "Alyuvar", kucuk, 26, M, .085, .07, [M, K]); tanecik(g, mat, "Alyuvar", buyuk, 34, K, .085, .055, [K, M]);
    return g;
  },
  alveol(mat) {
    const g = new THREE.Group();
    ekle(g, mat, "Bronşçuk", 0x8cc4dc, konik([[0, 3.2, 0, .42], [0, 2.2, 0, .33], [0, 1.4, 0, .28]]), .75);
    const { ek, bitir } = kur(mat);
    const merkezler = [V(-.85, .85), V(.85, .85), V(-1.35, -.35), V(0, -.15, .25), V(1.35, -.35), V(-.6, -1.35), V(.65, -1.35)];
    for (const c of merkezler) {
      ek("Alveol", 0xf0a8b0, yumru(c, .8, .78, .72, .025), .32);
      for (let k = 0; k < 3; k++) { const q = new THREE.TorusGeometry(.82, .028, 8, 48).rotateY(k * 1.05).rotateX(.4 + k * .5).translate(c.x, c.y, c.z); ek("Kılcal damar ağı", 0x9a4c94, q); }
    }
    ek("Akciğer atardamarı dalı (O₂ az)", M, boru([V(-2.6, 2.6), V(-2.2, 1), V(-2.3, -.4), V(-1.6, -1.6), V(-.4, -2.2)], .17));
    ek("Akciğer toplardamarı dalı (O₂ çok)", K, boru([V(.4, -2.2), V(1.6, -1.6), V(2.3, -.4), V(2.2, 1), V(2.6, 2.6)], .17));
    g.add(...bitir().children);
    merkezler.forEach((c, i) => {
      const dis = c.clone().add(c.clone().setZ(0).normalize().multiplyScalar(.95)).add(V(0, 0, .3));
      tanecik(g, mat, "Oksijen (O₂)", egri([c, dis]), 3, K, .07, .35 + i * .01);
      tanecik(g, mat, "Karbondioksit (CO₂)", egri([dis.clone().add(V(0, .18)), c.clone().add(V(0, .15))]), 2, 0x9aa4b0, .065, .25);
    });
    tanecik(g, mat, "Alyuvar", egri([V(-2.6, 2.6, .2), V(-2.2, 1, .2), V(-2.3, -.4, .2), V(-1.6, -1.6, .2), V(0, -2.35, .2), V(1.6, -1.6, .2), V(2.3, -.4, .2), V(2.2, 1, .2), V(2.6, 2.6, .2)]), 20, M, .11, .08, [M, K]);
    return g;
  },
} satisfies Record<string, (mat: Mat) => THREE.Group>);

Object.assign(bilgiler, {
  "Alveol": "Gaz alışverişinin yapıldığı tek katlı hava kesesidir.", "Kılcal damar ağı": "O₂ kana, CO₂ alveole difüzyonla geçer.", "Alyuvar": "Hemoglobinle oksijen taşır.",
  "Akciğer atardamarı": "Oksijence fakir kanı akciğere götürür.", "Akciğer toplardamarı": "Oksijence zengin kanı sol atriyuma getirir.", "Aort": "Oksijence zengin kanı vücuda dağıtır.", "Ana toplardamar (vena cava)": "Vücuttan dönen kanı sağ atriyuma getirir.",
});
