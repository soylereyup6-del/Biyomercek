// Aşama 4: Mitokondrinin ayrıntılı 3B iç yapısı ve aşamalı hücresel solunum mekanizması
import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

type Mat = (renk: number, saydam?: number, kabarti?: number) => THREE.Material;
type Etiket = { e: HTMLSpanElement; p: THREE.Vector3; asama?: number };

const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

const ASAMALAR = [
  {
    baslik: "1/5 · Mitokondri anatomisi",
    metin: "Düz dış zar ile kıvrımlı iç zar (krista) arasında zarlar arası boşluk, içte ise enzimce zengin matriks bulunur.",
    cam: V(.35, .3, 7.4),
    hedef: V(0, 0, 0),
  },
  {
    baslik: "2/5 · Krebs döngüsü (matriks)",
    metin: "Pirüvat matrikse girer; Krebs döngüsünde CO₂ açığa çıkarken NADH ve FADH₂ elektron taşıyıcıları yüklenir.",
    cam: V(-1.0, .2, 3.8),
    hedef: V(-.95, -.05, -.1),
  },
  {
    baslik: "3/5 · Elektron taşıma zinciri",
    metin: "NADH/FADH₂ elektronları (e⁻) krista zarındaki protein komplekslerinden geçer; son alıcı O₂ su (H₂O) oluşturur.",
    cam: V(-.05, .3, 3.5),
    hedef: V(-.05, .15, -.1),
  },
  {
    baslik: "4/5 · Proton gradyanı",
    metin: "Elektronların enerjisiyle H⁺ protonları matriksten zarlar arası boşluğa pompalanarak elektrokimyasal fark oluşturur.",
    cam: V(.35, .35, 3.4),
    hedef: V(.35, .2, -.1),
  },
  {
    baslik: "5/5 · ATP sentaz ve ATP üretimi",
    metin: "H⁺ protonları ATP sentaz türbininden matrikse geri akarken dönen rotor ADP’den bol miktarda ATP sentezler.",
    cam: V(.9, .2, 3.4),
    hedef: V(.85, .1, -.05),
  },
];

export function mitokondriKur(
  kutu: HTMLElement,
  mat: Mat,
  kamera: THREE.PerspectiveCamera,
  kontrol: OrbitControls
) {
  const grup = new THREE.Group();
  const etiketler: Etiket[] = [];
  const yarim = new THREE.SphereGeometry(1, 56, 32, Math.PI, Math.PI);
  const kure = new THREE.SphereGeometry(1, 20, 14);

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

  // --- Dış zar, zarlar arası boşluk, kıvrımlı iç zar (kristalar)
  ekle(grup, yarim, mat(0xc25f3c, 1, 2), [0, 0, 0], [2.65, 1.35, .95]);
  ekle(grup, yarim, mat(0xf4c09a, .94, .5), [0, 0, .01], [2.38, 1.12, .8]);
  for (const [a, b, k, c] of [[2.63, 1.33, .052, 0xc25f3c], [2.38, 1.12, .04, 0xe0764a]] as const) {
    const t = ekle(grup, new THREE.TorusGeometry(1, k, 12, 96), mat(c));
    t.scale.set(a, b, 1);
  }

  // Krista kıvrımları
  for (let i = 0; i < 8; i++) {
    const x = -1.6 + i * .45;
    const h = 1.02 * Math.sqrt(Math.max(0, 1 - (x / 2.3) ** 2));
    const y = i % 2 ? 1 : -1;
    const k = boru([V(x, y * h, -.18), V(x + .06, y * h * .38, -.18), V(x, -y * h * .32, -.18)], .082, mat(0xe0764a, 1, 1));
    k.scale.z = 2.3;
    k.position.z = .26;
  }

  // Mitokondri DNA halkası ve matriks ribozomları
  boru([V(-.35, -.55, -.15), V(-.12, -.7, -.15), V(.1, -.55, -.15), V(-.12, -.42, -.15), V(-.35, -.55, -.15)], .025, mat(0x8a2f6a));
  const riboMat = mat(0xfff2d0, 1, 0);
  for (let i = 0; i < 32; i++) {
    const a = i * 1.9, r = .4 + (i % 6) * .25;
    ekle(grup, kure, riboMat, [Math.cos(a) * r * 1.35, Math.sin(a) * r * .55, -.25], .03);
  }

  // --- Aktif mekanizma: Krebs döngüsü, ETZ kompleksleri (I-IV), ATP Sentaz
  const krebsHalka = ekle(grup, new THREE.TorusGeometry(.36, .038, 12, 48), mat(0xe67e22, .9), [-.95, -.05, -.05]);
  for (const [cx, cy, c] of [[-.32, .22, 0x3498db], [-.05, .26, 0x2980b9], [.22, .24, 0x1f618d], [.48, .2, 0x5499c7]] as const) {
    ekle(grup, new THREE.CylinderGeometry(.08, .09, .18, 14), mat(c, 1, 2), [cx, cy, -.02]).rotation.x = Math.PI / 2;
  }

  // ATP Sentaz (F0 + dönen F1 başlığı)
  const atpSentaz = new THREE.Group();
  atpSentaz.position.set(.88, .12, .05);
  ekle(atpSentaz, new THREE.CylinderGeometry(.11, .11, .18, 16), mat(0x8e44ad), [0, 0, -.12]).rotation.x = Math.PI / 2;
  const rotor = new THREE.Group();
  rotor.position.set(0, 0, .06);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ekle(rotor, kure, mat(i % 2 ? 0xd2b4de : 0x9b59b6), [Math.cos(a) * .085, Math.sin(a) * .085, 0], .06);
  }
  atpSentaz.add(rotor);
  grup.add(atpSentaz);

  // --- Hareketli moleküller
  const piruvat = ekle(grup, kure, new THREE.MeshBasicMaterial({ color: 0xaf7ac5 }), [-1.6, .35, .15], .07);
  const co2 = ekle(grup, kure, new THREE.MeshBasicMaterial({ color: 0xd5dbdb }), [-.95, -.55, .15], .06);
  const elektronlar = Array.from({ length: 4 }, (_, i) => ({
    o: ekle(grup, kure, new THREE.MeshBasicMaterial({ color: 0x5dade2 }), [0, 0, 0], .042),
    faz: i / 4,
  }));
  const protonlar = Array.from({ length: 6 }, (_, i) => ({
    o: ekle(grup, kure, new THREE.MeshBasicMaterial({ color: 0xff6b81 }), [0, 0, 0], .045),
    faz: i / 6,
  }));
  const atpMol = ekle(grup, kure, new THREE.MeshBasicMaterial({ color: 0xf1c40f }), [.88, -.35, .15], .08);

  // --- Etiketler
  const ekleEtiket = (yazi: string, x: number, y: number, z: number, mol = false, asama?: number) => {
    const e = document.createElement("span");
    e.textContent = yazi;
    if (mol) e.className = "mol";
    kutu.append(e);
    etiketler.push({ e, p: V(x, y, z), asama });
  };

  ekleEtiket("Dış zar", -2.55, .35, .15, false, 0);
  ekleEtiket("İç zar (krista)", .2, .65, .15, false, 0);
  ekleEtiket("Zarlar arası boşluk", 0, -1.18, .1, false, 0);
  ekleEtiket("Matriks", 1.25, -.1, .1, false, 0);
  ekleEtiket("Mitokondri DNA’sı", -.12, -.75, -.05, false, 0);

  ekleEtiket("Pirüvat", -1.45, .35, .2, true, 1);
  ekleEtiket("Krebs döngüsü", -.95, -.05, .15, false, 1);
  ekleEtiket("CO₂", -.95, -.65, .2, true, 1);
  ekleEtiket("e⁻ taşıma zinciri", .08, .48, .15, true, 2);
  ekleEtiket("O₂ → H₂O", .55, .45, .2, true, 2);
  ekleEtiket("H⁺ proton gradyanı", .25, .72, .15, true, 3);
  ekleEtiket("ATP sentaz", .88, .4, .18, false, 4);
  ekleEtiket("ATP", .95, -.4, .25, true, 4);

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
  let camGecis: { basP: THREE.Vector3; basH: THREE.Vector3; t: number } | null = null;
  let etiketAcik = innerWidth >= 600;

  const etiketGuncelle = () => {
    for (const x of etiketler) {
      x.e.hidden = !etiketAcik || (x.asama !== undefined && x.asama !== 0 && x.asama !== asama);
    }
  };

  const asamaSec = (yeni: number) => {
    asama = (yeni + ASAMALAR.length) % ASAMALAR.length;
    const a = ASAMALAR[asama];
    adimYazi.textContent = `${a.baslik}: ${a.metin}`;
    camGecis = { basP: kamera.position.clone(), basH: kontrol.target.clone(), t: performance.now() };
    etiketGuncelle();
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

      // Krebs döngüsü
      krebsHalka.rotation.z -= dt * (asama === 1 ? 1.8 : .4);
      const kp = (zaman * .4) % 1;
      piruvat.position.lerpVectors(V(-1.7, .4, .2), V(-1.1, .1, .05), kp);
      co2.position.lerpVectors(V(-.95, -.25, .05), V(-.95, -.85, .25), kp);
      piruvat.visible = co2.visible = asama === 1;

      // Elektron taşıma zinciri
      elektronlar.forEach((e) => {
        const p = (zaman * .48 + e.faz) % 1;
        e.o.position.set(-.35 + p * .88, .22 + Math.sin(p * Math.PI) * .06, .02);
        e.o.visible = asama === 2 || asama === 3;
      });

      // Proton gradyanı ve ATP sentaz içinden dönüş
      protonlar.forEach((h) => {
        const p = (zaman * .5 + h.faz) % 1;
        if (asama === 3) {
          h.o.position.set(-.2 + h.faz * .7, .22 + p * .5, .05);
        } else {
          h.o.position.set(.88, .68 - p * .65, .08);
        }
        h.o.visible = asama === 3 || asama === 4;
      });

      // ATP sentaz rotor ve ATP çıkışı
      rotor.rotation.z += dt * (asama === 4 ? 5.8 : 1.4);
      const ap = (zaman * .45) % 1;
      atpMol.position.lerpVectors(V(.88, .05, .1), V(1.15, -.55, .2), ap);
      atpMol.visible = asama === 4;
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
