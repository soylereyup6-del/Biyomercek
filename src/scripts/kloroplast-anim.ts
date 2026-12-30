// Aşama 3: Kloroplastın ayrıntılı 3B iç yapısı ve aşamalı fotosentez mekanizması
import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

type Mat = (renk: number, saydam?: number, kabarti?: number) => THREE.Material;
type Etiket = { e: HTMLSpanElement; p: THREE.Vector3; asama?: number };

const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

const ASAMALAR = [
  {
    baslik: "1/5 · Kloroplast anatomisi",
    metin: "Çift zarlı yapı içinde sıvı stroma ve üst üste dizili tilakoit disklerinden oluşan granumlar yer alır.",
    cam: V(.4, .35, 7.6),
    hedef: V(0, 0, 0),
  },
  {
    baslik: "2/5 · Işığın soğurulması",
    metin: "Işık fotonları tilakoit zarındaki klorofil pigmentlerine (Fotosistem II ve I) çarpar; elektronlar yüksek enerjiye çıkar.",
    cam: V(-.55, .4, 3.9),
    hedef: V(-.55, .05, -.15),
  },
  {
    baslik: "3/5 · Suyun fotolizi ve proton birikimi",
    metin: "Su (H₂O) parçalanarak O₂ açığa çıkar; elektronlar zincir boyunca akarken H⁺ protonları tilakoit lümenine pompalanır.",
    cam: V(-.15, .25, 3.6),
    hedef: V(-.15, .02, -.15),
  },
  {
    baslik: "4/5 · ATP sentaz ve NADPH üretimi",
    metin: "Lümen içindeki H⁺ protonları ATP sentaz türbininden stromaya dönerken ATP üretilir; elektronlar NADPH oluşturur.",
    cam: V(.65, .2, 3.5),
    hedef: V(.55, .05, -.15),
  },
  {
    baslik: "5/5 · Calvin döngüsü (stroma)",
    metin: "Stromada CO₂, ışığa bağımlı tepkimelerden gelen ATP ve NADPH ile birleşerek şeker (glikoz öncülü) üretir.",
    cam: V(1.15, -.1, 4.1),
    hedef: V(1.0, -.15, -.1),
  },
];

export function kloroplastKur(
  kutu: HTMLElement,
  mat: Mat,
  kamera: THREE.PerspectiveCamera,
  kontrol: OrbitControls
) {
  const grup = new THREE.Group();
  const etiketler: Etiket[] = [];
  const yarim = new THREE.SphereGeometry(1, 56, 32, Math.PI, Math.PI);
  const kure = new THREE.SphereGeometry(1, 20, 14);
  const disk = new THREE.CylinderGeometry(.34, .34, .085, 28);

  const ekle = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    m: THREE.Material,
    p: [number, number, number] = [0, 0, 0],
    s: number | [number, number, number] = 1
  ) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(p[0], p[1], p[2]);
    typeof s === "number" ? o.scale.setScalar(s) : o.scale.set(s[0], s[1], s[2]);
    parent.add(o);
    return o;
  };
  const boru = (n: THREE.Vector3[], k: number, m: THREE.Material) =>
    ekle(grup, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n), n.length * 10, k, 10), m);

  // --- Dış zar, zarlar arası boşluk, iç zar, stroma
  ekle(grup, yarim, mat(0x2d7a31, 1, 2), [0, 0, 0], [2.7, 1.55, .95]);
  ekle(grup, yarim, mat(0x9fd16b, .92, .5), [0, 0, .01], [2.45, 1.35, .82]);
  for (const [a, b, k, c] of [[2.68, 1.53, .055, 0x2d7a31], [2.45, 1.35, .042, 0x6ab04c]] as const) {
    const t = ekle(grup, new THREE.TorusGeometry(1, k, 12, 96), mat(c));
    t.scale.set(a, b, 1);
  }

  // --- Granum yığınları (tilakoitler) ve stroma lamelleri
  const granumlar: [number, number][] = [[-1.55, .05], [-.75, .45], [-.1, -.45], [.55, .28], [1.45, -.2]];
  granumlar.forEach(([gx, gy], i) => {
    for (let j = 0; j < 6; j++) ekle(grup, disk, mat(0x1f6b2c, 1, 1), [gx, gy - .28 + j * .105, -.25]);
    if (i) boru([V(...granumlar[i - 1], -.25), V((gx + granumlar[i - 1][0]) / 2, (gy + granumlar[i - 1][1]) / 2, -.35), V(gx, gy, -.25)], .042, mat(0x4f9a3a));
  });

  // --- Nişasta tanesi ve kloroplast DNA halkası + stroma ribozomları
  ekle(grup, kure, mat(0xf4f0d8, 1, 1), [.45, -.75, -.15], [.34, .19, .14]);
  boru([V(-1.1, -.65, -.15), V(-.82, -.85, -.15), V(-.58, -.65, -.15), V(-.88, -.55, -.15), V(-1.1, -.65, -.15)], .028, mat(0xc04a7a));
  const riboMat = mat(0xf4ecc8, 1, 0);
  for (let i = 0; i < 36; i++) {
    const a = i * 1.7, r = .5 + (i % 7) * .25;
    ekle(grup, kure, riboMat, [Math.cos(a) * r * 1.3, Math.sin(a) * r * .7, -.28], .032);
  }

  // --- Aktif mekanizma sahnesi: Tilakoit zarı kesiti, PSII, PSI, ATP Sentaz, Calvin döngüsü
  const ps2 = ekle(grup, new THREE.CylinderGeometry(.14, .16, .22, 16), mat(0x2ecc71, 1, 2), [-.75, .45, -.05]);
  ps2.rotation.x = Math.PI / 2;
  const ps1 = ekle(grup, new THREE.CylinderGeometry(.13, .14, .2, 16), mat(0x27ae60, 1, 2), [-.05, .25, -.05]);
  ps1.rotation.x = Math.PI / 2;

  // ATP Sentaz (F0 tabanı + dönen F1 başlığı)
  const atpSentaz = new THREE.Group();
  atpSentaz.position.set(.55, .28, .05);
  ekle(atpSentaz, new THREE.CylinderGeometry(.12, .12, .18, 16), mat(0x8e44ad), [0, 0, -.12]).rotation.x = Math.PI / 2;
  const rotor = new THREE.Group();
  rotor.position.set(0, 0, .06);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ekle(rotor, kure, mat(i % 2 ? 0xbb8fce : 0x9b59b6), [Math.cos(a) * .09, Math.sin(a) * .09, 0], .065);
  }
  atpSentaz.add(rotor);
  grup.add(atpSentaz);

  // Calvin döngüsü halkası (stromada)
  const calvinHalka = ekle(grup, new THREE.TorusGeometry(.42, .04, 12, 48), mat(0x48c9b0, .85), [1.1, -.25, -.05]);

  // --- Hareketli moleküller
  const fotonlar = Array.from({ length: 4 }, (_, i) => ({
    o: ekle(grup, kure, new THREE.MeshBasicMaterial({ color: 0xffe45c }), [0, 0, 0], .055),
    faz: i / 4,
  }));
  const elektronlar = Array.from({ length: 4 }, (_, i) => ({
    o: ekle(grup, kure, new THREE.MeshBasicMaterial({ color: 0x5dade2 }), [0, 0, 0], .042),
    faz: i / 4,
  }));
  const protonlar = Array.from({ length: 6 }, (_, i) => ({
    o: ekle(grup, kure, new THREE.MeshBasicMaterial({ color: 0xff6b81 }), [0, 0, 0], .045),
    faz: i / 6,
  }));
  const o2 = ekle(grup, kure, new THREE.MeshBasicMaterial({ color: 0xff8a65 }), [-.8, .7, .2], .07);
  const atpMol = ekle(grup, kure, new THREE.MeshBasicMaterial({ color: 0xf1c40f }), [.7, .2, .15], .075);
  const nadphMol = ekle(grup, kure, new THREE.MeshBasicMaterial({ color: 0x76d7c4 }), [.3, .1, .15], .07);
  const co2Mol = ekle(grup, kure, new THREE.MeshBasicMaterial({ color: 0xd5dbdb }), [1.5, .4, .1], .065);
  const sekerMol = ekle(grup, new THREE.OctahedronGeometry(.09), new THREE.MeshBasicMaterial({ color: 0xf8c471 }), [1.1, -.8, .1]);

  // --- Etiketler (anatomi + aşamaya özel moleküller)
  const ekleEtiket = (yazi: string, x: number, y: number, z: number, mol = false, asama?: number) => {
    const e = document.createElement("span");
    e.textContent = yazi;
    if (mol) e.className = "mol";
    kutu.append(e);
    etiketler.push({ e, p: V(x, y, z), asama });
  };

  ekleEtiket("Dış zar", -2.55, .45, .15, false, 0);
  ekleEtiket("İç zar", 2.25, -.35, .15, false, 0);
  ekleEtiket("Granum (tilakoit yığını)", -1.55, .65, -.1, false, 0);
  ekleEtiket("Stroma lameli", -.1, .05, -.25, false, 0);
  ekleEtiket("Stroma", .1, .95, -.1, false, 0);
  ekleEtiket("Nişasta tanesi", .45, -.95, -.1, false, 0);
  ekleEtiket("Kloroplast DNA’sı", -.88, -.92, -.1, false, 0);

  ekleEtiket("Foton (ışık)", -1.0, 1.15, .45, true, 1);
  ekleEtiket("Fotosistem II", -.75, .3, .15, false, 1);
  ekleEtiket("H₂O → O₂", -1.1, .65, .25, true, 2);
  ekleEtiket("e⁻ taşıma zinciri", -.38, .42, .12, true, 2);
  ekleEtiket("H⁺ proton gradyanı", .15, .1, .15, true, 2);
  ekleEtiket("ATP sentaz", .55, .52, .18, false, 3);
  ekleEtiket("ATP", .78, .12, .25, true, 3);
  ekleEtiket("NADPH", .22, -.08, .25, true, 3);
  ekleEtiket("Calvin döngüsü", 1.1, -.25, .15, false, 4);
  ekleEtiket("CO₂", 1.65, .35, .2, true, 4);
  ekleEtiket("Şeker (glikoz)", 1.1, -.85, .2, true, 4);

  // --- Arayüz: Aşama metni ve Oynat / Duraklat / Önceki / Sonraki / Başa al
  const adimYazi = document.createElement("p");
  adimYazi.className = "adim";
  kutu.append(adimYazi);

  const arac = kutu.querySelector(".arac3b")!;
  const dugme = (yazi: string) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = yazi;
    arac.append(b);
    return b;
  };
  const bOnce = dugme("◀ Önceki");
  const bOynat = dugme("Duraklat");
  const bSonra = dugme("Sonraki ▶");
  const bBasa = dugme("Başa al");

  let asama = 0;
  let oynuyor = true;
  let sure = 0;
  let camGecis: { basP: THREE.Vector3; basH: THREE.Vector3; t: number } | null = null;

  const asamaSec = (yeni: number) => {
    asama = (yeni + ASAMALAR.length) % ASAMALAR.length;
    sure = 0;
    const a = ASAMALAR[asama];
    adimYazi.textContent = `${a.baslik}: ${a.metin}`;
    camGecis = { basP: kamera.position.clone(), basH: kontrol.target.clone(), t: performance.now() };
    etiketGuncelle();
  };

  let etiketAcik = innerWidth >= 600;
  const etiketGuncelle = () => {
    for (const x of etiketler) {
      x.e.hidden = !etiketAcik || (x.asama !== undefined && x.asama !== 0 && x.asama !== asama);
    }
  };

  bOnce.onclick = () => asamaSec(asama - 1);
  bSonra.onclick = () => asamaSec(asama + 1);
  bBasa.onclick = () => { oynuyor = true; bOynat.textContent = "Duraklat"; asamaSec(0); };
  bOynat.onclick = () => { oynuyor = !oynuyor; bOynat.textContent = oynuyor ? "Duraklat" : "Oynat"; };

  asamaSec(0);

  return {
    grup,
    etiketler,
    setEtiketAcik: (acik: boolean) => { etiketAcik = acik; etiketGuncelle(); },
    guncelle: (dt: number, zaman: number) => {
      if (camGecis) {
        const k = Math.min((performance.now() - camGecis.t) / 650, 1), s = k * k * (3 - 2 * k);
        kamera.position.lerpVectors(camGecis.basP, ASAMALAR[asama].cam, s);
        kontrol.target.lerpVectors(camGecis.basH, ASAMALAR[asama].hedef, s);
        if (k === 1) camGecis = null;
      }
      if (!oynuyor) return;
      sure += dt;

      // Fotonlar: üstten PSII/PSI'e iner
      fotonlar.forEach((f, i) => {
        const p = (zaman * .55 + f.faz) % 1;
        const hedefX = i % 2 ? -.75 : -.05;
        f.o.position.set(hedefX - .35 * (1 - p), .45 + 1.1 * (1 - p), .55 * (1 - p));
        f.o.visible = asama === 1 || asama === 0;
      });

      // Elektronlar: PSII -> PSI -> NADP+
      elektronlar.forEach((e) => {
        const p = (zaman * .45 + e.faz) % 1;
        e.o.position.set(-.75 + p * 1.05, .45 - Math.sin(p * Math.PI) * .12, -.02 + Math.sin(p * 6) * .04);
        e.o.visible = asama >= 1 && asama <= 3;
      });

      // O2 çıkışı
      const o2p = (zaman * .4) % 1;
      o2.position.set(-.8 - o2p * .4, .55 + o2p * .65, .05 + o2p * .35);
      o2.visible = asama === 2;

      // H+ protonları: lümenden ATP sentaz içinden stromaya geçer
      protonlar.forEach((h) => {
        const p = (zaman * .5 + h.faz) % 1;
        h.o.position.set(.1 + p * .45, .15 + Math.sin(p * Math.PI) * .13, -.15 + p * .35);
        h.o.visible = asama === 2 || asama === 3;
      });

      // ATP sentaz dönüşü & ATP/NADPH hareketi
      rotor.rotation.z += dt * (asama === 3 ? 5.5 : 1.5);
      const ap = (zaman * .42) % 1;
      atpMol.position.lerpVectors(V(.55, .28, .12), V(1.05, -.15, .05), ap);
      nadphMol.position.lerpVectors(V(.2, .18, .12), V(.95, -.25, .05), ap);
      atpMol.visible = nadphMol.visible = asama >= 3;

      // Calvin döngüsü: CO2 girişi, halka dönüşü ve şeker çıkışı
      calvinHalka.rotation.z -= dt * (asama === 4 ? 1.8 : .4);
      const cp = (zaman * .38) % 1;
      co2Mol.position.lerpVectors(V(1.9, .45, .2), V(1.25, -.05, .05), cp);
      sekerMol.position.lerpVectors(V(1.1, -.45, .05), V(.8, -1.05, .2), cp);
      sekerMol.rotation.y += dt * 2;
      co2Mol.visible = sekerMol.visible = asama === 4;
    },
    temizle: () => {
      adimYazi.remove();
      bOnce.remove();
      bOynat.remove();
      bSonra.remove();
      bBasa.remove();
      etiketler.forEach((x) => x.e.remove());
    },
  };
}
