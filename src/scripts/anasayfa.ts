import { yerel } from "./gorsel";
const hepsi = <T extends Element = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];
const sec = (dugme: HTMLElement[], panel: HTMLElement[], n: number) => {
  dugme.forEach((d, i) => d.setAttribute("aria-pressed", String(i === n)));
  panel.forEach((p, i) => (p.hidden = i !== n));
};

let olcek = 0;
const od = hepsi("[data-o]"), op = hepsi(".olcek");
const git = (n: number) => sec(od, op, (olcek = (n + od.length) % od.length));
od.forEach((d, i) => (d.onclick = () => git(i)));
hepsi("[data-adim]").forEach((d) => (d.onclick = () => git(olcek + Number(d.dataset.adim))));
git(0);

const kd = hepsi("[data-k]"), kp = hepsi(".ikili");
kd.forEach((d, i) => (d.onclick = () => sec(kd, kp, i)));
sec(kd, kp, 0);

const dugumler = hepsi(".harita button"), cizgiler = hepsi<SVGLineElement>(".harita line");
dugumler.forEach((d) => (d.onclick = () => {
  const ad = d.textContent!, komsu = new Set([ad]);
  cizgiler.forEach((c) => {
    const { a, b } = c.dataset;
    const ilgili = a === ad || b === ad;
    c.classList.toggle("on", ilgili);
    if (ilgili) komsu.add(a!).add(b!);
  });
  dugumler.forEach((x) => x.classList.toggle("on", komsu.has(x.textContent!)));
}));

// Görseller ilgili Vikipedi maddesinden, görünür olmaya yaklaşınca yüklenir
const gozcu = new IntersectionObserver((l) => l.forEach(async ({ isIntersecting, target }) => {
  if (!isIntersecting) return;
  gozcu.unobserve(target);
  const img = target as HTMLImageElement;
  const y = await yerel(img.dataset.wiki!);
  if (y) { img.src = y[0]; return; }
  try {
    const veri = await (await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(img.dataset.wiki!)}`)).json();
    if (veri.thumbnail) img.src = veri.thumbnail.source.replace(/\/\d+px-/, "/500px-");
    img.onerror = () => { img.onerror = null; img.src = veri.thumbnail.source; };
  } catch {}
}), { rootMargin: "300px" });
hepsi("img[data-wiki]").forEach((i) => gozcu.observe(i));

const kutu = document.getElementById("buyut") as HTMLDialogElement;
hepsi<HTMLImageElement>(".galeri img").forEach((i) => (i.onclick = () => {
  if (!i.src) return;
  const b = kutu.querySelector("img")!;
  b.src = i.src; b.alt = i.alt; kutu.showModal();
}));
