  // İç yapı çizimleri. Yazı, çizgi ve hareketli nokta için küçük yardımcılar
  const y = (x: number, yy: number, m: string, hx?: number, hy?: number) =>
    (hx === undefined ? "" : `<path d="M${x} ${yy - 5}L${hx} ${hy}" stroke="#16301f" fill="none"/>`) +
    `<text x="${x}" y="${yy}" text-anchor="middle">${m}</text>`;
  const el = (cx: number, cy: number, rx: number, ry: number, renk: string, cizgi = "#16301f") =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${renk}" stroke="${cizgi}" stroke-width="3"/>`;
  const yol = (d: string, renk: string, k = 6) =>
    `<path d="${d}" fill="none" stroke="${renk}" stroke-width="${k}" stroke-linecap="round"/>`;
  const git = (d: string, m: string, sure = 3, renk = "#b8441a") =>
    `<g><circle r="6" fill="${renk}"/><text y="-9" text-anchor="middle">${m}</text><animateMotion path="${d}" dur="${sure}s" repeatCount="indefinite"/></g>`;
  const dizi = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join("");

  const detaylar: Record<string, [string, string]> = {
    kloroplast: [
      el(300, 160, 250, 120, "#dcefc0", "#256b29") + el(300, 160, 232, 104, "#e9f6d4", "#3f7d20") +
      yol("M170 160H440", "#2f7d20", 5) +
      [170, 300, 440].map((x) => dizi(5, (i) => `<rect x="${x - 38}" y="${122 + i * 15}" width="76" height="11" rx="5" fill="#2f7d20"/>`)).join("") +
      y(90, 30, "Dış zar", 90, 100) + y(210, 30, "İç zar", 180, 75) + y(400, 30, "Granum (çoğulu: grana)", 440, 120) +
      y(300, 305, "Tilakoit", 300, 190) + y(490, 305, "Stroma", 500, 185) +
      git("M20 230Q100 230 170 170", "H₂O") + git("M170 120Q150 70 60 60", "O₂") + git("M580 100Q480 110 370 210", "CO₂", 4) + git("M370 220Q450 260 580 240", "şeker", 4),
      "Işığa bağımlı tepkimeler tilakoit zarlarında, Calvin döngüsü stromada gerçekleşir. Üst üste dizili tilakoitler granumu oluşturur.",
    ],
    mitokondri: [
      el(300, 160, 250, 110, "#f7d3ae", "#b8441a") +
      yol("M80 160C80 90 130 75 160 75L175 190L200 75H250L270 200L295 75H345L365 195L390 75H440C490 80 520 110 520 160C520 230 460 245 420 245L400 140L375 245H320L300 130L275 245H220L200 140L175 245C110 240 80 210 80 160Z", "#b8441a", 4) +
      y(70, 30, "Dış zar", 90, 105) + y(200, 30, "İç zar", 200, 80) + y(350, 30, "Zarlar arası boşluk", 330, 62) +
      y(500, 30, "Krista", 390, 120) + y(470, 305, "Matriks", 450, 180) +
      git("M10 250Q120 220 240 120", "pirüvat", 4, "#5b32c2") + git("M320 110Q450 100 590 80", "ATP", 3),
      "Krebs döngüsü matrikste, elektron taşıma sistemi ve ATP sentaz iç zardadır. Kristalar iç zarın yüzeyini artırır.",
    ],
    er: [
      dizi(4, (i) => yol(`M40 ${80 + i * 50}q55 -30 110 0t110 0`, "#3f89b5", 22)) +
      dizi(24, (i) => `<circle cx="${50 + (i % 6) * 42}" cy="${[64, 100, 64, 92, 72, 90][i % 6] + Math.floor(i / 6) * 50}" r="6" fill="#5b32c2"/>`) +
      yol("M340 90C420 40 430 160 500 110S590 170 520 190S400 160 380 230S480 290 560 250", "#6fc3ee", 20) +
      y(150, 30, "Granüllü (kaba) ER") + y(450, 30, "Granülsüz (düz) ER") + y(150, 300, "Ribozomlar", 134, 230) +
      git("M50 130q55 -30 110 0t110 0", "protein") + git("M340 90C420 40 430 160 500 110S590 170 520 190", "lipit", 4),
      "Kaba ER yüzeyinde ribozom taşır ve protein işlenmesine katılır. Düz ER ribozomsuzdur; lipit sentezi ve kalsiyum depolamada görev alır.",
    ],
    cekirdek: [
      el(300, 165, 130, 125, "#d9cbf2", "#5b32c2") + el(300, 165, 118, 113, "#e8dffa", "#5b32c2") +
      yol("M220 130q30-40 50 0t50 10t40-20M220 200q40 30 60-10t60 30", "#5b32c2", 3) + el(330, 180, 32, 32, "#5b32c2") +
      [[170, 165], [430, 165], [300, 42], [300, 288]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="9" fill="#fff" stroke="#5b32c2"/>`).join("") +
      y(80, 80, "Çift zar", 185, 110) + y(520, 80, "Por", 430, 160) + y(80, 270, "Kromatin", 225, 200) + y(520, 270, "Çekirdekçik", 345, 195) +
      git("M270 165L430 165L580 130", "mRNA", 4),
      "Çekirdekçikte rRNA üretilir ve ribozom alt birimleri hazırlanır. mRNA porlardan sitoplazmaya çıkar.",
    ],
    golgi: [
      dizi(5, (i) => yol(`M190 ${90 + i * 36}Q300 ${130 + i * 36} 410 ${90 + i * 36}`, "#b0174f", 18)) +
      y(90, 60, "cis yüzü (giriş)") + y(500, 300, "trans yüzü (çıkış)") +
      git("M60 80Q150 80 250 108", "kesecik") + git("M340 250Q450 250 580 190", "paket"),
      "ER’den gelen maddeler cis yüzünden girer, değiştirilip ayrılır ve trans yüzünden kesecikle gönderilir.",
    ],
    ribozom: [
      el(300, 130, 90, 65, "#b9a4ea") + el(300, 225, 110, 30, "#8d6fd6") + yol("M40 192H560", "#b8441a", 5) +
      y(130, 80, "Büyük alt birim", 230, 115) + y(130, 290, "Küçük alt birim", 230, 235) + y(520, 225, "mRNA") +
      dizi(6, (i) => `<circle cx="${330 + i * 18}" cy="${80 - i * 10}" r="9" fill="#2f7d20"/>`) + y(500, 60, "Amino asit zinciri") +
      git("M520 40Q400 100 320 170", "tRNA"),
      "Ribozom mRNA’yı okur; tRNA’ların getirdiği amino asitleri birbirine bağlar.",
    ],
    zar: [
      dizi(20, (i) => [110, 210].map((b) => `<circle cx="${30 + i * 28}" cy="${b}" r="11" fill="#e8833a"/>` + yol(`M${30 + i * 28} ${b === 110 ? 122 : 198}v${b === 110 ? 34 : -34}`, "#8a5a00", 3)).join("")) +
      `<rect x="265" y="90" width="70" height="140" rx="22" fill="#3f89b5"/>` +
      y(100, 60, "Fosfolipit çift tabakası", 110, 100) + y(440, 60, "Taşıyıcı protein", 320, 100) +
      git("M300 30V300", "iyon"),
      "Küçük ve yağda çözünen moleküller tabakadan geçebilir; iyonlar protein kanalları veya taşıyıcılar kullanır.",
    ],
    duvar: [
      dizi(9, (i) => yol(`M40 ${50 + i * 28}L560 ${80 + i * 28}`, "#5f8f3a", 7)) + dizi(12, (i) => yol(`M${60 + i * 44} 50l-30 260`, "#a8c97f", 3)) +
      y(300, 30, "Selüloz lifleri") + git("M300 40L300 310", "su"),
      "Selüloz lifleri, pektin ve hemiselülozdan oluşan bir ağ içinde yer alır.",
    ],
    koful: [
      el(300, 165, 240, 120, "#bfe3f5", "#4b8fb0") + y(90, 30, "Tonoplast (koful zarı)", 120, 85) + y(300, 170, "Koful özsuyu") +
      git("M10 165H220", "su") + git("M590 200H390", "iyon", 4),
      "Kofula su girdikçe sitoplazma hücre duvarına doğru itilir ve turgor basıncı oluşur.",
    ],
    lizozom: [
      el(300, 165, 130, 120, "#cdeccd", "#256b29") + y(300, 30, "Tek katlı zar", 300, 45) + y(520, 200, "Sindirim enzimleri", 370, 190) +
      dizi(8, (i) => `<circle cx="${240 + (i % 4) * 40}" cy="${130 + Math.floor(i / 4) * 70}" r="9" fill="#256b29"/>`) +
      git("M20 80Q150 90 290 165", "atık", 4),
      "Asidik iç ortamındaki enzimler büyük molekülleri küçük parçalara ayırır.",
    ],
    sentrozom: [
      dizi(9, (i) => dizi(3, (j) => { const a = (i * 40 + j * 9) * Math.PI / 180, r = 90 - j * 9; return `<circle cx="${180 + Math.cos(a) * r}" cy="${165 + Math.sin(a) * r}" r="7" fill="#16301f"/>`; })) +
      dizi(5, (i) => `<rect x="360" y="${125 + i * 18}" width="180" height="10" rx="5" fill="#45604e"/>`) +
      y(180, 40, "Enine kesit: 9 üçlü") + y(450, 100, "Dik duran 2. sentriyol") + git("M180 165L580 30", "mikrotübül"),
      "İki sentriyol birbirine dik durur. Sentrozom mikrotübülleri düzenler.",
    ],
    peroksizom: [
      el(300, 165, 130, 120, "#f6e7a8", "#8a6d00") + `<rect x="270" y="140" width="60" height="50" fill="#8a6d00"/>` +
      y(300, 30, "Tek katlı zar", 300, 45) + y(500, 170, "Katalaz", 325, 165) +
      git("M20 100Q150 100 270 165", "H₂O₂") + git("M330 165Q450 240 580 250", "H₂O + O₂"),
      "Katalaz, tepkimelerde oluşan hidrojen peroksiti su ve oksijene dönüştürür.",
    ],
  };

  // Ek hareketler: ışık, proton, ATP sentaz, kodon
  detaylar.kloroplast[0] +=
    dizi(3, (i) => git(`M${150 + i * 130} 0L${170 + i * 130} 130`, "ışık", 1.6 + i * 0.3, "#e8b800")) +
    dizi(3, (i) => git(`M${132 + i * 130} 126H${208 + i * 130}`, "e⁻", 1.2, "#5b32c2"));
  detaylar.mitokondri[0] +=
    dizi(4, (i) => git(`M${140 + i * 85} 150V60`, "H⁺", 1.5 + i * 0.2, "#c2185b")) +
    `<g transform="translate(470 218)"><g><path d="M-18 0H18M0-18V18" stroke="#5b32c2" stroke-width="8"/><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="1.2s" repeatCount="indefinite"/></g></g>` +
    y(500, 265, "ATP sentaz", 472, 232);
  detaylar.ribozom[0] +=
    `<g>${dizi(18, (i) => `<text x="${i * 50}" y="215">${["AUG", "GCU", "UUC", "GGA", "AAA", "CCU"][i % 6]}</text>`)}<animateTransform attributeName="transform" type="translate" from="0 0" to="-300 0" dur="8s" repeatCount="indefinite"/></g>`;

  // [dosya adı, açıklama, kaynak]
  const gercek: Record<string, [string, string, string]> = {
    kloroplast: ["Chloroplast_in_leaf_of_Anemone_sp_TEM_85000x.png", "Elektron mikroskobu: Anemone yaprağında grana", "Wikimedia Commons, CC BY-SA 3.0"],
    mitokondri: ["Mitochondria,_mammalian_lung_-_TEM.jpg", "Elektron mikroskobu: memeli akciğerinde mitokondri", "Louisa Howard, kamu malı"],
    ribozom: ["80S_2XZM_4A17_4A19.png", "Yapısal model (fotoğraf değil): ökaryot 80S ribozomu", "Wikimedia Commons, CC BY-SA"],
  };

  const clara = "Clara_cell_lung_-_TEM.jpg";
  gercek.golgi = ["Human_leukocyte,_showing_golgi_-_TEM.jpg", "Elektron mikroskobu: insan lökositinde Golgi", "Louisa Howard, kamu malı"];
  gercek.cekirdek = [clara, "Elektron mikroskobu: akciğer hücresinde çekirdek ve organeller", "Louisa Howard, kamu malı"];
  gercek.er = [clara, "Elektron mikroskobu: akciğer hücresinde granüllü ER", "Louisa Howard, kamu malı"];

  // Diğer organellerin ek hareketleri
  const ek = (id: string, c: string) => (detaylar[id][0] += c);
  ek("cekirdek", git("M300 165L300 42L300 10", "rRNA alt birimi", 4, "#256b29") + git("M20 165H170L260 165", "protein", 3.5, "#c2185b"));
  ek("er", dizi(3, (i) => git(`M${60 + i * 90} 260q40 -40 90 0`, "kesecik", 2.5 + i * 0.4, "#e0559a")));
  ek("golgi", dizi(4, (i) => git(`M300 ${100 + i * 36}Q430 ${90 + i * 36} 410 ${126 + i * 36}`, "", 1.5 + i * 0.3, "#b0174f")));
  ek("zar", git("M70 30Q90 160 70 300", "O₂", 2.5, "#c2185b") + git("M200 300Q180 160 200 30", "CO₂", 3, "#45604e") + git("M440 30V300", "su", 2, "#3f89b5"));
  ek("duvar", dizi(4, (i) => git(`M${100 + i * 130} 40V300`, i % 2 ? "iyon" : "su", 2.5 + i * 0.3, "#3f89b5")));
  ek("koful", dizi(6, (i) => git(`M${150 + i * 55} 200q30 -60 0 -110q-30 60 0 110`, "", 3 + i * 0.4, "#4b8fb0")));
  ek("lizozom", dizi(5, (i) => git(`M290 165L${200 + i * 50} ${i % 2 ? 100 : 235}`, "", 2 + i * 0.3, "#256b29")));
  ek("sentrozom", dizi(5, (i) => git(`M180 165L${20 + i * 140} ${i % 2 ? 310 : 10}`, "", 2 + i * 0.3, "#3f89b5")));
  ek("peroksizom", git("M40 280Q150 260 270 175", "yağ asidi", 3.5, "#8a6d00") + dizi(3, (i) => git(`M300 165Q${380 + i * 40} 90 ${420 + i * 60} 40`, "O₂", 2 + i * 0.5, "#c2185b")));

  const icerik = (id: string) => {
    const [cizim, not] = detaylar[id];
    const g = gercek[id];
    const foto = g
      ? `<figure><img src="/gorsel/${g[0]}" alt="${g[1]}" onerror="this.onerror=()=>this.remove();this.src='https://commons.wikimedia.org/wiki/Special:FilePath/${g[0]}?width=960'"><figcaption>${g[1]}. <a href="https://commons.wikimedia.org/wiki/File:${g[0]}" target="_blank" rel="noopener">Görseli aç</a> (${g[2]})</figcaption></figure>`
      : "";
    return `<svg viewBox="0 0 600 320">${cizim}</svg><p>${not}</p>${foto}`;
  };

  // Keşif ilerlemesi (tarayıcıda saklanır)
  let gorulen = new Set<string>();
  try { gorulen = new Set(JSON.parse(localStorage.getItem("gorulen") ?? "[]")); } catch {}
  const sayac = () => (document.getElementById("sayac")!.textContent = `${gorulen.size}/${Object.keys(detaylar).length} organel keşfedildi`);
  sayac();

  const pencere = document.createElement("dialog");
  pencere.className = "detay";
  document.body.appendChild(pencere);
  const hareketiDurdur = (kok: Element) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) kok.querySelector("svg")?.pauseAnimations();
  };

  // Tam ekran mercek: önceki / sonraki ile organel turu
  function gez(tur: string, id: string) {
    const liste = [...document.querySelectorAll<HTMLElement>(`#${tur} [data-organel]`)];
    const n = liste.findIndex((d) => d.dataset.organel === id);
    pencere.innerHTML = `<div class="ust"><button data-git="-1">← Önceki</button><button data-git="0">Geri çık</button><button data-git="1">Sonraki →</button></div><h3>${liste[n].dataset.ad}</h3><p>${liste[n].dataset.bilgi}</p><div class="mercekten">${icerik(id)}</div>`;
    pencere.querySelectorAll<HTMLButtonElement>("[data-git]").forEach((b) =>
      b.addEventListener("click", () => {
        const adim = Number(b.dataset.git);
        if (!adim) return pencere.close();
        const yeni = liste[(n + adim + liste.length) % liste.length].dataset.organel!;
        kaydet(yeni);
        gez(tur, yeni);
      })
    );
    if (!pencere.open) pencere.showModal();
    hareketiDurdur(pencere);
  }

  function kaydet(id: string) {
    gorulen.add(id);
    try { localStorage.setItem("gorulen", JSON.stringify([...gorulen])); } catch {}
    sayac();
  }

  document.addEventListener("organel", (e) => {
    const { id, kutu } = (e as CustomEvent).detail;
    kaydet(id);
    kutu.innerHTML = `<button class="gir-dugme">🔬 İçine gir</button>${icerik(id)}`;
    hareketiDurdur(kutu);
    kutu.querySelector("button").addEventListener("click", () => {
      const bolum = kutu.closest("section").id;
      gez(bolum === "uc" ? document.querySelector<HTMLElement>('[data-tur][aria-pressed="true"]')!.dataset.tur! : bolum, id);
    });
  });

export {};
