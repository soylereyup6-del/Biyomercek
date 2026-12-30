import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { turler, EK, BAKTERI } from "./turler";
import { surecler } from "./surec";
import { yakinBak, YAKIN, BAKTERI_YAKIN } from "./yakin-bak";

// ad, renk, yapı, görev, konum, nasıl çalışır
const BILGI: Record<string, [string, number, string, string, string, string]> = {
  zar: ["Hücre zarı", 0x3fd0c9, "Fosfolipit çift tabakası ve içine yerleşmiş proteinler.", "Madde alışverişini denetler, sinyalleri algılar.", "Hücrenin en dışında.", "Küçük, yüksüz moleküller tabakadan geçebilir; iyonlar ve çoğu büyük molekül taşıyıcılar ya da keseciklerle geçer."],
  sitoplazma: ["Sitoplazma", 0x2a9caa, "Sulu sitozol, organeller ve hücre iskeleti.", "Glikoliz gibi birçok tepkimenin gerçekleştiği ortam.", "Zar ile çekirdek arasında.", "Hücre iskeleti organellere destek olur; motor proteinler kesecikleri iplikler boyunca taşır."],
  cekirdek: ["Çekirdek", 0x8a6bd1, "Porlu çift zar ve içinde kromatin.", "DNA’nın büyük bölümünü saklar, gen ifadesini düzenler.", "Çoğunlukla merkeze yakın.", "DNA’dan mRNA yazılır (transkripsiyon); işlenen mRNA porlardan sitoplazmaya çıkar."],
  cekirdekcik: ["Çekirdekçik", 0xf09a9e, "Zarsız, yoğun bir bölge.", "rRNA üretir, ribozom alt birimlerini birleştirir.", "Çekirdeğin içinde.", "rRNA, sitoplazmadan gelen proteinlerle birleşir; alt birimler porlardan dışarı çıkar."],
  ger: ["Granüllü ER", 0x4f9fe0, "Üzerinde ribozom bulunan yassı zar keseleri.", "Salgı, zar ve lizozom proteinlerini işler.", "Çekirdek zarının devamında.", "Protein sentezlenirken ER içine girer, katlanır ve kesecikle Golgi’ye gönderilir."],
  aer: ["Granülsüz ER", 0x58c99a, "Ribozomsuz, boru biçimli zar ağı.", "Lipit sentezi; hücre tipine göre zehirsizleştirme ve Ca²⁺ depolama.", "Granüllü ER ile bağlantılı.", "Zarındaki enzimler lipit üretir; kas hücresinde Ca²⁺ salınması kasılmayı başlatır."],
  golgi: ["Golgi aygıtı", 0xe7c46a, "Üst üste dizili yassı zar keseleri.", "Protein ve lipitleri değiştirir, ayırır, paketler.", "ER ile hücre zarı arasında.", "ER’den gelen yük cis yüzden girer, işlenir ve trans yüzden keseciklerle hedefine gider."],
  mito: ["Mitokondri", 0xe58a57, "Çift zar; iç zar kıvrımları krista. Kendi DNA’sı ve ribozomu vardır.", "Oksijenli solunumla ATP üretir.", "Sitoplazmada, enerji gereken yerlerde yoğun.", "Elektron taşıma sistemi protonları zarlar arası boşluğa pompalar; protonlar ATP sentazdan geri dönerken ADP’den ATP yapılır."],
  ribozom: ["Ribozom", 0xf2e3b0, "rRNA ve proteinden oluşan iki alt birim; zarsız.", "Protein sentezler.", "Sitozolde serbest ya da granüllü ER üzerinde.", "mRNA kodonlarını okur; tRNA’ların getirdiği amino asitleri peptit bağıyla ekler."],
  lizozom: ["Lizozom", 0xb4e05e, "Tek zarlı kese; asidik ortamda sindirim enzimleri.", "Makromolekülleri ve yıpranmış organelleri parçalar.", "Sitoplazmaya dağılmış.", "Hedef içeren kesecikle birleşir; enzimler onu yapı taşlarına ayırır."],
  sentrozom: ["Sentrozom", 0xf08fb0, "Birbirine dik iki sentriyol ve çevresindeki protein kümesi.", "Mikrotübülleri düzenler, iğ ipliklerine katkı verir.", "Çekirdeğe yakın.", "Bölünmeden önce eşlenir; iki kopya zıt kutuplara gider."],
};

export function kur(kutu: HTMLElement) {
  const cizer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  cizer.setPixelRatio(Math.min(devicePixelRatio, 2));
  cizer.toneMapping = THREE.ACESFilmicToneMapping;
  kutu.replaceChildren(cizer.domElement);
  const sahne = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
  const isik = new THREE.DirectionalLight(0xffffff, 2.2);
  isik.position.set(3, 4, 6);
  sahne.add(new THREE.HemisphereLight(0xdcefff, 0x1a2238, 0.9), isik, kamera);
  sahne.environment = new THREE.PMREMGenerator(cizer).fromScene(new RoomEnvironment(), 0.04).texture;
  sahne.environmentIntensity = 0.55;
  const kontrol = new OrbitControls(kamera, cizer.domElement);
  kontrol.enableDamping = true;
  kontrol.enablePan = false;
  kontrol.minDistance = 2;
  kontrol.maxDistance = 16;

  let gruplar: Record<string, THREE.Group> = {};
  let hucre = new THREE.Group();
  sahne.add(hucre);
  for (const id in BILGI) {
    gruplar[id] = new THREE.Group();
    gruplar[id].name = id;
    hucre.add(gruplar[id]);
  }
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  function ekle(id: string, g: THREE.BufferGeometry, p = v(0, 0, 0), opak = 1, renk = BILGI[id][1]) {
    const m = new THREE.MeshPhysicalMaterial({ color: renk, roughness: 0.4, clearcoat: 0.5, side: THREE.DoubleSide, transparent: true, opacity: opak, depthWrite: opak > 0.6 });
    m.userData.opak = opak;
    const o = new THREE.Mesh(g, m);
    o.position.copy(p);
    gruplar[id].add(o);
    return o;
  }
  const kure = (r: number) => new THREE.SphereGeometry(r, 24, 18);
  const kesik = (r: number) => new THREE.SphereGeometry(r, 64, 40, Math.PI * 0.75, Math.PI * 1.5); // önü açık
  const boru = (n: THREE.Vector3[], r: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n), 80, r, 8);
  const yon = (i: number, n: number, r: number) => {
    const y = 1 - (2 * (i + 0.5)) / n, s = Math.sqrt(1 - y * y), a = i * 2.39996;
    return v(Math.cos(a) * s * r, y * r, Math.sin(a) * s * r);
  };

  // Organik yüzey: yumuşak, dalgalı bozulma
  const boz = (p: THREE.Vector3, a: number) => p.multiplyScalar(1 + a * Math.sin(p.x * 2.3 + p.y * 1.7) * Math.cos(p.z * 2.9 + p.y * 1.3));
  function puruz(g: THREE.BufferGeometry, a: number) {
    const n = g.attributes.position, p = new THREE.Vector3();
    for (let i = 0; i < n.count; i++) { boz(p.fromBufferAttribute(n, i), a); n.setXYZ(i, p.x, p.y, p.z); }
    g.computeVertexNormals();
    return g;
  }
  const kabuk = (r: number, bas: number, boy: number, a = 0.03) => puruz(new THREE.SphereGeometry(r, 96, 64, bas, boy), a);

  // Zar: kalınlığı görünen, önü açık çanak; içte jel görünümlü sitoplazma
  const BAS = Math.PI * 0.92, BOY = Math.PI * 1.16;
  ekle("zar", kabuk(2.72, BAS, BOY), v(0, 0, 0), 0.7);
  for (const f of [BAS, BAS + BOY])
    ekle("zar", boru(Array.from({ length: 41 }, (_, i) => {
      const th = (i / 40) * Math.PI, r = 2.67;
      return boz(v(-Math.cos(f) * Math.sin(th) * r, Math.cos(th) * r, Math.sin(f) * Math.sin(th) * r), 0.03);
    }), 0.085));
  ekle("sitoplazma", kabuk(2.62, BAS, BOY), v(0, 0, 0), 0.85, 0x17505e);

  // Çekirdek: çift zar, porlar, kromatin
  const N0 = Math.PI * 0.72, N1 = Math.PI * 1.56;
  ekle("cekirdek", kabuk(0.95, N0, N1, 0.015));
  ekle("cekirdek", kabuk(0.88, N0, N1, 0.015), v(0, 0, 0), 1, 0x5a3f9e);
  for (let i = 0; i < 60; i++) {
    const p = yon(i, 60, 0.965);
    if (p.z > 0.35) continue;
    ekle("cekirdek", new THREE.TorusGeometry(0.06, 0.018, 8, 20), p, 1, 0x6a4bb5).lookAt(p.clone().multiplyScalar(2));
  }
  for (let k = 0; k < 6; k++)
    ekle("cekirdek", boru(Array.from({ length: 16 }, (_, j) => v(Math.sin(j * 1.3 + k * 2) * 0.55, Math.cos(j * 0.9 + k) * 0.55, Math.sin(j * 0.7 + k * 3) * 0.4 - 0.15)), 0.035), v(0, 0, 0), 1, 0xb9a0ee);
  ekle("cekirdekcik", puruz(new THREE.SphereGeometry(0.3, 48, 32), 0.25), v(0.2, 0.12, 0.2));

  // Granüllü ER: kıvrımlı zar yaprakları, yüzeyine oturan küçük ribozomlar
  [1.2, 1.4, 1.6].forEach((r, k) => {
    const g = new THREE.SphereGeometry(r, 96, 40, Math.PI * (0.88 + k * 0.1), Math.PI * (1.15 - k * 0.14), Math.PI * 0.27, Math.PI * 0.46);
    const n = g.attributes.position, p = new THREE.Vector3(), taneler: THREE.BufferGeometry[] = [];
    for (let i = 0; i < n.count; i++) {
      p.fromBufferAttribute(n, i);
      p.multiplyScalar(1 + 0.055 * Math.sin(Math.acos(p.y / r) * 17 + k * 2 + Math.atan2(p.z, p.x) * 3));
      n.setXYZ(i, p.x, p.y, p.z);
      if (i % 29 === 0) taneler.push(new THREE.SphereGeometry(0.024, 8, 6).translate(p.x * 1.018, p.y * 1.018, p.z * 1.018));
    }
    g.computeVertexNormals();
    ekle("ger", g, v(0, 0, 0), 0.92);
    ekle("ribozom", mergeGeometries(taneler), v(0, 0, 0), 1, 0x9fc4ee);
  });
  // Granülsüz ER: dallanan düz borular
  for (let k = 0; k < 5; k++)
    ekle("aer", boru(Array.from({ length: 9 }, (_, j) => v(-2 + j * 0.18, -0.75 - k * 0.17 + Math.sin(j * 1.4 + k * 2) * 0.2, 0.15 + Math.cos(j * 1.1 + k) * 0.32)), 0.065));

  // Golgi: kenarları yuvarlak, bükülmüş yassı keseler
  for (let k = 0; k < 5; k++) {
    const g = new THREE.SphereGeometry(1, 64, 24).scale(0.75 - Math.abs(k - 2) * 0.08, 0.06, 0.42);
    const n = g.attributes.position;
    for (let i = 0; i < n.count; i++) n.setY(i, n.getY(i) + 0.45 * n.getX(i) ** 2);
    g.computeVertexNormals();
    ekle("golgi", g, v(1.4, 1.1 + k * 0.16, 0.3));
  }
  [[0.62, 1.85, 0.4], [2.2, 1.6, 0.35], [1.9, 2.05, 0.2]].forEach(([x, y, z]) => ekle("golgi", kure(0.12), v(x, y, z), 0.9));

  // Mitokondri: kesilmiş dış zar, ağız kenarı ve katlanmış kristalar
  [[-1.7, 1, 0.5], [1.75, -0.85, 0.4], [-0.4, -1.95, 0.1], [1.9, 0.45, -0.9]].forEach(([x, y, z], i) => {
    const parcalar = [
      ekle("mito", new THREE.SphereGeometry(1, 48, 32, Math.PI, Math.PI).scale(0.56, 0.3, 0.3), v(x, y, z), 1, 0xc25a3a),
      ekle("mito", new THREE.TorusGeometry(1, 0.09, 12, 64).scale(0.55, 0.29, 0.5), v(x, y, z)),
      ekle("mito", boru(Array.from({ length: 13 }, (_, j) => v(-0.42 + j * 0.07, j % 4 < 2 ? 0.17 : -0.17, -0.06)), 0.042), v(x, y, z), 1, 0xffc59c),
    ];
    parcalar.forEach((o) => (o.rotation.z = 0.6 + i * 0.9));
  });
  // Lizozom
  [[-1.9, -0.1, -0.4], [1, -1.6, 0.4], [-0.7, 1.85, -0.3]].forEach(([x, y, z]) => ekle("lizozom", puruz(new THREE.SphereGeometry(0.23, 48, 32), 0.18), v(x, y, z), 0.9));
  // Sentrozom: her sentriyolde dokuz üçlü mikrotübül
  for (const d of [0, 1]) {
    const tupler: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 3; j++) {
        const a = i * 0.698 + j * 0.17, r = 0.09 + j * 0.018;
        tupler.push(new THREE.CylinderGeometry(0.014, 0.014, 0.4, 6).translate(Math.cos(a) * r, 0, Math.sin(a) * r));
      }
    ekle("sentrozom", mergeGeometries(tupler), v(1.1 + d * 0.3, -0.2 - d * 0.22, 0.6)).rotation.z = d ? Math.PI / 2 : 0.2;
  }

  Object.assign(BILGI, EK);
  const diger = turler({ v, puruz, boru, renk: (id) => BILGI[id][1] }, gruplar);
  const TUR: Record<string, { kok: THREE.Group; g: Record<string, THREE.Group>; en: number }> = {
    hayvan: { kok: hucre, g: gruplar, en: 6.2 },
    bitki: { ...diger.bitki, en: 9.8 },
    bakteri: { ...diger.bakteri, en: 11 },
  };
  let tur = "hayvan";
  for (const k of ["bitki", "bakteri"]) {
    TUR[k].kok.visible = false;
    sahne.add(TUR[k].kok);
  }

  // Salgı yolu: ER’den Golgi’ye, oradan zara giden kesecikler
  const yol = new THREE.CatmullRomCurve3([v(0, 0.4, 1.1), v(1, 1.1, 0.6), v(1.5, 1.6, 0.5), v(1.9, 1.9, 0.3)]);
  const kesecik = Array.from({ length: 5 }, () => ekle("golgi", kure(0.08), v(0, 0, 0), 1, 0xfff0b8));
  const yuzen = ["mito", "lizozom"].flatMap((id) => gruplar[id].children.map((o, n) => ({ o, ilk: o.position.clone(), faz: id === "mito" ? Math.floor(n / 3) * 2 : n, g: 0.06 })));

  const panel = document.getElementById("lab-panel")!, liste = document.getElementById("lab-liste")!;
  const olaylar = surecler();
  for (const k in olaylar) {
    olaylar[k].grup.visible = false;
    sahne.add(olaylar[k].grup);
  }
  let secili = "", mod = "", sure = 0, adim = -1;
  let oynat = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ADIM = 4.5;

  function sec(id: string) {
    secili = id;
    for (const k in gruplar)
      gruplar[k].children.forEach((o) => {
        const m = (o as THREE.Mesh).material as THREE.MeshPhysicalMaterial;
        m.opacity = id && k !== id ? Math.min(m.userData.opak, 0.12) : k === id ? Math.max(m.userData.opak, 0.6) : m.userData.opak;
        m.depthWrite = m.opacity > 0.6;
        m.emissive.copy(m.color).multiplyScalar(k === id ? 0.35 : 0);
      });
    liste.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.id === id)));
    if (!id) {
      const [baslik, metin] = {
        hayvan: ["Hayvan hücresi", "Kesecikler ER’den Golgi’ye, oradan zara ilerliyor."],
        bitki: ["Bitki hücresi", "Kloroplast ve mitokondriler sitoplazma akışıyla kofulun çevresinde dolanıyor. CO₂ giriyor, ışıkta O₂ çıkıyor; Golgi kesecikleri duvara malzeme taşıyor."],
        bakteri: ["Bakteri hücresi", "Kamçı dönerek hücreyi ilerletir."],
      }[tur]!;
      panel.innerHTML = `<h3>${baslik}</h3><p>${metin}</p><p>Döndürmek için sürükle, bir yapıya dokun.</p>`;
      return;
    }
    const [ad, , yapi, gorev, konum, nasil] = (tur === "bakteri" && BAKTERI[id]) || BILGI[id];
    panel.innerHTML = `<h3>${ad}</h3><dl><dt>Yapısı</dt><dd>${yapi}</dd><dt>Görevi</dt><dd>${gorev}</dd><dt>Konumu</dt><dd>${konum}</dd><dt>Nasıl çalışır?</dt><dd>${nasil}</dd></dl><div class="satir"></div><p><a href="https://openstax.org/books/biology-2e/pages/4-introduction" target="_blank" rel="noopener">Ek okuma: OpenStax Biology 2e</a></p>`;
    const satir = panel.querySelector(".satir")!;
    const dugme = (yazi: string, is: () => void) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = yazi; b.onclick = is;
      satir.append(b);
    };
    if (olaylar[id]) dugme("▶ Süreci izle", () => modSec(id));
    if (id in (tur === "bakteri" ? BAKTERI_YAKIN : YAKIN)) dugme("🔬 Yakından incele", () => yakinBak(id, tur === "bakteri"));
    dugme("Yaklaş", yaklas);
    dugme(gruplar[id].visible ? "Gizle" : "Göster", () => { gruplar[id].visible = !gruplar[id].visible; sec(id); });
  }

  function modSec(yeni: string) {
    mod = yeni; sure = 0; adim = -1;
    hucre.visible = !mod;
    document.getElementById("lab-hucre")!.hidden = !!mod;
    for (const k in olaylar) olaylar[k].grup.visible = k === mod;
    document.querySelectorAll<HTMLElement>("#lab-mod button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mod === mod)));
    bastan();
    if (!mod) return;
    const o = olaylar[mod];
    oynat = true;
    panel.innerHTML = `<h3>${o.ad}</h3><ol>${o.adimlar.map((a) => `<li tabindex="0">${a}</li>`).join("")}</ol><div class="satir"><button type="button">Durdur</button></div><p><small>${o.not}</small></p>`;
    panel.querySelectorAll("li").forEach((li, n) => (li.onclick = () => { sure = n * ADIM + (oynat ? 0 : ADIM * 0.6); adim = -1; }));
    const d = panel.querySelector("button")!;
    d.onclick = () => { oynat = !oynat; d.textContent = oynat ? "Durdur" : "Oynat"; };
  }
  document.querySelectorAll<HTMLElement>("#lab-mod button").forEach((b) => (b.onclick = () => modSec(b.dataset.mod!)));

  function listele() {
  liste.replaceChildren();
  for (const id in gruplar) {
    if (!gruplar[id].children.length) continue;
    const li = document.createElement("li"), b = document.createElement("button");
    b.type = "button";
    b.dataset.id = id;
    b.textContent = ((tur === "bakteri" && BAKTERI[id]) || BILGI[id])[0];
    b.style.setProperty("--renk", "#" + BILGI[id][1].toString(16).padStart(6, "0"));
    b.onclick = () => sec(id);
    li.append(b);
    liste.append(li);
  }
  }
  listele();
  document.querySelectorAll<HTMLElement>("#lab-tur button").forEach((b) => (b.onclick = () => {
    tur = b.dataset.tur!;
    for (const k in TUR) TUR[k].kok.visible = false;
    hucre = TUR[tur].kok;
    gruplar = TUR[tur].g;
    listele();
    document.querySelectorAll<HTMLElement>("#lab-mod button").forEach((d) => (d.hidden = !!d.dataset.mod && !gruplar[d.dataset.mod].children.length));
    document.querySelectorAll<HTMLElement>("#lab-tur button").forEach((d) => d.setAttribute("aria-pressed", String(d === b)));
    modSec("");
  }));

  function bastan() {
    const en = mod ? olaylar[mod].en : TUR[tur].en;
    kontrol.target.set(0, 0, 0);
    // yatayda ve dikeyde sığacak uzaklık
    kamera.position.set(0, mod ? 0 : 1, Math.max(mod ? 7.5 : 8.6, (en / 2 / Math.tan(THREE.MathUtils.degToRad(19))) / kamera.aspect));
    kontrol.maxDistance = 30;
    if (!mod) sec("");
  }
  function yaklas() {
    const ilk = gruplar[secili].children[0] as THREE.Mesh;
    const merkez = ilk.getWorldPosition(new THREE.Vector3());
    ilk.geometry.computeBoundingSphere();
    merkez.copy(ilk.geometry.boundingSphere!.center).applyMatrix4(ilk.matrixWorld);
    const bakis = kamera.position.clone().sub(kontrol.target).setLength(3.5);
    kontrol.target.copy(merkez);
    kamera.position.copy(merkez).add(bakis);
  }
  document.getElementById("lab-tumu")!.onclick = () => {
    for (const k in gruplar) gruplar[k].visible = true;
    bastan();
  };
  const dur = document.getElementById("lab-dur")!;
  dur.onclick = () => { oynat = !oynat; dur.textContent = oynat ? "Hareketi durdur" : "Hareketi başlat"; };

  // Sürükleme ile tıklamayı ayır; zar ve sitoplazma yalnızca arkada başka yapı yoksa seçilir
  const isin = new THREE.Raycaster(), fare = new THREE.Vector2();
  let basX = 0, basY = 0;
  cizer.domElement.addEventListener("pointerdown", (e) => ([basX, basY] = [e.clientX, e.clientY]));
  cizer.domElement.addEventListener("pointerup", (e) => {
    if (mod || Math.hypot(e.clientX - basX, e.clientY - basY) > 6) return;
    const r = cizer.domElement.getBoundingClientRect();
    fare.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    isin.setFromCamera(fare, kamera);
    const adlar = isin.intersectObjects(hucre.children, true).map((h) => h.object.parent!.name).filter((a) => gruplar[a]?.visible);
    const id = adlar.find((a) => a !== "zar" && a !== "sitoplazma") ?? adlar[0];
    if (id) sec(id);
  });

  let ilkBoyut = true;
  new ResizeObserver(() => {
    const g = kutu.clientWidth, y = kutu.clientHeight;
    if (!g || !y) return;
    cizer.setSize(g, y);
    kamera.aspect = g / y;
    kamera.updateProjectionMatrix();
    if (ilkBoyut) bastan();
    ilkBoyut = false;
  }).observe(kutu);
  let once = 0, t = 0;
  cizer.setAnimationLoop((ms) => {
    const fark = Math.min(0.05, (ms - once) / 1000);
    once = ms;
    if (!kutu.clientWidth) return;
    if (oynat) { t += fark; sure += fark; }
    if (mod) {
      const o = olaylar[mod], n = o.adimlar.length, g = sure % (n * ADIM), i = Math.floor(g / ADIM);
      o.ciz(i, (g % ADIM) / ADIM, t);
      o.grup.rotation.y = Math.sin(t * 0.22) * 0.28;
      o.grup.rotation.x = 0.08;
      if (i !== adim) {
        adim = i;
        panel.querySelectorAll("li").forEach((li, j) => (j === i ? li.setAttribute("aria-current", "step") : li.removeAttribute("aria-current")));
      }
    } else {
      for (const y of yuzen) y.o.position.set(y.ilk.x + Math.sin(t * 0.7 + y.faz) * y.g, y.ilk.y + Math.cos(t * 0.9 + y.faz * 1.7) * y.g, y.ilk.z + Math.sin(t * 0.5 + y.faz) * y.g);
      kesecik.forEach((k, j) => k.position.copy(yol.getPoint((t * 0.12 + j / 5) % 1)));
      diger.canli(t);
            TUR.hayvan.g.sentrozom.children.forEach((o) => (o.rotation.y = t * 0.5));
      hucre.rotation.y = Math.sin(t * 0.18) * 0.22;
    }
    kontrol.update();
    cizer.render(sahne, kamera);
  });
}
