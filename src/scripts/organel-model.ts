// Aşama 2: organellerin tek tek, ayrıntılı kesit modelleri (süreç animasyonu yok; o Aşama 3)
import * as THREE from "three";

type Mat = (renk: number, saydam?: number, kabarti?: number) => THREE.Material;
export type Ad = [string, number, number, number];
const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

export function organelYap(id: string, mat: Mat) {
  const g = new THREE.Group(), adlar: Ad[] = [];
  let tohum = 7; const r = (a: number, b: number) => a + ((tohum = (tohum * 16807) % 2147483647) / 2147483647) * (b - a);
  const top = new THREE.SphereGeometry(1, 32, 22), yarim = new THREE.SphereGeometry(1, 64, 36, Math.PI, Math.PI);
  const ekle = (geo: THREE.BufferGeometry, m: THREE.Material, p = [0, 0, 0], s: number | number[] = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(p[0], p[1], p[2]); typeof s === "number" ? o.scale.setScalar(s) : o.scale.set(s[0], s[1], s[2]); g.add(o); return o; };
  const boru = (n: THREE.Vector3[], k: number, m: THREE.Material) => ekle(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n), n.length * 12, k, 10), m);
  const serp = (n: number, k: number, m: THREE.Material, yer: () => number[]) => { for (let i = 0; i < n; i++) ekle(top, m, yer(), k); };
  const icte = (a: number, b: number, z0 = -.3, z1 = 0) => () => { const t = r(0, 6.283), u = Math.sqrt(r(0, 1)); return [Math.cos(t) * u * a, Math.sin(t) * u * b, r(z0, z1)]; };
  const kenar = (a: number, b: number, k: number, m: THREE.Material) => { const o = ekle(new THREE.TorusGeometry(1, k, 12, 100), m); o.scale.set(a, b, 1); };
  const kabuk = (a: number, b: number, c: number, dis: number, ic: number) => { ekle(yarim, mat(dis, 1, 2), [0, 0, 0], [a, b, c]); ekle(yarim, mat(ic), [0, 0, .01], [a * .9, b * .85, c * .85]); kenar(a * .99, b * .985, .05, mat(dis)); kenar(a * .91, b * .86, .04, mat(dis)); };
  const e = (ad: string, x: number, y: number, z = .2) => adlar.push([ad, x, y, z]);

  if (id === "cekirdek") {
    kabuk(2, 2, 1.4, 0x8660c8, 0x6a46a8);
    const por = new THREE.TorusGeometry(.09, .035, 8, 18);
    for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283; ekle(por, mat(0xe4d6ff), [Math.cos(a) * 1.9, Math.sin(a) * 1.9, .04]); }
    for (let i = 0; i < 40; i++) { let p = V(r(-1, 1), r(-1, 1), r(-.7, -.1)); const n = [p]; for (let j = 0; j < 5; j++) { p = p.clone().add(V(r(-.35, .35), r(-.35, .35), r(-.15, .15))).clampLength(0, 1.5); p.z = Math.min(p.z, -.05); n.push(p); } boru(n, .035, mat(0x3f2580)); }
    ekle(top, mat(0x2c1860, 1, 4), [.5, .35, -.15], .55);
    e("Dış zar", -1.45, 1.4); e("İç zar", 1.3, -1.25); e("Çekirdek porları", 1.9, 0); e("Kromatin", -.8, -.5); e("Çekirdekçik", .5, .35, .45);
  } else if (id === "kloroplast") {
    kabuk(2.6, 1.5, .9, 0x2f7d32, 0xa9d573);
    const disk = new THREE.CylinderGeometry(.33, .33, .085, 28), yer = [[-1.5, 0], [-.75, .5], [-.1, -.45], [.65, .35], [1.4, -.2]];
    yer.forEach(([x, y], i) => { for (let j = 0; j < 7; j++) ekle(disk, mat(0x1f6b2c), [x, y - .33 + j * .11, -.25]); if (i) boru([V(...(yer[i - 1] as [number, number]), -.25), V((x + yer[i - 1][0]) / 2, (y + yer[i - 1][1]) / 2, -.35), V(x, y, -.25)], .045, mat(0x4f9a3a)); });
    ekle(top, mat(0xf4f0d8), [.6, -.65, -.15], [.36, .2, .15]);
    boru([V(-1, -.7), V(-.75, -.85), V(-.55, -.65), V(-.85, -.6), V(-1, -.7)], .03, mat(0xc04a7a));
    serp(60, .035, mat(0xf4ecc8), icte(2.1, 1.1, -.3, -.1));
    e("Dış zar", -2.55, .35); e("İç zar", 2.3, -.25); e("Stroma", .1, .95); e("Granum (tilakoit yığını)", -.75, .85); e("Stroma lameli", .3, -.05); e("Nişasta tanesi", .6, -.65); e("Kloroplast DNA’sı", -.8, -.72);
  } else if (id === "mitokondri") {
    kabuk(2.6, 1.3, .9, 0xc25f3c, 0xf4c09a);
    for (let i = 0; i < 9; i++) { const x = -1.68 + i * .42, h = 1.08 * Math.sqrt(1 - (x / 2.34) ** 2), y = i % 2 ? 1 : -1; const k = boru([V(x, y * h, -.2), V(x + .06, y * h * .4, -.2), V(x, -y * h * .35, -.2)], .085, mat(0xe0764a)); k.scale.z = 2.5; k.position.z = .3; }
    boru([V(.0, -.1), V(.2, .05), V(.42, -.1), V(.2, -.22), V(0, -.1)], .025, mat(0x8a2f6a));
    serp(45, .033, mat(0xfff2d0), icte(2, .85, -.3, -.1));
    e("Dış zar", -2.55, .3); e("İç zar", 2.3, -.2); e("Krista (iç zar kıvrımı)", -.84, .75); e("Matriks", 1.05, 0); e("Mitokondri DNA’sı", .2, -.1); e("Zarlar arası boşluk", 0, -1.22);
  } else if (id === "er") {
    ekle(yarim, mat(0x8660c8), [-2.3, 0, 0], 1);
    [1.25, 1.65, 2.05].forEach((R, i) => { const n = Array.from({ length: 12 }, (_, j) => { const a = -1.15 + j * .21; return V(-2.3 + Math.cos(a) * (R + r(-.06, .06)), Math.sin(a) * R, 0); }); boru(n, .1, mat(0x4f8fd0)).scale.z = 3; for (const p of n) for (const d of [-.14, .14]) { const u = p.clone().add(V(2.3, 0)).normalize(); ekle(top, mat(0xf4ecc8), [p.x + u.x * d, p.y + u.y * d, r(0, .25)], .055); } if (!i) boru([V(-1.35, .3), n[6]], .09, mat(0x4f8fd0)); });
    for (let i = 0; i < 9; i++) boru([V(-.3, -1.2 + i * .1), V(.6 + r(-.2, .2), -1.6 + r(-.5, .5), r(-.3, .3)), V(1.4 + r(-.3, .3), -1 + r(-.7, .5), r(-.3, .3)), V(2.3, -1.4 + r(-.5, .7))], .075, mat(0x46b89a));
    e("Çekirdek", -2.3, 0, 1); e("Granüllü ER sarnıcı", -.35, .9); e("Ribozom", -.65, -.2, .3); e("Granülsüz ER tüpleri", 1.6, -1.1);
  } else if (id === "golgi") {
    const renk = [0xc98a2a, 0xd8a53a, 0xe6b84a, 0xf0ca66, 0xf8dc92];
    renk.forEach((c, i) => { const w = 1.7 - Math.abs(i - 2) * .15, n = Array.from({ length: 9 }, (_, j) => { const t = j / 4 - 1; return V(t * w, -.8 + i * .4 - t * t * .5); }); boru(n, .11, mat(c)).scale.z = 4; for (const p of [n[0], n[8]]) ekle(top, mat(c), [p.x, p.y, 0], .18); });
    for (let i = 0; i < 6; i++) ekle(top, mat(0xc98a2a), [r(-1.5, 1.5), r(-2, -1.6), r(-.2, .3)], r(.1, .16));
    for (let i = 0; i < 8; i++) ekle(top, mat(0xf8dc92), [r(-2, 2), r(1, 1.7), r(-.2, .3)], r(.11, .2));
    e("cis yüz (ER’den alır)", 0, -1.15, .4); e("Sarnıçlar", -1.5, -.45, .5); e("trans yüz (gönderir)", 0, .95, .4); e("Salgı keseciği", 1.5, 1.5);
  } else if (id === "ribozom") {
    for (const [y, s, c] of [[.55, [1.5, 1.15, 1], 0x8a7bd0], [-.85, [1.25, .6, .85], 0xe0a85a]] as const) { ekle(top, mat(c, 1, 5), [0, y, 0], [...s]); for (let i = 0; i < 45; i++) { const d = V(r(-1, 1), r(-1, 1), r(-1, 1)).normalize(); ekle(top, mat(c), [d.x * s[0] * .93, y + d.y * s[1] * .93, d.z * s[2] * .93], r(.12, .22)); } }
    boru([V(-2.6, -.6, .5), V(-1.2, -.35, .9), V(0, -.35, 1.05), V(1.2, -.35, .9), V(2.6, -.1, .5)], .07, mat(0xd04a6a));
    for (let i = 0; i < 12; i++) ekle(top, mat(0x5ac09a), [Math.sin(i * .9) * .25, 1.65 + i * .11, i * .02], .12);
    e("Büyük alt birim", -1.35, .8, .5); e("Küçük alt birim", 1, -1.2, .6); e("mRNA", -2.3, -.55, .6); e("Uzayan polipeptit", 0, 2.75);
  } else if (id === "koful") {
    ekle(yarim, mat(0x3f86b8, 1, 1), [0, 0, 0], [2.4, 1.8, 1.2]); kenar(2.4, 1.8, .07, mat(0xbfe6ff));
    ekle(top, mat(0x8fd0ee, .18, 0), [0, 0, 0], [2.32, 1.72, 1.1]);
    for (let i = 0; i < 7; i++) ekle(new THREE.OctahedronGeometry(.16), mat(0xf0f4ff), [r(-1.4, 1.4), r(-1, 1), r(-.5, .1)]).rotation.set(r(0, 3), r(0, 3), 0);
    serp(90, .04, mat(0xffd97a), icte(2, 1.4, -.6, .1));
    e("Tonoplast (koful zarı)", -1.7, 1.27); e("Koful öz suyu", .2, .5); e("Kristaller (her hücrede bulunmaz)", .5, -.9); e("Çözünmüş maddeler", -1.3, -.5);
  } else if (id === "zar") {
    for (let i = 0; i < 17; i++) for (let k = 0; k < 4; k++) { const x = -2.4 + i * .3, z = -.9 + k * .34; for (const y of [.55, -.55]) { ekle(top, mat(0xd8663a), [x, y, z], .15); for (const d of [-.06, .06]) boru([V(x + d, y * .8, z), V(x + d * 1.6, y * .45, z), V(x + d, y * .1, z)], .025, mat(0xf0c46a)); } }
    for (const x of [-1.2, 1.25]) for (const d of [-.2, .2]) ekle(new THREE.CapsuleGeometry(.22, 1.2, 6, 16), mat(0x6a58c0, 1, 4), [x + d, 0, .45]);
    ekle(top, mat(0x3fa08a, 1, 4), [.2, -.75, .4], [.42, .25, .3]);
    e("Hidrofilik baş", -2.25, .7, .3); e("Hidrofobik kuyruklar", 0, 0, .3); e("Kanal proteini (integral)", 1.25, .9, .5); e("Periferik protein", .2, -.95, .6);
  } else if (id === "duvar") {
    ekle(new THREE.BoxGeometry(5, .25, 1.6), mat(0xd9a85a), [0, 1.35, 0]); ekle(new THREE.BoxGeometry(5, 2, 1.4), mat(0x7f9f45, .45), [0, .2, -.1]); ekle(new THREE.BoxGeometry(5, .16, 1.6), mat(0xd8663a), [0, -.95, 0]);
    for (let k = 0; k < 4; k++) for (let i = 0; i < 11; i++) { const y = .95 - k * .48, x = -2.4 + i * .48; boru(k % 2 ? [V(x - .3, y - .18, .65), V(x + .3, y + .18, .65)] : [V(x - .25, y, .7), V(x + .25, y, .7)], .045, mat(0xd8eea0)); }
    ekle(new THREE.CylinderGeometry(.2, .2, 2.8, 20), mat(0x2f6f7a), [1.3, .2, .75]);
    e("Orta lamel (pektin)", -1.6, 1.4, .8); e("Selüloz mikrofibrilleri", -1, .47, .8); e("Plazmodezm", 1.3, -.3, 1); e("Hücre zarı", -1.6, -.95, .8);
  } else if (id === "peroksizom") {
    ekle(yarim, mat(0xb89a30, 1, 2), [0, 0, 0], 1.8); ekle(yarim, mat(0xe8d478), [0, 0, .01], 1.66); kenar(1.73, 1.73, .09, mat(0xf6e7a0));
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) ekle(new THREE.BoxGeometry(.19, .19, .19), mat(0x8a6d1a), [i * .24, j * .24, -.2]).rotation.z = .2;
    serp(70, .05, mat(0x9a7a20), icte(1.45, 1.45, -.45, -.15));
    e("Tek katlı zar", -1.25, 1.2); e("Matriks (enzimler)", .9, .6); e("Kristal çekirdek (katalaz)", 0, -.5);
  }
  return { grup: g, adlar };
}
