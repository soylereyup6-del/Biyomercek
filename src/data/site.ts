export const siteAdi = "BiyoMercek";


// Kloroplastların hücre içindeki yerleri (yüzde): duvara yakın dururlar
export const yerler = [[6,8],[30,5],[56,9],[80,6],[84,38],[78,72],[55,76],[30,72],[7,70],[5,38]];
export const hucreler = Array.from({ length: 9 });

export const bitki = [
  { id: "duvar", ad: "Hücre duvarı", x: 300, y: 210, s: 1, bilgi: "Selüloz bakımından zengindir. Hücreye destek ve şekil verir; su ve birçok çözünmüş madde içinden geçebilir." },
  { id: "zar", ad: "Hücre zarı", x: 300, y: 210, s: 1, bilgi: "Proteinler içeren çift katlı fosfolipit tabakasıdır. Hücreye giren ve çıkan maddeleri seçici biçimde denetler." },
  { id: "kloroplast", ad: "Kloroplast", x: 125, y: 110, s: 2.6, bilgi: "Fotosentez burada gerçekleşir. Işık enerjisiyle karbondioksit ve sudan şeker üretilir, oksijen açığa çıkar." },
  { id: "cekirdek", ad: "Çekirdek", x: 470, y: 120, s: 2.2, bilgi: "DNA’nın büyük bölümünü taşır. DNA’dan kopyalanan mRNA, çekirdek porlarından sitoplazmaya çıkar." },
  { id: "koful", ad: "Merkezi koful", x: 290, y: 225, s: 1.4, bilgi: "Su, iyon ve atık depolar. İçindeki suyun yarattığı turgor basıncı bitkinin dik durmasına yardım eder." },
  { id: "mitokondri", ad: "Mitokondri", x: 470, y: 320, s: 2.6, bilgi: "Hücresel solunumla ATP üretiminin büyük bölümü burada olur." },
  { id: "er", ad: "Endoplazmik retikulum", x: 330, y: 80, s: 2.4, bilgi: "Zarlardan oluşan ağdır. Ribozomlu (kaba) ER protein işlenmesinde, düz ER lipit yapımında görev alır." },
  { id: "ribozom", ad: "Ribozom", x: 245, y: 355, s: 3.2, bilgi: "mRNA’daki bilgiye göre protein üretir. Sitoplazmada serbest veya ER’ye bağlı bulunur." },
  { id: "golgi", ad: "Golgi aygıtı", x: 120, y: 310, s: 2.6, bilgi: "Proteinleri ve lipitleri değiştirir, ayırır ve kesecikler içinde paketler." },
  { id: "peroksizom", ad: "Peroksizom", x: 90, y: 220, s: 3.2, bilgi: "Yağ asitlerinin parçalanması gibi oksidasyon tepkimeleri yapar. Katalaz enzimiyle hidrojen peroksiti zararsız hâle getirir." },
];

export const hayvan = [
  { id: "zar", ad: "Hücre zarı", x: 300, y: 210, s: 1, bilgi: "Proteinler içeren çift katlı fosfolipit tabakasıdır. Hücreye giren ve çıkan maddeleri seçici biçimde denetler." },
  { id: "cekirdek", ad: "Çekirdek", x: 300, y: 210, s: 2, bilgi: "DNA’nın büyük bölümünü taşır. DNA’dan kopyalanan mRNA, çekirdek porlarından sitoplazmaya çıkar." },
  { id: "mitokondri", ad: "Mitokondri", x: 150, y: 140, s: 2.6, bilgi: "Hücresel solunumla ATP üretiminin büyük bölümü burada olur." },
  { id: "lizozom", ad: "Lizozom", x: 450, y: 135, s: 2.8, bilgi: "Sindirim enzimleri taşır. Büyük molekülleri ve yıpranmış hücre parçalarını parçalar." },
  { id: "sentrozom", ad: "Sentrozom", x: 425, y: 230, s: 2.8, bilgi: "Mikrotübülleri düzenleyen merkezdir. İçindeki sentriyol çifti hücre bölünmesi sırasında da görülür." },
  { id: "er", ad: "Endoplazmik retikulum", x: 230, y: 95, s: 2.4, bilgi: "Zarlardan oluşan ağdır. Ribozomlu (kaba) ER protein işlenmesinde, düz ER lipit yapımında görev alır." },
  { id: "ribozom", ad: "Ribozom", x: 300, y: 345, s: 3.2, bilgi: "mRNA’daki bilgiye göre protein üretir. Sitoplazmada serbest veya ER’ye bağlı bulunur." },
  { id: "golgi", ad: "Golgi aygıtı", x: 160, y: 290, s: 2.6, bilgi: "Proteinleri ve lipitleri değiştirir, ayırır ve kesecikler içinde paketler." },
  { id: "peroksizom", ad: "Peroksizom", x: 300, y: 210, s: 1, bilgi: "Yağ asitlerini parçalar; oluşan hidrojen peroksiti katalaz enzimiyle su ve oksijene dönüştürür." },
];

export const lablar = [
  ["Hücre Laboratuvarı", "Mikroskopla bak, içine gir."],
  ["Moleküller", "DNA’yı adım adım izle."],
  ["Simülasyonlar", "Koşulları değiştir, sonucu gör."],
  ["Bitki Anatomisi", "Yaprağın katmanlarını aç."],
];
