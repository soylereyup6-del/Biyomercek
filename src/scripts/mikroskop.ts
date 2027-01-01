  // Sanal mikroskop: görüntüler Wikimedia Commons'tan canlı olarak alınır
  const el = <T extends HTMLElement = HTMLInputElement>(id: string) => document.getElementById(id) as unknown as T;
  // ——— Yapay preparat üreticisi ———
  type Nokta = { ad: string; x: number; y: number; bilgi: string };
  type Prep = { ad: string; boya: string; um: number; ciz: () => Nokta[] };
  const B = 2000; // preparat piksel boyutu
  const tuval = document.createElement("canvas");
  tuval.width = tuval.height = B;
  const c = tuval.getContext("2d")!;
  let tohum = 1;
  const r = (a = 1, b = 0) => { tohum = (tohum * 16807) % 2147483647; return b + (tohum / 2147483647) * (a - b); };
  const n = (ad: string, x: number, y: number, bilgi: string): Nokta => ({ ad, x, y, bilgi });
  const zemin = (renk: string) => { c.fillStyle = renk; c.fillRect(0, 0, B, B); };
  // Düzensiz kenarlı, canlı görünümlü şekil
  function leke(x: number, y: number, rx: number, ry: number, ic: string, kenar = "", kalin = 4, puruz = 0.08, aci = 0) {
    const p: number[][] = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2, k = 1 + r(puruz, -puruz);
      const px = Math.cos(a) * rx * k, py = Math.sin(a) * ry * k;
      p.push([x + px * Math.cos(aci) - py * Math.sin(aci), y + px * Math.sin(aci) + py * Math.cos(aci)]);
    }
    c.beginPath();
    p.forEach((q, i) => {
      const s = p[(i + 1) % 14], mx = (q[0] + s[0]) / 2, my = (q[1] + s[1]) / 2;
      if (!i) c.moveTo((p[13][0] + q[0]) / 2, (p[13][1] + q[1]) / 2);
      c.quadraticCurveTo(q[0], q[1], mx, my);
    });
    c.closePath(); c.fillStyle = ic; c.fill();
    if (kenar) { c.strokeStyle = kenar; c.lineWidth = kalin; c.stroke(); }
  }
  function tanecik(x: number, y: number, rx: number, ry: number, adet: number, renk: string, boy = 4) {
    for (let i = 0; i < adet; i++) {
      const a = r(6.28), u = Math.sqrt(r());
      c.fillStyle = renk; c.beginPath(); c.arc(x + Math.cos(a) * rx * u, y + Math.sin(a) * ry * u, r(boy, boy / 3), 0, 7); c.fill();
    }
  }
  function cekirdek(x: number, y: number, rx: number, ry: number, renk: string, koyu: string) {
    leke(x, y, rx, ry, renk, koyu, 2);
    tanecik(x, y, rx * 0.8, ry * 0.8, 40, koyu + "99", rx / 9);
    leke(x + r(rx / 3, -rx / 3), y, rx / 5, rx / 5, koyu);
  }
  // Köşeleri paylaşan çokgen hücre dokusu
  function doku(x0: number, y0: number, x1: number, y1: number, w: number, h: number, ic: () => string, duvar: string, kalin: number, sonra?: (x: number, y: number) => void, sart?: (x: number, y: number) => boolean) {
    const oyna = (i: number, j: number, k: number) => (((Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5) % 1) + 1) % 1 - 0.5;
    const kose = (i: number, j: number) => [x0 + i * (w / 2) + oyna(i, j, 1) * w * 0.18, y0 + j * h + oyna(i, j, 2) * h * 0.3 + ((i + j) % 2 ? h * 0.12 : -h * 0.12)];
    for (let j = 0; y0 + j * h < y1; j++)
      for (let i = j % 2; x0 + (i * w) / 2 < x1; i += 2) {
        const p = [kose(i, j), kose(i + 1, j), kose(i + 2, j), kose(i + 2, j + 1), kose(i + 1, j + 1), kose(i, j + 1)];
        const mx = x0 + ((i + 1) * w) / 2, my = y0 + (j + 0.5) * h;
        if (sart && !sart(mx, my)) continue;
        c.beginPath(); p.forEach((q) => c.lineTo(q[0], q[1])); c.closePath();
        c.fillStyle = ic(); c.fill(); c.strokeStyle = duvar; c.lineWidth = kalin; c.lineJoin = "round"; c.stroke();
        sonra?.(mx, my);
      }
  }
  const ton = (h: number, s: number, l: number) => () => `hsl(${h + r(8, -8)} ${s}% ${l + r(6, -6)}%)`;
  // İletim demeti: floem dışta, ksilem içte
  function demet(x: number, y: number, s: number, aci: number) {
    c.save(); c.translate(x, y); c.rotate(aci);
    leke(0, 0, s * 0.75, s, "#bcd6c8", "#2e7d6b", 6);
    for (let i = 0; i < 90; i++) leke(r(s * 0.5, -s * 0.5), r(-s * 0.2, -s * 0.85), s / 14, s / 14, "#8fc4bd", "#1f6b70", 2);
    for (let i = 0; i < 26; i++) { const q = r(s / 7, s / 14); leke(r(s * 0.45, -s * 0.45), r(s * 0.8, s * 0.05), q, q, "#f6eeee", "#b0234f", q / 2.6); }
    c.restore();
  }

  const govde = (mono: boolean) => () => {
    zemin("#efeae4");
    leke(1000, 1000, 900, 900, "#d3e3cf", "#8a2f55", 26, 0.015);
    doku(100, 100, 1900, 1900, 78, 66, ton(130, 28, 82), "#4f8a72", 4, undefined, (x, y) => Math.hypot(x - 1000, y - 1000) < 860);
    if (mono) for (let i = 0; i < 46; i++) { const a = i * 2.4, u = Math.sqrt((i + 0.6) / 47) * 800; demet(1000 + Math.cos(a) * u, 1000 + Math.sin(a) * u, 62 + u / 25, a + Math.PI / 2); }
    else for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; demet(1000 + Math.cos(a) * 610, 1000 + Math.sin(a) * 610, 150, a + Math.PI / 2); }
    const s = mono ? [n("İletim demeti", 1000 + Math.cos(2.4) * 115, 1000 + Math.sin(2.4) * 115, "Tek çeneklilerde demetler gövdeye dağınık yerleşir.")] :
      [n("Floem", 1000 + 610 + 90, 1000, "Demetin dışa bakan kısmı; organik besin taşır."), n("Ksilem", 1000 + 610 - 60, 1000, "İçe bakan kalın çeperli borular; su taşır.")];
    return [...s, n("Epidermis", 1000, 105, "Gövdeyi örten koruyucu doku."), n("Parankima", 1000, 1000, "İnce çeperli temel doku; depolama yapar.")];
  };

  function kanHucresi(x: number, y: number, R: number) {
    const d = c.createRadialGradient(x, y, 0, x, y, R);
    d.addColorStop(0, "#ecdcd8"); d.addColorStop(0.35, "#e2bfbc"); d.addColorStop(0.7, "#c9807f"); d.addColorStop(1, "#b86a72");
    c.globalAlpha = 0.9; leke(x, y, R, R * r(1.05, 0.9), d as unknown as string, "", 0, 0.03, r(3)); c.globalAlpha = 1;
  }

  const prepler: Prep[] = [
    { ad: "Soğan zarı", boya: "iyot", um: 900, ciz: () => {
      zemin("#f1dfa6");
      doku(-100, -60, 2100, 2060, 520, 150, ton(43, 72, 76), "#8a5a16", 9, (x, y) => { tanecik(x, y, 190, 55, 120, "#a8741f55", 3); cekirdek(x + r(120, -120), y + r(25, -25), 36, 30, "#b8741c", "#6b3a08"); });
      return [n("Hücre duvarı", 940, 990, "Selülozlu duvar hücreyi sınırlar."), n("Çekirdek", 1000, 1000, "İyotla koyu sarı-kahve boyanır."), n("Sitoplazma", 850, 1040, "İnce taneli görünür.")];
    } },
    { ad: "Yaprak kesiti", boya: "safranin – hızlı yeşil", um: 700, ciz: () => {
      zemin("#f0ece6");
      c.fillStyle = "#c2476f"; c.fillRect(0, 430, B, 26); c.fillRect(0, 1530, B, 18);
      doku(-60, 456, 2060, 560, 130, 104, ton(330, 30, 86), "#9b3d66", 6);
      for (let x = 20; x < 2000; x += 92) { leke(x, 760 + r(20, -20), 42, 190, "#bcd8bd", "#2f6f57", 6, 0.04); for (let j = 0; j < 30; j++) leke(x + (j % 2 ? 27 : -27) + r(7, -7), 590 + j * 11.5, 11, 8, "#1f7a62"); }
      for (let i = 0; i < 190; i++) { const x = r(2000), y = r(1420, 990), q = r(68, 36); leke(x, y, q, q * r(0.9, 0.6), "#c6dfc4", "#357a5e", 6, 0.14, r(3)); tanecik(x, y, q * 0.8, q * 0.6, 14, "#1f7a62", 9); }
      demet(1000, 1130, 250, 3.14159);
      for (let x = -60; x < 2060; x += 118) if (Math.abs(x - 632) > 90 && Math.abs(x - 1458) > 90) leke(x, 1490, 62, 38, "#e8d7de", "#9b3d66", 6);
      [632, 1458].forEach((x) => [-34, 34].forEach((dx) => leke(x + dx, 1500, 26, 40, "#3f8f70", "#7a2148", 6)));
      return [n("Kütikula", 500, 443, "Su kaybını azaltan mumsu tabaka."), n("Üst epidermis", 500, 505, "Koruyucu örtü."), n("Palizat parankiması", 388, 760, "Fotosentezin yoğun olduğu doku."), n("Sünger parankiması", 300, 1210, "Hava boşluklu doku."), n("Ksilem", 1000, 1000, "Kırmızı boyanan borular."), n("Floem", 1000, 1290, "Küçük, yeşil boyanan hücreler."), n("Stoma", 632, 1500, "İki bekçi hücre arasındaki açıklık.")];
    } },
    { ad: "Dikotil gövde", boya: "safranin – hızlı yeşil", um: 2400, ciz: govde(false) },
    { ad: "Monokotil gövde", boya: "safranin – hızlı yeşil", um: 2400, ciz: govde(true) },
    { ad: "Dikotil kök", boya: "safranin – hızlı yeşil", um: 1200, ciz: () => {
      zemin("#efeae4");
      leke(1000, 1000, 920, 920, "#d9e6d2", "#7a5a3a", 40, 0.02);
      doku(80, 80, 1920, 1920, 110, 96, ton(120, 25, 84), "#5c8c6e", 5, (x, y) => tanecik(x, y, 30, 28, r(7), "#6b4a9a", 9), (x, y) => { const u = Math.hypot(x - 1000, y - 1000); return u < 870 && u > 370; });
      leke(1000, 1000, 370, 370, "#c4dccd", "#b0234f", 22, 0.01);
      doku(650, 650, 1350, 1350, 46, 40, ton(165, 30, 72), "#2e7d6b", 3, undefined, (x, y) => Math.hypot(x - 1000, y - 1000) < 340);
      for (let k = 0; k < 4; k++) for (let i = 0; i < 9; i++) { const a = k * 1.5708, u = i * 34, q = 48 - i * 3.6; leke(1000 + Math.cos(a) * u, 1000 + Math.sin(a) * u, q, q, "#f6eeee", "#b0234f", 11); }
      return [n("Ksilem", 1000, 1000, "Merkezde yıldız biçimli."), n("Floem", 1170, 1170, "Ksilem kollarının arasında."), n("Endodermis", 1000, 630, "Kaspari şeridi taşır."), n("Korteks", 1000, 350, "Nişasta depolayan parankima."), n("Epidermis", 1000, 85, "Su alımının yapıldığı dış tabaka.")];
    } },
    { ad: "Stoma yüzeyi", boya: "canlı yüzeysel soyma", um: 400, ciz: () => {
      zemin("#dfe9cf");
      doku(-100, -80, 2100, 2080, 340, 230, ton(85, 30, 82), "#5d7f45", 9, (x, y) => tanecik(x, y, 130, 90, 30, "#7a9a5a66", 5));
      const yer = [[1000, 1000], [420, 520], [1560, 470], [520, 1540], [1520, 1500]];
      yer.forEach(([x, y]) => { const a = r(3); c.save(); c.translate(x, y); c.rotate(a); [-1, 1].forEach((k) => { leke(k * 62, 0, 70, 160, "#8fba62", "#35591f", 9, 0.02); for (let i = 0; i < 22; i++) leke(k * r(100, 45), r(120, -120), 13, 10, "#3f7a22"); }); leke(0, 0, 24, 100, "#33421f", "#20300f", 8, 0.02); c.restore(); });
      return [n("Stoma açıklığı", 1000, 1000, "Gaz alışverişi yapılan por."), n("Stoma (kilit) hücresi", 1070, 1000, "Kloroplast taşır."), n("Epidermis hücresi", 1000, 640, "Düzensiz kenarlı örtü hücresi.")];
    } },
    { ad: "Elodea yaprağı", boya: "boyasız, canlı", um: 350, ciz: () => {
      zemin("#dcead0");
      doku(-100, -60, 2100, 2060, 430, 210, ton(90, 40, 80), "#56783a", 11, (x, y) => { for (let i = 0; i < 46; i++) { const a = (i / 46) * 6.283; leke(x + Math.cos(a) * r(170, 120), y + Math.sin(a) * r(74, 48), 20, 16, "#4d8a1f", "#2c5a0e", 3); } });
      return [n("Kloroplast", 1150, 940, "Sitoplazma akışıyla hareket eder."), n("Vakuol", 970, 940, "Ortada büyük yer kaplar."), n("Hücre duvarı", 850, 1000, "Hücreyi sınırlar.")];
    } },
    { ad: "Kan yayması", boya: "Wright", um: 120, ciz: () => {
      zemin("#eee9e4");
      for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) { const x = i * 178 + r(75, -75), y = j * 178 + r(75, -75); if (Math.hypot(x - 800, y - 900) > 210 && Math.hypot(x - 1350, y - 1150) > 180) kanHucresi(x, y, r(78, 64)); }
      leke(800, 900, 150, 145, "#e3cbdc", "#c6a3c4", 4); tanecik(800, 900, 130, 125, 700, "#a86aa877", 4);
      [[745, 870], [815, 840], [870, 910], [820, 975]].forEach(([x, y], i, a) => { if (i) { c.strokeStyle = "#5b2f86"; c.lineWidth = 16; c.beginPath(); c.moveTo(a[i - 1][0], a[i - 1][1]); c.lineTo(x, y); c.stroke(); } cekirdek(x, y, 42, 34, "#6d3f98", "#3f1d68"); });
      leke(1350, 1150, 108, 104, "#aebfe6", "#8a9ad0", 4); cekirdek(1360, 1140, 82, 78, "#5a3590", "#33175e");
      for (let i = 0; i < 22; i++) { const x = r(1900, 100), y = r(1900, 100); leke(x, y, 20, 17, "#9c78b8", "", 0, 0.3); if (!i) tohum += 1; }
      leke(1100, 700, 24, 20, "#8a5fa8", "", 0, 0.3);
      return [n("Eritrosit", 1000, 1000, "Ortası açık renkli, çekirdeksiz disk."), n("Nötrofil", 800, 900, "Parçalı çekirdekli lökosit."), n("Lenfosit", 1350, 1150, "İri yuvarlak çekirdekli lökosit."), n("Trombosit", 1100, 700, "Pıhtılaşmada görevli parçacık.")];
    } },
    { ad: "İskelet kası", boya: "hematoksilen – eozin", um: 500, ciz: () => {
      zemin("#f4e4e8");
      for (let y = 90; y < 2000; y += 250) {
        const g = c.createLinearGradient(0, y - 115, 0, y + 115);
        g.addColorStop(0, "#c95c7c"); g.addColorStop(0.5, "#e58fa6"); g.addColorStop(1, "#c4567a");
        c.fillStyle = g; c.beginPath(); c.roundRect(-20, y - 112, 2040, 224, 40); c.fill();
        for (let x = 0; x < 2000; x += 34) { c.fillStyle = "#8e2f5866"; c.fillRect(x + Math.sin(y + x / 300) * 8, y - 110, 15, 220); }
        for (let x = r(300); x < 2000; x += r(520, 300)) { cekirdek(x, y - 92, 58, 18, "#6a3f8f", "#3b1c60"); cekirdek(x + 200, y + 92, 54, 17, "#6a3f8f", "#3b1c60"); }
      }
      return [n("Kas lifi", 1000, 1090, "Uzun, çok çekirdekli hücre."), n("Bantlaşma", 1000, 840, "Aktin ve miyozinin düzeni çizgili görünüm verir."), n("Çevresel çekirdek", 700, 998, "İskelet kasında çekirdekler kenardadır.")];
    } },
    { ad: "Sıkı kemik", boya: "zımparalanmış kesit", um: 900, ciz: () => {
      zemin("#d9c7a2");
      const osteon = (x: number, y: number, R: number) => {
        leke(x, y, R, R, "#e4d3ae", "#8d7446", 9, 0.04);
        for (let u = R - 55; u > 60; u -= 62) {
          c.strokeStyle = "#a48b5a88"; c.lineWidth = 5; c.beginPath(); c.arc(x, y, u, 0, 7); c.stroke();
          for (let a = r(1); a < 6.28; a += 130 / u) { const px = x + Math.cos(a) * u, py = y + Math.sin(a) * u; c.strokeStyle = "#5a441f77"; c.lineWidth = 1.5; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a + k * 0.5) * (k % 2 ? 34 : -34), py + Math.sin(a + k * 0.5) * (k % 2 ? 34 : -34)); c.stroke(); } leke(px, py, 19, 7, "#43301a", "", 0, 0.2, a + 1.571); }
        }
        leke(x, y, 52, 50, "#3a2a18", "#7a6038", 9, 0.1);
      };
      [[1000, 1000, 430], [330, 520, 370], [1650, 440, 380], [420, 1600, 390], [1570, 1590, 400], [1000, 230, 250], [1010, 1800, 260]].forEach(([x, y, R]) => osteon(x, y, R));
      return [n("Havers kanalı", 1000, 1000, "Damar ve sinir geçer."), n("Lakün", 1375, 1000, "Kemik hücresinin (osteosit) boşluğu."), n("Lamel", 1150, 1150, "Kanal çevresindeki halka katmanlar.")];
    } },
    { ad: "Hyalin kıkırdak", boya: "hematoksilen – eozin", um: 500, ciz: () => {
      zemin("#c9b4d8");
      tanecik(1000, 1000, 1400, 1400, 5000, "#b497cc44", 16);
      const lakun = (x: number, y: number, aci: number) => { leke(x, y, 74, 52, "#9d7fbe", "", 0, 0.08, aci); leke(x, y, 60, 40, "#eee3ee", "", 0, 0.08, aci); leke(x, y, 40, 29, "#c97fae", "#8e4f86", 3, 0.12, aci); cekirdek(x + r(12, -12), y, 18, 15, "#5a3590", "#2f1558"); };
      for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const x = i * 360 + r(100, -100) + 60, y = j * 360 + r(100, -100) + 60, a = r(3); lakun(x, y, a); if (r() > 0.45) lakun(x + Math.sin(a) * 105, y - Math.cos(a) * 105, a); }
      lakun(1000, 1000, 0);
      return [n("Kondrosit", 1000, 1000, "Lakün içindeki kıkırdak hücresi."), n("Matriks", 1180, 1180, "Homojen görünen ara madde.")];
    } },
    { ad: "Soğan kök ucu (mitoz)", boya: "asetokarmin", um: 250, ciz: () => {
      zemin("#efd9dc");
      const evre: Nokta[] = [];
      let i = 0;
      const kol = (x: number, y: number, a: number, u: number) => { c.strokeStyle = "#7d0f3c"; c.lineWidth = 15; c.lineCap = "round"; c.beginPath(); c.moveTo(x - Math.cos(a) * u, y - Math.sin(a) * u); c.quadraticCurveTo(x + r(20, -20), y + r(20, -20), x + Math.cos(a) * u, y + Math.sin(a) * u); c.stroke(); };
      doku(-80, -60, 2080, 2060, 330, 280, ton(340, 45, 83), "#9a4b68", 7, (x, y) => {
        tanecik(x, y, 120, 100, 90, "#b4546e33", 5);
        const t = Math.hypot(x - 1000, y - 1000) < 450 ? i++ % 5 : 0;
        if (t === 0) cekirdek(x, y, 72, 66, "#b23a66", "#6e0d35");
        if (t === 1) for (let k = 0; k < 18; k++) kol(x + r(48, -48), y + r(48, -48), r(3), 26);
        if (t === 2) for (let k = -4; k <= 4; k++) kol(x, y + k * 16, r(0.3, -0.3), 30);
        if (t === 3) for (let k = -3; k <= 3; k++) { kol(x - 75, y + k * 20, r(0.4, -0.4), 32); kol(x + 75, y + k * 20, r(0.4, -0.4), 32); }
        if (t === 4) { cekirdek(x - 70, y, 42, 56, "#a02c5a", "#6e0d35"); cekirdek(x + 70, y, 42, 56, "#a02c5a", "#6e0d35"); c.fillStyle = "#9a4b68"; c.fillRect(x - 4, y - 110, 8, 220); }
        const adlar = ["İnterfaz", "Profaz", "Metafaz", "Anafaz", "Telofaz"];
        if (Math.hypot(x - 1000, y - 1000) < 450 && !evre.some((e) => e.ad === adlar[t])) evre.push(n(adlar[t], x, y, "Kök ucunda bölünen hücrelerde görülen evre."));
      });
      return evre;
    } },
  ];
  // Kamera dokusu: tane ve eşit olmayan aydınlatma
  function uret(i: number) {
    tohum = 97 + i * 13;
    const noktalar = prepler[i].ciz();
    const piksel = c.getImageData(0, 0, B, B), d = piksel.data;
    for (let k = 0; k < d.length; k += 4) { const g = r(14, -14); d[k] += g; d[k + 1] += g; d[k + 2] += g; }
    c.putImageData(piksel, 0, 0);
    const isik = c.createRadialGradient(900, 850, 200, 1000, 1000, 1500);
    isik.addColorStop(0, "#fff0"); isik.addColorStop(1, "#2a1a3055");
    c.fillStyle = isik; c.fillRect(0, 0, B, B);
    return { url: tuval.toDataURL("image/jpeg", 0.9), noktalar };
  }

  const sozluk: Record<string, string> = { "soğan": "onion epidermis", "yaprak": "leaf cross section", "kök": "root cross section", "gövde": "stem cross section", "stoma": "stomata", "kan": "blood smear", "kas": "muscle tissue histology", "kemik": "bone tissue histology", "sinir": "neuron histology", "karaciğer": "liver histology", "deri": "skin histology", "akciğer": "lung histology", "böbrek": "kidney histology", "mitoz": "onion root tip mitosis", "bakteri": "bacteria gram stain", "mantar": "fungi hyphae", "alg": "algae", "epitel": "epithelium histology", "kıkırdak": "cartilage histology" };

  type Resim = { url: string; kucuk: string; sayfa: string; ad: string; kaynak: string };
  const img = el<HTMLImageElement>("kesit"), sahne = el<HTMLElement>("sahne"), goz = el<HTMLElement>("goz");
  let taban = 100, hedefOdak = 62, x = 0, y = 0, gosterilen = "";
  const isaretler: Record<string, { px: number; py: number; ad: string }[]> = {};
  const durum = (m: string) => (el<HTMLElement>("durum-yazi").textContent = m);
  const duz = (h = "") => new DOMParser().parseFromString(h, "text/html").body.textContent?.trim() ?? "";

  async function commons(ek: Record<string, string>): Promise<Resim[]> {
    const p = new URLSearchParams({ action: "query", format: "json", formatversion: "2", origin: "*", prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: "1920", ...ek });
    const yanit = await fetch(`https://commons.wikimedia.org/w/api.php?${p}`);
    if (!yanit.ok) throw new Error(`Wikimedia yanıtı: ${yanit.status}`);
    const veri = await yanit.json();
    return (veri.query?.pages ?? [])
      .filter((s: any) => s.imageinfo)
      .sort((a: any, b: any) => (a.index ?? 0) - (b.index ?? 0))
      .map((s: any) => {
        const i = s.imageinfo[0], m = i.extmetadata ?? {};
        return { url: i.thumburl ?? i.url, kucuk: i.thumburl ?? i.url, sayfa: i.descriptionurl, ad: s.title.replace("File:", ""), kaynak: `${duz(m.Artist?.value) || "Yazar belirtilmemiş"}, ${m.LicenseShortName?.value ?? "lisans için sayfaya bak"}` };
      });
  }

  function uygula() {
    const bx = Number(el("xayar").value), z = bx / taban;
    sahne.style.transform = `translate(${x}px, ${y}px) scale(${z})`;
    const uzak = Math.abs(Number(el("kaba").value) + Number(el("ince").value) - hedefOdak);
    // yüksek büyütmede netlik daha hassastır
    img.style.filter = `blur(${Math.min(12, (uzak * (0.5 + bx / 800)) / 4 / z)}px) brightness(${el("lamba").value}%)`;
    el<HTMLElement>("buyutme").textContent = `${bx}x · objektif ${bx / 10}x ${uzak < 1.5 ? "· ✓ net" : "· odakla"}`;
    const olcek = el<HTMLElement>("olcek");
    olcek.hidden = !genislik;
    if (genislik) {
      const pxUm = (img.offsetWidth * z) / genislik;
      const um = [500, 200, 100, 50, 20, 10, 5].find((u) => u * pxUm < goz.clientWidth * 0.3) ?? 5;
      olcek.querySelector("i")!.style.width = `${um * pxUm}px`;
      olcek.querySelector("b")!.textContent = `≈ ${um} µm`;
    }
    sahne.style.setProperty("--ters", String(1 / z));
    document.querySelectorAll<HTMLButtonElement>("#objektif button").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.x) === bx)));
  }
  function igneler() {
    sahne.querySelectorAll(".igne").forEach((n) => n.remove());
    if (!img.naturalWidth) return;
    // işaretler fotoğrafın üzerindeki yüzde konumla saklanır
    (isaretler[gosterilen] ?? []).forEach(({ px, py, ad }) => {
      const n = document.createElement("span");
      n.className = "igne";
      n.textContent = ad;
      n.style.left = `${img.offsetLeft + (img.offsetWidth * px) / 100}px`;
      n.style.top = `${img.offsetTop + (img.offsetHeight * py) / 100}px`;
      sahne.appendChild(n);
    });
  }
  function ac(r: Resim) {
    gosterilen = r.url;
    x = y = 0;
    hedefOdak = 45 + Math.random() * 35;
    el("kaba").value = "30";
    el("ince").value = "0";
    el("xayar").value = String(taban);
    durum("Preparat yükleniyor…");
    img.onload = () => { durum(""); igneler(); uygula(); };
    img.onerror = () => durum("Görüntü yüklenemedi. İnternet bağlantını kontrol et ya da başka bir kesit seç.");
    img.alt = r.ad;
    img.src = r.url;
    const karsi = el<HTMLElement>("karsi");
    karsi.replaceChildren();
    const resim = document.createElement("img"), yazi = document.createElement("figcaption"), bag = document.createElement("a");
    resim.src = r.kucuk;
    resim.alt = r.ad;
    bag.href = r.sayfa || "#";
    bag.target = "_blank";
    bag.rel = "noopener";
    bag.textContent = r.ad;
    yazi.append("Görüntünün tamamı: ", r.sayfa ? bag : r.ad, ` · ${r.kaynak}`);
    karsi.append(resim, yazi);
    uygula();
  }
  function disari(r: Resim) {
    taban = 100;
    genislik = 0;
    noktalar = [];
    yapiCiz();
    el<HTMLElement>("kunye").textContent = r.ad;
    ac(r);
  }
  function kucukler(liste: Resim[]) {
    el<HTMLElement>("sonuclar").replaceChildren(...liste.map((r) => {
      const b = document.createElement("button"), i = document.createElement("img");
      i.src = r.kucuk;
      i.alt = r.ad;
      i.loading = "lazy";
      b.title = r.ad;
      b.appendChild(i);
      b.onclick = () => disari(r);
      return b;
    }));
  }
  async function ara(sorgu: string) {
    const q = sozluk[sorgu.trim().toLocaleLowerCase("tr")] ?? sorgu.trim();
    if (!q) return;
    durum("Kesitler aranıyor…");
    try {
      const liste = await commons({ generator: "search", gsrsearch: `${q} micrograph filetype:bitmap`, gsrnamespace: "6", gsrlimit: "12" });
      if (!liste.length) return void durum("Sonuç yok. İngilizce bir terim dene.");
      kucukler(liste);
      disari(liste[0]);
    } catch (hata) {
      durum(`Arama yapılamadı (${(hata as Error).message}). Bu özellik internet ister.`);
    }
  }
  const bccd = (no: string) => `https://raw.githubusercontent.com/Shenggan/BCCD_Dataset/master/BCCD/JPEGImages/BloodImage_${no}.jpg`;
  const gercekler = [
    { ad: "Gerçek kan yayması 1", url: bccd("00000"), x: 0.58, y: 0.56 },
    { ad: "Gerçek kan yayması 2", url: bccd("00007"), x: 0.5, y: 0.38 },
  ];
  let noktalar: Nokta[] = [], genislik = 0;
  function yapiCiz() {
    el<HTMLElement>("yapilar").replaceChildren(...noktalar.map((p) => {
      const b = document.createElement("button");
      b.textContent = "🎯 " + p.ad;
      b.onclick = () => bul(p);
      return b;
    }));
    el<HTMLElement>("yapi-bilgi").textContent = "";
  }
  // Seçilen yapıyı görüş alanının ortasına getirir ve işaretler
  function bul(p: Nokta) {
    const bx = Math.max(Number(el("xayar").value), taban * 3);
    el("xayar").value = String(Math.min(1000, bx));
    const z = Number(el("xayar").value) / taban;
    x = -(p.x - 0.5) * img.offsetWidth * z;
    y = -(p.y - 0.5) * img.offsetHeight * z;
    isaretler[gosterilen] = [...(isaretler[gosterilen] ?? []).filter((i) => i.ad !== p.ad), { px: p.x * 100, py: p.y * 100, ad: p.ad }];
    el<HTMLElement>("yapi-bilgi").textContent = `${p.ad}: ${p.bilgi}`;
    igneler();
    uygula();
  }
  function lamSec(i: number) {
    document.querySelectorAll("#preparatlar button").forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    durum("Lam hazırlanıyor…");
    setTimeout(() => {
      if (i < prepler.length) {
        const p = prepler[i], sonuc = uret(i);
        taban = 100;
        genislik = p.um;
        noktalar = sonuc.noktalar.map((q) => ({ ...q, x: q.x / B, y: q.y / B }));
        ac({ url: sonuc.url, kucuk: sonuc.url, sayfa: "", ad: p.ad, kaynak: "YAPAY preparat: bilgisayarla üretilmiş temsili görüntü, gerçek fotoğraf değil" });
        el<HTMLElement>("kunye").textContent = `${p.ad} · ${p.boya} · yapay (temsili) preparat`;
      } else {
        const g = gercekler[i - prepler.length];
        taban = 1000;
        genislik = 0;
        noktalar = [{ ad: "Lökosit", x: g.x, y: g.y, bilgi: "Mor boyanan parçalı çekirdeğe bak." }];
        ac({ url: g.url, kucuk: g.url, sayfa: "https://github.com/Shenggan/BCCD_Dataset", ad: g.ad, kaynak: "BCCD veri seti, MIT lisansı" });
        el<HTMLElement>("kunye").textContent = `${g.ad} · gerçek mikroskop fotoğrafı`;
      }
      yapiCiz();
    }, 30);
  }
  el<HTMLElement>("preparatlar").replaceChildren(...[...prepler.map((p) => p.ad), ...gercekler.map((g) => g.ad)].map((ad, i) => {
    const b = document.createElement("button");
    b.innerHTML = `<i class="lam l${i}"></i><span>${ad}</span>`;
    b.onclick = () => lamSec(i);
    return b;
  }));
  el<HTMLElement>("objektif").replaceChildren(...[40, 100, 400, 1000].map((bx) => {
    const b = document.createElement("button");
    b.innerHTML = `<b>${bx / 10}x</b><small>toplam ${bx}x</small>`;
    b.className = `o${bx / 10}`;
    b.dataset.x = String(bx);
    b.onclick = () => { el("xayar").value = String(bx); x = y = 0; uygula(); };
    return b;
  }));
  ["xayar", "kaba", "ince", "lamba"].forEach((id) => (el(id).oninput = uygula));
  el("oto").onclick = () => { el("kaba").value = String(Math.round(hedefOdak)); el("ince").value = String(Math.round((hedefOdak - Math.round(hedefOdak)) * 2) / 2); uygula(); };
  el("arti").onclick = () => el<HTMLElement>("artilar").classList.toggle("acik");
  el("ara-dugme").onclick = () => ara(el("ara").value);
  el("ara").onkeydown = (e) => { if (e.key === "Enter") ara(el("ara").value); };
  el("dosya").onchange = () => {
    const f = el("dosya").files?.[0];
    if (!f) return;
    const okuyucu = new FileReader();
    okuyucu.onload = () => {
      taban = 100;
      const url = String(okuyucu.result);
      disari({ url, kucuk: url, sayfa: "", ad: f.name, kaynak: "senin dosyan" });
    };
    okuyucu.readAsDataURL(f);
  };

  let bas = { x: 0, y: 0, ox: 0, oy: 0 };
  goz.onpointerdown = (e) => { goz.setPointerCapture(e.pointerId); bas = { x: e.clientX, y: e.clientY, ox: x, oy: y }; };
  goz.onpointermove = (e) => {
    if (!e.buttons) return;
    const z = Number(el("xayar").value) / taban, sinir = (goz.clientWidth * Math.max(1, z));
    x = Math.max(-sinir, Math.min(sinir, bas.ox + e.clientX - bas.x));
    y = Math.max(-sinir, Math.min(sinir, bas.oy + e.clientY - bas.y));
    uygula();
  };
  goz.onpointerup = (e) => {
    const ad = el("etiket").value.trim();
    if (!ad || Math.hypot(e.clientX - bas.x, e.clientY - bas.y) > 6) return;
    const r = img.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * 100, py = ((e.clientY - r.top) / r.height) * 100;
    if (!(px >= 0 && px <= 100 && py >= 0 && py <= 100)) return;
    (isaretler[gosterilen] ??= []).push({ px, py, ad });
    igneler();
  };
  goz.addEventListener("wheel", (e) => {
    e.preventDefault();
    el("xayar").value = String(Number(el("xayar").value) - Math.sign(e.deltaY) * 20);
    uygula();
  }, { passive: false });
  el("geri-al").onclick = () => { isaretler[gosterilen]?.pop(); igneler(); };
  el("lab-tam").onclick = () => (document.fullscreenElement ? document.exitFullscreen() : el<HTMLElement>("lab").requestFullscreen?.());
  new ResizeObserver(igneler).observe(goz);

  // İlk preparat, mikroskop sayfası açılınca yüklenir
  let basladi = false;
  const baslat = () => { if (!basladi && location.hash === "#mikroskop") { basladi = true; lamSec(0); } };
  addEventListener("hashchange", baslat);
  baslat();

export {};
