// Temsili bitki anatomisi modelleri (çift çenekli, ölçekli değil).
import * as THREE from "three";
type Mat = (renk: number, saydam?: number) => THREE.Material;
const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

function arac(mat: Mat) {
  const g = new THREE.Group();
  const ekle = (ad: string, geo: THREE.BufferGeometry, renk: number, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, mat(renk)); o.name = ad; o.position.set(x, y, z); g.add(o); return o; };
  const kure = (ad: string, renk: number, x: number, y: number, z: number, r: number) => ekle(ad, new THREE.SphereGeometry(r, 14, 10), renk, x, y, z);
  // z ekseni boyunca uzanan hücre
  const hucre = (ad: string, renk: number, x: number, y: number, r: number, boy: number, z = 0) => { const o = ekle(ad, new THREE.CylinderGeometry(r, r, boy, 10), renk, x, y, z); o.rotation.x = Math.PI / 2; return o; };
  const halka = (ad: string, renk: number, R: number, r: number, boy: number) => { const n = Math.floor((Math.PI * R) / r); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; hucre(ad, renk, Math.cos(a) * R, Math.sin(a) * R, r * .96, boy); } };
  return { g, ekle, kure, hucre, halka };
}

function yaprak(mat: Mat) {
  const { g, ekle, kure } = arac(mat);
  const kutu = (ad: string, renk: number, y: number, h: number) => ekle(ad, new THREE.BoxGeometry(5.2, h, 1.6), renk, 0, y);
  kutu("Kütikula", 0xe6e9a8, 1.62, .07);
  for (let i = 0; i < 12; i++) for (const z of [-.4, .4]) {
    const x = -2.38 + i * .433;
    ekle("Üst epidermis", new THREE.BoxGeometry(.41, .27, .77), 0xbfdc8a, x, 1.44, z);
    if (i !== 3 && i !== 8) ekle("Alt epidermis", new THREE.BoxGeometry(.41, .24, .77), 0xbfdc8a, x, -1.45, z);
    ekle("Palizat parankiması", new THREE.CapsuleGeometry(.17, .68, 6, 14), 0x4f9a3a, x, .75, z);
    for (let k = 0; k < 4; k++) kure("Kloroplast", 0x1f5f22, x + (k % 2 ? .12 : -.12), .45 + k * .2, z + .15, .07);
  }
  for (let i = 0; i < 26; i++) { const x = -2.35 + (i % 9) * .58 + (i % 2) * .12, y = -.15 - Math.floor(i / 9) * .43; if (Math.abs(x) > .65) kure("Sünger parankiması", 0x77b254, x, y, (i % 3 - 1) * .4, .25); }
  const demet = ekle("Demet kını", new THREE.CylinderGeometry(.66, .66, 1.62, 24, 1, true), 0xa8c878, 0, -.5); demet.rotation.x = Math.PI / 2;
  for (let i = 0; i < 7; i++) { const a = (i / 6) * Math.PI; const o = ekle("Ksilem", new THREE.CylinderGeometry(.13, .13, 1.7, 12), 0xc4483a, i === 6 ? 0 : Math.cos(a) * .38, i === 6 ? -.32 : -.46 + Math.sin(a) * .34); o.rotation.x = Math.PI / 2; }
  for (let i = 0; i < 9; i++) { const o = ekle("Floem", new THREE.CylinderGeometry(.085, .085, 1.7, 10), 0x3f7fc0, -.35 + (i % 5) * .17, -.76 - Math.floor(i / 5) * .18); o.rotation.x = Math.PI / 2; }
  for (const i of [3, 8]) { const x = -2.38 + i * .433;
    for (const y of [-.4, .4]) for (const yan of [-1, 1]) { const o = ekle("Stoma bekçi hücresi", new THREE.CapsuleGeometry(.09, .3, 6, 12), 0x3c8c46, x + yan * .12, -1.48, y); o.rotation.x = Math.PI / 2; } }
  g.rotation.set(.18, -.3, 0); return g;
}

function govde(mat: Mat) {
  const { g, hucre, halka } = arac(mat);
  halka("Epidermis", 0xd9e6a0, 2.4, .11, 1.3);
  halka("Kollenkima", 0x8fbf6a, 2.15, .14, 1.22);
  for (const R of [1.85, 1.55]) halka("Korteks parankiması", 0xaed486, R, .15, 1.2);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const koy = (ad: string, renk: number, R: number, yan: number, r: number) => hucre(ad, renk, c * R - s * yan, s * R + c * yan, r, 1.4);
    for (let i = -1; i <= 1; i++) { koy("Sklerenkima (demet lifleri)", 0x8a6a3a, 1.36, i * .13, .07); koy("Floem", 0x3f7fc0, 1.19, i * .15, .085); koy("Kambiyum", 0xe8b13a, 1.04, i * .15, .055); koy("Ksilem", 0xc4483a, .88, i * .16, .095); }
    koy("Ksilem", 0xc4483a, .7, 0, .08); }
  hucre("Öz", 0xeef0cc, 0, 0, .55, 1.18);
  g.rotation.set(-.25, .35, 0); return g;
}

function kok(mat: Mat) {
  const { g, ekle, hucre, halka } = arac(mat);
  halka("Epidermis", 0xe8d8a8, 2.3, .13, 1.3);
  for (let i = 0; i < 26; i++) { const a = i * 2.4, z = (i % 5) * .25 - .5, b = (R: number, e = 0) => V(Math.cos(a + e) * R, Math.sin(a + e) * R, z);
    ekle("Emici tüy", new THREE.TubeGeometry(new THREE.CatmullRomCurve3([b(2.4), b(2.85, .05), b(3.2 + (i % 3) * .15, -.04)]), 16, .035, 6), 0xf0e4c0); }
  for (const R of [2, 1.66, 1.34]) halka("Korteks parankiması", 0xd6cf9a, R, .165, 1.2);
  halka("Endodermis (Kaspari şeridi)", 0xb8862e, 1.04, .11, 1.36);
  halka("Periskl", 0xc98fb0, .82, .09, 1.4);
  hucre("Ksilem", 0xc4483a, 0, 0, .17, 1.5);
  for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2;
    for (let i = 1; i <= 3; i++) hucre("Ksilem", 0xc4483a, Math.cos(a) * i * .2, Math.sin(a) * i * .2, .15 - i * .022, 1.5);
    const b = a + Math.PI / 4; for (const [R, e] of [[.5, 0], [.62, .2], [.62, -.2]]) hucre("Floem", 0x3f7fc0, Math.cos(b + e) * R, Math.sin(b + e) * R, .09, 1.45); }
  g.rotation.set(-.25, .35, 0); g.scale.setScalar(.85); return g;
}

function cicek(mat: Mat) {
  const { g, ekle, kure } = arac(mat);
  const yaprakcik = (ad: string, renk: number, a: number, boy: number, en: number, egim: number, y: number) => {
    const geo = new THREE.SphereGeometry(1, 28, 18); geo.scale(en, .05, boy / 2); geo.translate(0, 0, boy / 2);
    const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + .12 * p.getZ(i) ** 2 + .25 * p.getX(i) ** 2);
    geo.computeVertexNormals(); const o = ekle(ad, geo, renk, 0, y); o.rotation.set(-egim, a, 0, "YXZ"); };
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; yaprakcik("Taç yaprak (petal)", 0xe4718f, a, 2.3, .8, .25, 0); yaprakcik("Çanak yaprak (sepal)", 0x5d9440, a + .63, 1.5, .34, .02, -.16); }
  ekle("Çiçek tablası", new THREE.CylinderGeometry(.42, .22, .4, 24), 0x6fa348, 0, -.22);
  ekle("Çiçek sapı", new THREE.CylinderGeometry(.16, .18, 1.7, 16), 0x4f8a36, 0, -1.25);
  const yumurtalik = ekle("Yumurtalık (ovaryum)", new THREE.SphereGeometry(.36, 32, 20, 0, Math.PI * 2 - 1.8), 0x9cc45a, 0, .3); yumurtalik.scale.y = 1.25;
  for (let i = 0; i < 6; i++) kure("Tohum taslağı (ovül)", 0xfff0c8, (i % 2 ? .1 : -.08), .12 + i * .07, .06, .065);
  ekle("Dişicik borusu (stilus)", new THREE.CylinderGeometry(.07, .1, 1.1, 14), 0xb8d46a, 0, 1.25);
  kure("Tepecik (stigma)", 0xd8e87a, 0, 1.85, 0, .17);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, n = (R: number, y: number) => V(Math.cos(a) * R, y, Math.sin(a) * R);
    ekle("Sapçık (filament)", new THREE.TubeGeometry(new THREE.CatmullRomCurve3([n(.32, 0), n(.62, .8), n(.85, 1.5)]), 24, .035, 8), 0xf4ecc0);
    const u = n(.87, 1.6); ekle("Başçık (anter)", new THREE.CapsuleGeometry(.09, .22, 6, 12), 0xe0a826, u.x, u.y, u.z); }
  g.rotation.x = .42; return g;
}

export const bitkiAnatomi: Record<string, (mat: Mat) => THREE.Group> = { yaprak, govde, kok, cicek };
