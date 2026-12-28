// Gövdeyi yumuşak birleşen kesit hacimlerinden "yontar": tek parça, dikişsiz deri
import * as T from "three";
export type Parca = { a: T.Vector3; b: T.Vector3; r1: number; r2: number; kemik: number };

function uzaklik(p: Parca, x: number, y: number, z: number) {
  const dx = p.b.x - p.a.x, dy = p.b.y - p.a.y, dz = p.b.z - p.a.z;
  const t = Math.max(0, Math.min(1, ((x - p.a.x) * dx + (y - p.a.y) * dy + (z - p.a.z) * dz) / (dx * dx + dy * dy + dz * dz || 1)));
  return Math.hypot(x - p.a.x - dx * t, y - p.a.y - dy * t, (z - p.a.z - dz * t) * 1.15) - (p.r1 + (p.r2 - p.r1) * t);
}
export function yontu(parcalar: Parca[], sirt: number, karin: number) {
  const kutu = new T.Box3();
  let enKalin = 0;
  for (const p of parcalar) {
    const r = Math.max(p.r1, p.r2);
    enKalin = Math.max(enKalin, r);
    kutu.expandByPoint(p.a.clone().addScalar(r)).expandByPoint(p.a.clone().addScalar(-r)).expandByPoint(p.b.clone().addScalar(r)).expandByPoint(p.b.clone().addScalar(-r));
  }
  kutu.expandByScalar(0.15);
  const boy = kutu.getSize(new T.Vector3()), h = Math.max(boy.x, boy.y) / 130, k = Math.min(0.22, enKalin * 0.35);
  const nx = Math.ceil(boy.x / h) + 1, ny = Math.ceil(boy.y / h) + 1, nz = Math.ceil(boy.z / h) + 1;
  const alan = (x: number, y: number, z: number) => {
    let d = 9;
    for (const p of parcalar) {
      const e = uzaklik(p, x, y, z), q = Math.max(k - Math.abs(d - e), 0) / k;
      d = Math.min(d, e) - q * q * k * 0.25;
    }
    return d;
  };
  const D = new Float32Array(nx * ny * nz), no = (i: number, j: number, l: number) => i + nx * (j + ny * l);
  for (let l = 0; l < nz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) D[no(i, j, l)] = alan(kutu.min.x + i * h, kutu.min.y + j * h, kutu.min.z + l * h);
  // yüzey ağı (surface nets)
  const kose = new Int32Array(nx * ny * nz).fill(-1), poz: number[] = [], ix: number[] = [];
  for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let x = 0, y = 0, z = 0, n = 0;
    for (let c = 0; c < 8; c++) for (const e of [1, 2, 4]) {
      if (c & e) continue;
      const f = c | e, a = D[no(i + (c & 1), j + ((c >> 1) & 1), l + (c >> 2))], b = D[no(i + (f & 1), j + ((f >> 1) & 1), l + (f >> 2))];
      if (a < 0 === b < 0) continue;
      const t = a / (a - b);
      x += (c & 1) + (e === 1 ? t : 0); y += ((c >> 1) & 1) + (e === 2 ? t : 0); z += (c >> 2) + (e === 4 ? t : 0); n++;
    }
    if (!n) continue;
    kose[no(i, j, l)] = poz.length / 3;
    poz.push(kutu.min.x + (i + x / n) * h, kutu.min.y + (j + y / n) * h, kutu.min.z + (l + z / n) * h);
  }
  const adim = [1, nx, nx * ny];
  for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++)
    for (let e = 0; e < 3; e++) {
      const o = no(i, j, l), ic = D[o] < 0;
      if (ic === D[o + adim[e]] < 0) continue;
      const u = adim[(e + 1) % 3], w = adim[(e + 2) % 3];
      const [a, b, c, d] = [kose[o], kose[o - u], kose[o - u - w], kose[o - w]];
      if (ic) ix.push(a, b, c, a, c, d); else ix.push(a, c, b, a, d, c);
    }
  // renk ve kemik ağırlıkları
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(poz, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  const n = g.attributes.normal, ren: number[] = [], si: number[] = [], sw: number[] = [];
  const A = new T.Color(sirt), B = new T.Color(karin), c = new T.Color();
  for (let v = 0; v < poz.length / 3; v++) {
    const [x, y, z] = [poz[v * 3], poz[v * 3 + 1], poz[v * 3 + 2]];
    const cizgi = T.MathUtils.smoothstep(Math.sin(x * 5.5 + Math.sin(y * 3) * 1.5), 0.2, 0.9) * T.MathUtils.smoothstep(n.getY(v), 0, 0.8);
    c.copy(B).lerp(A, T.MathUtils.smoothstep(n.getY(v), -0.55, 0.45)).multiplyScalar(1 - 0.32 * cizgi);
    ren.push(c.r, c.g, c.b);
    const agir = new Map<number, number>();
    for (const p of parcalar) agir.set(p.kemik, Math.max(agir.get(p.kemik) ?? 0, Math.exp(-Math.max(0, uzaklik(p, x, y, z)) / 0.09)));
    const en = [...agir].sort((a, b) => b[1] - a[1]).slice(0, 4), top = en.reduce((s, e) => s + e[1], 0) || 1;
    for (let q = 0; q < 4; q++) { si.push(en[q]?.[0] ?? 0); sw.push((en[q]?.[1] ?? 0) / top); }
  }
  g.setAttribute("color", new T.Float32BufferAttribute(ren, 3));
  g.setAttribute("skinIndex", new T.Uint16BufferAttribute(si, 4));
  g.setAttribute("skinWeight", new T.Float32BufferAttribute(sw, 4));
  return g;
}
