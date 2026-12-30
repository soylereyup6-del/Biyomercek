// Kesit düzleminde tıklanan noktanın hangi organel olduğunu bulur
export function organelBul(x: number, y: number) {
  const ax = Math.abs(x), ay = Math.abs(y);
  if (ax > 3.55 || ay > 2.55) return null;
  if (ax > 3.22 || ay > 2.22) return "duvar";
  if (ax > 3.06 || ay > 2.06) return "zar";
  const yerler: [string, number, number, number][] = [["cekirdek", -2.02, .8, .92], ["er", -2.3, -.35, .5], ["er", -1.9, -.85, .5], ["golgi", -2.35, -1.55, .65], ["golgi", 2.55, 1.6, .5], ["ribozom", -1.2, .5, .3]];
  for (const [a, b] of [[-.95, 1.72], [.45, 1.78], [1.75, 1.62], [2.72, .55], [2.72, -.75], [1.55, -1.75], [.1, -1.82], [-1.15, -1.72]]) yerler.push(["kloroplast", a, b, .48]);
  for (const [a, b] of [[-2.65, -.55], [-1.05, 1.05], [-1.25, -1.22], [2.45, -1.5], [2.75, 1.05], [1.15, 1.36]]) yerler.push(["mitokondri", a, b, .4]);
  for (const [a, b] of [[-1.35, .1], [-1.75, -1.05], [2.7, -.1], [-.25, 1.38]]) yerler.push(["peroksizom", a, b, .26]);
  const yakin = yerler.filter(([, a, b, r]) => Math.hypot(x - a, y - b) < r).sort((p, q) => Math.hypot(x - p[1], y - p[2]) / p[3] - Math.hypot(x - q[1], y - q[2]) / q[3])[0];
  if (yakin) return yakin[0];
  return ((x - .55) / 2.1) ** 2 + ((y + .1) / 1.48) ** 2 < 1 ? "koful" : null;
}

const KONUMLAR: Record<string, [number, number, number]> = {
  duvar: [-2.7, 2.2, .6],
  zar: [3.12, -1.3, .5],
  koful: [.55, -.1, .2],
  cekirdek: [-2.02, .8, .2],
  er: [-2.35, -.35, .2],
  golgi: [-2.35, -1.55, .2],
  kloroplast: [.45, 1.78, .2],
  mitokondri: [-1.25, -1.22, .3],
  ribozom: [-1.2, .5, .1],
  peroksizom: [2.7, -.1, .45],
};

export function organelKonum(id: string): [number, number, number] {
  return KONUMLAR[id] ?? [0, 0, .2];
}

