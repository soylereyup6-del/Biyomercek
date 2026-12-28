// [kimlik, ata, ad, ayrışma yaşı (milyon yıl; yaşayan uç 0), açıklama]
type D = [string, string, string, number, string];
const V: D[] = [
  ["luca", "", "LUCA: son evrensel ortak ata", 4000, "Bugünkü tüm hücresel canlıların ortak atası; ilk canlı değildir. Ortak genetik kod, ribozom ve ATP kullanımı bunun kanıtlarındandır. Yaşı tartışmalıdır."],
  ["bak", "luca", "Bakteriler", 0, "Peptidoglikan duvarlı prokaryotların büyük alanı. Siyanobakteriler ve mitokondrinin atası olan alfaproteobakteriler buradadır."],
  ["ark", "luca", "Arke–ökaryot atası", 3200, "Bilgi işleme genleri ökaryotları arkelere bağlar. İki alanlı modelde ökaryotlar arkelerin içinden çıkar."],
  ["arkeler", "ark", "Diğer arkeler", 0, "Eter bağlı zar lipitleriyle ayrılan prokaryotlar; metanojenler bu gruptadır."],
  ["euk", "ark", "Son ökaryot ortak atası", 1800, "Asgard arkeleriyle akraba bir konak ile bir alfaproteobakterinin ortaklığından sonra: çekirdek, hücre içi zarlar, mitokondri."],
  ["sar", "euk", "SAR (diatomlar, siliyatlar)", 0, "Çoğu tek hücreli, çok çeşitli bir ökaryot grubu."],
  ["bit", "euk", "Birincil plastitli canlılar", 1600, "Bir siyanobakterinin kalıcı ortaklığıyla kloroplast kazanıldı."],
  ["kirmizi", "bit", "Kırmızı algler", 0, "Fikobilin pigmentleri taşıyan algler."],
  ["yesil", "bit", "Yeşil bitkiler", 900, "Klorofil a ve b, plastitte nişasta."],
  ["yalg", "yesil", "Yeşil algler", 0, "Çoğu sucul; kara bitkilerinin akrabaları bunların içindedir."],
  ["kara", "yesil", "Kara bitkileri", 500, "Korunan embriyo ve kütikula ile karaya uyum."],
  ["yosun", "kara", "Yosunlar ve akrabaları", 0, "Gerçek iletim dokusu yoktur veya çok sınırlıdır."],
  ["damar", "kara", "Damarlı bitkiler", 430, "Ksilem ve floem; uzun boylu büyüme mümkün oldu."],
  ["egrelti", "damar", "Eğreltiler", 0, "Sporla çoğalan damarlı bitkiler."],
  ["tohum", "damar", "Tohumlu bitkiler", 330, "Polen ve tohum, üremede dış suya bağımlılığı azalttı."],
  ["acik", "tohum", "Açık tohumlular", 0, "Kozalaklılar, sikaslar, ginkgo."],
  ["kapali", "tohum", "Çiçekli bitkiler", 0, "Çiçek ve meyve; Kretase’de büyük çeşitlenme."],
  ["opi", "euk", "Mantar–hayvan ortak atası", 1300, "Hareketli hücrelerde arkada tek kamçı (opisthokont)."],
  ["mantar", "opi", "Mantarlar", 0, "Dışarıda sindirip emerek beslenir; çoğunda kitin duvar."],
  ["hayvan", "opi", "Hayvanlar", 750, "Çok hücrelilik, kolajen, embriyo gelişimi."],
  ["sunger", "hayvan", "Süngerler", 0, "Gerçek dokuları yoktur; suyu süzerek beslenir."],
  ["doku", "hayvan", "Sinirli hayvanların atası", 650, "Sinir hücreleri ve gerçek dokular. Taraklıların ve süngerlerin sırası hâlâ tartışmalıdır."],
  ["knid", "doku", "Sölentereler", 0, "Mercan ve denizanaları; yakıcı hücreler."],
  ["bila", "doku", "İki yanlı simetrililer", 580, "Baş–kuyruk ekseni ve üçüncü embriyo tabakası (mezoderm)."],
  ["yum", "bila", "Yumuşakçalar", 0, "Salyangoz, midye, ahtapot."],
  ["eklem", "bila", "Eklembacaklılar", 540, "Eklemli üyeler ve dış iskelet."],
  ["bocek", "eklem", "Böcekler ve kabuklular", 0, "Böcekler kabuklu soy ağacının içinden çıkar."],
  ["trilo", "eklem", "Trilobitler", 252, "Tükenmiş; Permiyen sonunda yok oldular."],
  ["kordali", "bila", "Kordalılar", 540, "Sırt ipliği, sırtta sinir kordonu, yutak yarıkları. En yakın akrabaları arasında derisidikenliler vardır."],
  ["omur", "kordali", "Çeneli omurgalılar", 450, "Çene, avlanma ve beslenme biçimlerini çeşitlendirdi."],
  ["kikir", "omur", "Kıkırdaklı balıklar", 0, "Köpek balıkları ve vatozlar."],
  ["kemik", "omur", "Kemikli omurgalılar", 425, "Kemikleşmiş iç iskelet."],
  ["isin", "kemik", "Işın yüzgeçli balıklar", 0, "Bugünkü balıkların çoğu."],
  ["dort", "kemik", "Dört üyelilerin atası", 390, "Lob yüzgeçlerdeki kemikler kol ve bacak kemikleriyle homologdur. En yakın yaşayan balık akrabası akciğerli balıklardır."],
  ["amfi", "dort", "Amfibiler", 0, "Çoğunda suya bağlı larva evresi."],
  ["amni", "dort", "Amniyotlar", 320, "Amniyon zarlı yumurta karada gelişimi sağladı."],
  ["memeli", "amni", "Memeliler", 180, "Sinapsid soyu: kıl, süt, üç orta kulak kemiği."],
  ["tek", "memeli", "Tek delikliler", 0, "Yumurtlayan memeliler."],
  ["keseli", "memeli", "Keseliler", 0, "Çok erken doğan yavru gelişimini çoğunlukla kesede sürdürür."],
  ["plas", "memeli", "Plasentalılar", 80, "Uzun süren plasentalı gelişim."],
  ["diger", "plas", "Diğer plasentalılar", 0, "Balinalar, atlar, yarasalar ve daha pek çoğu."],
  ["pri", "plas", "İnsan–şempanze ortak atası", 7, "İnsan şempanzeden türemedi; ikisi ortak bir atadan ayrıldı."],
  ["semp", "pri", "Şempanze ve bonobo", 0, "Yaşayan en yakın akrabalarımız."],
  ["insan", "pri", "Homo sapiens", 0, "Ağacın pek çok yaşayan dalından biri."],
  ["sur", "amni", "Sürüngen–kuş atası", 280, "Sauropsid soyu."],
  ["pullu", "sur", "Kertenkele ve yılanlar", 0, "Pullu sürüngenler ve tuatara."],
  ["kap", "sur", "Kaplumbağalar", 0, "Genetik veriler onları arkozorlara yakın gösterir."],
  ["arko", "sur", "Arkozorlar", 250, "Timsah ve dinozor soylarının ortak atası."],
  ["tims", "arko", "Timsahlar", 0, "Kuşların yaşayan en yakın akrabaları."],
  ["kus", "arko", "Dinozorlar → kuşlar", 0, "Kuşlar theropod dinozorlardır; kuş olmayan dinozorlar 66 milyon yıl önce yok oldu."],
];
const cocuk = (id: string) => V.filter((d) => d[1] === id);
const yer: Record<string, [number, number]> = {};
const x = (yas: number) => 30 + 690 * (1 - Math.pow(yas / 4000, 0.4));
let satir = 0;
(function koy(d: D): number {
  const c = cocuk(d[0]);
  const y = c.length ? c.map(koy).reduce((a, b) => a + b, 0) / c.length : 50 + satir++ * 26;
  yer[d[0]] = [x(d[3]), y];
  return y;
})(V[0]);
let s = `<svg viewBox="0 0 930 ${satir * 26 + 60}" role="img" aria-label="Zaman eksenli soy ağacı">`;
for (const t of [4000, 2500, 1000, 500, 250, 66, 0]) s += `<text class="eksen" text-anchor="middle" x="${x(t)}" y="16">${t === 0 ? "bugün" : t >= 1000 ? t / 1000 + " milyar" : t + " milyon"}</text>`;
for (const d of V.slice(1)) { const [ax, ay] = yer[d[1]], [bx, by] = yer[d[0]]; s += `<path class="dal" data-id="${d[0]}" pathLength="1" d="M${ax},${ay}V${by}H${bx}"/>`; }
for (const d of V) { const [px, py] = yer[d[0]], uc = !cocuk(d[0]).length; s += `<g class="dugum${d[0] === "trilo" ? " yok" : ""}" data-id="${d[0]}" tabindex="0" role="button" aria-label="${d[2]}"><circle cx="${px}" cy="${py}" r="6"/>${uc ? `<text x="${px + 11}" y="${py + 4}">${d[2]}</text>` : ""}</g>`; }
document.getElementById("alan")!.innerHTML = s + "</svg>";
const bul = (id: string) => V.find((d) => d[0] === id)!;
function sec(id: string) {
  const yol: D[] = [];
  for (let d: D | undefined = bul(id); d; d = V.find((a) => a[0] === d![1])) yol.unshift(d);
  const ids = new Set(yol.map((d) => d[0])), d = bul(id), c = cocuk(id);
  document.querySelectorAll<SVGElement>(".dal").forEach((e) => e.classList.toggle("yol", ids.has(e.dataset.id!)));
  document.querySelectorAll<SVGElement>(".dugum").forEach((e) => e.classList.toggle("secili", e.dataset.id === id));
  document.getElementById("bilgi")!.innerHTML = `<h3>${d[2]}</h3><p>${c.length ? `Dallanma: yaklaşık ${d[3].toLocaleString("tr")} milyon yıl önce` : d[3] ? `Tükenme: ${d[3]} milyon yıl önce` : "Yaşayan soy"}</p><p>${d[4]}</p>${c.length ? `<p><b>Bu atadan ayrılan dallar:</b> ${c.map((a) => a[2]).join(", ")}</p>` : ""}<p><b>Soy yolu:</b> ${yol.map((a) => a[2]).join(" → ")}</p>`;
}
document.querySelectorAll<SVGElement>(".dugum").forEach((e) => { e.addEventListener("click", () => sec(e.dataset.id!)); e.addEventListener("keydown", (k) => k.key === "Enter" && sec(e.dataset.id!)); });
sec("insan");
