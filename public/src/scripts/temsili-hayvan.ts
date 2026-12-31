// Lisanslı GLB'si olmayan türler için BiyoMercek'in kendi temsili modelleri (ölçüler yaklaşıktır)
import * as THREE from "three";

type N = [number, number, number]; // [z (ileri), y, yarıçap]
type Tur = { renk: number; govde: N[]; boyun: N[]; kuyruk: N[]; bacak: number; kalin: number; ara: number; kulak?: number; hortum?: N[]; dis?: number; boynuz?: [number, number][]; catal?: boolean; tuy?: number; cizgi?: boolean; yele?: boolean };
const at = (r: number, o: Partial<Tur> = {}): Tur => ({ renk: r, govde: [[-1, 1.5, .3], [-.6, 1.55, .55], [.1, 1.5, .5], [.7, 1.6, .52], [1, 1.6, .3]], boyun: [[.8, 1.7, .32], [1.25, 2.1, .2], [1.5, 2.35, .22], [1.95, 2.1, .09]], kuyruk: [[-1.1, 1.65, .09], [-1.45, 1.4, .1], [-1.6, .9, .03]], bacak: 1.3, kalin: .17, ara: .32, kulak: .16, ...o });
const fil = (r: number, o: Partial<Tur> = {}): Tur => at(r, { govde: [[-1.1, 1.8, .45], [-.7, 1.85, .85], [0, 2, .9], [.7, 2.15, .85], [1, 2.1, .5]], boyun: [[.9, 2.3, .6], [1.4, 2.6, .55], [1.75, 2.3, .4]], hortum: [[1.75, 2.2, .3], [2.15, 1.5, .18], [2.2, .8, .13], [2.45, .45, .09]], kuyruk: [[-1.4, 2, .1], [-1.65, 1.3, .05]], bacak: 1.45, kalin: .32, ara: .5, kulak: .45, dis: 1, ...o });
const gergedan = (r: number, o: Partial<Tur> = {}): Tur => at(r, { govde: [[-1.1, 1.3, .4], [-.6, 1.35, .7], [.2, 1.3, .68], [.8, 1.55, .72], [1.1, 1.4, .45]], boyun: [[1, 1.4, .5], [1.5, 1.2, .34], [2.1, .8, .22]], bacak: .9, kalin: .25, ara: .45, ...o });
const kedi = (r: number, o: Partial<Tur> = {}): Tur => at(r, { govde: [[-1, 1.1, .28], [-.6, 1.15, .42], [.1, 1.05, .38], [.7, 1.2, .48], [1, 1.2, .3]], boyun: [[.9, 1.35, .3], [1.3, 1.6, .26], [1.55, 1.6, .31], [1.9, 1.48, .14]], kuyruk: [[-1.1, 1.2, .1], [-1.6, .95, .08], [-2.1, 1.1, .05]], bacak: .95, kalin: .17, ara: .3, kulak: .13, ...o });

const TURLER: Record<string, Tur> = {
  postosuchus: kedi(0x6f6a3e, { boyun: [[.9, 1.3, .34], [1.4, 1.55, .26], [1.8, 1.55, .32], [2.5, 1.35, .13]], kuyruk: [[-1.1, 1.15, .28], [-2.1, .9, .16], [-3.2, .75, .02]], kulak: 0, cizgi: true }),
  hyracotherium: at(0x8a6a48, { boyun: [[.8, 1.65, .32], [1.2, 1.9, .2], [1.45, 1.95, .22], [1.8, 1.8, .09]], bacak: 1, kalin: .11, cizgi: true }),
  uintatherium: gergedan(0x75685a, { boynuz: [[1.95, .25], [1.65, .3], [1.3, .25]], dis: .35 }),
  gomphotherium: fil(0x776b5f, { kulak: .35, dis: .8 }),
  hipparion: at(0xa4763f, { yele: true }),
  machairodus: kedi(0xb08a4e, { dis: .42, cizgi: true, kuyruk: [[-1.1, 1.2, .09], [-1.5, 1, .06]] }),
  "ursus-spelaeus": gergedan(0x5a4232, { govde: [[-1, 1.3, .45], [-.5, 1.4, .7], [.2, 1.4, .62], [.7, 1.65, .68], [1, 1.5, .45]], boyun: [[.9, 1.6, .45], [1.4, 1.7, .36], [1.65, 1.65, .37], [2.05, 1.45, .16]], kulak: .17, tuy: .13, kuyruk: [[-1.1, 1.35, .14], [-1.3, 1.2, .05]] }),
  mammuthus: fil(0x6b4429, { dis: 1.7, tuy: .34, kulak: .2 }),
  coelodonta: gergedan(0x7a5236, { boynuz: [[2.05, .95], [1.65, .4]], tuy: .24, kulak: .16 }),
  "bison-priscus": gergedan(0x58391f, { govde: [[-1, 1.4, .3], [-.6, 1.4, .48], [.1, 1.45, .55], [.7, 1.8, .8], [1.05, 1.6, .5]], boyun: [[1, 1.6, .55], [1.5, 1.4, .4], [1.9, .95, .17]], bacak: 1, kalin: .16, catal: true, tuy: .2, kulak: .15 }),
  "panthera-spelaea": kedi(0xc2a070),
};

type P = { a: THREE.Vector3; b: THREE.Vector3; ra: number; rb: number; renk: THREE.Color; kemik: number };
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const uzaklik = (p: P, q: THREE.Vector3) => {
  const x = p.b.x - p.a.x, y = p.b.y - p.a.y, z = p.b.z - p.a.z;
  const t = Math.max(0, Math.min(1, ((q.x - p.a.x) * x + (q.y - p.a.y) * y + (q.z - p.a.z) * z) / (x * x + y * y + z * z || 1)));
  return Math.hypot(q.x - p.a.x - x * t, q.y - p.a.y - y * t, q.z - p.a.z - z * t) - (p.ra + (p.rb - p.ra) * t);
};

// Bütün gövde parçalarını tek, boşluksuz bir deriye kaynaştırır ve kemiklere ağırlıklar
function deriOr(P: P[], cizgi: boolean, ince = 0) {
  const k = .11, min = V(9, 9, 9), max = V(-9, -9, -9);
  for (const p of P) for (const [c, r] of [[p.a, p.ra], [p.b, p.rb]] as const) { min.min(V(c.x - r, c.y - r, c.z - r)); max.max(V(c.x + r, c.y + r, c.z + r)); }
  min.subScalar(.2); max.addScalar(.2);
  const h = ince || Math.max(.045, (max.z - min.z) / 110), n = [0, 1, 2].map((i) => Math.ceil((max.getComponent(i) - min.getComponent(i)) / h) + 1);
  const adim = [1, n[0], n[0] * n[1]], f = new Float32Array(n[0] * n[1] * n[2]), q = new THREE.Vector3();
  for (let z = 0, i = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++, i++) {
    q.set(min.x + x * h, min.y + y * h, min.z + z * h);
    let d = 9;
    for (const p of P) { const e = uzaklik(p, q), m = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - m * m * k * .25; }
    f[i] = d;
  }
  const poz: number[] = [], col: number[] = [], kemik: number[] = [], agir: number[] = [], idx: number[] = [], no = new Int32Array(f.length).fill(-1), c = new THREE.Color();
  for (let z = 0; z < n[2] - 1; z++) for (let y = 0; y < n[1] - 1; y++) for (let x = 0; x < n[0] - 1; x++) {
    const i = x + y * adim[1] + z * adim[2];
    let sx = 0, sy = 0, sz = 0, say = 0;
    for (let e = 0; e < 3; e++) for (let j = 0; j < 4; j++) {
      const u = (e + 1) % 3, w = (e + 2) % 3, a = i + (j & 1) * adim[u] + (j >> 1) * adim[w], b = a + adim[e];
      if (f[a] < 0 === f[b] < 0) continue;
      const o = [0, 0, 0]; o[u] = j & 1; o[w] = j >> 1; o[e] = f[a] / (f[a] - f[b]);
      sx += o[0]; sy += o[1]; sz += o[2]; say++;
    }
    if (!say) continue;
    q.set(min.x + (x + sx / say) * h, min.y + (y + sy / say) * h, min.z + (z + sz / say) * h);
    no[i] = poz.length / 3; poz.push(q.x, q.y, q.z);
    const w = new Map<number, number>(); let en = P[0], ed = 9;
    for (const p of P) { const d = uzaklik(p, q); if (d < ed) { ed = d; en = p; } w.set(p.kemik, Math.max(w.get(p.kemik) ?? 0, Math.exp(-Math.max(d, 0) / .07))); }
    const ilk = [...w].sort((m, r) => r[1] - m[1]).slice(0, 4), t = ilk.reduce((m, r) => m + r[1], 0);
    for (let j = 0; j < 4; j++) { kemik.push(ilk[j]?.[0] ?? 0); agir.push((ilk[j]?.[1] ?? 0) / t); }
    c.copy(en.renk).multiplyScalar(.94 + .07 * Math.sin(q.x * 5.3 + q.y * 3.1) * Math.sin(q.z * 4.7 - q.y * 6.2) + .08 * (Math.abs(Math.sin(q.x * 91.7 + q.y * 47.3 + q.z * 63.1) * 437.5) % 1));
    if (cizgi && Math.sin(q.z * 12 + Math.sin(q.y * 5)) > .65 && q.y > 1.1) c.multiplyScalar(.62);
    col.push(c.r, c.g, c.b);
  }
  for (let z = 1; z < n[2] - 1; z++) for (let y = 1; y < n[1] - 1; y++) for (let x = 1; x < n[0] - 1; x++) {
    const i = x + y * adim[1] + z * adim[2];
    for (let e = 0; e < 3; e++) {
      const ic = f[i] < 0;
      if (ic === f[i + adim[e]] < 0) continue;
      const u = adim[(e + 1) % 3], w = adim[(e + 2) % 3], [a, b, cc, d] = [no[i - u - w], no[i - w], no[i], no[i - u]];
      if (ic) idx.push(a, b, cc, a, cc, d); else idx.push(a, cc, b, a, d, cc);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(poz, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(kemik, 4)); g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(agir, 4));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

export function temsiliHayvan(id: string, boy: number) {
  const insan = id === "neanderthalensis", t = TURLER[id];
  if (!t && !insan) return null;
  const model = new THREE.Group(), P: P[] = [], kemikler: THREE.Bone[] = [], yerler: THREE.Vector3[] = [];
  const kemik = (ad: string, yer: THREE.Vector3, ana = 0) => {
    const b = new THREE.Bone(); b.name = ad; b.position.copy(yer); if (kemikler.length) { b.position.sub(yerler[ana]); kemikler[ana].add(b); } else model.add(b);
    kemikler.push(b); yerler.push(yer); return kemikler.length - 1;
  };
  // eklem noktaları [x, y, z, yarıçap] boyunca deri parçası
  const uzuv = (n: number[][], renk: number, no: number | number[] = 0) => n.slice(1).forEach((q, i) => P.push({ a: V(n[i][0], n[i][1], n[i][2]), b: V(q[0], q[1], q[2]), ra: n[i][3], rb: q[3], renk: new THREE.Color(renk), kemik: Array.isArray(no) ? no[i] : no }));
  // sert parçalar (diş, boynuz, göz, kulak) ilgili kemiğe takılır
  const tak = (geo: THREE.BufferGeometry, renk: number, no: number, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: renk, roughness: .45 }));
    o.position.set(x, y, z).sub(yerler[no]); o.castShadow = true; kemikler[no].add(o); return o;
  };
  const sivri = (n: number[][], renk: number, no: number) => {
    const egri = new THREE.CatmullRomCurve3(n.map((q) => V(q[0], q[1], q[2]).sub(yerler[no])));
    n.forEach((q, i) => { if (i) tak(new THREE.CylinderGeometry(Math.max(q[3], .008), n[i - 1][3], 1, 10), renk, no); });
    const parcalar = kemikler[no].children.slice(-(n.length - 1)) as THREE.Mesh[];
    parcalar.forEach((o, i) => { const a = egri.points[i], b = egri.points[i + 1], y = b.clone().sub(a); o.position.copy(a).addScaledVector(y, .5); o.scale.y = y.length() * 1.08; o.quaternion.setFromUnitVectors(V(0, 1, 0), y.normalize()); });
  };
  kemik("kok", V(0, 0, 0));
  const bacaklar: { ust: number; alt: number; faz: number; on: boolean }[] = [];
  const bacak = (ad: string, kalca: THREE.Vector3, diz: THREE.Vector3, faz: number, on: boolean, ana = 0) => { const u = kemik(ad + "u", kalca, ana); bacaklar.push({ ust: u, alt: kemik(ad + "a", diz, u), faz, on }); return bacaklar[bacaklar.length - 1]; };
  let bas = 0, kuyruk = 0;
  const goz = (x: number, y: number, z: number, r: number) => { for (const s of [-1, 1]) tak(new THREE.SphereGeometry(r, 14, 10), 0x140b06, bas, s * x, y, z); };

  if (insan) {
    const ten = 0xb98a66, post = 0x5e4630;
    uzuv([[0, 1.75, 0, .24], [0, 2.1, .01, .3], [0, 2.55, .03, .4], [0, 2.8, .03, .2]], ten);
    uzuv([[0, 1.6, 0, .28], [0, 2, .02, .34]], post);
    bas = kemik("bas", V(0, 2.85, .03));
    uzuv([[0, 2.75, .02, .17], [0, 3.05, .06, .15], [0, 3.22, .04, .28]], ten, [0, bas]);
    uzuv([[0, 3.2, -.14, .2], [0, 3.24, .14, .23]], ten, bas);
    uzuv([[-.15, 3.23, .27, .06], [.15, 3.23, .27, .06]], ten, bas);
    uzuv([[0, 3.18, .3, .06], [0, 3.05, .39, .06]], ten, bas);
    uzuv([[0, 3.42, -.1, .2], [0, 3.25, -.25, .2], [0, 2.95, -.18, .12]], post, bas);
    uzuv([[0, 2.98, .18, .1], [0, 2.86, .22, .09]], post, bas);
    goz(.1, 3.17, .36, .03);
    // tıknaz yapı: göğüs, omuz, kalça, baldır; belirgin kaş kemeri, geniş burun, kulak
    for (const s of [-1, 1]) {
      uzuv([[s * .06, 2.52, .2, .2], [s * .27, 2.55, .17, .19]], ten);
      uzuv([[s * .14, 1.68, -.14, .2], [s * .2, 1.6, -.1, .17]], post);
      uzuv([[s * .04, 3.27, .31, .045], [s * .19, 3.26, .25, .04]], ten, bas);
      uzuv([[s * .28, 3.2, .02, .06], [s * .29, 3.1, .03, .04]], ten, bas);
      tak(new THREE.SphereGeometry(.035, 8, 6), 0x3a2416, bas, s * .1, 3.225, .355).scale.set(1.5, .4, .7);
    }
    tak(new THREE.CapsuleGeometry(.014, .11, 4, 8), 0x7a4a3c, bas, 0, 2.945, .335).rotation.z = Math.PI / 2;
    for (const s of [-1, 1]) {
      const b = bacak("b" + s, V(s * .2, 1.75, 0), V(s * .23, 1, .03), s > 0 ? 0 : Math.PI, false);
      uzuv([[s * .23, .88, -.05, .14], [s * .24, .6, -.04, .11]], ten, b.alt);
      uzuv([[s * .2, 1.75, 0, .21], [s * .23, 1, .05, .13], [s * .25, .14, -.02, .09]], ten, [b.ust, b.alt]);
      uzuv([[s * .25, .1, -.06, .09], [s * .25, .08, .34, .07]], ten, b.alt);
      const kol = bacak("k" + s, V(s * .4, 2.6, 0), V(s * .58, 1.98, -.02), s > 0 ? Math.PI : 0, true);
      uzuv([[s * .3, 2.6, 0, .18], [s * .58, 1.98, -.02, .11], [s * .65, 1.38, .08, .07], [s * .66, 1.2, .1, .08]], ten, [kol.ust, kol.alt, kol.alt]);
      for (let j = 0; j < 4; j++) sivri([[s * .66, 1.18, .04 + j * .045, .024], [s * .66, 1.03, .06 + j * .05, .02], [s * .63, .96, .08 + j * .05, .012]], ten, kol.alt);
      sivri([[s * .61, 1.22, .17, .03], [s * .57, 1.1, .23, .018]], ten, kol.alt);
      if (s > 0) { // ahşap mızrak
        sivri([[.7, .12, .2, .028], [.68, 1.3, .2, .032], [.66, 3.5, .2, .024]], 0x6b4a2a, kol.alt);
        sivri([[.66, 3.48, .2, .055], [.66, 3.75, .2, .002]], 0x8d8a82, kol.alt);
      }
    }
  } else {
    const g = (n: N[]) => n.map(([z, y, r]) => [0, y, z, r]);
    uzuv(g(t.govde), t.renk);
    bas = kemik("bas", V(0, t.boyun[0][1], t.boyun[0][0]));
    uzuv(g(t.boyun), t.renk, [0, ...t.boyun.slice(2).map(() => bas)]);
    kuyruk = kemik("kuyruk", V(0, t.kuyruk[0][1], t.kuyruk[0][0]));
    uzuv([[0, t.govde[1][1], t.govde[1][0], .12], ...g(t.kuyruk)], t.renk, [0, ...t.kuyruk.slice(1).map(() => kuyruk)]);
    for (const s of [-1, 1]) for (const on of [true, false]) {
      const p = t.govde[on ? 3 : 1], x = s * t.ara, z = p[0], y = t.bacak, k = t.kalin, d = on ? .05 : -.18;
      const b = bacak(`${s}${on}`, V(x * .8, p[1] - .15, z), V(x, y * .6, z + (on ? -.02 : .06)), (s > 0) === on ? 0 : Math.PI, on);
      uzuv([[x * .6, p[1], z, k * 1.8], [x, y * .62, z + (on ? 0 : .07), k], [x, y * .32, z + d, k * .72], [x, .13, z + d * .4, k * .7], [x, .09, z + d * .4 + .14, k * .72]], t.renk, [b.ust, b.alt, b.alt, b.alt]);
    }
    const uc = t.boyun[t.boyun.length - 1], kafa = t.boyun[t.boyun.length - 2];
    goz(kafa[2] * .93, kafa[1] + kafa[2] * .22, kafa[0] + kafa[2] * .3, .05);
    if (t.hortum) uzuv(g(t.hortum), t.renk, bas);
    for (const s of [-1, 1]) {
      if (t.kulak) {
        const e = tak(new THREE.SphereGeometry(t.kulak, 20, 14), t.renk, bas, s * (kafa[2] * (t.hortum ? 1 : .7)), kafa[1] + (t.hortum ? 0 : kafa[2] * .85 + t.kulak * .2), kafa[0] - .1);
        e.scale.set(t.hortum ? .22 : .65, t.hortum ? 1.2 : 1.15, t.hortum ? .9 : .32);
      }
      if (t.dis && t.hortum) sivri([[s * .25, 2.05, 1.8, .11], [s * .36, 1.4, 1.95 + t.dis * .45, .085], [s * .46, 1.1, 2.2 + t.dis * .8, .055], [s * .25, 1.1 + t.dis * .45, 2.35 + t.dis * .8, .008]], 0xeee3c4, bas);
      else if (t.dis) sivri([[s * uc[2] * .7, uc[1], uc[0] - .12, .05], [s * uc[2] * .9, uc[1] - t.dis * .6, uc[0] - .07, .035], [s * uc[2] * .8, uc[1] - t.dis, uc[0] - .17, .005]], 0xeee3c4, bas);
      if (t.catal) sivri([[s * .2, kafa[1] + .25, kafa[0], .1], [s * .7, kafa[1] + .35, kafa[0], .07], [s * .85, kafa[1] + .75, kafa[0] + .1, .005]], 0x2b2118, bas);
    }
    t.boynuz?.forEach(([z, boyu]) => {
      const y = uc[1] + (uc[0] - z) * .5 + .08;
      for (const x of id === "uintatherium" ? [-.17, .17] : [0]) sivri([[x, y, z, .12], [x, y + boyu * .6, z + boyu * .14, .065], [x, y + boyu, z + boyu * .06, .005]], 0x5a4a38, bas);
    });
    if (t.yele) uzuv([[0, t.boyun[0][1] + .28, t.boyun[0][0], .05], [0, t.boyun[1][1] + .2, t.boyun[1][0] - .08, .07], [0, t.boyun[2][1] + .22, t.boyun[2][0] - .05, .05]], 0x3d2814, bas);
  }

  const deri = new THREE.SkinnedMesh(deriOr(P, !!t?.cizgi, insan ? .028 : 0), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 }));
  deri.castShadow = deri.receiveShadow = true; deri.frustumCulled = false; model.add(deri);
  model.updateMatrixWorld(true);
  deri.bind(new THREE.Skeleton(kemikler));
  if (insan) {
    // saç, sakal ve bele sarılı post: ince lifler
    const lif = (n: number, renk: number, no: number, boyu: number, yer: (u: number, a: number) => [number, number, number]) => {
      const m = new THREE.InstancedMesh(new THREE.ConeGeometry(.012, 1, 3).translate(0, -.5, 0), new THREE.MeshStandardMaterial({ color: renk, roughness: .9 }), n), o = new THREE.Object3D();
      for (let i = 0; i < n; i++) {
        const u = (i * .618034) % 1, a = ((i * .754877) % 1) * Math.PI * 2, [x, y, z] = yer(u, a);
        o.position.set(x, y, z).sub(yerler[no]); o.rotation.set(Math.sin(i * 7) * .25, 0, Math.sin(i * 3) * .25 + Math.sin(a) * .2);
        o.scale.set(1, boyu * (.6 + ((i * .41) % 1) * .8), 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      }
      m.castShadow = true; kemikler[no].add(m);
    };
    lif(1100, 0x2e1d10, bas, .24, (u, a) => { const x = Math.sin(a) * .29 * Math.sqrt(u), z = -.04 + Math.cos(a) * .3 * Math.sqrt(u); return [x, 3.25 + Math.sqrt(Math.max(0, .09 - x * x - (z + .04) ** 2)), z > .2 ? .2 : z]; });
    lif(380, 0x3a2615, bas, .16, (u, a) => [Math.sin(a) * .17, 2.9 + u * .1, .24 + Math.cos(a) * .07]);
    lif(1500, 0x6a4c2e, 0, .26, (u, a) => [Math.sin(a) * .43, 1.62 + u * .42, Math.cos(a) * .37]);
  }
  if (t?.tuy) {
    const n = 2600, kil = new THREE.InstancedMesh(new THREE.ConeGeometry(.016, 1, 4).translate(0, -.5, 0), new THREE.MeshStandardMaterial({ color: t.renk, roughness: .95 }), n), o = new THREE.Object3D();
    const egri = new THREE.CatmullRomCurve3(t.govde.map(([z, y]) => V(0, y, z)));
    for (let i = 0; i < n; i++) {
      const u = .05 + .9 * ((i * .618034) % 1), a = ((i * .754877) % 1) * Math.PI * 2, f = u * (t.govde.length - 1), k = Math.floor(f), r = THREE.MathUtils.lerp(t.govde[k][2], t.govde[k + 1][2], f - k), q = egri.getPoint(u);
      o.position.set(Math.sin(a) * r * 1.02, q.y + Math.cos(a) * r * 1.02, q.z);
      o.rotation.set(.3 + Math.sin(i) * .15, 0, Math.sin(a) * .5);
      o.scale.set(1, t.tuy * (.6 + ((i * .41) % 1)) * (Math.cos(a) < 0 ? 1.3 : .6), 1); o.updateMatrix(); kil.setMatrixAt(i, o.matrix);
    }
    kil.castShadow = true; model.add(kil);
  }

  // Yürüyüş: çapraz bacaklar birlikte; diz yalnızca ayak havadayken bükülür
  const SURE = 1.6, AN = 17, zaman = Array.from({ length: AN }, (_, i) => (i / (AN - 1)) * SURE), X = V(1, 0, 0), Y = V(0, 1, 0);
  const iz = (no: number, eksen: THREE.Vector3, aci: (faz: number) => number) => new THREE.QuaternionKeyframeTrack(`${kemikler[no].name}.quaternion`, zaman, zaman.flatMap((z) => new THREE.Quaternion().setFromAxisAngle(eksen, aci((z / SURE) * Math.PI * 2)).toArray()));
  const acik = insan ? .42 : .3;
  const yuru = new THREE.AnimationClip("Walk", SURE, [
    ...bacaklar.flatMap((b) => [
      iz(b.ust, X, (f) => Math.sin(f + b.faz) * (insan && b.on ? .3 : acik)),
      iz(b.alt, X, (f) => (insan && b.on ? -.25 : (insan ? 1 : b.on ? 1 : -.7) * Math.max(0, -Math.cos(f + b.faz)) * .7)),
    ]),
    iz(bas, X, (f) => Math.sin(f * 2) * .03),
    ...(kuyruk ? [iz(kuyruk, Y, (f) => Math.sin(f) * .25)] : []),
  ]);
  const dur = new THREE.AnimationClip("Idle", SURE * 4, [iz(bas, X, (f) => Math.sin(f) * .08), ...(kuyruk ? [iz(kuyruk, Y, (f) => Math.sin(f) * .3)] : []), ...bacaklar.flatMap((b) => [iz(b.ust, X, () => 0), iz(b.alt, X, () => 0)])]);
  dur.tracks.forEach((tr) => tr.scale(4));

  const olcu = new THREE.Box3().setFromObject(model).getSize(V(0, 0, 0));
  const olcek = boy / (insan ? olcu.y : olcu.z);
  model.scale.setScalar(olcek);
  model.position.y = -new THREE.Box3().setFromObject(model).min.y;
  const hiz = (4 * (insan ? 1.65 : t.bacak) * Math.sin(acik) * olcek) / SURE;
  return { model, yuru, dur, hiz };
}
