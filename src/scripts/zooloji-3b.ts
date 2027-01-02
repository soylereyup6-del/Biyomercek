// Temsili zooloji modelleri: saydam gövde içinde seçilebilir organlar. Ölçekli değil.
import * as THREE from "three";
type Mat = (renk: number, saydam?: number) => THREE.Material;
type N = number[];

function arac(mat: Mat) {
  const g = new THREE.Group();
  const ekle = (ad: string, geo: THREE.BufferGeometry, renk: number, saydam = 1) => { const o = new THREE.Mesh(geo, mat(renk, saydam)); o.name = ad; g.add(o); return o; };
  // organ: [x,y,z, rx,ry,rz, pürüz]
  const organ = (ad: string, renk: number, [x, y, z, rx, ry, rz, p = .05]: N, saydam = 1) => {
    const geo = new THREE.SphereGeometry(1, 40, 28), a = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); v.multiplyScalar(1 + p * Math.sin(v.x * 7) * Math.sin(v.y * 6 + 1) * Math.sin(v.z * 5 + 2)); a.setXYZ(i, v.x * rx, v.y * ry, v.z * rz); }
    geo.computeVertexNormals(); const o = ekle(ad, geo, renk, saydam); o.position.set(x, y, z); return o;
  };
  // yumuşak, kalınlığı değişebilen boru: noktalar [x,y,z,yarıçap]
  const boru = (ad: string, renk: number, n: N[], saydam = 1, basik = 1) => {
    const egri = new THREE.CatmullRomCurve3(n.map((q) => new THREE.Vector3(q[0], q[1], q[2]))), S = Math.max(40, n.length * 16);
    const geo = new THREE.TubeGeometry(egri, S, 1, 20), a = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i <= S; i++) { const t = i / S, c = egri.getPoint(t), s = t * (n.length - 1), k = Math.min(n.length - 2, Math.floor(s)), r = n[k][3] + (n[k + 1][3] - n[k][3]) * (s - k);
      const merkez = egri.getPointAt(t), u = egri.getUtoTmapping(t, 0), s2 = u * (n.length - 1), k2 = Math.min(n.length - 2, Math.floor(s2)), r2 = n[k2][3] + (n[k2 + 1][3] - n[k2][3]) * (s2 - k2);
      for (let j = 0; j <= 20; j++) { const m = i * 21 + j; v.fromBufferAttribute(a, m).sub(merkez).multiplyScalar(r2); v.z *= basik; v.add(merkez); a.setXYZ(m, v.x, v.y, v.z); } }
    geo.computeVertexNormals(); return ekle(ad, geo, renk, saydam);
  };
  const kabuk = (renk: number, n: N[], basik = .6) => { const o = boru("Vücut dış hattı", renk, n, .16, basik); (o.material as THREE.Material).depthWrite = false; o.raycast = () => {}; };
  // yüzgeç / kanat: düz, hafif saydam levha
  const levha = (ad: string, renk: number, n: N[], z = 0) => { const s = new THREE.Shape(n.map(([x, y]) => new THREE.Vector2(x, y))); const o = ekle(ad, new THREE.ExtrudeGeometry(s, { depth: .03, bevelSize: .03, bevelThickness: .02 }), renk, .7); o.position.z = z; return o; };
  const goz = (x: number, y: number, z: number, r: number) => { organ("Göz", 0xe8c050, [x, y, z, r, r, r * .6, 0]); organ("Göz", 0x14140f, [x, y, z + r * .55, r * .55, r * .55, r * .3, 0]); };
  return { g, organ, boru, kabuk, levha, goz };
}

function balik(mat: Mat) {
  const { g, organ, boru, kabuk, levha, goz } = arac(mat);
  kabuk(0x5f93a8, [[-3, 0, 0, .08], [-2.3, .05, 0, .8], [-.8, .05, 0, 1.2], [.8, 0, 0, .9], [2.2, 0, 0, .25]]);
  levha("Kuyruk yüzgeci", 0x4a8296, [[2.05, .15], [3.2, 1], [2.85, 0], [3.2, -1], [2.05, -.15]]);
  levha("Sırt yüzgeci", 0x4a8296, [[-1, 1.15], [-.4, 1.85], [.5, 1.4], [.8, .85]]);
  levha("Anal yüzgeç", 0x4a8296, [[.6, -.9], [1.2, -1.4], [1.5, -.55]]);
  for (const z of [-.6, .6]) { levha("Göğüs yüzgeci", 0x6aa6b8, [[-1.5, -.4], [-.7, -.75], [-1.1, -1]], z); levha("Karın yüzgeci", 0x6aa6b8, [[-.5, -1.05], [.1, -1.6], [.2, -1.05]], z * .6); }
  goz(-2.35, .25, .42, .2);
  for (let i = 0; i < 4; i++) boru("Solungaç", 0xc8323c, [[-1.85 + i * .14, .5, .2, .04], [-1.65 + i * .14, 0, .35, .07], [-1.9 + i * .14, -.5, .2, .04]]);
  organ("Kalp: kulakçık", 0x9a2a3a, [-1.2, -.55, 0, .17, .15, .15]); organ("Kalp: karıncık", 0xc23a30, [-1.45, -.68, 0, .18, .17, .16]);
  organ("Beyin", 0xe6b8b0, [-2.15, .55, 0, .33, .17, .2, .2]);
  boru("Omurga", 0xece4cc, [[-1.8, .52, 0, .09], [-.5, .62, 0, .1], [1, .25, 0, .09], [2.2, 0, 0, .05]]);
  boru("Böbrek", 0x8a3a30, [[-1.3, .4, 0, .06], [-.3, .45, 0, .11], [.8, .2, 0, .06]]);
  organ("Yüzme kesesi", 0xdcd8ee, [-.2, .14, 0, .85, .2, .25, 0], .85);
  organ("Karaciğer", 0x8c4a28, [-.85, -.35, .15, .38, .28, .2, .12]);
  boru("Mide", 0xd8945a, [[-1.5, -.05, 0, .07], [-.7, -.15, 0, .13], [-.15, -.4, 0, .2], [.15, -.25, 0, .1]]);
  boru("Bağırsak", 0xe0b070, [[.15, -.25, 0, .09], [-.25, -.65, .1, .08], [.35, -.75, -.1, .08], [.6, -.45, .1, .08], [.9, -.75, 0, .06]]);
  organ("Eşey bezi (gonad)", 0xf0c468, [.45, -.15, -.1, .45, .14, .2, .15]);
  return g;
}

function kurbaga(mat: Mat) {
  const { g, organ, boru, kabuk, goz } = arac(mat);
  kabuk(0x6f9a45, [[0, 2.5, 0, .15], [0, 1.9, 0, .85], [0, .9, 0, .95], [0, -.3, 0, 1], [0, -1.35, 0, .4]], .55);
  for (const y of [-1, 1]) {
    boru("Ön bacak", 0x7fa850, [[y * .8, .95, 0, .22], [y * 1.6, .45, 0, .15], [y * 1.35, -.25, .2, .09]]);
    boru("Arka bacak", 0x7fa850, [[y * .45, -1.1, 0, .32], [y * 1.8, -.7, 0, .22], [y * .85, -1.9, 0, .13], [y * 1.7, -2.5, 0, .08]]);
    for (const a of [-.35, 0, .35]) boru("Ayak parmakları", 0x7fa850, [[y * 1.7, -2.5, 0, .06], [y * (2.1 + Math.abs(a) * .2), -2.75 + a, 0, .025]]);
    goz(y * .55, 2.15, .3, .22);
    organ("Akciğer", 0xe58a90, [y * .48, .75, -.15, .27, .6, .2, .12]);
    organ("Böbrek", 0x8a3a30, [y * .22, -.4, -.35, .14, .45, .1]);
    organ("Yağ cisimciği", 0xf0c030, [y * .55, -.05, 0, .16, .28, .1, .35]);
    organ("Kalp: kulakçık", 0x9a2a4a, [y * .14, 1.15, .22, .16, .16, .15]);
  }
  organ("Kalp: karıncık", 0xc23a30, [0, .92, .28, .19, .22, .17]);
  organ("Beyin", 0xe6b8b0, [0, 2.15, 0, .2, .35, .15, .2]);
  organ("Karaciğer", 0x8c4a28, [-.4, .45, .2, .4, .35, .2, .1]); organ("Karaciğer", 0x8c4a28, [.35, .55, .15, .3, .28, .18, .1]);
  organ("Safra kesesi", 0x3f8a50, [0, .35, .4, .11, .13, .1]);
  boru("Mide", 0xd8945a, [[.2, .75, -.1, .08], [.5, .25, .2, .2], [.3, -.25, .25, .13]]);
  boru("İnce bağırsak", 0xe0b070, [[.3, -.25, .25, .08], [-.35, -.2, .3, .08], [.2, -.55, .3, .08], [-.3, -.6, .25, .08], [0, -.8, .1, .08]]);
  boru("Kalın bağırsak", 0xc08050, [[0, -.8, .1, .11], [0, -1.15, 0, .15]]);
  organ("İdrar kesesi", 0xd8e0b0, [0, -1.05, .3, .22, .17, .13], .85);
  organ("Kloaka", 0x805040, [0, -1.38, 0, .11, .11, .1]);
  g.scale.setScalar(.95); return g;
}

function kus(mat: Mat) {
  const { g, organ, boru, kabuk, levha, goz } = arac(mat);
  kabuk(0x8a7ab0, [[-1.9, 1.2, 0, .3], [-1.2, .5, 0, .5], [-.3, -.1, 0, 1.15], [.9, -.2, 0, .9], [1.9, 0, 0, .25]]);
  organ("Baş", 0x8a7ab0, [-2.05, 1.55, 0, .55, .5, .42, 0], .2).raycast = () => {};
  boru("Gaga", 0xe0a030, [[-2.5, 1.55, 0, .17], [-3.1, 1.4, 0, .02]]);
  goz(-2.15, 1.65, .38, .14);
  levha("Kanat", 0x7a68a0, [[-.5, .6], [.6, 1.9], [2.2, 2.1], [1.5, 1.4], [1.9, 1.3], [.8, .4]], -.75);
  levha("Kuyruk tüyleri", 0x6a5890, [[1.7, .15], [3.1, .55], [2.9, -.05], [1.8, -.15]]);
  for (const z of [-.35, .35]) boru("Bacak", 0xd89038, [[.4, -1, z, .14], [.7, -1.7, z, .07], [.45, -2.3, z, .06], [0, -2.4, z, .03]]);
  organ("Beyin", 0xe6b8b0, [-1.95, 1.8, 0, .3, .22, .22, .18]);
  boru("Soluk borusu", 0x9ac0d8, [[-2.35, 1.4, 0, .07], [-1.6, .95, .1, .07], [-1, .35, .1, .07], [-.7, .2, 0, .07]]);
  organ("Sirinks (ses organı)", 0x4a80b0, [-.7, .2, 0, .11, .11, .1]);
  organ("Akciğer", 0xe58a90, [-.1, .45, -.1, .45, .22, .25, .2]);
  organ("Ön hava keseleri", 0xa8d8f0, [-.65, -.05, -.15, .35, .4, .3], .45);
  organ("Arka hava keseleri", 0xa8d8f0, [.9, .15, -.15, .6, .45, .3], .45);
  boru("Yemek borusu", 0xd8a070, [[-2.4, 1.35, -.1, .08], [-1.6, .65, -.1, .08], [-1.15, .05, 0, .09]]);
  organ("Kursak", 0xe8b878, [-1.15, -.05, .1, .27, .3, .23]);
  boru("Bezli mide (proventrikulus)", 0xd8804a, [[-1.05, -.2, 0, .08], [-.3, -.15, 0, .14], [.2, -.4, 0, .1]]);
  organ("Taşlık", 0xa85a40, [.35, -.55, .05, .3, .28, .24]);
  organ("Kalp (4 odacıklı)", 0xc23a30, [-.45, -.4, .15, .2, .27, .18]);
  organ("Karaciğer", 0x8c4a28, [-.2, -.7, .15, .4, .23, .25, .1]);
  boru("İnce bağırsak", 0xe0b070, [[.35, -.55, 0, .07], [.7, -.9, .2, .07], [1, -.4, .2, .07], [.8, -.7, -.1, .07], [1.25, -.55, 0, .07], [1.55, -.25, 0, .07]]);
  for (const z of [-.18, .18]) boru("Körbağırsak (seka)", 0xc08050, [[1.35, -.45, z, .06], [.85, -.35, z, .05]]);
  boru("Böbrek", 0x8a3a30, [[.4, .15, .1, .07], [.9, .12, .1, .12], [1.35, .05, .1, .06]]);
  organ("Kloaka", 0x805040, [1.75, -.15, 0, .15, .13, .12]);
  return g;
}

function memeli(mat: Mat) {
  const { g, organ, boru, kabuk, goz } = arac(mat);
  kabuk(0xb09070, [[-2.1, .6, 0, .35], [-1.5, .35, 0, .65], [-.3, 0, 0, 1.15], [1.1, 0, 0, 1.15], [2.1, .1, 0, .4]]);
  organ("Baş", 0xb09070, [-2.4, .8, 0, .65, .5, .45, 0], .2).raycast = () => {};
  goz(-2.55, .95, .42, .11);
  for (const z of [-.25, .25]) organ("Kulak", 0xc8a080, [-2.1, 1.35, z, .17, .3, .07]);
  for (const z of [-.5, .5]) for (const x of [-.9, 1.5]) boru("Bacak", 0xb09070, [[x, -.7, z, .24], [x + .15, -1.4, z, .13], [x - .15, -1.8, z, .09]]);
  boru("Kuyruk", 0xc8a080, [[2.15, .1, 0, .12], [2.9, -.1, 0, .07], [3.3, .4, 0, .03]]);
  organ("Beyin", 0xe6b8b0, [-2.25, 1, 0, .33, .22, .25, .2]);
  boru("Omurilik", 0xe8d890, [[-1.95, .95, 0, .06], [-.8, .85, 0, .06], [1, .95, 0, .05], [2.1, .3, 0, .03]]);
  boru("Soluk borusu", 0x9ac0d8, [[-2.4, .55, .1, .07], [-1.6, .25, .1, .07], [-.95, .2, 0, .07]]);
  organ("Akciğer", 0xe58a90, [-.65, .3, -.15, .45, .4, .3, .15]);
  organ("Kalp (4 odacıklı)", 0xc23a30, [-.7, -.25, .2, .22, .28, .2]);
  boru("Diyafram", 0xd86868, [[-.12, .85, 0, .03], [-.28, .2, 0, .06], [-.02, -.9, 0, .03]], 1, 7);
  organ("Karaciğer", 0x8c4a28, [.18, -.25, .1, .25, .5, .35, .1]);
  boru("Mide", 0xd8945a, [[.25, .25, 0, .09], [.65, .15, .15, .26], [.65, -.25, .2, .12]]);
  organ("Dalak", 0x70304a, [.9, .3, .3, .25, .09, .08]); organ("Pankreas", 0xf0c468, [.75, -.08, -.1, .3, .08, .12, .4]);
  organ("Böbrek", 0x8a3a30, [.9, .6, -.2, .24, .14, .14, 0]);
  boru("İnce bağırsak", 0xe0b070, [[.65, -.25, .2, .08], [1, -.5, .3, .08], [.7, -.75, 0, .08], [1.15, -.8, .3, .08], [1.35, -.35, .2, .08], [1.5, -.7, 0, .08]]);
  organ("Körbağırsak (çekum)", 0xa87850, [1.65, -.6, .15, .28, .17, .17]);
  boru("Kalın bağırsak", 0xc08050, [[1.65, -.6, 0, .13], [1.4, .15, -.1, .13], [1.8, .15, 0, .11], [2.15, -.05, 0, .08]]);
  organ("İdrar kesesi", 0xd8e0b0, [1.8, -.4, .1, .18, .16, .14], .85);
  g.position.x = -.2; return g;
}

function bocek(mat: Mat) {
  const { g, organ, boru, kabuk, levha, goz } = arac(mat);
  organ("Baş", 0x9a8a30, [-2.2, .15, 0, .5, .6, .4, 0], .25).raycast = () => {};
  kabuk(0x7a9a30, [[-1.75, .15, 0, .35], [-1.1, .15, 0, .65], [-.25, .1, 0, .5]], .7);
  kabuk(0xa89a30, [[-.25, .05, 0, .45], [.8, 0, 0, .68], [2, -.05, 0, .52], [2.9, -.1, 0, .08]], .7);
  goz(-2.35, .35, .36, .22);
  for (const z of [-.15, .15]) boru("Anten", 0x5a4a20, [[-2.4, .65, z, .04], [-2.9, 1.5, z * 3, .025], [-2.5, 2, z * 4, .015]]);
  for (const z of [-.4, .4]) [-1.5, -1, -.45].forEach((x, i) => boru("Bacak", 0x6a7a20, [[x, -.35, z, .1], [x + (i - 1) * .6, -.9 + (i === 2 ? 1 : 0), z * 2, .08], [x + (i - 1) * .9, -1.8, z * 2.4, .04], [x + (i - 1) * .9 + .3, -1.9, z * 2.4, .02]]));
  levha("Ön kanat", 0xb0c070, [[-1.3, .7], [1, 1.75], [3, 1.15], [1.4, .8]], -.3); levha("Arka kanat", 0xd8e8e0, [[-.8, .7], [.5, 2.2], [2.2, 1.9], [.6, .8]], -.55);
  organ("Beyin", 0xe6b8b0, [-2.15, .45, 0, .24, .18, .18, .2]);
  boru("Sinir kordonu (karında)", 0xe8d890, [[-2.15, .35, 0, .04], [-2, -.3, 0, .04], [-.8, -.4, 0, .04], [2.2, -.45, 0, .03]]);
  for (const x of [-1.5, -1, -.45, .3, 1, 1.7]) organ("Sinir düğümü (gangliyon)", 0xf0c030, [x, -.41, 0, .1, .08, .08]);
  boru("Kalp (sırt damarı)", 0xc23a30, [[-2, .55, 0, .035], [-.5, .6, 0, .045], [.6, .5, 0, .09], [1.5, .45, 0, .08], [2.3, .3, 0, .06]]);
  boru("Yemek borusu", 0xd8a070, [[-2.4, -.25, 0, .09], [-2, .1, 0, .08], [-1.5, .1, 0, .08]]);
  organ("Kursak", 0xe8b878, [-1.05, .1, 0, .48, .27, .24]);
  boru("Orta bağırsak", 0xd8804a, [[-.6, .08, 0, .11], [.2, 0, 0, .21], [.9, -.05, 0, .14]]);
  for (const y of [.25, -.15]) boru("Mide körbağırsakları", 0xe09a50, [[-.5, .08, .1, .07], [-.1, y, .25, .05]]);
  boru("Arka bağırsak", 0xc08050, [[.9, -.05, 0, .13], [1.5, -.2, 0, .1], [2.1, 0, 0, .15], [2.8, -.1, 0, .06]]);
  for (let i = 0; i < 6; i++) { const a = i * 1.05; boru("Malpighi tüpleri", 0x9ab040, [[.9, -.05, 0, .022], [1.3, Math.sin(a) * .35, Math.cos(a) * .25, .02], [1.8, Math.sin(a + 1) * .4, Math.cos(a + 1) * .25, .012]]); }
  boru("Trake", 0xe8f4fa, [[-1.5, -.1, .3, .025], [-.2, .25, .32, .03], [1, .2, .35, .03], [2.3, .05, .25, .02]]);
  for (const x of [-.9, -.2, .5, 1.2, 1.9]) { boru("Trake", 0xe8f4fa, [[x, .2, .33, .018], [x + .05, -.2, .4, .012]]); organ("Stigma (solunum deliği)", 0x403018, [x + .05, -.2, .42, .06, .08, .03]); }
  return g;
}

export const zooloji: Record<string, (mat: Mat) => THREE.Group> = { balik, kurbaga, kus, memeli, bocek };
