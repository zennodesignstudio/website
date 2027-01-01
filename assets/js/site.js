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
  const acilis = $(".giris"), temaRengi = $('meta[name="theme-color"]');
  function ustGuncelle() {
    ust.classList.toggle("dolu", scrollY > 8);
    if (acilis) {
      const uzerinde = acilis.getBoundingClientRect().bottom > ust.offsetHeight * 1.9;
      ust.classList.toggle("render-ustu", uzerinde);
      temaRengi.content = uzerinde ? "#372d2b" : "#f7ebdd";
    }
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

  /* Giriş: kaydırdıkça renderın içine ilerle, sonunda sayfa Projeler'e kayar */
  const giris = $(".giris");
  if (giris && !matchMedia("(prefers-reduced-motion: reduce)").matches) (() => {
    const gorseli = $(".giris-gorsel", giris), sabit = $(".giris-sabit", giris);
    const YAKIN = 2.3;
    let su = -1, kare = 0;
    const hedef = () => Math.min(1, Math.max(0, -giris.getBoundingClientRect().top / (giris.offsetHeight - sabit.offsetHeight)));
    function ilerle() {
      kare = 0;
      const h = hedef();
      su = su < 0 || Math.abs(h - su) < 0.0005 ? h : su + (h - su) * 0.16;
      /* Üstel büyüme, hız hep aynı hissedilsin diye */
      gorseli.style.transform = `scale(${YAKIN ** su})`;
      giris.style.setProperty("--git", Math.min(1, su * 4).toFixed(3));
      giris.classList.toggle("icerde", su > 0.26);
      if (su !== h) kare = requestAnimationFrame(ilerle);
    }
    const planla = () => { if (!kare) kare = requestAnimationFrame(ilerle); };
    ilerle();
    addEventListener("scroll", planla, { passive: true });
    addEventListener("resize", planla);

    /* Düğme yolculuğu kendisi yapar; ziyaretçi araya girerse durur */
    $(".asagi", giris).addEventListener("click", (e) => {
      e.preventDefault();
      const bas = scrollY, son = scrollY + $("#projeler").getBoundingClientRect().top - ust.offsetHeight;
      const sure = 1200 + 2600 * (1 - hedef());
      let t0 = 0, dur = false;
      const kes = () => { dur = true; };
      const olaylar = ["wheel", "touchstart", "keydown", "pointerdown"];
      olaylar.forEach((o) => addEventListener(o, kes, { passive: true }));
      requestAnimationFrame(function adim(t) {
        t0 = t0 || t;
        const k = Math.min(1, (t - t0) / sure);
        if (!dur) scrollTo({ top: bas + (son - bas) * (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2), behavior: "instant" });
        if (k < 1 && !dur) requestAnimationFrame(adim);
        else olaylar.forEach((o) => removeEventListener(o, kes));
      });
    });
  })();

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
        oge("div", { className: "kart-yazi" }, oge("h3", { textContent: p.ad }), oge("p", { textContent: tur(p.kategori) + (p.tur ? y(", 360 tur", ", 360 tour") : "") }))));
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

  /* 360 tur: eş dikdörtgen görseller WebGL ile çizilir, kütüphane kullanılmaz */
  function turKur(p) {
    const t = p.tur, n = t.noktalar;
    const ad = (x) => y(x.ad, x.adEn);
    const RAD = Math.PI / 180, sinirla = (v, a, b) => Math.min(b, Math.max(a, v));
    const sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tuval = oge("canvas", { tabIndex: 0 });
    tuval.setAttribute("role", "application");
    tuval.setAttribute("aria-label", y(`${p.ad} 360 tur. Çevreye bakmak için ok tuşlarını, yakınlaşmak için artı ve eksi tuşlarını kullanın.`, `${p.ad} 360 tour. Use the arrow keys to look around and plus or minus to zoom.`));
    const kapak = oge("img", { src: KOK + t.kapak, alt: "", width: 1600, height: 900, loading: "lazy" });
    const isaret = oge("button", { type: "button", className: "tur-isaret", hidden: true }, oge("i"));
    const sahne = oge("div", { className: "tur-sahne" }, kapak, tuval, isaret);
    const secenek = n.map((x, i) => oge("button", { type: "button", textContent: ad(x), onclick: () => gec(i) }));
    const dugmeYap = (yazi, etiket, is) => {
      const d = oge("button", { type: "button", textContent: yazi, onclick: is });
      if (etiket) d.setAttribute("aria-label", etiket);
      return d;
    };
    const tam = dugmeYap(y("Tam ekran", "Full screen"), "", () => tamEkran(!bolge.classList.contains("tam")));
    const durum = oge("p", { className: "tur-durum" });
    durum.setAttribute("role", "status");
    const noktaKutusu = oge("div", { className: "tur-noktalar" }, ...secenek);
    noktaKutusu.setAttribute("role", "group");
    noktaKutusu.setAttribute("aria-label", y("Bakış noktası", "Viewpoint"));
    const bolge = oge("section", { className: "tur", id: "tur" }, sahne,
      oge("div", { className: "tur-yan" },
        oge("h2", { id: "tur-baslik", textContent: y("360 Tur", "360 Tour") }),
        oge("p", { textContent: `${y(t.aciklama, t.aciklamaEn)}. ${y("Çevrenize bakmak için görseli sürükleyin.", "Drag the image to look around.")}` }),
        durum, noktaKutusu,
        oge("div", { className: "tur-arac" },
          dugmeYap("−", y("Uzaklaş", "Zoom out"), () => yakinlas(1.15)), dugmeYap("+", y("Yakınlaş", "Zoom in"), () => yakinlas(1 / 1.15)), tam)));
    bolge.setAttribute("aria-labelledby", "tur-baslik");

    let gl, yer, doku = [], simdi = 0, onceki = 0, karisim = 1, hazir = false, istek = 0, son = 0;
    let yon = n[0].bakis[0], egim = n[0].bakis[1], aci = 95, eskiKay = 0, eskiEgim = 0, hizX = 0, hizY = 0, giris = null;
    const resimler = [];

    const SEKIL = "attribute vec2 k;varying vec2 q;void main(){q=k;gl_Position=vec4(k,0.,1.);}";
    const BOYA = `precision highp float;varying vec2 q;uniform sampler2D a,b;uniform vec2 o,d;uniform vec3 g;uniform float m;
      const float P=3.14159265359;
      vec3 al(sampler2D s,vec3 r,float n){return texture2D(s,vec2(fract((atan(r.x,r.z)-n)/(2.*P)+.5),.5-asin(clamp(r.y,-1.,1.))/P)).rgb;}
      vec3 don(float e){vec3 r=normalize(vec3(q*o,1.));float c=cos(e),s=sin(e);r=vec3(r.x,r.y*c+r.z*s,r.z*c-r.y*s);
      c=cos(g.x);s=sin(g.x);return vec3(r.x*c+r.z*s,r.y,r.z*c-r.x*s);}
      void main(){gl_FragColor=vec4(mix(al(a,don(g.z),d.x),al(b,don(g.y),d.y),m),1.);}`;
    function hazirla() {
      gl = tuval.getContext("webgl", { alpha: false, antialias: false });
      if (!gl) throw new Error("WebGL");
      const pr = gl.createProgram();
      [[gl.VERTEX_SHADER, SEKIL], [gl.FRAGMENT_SHADER, BOYA]].forEach(([tip, kod]) => {
        const s = gl.createShader(tip);
        gl.shaderSource(s, kod); gl.compileShader(s); gl.attachShader(pr, s);
      });
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("WebGL");
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const k = gl.getAttribLocation(pr, "k");
      gl.enableVertexAttribArray(k);
      gl.vertexAttribPointer(k, 2, gl.FLOAT, false, 0, 0);
      yer = Object.fromEntries(["a", "b", "o", "d", "g", "m"].map((u) => [u, gl.getUniformLocation(pr, u)]));
      doku = [];
    }
    function dokuYap(i) {
      if (doku[i]) return;
      const d = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, d);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, resimler[i]);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
      doku[i] = d;
    }
    const inen = [];
    const indir = (i) => inen[i] || (inen[i] = (async () => {
      const r = new Image();
      const kucuk = matchMedia("(max-width: 800px)").matches || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 5000;
      r.src = KOK + (kucuk ? n[i].kucuk : n[i].dosya);
      await r.decode();
      resimler[i] = r;
      dokuYap(i);
    })().catch((h) => { inen[i] = null; throw h; }));

    const odak = () => Math.max(sahne.clientWidth, sahne.clientHeight) / 2 / Math.tan(aci * RAD / 2);
    function ciz(zaman) {
      istek = 0;
      const gecen = Math.min(50, zaman - son || 16);
      son = zaman;
      if (giris) {
        const k = Math.min(1, (zaman - (giris.bas || (giris.bas = zaman))) / 4200);
        yon = giris.yon + 70 * (1 - k) ** 3;
        if (k === 1) giris = null;
      }
      if (Math.abs(hizX) + Math.abs(hizY) > 0.002 && !parmak.size) {
        yon += hizX * gecen; egim += hizY * gecen;
        const s = Math.exp(-gecen / 220); hizX *= s; hizY *= s;
      }
      if (karisim < 1) karisim = sakin ? 1 : Math.min(1, karisim + gecen / 800);
      egim = sinirla(egim, -85, 85);
      const w = sahne.clientWidth, h = sahne.clientHeight, dpr = Math.min(2, devicePixelRatio || 1), f = odak();
      const W = Math.round(w * dpr), H = Math.round(h * dpr);
      if (tuval.width !== W || tuval.height !== H) { tuval.width = W; tuval.height = H; }
      if (!hazir || gl.isContextLost()) return;
      gl.viewport(0, 0, W, H);
      [onceki, simdi].forEach((i, k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, doku[i]); });
      gl.uniform1i(yer.a, 0); gl.uniform1i(yer.b, 1);
      gl.uniform2f(yer.o, w / 2 / f, h / 2 / f);
      gl.uniform2f(yer.d, (n[onceki].yon + eskiKay) * RAD, n[simdi].yon * RAD);
      gl.uniform3f(yer.g, yon * RAD, egim * RAD, eskiEgim * RAD);
      gl.uniform1f(yer.m, karisim * karisim * (3 - 2 * karisim));
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      /* Zemindeki halka diğer noktayı gösterir */
      const [gy, ge] = n[simdi].gecis, fark = (gy - yon) * RAD, e = egim * RAD, c = Math.cos(ge * RAD);
      const x = c * Math.sin(fark), y1 = Math.sin(ge * RAD), z1 = c * Math.cos(fark);
      const yy = y1 * Math.cos(e) - z1 * Math.sin(e), z = z1 * Math.cos(e) + y1 * Math.sin(e);
      const px = w / 2 + x / z * f, py = h / 2 - yy / z * f;
      isaret.hidden = karisim < 1 || z < 0.1 || px < 32 || px > w - 32 || py < 32 || py > h - 32;
      isaret.style.transform = `translate(${px}px, ${py}px)`;
      if (giris || karisim < 1 || Math.abs(hizX) + Math.abs(hizY) > 0.002) iste360();
    }
    function iste360() { if (!istek) istek = requestAnimationFrame(ciz); }
    function dur() { giris = null; hizX = hizY = 0; }
    function yakinlas(k) { dur(); aci = sinirla(aci * k, 40, 110); iste360(); }

    function secili() {
      secenek.forEach((d, i) => d.setAttribute("aria-pressed", String(i === simdi)));
      isaret.setAttribute("aria-label", `${y("Şu noktaya geç", "Go to")}: ${ad(n[(simdi + 1) % n.length])}`);
    }
    async function gec(i) {
      if (i === simdi || !hazir) return;
      dur();
      if (!doku[i]) durum.textContent = y("Yükleniyor", "Loading");
      try { await indir(i); } catch { durum.textContent = y("Görsel yüklenemedi. Yeniden deneyin.", "The image could not be loaded. Try again."); return; }
      durum.textContent = "";
      if (i === simdi) return;
      eskiKay = n[i].bakis[0] - yon; eskiEgim = egim;
      [yon, egim] = n[i].bakis;
      onceki = simdi; simdi = i; karisim = 0; son = 0;
      secili(); iste360();
    }
    isaret.addEventListener("click", () => gec((simdi + 1) % n.length));

    /* Sürükleme, iki parmakla yakınlaşma */
    const parmak = new Map();
    let aralik = 0, sonOlay = 0;
    const uzaklik = () => { const [a, b] = [...parmak.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    tuval.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      dur();
      parmak.set(e.pointerId, { x: e.clientX, y: e.clientY });
      tuval.setPointerCapture(e.pointerId);
      if (parmak.size === 2) aralik = uzaklik();
      sonOlay = e.timeStamp;
    });
    tuval.addEventListener("pointermove", (e) => {
      const b = parmak.get(e.pointerId);
      if (!b) return;
      const dx = e.clientX - b.x, dy = e.clientY - b.y;
      b.x = e.clientX; b.y = e.clientY;
      if (parmak.size === 2) { const u = uzaklik(); if (u > 0) aci = sinirla(aci * aralik / u, 40, 110); aralik = u; }
      else {
        const k = 1 / odak() / RAD, sure = Math.max(4, e.timeStamp - sonOlay);
        yon -= dx * k; egim += dy * k;
        hizX = sinirla(hizX * 0.6 - dx * k / sure * 0.4, -0.18, 0.18); hizY = sinirla(hizY * 0.6 + dy * k / sure * 0.4, -0.1, 0.1);
      }
      sonOlay = e.timeStamp;
      iste360();
    });
    const birak = (e) => {
      if (!parmak.delete(e.pointerId)) return;
      if (sakin || e.timeStamp - sonOlay > 80) hizX = hizY = 0;
      son = 0; iste360();
    };
    ["pointerup", "pointercancel"].forEach((o) => tuval.addEventListener(o, birak));
    tuval.addEventListener("wheel", (e) => { if (bolge.classList.contains("tam")) { e.preventDefault(); yakinlas(Math.exp(e.deltaY * 0.001)); } }, { passive: false });
    tuval.addEventListener("keydown", (e) => {
      const o = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key];
      if (o) { dur(); yon += o[0]; egim += o[1]; iste360(); }
      else if (e.key === "+" || e.key === "=") yakinlas(1 / 1.15);
      else if (e.key === "-") yakinlas(1.15);
      else return;
      e.preventDefault();
    });

    /* Tam ekran: tarayıcı izin vermezse (iPhone) sayfanın tamamını kaplar */
    function tamEkran(ac) {
      bolge.classList.toggle("tam", ac);
      govde.classList.toggle("tur-acik", ac);
      tam.textContent = ac ? y("Kapat", "Close") : y("Tam ekran", "Full screen");
      [ust, $(".alt")].forEach((x) => { x.inert = ac; });
      if (ac && bolge.requestFullscreen) bolge.requestFullscreen().catch(() => {});
      else if (!ac && document.fullscreenElement) document.exitFullscreen();
    }
    document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && bolge.classList.contains("tam")) tamEkran(false); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && bolge.classList.contains("tam")) tamEkran(false); });

    /* WebGL yoksa ya da site dosyadan açıldıysa görsel düz hâliyle kaydırılır */
    function duz() {
      hazir = false;
      bolge.classList.add("duz");
      kapak.src = KOK + n[0].kucuk; kapak.width = 4096; kapak.height = 2048;
      kapak.alt = `${p.ad}: ${ad(n[0])}`;
    }
    let basladi = false;
    async function basla() {
      try {
        hazirla();
        await indir(0);
        hazir = true;
        bolge.classList.add("hazir");
        if (!sakin) giris = { yon: n[0].bakis[0] };
        iste360();
      } catch { duz(); return; }
      if (!(navigator.connection && navigator.connection.saveData)) indir(1).catch(() => {});
    }
    tuval.addEventListener("webglcontextlost", (e) => { e.preventDefault(); hazir = false; });
    tuval.addEventListener("webglcontextrestored", () => {
      try { hazirla(); resimler.forEach((r, i) => dokuYap(i)); hazir = true; iste360(); } catch { duz(); }
    });
    new IntersectionObserver(([k], g) => { if (k.isIntersecting && !basladi) { basladi = true; g.disconnect(); basla(); } }, { rootMargin: "200px 0px" }).observe(sahne);
    new ResizeObserver(() => { if (hazir) iste360(); }).observe(sahne);
    secili();
    return bolge;
  }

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
        kunye,
        ...(p.tur ? [oge("a", { className: "tur-git", href: "#tur", textContent: y("360 turu gezin", "Take the 360 tour") })] : [])),
      oge("div", { className: "proje-kapak" }, buton(0, "(max-width: 800px) 100vw, 57vw", { fetchPriority: "high" }))));

    if (p.tur) {
      const tur360 = turKur(p);
      proje.append(tur360);
      if (location.hash === "#tur") requestAnimationFrame(() => tur360.scrollIntoView());
    }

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
    const turKayit = liste.filter((p) => p.tur).map((p) => kayit(y("360 Tur", "360 Tour"), p.ad, y(p.tur.aciklama, p.tur.aciklamaEn), `${baglanti(p)}#tur`));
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
      const hazirKayit = [...projeKayit, ...turKayit, ...animasyonKayit];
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
    const duraklar = () => document.querySelectorAll("main > section, .tur, .galeri, .sonraki, .alt");
    const kalan = () => document.documentElement.scrollHeight - innerHeight - scrollY;
    function guncelle() {
      const r = ilk && ilk.getBoundingClientRect();
      const ilkGorunur = r && r.bottom > ust.offsetHeight && r.top < innerHeight;
      kaydir.classList.toggle("acik", !ilkGorunur && kalan() > 8);
      const k = halka.getBoundingClientRect(), orta = k.top + k.height / 2;
      kaydir.classList.toggle("koyu", [...document.querySelectorAll(".animasyon, .surec, .tur, .alt")].some((b) => {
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
