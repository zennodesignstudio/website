(() => {
  "use strict";

  const govde = document.body;
  const $ = (s, k = document) => k.querySelector(s);
  const sakin = matchMedia("(prefers-reduced-motion: reduce)");

  /* Üst alan ve mobil menü */
  const ust = $(".ust");
  const dugme = $(".menu-dugme");
  const geriKalan = document.querySelectorAll("main, .alt");

  function menu(acik) {
    govde.classList.toggle("menu-acik", acik);
    dugme.setAttribute("aria-expanded", String(acik));
    dugme.textContent = acik ? "Kapat" : "Menü";
    geriKalan.forEach((e) => { e.inert = acik; });
  }
  dugme.addEventListener("click", () => menu(dugme.getAttribute("aria-expanded") !== "true"));
  $(".menu").addEventListener("click", (e) => { if (e.target.closest("a")) menu(false); });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && govde.classList.contains("menu-acik")) { menu(false); dugme.focus(); }
  });
  matchMedia("(min-width: 801px)").addEventListener("change", () => menu(false));

  /* Menüde bulunulan bölümü işaretle */
  const baglar = [...document.querySelectorAll('.menu a[href^="#"]')];
  const bolumler = baglar.map((a) => $(a.getAttribute("href")));
  function ustGuncelle() {
    ust.classList.toggle("dolu", scrollY > 8);
    const sinir = innerHeight * 0.4;
    let secili = -1;
    bolumler.forEach((b, i) => { if (b.getBoundingClientRect().top <= sinir) secili = i; });
    baglar.forEach((a, i) => { if (i === secili) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
  }
  let bekliyor = false;
  const iste = () => {
    if (bekliyor) return;
    bekliyor = true;
    requestAnimationFrame(() => { bekliyor = false; ustGuncelle(); });
  };
  ustGuncelle();
  addEventListener("scroll", iste, { passive: true });
  addEventListener("resize", iste);

  /* Hakkımızda: logo cephenin arkasından yükselir */
  const cephe = $(".cephe");
  if (cephe && !sakin.matches && "IntersectionObserver" in window) {
    document.documentElement.classList.add("hareketli");
    const gozcu = new IntersectionObserver(([g]) => {
      if (g.isIntersecting) { cephe.classList.add("gorundu"); gozcu.disconnect(); }
    }, { threshold: 0.35 });
    gozcu.observe(cephe);
  }

  /* Projeler */
  const liste = window.PROJELER || [];
  const KATEGORILER = ["Konut", "Ticari", "Konsept"];
  const oge = (ad, ozellik = {}, ...cocuk) => {
    const e = Object.assign(document.createElement(ad), ozellik);
    e.append(...cocuk);
    return e;
  };
  const gorsel = (g, sizes, ozellik = {}) => {
    const buyukEn = g.en, kucukEn = Math.round(g.en * 900 / Math.max(g.en, g.boy));
    return oge("img", { ...ozellik, alt: g.aciklama || "", width: g.en, height: g.boy, decoding: "async", sizes,
      srcset: g.kucuk ? `${g.kucuk} ${kucukEn}w, ${g.dosya} ${buyukEn}w` : "", src: g.dosya });
  };
  const baglanti = (p) => `proje.html?proje=${encodeURIComponent(p.kod)}`;

  const izgara = $("#proje-liste");
  if (izgara && liste.length) {
    const suzgec = $(".suzgec");
    const gorunumler = document.querySelectorAll("[data-sutun]");
    let sutun = "4";
    const boyut = (oran) => `(max-width: 800px) ${Math.round(50 * oran)}vw, ${Math.round((sutun === "2" ? 46 : 23) * oran)}vw`;
    const kartlar = liste.map((p) => {
      const g = p.galeri[0], oran = Math.min(1, g.en / g.boy);
      const li = oge("li", {}, oge("a", { className: "kart", href: baglanti(p) },
        gorsel({ ...g, aciklama: "" }, boyut(oran), { loading: "lazy" }),
        oge("div", { className: "kart-yazi" }, oge("h3", { textContent: p.ad }), oge("p", { textContent: p.kategori }))));
      li.style.setProperty("--oran", g.en / g.boy);
      return { p, li, oran };
    });
    izgara.append(...kartlar.map((k) => k.li));
    const goster = (kategori) => {
      kartlar.forEach(({ p, li }) => { li.hidden = Boolean(kategori) && p.kategori !== kategori; });
      suzgec.querySelectorAll("button").forEach((d) => d.setAttribute("aria-pressed", String(d.dataset.kategori === kategori)));
    };
    ["", ...KATEGORILER.filter((k) => liste.some((p) => p.kategori === k))].forEach((k) => {
      const d = oge("button", { type: "button", textContent: k || "Tümü" });
      d.dataset.kategori = k;
      d.addEventListener("click", () => goster(k));
      suzgec.append(d);
    });
    gorunumler.forEach((d) => d.addEventListener("click", () => {
      sutun = d.dataset.sutun;
      izgara.classList.toggle("iki", sutun === "2");
      gorunumler.forEach((x) => x.setAttribute("aria-pressed", String(x === d)));
      kartlar.forEach(({ li, oran }) => { $("img", li).sizes = boyut(oran); });
    }));
    goster("");
    $(".arac").hidden = false;
  }

  /* Proje sayfası */
  const proje = $("#proje");
  if (proje) (() => {
    const sira = liste.findIndex((p) => p.kod === new URLSearchParams(location.search).get("proje"));
    if (sira < 0) { $(".proje-yok").hidden = false; return; }
    const p = liste[sira];
    const resimler = p.galeri;
    document.title = `${p.ad} | Zenno Design Studio`;
    $('meta[name="description"]').content = `${p.ad}, ${p.altbaslik}. ${p.metin[0] || ""}`;

    const kunye = oge("dl");
    [["Tür", p.kategori], ["Konum", p.yer], ["Yıl", p.yil], ["Görseller", "3D görselleştirme"]].forEach(([a, d]) => {
      if (d) kunye.append(oge("dt", { textContent: a }), oge("dd", { textContent: d }));
    });
    const buton = (i, sizes, ozellik) => {
      const g = resimler[i];
      const d = oge("button", { type: "button", className: "gorsel-dugme" }, gorsel(g, sizes, ozellik));
      d.setAttribute("aria-label", `Büyüt: ${g.aciklama}`);
      d.style.setProperty("--oran", g.en / g.boy);
      d.addEventListener("click", () => buyut(i, d));
      return d;
    };
    proje.append(oge("div", { className: "proje-ust" },
      oge("div", { className: "proje-yazi" },
        oge("h1", { textContent: p.ad }),
        oge("p", { className: "proje-tur", textContent: p.altbaslik }),
        oge("div", { className: "proje-metin" }, ...p.metin.map((m) => oge("p", { textContent: m }))),
        kunye),
      oge("div", { className: "proje-kapak" }, buton(0, "(max-width: 800px) 100vw, 57vw", { fetchPriority: "high" }))));

    /* Kalan görseller ikişerli satırlar; sayı tekse son satır üçlü */
    const galeri = oge("div", { className: "galeri" });
    for (let i = 1; i < resimler.length;) {
      const kalan = resimler.length - i;
      const adet = kalan === 3 ? 3 : Math.min(2, kalan);
      const satir = oge("div", { className: "galeri-satir" });
      for (let k = 0; k < adet; k++, i++) satir.append(buton(i, `(max-width: 800px) 100vw, ${Math.round(92 / adet)}vw`, { loading: "lazy" }));
      galeri.append(satir);
    }
    if (resimler.length > 1) proje.append(galeri);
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
  })();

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
