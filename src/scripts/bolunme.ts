  type Kare = [number[][], number[], number[][], number[][]]; // hücreler, ayarlar, kromatitler, kutuplar
  const el = (id: string) => document.getElementById(id)!;
  const tuval = el("bol") as HTMLCanvasElement, g = tuval.getContext("2d")!;
  const tek = () => Array.from({ length: 4 }, () => [300, 170, 155, 155]);
  const iki = (ara = 140, rx = 130) => [0, 1, 2, 3].map((q) => [q < 2 ? 300 - ara : 300 + ara, 170, rx, 140]);
  const dort = () => [[160, 88, 100, 80], [160, 252, 100, 80], [440, 88, 100, 80], [440, 252, 100, 80]];
  // Her kromatit: c = kromozom (0-3), s = kardeş (0-1)
  const krom = (f: (c: number, s: number) => number[]) => Array.from({ length: 8 }, (_, i) => f(i >> 1, i % 2));
  const bos = krom(() => [300, 170]);
  const dagin = [[265, 140, 0.7], [335, 150, -0.9], [280, 215, 2], [340, 205, 0.3]];
  const yuk = [85, 150, 215, 265];
  const ayir = (s: number) => (s ? 1.5 : -1.5);
  const ara = krom((c, s) => [dagin[c][0] + ayir(s), dagin[c][1], dagin[c][2]]);
  const sol = (c: number) => c === 0 || c === 3;
  const cx = (c: number) => (sol(c) ? 160 : 440);
  const yan = (c: number) => (c < 2 ? -34 : 34);

  // [çekirdek zarı, çekirdek yarıçapı, iğ iplikleri, yoğunlaşma, parça değişimi]
  const mitoz: Kare[] = [
    [tek(), [1, 90, 0, 0, 0], ara, bos],
    [tek(), [0.35, 110, 0.3, 1, 0], krom((c, s) => [[230, 390, 260, 350][c] + ayir(s), [110, 120, 240, 225][c], dagin[c][2] / 3]), krom((_, s) => [s ? 455 : 145, 170])],
    [tek(), [0, 110, 1, 1, 0], krom((c, s) => [300 + ayir(s), yuk[c], 0]), krom((_, s) => [s ? 455 : 145, 170])],
    [tek(), [0, 100, 1, 1, 0], krom((c, s) => [s ? 395 : 205, yuk[c], 0]), krom((_, s) => [s ? 455 : 145, 170])],
    [iki(75, 120), [0.8, 75, 0, 0.7, 0], krom((c, s) => [(s ? 415 : 185) + (c - 1.5) * 20, 170 + (c % 2 ? 16 : -16), 0]), bos],
    [iki(), [1, 75, 0, 0, 0], krom((c, s) => [(s ? 440 : 160) + (c - 1.5) * 24, 170 + (c % 2 ? 20 : -20), (c - 1.5) * 0.6]), bos],
  ];
  const bir = (x: (c: number) => number, y: (c: number) => number) => krom((c, s) => [x(c) + ayir(s), y(c), 0]);
  const mayoz: Kare[] = [
    mitoz[0],
    [tek(), [0.3, 110, 0.2, 1, 1], bir((c) => (c < 2 ? 260 : 340) + (c % 2 ? 12 : -12), (c) => (c < 2 ? 135 : 215)), krom((c) => [sol(c) ? 145 : 455, 170])],
    [tek(), [0, 110, 1, 1, 1], bir((c) => (sol(c) ? 278 : 322), (c) => (c < 2 ? 120 : 230)), krom((c) => [sol(c) ? 145 : 455, 170])],
    [tek(), [0, 110, 1, 1, 1], bir((c) => (sol(c) ? 205 : 395), (c) => (c < 2 ? 120 : 230)), krom((c) => [sol(c) ? 145 : 455, 170])],
    [iki(), [0.7, 80, 0, 0.8, 1], bir((c) => cx(c) + yan(c), () => 170), bos],
    [iki(), [0, 80, 1, 1, 1], krom((c, s) => [cx(c) + yan(c), 170 + ayir(s), Math.PI / 2]), krom((c, s) => [cx(c), s ? 290 : 50])],
    [iki(), [0, 80, 1, 1, 1], krom((c, s) => [cx(c) + yan(c), s ? 235 : 105, Math.PI / 2]), krom((c, s) => [cx(c), s ? 290 : 50])],
    [dort(), [1, 56, 0, 0.6, 1], krom((c, s) => [cx(c) + yan(c) * 0.7, s ? 252 : 88, (c - 1.5) * 0.5]), bos],
  ];

  const metin = {
    mitoz: [
      ["İnterfaz", "Bölünme öncesi DNA eşlenir. Her kromozom iki kardeş kromatitten oluşur."],
      ["Profaz", "Kromatin yoğunlaşır, iğ iplikleri oluşur, çekirdek zarı parçalanmaya başlar."],
      ["Metafaz", "Kromozomlar hücrenin ortasında tek sıra dizilir."],
      ["Anafaz", "Kardeş kromatitler ayrılır ve zıt kutuplara çekilir."],
      ["Telofaz", "Kutuplarda çekirdek zarları yeniden oluşur."],
      ["Sitokinez", "Sitoplazma bölünür: genetik olarak aynı iki 2n hücre oluşur."],
    ],
    mayoz: [
      ["İnterfaz", "DNA mayoz öncesinde bir kez eşlenir."],
      ["Profaz I", "Homolog kromozomlar eşleşir ve aralarında parça değişimi (krossing over) olur."],
      ["Metafaz I", "Homolog çiftler ortada karşılıklı dizilir. Dizilişleri birbirinden bağımsızdır."],
      ["Anafaz I", "Homolog kromozomlar ayrılır; kardeş kromatitler birlikte kalır."],
      ["Telofaz I ve sitokinez", "Kromozom sayısı yarıya inmiş iki hücre oluşur."],
      ["Metafaz II", "DNA yeniden eşlenmeden kromozomlar her hücrede ortaya dizilir."],
      ["Anafaz II", "Bu kez kardeş kromatitler ayrılır."],
      ["Telofaz II ve sitokinez", "Genetik olarak birbirinden farklı dört n hücre oluşur."],
    ],
  };
  const kareler = { mitoz, mayoz };

  const karistir = (a: any, b: any, e: number): any => (Array.isArray(a) ? a.map((v, i) => karistir(v, b[i], e)) : a + (b - a) * e);
  let tur: "mitoz" | "mayoz" = "mitoz", k = 0, saat = 0, t0 = 0;
  let su: Kare = mitoz[0], bas: Kare = mitoz[0];
  const renkler = ["#ff5fa2", "#4fb8ff", "#ff5fa2", "#4fb8ff"];

  function kol(x: number, y: number, aci: number, boy: number, kalin: number, renk: string, egim: number, uc?: string, ucAlfa = 0) {
    g.save(); g.translate(x, y); g.rotate(aci);
    g.lineCap = "round"; g.lineWidth = kalin; g.strokeStyle = renk; g.shadowColor = renk; g.shadowBlur = 12;
    g.beginPath(); g.moveTo(egim, -boy); g.quadraticCurveTo(-egim, 0, egim, boy); g.stroke();
    if (uc && ucAlfa > 0.02) {
      g.globalAlpha = ucAlfa; g.strokeStyle = uc; g.shadowColor = uc;
      g.beginPath(); g.moveTo(egim * 0.45, boy * 0.55); g.lineTo(egim, boy); g.stroke();
    }
    g.restore();
  }

  function kare(simdi: number) {
    const sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const u = sakin ? 1 : Math.min(1, (simdi - t0) / 2200);
    su = karistir(bas, kareler[tur][k], u * u * (3 - 2 * u));
    const en = tuval.clientWidth, dpr = Math.min(devicePixelRatio, 2);
    if (!en) return;
    if (tuval.width !== Math.round(en * dpr)) { tuval.width = Math.round(en * dpr); tuval.height = Math.round((en * dpr * 340) / 600); }
    g.setTransform((en * dpr) / 600, 0, 0, (en * dpr) / 600, 0, 0);
    const zemin = g.createRadialGradient(300, 170, 20, 300, 170, 380);
    zemin.addColorStop(0, "#1c2a4a"); zemin.addColorStop(1, "#0a0f1c");
    g.fillStyle = zemin; g.fillRect(0, 0, 600, 340);
    const [hucre, [zar, nr, ig, yogun, parca], kr, kutup] = su;
    const nefes = sakin ? 0 : Math.sin(simdi / 700) * 2;
    hucre.forEach(([x, y, rx, ry]) => {
      g.fillStyle = "#6fe0b014"; g.strokeStyle = "#9fe8c8"; g.lineWidth = 3;
      g.beginPath(); g.ellipse(x, y, rx + nefes, ry - nefes, 0, 0, 7); g.fill(); g.stroke();
      if (zar > 0.02) {
        g.globalAlpha = zar; g.strokeStyle = "#b18cff"; g.setLineDash([9, 5]);
        g.beginPath(); g.arc(x, y, nr, 0, 7); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
      }
    });
    if (ig > 0.02) kr.forEach(([x, y], i) => {
      const [px, py] = kutup[i];
      g.strokeStyle = "#ffe27a"; g.globalAlpha = ig * 0.7; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke();
      g.fillStyle = "#ffe27a"; g.globalAlpha = ig; g.beginPath(); g.arc(px, py, 7, 0, 7); g.fill(); g.globalAlpha = 1;
    });
    kr.forEach(([x, y, aci], i) => {
      const c = i >> 1, s = i % 2;
      const kiprti = sakin ? 0 : Math.sin(simdi / 500 + i) * (1 - yogun) * 4;
      const degisen = (c === 0 && s === 1) || (c === 1 && s === 0);
      const bagli = Math.max(0, Math.min(1, 1 - (Math.hypot(x - kr[i ^ 1][0], y - kr[i ^ 1][1]) - 12) / 20)) * yogun;
      kol(x + kiprti, y, aci + (s ? -1 : 1) * 0.4 * bagli, c < 2 ? 28 : 17, 3 + yogun * 7, renkler[c], (s ? -1 : 1) * (5 + kiprti) * (1 - bagli), degisen ? renkler[c ^ 1] : undefined, parca);
      if (yogun > 0.5) { g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    });
  }

  function yaz() {
    const [ad, bilgi] = metin[tur][k];
    el("bol-ad").textContent = `${k + 1}/${metin[tur].length} · ${ad}`;
    el("bol-bilgi").textContent = bilgi;
    document.querySelectorAll<HTMLButtonElement>("[data-bol]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.bol === tur)));
  }
  function git(n: number) {
    const son = kareler[tur].length;
    k = (n + son) % son;
    bas = su; t0 = performance.now(); yaz();
  }
  function dur() { clearInterval(saat); saat = 0; el("bol-oynat").textContent = "▶ Oynat"; }
  el("bol-geri").onclick = () => { dur(); git(k - 1); };
  el("bol-ileri").onclick = tuval.onclick = () => { dur(); git(k + 1); };
  el("bol-oynat").onclick = () => {
    if (saat) return dur();
    if (k === kareler[tur].length - 1) git(0);
    el("bol-oynat").textContent = "❚❚ Durdur";
    saat = window.setInterval(() => (k < kareler[tur].length - 1 ? git(k + 1) : dur()), 4000);
  };
  el("bol-tam").onclick = () => (document.fullscreenElement ? document.exitFullscreen() : el("bol-ders").requestFullscreen?.());
  document.querySelectorAll<HTMLButtonElement>("[data-bol]").forEach((b) => (b.onclick = () => {
    dur(); tur = b.dataset.bol as typeof tur; su = kareler[tur][0]; git(0);
  }));
  addEventListener("keydown", (e) => {
    if (el("bolunme").hidden) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); dur(); git(Math.min(kareler[tur].length - 1, k + 1)); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); dur(); git(Math.max(0, k - 1)); }
  });
  addEventListener("hashchange", dur);
  yaz();
  (function dongu(simdi: number) { kare(simdi); requestAnimationFrame(dongu); })(0);

export {};
