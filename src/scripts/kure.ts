import * as T from "three";
import veri from "../data/kita.json";
// Köşedeki küçük Dünya: sahneyle aynı zamanı gösterir
export function kureKur(kutu: HTMLElement) {
  const c = new T.WebGLRenderer({ antialias: true, alpha: true });
  c.setPixelRatio(Math.min(devicePixelRatio, 2));
  c.setSize(kutu.clientWidth, kutu.clientWidth);
  kutu.prepend(c.domElement);
  const s = new T.Scene(), k = new T.PerspectiveCamera(30, 1, 0.1, 20), g = new T.Group();
  k.position.z = 4;
  const i = new T.DirectionalLight(0xffffff, 2);
  i.position.set(-2, 2, 3);
  s.add(g, i, new T.AmbientLight(0x8899bb, 1));
  g.add(new T.Mesh(new T.SphereGeometry(1, 48, 32), new T.MeshStandardMaterial({ color: 0x14517c, roughness: 0.5 })));
  const nokta = (x: number, y: number) => { const a = (y * Math.PI) / 180, o = (x * Math.PI) / 180; return [Math.cos(a) * Math.cos(o), Math.sin(a), -Math.cos(a) * Math.sin(o)].map((v) => v * 1.012); };
  const parcalar = veri.l.map((l) => {
    const halka = l.r.map(([x, y]) => new T.Vector2(x, y)), poz: number[] = [];
    const bol = (a: T.Vector2, b: T.Vector2, d: T.Vector2, n: number) => {
      const u = [a.distanceTo(b), b.distanceTo(d), d.distanceTo(a)], en = Math.max(...u);
      if (en > 7 && n < 8) {
        const [p, q, r] = u[0] === en ? [a, b, d] : u[1] === en ? [b, d, a] : [d, a, b], m = p.clone().add(q).multiplyScalar(0.5);
        bol(p, m, r, n + 1); bol(m, q, r, n + 1);
      } else for (const p of [a, b, d]) poz.push(...nokta(p.x, p.y));
    };
    T.ShapeUtils.triangulateShape(halka, []).forEach(([a, b, d]) => bol(halka[a], halka[b], halka[d], 0));
    const geo = new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(poz, 3));
    geo.setAttribute("normal", geo.attributes.position);
    const o = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0x9cab6a, side: T.DoubleSide }));
    g.add(o);
    return { o, pid: l.p };
  });
  const dq = veri.q as Record<string, number[][]>, qb = new T.Quaternion();
  let yas = 530, hedef = 530;
  c.setAnimationLoop((ms) => {
    yas += (hedef - yas) * 0.03;
    const f = Math.min(yas, 749) / 10, n = Math.floor(f);
    parcalar.forEach(({ o, pid }) => o.quaternion.fromArray(dq[pid][n]).slerp(qb.fromArray(dq[pid][n + 1]), f - n));
    g.rotation.set(0.15, ms / 9000, 0);
    kutu.querySelector("span")!.textContent = `${Math.round(yas)} milyon yıl önce`;
    c.render(s, k);
  });
  return (y: number) => (hedef = y);
}
