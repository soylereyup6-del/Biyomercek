  // Fotosentez: tilakoit zarı ve Calvin döngüsü
  const el = (id: string) => document.getElementById(id)!;
  const tuval = el("foto") as HTMLCanvasElement, g = tuval.getContext("2d")!;
  const adimlar = [
    ["Tilakoit zarı", "Işık tepkimeleri bu zardaki protein komplekslerinde gerçekleşir. Üstte stroma, altta tilakoit boşluğu (lümen) vardır."],
    ["1. Işık fotosistem II’ye ulaşır", "Anten pigmentleri fotonun enerjisini P680 tepkime merkezine aktarır. Uyarılan elektron yüksek enerji kazanır."],
    ["2. Suyun fotolizi", "Kaybedilen elektronlar sudan karşılanır: 2H₂O → O₂ + 4H⁺ + 4e⁻. Soluduğumuz oksijenin kaynağı budur."],
    ["3. Elektron taşıma ve proton pompalama", "Elektron plastokinon (PQ) ile sitokrom b₆f’ye, oradan plastosiyanine (PC) geçer. Bu sırada H⁺ lümene taşınır."],
    ["4. Fotosistem I", "İkinci bir foton P700’ü uyarır. Elektron yeniden enerji kazanır ve ferredoksine (Fd) aktarılır."],
    ["5. NADPH oluşumu", "FNR enzimi elektronları kullanır: NADP⁺ + 2e⁻ + H⁺ → NADPH."],
    ["6. ATP sentaz", "Lümende biriken H⁺ stromaya akarken ATP sentazı döndürür: ADP + Pᵢ → ATP."],
    ["7. Calvin: karbon tutma", "Stromada RuBisCO, 3 CO₂ molekülünü 3 RuBP’ye (5C) bağlar; 6 tane 3-fosfogliserat (3C) oluşur."],
    ["8. Calvin: indirgeme", "6 ATP ve 6 NADPH harcanarak 6 G3P (3C) üretilir."],
    ["9. Calvin: yenilenme ve ürün", "1 G3P döngüden çıkar; glikoz yapımında kullanılabilir. 5 G3P, 3 ATP ile yeniden 3 RuBP olur."],
  ];
  // Küre görünümlü atomlar bir kez çizilip tekrar kullanılır
  const kureler: Record<string, HTMLCanvasElement> = {};
  function atom(x: number, y: number, r: number, renk: string) {
    let k = kureler[renk];
    if (!k) {
      k = kureler[renk] = document.createElement("canvas");
      k.width = k.height = 64;
      const c = k.getContext("2d")!, d = c.createRadialGradient(22, 20, 3, 32, 32, 31);
      d.addColorStop(0, "#ffffff"); d.addColorStop(0.25, renk); d.addColorStop(1, "#0d1322");
      c.fillStyle = d; c.beginPath(); c.arc(32, 32, 31, 0, 7); c.fill();
    }
    g.drawImage(k, x - r, y - r, r * 2, r * 2);
  }
  // Protein yüzeyi: çok sayıda küreden oluşan kütle
  function protein(x: number, y: number, rx: number, ry: number, renk: string, parla: boolean, t: number) {
    if (parla) { g.shadowColor = renk; g.shadowBlur = 40; g.fillStyle = renk + "55"; g.beginPath(); g.ellipse(x, y, rx + 6, ry + 6, 0, 0, 7); g.fill(); g.shadowBlur = 0; }
    for (let i = 0; i < 90; i++) {
      const a = i * 2.39996, u = Math.sqrt((i + 0.5) / 90);
      atom(x + Math.cos(a) * u * rx + Math.sin(t * 2 + i) * 0.8, y + Math.sin(a) * u * ry, 8 + (i % 4), renk);
    }
  }
  function yazi(x: number, y: number, m: string) {
    g.font = "600 12px system-ui"; g.textAlign = "center";
    const w = g.measureText(m).width + 12;
    g.fillStyle = "#ffffffe8"; g.beginPath(); g.roundRect(x - w / 2, y - 12, w, 18, 9); g.fill();
    g.fillStyle = "#101728"; g.fillText(m, x, y + 1);
  }
  function yol(t: number, n: number, p: number[][], renk: string, ad: string, r = 6) {
    for (let i = 0; i < n; i++) {
      const u = ((t + i / n) % 1) * (p.length - 1), j = Math.floor(u), f = u - j;
      const x = p[j][0] + (p[j + 1][0] - p[j][0]) * f, y = p[j][1] + (p[j + 1][1] - p[j][1]) * f;
      g.shadowColor = renk; g.shadowBlur = 14; atom(x, y, r, renk); g.shadowBlur = 0;
      if (i === 0 && ad) yazi(x, y - r - 9, ad);
    }
  }
  function isik(x: number, t: number) {
    g.strokeStyle = "#ffe45c"; g.lineWidth = 3; g.shadowColor = "#ffe45c"; g.shadowBlur = 12;
    for (let i = 0; i < 3; i++) {
      const u = (t * 2 + i / 3) % 1;
      g.beginPath();
      for (let s = 0; s < 40; s++) g.lineTo(x - 60 + u * 55 + s * 0.7 + Math.sin(s * 0.8) * 5, u * 100 + s);
      g.stroke();
    }
    g.shadowBlur = 0; yazi(x - 55, 18, "foton");
  }
  function zar(t: number, k: number) {
    for (let i = 0; i < 50; i++) {
      const x = 6 + i * 12, d = Math.sin(t * 8 + i) * 1.5;
      g.strokeStyle = "#c9a95a"; g.lineWidth = 2;
      [[152, 1], [222, -1]].forEach(([y, yon]) => {
        g.beginPath(); g.moveTo(x - 2, y); g.quadraticCurveTo(x - 4 + d, y + yon * 18, x - 1, y + yon * 33);
        g.moveTo(x + 3, y); g.quadraticCurveTo(x + 5 + d, y + yon * 18, x + 2, y + yon * 33); g.stroke();
        atom(x, y + d, 6.5, "#d98a3d");
      });
    }
    protein(90, 188, 46, 52, "#3fae5a", k === 1 || k === 2, t);
    protein(235, 188, 33, 46, "#c78b2c", k === 3, t);
    protein(375, 188, 42, 52, "#2f9e8f", k === 4, t);
    protein(440, 130, 22, 18, "#6f7fe0", k === 5, t);
    protein(530, 190, 16, 46, "#8a5cc2", k === 6, t);
    const don = k === 6 ? t * 14 : t;
    for (let i = 0; i < 6; i++) atom(530 + Math.cos(don + i) * 20, 126 + Math.sin(don + i) * 8, 17, i % 2 ? "#b06ad8" : "#7a4cb0");
    yazi(90, 252, "Fotosistem II"); yazi(235, 248, "Sitokrom b₆f"); yazi(375, 252, "Fotosistem I"); yazi(445, 100, "FNR"); yazi(540, 96, "ATP sentaz");
    yazi(36, 100, "STROMA"); yazi(36, 320, "LÜMEN");
    // lümende biriken protonlar
    const sayi = [4, 4, 9, 18, 22, 24, 30][k];
    for (let i = 0; i < sayi; i++) atom(60 + ((i * 83) % 500) + Math.sin(t * 9 + i) * 6, 268 + ((i * 29) % 45) + Math.cos(t * 7 + i) * 5, 5, "#e2476f");
    if (k === 1) { isik(90, t); yol(t * 2, 3, [[50, 160], [75, 200], [90, 185]], "#d9ff5a", "enerji", 4); }
    if (k === 2) { isik(90, t); yol(t, 2, [[50, 320], [85, 240]], "#4fb8ff", "H₂O", 9); yol(t, 1, [[100, 238], [170, 325]], "#ff5a4f", "O₂", 10); yol(t * 1.5, 4, [[85, 238], [90, 190]], "#fff04a", "e⁻", 4); }
    if (k === 3) { yol(t, 3, [[105, 185], [165, 190], [235, 185], [280, 235], [375, 225]], "#fff04a", "e⁻", 5); yol(t * 1.4, 4, [[215, 80], [235, 190], [250, 290]], "#e2476f", "H⁺"); }
    if (k === 4) { isik(375, t); yol(t, 3, [[280, 235], [375, 215], [385, 165], [425, 120]], "#fff04a", "e⁻", 5); }
    if (k === 5) { yol(t, 2, [[400, 150], [440, 130]], "#fff04a", "e⁻", 5); yol(t, 1, [[350, 40], [440, 115]], "#9fb4ff", "NADP⁺", 10); yol(t, 1, [[450, 115], [580, 40]], "#52e0c4", "NADPH", 11); }
    if (k === 6) { yol(t * 2, 5, [[500, 295], [530, 230], [530, 130], [505, 65]], "#e2476f", "H⁺"); yol(t, 1, [[470, 45], [520, 110]], "#ffb347", "ADP + Pᵢ", 8); yol(t, 1, [[545, 115], [585, 45]], "#ffdd33", "ATP", 11); }
  }
  // Karbon iskeleti: gri = karbon, turuncu = fosfat
  function molekul(x: number, y: number, c: number, p: number, ad = "") {
    for (let i = 0; i < c; i++) atom(x + (i - (c - 1) / 2) * 11, y + (i % 2 ? 4 : -4), 7.5, "#8d99a6");
    if (p) atom(x - (c / 2) * 11 - 5, y, 8, "#ff9a2f");
    if (p > 1) atom(x + (c / 2) * 11 + 5, y, 8, "#ff9a2f");
    if (ad) yazi(x, y - 17, ad);
  }
  function calvin(t: number, k: number) {
    g.strokeStyle = "#ffffff33"; g.lineWidth = 26; g.beginPath(); g.arc(300, 175, 115, 0, 7); g.stroke();
    for (let i = 0; i < 12; i++) { const a = t * 3 + (i * Math.PI) / 6; atom(300 + Math.cos(a) * 115, 175 + Math.sin(a) * 115, 4, "#9fe8c8"); }
    const f = (t * 1.6) % 1, ara = (a: number, b: number) => a + (b - a) * Math.min(1, f * 1.3);
    if (k === 7) {
      protein(440, 100, 42, 34, "#3f8f4f", true, t); yazi(440, 52, "RuBisCO");
      for (let i = 0; i < 3; i++) {
        molekul(ara(580, 455), ara(20 + i * 25, 90 + i * 14), 1, 0, i ? "" : "3 CO₂");
        molekul(150, 60 + i * 30, 5, 2, i ? "" : "3 RuBP");
      }
      if (f > 0.4) for (let i = 0; i < 6; i++) molekul(390 + (i % 2) * 80, 200 + Math.floor(i / 2) * 36, 3, 1, i ? "" : "6 3-PGA");
    }
    if (k === 8) {
      for (let i = 0; i < 6; i++) molekul(ara(470, 130 + (i % 2) * 80), ara(90 + i * 24, 230 + Math.floor(i / 2) * 30), 3, 1, i ? "" : f > 0.6 ? "6 G3P" : "6 3-PGA");
      yol(t, 3, [[590, 260], [420, 250], [300, 290]], "#ffdd33", "6 ATP", 9);
      yol(t + 0.15, 3, [[590, 320], [430, 300], [300, 290]], "#52e0c4", "6 NADPH", 9);
    }
    if (k === 9) {
      molekul(ara(230, 540), ara(280, 310), 3, 1, "1 G3P → şeker");
      if (f > 0.55) for (let i = 0; i < 3; i++) molekul(150, 70 + i * 34, 5, 2, i ? "" : "3 RuBP");
      else for (let i = 0; i < 5; i++) molekul(150 + (i % 2) * 70, 215 + Math.floor(i / 2) * 36, 3, 1, i ? "" : "5 G3P");
      yol(t, 3, [[10, 200], [180, 160]], "#ffdd33", "3 ATP", 9);
    }
    yazi(300, 30, "Calvin döngüsü (stroma)");
  }
  let k = 0, saat = 0;
  function yaz() { el("f-ad").textContent = adimlar[k][0]; el("f-bilgi").textContent = adimlar[k][1]; }
  function git(n: number) {
    k = (n + adimlar.length) % adimlar.length;
    yaz();
    tuval.animate([{ opacity: 0.15, transform: "scale(1.06)" }, { opacity: 1, transform: "none" }], 700);
  }
  function dur() { clearInterval(saat); saat = 0; el("f-oynat").textContent = "▶ Oynat"; }
  el("f-geri").onclick = () => { dur(); git(k - 1); };
  el("f-ileri").onclick = tuval.onclick = () => { dur(); git(k + 1); };
  el("f-oynat").onclick = () => {
    if (saat) return dur();
    el("f-oynat").textContent = "❚❚ Durdur";
    saat = window.setInterval(() => (k < adimlar.length - 1 ? git(k + 1) : dur()), 7000);
  };
  el("f-tam").onclick = () => (document.fullscreenElement ? document.exitFullscreen() : el("foto-ders").requestFullscreen?.());
  document.addEventListener("fullscreenchange", () =>
    ["tam", "bol-tam", "f-tam", "lab-tam"].forEach((id) => (el(id).textContent = document.fullscreenElement ? "✕ Tam ekrandan çık" : "⛶ Tam ekran modu"))
  );
  addEventListener("keydown", (e) => {
    if (el("anatomi").hidden) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); dur(); git(Math.min(adimlar.length - 1, k + 1)); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); dur(); git(Math.max(0, k - 1)); }
  });
  addEventListener("hashchange", dur);
  const sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
  (function dongu(ms: number) {
    const en = tuval.clientWidth, dpr = Math.min(devicePixelRatio, 2);
    if (en) {
      if (tuval.width !== Math.round(en * dpr)) { tuval.width = Math.round(en * dpr); tuval.height = Math.round((en * dpr * 340) / 600); }
      g.setTransform((en * dpr) / 600, 0, 0, (en * dpr) / 600, 0, 0);
      const d = g.createLinearGradient(0, 0, 0, 340);
      d.addColorStop(0, "#223458"); d.addColorStop(0.5, "#131c33"); d.addColorStop(1, "#1b2350");
      g.fillStyle = d; g.fillRect(0, 0, 600, 340);
      const t = sakin ? 0.35 : ms / 7000;
      if (k < 7) zar(t, k); else calvin(t, k);
    }
    requestAnimationFrame(dongu);
  })(0);
  yaz();

export {};
