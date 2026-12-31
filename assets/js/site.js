(() => {
  "use strict";

  /* Sayfanın dili. İngilizce sayfalar en/ klasöründedir */
  const EN = document.documentElement.lang === "en";
  const KOK = EN ? "../" : "";
  const y = (tr, en) => (EN ? en : tr);
  const TUR = { Konut: "Residential", Ticari: "Commercial", Konsept: "Concept" };
  const tur = (k) => (EN && TUR[k]) || k;

  const govde = document.body;
  const $ = (s, k = document) => k.querySelector(s);
  /* Üst alan ve mobil menü */
  const ust = $(".ust");
  const dugme = $(".menu-dugme");
  const geriKalan = document.querySelectorAll("main, .alt");

  function menu(acik) {
    govde.classList.toggle("menu-acik", acik);
    dugme.setAttribute("aria-expanded", String(acik));
    dugme.textContent = acik ? y("Kapat", "Close") : y("Menü", "Menu");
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

  /* Projeler */
  const liste = (window.PROJELER || []).map((p) => (EN && p.en ? { ...p, ...p.en, galeri: p.galeri.map((g, i) => ({ ...g, aciklama: p.en.gorseller[i] || "" })) } : p));
  const KATEGORILER = ["Konut", "Ticari", "Konsept"];
  const oge = (ad, ozellik = {}, ...cocuk) => {
    const e = Object.assign(document.createElement(ad), ozellik);
    e.append(...cocuk);
    return e;
  };
  const gorsel = (g, sizes, ozellik = {}) => {
    const buyukEn = g.en, kucukEn = Math.round(g.en * 900 / Math.max(g.en, g.boy));
    return oge("img", { ...ozellik, alt: g.aciklama || "", width: g.en, height: g.boy, decoding: "async", sizes,
      srcset: g.kucuk ? `${KOK}${g.kucuk} ${kucukEn}w, ${KOK}${g.dosya} ${buyukEn}w` : "", src: KOK + g.dosya });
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
        oge("div", { className: "kart-yazi" }, oge("h3", { textContent: p.ad }), oge("p", { textContent: tur(p.kategori) }))));
      li.style.setProperty("--oran", g.en / g.boy);
      return { p, li, oran };
    });
    izgara.append(...kartlar.map((k) => k.li));
    const goster = (kategori) => {
      kartlar.forEach(({ p, li }) => { li.hidden = Boolean(kategori) && p.kategori !== kategori; });
      suzgec.querySelectorAll("button").forEach((d) => d.setAttribute("aria-pressed", String(d.dataset.kategori === kategori)));
    };
    ["", ...KATEGORILER.filter((k) => liste.some((p) => p.kategori === k))].forEach((k) => {
      const d = oge("button", { type: "button", textContent: k ? tur(k) : y("Tümü", "All") });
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

  /* Animasyonlar: videolar sırayla ve sessiz oynar, bölüm ekrandan çıkınca durur */
  const animasyonlu = liste.filter((p) => p.animasyon).sort((a, b) => a.animasyon.sira - b.animasyon.sira);
  const anlat = (p) => y(p.animasyon.aciklama, p.animasyon.aciklamaEn);
  const bolum = $(".animasyon");
  if (bolum && animasyonlu.length) (() => {
    const kucukEkran = matchMedia("(max-width: 800px)").matches;
    const sakin = matchMedia("(prefers-reduced-motion: reduce)").matches || Boolean(navigator.connection && navigator.connection.saveData);
    let simdi = 0, ekranda = false, durduruldu = sakin, sessiz = true;
    const parcalar = animasyonlu.map((p, i) => {
      const a = p.animasyon;
      const video = oge("video", { muted: true, playsInline: true, preload: "none", width: a.en, height: a.boy });
      video.setAttribute("playsinline", "");
      video.setAttribute("aria-label", `${p.ad}: ${anlat(p)}`);
      const cerceve = oge("div", { className: "kare" }, video);
      const cizgi = oge("i");
      const sec = oge("button", { type: "button" }, oge("strong", { textContent: p.ad }), oge("span", { textContent: anlat(p) }), cizgi);
      sec.addEventListener("click", () => { durduruldu = false; gec(i); });
      video.addEventListener("timeupdate", () => { if (i === simdi && video.duration) cizgi.style.transform = `scaleX(${video.currentTime / video.duration})`; });
      video.addEventListener("ended", () => { if (i === simdi) gec((i + 1) % parcalar.length); });
      video.addEventListener("click", () => { durduruldu = !durduruldu; uygula(); });
      return { p, a, video, cerceve, cizgi, sec, yuklendi: false };
    });
    /* Video ve kapak yalnızca sırası gelince indirilir */
    const yukle = (x) => {
      if (x.yuklendi) return;
      x.yuklendi = true;
      x.video.poster = KOK + x.a.kapak;
      x.cerceve.style.setProperty("--kapak", `url("${new URL(KOK + x.a.kapak, location.href).href}")`);
      x.video.src = KOK + ((kucukEkran && x.a.kucuk) || x.a.dosya);
    };
    const oynat = oge("button", { type: "button" });
    const ses = oge("button", { type: "button" });
    const incele = oge("a");
    function uygula() {
      const x = parcalar[simdi];
      const oynasin = ekranda && !durduruldu;
      parcalar.forEach((d) => { d.video.muted = sessiz; if (d !== x) d.video.pause(); });
      if (oynasin) {
        yukle(x);
        const s = x.video.play();
        /* Tarayıcı sesli oynatmaya izin vermezse sessiz sürdür, ona da izin yoksa durdur */
        if (s) s.catch((h) => {
          if (h.name !== "NotAllowedError" || x !== parcalar[simdi]) return;
          if (sessiz) durduruldu = true; else sessiz = true;
          uygula();
        });
      } else x.video.pause();
      oynat.textContent = durduruldu ? y("Oynat", "Play") : y("Durdur", "Pause");
      ses.textContent = sessiz ? y("Sesi aç", "Sound on") : y("Sesi kapat", "Sound off");
    }
    function gec(i) {
      simdi = i;
      const x = parcalar[i];
      yukle(x);
      x.video.currentTime = 0;
      parcalar.forEach((d) => {
        const acik = d === x;
        d.cerceve.classList.toggle("acik", acik);
        d.video.inert = !acik;
        d.cizgi.style.transform = "scaleX(0)";
        if (acik) d.sec.setAttribute("aria-current", "true"); else d.sec.removeAttribute("aria-current");
      });
      incele.href = baglanti(x.p);
      incele.textContent = y("Projeyi inceleyin", "View the project");
      incele.setAttribute("aria-label", `${incele.textContent}: ${x.p.ad}`);
      uygula();
    }
    oynat.addEventListener("click", () => { durduruldu = !durduruldu; uygula(); });
    ses.addEventListener("click", () => { sessiz = !sessiz; if (!sessiz) durduruldu = false; uygula(); });
    $(".sahne", bolum).append(...parcalar.map((x) => x.cerceve));
    $("ol", bolum).append(...parcalar.map((x) => oge("li", {}, x.sec)));
    $(".animasyon-alt", bolum).append(oynat, ses, incele);
    bolum.hidden = false;
    let basladi = false;
    new IntersectionObserver(([k]) => {
      if (k.isIntersecting && !basladi) { basladi = true; gec(0); }
    }, { rootMargin: "600px 0px" }).observe(bolum);
    new IntersectionObserver(([k]) => { ekranda = k.isIntersecting; if (basladi) uygula(); }, { threshold: 0.35 }).observe($(".sahne", bolum));
    document.addEventListener("visibilitychange", () => { if (!document.hidden && basladi) uygula(); });
    ustGuncelle();
  })();

  /* Proje sayfası */
  const proje = $("#proje");
  if (proje) (() => {
    document.querySelectorAll(".dil a").forEach((a) => { a.search = location.search; });
    const sira = liste.findIndex((p) => p.kod === new URLSearchParams(location.search).get("proje"));
    if (sira < 0) { $(".proje-yok").hidden = false; return; }
    const p = liste[sira];
    const resimler = p.galeri;
    document.title = `${p.ad} | Zenno Design Studio`;
    $('meta[name="description"]').content = `${p.ad}, ${p.altbaslik}. ${p.metin[0] || ""}`;

    const kunye = oge("dl");
    [[y("Tür", "Type"), tur(p.kategori)], [y("Konum", "Location"), p.yer], [y("Yıl", "Year"), p.yil], [y("Görseller", "Images"), y("3D görselleştirme", "3D visualisation")]].forEach(([a, d]) => {
      if (d) kunye.append(oge("dt", { textContent: a }), oge("dd", { textContent: d }));
    });
    const buton = (i, sizes, ozellik) => {
      const g = resimler[i];
      const d = oge("button", { type: "button", className: "gorsel-dugme" }, gorsel(g, sizes, ozellik));
      d.setAttribute("aria-label", `${y("Büyüt", "Enlarge")}: ${g.aciklama}`);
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
      proje.append(oge("a", { className: "sonraki", href: baglanti(n) }, y("Sonraki proje", "Next project"), oge("strong", { textContent: n.ad })));
    }

    const kutu = $(".buyutec");
    const resim = $("img", kutu);
    const sayac = $(".sayac");
    let simdi = 0, donus = null, basX = null;
    const git = (i) => {
      simdi = (i + resimler.length) % resimler.length;
      resim.src = KOK + resimler[simdi].dosya;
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

  /* Bağlantı bir soruya gidiyorsa cevabını aç */
  const soruAc = () => {
    const hedef = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (hedef && hedef.tagName === "DETAILS") hedef.open = true;
  };
  soruAc();
  addEventListener("hashchange", soruAc);

  /* Sitede arama: projeler projeler.js dosyasından, diğer içerik ana sayfanın kendi metninden okunur */
  const araDugme = $(".ara");
  if (araDugme) (() => {
    const anaSayfa = Boolean($("#hizmetler"));
    /* Büyük küçük harf ve Türkçe karakter farkını yok say: "ic mimari", "İç Mimari" ile eşleşir */
    const sade = (m) => ` ${m.toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim()}`;
    const kayit = (grup, baslik, metin, href) => ({ grup, baslik, metin, href, b: sade(baslik), m: sade(`${grup} ${baslik} ${metin}`) });
    const projeKayit = liste.map((p) => kayit(y("Proje", "Project"), p.ad, `${p.altbaslik}. ${p.metin.join(" ")} ${tur(p.kategori)}`, baglanti(p)));
    const animasyonKayit = animasyonlu.map((p) => kayit(y("Animasyon", "Animation"), p.ad, anlat(p), `${anaSayfa ? "" : "index.html"}#animasyonlar`));
    const yazi = (e) => (e ? e.textContent.replace(/\s+/g, " ").trim() : "");
    const sayfaKayit = (d) => {
      const yol = anaSayfa ? "" : "index.html";
      const topla = (secici, grup, bas) => [...d.querySelectorAll(secici)].map((e) =>
        kayit(grup, yazi($(bas, e)), [...e.querySelectorAll("p")].map(yazi).join(" "), `${yol}#${e.id}`));
      return [
        ...topla(".hizmet-liste li", y("Hizmet", "Service"), "h3"),
        ...topla(".surec li", yazi($("#surec-baslik", d)), "h3"),
        ...topla(".sorular details", y("Soru", "Question"), "summary"),
        ...[...d.querySelectorAll(".hakkimizda h3")].map((h) => kayit(yazi($("#hakkimizda-baslik", d)), yazi(h), yazi(h.nextElementSibling), `${yol}#hakkimizda`)),
        kayit(y("İletişim", "Contact"), yazi($("#iletisim-baslik", d)), [...d.querySelectorAll("#iletisim address p, .cagri a, .takip h2, .takip a")].map((e) => e.getAttribute("aria-label") || yazi(e)).join(", "), `${yol}#iletisim`)
      ];
    };

    let kayitlar = null;
    async function hazirla() {
      if (kayitlar) return;
      const hazirKayit = [...projeKayit, ...animasyonKayit];
      kayitlar = hazirKayit;
      if (anaSayfa) { kayitlar = [...hazirKayit, ...sayfaKayit(document)]; return; }
      try {
        const c = await fetch("index.html");
        if (c.ok) kayitlar = [...hazirKayit, ...sayfaKayit(new DOMParser().parseFromString(await c.text(), "text/html"))];
        ara();
      } catch { /* Dosya çift tıklanarak açıldıysa yalnızca projelerde aranır */ }
    }

    const alan = oge("input", { type: "search", id: "arama-alani", autocomplete: "off", placeholder: y("Proje, hizmet veya soru", "Project, service or question") });
    const durum = oge("p", { className: "arama-durum" });
    durum.setAttribute("role", "status");
    const sonuc = oge("ul", { className: "arama-sonuc" });
    const kapat = oge("button", { type: "button", className: "arama-kapat", textContent: y("Kapat", "Close") });
    const etiket = oge("label", { className: "gizli", htmlFor: "arama-alani", textContent: y("Sitede ara", "Search the site") });
    const formu = oge("form", {}, etiket, alan, kapat);
    formu.setAttribute("role", "search");
    const kutu = oge("dialog", { className: "arama" }, oge("div", {}, formu, durum, sonuc));
    kutu.setAttribute("aria-label", y("Sitede ara", "Search the site"));
    govde.append(kutu);

    function ara() {
      const kelimeler = sade(alan.value).trim().split(" ").filter(Boolean);
      const bulunan = kelimeler.length ? kayitlar.filter((k) => kelimeler.every((s) => k.m.includes(` ${s}`))) : [];
      const baslikta = (k) => kelimeler.every((s) => k.b.includes(` ${s}`));
      bulunan.sort((a, b) => baslikta(b) - baslikta(a));
      sonuc.replaceChildren(...bulunan.map((k) => oge("li", {}, oge("a", { href: k.href },
        oge("span", { className: "arama-grup", textContent: k.grup }), oge("strong", { textContent: k.baslik }), oge("span", { className: "arama-metin", textContent: k.metin })))));
      const n = bulunan.length;
      durum.textContent = !kelimeler.length ? "" : n ? y(`${n} sonuç`, `${n} result${n > 1 ? "s" : ""}`)
        : y("Sonuç bulunamadı. Başka bir kelime deneyin.", "No results found. Try another word.");
    }
    araDugme.addEventListener("click", () => {
      menu(false);
      hazirla();
      kutu.showModal();
      alan.select();
    });
    alan.addEventListener("input", ara);
    formu.addEventListener("submit", (e) => { e.preventDefault(); const ilk = $("a", sonuc); if (ilk) ilk.click(); });
    kapat.addEventListener("click", () => kutu.close());
    kutu.addEventListener("click", (e) => {
      if (e.target === kutu) kutu.close();
      if (e.target.closest("a")) { kutu.close(); setTimeout(soruAc); }
    });
  })();

  /* Aşağıya Kaydır: ilk ekrandaki buton görünmez olunca sayfanın kenarında devam eder */
  (() => {
    const ilk = $(".asagi");
    const ok = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M6 15l6 6 6-6"/></svg>';
    const halka = oge("span", { innerHTML: ok });
    halka.setAttribute("aria-hidden", "true");
    const kaydir = oge("button", { type: "button", className: "kaydir" }, oge("b", { textContent: y("Aşağıya Kaydır", "Scroll Down") }), halka);
    govde.append(kaydir);
    const duraklar = () => document.querySelectorAll("main > section, .galeri, .sonraki, .alt");
    const kalan = () => document.documentElement.scrollHeight - innerHeight - scrollY;
    function guncelle() {
      const r = ilk && ilk.getBoundingClientRect();
      const ilkGorunur = r && r.bottom > ust.offsetHeight && r.top < innerHeight;
      kaydir.classList.toggle("acik", !ilkGorunur && kalan() > 8);
      const k = halka.getBoundingClientRect(), orta = k.top + k.height / 2;
      kaydir.classList.toggle("koyu", [...document.querySelectorAll(".animasyon, .surec, .alt")].some((b) => {
        const s = b.getBoundingClientRect();
        return s.top <= orta && s.bottom >= orta;
      }));
    }
    /* Sonraki bölüme gider; bölüm ekrandan uzunsa hiçbir yeri atlamamak için bir ekran iner */
    kaydir.addEventListener("click", () => {
      const pay = ust.offsetHeight;
      const ekran = (innerHeight - pay) * 0.9;
      const uzaklik = [...duraklar()].map((b) => b.getBoundingClientRect().top - pay).find((u) => u > 8);
      scrollBy({ top: Math.min(uzaklik || ekran, ekran) });
    });
    let sirada = false;
    const planla = () => {
      if (sirada) return;
      sirada = true;
      requestAnimationFrame(() => { sirada = false; guncelle(); });
    };
    addEventListener("scroll", planla, { passive: true });
    addEventListener("resize", planla);
    addEventListener("load", planla);
    new ResizeObserver(planla).observe(govde);
  })();

  /* İletişim formu: ziyaretçinin e-posta uygulamasında hazır bir ileti açar */
  const form = $("#iletisim-formu");
  if (form) {
    const kural = {
      ad: (v) => (v ? "" : y("Adınızı yazın.", "Enter your name.")),
      eposta: (v) => (/^\S+@\S+\.\S+$/.test(v) ? "" : y("Geçerli bir e-posta adresi yazın.", "Enter a valid email address.")),
      mesaj: (v) => (v ? "" : y("Mesajınızı yazın.", "Enter your message."))
    };
    const denetle = (ad) => {
      const alan = form.elements[ad];
      const hata = kural[ad](alan.value.trim());
      alan.setAttribute("aria-invalid", String(Boolean(hata)));
      $(`#${ad}-hata`).textContent = hata;
      return !hata;
    };
    form.noValidate = true;

    /* Teklif ve ön görüşme düğmeleri: konuyu ve ilk cümleyi forma yazar */
    let konuBasi = y("Proje görüşmesi", "Project enquiry");
    let hazir = "";
    document.querySelectorAll(".cagri a").forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault();
      konuBasi = a.dataset.konu;
      const mesaj = form.elements.mesaj;
      if (!mesaj.value.trim() || mesaj.value === hazir) {
        mesaj.value = hazir = a.dataset.mesaj;
        if (mesaj.getAttribute("aria-invalid") === "true") denetle("mesaj");
      }
      const alan = ["ad", "eposta"].map((ad) => form.elements[ad]).find((x) => !x.value.trim()) || mesaj;
      alan.focus({ preventScroll: true });
      alan.scrollIntoView({ block: "nearest" });
    }));
    Object.keys(kural).forEach((ad) => form.elements[ad].addEventListener("input", () => {
      if (form.elements[ad].getAttribute("aria-invalid") === "true") denetle(ad);
    }));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const yanlis = Object.keys(kural).filter((ad) => !denetle(ad));
      if (yanlis.length) { form.elements[yanlis[0]].focus(); return; }
      const d = Object.fromEntries(new FormData(form));
      const konu = `${konuBasi}: ${d.ad.trim()}`;
      const ileti = `${d.mesaj.trim()}\n\n${y("Ad soyad", "Name")}: ${d.ad.trim()}\n${y("E-posta", "Email")}: ${d.eposta.trim()}${d.tur ? `\n${y("Proje türü", "Project type")}: ${d.tur}` : ""}`;
      $("#form-durum").textContent = y("E-posta uygulamanız açılıyor. Açılmazsa zennodesignstudio@gmail.com adresine yazabilirsiniz.", "Your email app is opening. If it does not, write to zennodesignstudio@gmail.com.");
      location.href = `mailto:zennodesignstudio@gmail.com?subject=${encodeURIComponent(konu)}&body=${encodeURIComponent(ileti)}`;
    });
  }
})();
