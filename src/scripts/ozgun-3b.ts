// BiyoMercek'in kendi ürettiği temsili modeller (ölçekli değil).
import * as THREE from "three";
type Mat = (renk: number, saydam?: number) => THREE.Material;
const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

function arac(mat: Mat, tohum = 7) {
  const g = new THREE.Group();
  const rnd = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;
  const ekle = (ad: string, geo: THREE.BufferGeometry, renk: number, p = V(0, 0)) => { const o = new THREE.Mesh(geo, mat(renk)); o.name = ad; o.position.copy(p); g.add(o); return o; };
  // ucu incelen tüp
  const tup = (ad: string, n: THREE.Vector3[], r0: number, r1: number, renk: number, dilim = 40) => {
    const egri = new THREE.CatmullRomCurve3(n), geo = new THREE.TubeGeometry(egri, dilim, 1, 8), p = geo.attributes.position, v = V(0, 0);
    for (let i = 0; i <= dilim; i++) { const c = egri.getPointAt(i / dilim), r = r0 + (r1 - r0) * (i / dilim);
      for (let j = 0; j <= 8; j++) { const k = i * 9 + j; v.fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c); p.setXYZ(k, v.x, v.y, v.z); } }
    geo.computeVertexNormals(); return ekle(ad, geo, renk);
  };
  const kure = (ad: string, renk: number, p: THREE.Vector3, r: number) => { const o = ekle(ad, new THREE.SphereGeometry(r, 20, 14), renk, p); return o; };
  return { g, rnd, ekle, tup, kure };
}

function noron(mat: Mat) {
  const { g, rnd, ekle, tup, kure } = arac(mat);
  const merkez = V(-2.4, 0);
  const govde = new THREE.SphereGeometry(.6, 48, 32), p = govde.attributes.position, v = V(0, 0);
  const uclar = [V(-.7, .7, .2), V(-1, -.2, -.3), V(-.5, -.85, .3), V(.1, 1, -.2), V(0, -1, -.3), V(-.6, .1, .8)].map((u) => u.normalize());
  // gövde, dendritlerin çıktığı yönlerde dışa doğru çekilir
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize(); v.multiplyScalar(1 + uclar.reduce((a, u) => a + .45 * Math.max(0, n.dot(u)) ** 8, 0)); p.setXYZ(i, v.x, v.y, v.z); }
  govde.computeVertexNormals(); ekle("Soma (hücre gövdesi)", govde, 0xd8a53a, merkez);
  kure("Çekirdek", 0x6a46a8, V(-2.4, 0, .58), .24); kure("Çekirdekçik", 0x2c1860, V(-2.35, .06, .8), .07);
  const dal = (b: THREE.Vector3, yon: THREE.Vector3, boy: number, r: number, derin: number) => {
    const sap = () => V(rnd() - .5, rnd() - .5, rnd() - .5);
    const orta = b.clone().addScaledVector(yon, boy * .5).addScaledVector(sap(), boy * .35), son = b.clone().addScaledVector(yon, boy).addScaledVector(sap(), boy * .45);
    tup("Dendrit", [b, orta, son], r, r * .6, 0xc98a2a, 16);
    for (let i = 0; i < 3; i++) kure("Dendritik diken", 0xe9b85c, orta.clone().lerp(son, rnd()).addScaledVector(sap(), r * 2.5), .022);
    if (derin) for (let i = 0; i < 2; i++) dal(son, yon.clone().addScaledVector(sap(), 1.5).normalize(), boy * .75, r * .6, derin - 1);
  };
  for (const u of uclar) dal(merkez.clone().addScaledVector(u, .75), u, .7, .11, 2);
  tup("Akson tepeciği", [V(-1.9, 0), V(-1.55, 0)], .26, .09, 0xd8a53a, 12);
  tup("Akson", [V(-1.6, 0), V(0, .08), V(1.4, -.08), V(2.9, 0)], .09, .08, 0xe6b84a, 90);
  for (let i = 0; i < 5; i++) { const x = -1.2 + i * .82;
    const kilif = ekle("Miyelin kılıfı", new THREE.CapsuleGeometry(.23, .36, 8, 24), 0x9dbbd3, V(x, 0)); kilif.rotation.z = Math.PI / 2;
    kure("Schwann hücresi çekirdeği", 0x4a6f99, V(x, .22), .09).scale.set(1.6, .7, 1);
    if (i) kure("Ranvier boğumu", 0xd9534f, V(x - .41, 0), .11); }
  for (let i = 0; i < 6; i++) { const son = V(3.6 + rnd() * .6, (i - 2.5) * .42, (rnd() - .5) * .9);
    tup("Akson terminali", [V(2.85, 0), V(3.25, son.y * .45, son.z * .4), son], .055, .025, 0xb84a2a, 20); kure("Sinaptik uç (bouton)", 0xd9642c, son, .1); }
  g.position.x = -.3; return g;
}

function kromozom(mat: Mat) {
  const { g, ekle, tup, kure } = arac(mat);
  for (const yan of [-1, 1]) for (const kol of [1, -1]) {
    const boy = kol > 0 ? 1.5 : 2.4, ad = `${yan < 0 ? "Sol" : "Sağ"} kromatit: ${kol > 0 ? "kısa kol (p)" : "uzun kol (q)"}`;
    const renk = yan < 0 ? 0x7a52b8 : 0x9a6fd0;
    const eksen = (t: number) => V(yan * (.16 + .75 * t ** 1.4), kol * boy * t);
    // kıvrılmış kromatin lifi
    tup(ad, Array.from({ length: 261 }, (_, i) => { const t = i / 260, a = i * .75, r = .05 + .17 * Math.min(1, t * 4) + .035 * Math.sin(i * 1.7) * Math.sin(i * .31); return eksen(t).add(V(Math.cos(a) * r, Math.sin(a * .37) * .05, Math.sin(a) * r)); }), .095, .095, renk, 520);
    kure("Telomer", 0xe8b13a, eksen(1.02), .27);
  }
  for (const yan of [-1, 1]) { kure("Sentromer", 0xd9534f, V(yan * .12, 0), .24); kure("Kinetokor", 0x2f8f6a, V(yan * .42, 0), .17).scale.set(.45, 1.2, 1.2); }
  // büyütülmüş ayrıntı: nükleozom dizisi (DNA histonları sola dönerek yaklaşık 1,65 tur sarar)
  const dna: THREE.Vector3[] = [];
  for (let n = 0; n < 4; n++) { const c = V(2.5, 1.35 - n * .9, n % 2 ? .2 : -.2);
    ekle("Histon sekizlisi", new THREE.CylinderGeometry(.27, .27, .26, 28), 0x4a8fbf, c);
    for (let i = 0; i <= 40; i++) { const a = (i / 40) * 1.65 * Math.PI * 2; dna.push(c.clone().add(V(Math.cos(a) * .33, .11 - i * .0055, Math.sin(a) * .33))); } }
  tup("DNA", dna, .035, .035, 0x256b29, 700);
  g.position.x = -.8; return g;
}

export const ozgun: Record<string, (mat: Mat) => THREE.Group> = { noron, kromozom };
