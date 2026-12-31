(() => {
  "use strict";

  const kok = document.documentElement;
  const govde = document.body;
  const $ = (s, k = document) => k.querySelector(s);
  const sinirla = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const aralik = (p, a, b) => { const t = sinirla((p - a) / (b - a)); return t * t * (3 - 2 * t); };
  const sakin = matchMedia("(prefers-reduced-motion: reduce)");

  /* Üst alan ve mobil menü */
  const ust = $(".ust");
  const dugme = $(".menu-dugme");
  const geriKalan = document.querySelectorAll("main, .alt");
  let sonY = scrollY;

  function menu(acik) {
    govde.classList.toggle("menu-acik", acik);
    dugme.setAttribute("aria-expanded", String(acik));
    dugme.setAttribute("aria-label", acik ? "Menüyü kapat" : "Menüyü aç");
    geriKalan.forEach((e) => { e.inert = acik; });
  }
  dugme.addEventListener("click", () => menu(dugme.getAttribute("aria-expanded") !== "true"));
  $(".menu").addEventListener("click", (e) => { if (e.target.closest("a")) menu(false); });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && govde.classList.contains("menu-acik")) { menu(false); dugme.focus(); }
  });
  matchMedia("(min-width: 801px)").addEventListener("change", () => menu(false));

  function ustGuncelle() {
    const y = scrollY;
    ust.classList.toggle("dolu", y > 40);
    if (Math.abs(y - sonY) > 6) {
      ust.classList.toggle("sakli", y > sonY && y > 120);
      sonY = y;
    }
  }

  /* Açılış: logodaki daire mekâna açılan pencereye dönüşür */
  const acilis = $(".acilis");
  const kure = $(".kure");
  let ac = null;

  if (acilis) {
    const MERKEZ = { x: 1655.35, y: 757, rx: 56.85, ry: 64.6 };
    const KUTU = { x: 205, y: 625, w: 1589 };
    const marka = $(".marka svg");
    const halka = $("#halka");
    const harfler = $("#harfler");
    const altYazi = $(".marka-alt");
    const mekan = $(".mekan");
    const cizim = $(".mekan svg");
    const hacim = $(".hacim");
    const isik = $(".isik");
    const soz = $(".soz");
    let o = {};

    const olc = () => {
      const s = $(".sahne").getBoundingClientRect();
      const m = marka.getBoundingClientRect();
      const k = m.width / KUTU.w;
      const mobil = s.width <= 800;
      const x0 = m.left - s.left + (MERKEZ.x - KUTU.x) * k;
      const y0 = m.top - s.top + (MERKEZ.y - KUTU.y) * k;
      const ilk = mobil ? (Math.min(s.width, s.height * 0.5) * 0.19) / (MERKEZ.rx * k) : 1;
      o = {
        w: s.width, h: s.height, k, x0, y0, ilk,
        bx: mobil ? s.width / 2 : x0,
        by: mobil ? Math.min(s.height * 0.36, m.top - s.top - 20) : y0,
        son: Math.max(ilk, (Math.hypot(s.width, s.height) / 2 / (MERKEZ.rx * k)) * 1.06)
      };
    };

    const ciz = () => {
      const p = sinirla(-acilis.getBoundingClientRect().top / (acilis.offsetHeight - o.h));
      const b = aralik(p, 0, 0.56);
      const olcek = o.ilk * Math.pow(o.son / o.ilk, b);
      const x = o.bx + (o.w / 2 - o.bx) * b;
      const y = o.by + (o.h / 2 - o.by) * b;
      const rx = MERKEZ.rx * o.k * olcek;
      const ry = MERKEZ.ry * o.k * olcek;
      const yakin = Math.max(0.3,
        Math.min(rx * 1.06, Math.max(x, o.w - x)) / (o.w / 2),
        Math.min(ry * 1.06, Math.max(y, o.h - y)) / (o.h / 2));

      mekan.style.clipPath = b >= 1 ? "none" : `ellipse(${rx * 1.06}px ${ry * 1.06}px at ${x}px ${y}px)`;
      cizim.style.transform = `translate(${x - o.w / 2}px, ${y - o.h / 2}px) scale(${yakin})`;
      halka.setAttribute("transform",
        `translate(${MERKEZ.x + (x - o.x0) / o.k} ${MERKEZ.y + (y - o.y0) / o.k}) scale(${olcek}) translate(${-MERKEZ.x} ${-MERKEZ.y})`);
      halka.style.visibility = b >= 1 ? "hidden" : "";
      const sol = 1 - aralik(p, 0.06, 0.26);
      harfler.style.opacity = altYazi.style.opacity = sol;
      hacim.style.opacity = aralik(p, 0.3, 0.54);
      isik.style.opacity = aralik(p, 0.52, 0.72);
      const s = aralik(p, 0.64, 0.8);
      soz.style.opacity = s;
      soz.style.visibility = s > 0.02 ? "visible" : "hidden";
      soz.style.transform = `translateY(${(1 - s) * 28}px)`;
    };

    const temizle = () => {
      halka.removeAttribute("transform");
      [mekan, cizim, halka, harfler, altYazi, hacim, isik, soz].forEach((e) => e.removeAttribute("style"));
    };

    ac = { olc, ciz, temizle };
  }

  function kureGuncelle() {
    const k = kure.parentElement.getBoundingClientRect();
    const p = sinirla((innerHeight - k.top) / (innerHeight + k.height));
    kure.style.transform = `translate(${(0.5 - p) * 70}%, ${p * 110}%)`;
  }

  let bekliyor = false;
  function kare() {
    bekliyor = false;
    ustGuncelle();
    if (sakin.matches) return;
    if (ac) ac.ciz();
    if (kure) kureGuncelle();
  }
  const iste = () => { if (!bekliyor) { bekliyor = true; requestAnimationFrame(kare); } };

  function kur() {
    kok.classList.toggle("hareketli", Boolean(ac) && !sakin.matches);
    if (ac) { if (sakin.matches) ac.temizle(); else ac.olc(); }
    if (kure && sakin.matches) kure.removeAttribute("style");
    iste();
  }
  kur();
  addEventListener("scroll", iste, { passive: true });
  addEventListener("resize", kur);
  sakin.addEventListener("change", kur);

  /* Projeler */
  const KATEGORILER = ["Konut", "Ticari", "Konsept"];
  const oge = (ad, ozellik = {}, ...cocuk) => {
    const e = Object.assign(document.createElement(ad), ozellik);
    e.append(...cocuk);
    return e;
  };
  const gorsel = (g, ozellik = {}) =>
    oge("img", { src: g.dosya, alt: g.aciklama || "", width: g.en || 1600, height: g.boy || 1200, decoding: "async", ...ozellik });
  const baglanti = (p) => `proje.html?proje=${encodeURIComponent(p.kod)}`;
  const projeleriAl = () =>
    fetch("projeler/projeler.json").then((r) => (r.ok ? r.json() : [])).catch(() => []);

  const izgara = $("#proje-liste");
  if (izgara) projeleriAl().then((liste) => {
    if (!liste.length) return;
    const suzgec = $(".suzgec");
    const goster = (kategori) => {
      izgara.replaceChildren(...liste
        .filter((p) => !kategori || p.kategori === kategori)
        .map((p) => oge("li", {}, oge("a", { className: "kart", href: baglanti(p) },
          oge("div", { className: "kart-gorsel" }, gorsel(p.kapak, { loading: "lazy" })),
          oge("h3", { textContent: p.ad }),
          oge("p", { textContent: [p.kategori, p.yer].filter(Boolean).join(", ") })))));
      suzgec.querySelectorAll("button").forEach((d) =>
        d.setAttribute("aria-pressed", String((d.dataset.kategori || "") === kategori)));
    };
    ["", ...KATEGORILER.filter((k) => liste.some((p) => p.kategori === k))].forEach((k) => {
      const d = oge("button", { type: "button", textContent: k || "Tümü" });
      d.dataset.kategori = k;
      d.addEventListener("click", () => goster(k));
      suzgec.append(d);
    });
    goster("");
    $(".bos").hidden = true;
    izgara.hidden = suzgec.hidden = false;
  });

  /* Proje sayfası */
  const proje = $("#proje");
  if (proje) projeleriAl().then((liste) => {
    const sira = liste.findIndex((p) => p.kod === new URLSearchParams(location.search).get("proje"));
    if (sira < 0) { $(".proje-yok").hidden = false; return; }
    const p = liste[sira];
    document.title = `${p.ad} | Zenno Design Studio`;
    const kunye = oge("dl");
    [["Kategori", p.kategori], ["Konum", p.yer], ["Yıl", p.yil]].forEach(([a, d]) => {
      if (d) kunye.append(oge("dt", { textContent: a }), oge("dd", { textContent: d }));
    });
    const galeri = oge("div", { className: "galeri" });
    const resimler = p.galeri || [];
    resimler.forEach((g, i) => {
      const d = oge("button", { type: "button", className: g.en > g.boy ? "genis" : "" }, gorsel(g, { loading: "lazy" }));
      d.setAttribute("aria-label", `Büyüt: ${g.aciklama || `${p.ad}, görsel ${i + 1}`}`);
      d.addEventListener("click", () => buyut(i, d));
      galeri.append(d);
    });
    proje.append(
      oge("h1", { textContent: p.ad }),
      oge("div", { className: "proje-giris" }, kunye,
        oge("div", { className: "proje-metin" }, ...(p.metin || []).map((m) => oge("p", { textContent: m })))),
      galeri);
    if (p.kapak) $(".proje-giris").before(gorsel(p.kapak, { className: "kapak", style: "margin-top:clamp(32px,5vw,80px)" }));
    if (liste.length > 1) {
      const n = liste[(sira + 1) % liste.length];
      proje.append(oge("a", { className: "sonraki", href: baglanti(n) }, "Sonraki proje", oge("strong", { textContent: n.ad })));
    }

    const kutu = $(".buyutec");
    const resim = $("img", kutu);
    const sayac = $(".sayac");
    let simdi = 0, donus = null, basX = null;
    const git = (i) => {
      simdi = (i + resimler.length) % resimler.length;
      resim.src = resimler[simdi].dosya;
      resim.alt = resimler[simdi].aciklama || "";
      sayac.textContent = `${simdi + 1} / ${resimler.length}`;
    };
    function buyut(i, kaynak) { donus = kaynak; git(i); kutu.showModal(); }
    $(".onceki-gorsel").addEventListener("click", () => git(simdi - 1));
    $(".sonraki-gorsel").addEventListener("click", () => git(simdi + 1));
    $(".kapat").addEventListener("click", () => kutu.close());
    kutu.addEventListener("close", () => donus && donus.focus());
    kutu.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") git(simdi - 1);
      if (e.key === "ArrowRight") git(simdi + 1);
    });
    resim.addEventListener("pointerdown", (e) => { basX = e.clientX; });
    resim.addEventListener("pointerup", (e) => {
      if (basX !== null && Math.abs(e.clientX - basX) > 48) git(simdi + (e.clientX < basX ? 1 : -1));
      basX = null;
    });
    resim.draggable = false;
  });

  /* İletişim formu: ziyaretçinin e-posta uygulamasında hazır bir ileti açar */
  const form = $("#iletisim-formu");
  if (form) {
    const kural = {
      ad: (v) => (v ? "" : "Adınızı yazın."),
      eposta: (v) => (/^\S+@\S+\.\S+$/.test(v) ? "" : "Geçerli bir e-posta adresi yazın."),
      mesaj: (v) => (v ? "" : "Mesajınızı yazın.")
    };
    const denetle = (ad) => {
      const alan = form.elements[ad];
      const hata = kural[ad](alan.value.trim());
      alan.setAttribute("aria-invalid", String(Boolean(hata)));
      $(`#${ad}-hata`).textContent = hata;
      return !hata;
    };
    form.noValidate = true;
    Object.keys(kural).forEach((ad) => form.elements[ad].addEventListener("input", () => {
      if (form.elements[ad].getAttribute("aria-invalid") === "true") denetle(ad);
    }));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const yanlis = Object.keys(kural).filter((ad) => !denetle(ad));
      if (yanlis.length) { form.elements[yanlis[0]].focus(); return; }
      const d = Object.fromEntries(new FormData(form));
      const konu = `Proje görüşmesi: ${d.ad.trim()}`;
      const ileti = `${d.mesaj.trim()}\n\nAd soyad: ${d.ad.trim()}\nE-posta: ${d.eposta.trim()}${d.tur ? `\nProje türü: ${d.tur}` : ""}`;
      $("#form-durum").textContent = "E-posta uygulamanız açılıyor. Açılmazsa zennodesignstudio@gmail.com adresine yazabilirsiniz.";
      location.href = `mailto:zennodesignstudio@gmail.com?subject=${encodeURIComponent(konu)}&body=${encodeURIComponent(ileti)}`;
    });
  }
})();
