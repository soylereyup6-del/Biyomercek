// Mitoz, sinaps, sarkomer, villus, DNA eşlenmesi, antikor, stoma, gametler (temsilî, ölçekli değil)
import * as THREE from "three";
import { organel3b } from "./organel-3b";
import { bilgiler } from "./gercek";
import { V, kure, boru, sil, yumru, kur } from "./yapi-3b";
import { konik } from "./hayvan-yeni-3b";
type Mat = Parameters<typeof kur>[0];
const K = 0xd3303a, M = 0x2f62c4;
const yarim = (a: number, b: number, c: number, x = 0, y = 0, z = 0) => new THREE.SphereGeometry(1, 48, 32, Math.PI, Math.PI).scale(a, b, c).translate(x, y, z);
const tek = (g: THREE.Group, mat: Mat, ad: string, renk: number, geo: THREE.BufferGeometry, o = 1) => { const m = new THREE.Mesh(geo, mat(renk, o)); m.name = ad; g.add(m); return m; };
function tanecik(g: THREE.Group, mat: Mat, ad: string, renk: number, n: V3[], adet: number, r: number, hiz: number) {
  const yol = new THREE.CatmullRomCurve3(n);
  for (let i = 0; i < adet; i++) { const m = tek(g, mat, ad, renk, new THREE.SphereGeometry(r, 10, 8)); m.userData = { yol, faz: i / adet, hiz }; m.position.copy(yol.getPointAt(i / adet)); }
}
type V3 = THREE.Vector3;

Object.assign(organel3b, {
  mitoz(mat) {
    const { ek, bitir } = kur(mat);
    const kol = (x: number, y: number, a: number, renk: number, n: number) => ek("Kromozom", renk, boru([V(x - Math.cos(a) * n, y - Math.sin(a) * n, .1), V(x, y, .15), V(x + Math.cos(a + 1.1) * n, y + Math.sin(a + 1.1) * n, .1)], .09));
    const hucre = (x: number, y: number, rx = 1.3) => { ek("Hücre zarı", 0xe89a6a, yarim(rx, 1.3, .6, x, y)); ek("Hücre zarı", 0xc86a3a, new THREE.TorusGeometry(1.3, .045, 8, 64).scale(rx / 1.3, 1, 1).translate(x, y, 0)); };
    const ig = (x: number, y: number) => { for (const s of [-1, 1]) { ek("Sentrozom", 0xf2c14e, yumru(V(x, y + s * 1.05, .15), .13, .13, .13, .2)); for (let k = -3; k <= 3; k++) ek("İğ ipliği", 0x5ac0a0, boru([V(x, y + s * 1.05, .1), V(x + k * .2, y + s * .5, .15), V(x + k * .22, y, .1)], .012)); } };
    // interfaz, profaz, metafaz
    hucre(-3, 1.5); ek("Çekirdek zarı", 0x8a6ac0, new THREE.TorusGeometry(.7, .04, 8, 48).translate(-3, 1.5, .1));
    for (const [renk, f] of [[K, 0], [M, 3]]) ek("Kromatin", renk, boru(Array.from({ length: 40 }, (_, i) => V(-3 + Math.sin(i * .9 + f) * .5, 1.5 + Math.cos(i * 1.3 + f) * .45, .1)), .03));
    hucre(0, 1.5); ig(0, 1.5);
    for (const [x, y, r] of [[-.4, 1.8, K], [.4, 1.25, M], [.35, 1.95, K], [-.35, 1.1, M]]) { kol(x, y, .5, r, .3); kol(x + .08, y, 2.1, r, .3); }
    hucre(3, 1.5); ig(3, 1.5);
    [-.65, -.22, .22, .65].forEach((d, i) => { for (const s of [-1, 1]) kol(3 + d, 1.5 + s * .09, s > 0 ? .95 : -2.2, i % 2 ? M : K, .27); ek("Sentromer", 0x4a2a7a, kure(V(3 + d, 1.5, .18), .1)); });
    // anafaz ve telofaz
    hucre(-1.6, -1.6, 1.15); ig(-1.6, -1.6);
    [-.5, -.17, .17, .5].forEach((d, i) => { for (const s of [-1, 1]) kol(-1.6 + d, -1.6 + s * .55, s > 0 ? -2.15 : .95, i % 2 ? M : K, .25); });
    for (const s of [-1, 1]) { const x = 1.8 + s * .85; hucre(x, -1.6, .9); ek("Çekirdek zarı", 0x8a6ac0, new THREE.TorusGeometry(.5, .035, 8, 40).translate(x, -1.6, .12)); for (let i = 0; i < 4; i++) kol(x + (i % 2 - .5) * .35, -1.6 + (i > 1 ? .18 : -.18), i * 1.3, i % 2 ? M : K, .18); }
    return bitir();
  },
  sinaps(mat) {
    const g = new THREE.Group(), { ek, bitir } = kur(mat);
    tek(g, mat, "Akson ucu (presinaptik)", 0xe0a85a, konik([[0, 4, 0, .45], [0, 2.9, 0, .5], [0, 2, 0, 1.75], [0, .9, 0, 1.9], [0, .5, 0, 1.4]]), .28);
    for (const [x, y] of [[-1, 1.7], [0, 2.1], [1, 1.65], [-.55, 1], [.6, .95]]) { ek("Sinaptik kesecik", 0x8a6ad0, new THREE.TorusGeometry(.27, .055, 10, 28).translate(x, y, .2)); for (let i = 0; i < 6; i++) ek("Nörotransmitter", 0x5ae08a, kure(V(x + Math.cos(i) * .14, y + Math.sin(i * 1.7) * .14, .2), .055)); }
    for (const s of [-1, 1]) { ek("Mitokondri", 0xc8503a, yumru(V(s * .6, 2.75, .2), .18, .34, .18, .04)); ek("Ca²⁺ kanalı", 0x2f9aa8, sil(V(s * 1.75, .75, 0), V(s * 1.35, 1, .2), .13)); }
    ek("Postsinaptik zar", 0xd8667a, boru(Array.from({ length: 13 }, (_, i) => V(-3 + i * .5, -.75 - (Math.abs(i - 6) > 4 ? .35 : 0), 0)), .22));
    ek("Dendrit", 0xd88a9a, yumru(V(0, -1.7), 2.4, .75, .6, .06));
    for (let i = 0; i < 7; i++) for (const s of [-.11, .11]) ek("Reseptör", M, sil(V(-1.5 + i * .5 + s, -.65, .15), V(-1.5 + i * .5 + s * 1.6, -.3, .15), .065));
    g.add(...bitir().children);
    for (let i = 0; i < 7; i++) tanecik(g, mat, "Nörotransmitter", 0x5ae08a, [V((i - 3) * .35, .55, .3), V((i - 3) * .45 + .15, .1, .35), V(-1.5 + i * .5, -.38, .2)], 3, .075, .3 + i * .02);
    return g;
  },
  sarkomer(mat) {
    const g = new THREE.Group(), sabit = kur(mat);
    for (const s of [-1, 1]) {
      const h = kur(mat);
      for (let k = -4; k <= 4; k++) h.ek("Z çizgisi", 0x4a2a7a, kure(V(s * 3.4, k * .36 + (k % 2) * .08), .14));
      h.ek("Z çizgisi", 0x4a2a7a, sil(V(s * 3.4, -1.6), V(s * 3.4, 1.6), .08));
      for (let j = -2; j <= 2; j++) for (let i = 0; i < 19; i++) for (const f of [0, Math.PI]) h.ek("Aktin (ince filament)", 0xe8605a, kure(V(s * (3.3 - i * .13), j * .68 + .34 * (j < 2 ? 1 : 1) - .34 + Math.sin(i * .9 + f) * .075, Math.cos(i * .9 + f) * .075), .085));
      for (const m of h.bitir().children.slice()) { m.userData.hareket = (o: THREE.Object3D, t: number) => (o.position.x = -s * .38 * (1 - Math.cos(t * 2))); g.add(m); }
    }
    for (let j = -2; j < 2; j++) {
      const y = j * .68 + .34;
      sabit.ek("Miyozin (kalın filament)", 0x3f6fc0, sil(V(-1.9, y), V(1.9, y), .11));
      for (let i = 0; i < 11; i++) for (const s of [-1, 1]) for (const u of [-1, 1]) sabit.ek("Miyozin başı", 0x7aa8f0, boru([V(s * (.35 + i * .145), y), V(s * (.45 + i * .145), y + u * .2), V(s * (.53 + i * .145), y + u * .22)], .04));
    }
    sabit.ek("M çizgisi", 0x2a7a5a, sil(V(0, -1.2), V(0, 1.2), .07));
    g.add(...sabit.bitir().children); return g;
  },
  villus(mat) {
    const g = new THREE.Group(), { ek, bitir } = kur(mat);
    ek("Bağırsak duvarı", 0xd8948a, new THREE.BoxGeometry(6.4, .8, 1.6).translate(0, -2.3, -.2));
    [-2, 0, 2].forEach((x, v) => {
      const h = v === 1 ? 2.6 : 2;
      tek(g, mat, "Epitel tabakası", 0xf0a8a0, konik([[x, -2, 0, .85], [x, -.6, 0, .72], [x, h - .8, 0, .66], [x, h - .2, 0, .5], [x, h, 0, .03]]), .25);
      for (let i = 0; i < 16; i++) for (const s of [-1, 1]) ek("Mikrovillus", 0xf8d0c0, sil(V(x + s * .68, -1.6 + i * (h + 1.1) / 16, .15), V(x + s * .9, -1.6 + i * (h + 1.1) / 16, .15), .025));
      ek("Lenf kılcalı (lakteal)", 0xc8d840, konik([[x, -2.4, 0, .14], [x, h - .6, 0, .17], [x, h - .45, 0, .02]]));
      for (const s of [-1, 1]) ek(s < 0 ? "Atardamar kılcalı" : "Toplardamar kılcalı", s < 0 ? K : M, boru([V(x + s * .45, -2.4), V(x + s * .45, -.5, .2), V(x + s * .38, h - .7, .2), V(x, h - .35, .2)], .07));
      for (let i = 0; i < 6; i++) ek("Kılcal ağ", 0x9a4c94, boru([V(x - .44, -1.3 + i * h * .38, .2), V(x, -1.15 + i * h * .38, .45), V(x + .44, -1.3 + i * h * .38, .2)], .03));
    });
    g.add(...bitir().children);
    for (let i = 0; i < 9; i++) { const x = [-2, 0, 2][i % 3], s = i % 2 ? 1 : -1, y = -.8 + (i % 4) * .5; tanecik(g, mat, "Besin molekülü", i % 3 ? 0xffd040 : 0x8ae06a, [V(x + s * 1.3, y + .3, .5), V(x + s * .7, y, .4), V(x + s * .4, y - .4, .25)], 3, .07, .25); }
    return g;
  },
  replikasyon(mat) {
    const { ek, bitir } = kur(mat), renk = [0xe0a826, 0x48a468, 0x8458bc, 0xd8663a];
    const ust = (x: number) => (x > 0 ? .35 : .35 + 1.25 * Math.min(1, -x / 1.6));
    for (const s of [1, -1]) {
      ek("Kalıp zincir", 0x3f78cc, boru(Array.from({ length: 40 }, (_, i) => { const x = -3.8 + i * .2; return V(x, s * ust(x), 0); }), .11));
      for (let i = 0; i < 38; i++) { const x = -3.7 + i * .2, y = s * ust(x); ek("Bazlar", renk[(i * 3) % 4], sil(V(x, y), V(x, y - s * .3), .055, 6)); if (x > 0) continue; if (s > 0 || Math.abs((x + 2.1) % 1.3) > .15) ek("Yeni bazlar", renk[3 - (i * 3) % 4], sil(V(x, y - s * .32), V(x, y - s * .6), .055, 6)); }
    }
    ek("Öncü zincir (kesintisiz)", 0xd8483c, boru(Array.from({ length: 17 }, (_, i) => { const x = -3.8 + i * .2; return V(x, ust(x) - .62); }), .1));
    for (const [a, b] of [[-3.8, -2.85], [-2.65, -1.55], [-1.35, -.75]]) { ek("Okazaki parçası", 0xd8483c, boru(Array.from({ length: 8 }, (_, i) => { const x = a + (b - a) * i / 7; return V(x, -ust(x) + .62); }), .1)); ek("RNA primeri", 0x5ae08a, sil(V(b - .25, -ust(b - .25) + .62), V(b, -ust(b) + .62), .14)); }
    ek("Helikaz", 0xc85c84, new THREE.TorusGeometry(.55, .22, 16, 6).rotateY(Math.PI / 2).translate(.15, 0, 0));
    for (const [x, y] of [[-3.8, .95], [-1, -.5]]) ek("DNA polimeraz", 0x2f9aa8, yumru(V(x + .2, y, -.25), .5, .6, .3, .06));
    ek("DNA ligaz", 0xe8862c, yumru(V(-2.75, -1.05, .15), .22, .28, .22, .08));
    for (let i = 0; i < 4; i++) ek("Tek zincir bağlayıcı protein", 0xb0a848, kure(V(-.3 - i * .16, -ust(-.3 - i * .16) - .14), .13));
    return bitir();
  },
  antikor(mat) {
    const { ek, bitir } = kur(mat);
    for (const s of [-1, 1]) {
      ek("Ağır zincir", s < 0 ? 0x3f78cc : 0x5a90e0, konik([[s * .24, -2.8, 0, .27], [s * .24, -1, 0, .3], [s * .3, .1, 0, .16], [s * 1.1, 1, 0, .29], [s * 2.1, 2.15, 0, .27]]));
      ek("Hafif zincir", 0x48a468, konik([[s * .95, .25, .1, .1], [s * 1.6, .85, .15, .27], [s * 2.65, 1.95, .1, .25]]));
      ek("Değişken bölge (antijen bağlar)", 0xe8862c, yumru(V(s * 2.15, 2.2), .33, .4, .32, .08)); ek("Değişken bölge (antijen bağlar)", 0xf0b83c, yumru(V(s * 2.68, 2), .32, .37, .3, .08));
      ek("Disülfür bağı", 0xffe040, sil(V(s * 1.1, .75, .2), V(s * 1.4, .65, .25), .06));
      ek("Antijen", 0xc0262e, yumru(V(s * 2.85, 2.85), .45, .45, .45, .2));
    }
    for (const y of [-.25, .02]) ek("Disülfür bağı", 0xffe040, sil(V(-.27, y, .2), V(.27, y, .2), .06));
    return bitir();
  },
  stoma(mat) {
    const g = new THREE.Group(), { ek, bitir } = kur(mat);
    for (let i = 0; i < 12; i++) { const a = i * .524; ek("Epidermis hücresi", i % 2 ? 0xa8c97a : 0xbcd98c, yumru(V(Math.cos(a) * 2.6, Math.sin(a) * 2.9, -.35), .85, .85, .35, .09)); }
    ek("Yaprak içi hava boşluğu", 0x14301c, yarim(.9, 1.6, .6, 0, 0, -.15));
    g.add(...bitir().children);
    for (const s of [-1, 1]) {
      const h = kur(mat);
      h.ek("Bekçi hücresi", 0x4aa040, konik([[s * .1, 1.7, 0, .18], [s * .65, 1, 0, .48], [s * .75, 0, 0, .5], [s * .65, -1, 0, .48], [s * .1, -1.7, 0, .18]]));
      h.ek("İç çeper (kalın)", 0xd8eea0, boru([V(s * .03, 1.5, .25), V(s * .28, .8, .4), V(s * .3, 0, .45), V(s * .28, -.8, .4), V(s * .03, -1.5, .25)], .07));
      for (let i = 0; i < 9; i++) h.ek("Kloroplast", 0x1f6a2a, kure(V(s * (.72 + Math.sin(i * 2) * .18), -1.1 + i * .27, .48), .11, 1, 1.4, .6));
      for (const m of h.bitir().children.slice()) { m.userData.hareket = (o: THREE.Object3D, t: number) => (o.position.x = s * .15 * (Math.sin(t * 1.2) - .3)); g.add(m); }
    }
    for (const [x, y] of [[0, .4], [0, -.4]]) tanecik(g, mat, "Su buharı", 0x9fe4ff, [V(x, y, -.4), V(x, y * 1.4, .6), V(x * 2, y * 2.5, 1.5)], 5, .06, .22);
    return g;
  },
  gamet(mat) {
    const g = new THREE.Group(), { ek, bitir } = kur(mat);
    ek("Zona pellucida", 0xa8d0f0, yarim(2.15, 2.15, 1), .4); ek("Zona pellucida", 0xc8e4ff, new THREE.TorusGeometry(2.05, .14, 12, 80));
    ek("Yumurta sitoplazması", 0xf0c878, yarim(1.8, 1.8, .85)); ek("Yumurta çekirdeği", 0x8a4fa8, yumru(V(.35, .25, -.25), .55, .55, .4, .03));
    for (let i = 0; i < 80; i++) { const a = i * 2.4, r = 2.4 + (i % 4) * .17; ek("Korona radiata", i % 2 ? 0xe89ab0 : 0xd87898, kure(V(Math.cos(a) * r, Math.sin(a) * r, -.3), .17)); }
    const x = -4.4;
    ek("Akrozom", 0xe8862c, yumru(V(x + .2, 0), .26, .24, .2, .02)); ek("Sperm başı (çekirdek)", 0x5a58b4, yumru(V(x - .18, 0), .38, .28, .23, .01));
    for (let i = 0; i < 70; i++) ek("Orta parça (mitokondri)", 0xc8503a, kure(V(x - .58 - i * .012, Math.cos(i * .7) * .12, Math.sin(i * .7) * .12), .06));
    g.add(...bitir().children);
    const kuyruk = tek(g, mat, "Kamçı", 0xd8d0f0, boru(Array.from({ length: 50 }, (_, i) => V(x - 1.4 - i * .06, Math.sin(i * .3) * i * .006, Math.cos(i * .3) * i * .006)), .045));
    kuyruk.userData.hareket = (o: THREE.Object3D, t: number) => (o.rotation.x = t * 9);
    return g;
  },
} satisfies Record<string, (mat: Mat) => THREE.Group>);

Object.assign(bilgiler, {
  "Sentrozom": "İğ ipliklerini düzenler.", "Miyozin başı": "ATP kullanarak aktini sarkomerin ortasına çeker.", "Z çizgisi": "Sarkomerin sınırıdır; kasılmada birbirine yaklaşır.", "Lenf kılcalı (lakteal)": "Yağların emildiği lenf damarıdır.",
  "Helikaz": "DNA çift sarmalını açar.", "DNA polimeraz": "Yeni zinciri 5′→3′ yönünde uzatır.", "DNA ligaz": "Okazaki parçalarını birleştirir.", "Okazaki parçası": "Kesintili zincirde oluşan kısa DNA parçasıdır.",
  "Reseptör": "Nörotransmitteri bağlar.", "Bekçi hücresi": "Su alınca şişer ve stomayı açar.", "Akrozom": "Yumurta çevresini geçmeye yarayan enzimleri taşır.",
});
