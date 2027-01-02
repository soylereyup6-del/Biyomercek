import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { organelYap } from "./organel-model";
import { kur as bitkiKur } from "./bitki-3b";
import { kur as hayvanKur } from "./hayvan-3b";
import { kur as bakteriKur } from "./bakteri-3b";
import { ozgun } from "./ozgun-3b";
import { zooloji } from "./zooloji-3b";
Object.assign(ozgun, zooloji);
import { bitkiAnatomi } from "./bitki-anatomi-3b";
Object.assign(ozgun, bitkiAnatomi);
import { gercek, gercekKur, yukle, hazir as yuklu, bilgiler } from "./gercek";
import { semaKur } from "./sema";
import { sema } from "../data/sema";
import { modeller } from "../data/atlas";

import { organel3b } from "./organel-3b";
import "./doku-3b";
import "./hayvan-organ-3b";
import "./eksik-3b";
import "./tarih-3b";
import "./ayrinti-3b";
import "./yapi-3b";
import "./anatomi-yeni-3b";
import "./hayvan-yeni-3b";
import "./ince-3b";
import "./yeni-konular-3b";
import { yasat } from "./canli";
Object.assign(ozgun, organel3b);

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector(s) as T;
const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
const alan = $("#alan"), etiketler = $("#etiketler"), kesit = $<HTMLInputElement>("#kesit");
const duzlem = new THREE.Plane(V(0, 0, -1), 10);
const mat = (renk: number, saydam = 1) => new THREE.MeshPhysicalMaterial({ color: renk, roughness: .46, clearcoat: .35, clearcoatRoughness: .45, sheen: .25, sheenColor: 0xbfd8ff, transparent: saydam < 1, opacity: saydam, depthWrite: saydam >= .6, side: THREE.DoubleSide, clippingPlanes: [duzlem] });

// Yeni modeller: her mesh'in adı = seçilebilir parça / katman
function ozel(id: string) {
  const g = new THREE.Group();
  const ekle = (ad: string, geo: THREE.BufferGeometry, renk: number, p = V(0, 0)) => { const o = new THREE.Mesh(geo, mat(renk)); o.name = ad; o.position.copy(p); g.add(o); return o; };
  const tup = (ad: string, n: THREE.Vector3[], k: number, renk: number) => ekle(ad, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n), 120, k, 10), renk);
  const cubuk = (ad: string, a: THREE.Vector3, b: THREE.Vector3, renk: number) => tup(ad, [a, b], .07, renk);
  const kure = new THREE.SphereGeometry(1, 24, 16);
  if (id === "cekirdek") ekle("Nükleoplazma", kure, 0xd9ccf0, V(0, 0, -.6)).scale.set(1.5, 1.5, .25);
  if (id === "mitokondri") ekle("Matriks", kure, 0xf8dcc6, V(0, 0, -.55)).scale.set(2, .85, .15);
  if (id === "kloroplast") ekle("Stroma", kure, 0xc6e29a, V(0, 0, -.65)).scale.set(2, 1, .15);
  if (id === "dna") {
    const nokta = (i: number, faz: number) => { const a = i * 6.283 / 10.5 + faz; return V(Math.cos(a), (i - 10) * .26, -Math.sin(a)); };
    for (const [ad, faz] of [["Şeker-fosfat omurgası (5′→3′)", 0], ["Karşı omurga (3′→5′)", 2.4]] as const) tup(ad, Array.from({ length: 21 }, (_, i) => nokta(i, faz)), .13, faz ? 0x16301f : 0x256b29);
    const renk: Record<string, number> = { Adenin: 0xb8441a, Timin: 0xe0a826, Guanin: 0x3f6fb0, Sitozin: 0x8a4fa8 };
    const cift = [["Adenin", "Timin"], ["Guanin", "Sitozin"], ["Timin", "Adenin"], ["Sitozin", "Guanin"]];
    for (let i = 0; i < 21; i++) { const a = nokta(i, 0), b = nokta(i, 2.4), o = a.clone().lerp(b, .5), [x, y] = cift[(i * 3) % 4]; cubuk(x, a, o, renk[x]); cubuk(y, o, b, renk[y]);
      for (const n of [a, b]) { ekle("Fosfat grubu", kure, 0xe8862e, n).scale.setScalar(.17); ekle("Deoksiriboz şekeri", kure, 0xd9d2b0, n.clone().lerp(o, .22)).scale.setScalar(.12); }
      // A–T arasında 2, G–C arasında 3 hidrojen bağı
      const h = x === "Adenin" || x === "Timin" ? 2 : 3;
      for (let k = 0; k < h; k++) ekle("Hidrojen bağı", kure, 0xffffff, o.clone().add(V(0, (k - (h - 1) / 2) * .075, 0))).scale.set(.09, .025, .09); }
  } else if (["mitokondri","kloroplast","cekirdek","lizozom","duzer","granuluer"].includes(id)) {
    const yarim = new THREE.SphereGeometry(1, 48, 30, Math.PI, Math.PI);
    const koy = (ad: string, renk: number, x: number, y: number, z: number, sx: number, sy = sx, sz = sx, geo: THREE.BufferGeometry = kure) => { const o = ekle(ad, geo, renk, V(x, y, z)); o.scale.set(sx, sy, sz); return o; };
    const serp = (ad: string, renk: number, n: number, a: number, b: number, k = .045) => { for (let i = 0; i < n; i++) { const t = i * 2.4, u = Math.sqrt((i + .5) / n); koy(ad, renk, Math.cos(t) * u * a, Math.sin(t) * u * b, -.1 - (i % 4) * .08, k); } };
    const zarlar = (a: number, b: number, c: number, dis: number, ic: number) => { koy("Dış zar", dis, 0, 0, 0, a, b, c, yarim); koy("İç zar", ic, 0, 0, .02, a * .9, b * .86, c * .85, yarim); };
    const halka = (ad: string, x: number, y: number, k: number, renk: number) => tup(ad, Array.from({ length: 13 }, (_, i) => V(x + Math.cos(i * .5236) * k, y + Math.sin(i * .5236) * k * .7, -.1)), .025, renk);
    if (id === "mitokondri") {
      zarlar(2.6, 1.3, .9, 0xc25f3c, 0xf4c09a);
      for (let i = 0; i < 9; i++) { const x = -1.68 + i * .42, h = 1.05 * Math.sqrt(1 - (x / 2.34) ** 2), y = i % 2 ? 1 : -1; tup("Krista", [V(x - .1, y * h, -.2), V(x + .1, y * h * .4, -.25), V(x - .08, -y * h * .1, -.15), V(x + .12, -y * h * .4, -.2)], .085, 0xd9774f); }
      halka("Mitokondri DNA’sı", .2, -.1, .22, 0x8a2f6a); serp("Mitoribozom", 0x8a6a20, 35, 1.9, .8);
    } else if (id === "kloroplast") {
      zarlar(2.6, 1.5, .9, 0x2f7d32, 0xa9d573);
      const disk = new THREE.CylinderGeometry(.33, .33, .08, 28), yer = [[-1.5, 0], [-.75, .5], [-.1, -.45], [.65, .35], [1.4, -.2]];
      yer.forEach(([x, y], i) => { for (let j = 0; j < 7; j++) ekle("Granum (tilakoit)", disk, 0x1f6b2c, V(x, y - .33 + j * .11, -.25)); if (i) tup("Stroma lameli", [V(yer[i - 1][0], yer[i - 1][1], -.25), V(x, y, -.25)], .04, 0x3f8f45); });
      halka("Kloroplast DNA’sı", -.9, -.7, .22, 0xc04a7a); serp("Ribozom", 0x8a6a20, 35, 2, 1);
      koy("Plastoglobül", 0xe0c040, .9, -.7, -.1, .13); koy("Plastoglobül", 0xe0c040, -1.8, .6, -.1, .1);
    } else if (id === "cekirdek") {
      zarlar(2, 2, 1.4, 0x8660c8, 0xbba4e0);
      const por = new THREE.TorusGeometry(.1, .04, 8, 18);
      for (let i = 0; i < 28; i++) ekle("Nükleer por", por, 0x3c2470, V(Math.cos(i * .2244) * 1.9, Math.sin(i * .2244) * 1.9, .05));
      for (let i = 0; i < 22; i++) { const t = i * 2.4, u = .5 + (i % 5) * .2, x = Math.cos(t) * u, y = Math.sin(t) * u; tup("Ökromatin", [V(x, y, -.3), V(x * .8 - .2, y + .15, -.15), V(x + .15, y * .8 - .2, -.3)], .025, 0x5a3ca0); if (i % 3 === 0) koy("Heterokromatin", 0x3c2470, x * 1.2, y * 1.2, -.2, .16); }
      koy("Çekirdekçik", 0x2c1860, .5, .35, -.1, .5);
    } else if (id === "lizozom") {
      koy("Lizozom zarı", 0x4f9a4a, 0, 0, 0, 1.8, 1.8, 1.8, yarim); serp("Sindirim enzimi", 0xe8d478, 60, 1.4, 1.4, .09); koy("Sindirilen madde", 0x9a6a4a, .4, -.3, 0, .5, .3, .3);
    } else {
      for (let k = 0; k < 4; k++) { const y = k * .7 - 1.05;
        if (id === "duzer") tup("Düz ER tübülü", [V(-2.2, y), V(-.8, y + .5, .4), V(.5, y - .3, -.4), V(2.2, y + .2)], .18, 0x8660c8);
        else { koy("ER sarnıcı", 0x8660c8, 0, y, 0, 2.2, .13, .8); for (let i = 0; i < 16; i++) koy("Bağlı ribozom", 0x3c2470, -1.9 + i * .25, y + (i % 2 ? .16 : -.16), .35 - (i % 3) * .2, .07); } }
    }
  } else {
    ekle("Soma (hücre gövdesi)", kure, 0xd8a53a, V(-2.5, 0)).scale.setScalar(.7);
    ekle("Çekirdek", kure, 0x6a46a8, V(-2.5, 0, .6)).scale.setScalar(.28);
    for (const [x, y, z] of [[-1.6, 1.3, .3], [-2, 0, -.6], [-1.5, -1.4, 0], [-.4, 1.6, -.4], [-.3, -1.3, .5]]) { const u = V(-2.5 + x, y, z); tup("Dendrit", [V(-2.8, 0), V(-2.5 + x * .6, y * .5, z), u], .09, 0xc98a2a); tup("Dendrit", [V(-2.5 + x * .6, y * .5, z), u.clone().add(V(-.5, -y * .2, .3))], .05, 0xc98a2a); }
    tup("Akson", [V(-2, 0), V(2.9, 0)], .1, 0xe6b84a);
    for (let i = 0; i < 5; i++) ekle("Miyelin kılıfı", new THREE.CapsuleGeometry(.28, .45, 6, 20), 0x7fa8c9, V(-1.4 + i * .92, 0)).rotation.z = Math.PI / 2;
    for (let i = 0; i < 5; i++) ekle("Schwann hücresi çekirdeği", kure, 0x4a6f99, V(-1.4 + i * .92, .27)).scale.set(.14, .07, .1);
    for (let i = 1; i < 5; i++) ekle("Ranvier boğumu", new THREE.TorusGeometry(.11, .025, 8, 20), 0xd9534f, V(-1.86 + i * .92, 0)).rotation.y = Math.PI / 2;
    ekle("Akson tepeciği", new THREE.ConeGeometry(.3, .55, 24), 0xd8a53a, V(-1.78, 0)).rotation.z = -Math.PI / 2;
    for (const y of [-1, 0, 1]) ekle("Sinaptik uç (bouton)", kure, 0xd9642c, V(3.8, y * .8)).scale.setScalar(.14);
    for (const y of [-1, 0, 1]) { tup("Akson terminali", [V(2.8, 0), V(3.3, y * .4), V(3.8, y * .8)], .06, 0xb8441a); ekle("Akson terminali", kure, 0xb8441a, V(3.8, y * .8)).scale.setScalar(.17); }
  }
  return g;
}

let r: THREE.WebGLRenderer | null = null;
try { r = new THREE.WebGLRenderer({ antialias: true }); } catch { alan.textContent = "Tarayıcınız WebGL desteklemiyor. Model bilgileri sağdaki panelden okunabilir."; }
const sahne = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(40, 1, .1, 100);
sahne.background = new THREE.Color(0x121a28);
const isik = new THREE.DirectionalLight(0xffffff, 2); isik.position.set(3, 4, 6); const dolgu = new THREE.HemisphereLight(0xffffff, 0x556644, 1.6); sahne.add(isik, dolgu);
let oynat = false;
// temsili hareket: organeller hafifçe salınır; DNA ve ribozom kendi ekseninde döner
function canlandir(t: number) {
  if (location.hash === "#iskelet" || location.hash === "#beyin") return;
  const id = location.hash.slice(1); 
  if (yasat(id, grup, t, mat)) return;
  if (["dna", "ribozom"].includes(location.hash.slice(1))) grup.rotation.y = t * .6;
  else if (!gercek[id] && !organel3b[id]) grup.children.forEach((o, i) => { if (!/zar|duvar|Sitoplazma|Matriks|Stroma|plazma/i.test(o.name)) { o.userData.y ??= o.position.y; o.position.y = o.userData.y + Math.sin(t * 1.5 + i) * .04; } });
}
let kontrol: OrbitControls | null = null, grup = new THREE.Group(), noktalar: { e: HTMLButtonElement; p: THREE.Vector3 }[] = [], uzaklik = 10, secili: THREE.Mesh[] = [];
if (r) {
  r.localClippingEnabled = true; r.toneMapping = THREE.ACESFilmicToneMapping; sahne.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture; sahne.environmentIntensity = .45; isik.intensity = 1.6; dolgu.intensity = .5; r.setPixelRatio(Math.min(devicePixelRatio, 2)); alan.prepend(r.domElement);
  kontrol = new OrbitControls(kamera, r.domElement); kontrol.enableDamping = true; kontrol.screenSpacePanning = true; kontrol.zoomToCursor = true;
  r.domElement.addEventListener("dblclick", (e) => { // çift tık: o noktayı merkeze al
    const k = r!.domElement.getBoundingClientRect(), isin = new THREE.Raycaster();
    isin.setFromCamera(new THREE.Vector2((e.clientX - k.left) / k.width * 2 - 1, 1 - (e.clientY - k.top) / k.height * 2), kamera);
    const v = isin.intersectObjects(grup.children, true).find((h) => h.object.visible);
    if (v) { kamera.position.add(v.point.clone().sub(kontrol!.target)); kontrol!.target.copy(v.point); }
  });
  new ResizeObserver(() => { r!.setSize(alan.clientWidth, alan.clientHeight); kamera.aspect = alan.clientWidth / alan.clientHeight; kamera.updateProjectionMatrix(); }).observe(alan);
  r.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); $("#parca").textContent = "3B görüntü durdu. Sayfayı yenileyin."; });
  r.setAnimationLoop((t) => { if (oynat) canlandir(t / 1000); kontrol!.update(); r!.render(sahne, kamera); for (const n of noktalar) { const p = n.p.clone().project(kamera); n.e.style.left = `${(p.x + 1) * 50}%`; n.e.style.top = `${(1 - p.y) * 50}%`; }
    const dolu: DOMRect[] = []; for (const n of noktalar) { const k = n.e.getBoundingClientRect(), ust = dolu.some((d) => k.left < d.right && k.right > d.left && k.top < d.bottom && k.bottom > d.top); n.e.style.visibility = ust ? "hidden" : ""; if (!ust) dolu.push(k); } });
  let basX = 0, basY = 0;
  r.domElement.addEventListener("pointerdown", (e) => { basX = e.clientX; basY = e.clientY; });
  r.domElement.addEventListener("pointerup", (e) => {
    if (Math.hypot(e.clientX - basX, e.clientY - basY) > 5) return;
    const k = r!.domElement.getBoundingClientRect(), isin = new THREE.Raycaster();
    isin.setFromCamera(new THREE.Vector2((e.clientX - k.left) / k.width * 2 - 1, 1 - (e.clientY - k.top) / k.height * 2), kamera);
    const v = isin.intersectObjects(grup.children, true).find((h) => h.object.visible && h.object.name && duzlem.distanceToPoint(h.point) >= 0);
    sec(v?.object.name ?? "");
  });
}
const gorev: Record<string, string> = {
  "Göz": "Işığı algılayan duyu organıdır.",
  "Solungaç": "Sudaki çözünmüş oksijeni alır, karbondioksiti verir.",
  "Kalp: kulakçık": "Kalbe dönen kanı alır.",
  "Kalp: karıncık": "Kanı damarlara pompalar.",
  "Yüzme kesesi": "Gaz miktarını değiştirerek batmazlığı ayarlar.",
  "Akciğer": "Gaz alışverişi yapar.",
  "Karaciğer": "Safra üretir ve besinleri işler.",
  "Mide": "Besini depolar ve sindirime başlar.",
  "Böbrek": "Kanı süzer; su ve iyon dengesini düzenler.",
  "Yağ cisimciği": "Kış uykusu ve üreme için enerji depolar.",
  "Kloaka": "Sindirim, boşaltım ve üreme kanallarının ortak açıklığıdır.",
  "Ön hava keseleri": "Akciğerden tek yönlü hava akışını sağlar.",
  "Arka hava keseleri": "Alınan temiz havayı depolar ve akciğere gönderir.",
  "Kursak": "Besini geçici olarak depolar.",
  "Taşlık": "Kaslı duvarıyla besini öğütür.",
  "Sirinks (ses organı)": "Kuşların ses çıkarma organıdır.",
  "Diyafram": "Kasılarak soluk almayı sağlar.",
  "Kalp (4 odacıklı)": "Oksijenli ve oksijensiz kanı ayrı tutar.",
  "Malpighi tüpleri": "Böceklerde boşaltım organıdır.",
  "Trake": "Havayı doğrudan dokulara taşır.",
  "Stigma (solunum deliği)": "Trake sisteminin dışa açılan deliğidir.",
  "Kalp (sırt damarı)": "Açık dolaşımda hemolenfi pompalar.",
  "Kütikula": "Su kaybını azaltan mumsu tabakadır.", "Üst epidermis": "Yaprağın üst yüzünü örter ve korur.", "Alt epidermis": "Yaprağın alt yüzünü örter; stomalar bu örnekte buradadır.", "Palizat parankiması": "Bol kloroplastlıdır; fotosentezin büyük bölümü burada olur.", "Sünger parankiması": "Hava boşlukları gaz alışverişini kolaylaştırır.", "Demet kını": "İletim demetini saran hücre tabakasıdır.", "Ksilem": "Su ve mineralleri taşır.", "Floem": "Fotosentez ürünlerini taşır.", "Stoma bekçi hücresi": "Stomayı açıp kapatarak gaz alışverişini ve terlemeyi düzenler.",
  "Kollenkima": "Büyüyen organlara esnek destek sağlar.", "Sklerenkima (demet lifleri)": "Kalın duvarlı destek hücreleridir.", "Kambiyum": "Bölünerek yeni ksilem ve floem oluşturur.", "Öz": "Gövde merkezindeki depo parankimasıdır.", "Emici tüy": "Su ve mineral emme yüzeyini artırır.", "Endodermis (Kaspari şeridi)": "Kaspari şeridi, maddeleri hücre zarından geçmeye zorlar.", "Periskl": "Yan kökler bu tabakadan gelişir.",
  "Taç yaprak (petal)": "Tozlaştırıcıları çekmeye yardım eder.", "Çanak yaprak (sepal)": "Tomurcuğu korur.", "Yumurtalık (ovaryum)": "Döllenmeden sonra meyveye gelişir.", "Tohum taslağı (ovül)": "Döllenmeden sonra tohuma gelişir.", "Dişicik borusu (stilus)": "Polen tüpü bunun içinden yumurtalığa uzanır.", "Tepecik (stigma)": "Polenin tutunduğu yüzeydir.", "Sapçık (filament)": "Başçığı taşır.", "Başçık (anter)": "Polen üretir.",
  "Dendritik diken": "Sinapsların çoğunun kurulduğu küçük çıkıntılardır.", "Telomer": "Kromozom ucunu koruyan tekrarlı DNA dizisidir.", "Sentromer": "Kardeş kromatitlerin en sıkı bağlandığı bölgedir.", "Kinetokor": "İğ ipliklerinin tutunduğu protein yapıdır.", "Histon sekizlisi": "DNA’nın sarıldığı sekiz histon proteinidir; DNA ile birlikte nükleozomu oluşturur.", "DNA": "Histonların çevresine sarılarak paketlenir.",
  "Fosfat grubu": "Şekerleri birbirine bağlayarak omurgayı oluşturur.", "Deoksiriboz şekeri": "Bir baz ve fosfat taşıyan beş karbonlu şekerdir.", "Hidrojen bağı": "Karşılıklı bazları tutar: A–T arasında iki, G–C arasında üç.",
  "Ranvier boğumu": "Miyelinsiz aralıktır; uyarı boğumdan boğuma sıçrayarak hızlanır.", "Schwann hücresi çekirdeği": "Çevresel sinirlerde miyelini Schwann hücreleri yapar.", "Akson tepeciği": "Aksiyon potansiyeli aksonun bu başlangıç bölgesinde doğar.", "Sinaptik uç (bouton)": "Nörotransmitteri sinaps aralığına salar.",
  "Dış zar": "Organeli sitoplazmadan ayırır ve madde geçişini düzenler.", "İç zar": "Geçirgenliği seçicidir; taşıyıcı proteinler içerir.",
  "Krista": "İç zar kıvrımıdır; yüzey alanını artırarak ATP üretim kapasitesini yükseltir.", "Granum (tilakoit)": "Tilakoit yığınıdır; ışığa bağlı tepkimeler burada olur.",
  "Stroma lameli": "Granumları birbirine bağlar.", "Plastoglobül": "Lipit damlacığıdır.", "Nükleer por": "Çekirdek ile sitoplazma arasındaki geçiş kapısıdır.",
  "Ökromatin": "Gevşek paketlenmiş, genellikle etkin genleri içeren kromatin.", "Heterokromatin": "Sıkı paketlenmiş, çoğunlukla az ifade edilen kromatin.",
  "Çekirdekçik": "rRNA üretimi ve ribozom alt birimlerinin kurulduğu bölge.", "Mitokondri DNA’sı": "Küçük, halkasal kendi genomu.", "Kloroplast DNA’sı": "Halkasal kendi genomu.",
  "Sindirim enzimi": "Asidik ortamda makromolekülleri parçalar.", "Bağlı ribozom": "Salgı ve zar proteinlerini ER’ye doğru üretir.", "Düz ER tübülü": "Lipit üretimi, zehirsizleştirme ve Ca²⁺ depolama.",
};
const iliski: Record<string, string> = { cekirdek: "Granüllü ER, ribozom, DNA", mitokondri: "Kloroplast, peroksizom", kloroplast: "Mitokondri, hücre duvarı olan bitki hücresi", er: "Çekirdek, Golgi, ribozom", golgi: "ER, lizozom, hücre zarı", ribozom: "Granüllü ER, çekirdek (rRNA)", koful: "Hücre duvarı (turgor)", zar: "Golgi keseleri, hücre duvarı", duvar: "Hücre zarı, koful", peroksizom: "ER, mitokondri", lizozom: "Golgi, hücre zarı", duzer: "Granüllü ER, Golgi", granuluer: "Ribozom, Golgi, çekirdek", dna: "Çekirdek, ribozom", noron: "Hücre zarı, mitokondri", "bitki-hucresi": "Kloroplast, merkezi koful, hücre duvarı", "hayvan-hucresi": "Lizozom, sentrozom", "bakteri-hucresi": "Ribozom, DNA" };
const bilgiVer = (ad: string) => {
  const b = document.createElement("strong"); b.textContent = ad;
  $("#parca").replaceChildren(...(ad ? [b, gorev[ad] ?? bilgiler[ad] ?? "Bu parça için açıklama henüz eklenmedi."] : []));
  if (ad) $("#bilgi").hidden = false;
};
function sec(ad: string) {
  secili.forEach((o) => (o.material as THREE.MeshStandardMaterial).emissive?.set(0));
  secili = parcaListe().filter((o) => ad && o.name === ad);
  secili.forEach((o) => (o.material as THREE.MeshStandardMaterial).emissive?.set(0x665500));
  bilgiVer(ad);
}
function sigdir() { if (!kontrol) return; kamera.position.set(0, 0, uzaklik); kontrol.target.set(0, 0, 0); kontrol.minDistance = uzaklik * .08; kontrol.maxDistance = uzaklik * 2; kontrol.update(); }
const hucreler: Record<string, (k: HTMLElement) => unknown> = { "bitki-hucresi": bitkiKur, "hayvan-hucresi": hayvanKur, "bakteri-hucresi": bakteriKur };
const bakteriAd: Record<string, string> = { kapsul: "Kapsül (her bakteride yok)", duvar: "Hücre duvarı", zar: "Hücre zarı", sitoplazma: "Sitoplazma", nukleoid: "Nükleoid", plazmit: "Plazmit", ribozom: "Ribozom", kamci: "Kamçı (her bakteride yok)", pilus: "Pilus (her bakteride yok)", fimbria: "Fimbria (her bakteride yok)" };
const renkAd: Record<string, Record<number, string>> = {
  golgi: { 0xc98a2a: "cis sarnıcı ve kesecikler", 0xd8a53a: "Orta sarnıçlar", 0xe6b84a: "Orta sarnıçlar", 0xf0ca66: "Orta sarnıçlar", 0xf8dc92: "trans sarnıcı ve kesecikler" },
  ribozom: { 0x8a7bd0: "Büyük alt birim", 0xe0a85a: "Küçük alt birim", 0xd04a6a: "mRNA", 0x5ac09a: "Polipeptit" },
  koful: { 0x3f86b8: "Tonoplast", 0xbfe6ff: "Tonoplast", 0x8fd0ee: "Koful öz suyu", 0xf0f4ff: "Kristal", 0xffd97a: "Çözünmüş maddeler" },
  zar: { 0xd8663a: "Fosfolipit başı", 0xf0c46a: "Yağ asidi kuyrukları", 0x6a58c0: "Kanal proteini", 0x3fa08a: "Periferik protein" },
  duvar: { 0xd9a85a: "Orta lamel", 0x7f9f45: "Duvar matriksi", 0xd8663a: "Hücre zarı", 0xd8eea0: "Selüloz mikrofibrilleri", 0x2f6f7a: "Plazmodezma" },
  peroksizom: { 0xb89a30: "Peroksizom zarı", 0xf6e7a0: "Peroksizom zarı", 0xe8d478: "Matriks", 0x8a6d1a: "Kristal çekirdek", 0x9a7a20: "Kristal çekirdek" },
};
function yap(id: string): { g: THREE.Group; adlar: [string, number, number, number][] } {
  if (hucreler[id]) {
    const bolum = document.createElement("section"), kutu = document.createElement("div"); bolum.id = "bakteri"; bolum.append(kutu); kutu.append(document.createElement("canvas"));
    let g = new THREE.Group();
    (kutu as any).al = (h: THREE.Group, parcalar?: Record<string, THREE.Group>) => { g = h; for (const [k, p] of Object.entries(parcalar ?? {})) p.name = bakteriAd[k] ?? k; };
    hucreler[id](kutu);
    for (const c of g.children) c.traverse((o) => { o.name = c.name; if (o instanceof THREE.Mesh) { o.material = (o.material as THREE.Material).clone(); o.material.clippingPlanes = /^(Kamçı|Pilus|Fimbria)/.test(o.name) ? [] : [duzlem]; } });
    return { g, adlar: [] };
  }
  if (ozgun[id]) return { g: ozgun[id](mat), adlar: [] };
  if (gercek[id]) return { g: gercekKur(id, mat), adlar: [] };
  if (sema[id]) return { g: semaKur(id, mat), adlar: [] };
  if (["dna", "noron", "mitokondri", "kloroplast", "cekirdek", "lizozom", "duzer", "granuluer"].includes(id)) return { g: ozel(id), adlar: [] };
  const h = organelYap(id, mat);
  h.grup.traverse((o) => { if (o instanceof THREE.Mesh) o.name = renkAd[id]?.[(o.material as THREE.MeshStandardMaterial).color.getHex()] ?? ""; });
  return { g: h.grup, adlar: h.adlar };
}
const parcaListe = () => { const l: THREE.Mesh[] = []; grup.traverse((o) => { if (o instanceof THREE.Mesh) l.push(o); }); return l; };
function ac(id: string) {
  const m = modeller.find((x) => x.id === id) ?? modeller[0];
  $("#yukleme").textContent = ""; $("#kaynak").textContent = gercek[m.id] ? `3B model: ${gercek[m.id]}` : "";
  if (gercek[m.id] && !yuklu(m.id)) { grup.visible = false; etiketler.textContent = ""; noktalar = []; return yukle(m.id, (t) => ($("#yukleme").textContent = t), () => { if (location.hash.slice(1) === m.id) ac(m.id); }); }
  grup.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } });
  sahne.remove(grup); etiketler.textContent = ""; noktalar = []; sec("");
  const hazir = yap(m.id);
  grup = hazir.g; grup.scale.setScalar(1); $("#sema").hidden = !sema[m.id] || !!gercek[m.id] || !!ozgun[m.id]; sahne.add(grup);
  const kutu = new THREE.Box3().setFromObject(grup), orta = kutu.getCenter(V(0, 0)), boy = kutu.getSize(V(0, 0));
  grup.position.sub(orta);
  uzaklik = Math.max(boy.y, boy.x / Math.max(kamera.aspect, .6)) * 1.8 + boy.z * .6; sigdir();
  kesit.value = m.id === "bakteri-hucresi" ? "51" : "100"; duzlem.constant = m.id === "bakteri-hucresi" ? .06 : 10;
  for (const [ad, x, y, z] of hazir.adlar) { const e = document.createElement("button"); e.textContent = ad; e.onclick = () => bilgiVer(ad); etiketler.append(e); noktalar.push({ e, p: V(x, y, z).sub(orta) }); }
  const adlar = [...new Set(parcaListe().map((o) => o.name).filter(Boolean))];
  $("#katman").replaceChildren(...adlar.map((ad) => { const l = document.createElement("label"), c = document.createElement("input"); c.type = "checkbox"; c.checked = true; c.onchange = () => parcaListe().forEach((o) => { if (o.name === ad) o.visible = c.checked; }); l.append(c, " " + ad); return l; }));
  $("#ad").textContent = m.ad; $("#latince").textContent = m.latince; $("#temel").textContent = m.temel; $("#ileri").textContent = m.ileri;
  $("#iliski").textContent = iliski[m.id] ?? ""; $("#yol").textContent = `Atlas › ${m.kategori} › ${m.ad}`;
  document.querySelectorAll<HTMLAnchorElement>("#liste a").forEach((a) => a.toggleAttribute("aria-current", a.hash === "#" + m.id));
}
const yakin = (k: number) => { if (kontrol) { kamera.position.sub(kontrol.target).multiplyScalar(k).add(kontrol.target); kontrol.update(); } };
const islem: Record<string, () => void> = {
  tasi: () => { if (!kontrol) return; const t = kontrol.mouseButtons.LEFT !== THREE.MOUSE.PAN; kontrol.mouseButtons.LEFT = t ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE; kontrol.touches.ONE = t ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE; $('[data-i="tasi"]').setAttribute("aria-pressed", String(t)); },
  don: () => { if (kontrol) kontrol.autoRotate = !kontrol.autoRotate; }, sifirla: sigdir, yaklas: () => yakin(.8), uzaklas: () => yakin(1.25),
  tam: () => { document.fullscreenElement ? document.exitFullscreen() : alan.requestFullscreen?.(); },
  anim: () => (oynat = !oynat), asil: () => ac(location.hash.slice(1)), katman: () => ($("#katman").hidden = !$("#katman").hidden), etiket: () => (etiketler.hidden = !etiketler.hidden), bilgi: () => ($("#bilgi").hidden = !$("#bilgi").hidden),
};
document.querySelectorAll<HTMLButtonElement>("[data-i]").forEach((b) => (b.onclick = islem[b.dataset.i!]));
kesit.oninput = () => (duzlem.constant = (+kesit.value / 100) * 6 - 3);
const suz = () => { const q = $<HTMLInputElement>("#ara").value.toLocaleLowerCase("tr"), k = $<HTMLSelectElement>("#kat").value;
  document.querySelectorAll<HTMLAnchorElement>("#liste a").forEach((a) => (a.hidden = !a.dataset.ara!.includes(q) || (!!k && a.dataset.k !== k))); };
// biyolojik ölçek yolculuğu: organizma → doku → hücre → organel → molekül
const yol = ["bitki", "yaprak", "bitki-hucresi", "kloroplast", "atp"];
const git = (yon: number) => { const i = yol.indexOf(location.hash.slice(1)); location.hash = yol[i < 0 ? 0 : Math.min(yol.length - 1, Math.max(0, i + yon))]; };
$("#ust").onclick = () => git(-1); $("#alt").onclick = () => git(1);
$("#ara").oninput = suz; $("#kat").onchange = suz;
addEventListener("hashchange", () => ac(location.hash.slice(1))); ac(location.hash.slice(1));
// kategori kartlarına 3B önizleme: her model bir kez çizilip resme çevrilir
if (r) requestAnimationFrame(() => document.querySelectorAll<HTMLImageElement>("img[data-onizle]").forEach((img) => {
  if (gercek[img.dataset.onizle!]) return void img.remove();
  const { g } = yap(img.dataset.onizle!), s = new THREE.Scene(), k = new THREE.PerspectiveCamera(40, 1.6, .1, 100);
  s.background = sahne.background; const kutu = new THREE.Box3().setFromObject(g), boy = kutu.getSize(V(0, 0)); g.position.sub(kutu.getCenter(V(0, 0)));
  k.position.z = Math.max(boy.x / 1.6, boy.y) * 1.6; s.add(g, new THREE.HemisphereLight(0xffffff, 0x556644, 3));
  duzlem.constant = 10; r!.setSize(240, 150, false); r!.render(s, k); img.src = r!.domElement.toDataURL();
  r!.setSize(alan.clientWidth, alan.clientHeight);
}));

// kenar ışığı ve derinlikli arka plan: parçaları zeminden ayırır
const kenar = new THREE.DirectionalLight(0x8fd0ff, 1.4); kenar.position.set(-5, 2, -4);
const sicak = new THREE.DirectionalLight(0xffb890, .6); sicak.position.set(5, -3, -2); sahne.add(kenar, sicak);
const zemin = document.createElement("canvas"); zemin.width = zemin.height = 256;
const z2 = zemin.getContext("2d")!, gecis = z2.createRadialGradient(128, 112, 10, 128, 128, 190);
gecis.addColorStop(0, "#243652"); gecis.addColorStop(1, "#0a0f1a"); z2.fillStyle = gecis; z2.fillRect(0, 0, 256, 256);
const arka = new THREE.CanvasTexture(zemin); arka.colorSpace = THREE.SRGBColorSpace; sahne.background = arka;
