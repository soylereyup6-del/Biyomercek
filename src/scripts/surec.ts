// Moleküler süreç sahneleri (şematik)
import * as THREE from "three";
export type Surec = { ad: string; adimlar: string[]; not: string; en: number; grup: THREE.Group; ciz: (i: number, k: number, t: number) => void };

const kure = (r: number) => new THREE.SphereGeometry(r, 24, 18);
const yum = (x: number) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };
function koy(u: THREE.Object3D, g: THREE.BufferGeometry, renk: number, x = 0, y = 0, z = 0, opacity = 1) {
  const o = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: renk, roughness: 0.38, clearcoat: 0.6, transparent: opacity < 1, opacity }));
  o.position.set(x, y, z);
  u.add(o);
  return o;
}
function molekul(u: THREE.Object3D, r: number, renk: number, x = 0, y = 0, z = 0, opak = 1) {
  const g = new THREE.SphereGeometry(r, 96, 72), n = g.attributes.position, p = new THREE.Vector3(), f = 9 / Math.sqrt(r);
  for (let i = 0; i < n.count; i++) {
    p.fromBufferAttribute(n, i);
    p.multiplyScalar(1 + 0.09 * Math.sin(p.x * f) * Math.sin(p.y * f + 1) * Math.sin(p.z * f + 2) + 0.06 * Math.sin((p.x + p.y) * f * 1.9) * Math.cos((p.z - p.y) * f * 1.6));
    n.setXYZ(i, p.x, p.y, p.z);
  }
  g.computeVertexNormals();
  return koy(u, g, renk, x, y, z, opak);
}
// fosfolipit çift tabakası: baş grupları ve yağ asidi kuyrukları
function zar(u: THREE.Object3D, boy: number, derin = 4) {
  const adet = Math.floor(boy / 0.2) * derin * 2;
  const bas = new THREE.InstancedMesh(kure(0.11), new THREE.MeshPhysicalMaterial({ color: 0x4aa6b5, roughness: 0.35, clearcoat: 0.5 }), adet);
  const kuyruk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.022, 0.022, 0.26, 6), new THREE.MeshStandardMaterial({ color: 0xd9c48a }), adet * 2);
  const o = new THREE.Object3D();
  for (let i = 0; i < adet; i++) {
    const yon = i % 2 ? 1 : -1, s = Math.floor(i / 2), x = -boy / 2 + Math.floor(s / derin) * 0.2, z = ((s % derin) - derin / 2) * 0.22;
    o.position.set(x, yon * 0.34, z); o.updateMatrix(); bas.setMatrixAt(i, o.matrix);
    for (const k of [0, 1]) { o.position.set(x + (k ? 0.045 : -0.045), yon * 0.16, z); o.updateMatrix(); kuyruk.setMatrixAt(i * 2 + k, o.matrix); }
  }
  u.add(bas, kuyruk);
  return [bas, kuyruk];
}
function yazi(u: THREE.Object3D, metin: string, x: number, y: number, z = 0.8) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 64;
  const k = c.getContext("2d")!;
  k.font = "600 34px Inter, sans-serif"; k.textAlign = "center"; k.fillStyle = "#e6ebf5";
  k.fillText(metin, 256, 44);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false }));
  s.scale.set(3.6, 0.45, 1); s.position.set(x, y, z);
  u.add(s);
  return s;
}

function atp(): Surec {
  const g = new THREE.Group();
  zar(g, 8.4, 5);
  [["I", -2.7, 0x8a6bd1], ["III", -1.2, 0x4f9fe0], ["IV", 0.3, 0xe58a57]].forEach(([ad, x, renk]) => {
    molekul(g, 0.48, renk as number, x as number, 0, 0.2).scale.set(1, 1.35, 1);
    molekul(g, 0.3, renk as number, (x as number) + 0.12, ad === "I" ? -0.75 : 0.55, 0.3);
    yazi(g, ad as string, x as number, 0, 1);
  });
  const rotor = new THREE.Group(); rotor.position.x = 2.4; g.add(rotor);
  for (let i = 0; i < 9; i++) koy(rotor, new THREE.CapsuleGeometry(0.12, 0.45, 6, 12), 0xf2d98c, Math.cos(i * 0.698) * 0.38, 0, Math.sin(i * 0.698) * 0.38);
  koy(rotor, new THREE.CylinderGeometry(0.1, 0.1, 1, 12), 0xf08fb0, 0, -0.8, 0).rotation.z = 0.06;
  for (let i = 0; i < 6; i++) molekul(g, 0.34, i % 2 ? 0xc8623f : 0xf0a070, 2.4 + Math.cos(i * 1.047) * 0.36, -1.45, Math.sin(i * 1.047) * 0.36);
  yazi(g, "Zarlar arası boşluk", -1.5, 2.1); yazi(g, "Matriks", -2.5, -2.1); yazi(g, "ATP sentaz", 2.4, -2.2);
  const q = molekul(g, 0.17, 0xffd166), sitc = molekul(g, 0.18, 0xff8fab);
  const e = koy(g, kure(0.13), 0xfff27a), su = koy(g, kure(0.2), 0x6fc6ff), atpT = koy(g, kure(0.24), 0x6ee07a);
  const atpY = yazi(g, "ATP", 0, 0), suY = yazi(g, "H₂O", 0, 0);
  const pompa = Array.from({ length: 12 }, () => koy(g, kure(0.09), 0xff6b7a));
  const donen = Array.from({ length: 6 }, () => koy(g, kure(0.09), 0xff6b7a));
  return {
    ad: "ATP üretimi", en: 9, grup: g,
    adimlar: ["NADH elektronlarını I. komplekse verir.", "Elektronlar I → III → IV ilerlerken H⁺ zarlar arası boşluğa pompalanır.", "IV. komplekste elektronlar oksijene aktarılır ve su oluşur.", "H⁺ iyonları ATP sentazdan matrikse döner; rotor döner.", "Dönme hareketiyle ADP + Pi’den ATP yapılır."],
    not: "Sarı: Q, pembe: sitokrom c taşıyıcıları. II. kompleks gösterilmedi; sayılar temsilidir.",
    ciz(i, k, t) {
      q.visible = sitc.visible = i < 3;
      q.position.set(-2.2 + ((t * 0.3) % 1) * 0.65, 0, 0.75);
      sitc.position.set(-0.8 + ((t * 0.3) % 1) * 0.75, 0.62, 0.6);
      e.visible = i < 3;
      e.position.set(i === 0 ? -2.7 - (1 - yum(k)) * 1.2 : i === 1 ? -2.7 + yum(k) * 3 : 0.3, i === 0 ? -(1 - yum(k)) * 1.2 : 0, 0.75);
      su.visible = suY.visible = i === 2;
      su.position.set(0.3, -0.6 - yum(k) * 0.8, 0.5); suY.position.set(0.9, su.position.y, 0.8);
      pompa.forEach((p, n) => { const f = (t * 0.35 + n / 12) % 1; p.visible = i >= 1; p.position.set([-2.7, -1.2, 0.3][n % 3] + Math.sin(n) * 0.25, -1.3 + f * 2.8, 0.45); });
      donen.forEach((p, n) => { const f = (t * 0.4 + n / 6) % 1; p.position.set(2.4 + (f < 0.3 ? (0.3 - f) * 3 : 0), 1.4 - f * 2.4, 0.55); p.visible = i >= 3; });
      if (i >= 3) rotor.rotation.y = t * 2.5;
      atpT.visible = atpY.visible = i === 4;
      atpT.position.set(2.4 + yum(k) * 1.4, -1.45 - Math.sin(k * 3) * 0.3, 0.6); atpY.position.set(atpT.position.x, atpT.position.y - 0.45, 0.8);
    },
  };
}

function protein(): Surec {
  const g = new THREE.Group(), W = 1.3;
  const kodon = ["AUG", "GCU", "UUC", "AAA", "UAA"], aaAd = ["Met", "Ala", "Phe", "Lys"], renk = [0xf08fb0, 0xe7c46a, 0x58c99a, 0x4f9fe0];
  const serit = new THREE.Group(); g.add(serit);
  koy(serit, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 50 }, (_, i) => new THREE.Vector3(-2.4 + i * 0.2, -0.82 + Math.sin(i * 0.9) * 0.04, 0.45))), 200, 0.085, 10), 0xd9ccff);
  kodon.forEach((ad, j) => { [...ad].forEach((h, n) => koy(serit, new THREE.CapsuleGeometry(0.11, 0.3, 6, 12), ({ A: 0xff7a7a, U: 0xffd166, G: 0x6ee07a, C: 0x6fc6ff } as Record<string, number>)[h], j * W + (n - 1) * 0.33, -0.55, 0.45)); yazi(serit, ad, j * W, -1.22, 0.9); });
  const buyuk = molekul(g, 1, 0x4a8f9c, W / 3, 0.75, -0.5, 0.45), kucuk = molekul(g, 1, 0x7a6aa8, W / 3, -1, -0.5, 0.55);
  buyuk.scale.set(2.2, 1.5, 0.8); kucuk.scale.set(2, 0.65, 0.8);
  const trna = renk.map((r) => { const t = new THREE.Group(); g.add(t); koy(t, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.12, -0.32], [0, -0.42], [0.12, -0.32], [0.05, 0.1], [0.12, 0.42], [0.5, 0.45], [0.48, 0.6], [0.05, 0.62], [0, 0.85]].map(([x, y]) => new THREE.Vector3(x, y, 0.45))), 90, 0.075, 10), r); return t; });
  const aa = renk.map((r, j) => { const o = koy(g, kure(0.23), r); yazi(o, aaAd[j], 0, 0, 0.3); return o; });
  const rf = koy(g, new THREE.CapsuleGeometry(0.22, 0.7, 8, 16), 0xff6b7a);
  yazi(g, "A bölgesi", W, -2.15); yazi(g, "P bölgesi", -0.1, -2.15);
  return {
    ad: "Protein sentezi", en: 8, grup: g,
    adimlar: ["Ribozom mRNA’ya bağlanır; AUG kodonuna Met taşıyan tRNA gelir.", "GCU: Ala gelir, peptit bağı kurulur, ribozom bir kodon ilerler.", "UUC: Phe zincire eklenir.", "AAA: Lys zincire eklenir.", "UAA dur kodonu: salıverme faktörü zinciri serbest bırakır, alt birimler ayrılır."],
    not: "Yalnızca P ve A bölgeleri etiketlendi; yardımcı faktörler gösterilmedi.",
    ciz(i, k) {
      const e = i > 0 && i < 4 ? yum((k - 0.7) / 0.3) : 0;
      serit.position.x = -(Math.max(0, i - 1) + e) * W;
      trna.forEach((t, j) => {
        t.visible = true;
        if (i === 0 && j === 0) t.position.set(0, (1 - yum(k * 1.6)) * 2.5, 0);
        else if (i > 0 && i < 4 && j === i - 1) { t.position.set(-e * W * 1.4, e * 1.8, 0); t.visible = e < 0.95; }
        else if (i > 0 && i < 4 && j === i) t.position.set(W * (1 - e), (1 - yum(k * 2)) * 2.5, 0);
        else if (i === 4 && j === 3) t.position.set(-k * 0.6, yum((k - 0.5) * 2) * 2, 0);
        else t.visible = false;
      });
      const bagli = i === 4 ? 3 : i === 0 ? 0 : k > 0.55 ? i : i - 1;
      const tutan = trna[bagli].position, ayril = i === 4 ? yum((k - 0.35) * 1.8) : 0;
      aa.forEach((o, m) => {
        o.visible = m <= bagli || m === i;
        const h = m <= bagli ? bagli - m : 0, sahip = m <= bagli ? tutan : trna[Math.min(m, 3)].position;
        o.position.set(sahip.x - h * 0.3 - ayril * 1.6, sahip.y + 0.95 + h * 0.38 + ayril, 0.5);
      });
      rf.visible = i === 4;
      rf.position.set(W, (1 - yum(k * 2.5)) * 2.5, 0.4);
      buyuk.position.y = 0.75 + (i === 4 ? yum((k - 0.65) * 3) : i === 0 ? 1 - yum((k - 0.4) * 2) : 0);
      kucuk.position.y = -1 - (i === 4 ? yum((k - 0.65) * 3) * 0.6 : 0);
    },
  };
}

function golgi(): Surec {
  const g = new THREE.Group();
  const yay = (x: number, egim: number, renk: number) => {
    const n = [-2, -1, 0, 1, 2].map((y) => new THREE.Vector3(x + egim * y * y, y * 0.75, 0));
    const d = new THREE.SphereGeometry(1, 64, 32).scale(0.27, 1.6, 0.9), q = d.attributes.position;
    for (let i = 0; i < q.count; i++) q.setX(i, q.getX(i) + egim * 1.6 * q.getY(i) ** 2 + 0.03 * Math.sin(q.getY(i) * 9 + q.getZ(i) * 7));
    d.computeVertexNormals();
    return koy(g, d, renk, n[2].x, 0, 0, 0.55);
  };
  yay(-4, 0, 0x4f9fe0); [-1.8, -0.9, 0, 0.9].forEach((x, j) => yay(x, 0.08, [0xf2d98c, 0xe7c46a, 0xd9a94f, 0xc8893f][j]));
  zar(g, 4.6).forEach((m) => { m.rotation.z = Math.PI / 2; m.position.x = 3.95; });
  yazi(g, "ER", -4, -2.1); yazi(g, "cis", -1.8, -2.1); yazi(g, "trans", 1.2, -2.1); yazi(g, "Hücre zarı", 3.6, 2.5);
  const kese = koy(g, kure(0.45), 0x9fe8ff, 0, 0, 0.5, 0.4);
  for (let i = 0; i < 34; i++) { const y = 1 - (2 * i + 1) / 34, s = Math.sqrt(1 - y * y), a = i * 2.4; molekul(kese, 0.07, 0x5aa9d6, Math.cos(a) * s * 0.47, y * 0.47, Math.sin(a) * s * 0.47); }
  const yuk = Array.from({ length: 6 }, () => molekul(g, 0.12, 0xf08fb0));
  return {
    ad: "Golgi’de paketleme", en: 10.4, grup: g,
    adimlar: ["Proteinler taşıyan bir kesecik ER’den tomurcuklanır.", "Kesecik Golgi’nin cis yüzüyle birleşir.", "Proteinler sisternalardan geçerken değiştirilir (ör. şeker zincirleri düzenlenir).", "Trans yüzde ayrılıp yeni bir keseciğe paketlenir.", "Kesecik hücre zarıyla birleşir; yük dışarı verilir (ekzositoz)."],
    not: "Golgi içi taşınma basitleştirildi; renk değişimi kimyasal değişikliği temsil eder.",
    ciz(i, k, t) {
      const s = yum(k), x = i === 0 ? -3.8 + s : i === 1 ? -2.8 + s : i === 2 ? -1.8 + 2.7 * s : i === 3 ? 0.9 + 1.2 * s : 2.1 + 1.6 * yum(k * 2);
      const disari = i === 4 ? yum((k - 0.5) * 2) : 0;
      kese.visible = i !== 2 && !(i === 4 && k > 0.5);
      kese.position.x = x;
      kese.scale.setScalar(i === 0 || i === 3 ? 0.3 + 0.7 * s : 1);
      yuk.forEach((o, n) => {
        o.position.set(x + Math.cos(n + t) * 0.2 + disari * (0.8 + (n % 3) * 0.3), Math.sin(n * 2 + t) * 0.2 + disari * (n - 2.5) * 0.5, 0.6);
        (o.material as THREE.MeshPhysicalMaterial).color.set(i > 2 || (i === 2 && k > 0.5) ? 0x6ee07a : 0xf08fb0);
      });
    },
  };
}

export const surecler = () => ({ mito: atp(), ribozom: protein(), golgi: golgi() }) as Record<string, Surec>;
