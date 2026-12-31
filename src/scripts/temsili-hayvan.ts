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

// Değişen kalınlıkta, pürüzsüz bir gövde parçası (uçları yuvarlak)
function govde(n: THREE.Vector3[], r: number[], renk: number, cizgi = false) {
  const egri = new THREE.CatmullRomCurve3(n), B = 48, S = 24, poz: number[] = [], col: number[] = [], idx: number[] = [], temel = new THREE.Color(renk), c = new THREE.Color();
  const cati = egri.computeFrenetFrames(B);
  for (let i = 0; i <= B; i++) {
    const u = i / B, f = u * (r.length - 1), a = Math.floor(f), b = Math.min(a + 1, r.length - 1);
    const uc = Math.min(1, Math.sqrt(Math.min(u, 1 - u) * 14 + .02)), yari = THREE.MathUtils.lerp(r[a], r[b], f - a) * uc, q = egri.getPointAt(u);
    for (let j = 0; j <= S; j++) {
      const g = (j / S) * Math.PI * 2, y = q.clone().addScaledVector(cati.normals[i], Math.cos(g) * yari).addScaledVector(cati.binormals[i], Math.sin(g) * yari);
      poz.push(y.x, y.y, y.z);
      c.copy(temel).multiplyScalar(.92 + .13 * Math.sin(y.x * 23 + y.z * 17) * Math.sin(y.y * 29 + y.z * 11));
      if (cizgi && Math.sin(y.z * 13) > .6 && y.y > q.y) c.multiplyScalar(.6);
      if (y.y < q.y - yari * .55) c.lerp(new THREE.Color(0xd8c4a0), .25); // karın
      col.push(c.r, c.g, c.b);
      if (i < B && j < S) { const k = i * (S + 1) + j; idx.push(k, k + S + 1, k + 1, k + 1, k + S + 1, k + S + 2); }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(poz, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}

export function temsiliHayvan(id: string, boy: number) {
  const insan = id === "neanderthalensis", t = TURLER[id];
  if (!t && !insan) return null;
  const model = new THREE.Group(), deri = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 });
  const duz = (c: number, r = .5) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const ekle = (geo: THREE.BufferGeometry, m: THREE.Material = deri, ana: THREE.Object3D = model) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; ana.add(o); return o; };
  const parca = (n: N[], renk: number, ana?: THREE.Object3D, cizgi = false, x = 0) => ekle(govde(n.map(([z, y]) => V(x, y, z)), n.map((p) => p[2]), renk, cizgi), deri, ana);
  const uzuv = (p: [number, number, number, number][], renk: number, ana?: THREE.Object3D) => ekle(govde(p.map(([x, y, z]) => V(x, y, z)), p.map((q) => q[3]), renk), deri, ana);
  const bas = new THREE.Group(), kuyruk = new THREE.Group(); bas.name = "bas"; kuyruk.name = "kuyruk"; model.add(bas, kuyruk);
  const goz = (x: number, y: number, z: number, r: number) => { for (const s of [-1, 1]) { ekle(new THREE.SphereGeometry(r, 16, 12), duz(0x1a0f08, .15), bas).position.set(s * x, y, z); } };

  if (insan) {
    const ten = 0xb98a66, post = 0x5e4630;
    uzuv([[0, 1.75, 0, .2], [0, 2.1, .02, .3], [0, 2.55, .04, .4], [0, 2.85, .03, .2]], ten);
    uzuv([[0, 1.55, 0, .22], [0, 1.8, .01, .33], [0, 2.1, .02, .32]], post);
    for (const s of [-1, 1]) {
      uzuv([[s * .2, 1.8, 0, .2], [s * .24, 1, .08, .13], [s * .25, .12, -.02, .09]], ten);
      uzuv([[s * .25, .1, -.08, .09], [s * .25, .07, .35, .07]], ten);
      uzuv([[s * .38, 2.6, 0, .16], [s * .6, 1.95, -.02, .11], [s * .66, 1.35, .12, .07], [s * .66, 1.15, .16, .05]], ten);
    }
    uzuv([[0, 2.75, .02, .17], [0, 3, .08, .14]], ten, bas);
    uzuv([[0, 3.2, -.2, .18], [0, 3.27, .02, .29], [0, 3.17, .24, .2]], ten, bas);
    uzuv([[-.17, 3.22, .27, .05], [0, 3.23, .33, .06], [.17, 3.22, .27, .05]], ten, bas);
    uzuv([[0, 3.18, .32, .06], [0, 3.04, .39, .07]], ten, bas);
    uzuv([[0, 2.95, .15, .12], [0, 2.82, .2, .1]], post, bas);
    uzuv([[0, 3.1, -.24, .2], [0, 3.46, -.05, .24], [0, 3.4, .2, .09]], post, bas);
    goz(.11, 3.15, .31, .035);
  } else {
    parca(t.govde, t.renk, model, t.cizgi);
    parca(t.boyun, t.renk, bas, t.cizgi);
    parca(t.kuyruk, t.renk, kuyruk);
    const omuz = t.govde[3], kalca = t.govde[1];
    for (const s of [-1, 1]) for (const [p, on] of [[omuz, true], [kalca, false]] as const) {
      const x = s * t.ara, z = p[0], y = t.bacak, k = t.kalin, d = on ? .06 : -.16;
      uzuv([[x * .8, p[1], z, k * 1.7], [x, y * .72, z + d * .4, k * 1.15], [x, y * .4, z + d, k * .72], [x, .14, z + d * .3, k * .66], [x, .08, z + d * .3 + .1, k * .85]], t.renk);
    }
    const uc = t.boyun[t.boyun.length - 1], kafa = t.boyun[t.boyun.length - 2];
    goz(kafa[2] * .9, kafa[1] + kafa[2] * .25, kafa[0] + kafa[2] * .35, .055);
    for (const s of [-1, 1]) {
      if (t.kulak) {
        const e = ekle(new THREE.SphereGeometry(t.kulak, 20, 14), duz(t.renk, .9), bas);
        e.position.set(s * (kafa[2] + (t.hortum ? t.kulak * .6 : 0)), kafa[1] + (t.hortum ? 0 : kafa[2] + t.kulak * .4), kafa[0] - .12);
        e.scale.set(t.hortum ? .25 : .7, t.hortum ? 1.25 : 1.3, t.hortum ? .9 : .35);
      }
      if (t.dis) {
        const fildisi = 0xeee3c4;
        if (t.hortum) uzuv([[s * .25, 2, 1.85, .12], [s * .38, 1.3, 1.95 + t.dis * .5, .09], [s * .5, 1.05, 2.2 + t.dis * .8, .06], [s * .25, 1.05 + t.dis * .45, 2.3 + t.dis * .8, .015]], fildisi, bas);
        else uzuv([[s * uc[2] * .9, uc[1], uc[0] - .12, .055], [s * uc[2], uc[1] - t.dis * .6, uc[0] - .08, .04], [s * uc[2] * .9, uc[1] - t.dis, uc[0] - .18, .008]], fildisi, bas);
      }
      if (t.catal) uzuv([[s * .25, kafa[1] + .3, kafa[0], .1], [s * .75, kafa[1] + .35, kafa[0], .07], [s * .9, kafa[1] + .75, kafa[0] + .1, .01]], 0x33291f, bas);
    }
    if (t.hortum) parca(t.hortum, t.renk, bas);
    t.boynuz?.forEach(([z, h], i) => {
      const y = uc[1] + (uc[0] - z) * .55 + .12;
      for (const x of id === "uintatherium" ? [-.18, .18] : [0]) uzuv([[x, y, z, .12 - i * .01], [x, y + h * .6, z + h * .15, .07], [x, y + h, z + h * .08, .012]], 0x5a4a38, bas);
    });
    if (t.yele) for (let i = 0; i < 22; i++) { const u = i / 21; uzuv([[0, 1.95 + u * .62, .85 + u * .65, .045], [0, 2.14 + u * .6, .75 + u * .65, .008]], 0x3d2814, bas); }
    if (t.tuy) {
      // tüyler: gövde yüzeyinden aşağı sarkan binlerce ince lif
      const n = 3200, kil = new THREE.InstancedMesh(new THREE.ConeGeometry(.018, 1, 4).translate(0, -.5, 0), duz(t.renk, .95), n), o = new THREE.Object3D(), egri = new THREE.CatmullRomCurve3(t.govde.map(([z, y]) => V(0, y, z)));
      for (let i = 0; i < n; i++) {
        const u = (i * .618034) % 1, a = ((i * .754877) % 1) * Math.PI * 2, f = u * (t.govde.length - 1), k = Math.floor(f), r = THREE.MathUtils.lerp(t.govde[k][2], t.govde[Math.min(k + 1, t.govde.length - 1)][2], f - k);
        const q = egri.getPoint(u);
        o.position.set(Math.sin(a) * r * .97, q.y + Math.cos(a) * r * .97, q.z);
        o.rotation.set(.25 + Math.sin(i) * .2, 0, Math.sin(a) * .45);
        o.scale.set(1, t.tuy * (.6 + ((i * .41) % 1)) * (Math.cos(a) < 0 ? 1.4 : .7), 1); o.updateMatrix(); kil.setMatrixAt(i, o.matrix);
        kil.setColorAt(i, new THREE.Color().setScalar(.75 + ((i * .37) % 1) * .45));
      }
      kil.castShadow = true; model.add(kil);
    }
  }
  // boyuna ve kuyruğa kendi ekseni çevresinde hafif hareket
  const pivot = (g: THREE.Group, y: number, z: number) => { g.position.set(0, y, z); g.children.forEach((c) => c.position.sub(g.position)); };
  if (!insan) { pivot(bas, t.boyun[0][1], t.boyun[0][0]); pivot(kuyruk, t.kuyruk[0][1], t.kuyruk[0][0]); }
  const salla = (ad: string, eksen: THREE.Vector3, aci: number) => new THREE.QuaternionKeyframeTrack(`${ad}.quaternion`, [0, 2, 4, 6, 8], [0, 1, 0, -.5, 0].flatMap((k) => new THREE.Quaternion().setFromAxisAngle(eksen, k * aci).toArray()));
  const klip = new THREE.AnimationClip("Idle", 8, insan ? [salla("model", V(0, 1, 0), .06)] : [salla("bas", V(1, 0, 0), .09), salla("kuyruk", V(0, 1, 0), .3)]);
  model.name = "model";
  const olcu = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
  model.scale.setScalar(boy / (insan ? olcu.y : olcu.z));
  model.position.y = -new THREE.Box3().setFromObject(model).min.y;
  return { model, klip };
}
