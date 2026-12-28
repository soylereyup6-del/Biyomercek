// Bitki ve bakteri (prokaryot) hücreleri
import * as THREE from "three";
type B = [string, number, string, string, string, string];
export const EK: Record<string, B> = {
  duvar: ["Hücre duvarı", 0x6f9a48, "Selüloz lifleri ve diğer polisakkaritler.", "Destek ve koruma sağlar, aşırı su alımında patlamayı önler.", "Hücre zarının dışında.", "Koful su aldıkça zar duvara basar; bu turgor basıncı bitkiyi dik tutar."],
  koful: ["Merkezi koful", 0x6fc3e0, "Tonoplast denen zarla çevrili büyük kese.", "Su, iyon ve atık depolar; turgoru sağlar.", "Hücrenin ortasında.", "İçine madde pompalanınca su ozmozla girer ve hücre gerginleşir."],
  kloroplast: ["Kloroplast", 0x3f8f3a, "Çift zar, tilakoit yığınları (granum) ve stroma.", "Fotosentez yapar.", "Sitoplazmada, koful çevresinde.", "Tilakoitlerde ışık enerjisiyle ATP ve NADPH üretilir; stromada Calvin döngüsü CO₂’den şeker yapımını sağlar."],
  nukleoid: ["Nükleoid", 0xb9a0ee, "Zarsız bölgede toplanmış, çoğunlukla tek ve halkasal DNA.", "Kalıtsal bilgiyi taşır.", "Sitoplazmanın ortası.", "Transkripsiyon sürerken aynı mRNA üzerinde translasyon başlayabilir."],
  plazmit: ["Plazmit", 0xf08fb0, "Küçük halkasal DNA; her bakteride bulunmaz.", "Antibiyotik direnci gibi ek genler taşıyabilir.", "Nükleoidden ayrı.", "Bağımsız eşlenir; bazıları konjugasyonla başka bakteriye aktarılır."],
  kapsul: ["Kapsül", 0x8fd8d0, "Çoğunlukla polisakkaritten jelimsi dış tabaka; her türde yoktur.", "Kurumaya ve bağışıklığa karşı korur, tutunmayı sağlar.", "Duvarın dışında.", "Fagositların bakteriyi yakalamasını zorlaştırır."],
  kamci: ["Kamçı", 0xe7c46a, "Flagellin proteininden sarmal iplik.", "Hareket sağlar.", "Zar ve duvardaki motora bağlı.", "Proton akışıyla dönen motor kamçıyı pervane gibi çevirir."],
  pilus: ["Pilus", 0xd9c9a0, "İnce, kısa protein uzantıları.", "Yüzeye tutunma; bazıları DNA aktarımı.", "Hücre yüzeyinde.", "Konjugasyon pilusu iki bakteriyi birbirine yaklaştırır."],
};
export const BAKTERI: Record<string, B> = {
  zar: ["Hücre zarı", 0x3fd0c9, "Fosfolipit çift tabakası ve proteinler.", "Madde alışverişi; solunum enzimlerini taşır.", "Duvarın içinde.", "Elektron taşıma sistemi zardadır; protonlar ATP sentazdan dönerken ATP üretilir."],
  ribozom: ["70S ribozom", 0x9fc4ee, "30S ve 50S alt birimleri.", "Protein sentezler.", "Sitoplazmada serbest.", "mRNA yazılırken bile okumaya başlayabilir."],
  duvar: ["Hücre duvarı", 0x6f9a48, "Peptidoglikan.", "Şekil ve dayanıklılık verir.", "Zarın dışında.", "Penisilin gibi antibiyotikler duvar yapımını bozar."],
};

type Arac = {
  v: (x: number, y: number, z: number) => THREE.Vector3;
  puruz: (g: THREE.BufferGeometry, a: number) => THREE.BufferGeometry;
  boru: (n: THREE.Vector3[], r: number) => THREE.BufferGeometry;
  renk: (id: string) => number;
};
export function turler(a: Arac, hayvan: Record<string, THREE.Group>) {
  const { v, puruz, boru } = a;
  function yap() {
    const kok = new THREE.Group(), g: Record<string, THREE.Group> = {};
    const grup = (id: string) => g[id] ?? ((g[id] = new THREE.Group()), (g[id].name = id), kok.add(g[id]), g[id]);
    function ekle(id: string, geo: THREE.BufferGeometry, p = v(0, 0, 0), opak = 1, renk = a.renk(id)) {
      const m = new THREE.MeshPhysicalMaterial({ color: renk, roughness: 0.4, clearcoat: 0.5, side: THREE.DoubleSide, transparent: true, opacity: opak, depthWrite: opak > 0.6 });
      m.userData.opak = opak;
      const o = new THREE.Mesh(geo, m);
      o.position.copy(p);
      grup(id).add(o);
      return o;
    }
    return { kok, g, grup, ekle };
  }
  // BİTKİ
  const B = yap();
  const kose = [[-3.6, -1.6], [-2.8, -2.7], [2.7, -2.75], [3.65, -1.5], [3.5, 1.8], [2.4, 2.75], [-2.7, 2.7], [-3.6, 1.5]];
  const hat = new THREE.CatmullRomCurve3(kose.map(([x, y]) => v(x, y, 0)), true, "catmullrom", 0.35).getPoints(120);
  const yol = (o: number) => hat.map((p) => new THREE.Vector2(p.x * o, p.y * o));
  const halka = (dis: number, ic: number, d: number) => {
    const s = new THREE.Shape(yol(dis));
    s.holes.push(new THREE.Path(yol(ic)));
    return new THREE.ExtrudeGeometry(s, { depth: d, bevelThickness: 0.1, bevelSize: 0.06, bevelSegments: 5 }).translate(0, 0, -1.1);
  };
  B.ekle("duvar", halka(1.06, 0.98, 1.7));
  B.ekle("zar", halka(0.965, 0.935, 1.55), v(0, 0, 0), 1, 0x3fd0c9);
  B.ekle("sitoplazma", new THREE.ExtrudeGeometry(new THREE.Shape(yol(0.97)), { depth: 0.15, bevelEnabled: false }).translate(0, 0, -1.3), v(0, 0, 0), 1, 0x1c5a50);
  B.ekle("koful", puruz(new THREE.SphereGeometry(1, 64, 48), 0.05).scale(1.9, 1.45, 0.7), v(-0.5, -0.2, -0.2), 0.55);
  // ortak organeller hayvan modelinden kopyalanır
  const kopya = (id: string, x: number, y: number, z: number, s: number) => {
    const k = B.grup(id);
    hayvan[id].children.forEach((o) => {
      const c = o.clone() as THREE.Mesh;
      c.material = (c.material as THREE.Material).clone();
      k.add(c);
    });
    k.position.set(x, y, z);
    k.scale.setScalar(s);
  };
  for (const id of ["cekirdek", "cekirdekcik", "ger", "ribozom"]) kopya(id, 2, 1.1, 0, 0.72);
  kopya("golgi", -2.9, 0.4, 0, 0.75);
  kopya("aer", 3.8, -1.1, 0, 0.7);
  kopya("mito", 0, 0, 0.1, 1.05);
  B.g.mito.children.splice(9).forEach((o) => (o.visible = false));
  for (const [x, y, d] of [[-2.6, -1.7, 0.4], [-2.4, 1.85, -0.3], [-0.2, 2.05, 0.05], [0.5, -2.05, -0.1], [2.55, -0.7, 1.4]]) {
    const c = v(x, y, 0.1), parca = [
      B.ekle("kloroplast", new THREE.SphereGeometry(1, 48, 32, Math.PI, Math.PI).scale(0.66, 0.36, 0.34), c),
      B.ekle("kloroplast", new THREE.TorusGeometry(1, 0.09, 12, 64).scale(0.65, 0.35, 0.5), c, 1, 0x67b34f),
      B.ekle("kloroplast", new THREE.BoxGeometry(0.95, 0.025, 0.03), c, 1, 0x8ed06a),
    ];
    for (const gx of [-0.38, -0.13, 0.13, 0.38])
      for (let i = -2; i <= 2; i++)
        parca.push(B.ekle("kloroplast", new THREE.CylinderGeometry(0.1, 0.1, 0.032, 24).translate(gx, i * 0.042 + gx * 0.08, 0), c, 1, 0x5fae45));
    parca.forEach((o) => (o.rotation.z = d));
  }
  // BAKTERİ
  const P = yap();
  const profil = (r: number) => Array.from({ length: 41 }, (_, i) => {
    const t = -Math.PI / 2 + (i / 40) * Math.PI;
    return new THREE.Vector2(Math.max(0.001, Math.cos(t) * r), Math.sin(t) * r + (i < 20 ? -1.4 : i > 20 ? 1.4 : 0));
  });
  const BAS = Math.PI / 2 - 0.15, BOY = Math.PI + 0.3;
  ([["kapsul", 1.95, 0.3], ["duvar", 1.7, 1], ["zar", 1.55, 1]] as [string, number, number][]).forEach(([id, r, opak]) => {
    P.ekle(id, new THREE.LatheGeometry(profil(r), 64, BAS, BOY).rotateZ(Math.PI / 2), v(0, 0, 0), opak);
    for (const f of [BAS, BAS + BOY])
      P.ekle(id, boru(profil(r).map((p) => v(-p.y, p.x * Math.sin(f), p.x * Math.cos(f))), 0.06), v(0, 0, 0), Math.max(opak, 0.6));
  });
  P.ekle("sitoplazma", new THREE.LatheGeometry(profil(1.48), 64, BAS, BOY).rotateZ(Math.PI / 2), v(0, 0, 0), 1, 0x1d5b60);
  for (let k = 0; k < 2; k++)
    P.ekle("nukleoid", boru(Array.from({ length: 34 }, (_, j) => v(Math.sin(j * 1.9 + k) * 1.15, Math.sin(j * 2.7 + k * 2) * 0.55, Math.cos(j * 1.3 + k) * 0.35 - 0.3)), 0.055));
  for (const [x, y] of [[1.9, 0.7], [-1.95, -0.6], [1.55, -0.85]]) P.ekle("plazmit", new THREE.TorusGeometry(0.25, 0.045, 12, 48), v(x, y, 0));
  for (let i = 0; i < 28; i++)
    P.ekle("ribozom", puruz(new THREE.SphereGeometry(0.09, 16, 12), 0.3).scale(1, 1.25, 1), v(Math.sin(i * 2.4) * 2.2, Math.sin(i * 4.1) * 1, Math.cos(i * 3.3) * 0.4 - 0.2), 1, 0x9fc4ee);
  const kamci = P.ekle("kamci", boru(Array.from({ length: 60 }, (_, i) => v(-i * 0.055, Math.sin(i * 0.42) * 0.3 * Math.min(1, i / 8), Math.cos(i * 0.42) * 0.3 * Math.min(1, i / 8))), 0.05), v(-3.3, 0, 0));
  for (let i = 0; i < 26; i++) {
    const t = i * 0.4833, ust = i % 2 ? 1 : -1, x = -1.6 + (i % 13) * 0.27;
    P.ekle("pilus", boru([v(x, ust * 1.68, Math.sin(t) * 0.2 - 0.3), v(x + 0.08, ust * 2.15, Math.sin(t * 2) * 0.3 - 0.4), v(x + Math.sin(t) * 0.2, ust * 2.5, -0.5)], 0.016));
  }
  // Bitki animasyonları: sitoplazma akışı, ışık, gaz alışverişi, duvara kesecik
  const akan: THREE.Object3D[][] = [];
  for (const [id, adet] of [["kloroplast", 5], ["mito", 3]] as const) {
    const c = B.g[id].children, boy = id === "mito" ? 3 : c.length / adet;
    for (let i = 0; i < adet; i++) akan.push(c.slice(i * boy, (i + 1) * boy));
  }
  akan.sort((x, y) => ((akan.indexOf(x) * 5) % 8) - ((akan.indexOf(y) * 5) % 8));
  const efekt = new THREE.Group();
  B.kok.add(efekt);
  const isikM = new THREE.MeshBasicMaterial({ color: 0xfff2a8, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false });
  const huzme = [-2.4, -0.6, 1.2].map((x) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.55, 5.5, 24, 1, true), isikM);
    o.position.set(x, 1.6, 1.1); o.rotation.z = 0.5; efekt.add(o);
    return o;
  });
  const etiket = (metin: string, renk: string) => {
    const c = document.createElement("canvas"); c.width = 128; c.height = 64;
    const k = c.getContext("2d")!;
    k.font = "600 40px Inter, sans-serif"; k.textAlign = "center"; k.fillStyle = renk;
    k.strokeStyle = "#08202a"; k.lineWidth = 6; k.strokeText(metin, 64, 46); k.fillText(metin, 64, 46);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
    s.scale.set(0.7, 0.35, 1); efekt.add(s);
    return s;
  };
  const gaz = Array.from({ length: 6 }, (_, i) => etiket(i % 2 ? "CO₂" : "O₂", i % 2 ? "#ffd6a0" : "#c9f7ff"));
  const hedef = new THREE.CatmullRomCurve3([v(-1.85, 1.6, 0.6), v(-2.6, 1.7, 0.8), v(-3.1, 2.2, 0.6), v(-3.45, 2.3, 0.3)]);
  const kese = Array.from({ length: 4 }, () => B.ekle("golgi", new THREE.SphereGeometry(0.11, 24, 18), v(0, 0, 0), 1, 0xfff0b8));
  function canli(t: number) {
    kamci.rotation.x = t * 5;
    akan.forEach((parca, i) => {
      const a = (i / akan.length) * Math.PI * 2 + t * 0.14;
      const it = 1 - 0.28 * Math.max(0, Math.cos(a - 0.48)) ** 6; // çekirdeğin yanından dolaş
      const x = -0.4 + Math.cos(a) * 2.65 * it, y = -0.15 + Math.sin(a) * 2.0 * it;
      parca.forEach((o) => { o.position.set(x, y, 0.55); o.rotation.z = Math.atan2(2 * Math.cos(a), -2.65 * Math.sin(a)) + Math.sin(t + i) * 0.12; });
    });
    huzme.forEach((o, i) => (o.scale.x = o.scale.z = 1 + Math.sin(t * 1.4 + i * 2) * 0.25));
    gaz.forEach((s, i) => {
      const f = (t * 0.11 + i / 6) % 1, u = i % 2 ? 1 - f : f; // CO₂ içeri, O₂ dışarı
      s.position.set(-2 + i * 0.8 + Math.sin(f * 6 + i) * 0.2, (i < 3 ? 1 : -1) * (1.6 + u * 1.9), 1.2);
      s.material.opacity = Math.sin(f * Math.PI);
    });
    kese.forEach((k, i) => k.position.copy(hedef.getPoint((t * 0.18 + i / 4) % 1)).sub(B.g.golgi.position).divideScalar(B.g.golgi.scale.x));
    B.g.koful.children[0].scale.setScalar(1 + Math.sin(t * 0.8) * 0.035); // turgor
  }
  canli(0);
  return { bitki: B, bakteri: P, canli };
}
