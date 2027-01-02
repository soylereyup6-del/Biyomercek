// Ayrıntılı ama temsilî 3B modeller (ölçekli değil). Mesh adı = seçilebilir parça.
import * as THREE from "three";
import { bilgiler } from "./gercek";
type Mat = (renk: number, saydam?: number) => THREE.Material;
const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
const top = new THREE.SphereGeometry(1, 32, 20), yarim = new THREE.SphereGeometry(1, 64, 40, Math.PI, Math.PI);

export function arac(mat: Mat) {
  const g = new THREE.Group();
  const ek = (ad: string, geo: THREE.BufferGeometry, renk: number, p = V(0, 0), s: number | THREE.Vector3 = 1, o = 1) => {
    const m = new THREE.Mesh(geo, mat(renk, o)); m.name = ad; m.position.copy(p);
    typeof s === "number" ? m.scale.setScalar(s) : m.scale.copy(s); g.add(m); return m;
  };
  const tup = (ad: string, n: THREE.Vector3[], r: number, renk: number, kapali = false) => ek(ad, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n, kapali), 80, r, 10, kapali), renk);
  const cubuk = (ad: string, a: THREE.Vector3, b: THREE.Vector3, r: number, renk: number) => tup(ad, [a, b], r, renk);
  // kesilmiş zar: çanak + kalınlığı gösteren kenar
  const canak = (ad: string, a: number, b: number, c: number, renk: number, t = .09) => {
    ek(ad, yarim, renk, V(0, 0), V(a, b, c)); ek(ad, yarim, renk, V(0, 0), V(a - t, b - t, c - t));
    const s = new THREE.Shape().absellipse(0, 0, a, b, 0, Math.PI * 2, false, 0);
    s.holes.push(new THREE.Path().absellipse(0, 0, a - t, b - t, 0, Math.PI * 2, true, 0));
    ek(ad, new THREE.ShapeGeometry(s, 64), renk);
  };
  const serp = (ad: string, renk: number, n: number, a: number, b: number, k: number, z = -.3) => { for (let i = 0; i < n; i++) { const t = i * 2.4, u = Math.sqrt((i + .5) / n); ek(ad, top, renk, V(Math.cos(t) * u * a, Math.sin(t) * u * b, z - (i % 5) * .06), k); } };
  const halka = (ad: string, x: number, y: number, k: number, renk: number) => tup(ad, Array.from({ length: 10 }, (_, i) => V(x + Math.cos(i * .628) * k * (i % 2 ? 1 : .75), y + Math.sin(i * .628) * k, -.15)), .022, renk, true);
  return { g, ek, tup, cubuk, canak, serp, halka };
}

export const organel3b: Record<string, (mat: Mat) => THREE.Group> = {
  mitokondri(mat) {
    const { g, ek, canak, serp, halka } = arac(mat);
    canak("Dış zar", 2.8, 1.45, 1.15, 0xb5523a, .1); canak("İç zar", 2.55, 1.22, .95, 0xf0a877, .08);
    ek("Matriks", yarim, 0xf6d3b4, V(0, 0), V(2.4, 1.1, .85));
    for (let i = 0; i < 10; i++) {
      const x = -1.9 + i * .42, yon = i % 2 ? 1 : -1, duvar = 1.17 * Math.sqrt(1 - (x / 2.55) ** 2), boy = duvar * (1.25 + (i % 3) * .15), w = .1;
      const y0 = yon * duvar, y1 = y0 - yon * boy, s = new THREE.Shape();
      s.moveTo(x - w, y0); s.bezierCurveTo(x - w - .15, y0 - yon * boy * .4, x + .08 - w, y0 - yon * boy * .65, x - w, y1);
      s.absarc(x, y1, w, Math.PI, 0, yon < 0); s.bezierCurveTo(x + .08 + w, y0 - yon * boy * .65, x - .15 + w, y0 - yon * boy * .4, x + w, y0);
      const d = .5 * Math.sqrt(1 - (x / 2.55) ** 2);
      ek("Krista", new THREE.ExtrudeGeometry(s, { depth: d, bevelThickness: .05, bevelSize: .035, bevelSegments: 4, curveSegments: 20 }), 0xe8875a, V(0, 0, -d));
      for (let k = 1; k < 6; k++) ek("ATP sentaz", top, 0x7a2f55, V(x + w + .06 - Math.sin(k) * .06, y0 - yon * boy * k / 6, .04), .035);
    }
    halka("Mitokondri DNA’sı", .22, .05, .17, 0x6b2a8a); serp("Mitoribozom", 0x7d6a22, 40, 2, .85, .035);
    return g;
  },
  kloroplast(mat) {
    const { g, ek, cubuk, canak, serp, halka } = arac(mat);
    canak("Dış zar", 2.9, 1.65, 1.15, 0x2e6b30, .09); canak("İç zar", 2.68, 1.46, .98, 0x78b04a, .07);
    ek("Stroma", yarim, 0xc9e39a, V(0, 0), V(2.55, 1.34, .9));
    const disk = new THREE.LatheGeometry([[0, -.045], [.28, -.045], [.34, 0], [.28, .045], [0, .045]].map(([x, y]) => new THREE.Vector2(x, y)), 40);
    const yer = [[-1.7, -.1, 6], [-.95, .45, 7], [-.3, -.45, 8], [.5, .3, 9], [1.25, -.35, 7], [1.85, .25, 5]];
    yer.forEach(([x, y, n], i) => {
      for (let j = 0; j < n; j++) ek("Granum (tilakoit)", disk, j % 2 ? 0x2f7d32 : 0x3d9440, V(x, y + (j - n / 2) * .105, -.22)).rotation.x = .25;
      if (i) for (const k of [-.22, .08]) cubuk("Stroma lameli", V(yer[i - 1][0], yer[i - 1][1] + k, -.34), V(x, y + k + .1, -.34), .035, 0x57a34a);
    });
    for (const [x, y] of [[-1.15, -.65], [1.05, .75]]) ek("Nişasta tanesi", top, 0xf4efd8, V(x, y, -.2), V(.32, .2, .16));
    halka("Kloroplast DNA’sı", -1.8, .65, .16, 0xb03a72); serp("Ribozom", 0x8a6a20, 45, 2.3, 1.15, .03);
    return g;
  },
  granuluer(mat) {
    const { g, ek, tup } = arac(mat);
    for (let k = 0; k < 4; k++) {
      const y = k * .65 - 1, dalga = (x: number) => y + Math.sin(x * 1.7 + k * .5) * .18, s = new THREE.Shape(), n = 40;
      for (let i = 0; i <= n; i++) { const x = -2 + i * 4 / n; i ? s.lineTo(x, dalga(x) + .11) : s.moveTo(x, dalga(x) + .11); }
      for (let i = n; i >= 0; i--) { const x = -2 + i * 4 / n; s.lineTo(x, dalga(x) - .11); }
      ek("ER sarnıcı", new THREE.ExtrudeGeometry(s, { depth: 1.1, bevelThickness: .08, bevelSize: .06, bevelSegments: 5 }), 0x9a79c9, V(0, 0, -.8));
      for (let i = 0; i < 70; i++) {
        const x = -1.9 + (i * .618 % 1) * 3.8, ust = i % 2 ? 1 : -1, z = i % 3 ? .42 : -.8 + (i * .37 % 1) * 1.1;
        ek("Bağlı ribozom", top, 0x4a2a6e, V(x, dalga(x) + ust * .2, z), .055); ek("Bağlı ribozom", top, 0x6d4a92, V(x + .02, dalga(x) + ust * .26, z), .035);
      }
    }
    tup("Çekirdek zarı", [V(-2.55, -1.5), V(-2.2, -.5), V(-2.2, .6), V(-2.6, 1.5)], .17, 0x6f519e);
    return g;
  },
  duzer(mat) {
    const { g, ek, tup } = arac(mat);
    const n = (i: number, j: number) => V((i - 2.5) * .8 + Math.sin(i * 3 + j * 5) * .22, (j - 1.5) * .75 + Math.cos(i * 7 + j * 2) * .2, Math.sin(i * 2 + j * 3) * .4);
    const bag = (a: THREE.Vector3, b: THREE.Vector3) => tup("Düz ER tübülü", [a, a.clone().lerp(b, .5).add(V(.08, .08, .12)), b], .13, 0x9a79c9);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
      if (i !== 5 || j !== 0) ek("Düz ER tübülü", top, 0x9a79c9, n(i, j), .17);
      if (i < 5 && (i + j) % 5 !== 4) bag(n(i, j), n(i + 1, j));
      if (j < 3 && (i * 2 + j) % 3 !== 1) bag(n(i, j), n(i, j + 1));
    }
    return g;
  },
  amip(mat) {
    const { g, ek, serp } = arac(mat);
    const geo = new THREE.SphereGeometry(1, 96, 64), p = geo.attributes.position, v = V(0, 0);
    const ayak = [[1, .55, 1.5], [-1, .35, 1.2], [-.35, -1, 1.35], [.8, -.6, .7], [-.2, 1, .6]].map(([x, y, u]) => [V(x, y).normalize(), u] as const);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const k = 1 + ayak.reduce((t, [d, u]) => t + u * Math.max(0, v.dot(d)) ** 14, 0) + .04 * Math.sin(v.x * 9) * Math.sin(v.y * 8);
      p.setXYZ(i, v.x * k * 1.25, v.y * k, v.z * .55);
    }
    geo.computeVertexNormals(); const zar = ek("Hücre zarı ve yalancı ayaklar", geo, 0x8fb7c4, V(0, 0), 1, .34); zar.raycast = () => {}; (zar.material as THREE.Material).depthWrite = false;
    ek("Çekirdek", top, 0x6a46a8, V(.15, .15), .34); ek("Çekirdekçik", top, 0x3c2470, V(.22, .2, .3), .12);
    ek("Kontraktil koful", top, 0x8fd0ee, V(-.7, -.15), .27, .75);
    for (const [x, y] of [[.65, -.4], [-.3, .55], [1.25, .65]]) { ek("Besin kofulu", top, 0xd9b06a, V(x, y), .19, .7); ek("Besin kofulu", top, 0x5f8a3a, V(x + .04, y, .1), .08); }
    serp("Sitoplazma taneciği", 0x5f7f8a, 90, 1.15, .9, .028, .15);
    return g;
  },
  kasdoku(mat) {
    const { g, ek } = arac(mat);
    const c = document.createElement("canvas"); c.width = 8; c.height = 256; const x = c.getContext("2d")!;
    for (let i = 0; i < 256; i += 8) { x.fillStyle = i % 16 ? "#fff" : "#b98a86"; x.fillRect(0, i, 8, 8); }
    const cizgi = new THREE.CanvasTexture(c); cizgi.colorSpace = THREE.SRGBColorSpace;
    const lif = new THREE.CylinderGeometry(.46, .46, 5, 40, 1, true), uc = new THREE.CircleGeometry(.46, 40);
    [[0, 0], [.95, .3], [-.95, .25], [.48, -.78], [-.48, -.8], [.45, .95], [-.5, .95]].forEach(([y, z], i) => {
      const dx = (i % 3 - 1) * .3, l = ek("Kas lifi (çizgili)", lif, 0xc9524a, V(dx, y, z - .4)); l.rotation.z = Math.PI / 2; (l.material as THREE.MeshStandardMaterial).map = cizgi;
      for (const s of [-1, 1]) {
        ek("Lif kesiti (sarkolemma)", uc, 0xe08a7e, V(dx + s * 2.5, y, z - .4)).rotation.y = s * Math.PI / 2;
        for (let k = 0; k < 19; k++) { const a = k * 2.4, r = .4 * Math.sqrt((k + .5) / 19); ek("Miyofibril", top, 0x8e2f2c, V(dx + s * 2.51, y + Math.cos(a) * r, z - .4 + Math.sin(a) * r), V(.03, .065, .065)); }
      }
      for (let k = 0; k < 3; k++) ek("Çekirdek (kenarda)", top, 0x5b3a8c, V(dx - 1.6 + k * 1.5 + (i % 2) * .4, y + .13, z - .4 + .44), V(.25, .09, .06));
    });
    return g;
  },
  virus(mat) {
    const { g, ek, cubuk } = arac(mat);
    (ek("Kapsit (baş)", new THREE.IcosahedronGeometry(1, 0), 0x8fa3d6, V(0, 1.55), V(1, 1.3, 1)).material as THREE.MeshStandardMaterial).flatShading = true;
    ek("Boyun", new THREE.CylinderGeometry(.32, .32, .14, 24), 0xe0b040, V(0, .28));
    ek("Kuyruk borusu", new THREE.CylinderGeometry(.13, .13, 1.9, 20), 0x6d7f94, V(0, -.7));
    const h = new THREE.TorusGeometry(.23, .065, 10, 28);
    for (let i = 0; i < 13; i++) ek("Kasılabilir kılıf", h, i % 2 ? 0x8ba0b8 : 0xa7bacd, V(0, .12 - i * .13)).rotation.x = Math.PI / 2;
    ek("Taban plakası", new THREE.CylinderGeometry(.48, .48, .16, 6), 0xd9a030, V(0, -1.68));
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + .3, p = (r: number, y: number) => V(Math.cos(a) * r, y, Math.sin(a) * r);
      cubuk("Kuyruk lifi", p(.42, -1.68), p(1.35, -1.15), .04, 0x55657a); cubuk("Kuyruk lifi", p(1.35, -1.15), p(1.8, -2.5), .032, 0x55657a);
      cubuk("Taban iğnesi", p(.3, -1.75), p(.4, -2.05), .03, 0x9a6a20);
    }
    return g;
  },
  atp(mat) {
    const { g, ek, cubuk } = arac(mat);
    const R: Record<string, number> = { C: 0x555b60, N: 0x3f6fc0, O: 0xcc4433, P: 0xe08a28 };
    const atom = (ad: string, e: string, x: number, y: number) => { const p = V(x, y, Math.sin(x * 2 + y * 3) * .15); ek(ad, top, R[e], p, e === "P" ? .3 : .19); return p; };
    const bag = (a: THREE.Vector3, b: THREE.Vector3) => cubuk("Kovalent bağ", a, b, .055, 0xb9bdb5);
    const yol = (ad: string, l: [string, number, number][]) => l.map(([e, x, y]) => atom(ad, e, x, y));
    const a = yol("Adenin", [["N", -3.9, .5], ["C", -3.9, -.1], ["N", -3.35, -.42], ["C", -2.8, -.1], ["C", -2.8, .5], ["C", -3.35, .82], ["N", -2.2, .68], ["C", -1.85, .2], ["N", -2.2, -.28], ["N", -3.35, 1.45]]);
    for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [4, 6], [6, 7], [7, 8], [8, 3], [5, 9]]) bag(a[i], a[j]);
    const r = yol("Riboz", [["C", -1.45, -.75], ["O", -.85, -.35], ["C", -.3, -.75], ["C", -.5, -1.4], ["C", -1.25, -1.4], ["O", -1.6, -1.95], ["O", -.15, -1.95], ["C", .15, -.25]]);
    for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [4, 5], [3, 6], [2, 7]]) bag(r[i], r[j]);
    bag(a[8], r[0]);
    let once = r[7];
    ["Alfa", "Beta", "Gama"].forEach((n, i) => {
      const ad = `${n} fosfat`, x = 1.25 + i * 1.25, o = atom(ad, "O", x - .65, 0), p = atom(ad, "P", x, 0); bag(once, o); bag(o, p);
      for (const y of [-.62, .62]) bag(p, atom(ad, "O", x, y));
      if (i === 2) bag(p, atom(ad, "O", x + .65, 0)); once = p;
    });
    return g;
  },
};
Object.assign(bilgiler, {
  "Matriks": "Sitrik asit döngüsünün geçtiği iç sıvıdır.", "ATP sentaz": "Proton akışını kullanarak ATP üretir.", "Mitoribozom": "Mitokondrinin kendi ribozomudur.",
  "Stroma": "Calvin döngüsünün geçtiği sıvıdır.", "Nişasta tanesi": "Fotosentez ürününün geçici deposudur.",
  "Kapsit (baş)": "DNA’yı saran protein kılıftır.", "Kasılabilir kılıf": "Kasılarak DNA’nın konağa aktarılmasını sağlar.", "Kuyruk lifi": "Konak bakteriyi tanır ve tutunur.",
  "Adenin": "Azotlu bazdır. Hidrojen atomları gösterilmedi.", "Riboz": "Beş karbonlu şekerdir.", "Gama fosfat": "Hidrolizde çoğunlukla bu uçtaki fosfat ayrılır.",
  "Kontraktil koful": "Fazla suyu hücre dışına atar.", "Besin kofulu": "Fagositozla alınan besin burada sindirilir.", "Miyofibril": "Kasılmayı sağlayan protein iplikleri demetidir.",
});
