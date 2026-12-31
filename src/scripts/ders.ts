// 3B ders penceresini bölüm görünür olunca kurar; ders adı değişince yeniden açar
export function dersBagla(yer: HTMLElement) {
  let ders = yer.dataset.ders!, kapat: (() => void) | null = null, hazir = false;
  const ac = async () => {
    const { yakinBak } = await import("./yakin-bak");
    kapat?.();
    kapat = yakinBak(ders, false, yer);
  };
  const bekle = new ResizeObserver(() => {
    if (!yer.clientWidth) return;
    bekle.disconnect();
    hazir = true;
    ac();
  });
  bekle.observe(yer);
  return (yeni: string) => { ders = yeni; if (hazir) ac(); };
}
