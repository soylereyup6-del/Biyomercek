// Ribozom (80S): mRNA üzerinde A, P, E bölgeleri ve adım adım protein sentezi
import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { sahneAraci, proteinGeo, V, type Mat, type Asama } from "./anim-arac";

const asm = (baslik: string, metin: string): Asama => ({ baslik, metin, cam: V(0, .4, 6), hedef: V(0, .25, 0) });
const ASAMALAR: Asama[] = [
  asm("1/6 · Ribozomun yapısı", "Ökaryot ribozomu (80S), büyük (60S) ve küçük (40S) alt birimden oluşur. tRNA’lar için A, P ve E bölgeleri vardır."),
  asm("2/6 · Başlama", "AUG başlama kodonu P bölgesindedir. UAC antikodonlu başlatıcı tRNA, metiyonini (Met) getirir."),
  asm("3/6 · Uzama: Alanin", "CGA antikodonlu tRNA, GCU kodonuna A bölgesinde bağlanır. Met ile Ala arasında peptit bağı kurulur ve ribozom bir kodon ilerler."),
  asm("4/6 · Uzama: Fenilalanin", "AAG antikodonlu tRNA, UUC ile eşleşir. Zincir Phe’ye aktarılır; boşalan tRNA E bölgesinden ayrılır."),
  asm("5/6 · Uzama: Glisin", "CCU antikodonlu tRNA, GGA ile eşleşir. Zincir uzar ve büyük alt birimdeki çıkış tünelinden dışarı ilerler."),
  asm("6/6 · Sonlanma", "UAA durma kodonuna tRNA değil, salma faktörü bağlanır. Polipeptit serbest kalır ve alt birimler ayrılır."),
];
const KODON = ["AUG", "GCU", "UUC", "GGA", "UAA"], ANTI = ["UAC", "CGA", "AAG", "CCU"], AA = ["Met", "Ala", "Phe", "Gly"];
const BAZ: Record<string, number> = { A: 0x2ecc71, U: 0xe74c3c, G: 0xf1c40f, C: 0x3498db };
const AARENK = [0xff7f50, 0x9b59b6, 0x1abc9c, 0xf39c12];
const G = .75; // kodon aralığı
const yumusak = (x: number) => { const k = Math.min(Math.max(x, 0), 1); return k * k * (3 - 2 * k); };

export function ribozomKur(kutu: HTMLElement, mat: Mat, kamera: THREE.PerspectiveCamera, kontrol: OrbitControls) {
  const a = sahneAraci(kutu, kamera, kontrol, ASAMALAR, tick);
  const { ekle, boru, etiket, etiketler, kure, grup } = a;
  const alt = (p: THREE.Object3D = grup) => { const g = new THREE.Group(); p.add(g); return g; };
  const puruzsuz = (c: number, o = 1) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .3, clearcoat: .7, transparent: o < 1, opacity: o, depthWrite: o === 1 });
  const buyuk = alt(), kucuk = alt();
  ekle(buyuk, proteinGeo(2), puruzsuz(0x8c9eff, .22), [0, .75, -.15], [1.65, 1.15, .8]);
  ekle(kucuk, proteinGeo(5), puruzsuz(0xffb877, .5), [0, -.75, -.1], [1.55, .48, .7]);

  // mRNA: omurga + her kodonda üç renkli baz
  const mrna = alt();
  boru([V(-2.6, -.6), V(0, -.6), V(2.6, -.6), V(5.6, -.6)], .06, mat(0xecf0f1), mrna);
  const baz = new THREE.CapsuleGeometry(.055, .16, 4, 10);
  KODON.forEach((k, i) => [...k].forEach((h, j) => ekle(mrna, baz, mat(BAZ[h]), [i * G + (j - 1) * .19, -.45, 0])));

  // tRNA: yonca yaprağının katlanmış L biçimi + antikodon bazları
  const eslesen: Record<string, string> = { A: "U", U: "A", G: "C", C: "G" };
  const trna = ANTI.map((_, i) => {
    const g = alt(), m = puruzsuz([0x26c6da, 0x66bb6a, 0x42a5f5, 0xec407a][i]);
    // yonca yaprağı: üç ilmek ve alıcı sap
    boru([V(-.06, -.17), V(-.05, .14), V(-.28, .12), V(-.36, .26), V(-.24, .38), V(-.05, .3), V(-.05, .66)], .045, m, g);
    boru([V(.06, -.17), V(.05, .14), V(.28, .12), V(.36, .26), V(.24, .38), V(.05, .3), V(.05, .58)], .045, m, g);
    for (const y of [-.08, .02, .12, .4, .5]) ekle(g, new THREE.CylinderGeometry(.018, .018, .1, 6), puruzsuz(0xffffff), [0, y, 0]).rotation.z = Math.PI / 2;
    [...KODON[i]].forEach((h, j) => ekle(g, baz, mat(BAZ[eslesen[h]]), [(j - 1) * .19, -.23, 0], .85));
    return g;
  });
  const zincir = AARENK.map((c) => ekle(grup, kure, puruzsuz(c), [0, 0, 0], .15));
  const bag = AARENK.slice(1).map(() => ekle(grup, new THREE.CylinderGeometry(.035, .035, 1, 8), mat(0xffffff)));
  const salma = ekle(grup, proteinGeo(9), mat(0xc0392b), [G, .1, 0], [.25, .45, .25]);

  // Sabit ve hareketli etiketler
  etiket("60S büyük alt birim", -1.5, 1.6, .3, false, 0);
  etiket("40S küçük alt birim", -1.4, -1.15, .3, false, 0);
  etiket("Çıkış tüneli", -.6, 1.75, 0, false, [0, 4]);
  ["E", "P", "A"].forEach((b, i) => etiket(`${b} bölgesi`, (i - 1) * G, -1, .5));
  etiket("Salma faktörü", 1.5, .4, .2, false, 5);
  const hareketli = (yazi: string) => { etiket(yazi, 0, 0, .2, true); return etiketler[etiketler.length - 1].p; };
  const kEt = KODON.map(hareketli), tEt = ANTI.map(hareketli), aEt = AA.map(hareketli);

  let onceki = -1, sure = 0;
  function tick(s: number, dt: number) {
    if (s !== onceki) { onceki = s; sure = 0; }
    sure += dt;
    const u = Math.min(sure / 6.5, 1);
    const uzama = s >= 2 && s <= 4, k = s - 1; // k: bu aşamada gelen amino asit
    const kay = yumusak((u - .6) / .3);
    const pos = s < 2 ? 0 : s === 5 ? 3 : k - 1 + kay;
    mrna.position.x = -pos * G;
    kEt.forEach((p, i) => p.set((i - pos) * G, -.78, Math.abs(i - pos) < 2.2 ? .2 : 99));
    const son = s === 0 ? -1 : s === 1 ? 0 : s === 5 ? 3 : k;
    trna.forEach((t, i) => {
      const x = (i - pos) * G;
      const gelis = i === son && (s === 1 || uzama) ? 1 - yumusak(u / .35) : 0;
      const cikis = Math.max(0, -x - G * .5);
      t.visible = i <= son && x > -1.6;
      t.position.set(x + gelis * 1.6 - cikis, gelis * 1.5 + cikis * .8, 0);
      tEt[i].set(t.position.x, t.position.y + .1, t.visible ? .25 : 99);
    });
    // Zincir: peptit bağı kurulunca yeni gelen tRNA’ya aktarılır
    const baglandi = uzama && u > .48;
    const n = s === 0 ? 0 : s === 1 ? 1 : s === 5 ? 4 : baglandi ? k + 1 : k;
    const tasiyan = baglandi ? trna[k] : trna[Math.max(0, s === 1 ? 0 : s === 5 ? 3 : k - 1)];
    const ayril = s === 5 ? yumusak((u - .4) / .5) : 0;
    const yer = (d: number) => V(tasiyan.position.x - .1 * d - ayril, tasiyan.position.y + .75 + .25 * d + ayril, .05 + Math.sin(d * 2) * .1);
    zincir.forEach((z, i) => {
      z.visible = i < n;
      if (i < n) z.position.copy(yer(n - 1 - i));
      if (uzama && i === k && !baglandi) { z.visible = true; z.position.set(trna[k].position.x, trna[k].position.y + .75, .05); }
      aEt[i].set(z.position.x + .22, z.position.y, z.visible ? .2 : 99);
    });
    bag.forEach((b, i) => {
      b.visible = i + 1 < n;
      const p = zincir[i].position, q = zincir[i + 1].position;
      b.position.lerpVectors(p, q, .5); b.scale.y = p.distanceTo(q);
      b.quaternion.setFromUnitVectors(V(0, 1), q.clone().sub(p).normalize());
    });
    salma.visible = s === 5 && u < .8;
    salma.position.y = .1 + (1 - yumusak(u / .35)) * 1.6;
    const acil = s === 5 ? yumusak((u - .75) / .25) : 0;
    buyuk.position.y = acil * .6; kucuk.position.y = -acil * .4;
  }

  a.baslat();
  tick(0, 0);
  return { grup, etiketler, setEtiketAcik: a.setEtiketAcik, guncelle: a.guncelle, temizle: a.temizle };
}
