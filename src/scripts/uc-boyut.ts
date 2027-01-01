  import * as THREE from "three";
  import { OrbitControls } from "three/addons/controls/OrbitControls.js";

  const kutu = document.getElementById("sahne3d")!;
  try {
    const sahne = new THREE.Scene();
    const kamera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    kamera.position.set(7, 5, 10);
    const cizici = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    cizici.setPixelRatio(Math.min(devicePixelRatio, 2));
    kutu.appendChild(cizici.domElement);
    const kontrol = new OrbitControls(kamera, cizici.domElement);
    kontrol.enableDamping = true;
    kontrol.minDistance = 4;
    kontrol.maxDistance = 20;

    sahne.add(new THREE.HemisphereLight(0xffffff, 0x446644, 2.2));
    const gunes = new THREE.DirectionalLight(0xffffff, 1.5);
    gunes.position.set(4, 8, 6);
    sahne.add(gunes);

    const secilebilir: THREE.Mesh[] = [];
    const ilk = sahne.children.length; // bundan sonrakiler hücre parçaları
    function ekle(sekil: THREE.BufferGeometry, renk: number, x: number, y: number, z: number, id = "", saydam = 1) {
      const m = new THREE.Mesh(sekil, new THREE.MeshStandardMaterial({
        color: renk, transparent: saydam < 1, opacity: saydam, depthWrite: saydam === 1,
      }));
      m.position.set(x, y, z);
      m.userData.id = id;
      sahne.add(m);
      if (id) secilebilir.push(m);
      return m;
    }
    const top = (r: number) => new THREE.SphereGeometry(r, 24, 16);

    // Duvar ve zar
    const duvar = new THREE.BoxGeometry(8, 5.4, 5.4);
    ekle(duvar, 0x7fae4f, 0, 0, 0, "", 0.14);
    sahne.add(new THREE.LineSegments(new THREE.EdgesGeometry(duvar), new THREE.LineBasicMaterial({ color: 0x3f6b25 })));
    ekle(new THREE.BoxGeometry(7.6, 5, 5), 0xd9774f, 0, 0, 0, "", 0.08);

    ekle(top(1.7), 0x6fc3ee, -0.3, -0.2, 0, "koful", 0.45).scale.set(1.35, 1, 1);
    ekle(top(0.9), 0x8d63d2, 2.5, 1.1, 0.4, "cekirdek");
    ekle(top(0.3), 0x4a249d, 2.7, 1.4, 1.1, "cekirdek");
    ekle(new THREE.TorusGeometry(1.15, 0.12, 8, 40), 0x3f89b5, 2.5, 1.1, 0.4, "er").rotation.x = 1.1;
    for (let i = 0; i < 4; i++)
      ekle(new THREE.TorusGeometry(0.55 - i * 0.07, 0.09, 8, 24, 4), 0xb0174f, 2.4, -1.5 + i * 0.22, 1.2, "golgi").rotation.x = 1.57;
    for (const [x, y, z] of [[1.8, -1.6, -1.4], [-2.8, 1.5, 1.3], [0.4, 1.9, -1.6]])
      ekle(new THREE.CapsuleGeometry(0.22, 0.6, 6, 12), 0xe8833a, x, y, z, "mitokondri").rotation.z = x;
    for (let i = 0; i < 40; i++)
      ekle(top(0.07), 0x43267a, Math.sin(i * 12.9) * 3.5, Math.sin(i * 7.3) * 2.2, Math.sin(i * 4.1) * 2.2, "ribozom");
    ekle(top(0.3), 0xe8c547, -2.6, -1.5, -1.2, "peroksizom");

    const kloroplastlar = Array.from({ length: 9 }, () => {
      const k = ekle(top(0.45), 0x2f7d20, 0, 0, 0, "kloroplast");
      k.scale.set(1.2, 0.55, 0.8);
      return k;
    });

    const keseEkle = (x: number, yy: number, z: number) => {
      for (let i = 0; i < 5; i++) ekle(top(0.13), 0xe0559a, x, yy, z, "golgi").userData.kese = i + 1;
    };
    keseEkle(2.4, -1.2, 1.2);

    // Hayvan hücresi parçaları
    const bitkiParcalari = sahne.children.slice(ilk);
    const son = sahne.children.length;
    ekle(top(3.2), 0xd9774f, 0, 0, 0, "", 0.14);
    ekle(top(1), 0x8d63d2, 0, 0, 0, "cekirdek");
    ekle(new THREE.TorusGeometry(1.3, 0.13, 8, 40), 0x3f89b5, 0, 0, 0, "er").rotation.x = 1.1;
    for (let i = 0; i < 4; i++)
      ekle(new THREE.TorusGeometry(0.55 - i * 0.07, 0.09, 8, 24, 4), 0xb0174f, -1.8, -1.2 + i * 0.22, 0.8, "golgi").rotation.x = 1.57;
    for (const [x, yy, z] of [[1.9, -1, 0.9], [-2, 1.2, 0], [0.3, -2.1, -1]])
      ekle(new THREE.CapsuleGeometry(0.22, 0.6, 6, 12), 0xe8833a, x, yy, z, "mitokondri").rotation.z = x;
    ekle(top(0.35), 0x3f9a4f, 1.6, 1.6, 0.5, "lizozom");
    ekle(top(0.25), 0x3f9a4f, -0.8, -1.4, -2, "lizozom");
    ekle(new THREE.CylinderGeometry(0.14, 0.14, 0.6, 9), 0x16301f, 1.5, 0.3, 1.2, "sentrozom");
    ekle(new THREE.CylinderGeometry(0.14, 0.14, 0.6, 9), 0x16301f, 1.9, 0.3, 1.2, "sentrozom").rotation.z = 1.57;
    for (let i = 0; i < 40; i++)
      ekle(top(0.07), 0x43267a, Math.sin(i * 12.9) * 1.8, Math.sin(i * 7.3) * 1.8, Math.sin(i * 4.1) * 1.8, "ribozom");
    keseEkle(-1.8, -0.9, 0.8);
    const hayvanParcalari = sahne.children.slice(son);
    secilebilir.forEach((m) => (m.userData.ev = m.position.clone()));
    hayvanParcalari.forEach((p) => (p.visible = false));

    let tur = "hucre";
    const turDugmeleri = document.querySelectorAll<HTMLButtonElement>("[data-tur]");
    turDugmeleri.forEach((d) =>
      d.addEventListener("click", () => {
        tur = d.dataset.tur!;
        bitkiParcalari.forEach((p) => (p.visible = tur === "hucre"));
        hayvanParcalari.forEach((p) => (p.visible = tur === "hayvan"));
        turDugmeleri.forEach((b) => b.setAttribute("aria-pressed", String(b === d)));
        odak = null;
        uzaklik = 15;
        document.getElementById("ad3")!.textContent = "Organel seç";
        document.getElementById("bilgi3")!.textContent = "";
        document.querySelector("#uc .detay")!.innerHTML = "";
      })
    );

    // Dokunulan organeli bul (sürükleme seçim sayılmaz)
    const isin = new THREE.Raycaster();
    let bas = { x: 0, y: 0 };
    cizici.domElement.addEventListener("pointerdown", (e) => (bas = { x: e.clientX, y: e.clientY }));
    cizici.domElement.addEventListener("pointerup", (e) => {
      if (Math.hypot(e.clientX - bas.x, e.clientY - bas.y) > 6) return;
      const r = cizici.domElement.getBoundingClientRect();
      const nokta = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      isin.setFromCamera(nokta, kamera);
      const carpan = isin.intersectObjects(secilebilir.filter((m) => m.visible));
      // Koful büyük olduğu için diğer organellere öncelik verilir
      const vurulan = carpan.find((c) => c.object.userData.id !== "koful") ?? carpan[0];
      if (!vurulan) return;
      odak = vurulan.object;
      uzaklik = odak.userData.id === "koful" ? 8 : 4.5;
      const id: string = odak.userData.id;
      document.dispatchEvent(new CustomEvent("organel", { detail: { id, kutu: document.querySelector("#uc .detay") } }));
      const veri = document.querySelector<HTMLElement>(`#${tur} [data-organel="${id}"]`)!.dataset;
      document.getElementById("ad3")!.textContent = veri.ad!;
      document.getElementById("bilgi3")!.textContent = veri.bilgi!;
    });

    let odak: THREE.Object3D | null = null;
    let uzaklik = 0;
    const merkez = new THREE.Vector3();
    document.getElementById("tumu")!.addEventListener("click", () => {
      odak = null;
      uzaklik = 15;
    });
    // Kullanıcı yaklaştırmaya başlarsa otomatik yaklaşma durur
    kontrol.addEventListener("start", () => (uzaklik = 0));

    function boyutla() {
      const g = kutu.clientWidth, y = kutu.clientHeight;
      if (!g) return;
      cizici.setSize(g, y);
      kamera.aspect = g / y;
      kamera.zoom = Math.min(1, g / y);
      kamera.updateProjectionMatrix();
    }
    new ResizeObserver(boyutla).observe(kutu);

    const sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t = 0;
    function ciz() {
      if (!sakin) t += 0.003;
      kloroplastlar.forEach((k, i) => {
        const a = t + (i / 9) * Math.PI * 2;
        k.position.set(Math.cos(a) * 3.1, Math.sin(a) * 1.9, Math.sin(i * 2.4) * 1.7);
        k.rotation.z = a + Math.PI / 2;
      });
      // Organeller salınır, kesecikler Golgi'den uzaklaşır
      secilebilir.forEach((m, i) => {
        const { id, ev, kese } = m.userData;
        if (id === "kloroplast") return;
        if (kese) {
          const yol = (t * 2 + kese / 5) % 1;
          m.position.set(ev.x * (1 + yol * 0.35), ev.y + yol * 1.3, ev.z + Math.sin(yol * 6) * 0.3);
          m.scale.setScalar(1 - yol * 0.6);
          return;
        }
        const g = id === "ribozom" ? 0.14 : 0.07;
        m.position.set(ev.x + Math.sin(t * 9 + i) * g, ev.y + Math.cos(t * 7 + i * 2) * g, ev.z);
        if (id === "mitokondri") m.rotation.y += sakin ? 0 : 0.006;
        if (id === "lizozom") m.scale.setScalar(1 + Math.sin(t * 14 + i) * 0.08);
      });
      // Kamera seçilen organele yumuşakça yaklaşır ve onu izler
      kontrol.target.lerp(odak ? odak.position : merkez, 0.08);
      if (uzaklik) {
        const fark = kamera.position.clone().sub(kontrol.target);
        fark.setLength(THREE.MathUtils.lerp(fark.length(), uzaklik, 0.08));
        kamera.position.copy(kontrol.target).add(fark);
      }
      kontrol.update();
      cizici.render(sahne, kamera);
    }
    // Yalnızca ekranda görünürken çiz (performans)
    new IntersectionObserver(([g]) => cizici.setAnimationLoop(g.isIntersecting ? ciz : null)).observe(kutu);
  } catch {
    kutu.textContent = "Bu cihazda 3D görüntü açılamadı. Üstteki 2D hücreyi kullanabilirsin.";
  }

export {};
