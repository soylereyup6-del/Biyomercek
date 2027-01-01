  // Menü: yalnızca seçilen sayfayı göster
  const bolumler = [...document.querySelectorAll<HTMLElement>("header, section")];
  const hucreSayfalari = ["hucre", "hayvan", "bakteri", "uc", "fark"];
  function sayfa() {
    let ad = location.hash.slice(1) || "ana";
    if (!bolumler.some((b) => b.id === ad)) ad = "ana";
    bolumler.forEach((b) => (b.hidden = !(b.id === ad || (ad === "ana" && b.classList.contains("ev")))));
    document.getElementById("alt-menu")!.hidden = !hucreSayfalari.includes(ad);
    const lablar = ["mikroskop", "hucre", "hayvan", "bakteri", "uc", "fark", "dna", "bolunme", "anatomi"];
    document.getElementById("lab-menu")!.hidden = !(ad === "lablar" || lablar.includes(ad));
    document.querySelectorAll<HTMLAnchorElement>("nav a, #lab-menu a, #alt-menu a").forEach((a) => {
      const h = a.hash.slice(1);
      const secili = h === ad || (h === "lablar" && lablar.includes(ad)) || (h === "hucre" && a.closest("#lab-menu") !== null && hucreSayfalari.includes(ad));
      a.classList.toggle("secili", secili);
    });
    scrollTo({ top: 0, behavior: "instant" });
  }
  addEventListener("hashchange", sayfa);
  sayfa();

  // Santral dogma oynatıcısı
  const kalip = "TACGGATTCAAGACT", kodlayan = "ATGCCTAAGTTCTGA", mrna = "AUGCCUAAGUUCUGA";
  const surecler: Record<string, { adim: [string, string][] }> = {
    replikasyon: { adim: [
      ["Çift sarmal (düz gösterim)", "A, T ile; G, C ile eşleşir. İki zincir birbirine ters yönde uzanır."],
      ["Zincirler açılır", "Helikaz hidrojen bağlarını açar. Topoizomeraz oluşan gerilimi giderir."],
      ["Primerler eklenir", "Primaz kısa RNA primerleri (turuncu) yapar; DNA polimeraz buradan başlar."],
      ["DNA polimeraz sentezler", "Yeni zincir yalnızca 5’→3’ yönünde uzar. Alttaki öncü zincir çatala doğru, üstteki ise ters yönde yapılır."],
      ["Okazaki parçaları", "Çatal ilerledikçe öncü zincir kesintisiz uzar; geri zincirde yeni parça başlar."],
      ["Primerler değişir, ligaz birleştirir", "RNA primerleri DNA ile değiştirilir, DNA ligaz boşlukları kapatır. Replikasyon yarı korunumludur."],
    ] },
    transkripsiyon: { adim: [
      ["Gen", "Kalıp zincir (altta) RNA’ya okunacaktır."],
      ["Başlama", "RNA polimeraz, transkripsiyon faktörleriyle promotöre bağlanır ve DNA’yı açar."],
      ["Uzama", "mRNA 5’→3’ yönünde yapılır. DNA’daki A’nın karşısına T yerine U gelir."],
      ["Uzama sürer", "RNA polimeraz kalıp zincir boyunca ilerler."],
      ["Sonlanma", "mRNA ayrılır, DNA yeniden kapanır."],
      ["mRNA işlenmesi", "Ökaryotlarda 5’ başlık ve poli-A kuyruğu eklenir, intronlar çıkarılır."],
    ] },
    translasyon: { adim: [
      ["Ribozom bağlanır", "Küçük alt birim mRNA’ya bağlanır ve AUG başlama kodonunu bulur."],
      ["Başlama: AUG", "Metiyonin taşıyan tRNA gelir, büyük alt birim eklenir."],
      ["Uzama: CCU", "Prolin eklenir ve peptit bağı kurulur."],
      ["Uzama: AAG", "Lizin eklenir; ribozom bir kodon ilerler."],
      ["Uzama: UUC", "Fenilalanin eklenir."],
      ["Sonlanma: UGA", "Dur kodonuna amino asit karşılık gelmez. Zincir serbest kalır ve katlanır."],
    ] },
  };

  // Sinematik replikasyon sahnesi
  const helis = document.getElementById("helis") as HTMLCanvasElement;
  const g = helis.getContext("2d")!;
  const sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // F: çatal, le: öncü zincirin ucu, p0-p2: primerler, a1-a2: Okazaki uçları, d: onarım
  const kareler = [
    { F: 0, le: 60, p0: 0, p1: 0, p2: 0, a1: 230, a2: 470, d: 0 },
    { F: 310, le: 60, p0: 0, p1: 0, p2: 0, a1: 230, a2: 470, d: 0 },
    { F: 310, le: 60, p0: 1, p1: 1, p2: 0, a1: 230, a2: 470, d: 0 },
    { F: 340, le: 300, p0: 1, p1: 1, p2: 0, a1: 20, a2: 470, d: 0 },
    { F: 590, le: 560, p0: 1, p1: 1, p2: 1, a1: 20, a2: 270, d: 0 },
    { F: 680, le: 580, p0: 1, p1: 1, p2: 1, a1: 20, a2: 270, d: 1 },
  ];
  const su = { ...kareler[0] };
  let hedef = 0, z = 0, sonHedef = 0, t0 = 0, bas = { ...su }, P = 0, pBas = 0, surec = "replikasyon";
  const bazRenk = ["#5ee07a", "#ff9d4d", "#b18cff", "#4fd0ff"];
  const es = [1, 0, 3, 2];
  const sira = (i: number) => [0, 1, 3, 2, 2, 0, 1, 3][(i * 5) % 8];
  const yumusak = (v: number) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };

  // Bir noktadaki kalıp ve yeni zincirlerin konumu (ust: geri zincir tarafı)
  function nokta(x: number, ust: boolean) {
    const a = yumusak((su.F - x) / 90), faz = x * 0.042 - z;
    const kapali = 170 + (ust ? -1 : 1) * 34 * Math.sin(faz);
    const merkez = ust ? 95 : 245;
    const kalipY = merkez + (ust ? -1 : 1) * 17 * Math.sin(faz);
    const yeniY = merkez - (ust ? -1 : 1) * 17 * Math.sin(faz);
    return { a, y: kapali + (kalipY - kapali) * a, yeni: yeniY, derin: Math.cos(faz) };
  }
  function cizgi(x1: number, y1: number, x2: number, y2: number, renk: string, kalin: number) {
    g.strokeStyle = renk; g.lineWidth = kalin; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  }
  function iplik(bas: number, son: number, y: (x: number) => number, renk: string, alfa = 1) {
    if (son - bas < 2 || alfa < 0.02) return;
    g.globalAlpha = alfa; g.shadowColor = renk; g.shadowBlur = 12; g.strokeStyle = renk; g.lineWidth = 7;
    g.beginPath();
    for (let x = bas; x <= son; x += 4) g.lineTo(x, y(x));
    g.stroke(); g.shadowBlur = 0; g.globalAlpha = 1;
  }
  function etiket(x: number, y: number, m: string) {
    g.font = "600 13px system-ui"; g.textAlign = "center";
    const w = g.measureText(m).width + 14;
    x = Math.max(w / 2 + 4, Math.min(596 - w / 2, x));
    g.fillStyle = "#ffffffe6"; g.beginPath(); g.roundRect(x - w / 2, y - 12, w, 20, 10); g.fill();
    g.fillStyle = "#101728"; g.fillText(m, x, y + 2);
  }
  function kure(x: number, y: number, r: number, renk: string, ad: string, ustte = true) {
    const p = r + Math.sin(z * 6) * 1.5;
    const d = g.createRadialGradient(x - p / 3, y - p / 3, 2, x, y, p);
    d.addColorStop(0, "#fff"); d.addColorStop(0.35, renk); d.addColorStop(1, renk + "55");
    g.fillStyle = d; g.shadowColor = renk; g.shadowBlur = 22; g.beginPath(); g.arc(x, y, p, 0, 7); g.fill(); g.shadowBlur = 0;
    etiket(x, ustte ? y - r - 14 : y + r + 16, ad);
  }
  // Serbest nükleotitler polimerazın ucuna uçar
  function akin(x: number, y: number) {
    for (let i = 0; i < 6; i++) {
      const t = (z * 0.9 + i / 6) % 1;
      const bx = x + Math.cos(i * 2.1) * 90 * (1 - t), by = y + Math.sin(i * 2.7) * 80 * (1 - t);
      g.fillStyle = bazRenk[i % 4]; g.globalAlpha = t; g.beginPath(); g.arc(bx, by, 4.5, 0, 7); g.fill(); g.globalAlpha = 1;
    }
  }

  function kare() {
    const simdi = performance.now();
    if (hedef !== sonHedef) {
      sonHedef = hedef; t0 = simdi; bas = { ...su }; pBas = P;
    }
    const e = sakin ? 1 : yumusak((simdi - t0) / 2400);
    const h = kareler[hedef];
    (Object.keys(su) as (keyof typeof su)[]).forEach((n) => (su[n] = bas[n] + (h[n] - bas[n]) * e));
    P = pBas + (hedef - pBas) * e;
    if (!sakin) z += 0.016;
    const olcek = helis.clientWidth / 600, dpr = Math.min(devicePixelRatio, 2);
    if (!olcek) return;
    if (helis.width !== Math.round(helis.clientWidth * dpr)) {
      helis.width = Math.round(helis.clientWidth * dpr);
      helis.height = Math.round(helis.clientWidth * dpr * 340 / 600);
    }
    g.setTransform(olcek * dpr, 0, 0, olcek * dpr, 0, 0);
    const zemin = g.createRadialGradient(300, 170, 20, 300, 170, 400);
    zemin.addColorStop(0, "#1c2a4a"); zemin.addColorStop(1, "#0a0f1c");
    g.fillStyle = zemin; g.fillRect(0, 0, 600, 340);
    for (let i = 0; i < 36; i++) {
      g.fillStyle = bazRenk[i % 4] + "44"; g.beginPath();
      g.arc((i * 97 + z * (8 + (i % 5) * 4)) % 600, (i * 53) % 340 + Math.sin(z + i) * 10, 2 + (i % 3), 0, 7); g.fill();
    }
    g.lineCap = "round"; g.lineJoin = "round";
    if (surec === "transkripsiyon") return yazim(P);
    if (surec === "translasyon") return ceviri(P);
    const yeniVar = (x: number, ust: boolean) => ust
      ? (x >= su.a1 && x <= 230 + 40 * su.d) || (x >= su.a2 && x <= 470 + 110 * su.d) || (su.p1 > 0.5 && x > 230 && x < 260) || (su.p2 > 0.5 && x > 470 && x < 500)
      : x <= su.le && su.p0 > 0.5;

    // Baz çiftleri
    for (let i = 0; i < 29; i++) {
      const x = 22 + i * 20, u = nokta(x, true), al = nokta(x, false), b = sira(i);
      if (u.a < 0.15) {
        const orta = (u.y + al.y) / 2;
        cizgi(x, u.y, x, orta, bazRenk[b], 5);
        cizgi(x, orta, x, al.y, bazRenk[es[b]], 5);
        continue;
      }
      [[u, true, b], [al, false, es[b]]].forEach(([p, ust, baz]) => {
        const n = p as ReturnType<typeof nokta>, t = baz as number;
        const tam = yeniVar(x, ust as boolean) && n.a > 0.6;
        const boy = tam ? (n.yeni - n.y) / 2 : (ust ? 13 : -13);
        cizgi(x, n.y, x, n.y + boy, bazRenk[t], 5);
        if (tam) cizgi(x, n.y + boy, x, n.yeni, bazRenk[es[t]], 5);
      });
    }

    iplik(20, 580, (x) => nokta(x, true).y, "#9fe8c8");
    iplik(20, 580, (x) => nokta(x, false).y, "#e8f6a0");
    const yu = (x: number) => nokta(x, true).yeni, ya = (x: number) => nokta(x, false).yeni;
    const mavi = "#3da5ff", turuncu = "#ff7a1a";
    const son = Math.min(su.F - 50, 580);
    iplik(20, Math.min(60, son), ya, turuncu, su.p0 * (1 - su.d));
    iplik(20, Math.min(60, son), ya, mavi, su.d);
    iplik(60, Math.min(su.le, son), ya, mavi);
    iplik(su.a1, 230, yu, mavi);
    iplik(230, 260, yu, turuncu, su.p1 * (1 - su.d));
    iplik(230, 260 + 10 * su.d, yu, mavi, su.d);
    iplik(su.a2, 470, yu, mavi);
    iplik(470, Math.min(500, son), yu, turuncu, su.p2 * (1 - su.d));
    iplik(470, 580, yu, mavi, su.d);

    // Enzimler
    if (hedef >= 1 && hedef <= 4 && su.F < 570) {
      kure(su.F - 20, 170, 24, "#ffd23f", "Helikaz", false);
      kure(Math.min(su.F + 75, 555), 170, 16, "#ff6fa8", "Topoizomeraz");
    }
    if (hedef >= 1 && hedef <= 3)
      for (let x = 80; x < su.a1 - 20; x += 45) { g.fillStyle = "#c9b8ffcc"; g.beginPath(); g.arc(x, nokta(x, true).y, 8, 0, 7); g.fill(); }
    if (hedef === 2) {
      kure(75, ya(60), 17, "#ff7a1a", "Primaz", false);
      kure(218, yu(230), 17, "#ff7a1a", "Primaz");
    }
    if (hedef === 3 || hedef === 4) {
      const ux = hedef === 3 ? su.a1 : su.a2;
      kure(su.le, ya(su.le), 20, "#3da5ff", "DNA polimeraz", false); akin(su.le, ya(su.le));
      kure(ux, yu(ux), 20, "#3da5ff", "DNA polimeraz"); akin(ux, yu(ux));
    }
    if (hedef === 5) {
      kure(265, yu(265), 15, "#5ee07a", "Ligaz");
      kure(500, yu(500), 15, "#5ee07a", "Ligaz");
    }
    const ucY = (x: number, ust: boolean) => (nokta(x, ust).a < 0.5 ? (ust ? 118 : 224) : nokta(x, ust).y + (ust ? -22 : 26));
    etiket(20, ucY(20, true), "5’"); etiket(580, ucY(580, true), "3’");
    etiket(20, ucY(20, false), "3’"); etiket(580, ucY(580, false), "5’");
    if (hedef >= 3) { etiket(150, 40, "Geri zincir"); etiket(150, 318, "Öncü zincir"); }
  }
  // p değerine (0-5) göre ara değer: sahneler kesintisiz akar
  const ara = (p: number, d: number[]) => {
    const i = Math.max(0, Math.min(4, Math.floor(p)));
    return d[i] + (d[i + 1] - d[i]) * (p - i);
  };
  const sinir = (v: number) => Math.max(0, Math.min(1, v));
  const harfRenk: Record<string, string> = { A: "#5ee07a", T: "#ff9d4d", U: "#ffd23f", G: "#b18cff", C: "#4fd0ff" };
  function taban(x: number, y: number, h: string, alfa = 1) {
    if (alfa < 0.02) return;
    g.globalAlpha = alfa; g.fillStyle = harfRenk[h]; g.shadowColor = harfRenk[h]; g.shadowBlur = 8;
    g.beginPath(); g.roundRect(x - 11, y - 11, 22, 22, 6); g.fill(); g.shadowBlur = 0;
    g.fillStyle = "#0a0f1c"; g.font = "700 14px system-ui"; g.textAlign = "center"; g.fillText(h, x, y + 5);
    g.globalAlpha = 1;
  }

  function yazim(p: number) {
    const X = ara(p, [-100, 70, 250, 540, 720, 720]);
    const n = ara(p, [0, 0, 6, 15, 15, 15]);
    const dna = 1 - sinir(p - 4);
    const acik = (x: number) => yumusak(1.4 - Math.abs(x - X) / 90);
    const dalga = (x: number) => 26 * Math.sin(x * 0.04 - z) * (1 - acik(x));
    const ust = (x: number) => 110 - dalga(x) - 55 * acik(x);
    const alt = (x: number) => 110 + dalga(x) + 55 * acik(x);
    const enzimX = Math.max(60, Math.min(540, X));
    if (p > 0.3 && p < 3.9) {
      g.fillStyle = "#5ee07a40"; g.shadowColor = "#5ee07a"; g.shadowBlur = 30;
      g.beginPath(); g.ellipse(enzimX, 110, 95, 76 + Math.sin(z * 5) * 3, 0, 0, 7); g.fill(); g.shadowBlur = 0;
      etiket(enzimX, 20, "RNA polimeraz");
    }
    g.globalAlpha = dna;
    for (let i = 0; i < 15; i++) {
      const x = 48 + i * 36, a = acik(x);
      g.globalAlpha = dna;
      if (a < 0.2) cizgi(x, ust(x), x, alt(x), "#ffffff44", 4);
      else { taban(x, ust(x) + 14, kodlayan[i], dna); taban(x, alt(x) - 14, kalip[i], dna); }
    }
    iplik(20, 580, ust, "#9fe8c8", dna);
    iplik(20, 580, alt, "#e8f6a0", dna);
    let onceki_: [number, number] | null = null;
    for (let i = 0; i < 15; i++) {
      const gel = sinir(n - i), x = 48 + i * 36;
      if (!gel) continue;
      const kopuk = Math.max(yumusak((X - x - 50) / 110), sinir(p - 3.4));
      const y = (alt(x) - 38) * (1 - kopuk) + (275 + Math.sin(x * 0.03 + z * 2) * 7) * kopuk;
      const islem = sinir(p - 4);
      const yy = y + (175 - y) * islem;
      if (onceki_) cizgi(onceki_[0], onceki_[1], x, yy, "#ff6fa8", 4);
      onceki_ = [x, yy];
      taban(x, yy - (1 - gel) * 40, mrna[i], gel);
    }
    const i5 = sinir(p - 4);
    if (i5 > 0) {
      g.globalAlpha = i5;
      kure(22, 175, 15, "#ffd23f", "5’ başlık");
      for (let j = 0; j < 4; j++) taban(588 - j * 4, 200 + j * 24, "A", i5);
      etiket(520, 300, "poli-A kuyruğu");
      etiket(300, 70, "İşlenen mRNA çekirdek porundan sitoplazmaya çıkar");
      g.globalAlpha = 1;
    } else if (n > 0) etiket(60, 315, "mRNA");
    if (dna > 0.5 && p < 1) etiket(300, 40, "Kalıp zincir altta okunur");
  }

  function ceviri(p: number) {
    const rx = ara(p, [84, 84, 192, 300, 408, 516]);
    const buyuk = sinir(p * 1.3) * (1 - sinir((p - 4.5) * 2));
    const disk = (x: number, y: number, a: number, b: number, renk: string, alfa: number) => {
      g.globalAlpha = alfa; g.fillStyle = renk; g.shadowColor = renk; g.shadowBlur = 18;
      g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); g.shadowBlur = 0; g.globalAlpha = 1;
    };
    disk(rx, 190 - (1 - buyuk) * 70, 105, 70, "#8d6fd6", buyuk * 0.5);
    disk(rx, 298 + (1 - sinir(p * 2 + 0.3)) * 40, 92, 24, "#6b4fc0", 0.95);
    cizgi(20, 262, 580, 262, "#ff6fa8", 5);
    for (let i = 0; i < 15; i++) taban(48 + i * 36, 262, mrna[i]);
    const aa = ["Met", "Pro", "Lys", "Phe"];
    const anti = ["UAC", "GGA", "UUC", "AAG"];
    for (let j = 0; j < 4; j++) {
      const gel = yumusak(p - j), git = yumusak((p - j - 1) * 1.6);
      if (!gel || git >= 1) continue;
      const hx = 84 + j * 108;
      const x = hx + (1 - gel) * (560 - hx) - git * 120;
      const y = 228 - (1 - gel) * 190 - git * 110;
      g.globalAlpha = 1 - git;
      cizgi(x, y - 6, x, y - 55, "#4fd0ff", 12);
      cizgi(x - 26, y - 35, x + 26, y - 35, "#4fd0ff", 10);
      [...anti[j]].forEach((h, m) => taban(x - 30 + m * 30, y, h, 1 - git));
      if (gel < 0.85) disk(x, y - 70, 17, 17, "#f0a35e", 1);
      g.globalAlpha = 1;
    }
    const sayi = Math.min(4, Math.floor(p + 0.15));
    const serbest = yumusak(p - 4.3);
    const yerler_ = Array.from({ length: sayi }, (_, i) => {
      const geri = sayi - 1 - i;
      const bx = rx - geri * 46, by = 150 - geri * 24;
      const kx = 240 + [0, 56, 104, 52][i], ky = 80 + [0, -28, 16, 52][i] + Math.sin(z * 2 + i) * 4;
      return [Math.max(24, bx + (kx - bx) * serbest), by + (ky - by) * serbest];
    });
    yerler_.forEach(([x, y], i) => { if (i) cizgi(yerler_[i - 1][0], yerler_[i - 1][1], x, y, "#f0a35e", 6); });
    yerler_.forEach(([x, y], i) => {
      disk(x, y, 20, 20, "#f0a35e", 1);
      g.fillStyle = "#0a0f1c"; g.font = "700 13px system-ui"; g.textAlign = "center"; g.fillText(aa[i], x, y + 4);
    });
    if (p > 0.6 && p < 4.5) etiket(rx + 130, 160, "Ribozom");
    if (p > 4.5) etiket(300, 25, "Protein zinciri serbest kalır ve katlanır");
    etiket(30, 232, "5’"); etiket(575, 232, "3’");
  }

  let gorunur = false;
  new IntersectionObserver(([e]) => (gorunur = e.isIntersecting)).observe(helis);
  (function dongu() {
    if (gorunur) kare();
    requestAnimationFrame(dongu);
  })();

  let k = 0, saat = 0, sesli = false, kalemAcik = false;
  const el = (id: string) => document.getElementById(id)!;
  const cubuk = document.querySelector<HTMLElement>("#cubuk span")!;
  function konus() {
    speechSynthesis?.cancel();
    if (!sesli) return;
    const [ad, bilgi] = surecler[surec].adim[k];
    const u = new SpeechSynthesisUtterance(`${ad}. ${bilgi.replaceAll("→", " den ")}`);
    u.lang = "tr-TR";
    u.rate = 0.95;
    speechSynthesis.speak(u);
  }
  function ciz() {
    const a = surecler[surec].adim[k];
    hedef = k;
    el("adim-ad").textContent = `${k + 1}/6 · ${a[0]}`;
    el("adim-bilgi").textContent = a[1];
    el("anlatim").animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], 600);
    cubuk.style.width = `${(k / 5) * 100}%`;
    document.querySelectorAll<HTMLButtonElement>("[data-adim]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.adim) === k)));
    document.querySelectorAll<HTMLButtonElement>("[data-surec]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.surec === surec)));
  }
  function dur() {
    clearInterval(saat);
    saat = 0;
    el("oynat").textContent = "▶ Oynat";
  }
  const git = (n: number) => { k = (n + 6) % 6; ciz(); temizle(); konus(); };
  el("helis").onclick = () => { dur(); git(k + 1); };
  el("geri").onclick = () => { dur(); git(k - 1); };
  el("ileri").onclick = () => { dur(); git(k + 1); };
  el("oynat").onclick = () => {
    if (saat) return dur();
    git(k === 5 ? 0 : k);
    el("oynat").textContent = "❚❚ Durdur";
    saat = window.setInterval(() => {
      if (sesli && speechSynthesis.speaking) return;
      k < 5 ? git(k + 1) : dur();
    }, 5000);
  };
  document.querySelectorAll<HTMLButtonElement>("[data-adim]").forEach((b) => (b.onclick = () => { dur(); git(Number(b.dataset.adim)); }));
  document.querySelectorAll<HTMLButtonElement>("[data-surec]").forEach((b) => (b.onclick = () => {
    dur(); surec = b.dataset.surec!; P = pBas = 0; sonHedef = -1; Object.assign(su, kareler[0]); git(0);
  }));
  el("ses").onclick = () => { sesli = !sesli; el("ses").setAttribute("aria-pressed", String(sesli)); konus(); };

  // Tahta kalemi
  const kalem = el("kalem") as HTMLCanvasElement;
  const kg = kalem.getContext("2d")!;
  const temizle = () => kg.clearRect(0, 0, kalem.width, kalem.height);
  const yer = (e: PointerEvent): [number, number] => {
    const r = kalem.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * kalem.width, ((e.clientY - r.top) / r.height) * kalem.height];
  };
  kalem.width = 1200;
  kalem.height = 680;
  kalem.onpointerdown = (e) => {
    kalem.setPointerCapture(e.pointerId);
    kg.strokeStyle = "#fff44f"; kg.lineWidth = 6; kg.lineCap = "round";
    kg.beginPath(); kg.moveTo(...yer(e));
  };
  kalem.onpointermove = (e) => { if (e.buttons) { kg.lineTo(...yer(e)); kg.stroke(); } };
  el("ciz").onclick = () => {
    kalemAcik = !kalemAcik;
    kalem.style.pointerEvents = kalemAcik ? "auto" : "none";
    el("ciz").setAttribute("aria-pressed", String(kalemAcik));
  };
  el("sil").onclick = temizle;
  el("tam").onclick = () => (document.fullscreenElement ? document.exitFullscreen() : el("ders").requestFullscreen?.());
  // Ok tuşları ve sunum kumandası (PageUp/PageDown)
  addEventListener("keydown", (e) => {
    if (el("dna").hidden || e.target instanceof HTMLInputElement) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); dur(); git(Math.min(5, k + 1)); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); dur(); git(Math.max(0, k - 1)); }
  });
  addEventListener("hashchange", () => { dur(); speechSynthesis?.cancel(); });
  ciz();

  // Gen atölyesi: standart genetik kod (U, C, A, G sırasıyla)
  const kod = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";
  const adlar: Record<string, string> = { F: "Phe", L: "Leu", S: "Ser", Y: "Tyr", C: "Cys", W: "Trp", P: "Pro", H: "His", Q: "Gln", R: "Arg", I: "Ile", M: "Met", T: "Thr", N: "Asn", K: "Lys", V: "Val", A: "Ala", D: "Asp", E: "Glu", G: "Gly" };
  const giris = document.getElementById("kalip") as HTMLInputElement;
  const ozgun = "TACGGATTCAAGACT";
  const oku = (dna: string) => {
    const m = [...dna].map((h) => ({ A: "U", T: "A", G: "C", C: "G" })[h as "A"]).join("");
    const bas = m.indexOf("AUG"), p: string[] = [];
    let durdu = false;
    for (let i = bas; bas >= 0 && i + 3 <= m.length; i += 3) {
      const [a, b, c] = [...m.slice(i, i + 3)].map((h) => "UCAG".indexOf(h));
      const h = kod[a * 16 + b * 4 + c];
      if (h === "*") { durdu = true; break; }
      p.push(adlar[h]);
    }
    return { m, bas, p, durdu };
  };
  function cevir() {
    const dna = (giris.value = giris.value.toUpperCase().replace(/[^ATGC]/g, ""));
    const { m, bas, p, durdu } = oku(dna), ilk = oku(ozgun);
    const karo = (h: string, i?: number) => `<${i === undefined ? "span" : `button data-i="${i}"`} class="baz b${h}">${h}</${i === undefined ? "span" : "button"}>`;
    let html = "";
    const ofset = Math.max(bas, 0) % 3;
    for (let i = ofset ? ofset - 3 : 0; i < dna.length; i += 3) {
      const a = Math.max(i, 0), sira = (i - bas) / 3;
      const okunur = bas >= 0 && i >= bas && sira <= p.length && i + 3 <= m.length;
      const aa = !okunur ? "–" : sira < p.length ? p[sira] : durdu ? "DUR" : "–";
      const degisti = m.slice(a, i + 3) !== ilk.m.slice(a, i + 3);
      html += `<div class="kodon${degisti ? " degisti" : ""}${okunur ? "" : " soluk"}"><div>${[...dna.slice(a, i + 3)].map((h, j) => karo(h, a + j)).join("")}</div><div>${[...m.slice(a, i + 3)].map((h) => karo(h)).join("")}</div><b>${aa}</b></div>`;
    }
    document.getElementById("kodonlar")!.innerHTML = html;
    document.getElementById("protein")!.textContent = bas < 0 ? "Başlama kodonu (AUG) yok." : p.join(" - ") + (durdu ? "" : " …");
    document.getElementById("sonuc")!.textContent =
      dna === ozgun ? "Özgün dizi." :
      p.join() === ilk.p.join() && durdu ? "Amino asit dizisi değişmedi (sessiz etki)." :
      (dna.length - ozgun.length) % 3 ? "Baz sayısı 3’ün katı olmayan bir değişim: okuma çerçevesi kayabilir." :
      "Protein özgün diziden farklı.";
  }
  giris.oninput = cevir;
  document.getElementById("kodonlar")!.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-i]");
    if (!b) return;
    const i = Number(b.dataset.i), d = [...giris.value];
    d[i] = "ATGC"[("ATGC".indexOf(d[i]) + 1) % 4];
    giris.value = d.join("");
    cevir();
  });
  document.querySelectorAll<HTMLButtonElement>("[data-ornek]").forEach((b) => (b.onclick = () => { giris.value = b.dataset.ornek!; cevir(); }));
  cevir();

export {};
