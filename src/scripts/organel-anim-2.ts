// Aşama 5 (Bölüm 2): Merkezi koful, Hücre zarı, Hücre duvarı ve Peroksizom 3B animasyonları
import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { sahneAraci, V, type Mat } from "./anim-arac";

export function kofulKur(kutu: HTMLElement, mat: Mat, kamera: THREE.PerspectiveCamera, kontrol: OrbitControls) {
  let ozSu: THREE.Mesh;
  const sular: THREE.Mesh[] = [];

  const s = sahneAraci(kutu, kamera, kontrol, [
    { baslik: "1/3 · Merkezi koful yapısı", metin: "Tonoplast adı verilen tek katlı zarla çevrilidir; içinde su, iyon ve organik maddeler bulunur.", cam: V(.2, .2, 7.2), hedef: V(0, 0, 0) },
    { baslik: "2/3 · Su girişi (osmoz)", metin: "Çözünmüş madde yoğunluğu arttığında su molekülleri tonoplasttan koful öz suyuna geçer.", cam: V(-1.2, .1, 4.4), hedef: V(-1.0, 0, 0) },
    { baslik: "3/3 · Turgor basıncı", metin: "Koful şişerek sitoplazmayı hücre duvarına doğru iter; oluşan turgor basıncı bitkiyi dik tutar.", cam: V(.2, .2, 6.4), hedef: V(0, 0, 0) },
  ], (a, _dt, z) => {
    const nabiz = a === 2 ? 1 + Math.sin(z * 2.2) * .045 : 1;
    ozSu.scale.set(2.3 * nabiz, 1.7 * nabiz, 1.05);
    sular.forEach((o, i) => {
      const p = (z * .45 + i * .25) % 1;
      o.position.lerpVectors(V(-2.8, (i - 1.5) * .65, .25), V(-.8, (i - 1.5) * .35, .1), p);
      o.visible = a >= 1;
    });
  });

  s.ekle(s.grup, new THREE.SphereGeometry(1, 56, 32, Math.PI, Math.PI), mat(0x3f86b8, 1, 1), [0, 0, 0], [2.4, 1.8, 1.2]);
  const kenar = s.ekle(s.grup, new THREE.TorusGeometry(1, .065, 12, 96), mat(0xbfe6ff));
  kenar.scale.set(2.4, 1.8, 1);
  ozSu = s.ekle(s.grup, s.kure, mat(0x8fd0ee, .24), [0, 0, 0], [2.3, 1.7, 1.05]);
  for (let i = 0; i < 6; i++) s.ekle(s.grup, new THREE.OctahedronGeometry(.15), mat(0xf0f4ff), [-1.2 + i * .45, (i % 2 ? .5 : -.6), -.2]);
  for (let i = 0; i < 4; i++) sular.push(s.mol(0x3498db, .08));

  s.etiket("Tonoplast (koful zarı)", -1.65, 1.35, .15, false, 0);
  s.etiket("Koful öz suyu", .2, .45, .2, false, 0);
  s.etiket("H₂O girişi (osmoz)", -2.0, .4, .25, true, 1);
  s.etiket("Turgor basıncı", 0, -1.35, .25, true, 2);
  s.baslat();
  return s;
}

export function zarKur(kutu: HTMLElement, mat: Mat, kamera: THREE.PerspectiveCamera, kontrol: OrbitControls) {
  let iyon: THREE.Mesh, gaz: THREE.Mesh;

  const s = sahneAraci(kutu, kamera, kontrol, [
    { baslik: "1/3 · Fosfolipit çift tabakası", metin: "Suyu seven (hidrofilik) başlar dışa, suyu sevmeyen (hidrofobik) yağ asidi kuyrukları içe bakar.", cam: V(.2, .35, 6.4), hedef: V(0, 0, 0) },
    { baslik: "2/3 · Küçük molekül difüzyonu", metin: "O₂ ve CO₂ gibi küçük, yüksüz moleküller fosfolipit tabakasından doğrudan geçebilir.", cam: V(-.2, .1, 4.0), hedef: V(-.2, 0, .2) },
    { baslik: "3/3 · Kanal proteini ile taşıma", metin: "İyonlar ve büyük kutuplu moleküller zardaki integral kanal proteinlerinden seçici olarak geçer.", cam: V(1.2, .1, 3.8), hedef: V(1.2, 0, .3) },
  ], (a, _dt, z) => {
    const p = (z * .42) % 1;
    gaz.position.set(-.3, 1.25 - p * 2.5, .2);
    gaz.visible = a === 1;
    iyon.position.set(1.2, 1.35 - p * 2.7, .42);
    iyon.visible = a === 2;
  });

  for (let i = 0; i < 15; i++) {
    for (let k = 0; k < 3; k++) {
      const x = -2.1 + i * .3, z = -.6 + k * .35;
      for (const y of [.52, -.52]) {
        s.ekle(s.grup, s.kure, mat(0xd8663a), [x, y, z], .13);
        s.boru([V(x - .05, y * .78, z), V(x - .05, y * .1, z)], .022, mat(0xf0c46a));
        s.boru([V(x + .05, y * .78, z), V(x + .05, y * .1, z)], .022, mat(0xf0c46a));
      }
    }
  }
  for (const x of [-1.2, 1.2]) {
    for (const d of [-.18, .18]) s.ekle(s.grup, new THREE.CapsuleGeometry(.18, 1.05, 6, 14), mat(0x6a58c0, 1, 3), [x + d, 0, .35]);
  }
  gaz = s.mol(0x5dade2, .08);
  iyon = s.mol(0xf1c40f, .09);

  s.etiket("Hidrofilik baş", -2.0, .75, .2, false, 0);
  s.etiket("Hidrofobik kuyruklar", -1.9, 0, .2, false, 0);
  s.etiket("O₂ / CO₂ difüzyonu", -.3, .95, .25, true, 1);
  s.etiket("Kanal proteini", 1.2, .9, .45, false, 2);
  s.etiket("İyon geçişi", 1.2, -1.05, .45, true, 2);
  s.baslat();
  return s;
}

export function duvarKur(kutu: HTMLElement, mat: Mat, kamera: THREE.PerspectiveCamera, kontrol: OrbitControls) {
  let su: THREE.Mesh;

  const s = sahneAraci(kutu, kamera, kontrol, [
    { baslik: "1/3 · Hücre duvarı katmanları", metin: "En dışta hücreleri birleştiren pektinli orta lamel, içte selüloz mikrofibril ağı ve hücre zarı bulunur.", cam: V(.2, .25, 6.8), hedef: V(0, 0, 0) },
    { baslik: "2/3 · Selüloz mikrofibril ağı", metin: "Çapraz dizilmiş selüloz lifleri hücreye yüksek mekanik dayanım sağlar ve şeklini korur.", cam: V(-.8, .2, 3.8), hedef: V(-.8, .2, .5) },
    { baslik: "3/3 · Plazmodezm kanalı", metin: "Duvarı aşan plazmodezm geçitleri komşu bitki hücreleri arasında su ve madde alışverişini sağlar.", cam: V(1.25, .15, 3.8), hedef: V(1.25, .15, .5) },
  ], (a, _dt, z) => {
    const p = (z * .45) % 1;
    su.position.set(1.25, 1.45 - p * 2.6, .75);
    su.visible = a === 2;
  });

  s.ekle(s.grup, new THREE.BoxGeometry(4.8, .24, 1.5), mat(0xd9a85a), [0, 1.32, 0]);
  s.ekle(s.grup, new THREE.BoxGeometry(4.8, 1.9, 1.3), mat(0x7f9f45, .5), [0, .2, -.1]);
  s.ekle(s.grup, new THREE.BoxGeometry(4.8, .16, 1.5), mat(0xd8663a), [0, -.92, 0]);
  for (let k = 0; k < 4; k++) {
    for (let i = 0; i < 10; i++) {
      const y = .9 - k * .46, x = -2.15 + i * .48;
      s.boru(k % 2 ? [V(x - .25, y - .16, .62), V(x + .25, y + .16, .62)] : [V(x - .22, y, .66), V(x + .22, y, .66)], .04, mat(0xd8eea0));
    }
  }
  s.ekle(s.grup, new THREE.CylinderGeometry(.18, .18, 2.7, 18), mat(0x2f6f7a), [1.25, .2, .72]);
  su = s.mol(0x3498db, .09);

  s.etiket("Orta lamel (pektin)", -1.5, 1.42, .75, false, 0);
  s.etiket("Hücre zarı", -1.5, -.95, .75, false, 0);
  s.etiket("Selüloz mikrofibrilleri", -.8, .45, .75, false, 1);
  s.etiket("Plazmodezm", 1.25, -.3, .95, false, 2);
  s.etiket("Su ve iyon geçişi", 1.25, .95, .85, true, 2);
  s.baslat();
  return s;
}

export function peroksizomKur(kutu: HTMLElement, mat: Mat, kamera: THREE.PerspectiveCamera, kontrol: OrbitControls) {
  let h2o2: THREE.Mesh, su: THREE.Mesh, o2: THREE.Mesh;

  const s = sahneAraci(kutu, kamera, kontrol, [
    { baslik: "1/3 · Peroksizom yapısı", metin: "Tek katlı zar içinde oksidasyon enzimleri ve yoğun kristal katalaz çekirdeği bulunur.", cam: V(.2, .2, 6.4), hedef: V(0, 0, 0) },
    { baslik: "2/3 · Yağ asidi oksidasyonu", metin: "Uzun zincirli yağ asitleri parçalanırken yan ürün olarak zehirli hidrojen peroksit (H₂O₂) oluşur.", cam: V(-.35, 0, 3.6), hedef: V(-.2, 0, 0) },
    { baslik: "3/3 · Katalaz ile arındırma", metin: "Katalaz enzimi H₂O₂’yi hızla zararsız suya (H₂O) ve oksijen gazına (O₂) dönüştürür.", cam: V(.35, 0, 3.6), hedef: V(.2, 0, 0) },
  ], (a, _dt, z) => {
    const p = (z * .45) % 1;
    h2o2.position.lerpVectors(V(-1.4, .3, .2), V(-.1, -.1, .1), p);
    h2o2.visible = a === 1;
    su.position.lerpVectors(V(.1, -.1, .1), V(1.3, -.5, .25), p);
    o2.position.lerpVectors(V(.1, -.1, .1), V(1.2, .65, .25), p);
    su.visible = o2.visible = a === 2;
  });

  const yarim = new THREE.SphereGeometry(1, 52, 28, Math.PI, Math.PI);
  s.ekle(s.grup, yarim, mat(0xb89a30, 1, 2), [0, 0, 0], 1.75);
  s.ekle(s.grup, yarim, mat(0xe8d478), [0, 0, .01], 1.62);
  s.ekle(s.grup, new THREE.TorusGeometry(1.68, .075, 10, 80), mat(0xf6e7a0));
  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      s.ekle(s.grup, new THREE.BoxGeometry(.22, .22, .22), mat(0x8a6d1a), [i * .26, j * .26 - .1, -.18]).rotation.z = .25;
    }
  }
  h2o2 = s.mol(0xe74c3c, .09);
  su = s.mol(0x3498db, .08);
  o2 = s.mol(0xff8a65, .08);

  s.etiket("Tek katlı zar", -1.25, 1.2, .15, false, 0);
  s.etiket("Kristal çekirdek (katalaz)", 0, -.58, .15, false, 0);
  s.etiket("H₂O₂ oluşur", -1.1, .35, .25, true, 1);
  s.etiket("H₂O", 1.15, -.5, .25, true, 2);
  s.etiket("O₂", 1.1, .6, .25, true, 2);
  s.baslat();
  return s;
}
