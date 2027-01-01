  // Her hücre bölümü kendi düğmeleriyle ayrı çalışır
  document.querySelectorAll<HTMLElement>(".kesif").forEach((bolum) => {
    const sahne = bolum.querySelector<SVGGElement>(".sahne")!;
    const secimler = bolum.querySelectorAll<HTMLButtonElement>("[data-organel]");
    const parcalar = bolum.querySelectorAll<SVGGElement>(".organel");

    function sec(id: string) {
      const d = bolum.querySelector<HTMLButtonElement>(`[data-organel="${id}"]`)!;
      const { x, y, s, ad, bilgi: aciklama } = d.dataset;
      const k = Number(s);
      sahne.style.transform = `translate(${300 - k * Number(x)}px, ${210 - k * Number(y)}px) scale(${k})`;
      parcalar.forEach((p) => p.classList.toggle("aktif", p.dataset.id === id));
      secimler.forEach((b) => b.setAttribute("aria-pressed", String(b === d)));
      bolum.querySelector(".o-ad")!.textContent = ad!;
      bolum.querySelector(".o-bilgi")!.textContent = aciklama!;
      document.dispatchEvent(new CustomEvent("organel", { detail: { id, kutu: bolum.querySelector(".detay") } }));
    }

    secimler.forEach((b) => b.addEventListener("click", () => sec(b.dataset.organel!)));
    parcalar.forEach((p) => p.addEventListener("click", () => sec(p.dataset.id!)));
  });

export {};
