// Önizleme kopyası: formlar gönderilmez, yerine ne olacağını anlatan bir pencere açılır.
// Renk teması şeritteki seçiciyle ya da panelde Ayarlar > Görünüm kaydedilince bu tarayıcıda değişir.
// Soru oyları ve canlı yayın sayacının saat yanıtı sunucu yerine bu tarayıcıda canlandırılır.
(() => {
  const ROOT = "/kb-onizleme-yez9kh";
  const THEMES = [{"id":"lacivert","name":"Lacivert","favicon":"/kb-onizleme-yez9kh/assets/img/favicon-lacivert-20c843e791.svg"},{"id":"adacayi","name":"Adaçayı","favicon":"/kb-onizleme-yez9kh/assets/img/favicon-adacayi-2a9c348042.svg"},{"id":"nane","name":"Nane","favicon":"/kb-onizleme-yez9kh/assets/img/favicon-nane-08fb671616.svg"},{"id":"gokyuzu","name":"Gökyüzü","favicon":"/kb-onizleme-yez9kh/assets/img/favicon-gokyuzu-97de0eff91.svg"},{"id":"lavanta","name":"Lavanta","favicon":"/kb-onizleme-yez9kh/assets/img/favicon-lavanta-ba84d56489.svg"},{"id":"gul","name":"Gül","favicon":"/kb-onizleme-yez9kh/assets/img/favicon-gul-21d2182660.svg"},{"id":"seftali","name":"Şeftali","favicon":"/kb-onizleme-yez9kh/assets/img/favicon-seftali-e62ade4584.svg"},{"id":"limon","name":"Limon","favicon":"/kb-onizleme-yez9kh/assets/img/favicon-limon-c314766ece.svg"}];
  const THEME_KEY = "kb-onizleme-tema";
  const NOTES = [
    [/\/soru-sor\/?$/, "Soru bu kopyada gönderilmez. Gerçek sitede soru Kadir Hoca'ya iletilir ve öğrenciye bir takip bağlantısı verilir; soru cevaplanınca o bağlantıdan görülür."],
    [/\/iletisim\/?$/, "Mesaj bu kopyada gönderilmez. Gerçek sitede mesaj, yönetim panelindeki Mesajlar bölümüne düşer."],
    [/\/sorular\/?$/, "Arama bu kopyada çalışmaz. Gerçek sitede soru ve cevaplarda arama yapılır."],
    [/\/sorular\/\d+\/oy\/?$/, "Oy bu kopyada kaydedilmez. Gerçek sitede oy sunucuya kaydedilir; herkes güncel sayıları ve beğenme oranını görür."],
    [/\/soru-takip\/?$/, "Takip bu kopyada çalışmaz. Gerçek sitede öğrenci, takip bağlantısıyla sorusunun durumunu ve cevabını görür."],
    [/\/yonetim(\/|$)/, "Bu bir önizleme: panel düğmeleri burada çalışmaz. Gerçek panelde bu işlem kaydedilir ve site hemen güncellenir."],
  ];
  const inPanel = window.location.pathname === ROOT + "/yonetim" || window.location.pathname.startsWith(ROOT + "/yonetim/");

  function storedTheme() {
    try {
      const value = window.localStorage.getItem(THEME_KEY);
      return THEMES.some((theme) => theme.id === value) ? value : null;
    } catch {
      return null;
    }
  }
  function storeTheme(id) {
    try {
      window.localStorage.setItem(THEME_KEY, id);
    } catch {}
  }
  function applyTheme(id) {
    const theme = THEMES.find((item) => item.id === id) ?? THEMES[0];
    const root = document.documentElement;
    root.setAttribute("data-theme", theme.id);
    const icon = document.querySelector('link[rel="icon"][type="image/svg+xml"]');
    if (icon) icon.setAttribute("href", theme.favicon);
    const color = document.querySelector('meta[name="theme-color"]');
    const background = getComputedStyle(root).getPropertyValue("--bg").trim();
    if (color && background) color.setAttribute("content", background);
    const select = document.querySelector("select[data-onizleme-tema]");
    if (select) select.value = theme.id;
  }

  if (inPanel) {
    // Ayarlar > Görünüm: bu tarayıcıda kayıtlı tema işaretli görünür.
    const stored = storedTheme();
    const radio = stored ? document.getElementById("tema-" + stored) : null;
    if (radio) radio.checked = true;
  } else {
    applyTheme(document.documentElement.getAttribute("data-theme") ?? THEMES[0].id);
    const select = document.querySelector("select[data-onizleme-tema]");
    if (select) {
      select.addEventListener("change", () => {
        storeTheme(select.value);
        applyTheme(select.value);
      });
    }
  }

  let dialog = null;
  function show(message) {
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.className = "onizleme-uyari";
      dialog.setAttribute("aria-labelledby", "onizleme-uyari-baslik");
      const title = document.createElement("h2");
      title.id = "onizleme-uyari-baslik";
      title.textContent = "Önizleme kopyası";
      const text = document.createElement("p");
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "Tamam";
      button.addEventListener("click", () => dialog.close());
      dialog.append(title, text, button);
      document.body.append(dialog);
    }
    dialog.querySelector("p").textContent = message;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else window.alert(message);
  }
  // Soru oyları: sunucu olmadığı için oy bu tarayıcıda canlandırılır. Sitenin kendi betiği oyu fetch ile
  // gönderir; burada o istek yakalanır ve sunucunun vereceği yanıtın aynısı üretilir. Sayılar, sayfadaki
  // (önizlemenin hazırlandığı andaki) sayılara bu tarayıcıdaki oy eklenerek bulunur.
  const VOTE_KEY = "kb-onizleme-oylar";
  const VOTE_NOTE_KEY = "kb-onizleme-oy-notu";
  const VOTE_RE = /^\/sorular\/(\d{1,12})\/oy$/;
  function simulatedVotes() {
    try {
      const parsed = JSON.parse(window.localStorage.getItem(VOTE_KEY) || "{}");
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }
  function pageCount(id, value) {
    const span = document.querySelector('form[data-votes="' + id + '"] button[name="oy"][value="' + value + '"] [data-vote-count]');
    return Number(((span && span.textContent) || "").replace(/\D/g, "")) || 0;
  }
  function jsonResponse(body, status) {
    const type = status === 200 ? "application/json" : "application/problem+json";
    return Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": type } }));
  }
  // Canlı yayın: sayaç saati ve yayının durumunu sunucudan okur (api/canli-yayin/durum). Burada sunucu olmadığı
  // için yanıt bu tarayıcıda, cihazın saatiyle üretilir; yayının saati ve durumu sayfadaki bilgiden alınır.
  // Önizleme hazırlandıktan sonra yayın saati geçtiyse (yayının üzerinden 12 saat geçince yayın bitmiş sayılır)
  // yayın her hafta aynı saatte yapılıyormuş gibi bir sonraki haftaya alınır; sayfadaki tarih de güncellenir.
  // Bu betik sitenin betiğinden önce çalışır; sayaç sayfadaki bilgiyi bu düzeltmeden sonra okur.
  const LIVE_API = "/api/canli-yayin/durum";
  const LIVE_WEEK = 7 * 24 * 60 * 60 * 1000;
  const LIVE_MAX = 12 * 60 * 60 * 1000;
  const liveDate = new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const liveTime = new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit" });
  for (const element of document.querySelectorAll("[data-live][data-live-starts]")) {
    if (element.getAttribute("data-live-status") !== "planned") continue;
    const original = element.getAttribute("data-live-starts");
    let start = Date.parse(original);
    if (!Number.isFinite(start) || Date.now() < start + LIVE_MAX) continue;
    while (Date.now() >= start + LIVE_MAX) start += LIVE_WEEK;
    const iso = new Date(start).toISOString();
    const text = liveDate.format(start) + ", " + liveTime.format(start);
    element.setAttribute("data-live-starts", iso);
    for (const time of element.querySelectorAll("time[datetime]")) {
      if (time.getAttribute("datetime") !== original) continue;
      time.setAttribute("datetime", iso);
      time.textContent = text;
    }
    for (const when of element.querySelectorAll(".live-clock__when")) when.textContent = text;
  }
  function liveStatus(url) {
    const id = url.searchParams.get("yayin") || "";
    const element = /^[1-9][0-9]{0,11}$/.test(id) ? document.querySelector('[data-live="' + id + '"]') : null;
    const stream = element
      ? { id: Number(id), status: element.getAttribute("data-live-status"), startsAt: element.getAttribute("data-live-starts") }
      : null;
    return jsonResponse({ now: Date.now(), stream }, 200);
  }

  const realFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const method = String((init && init.method) || (input && input.method) || "GET").toUpperCase();
    const href = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const url = new URL(href, window.location.href);
    const path = url.pathname.startsWith(ROOT) ? url.pathname.slice(ROOT.length) : url.pathname;
    if (method === "GET" && url.origin === window.location.origin && path === LIVE_API) return liveStatus(url);
    const match = VOTE_RE.exec(path);
    if (method !== "POST" || url.origin !== window.location.origin || !match) return realFetch(input, init);
    const id = match[1];
    const wanted = Number(new URLSearchParams(String((init && init.body) || "")).get("oy"));
    if (wanted !== 1 && wanted !== -1 && wanted !== 0) {
      return jsonResponse({ title: "Unprocessable Content", status: 422, detail: "Oy anlaşılamadı. Lütfen sayfayı yenileyip tekrar dene." }, 422);
    }
    const votes = simulatedVotes();
    let entry = votes[id];
    if (!entry || !Number.isSafeInteger(entry.l) || !Number.isSafeInteger(entry.d)) {
      entry = { l: pageCount(id, "1"), d: pageCount(id, "-1"), v: 0, at: 0 };
    }
    let pageAt = 0;
    for (const form of document.querySelectorAll("form[data-votes]")) {
      pageAt = Math.max(pageAt, Number(form.getAttribute("data-votes-at")) || 0);
    }
    entry.v = wanted;
    entry.at = Math.max(Date.now(), pageAt + 1, (Number(entry.at) || 0) + 1);
    votes[id] = entry;
    let noted = true;
    try {
      window.localStorage.setItem(VOTE_KEY, JSON.stringify(votes));
      noted = window.localStorage.getItem(VOTE_NOTE_KEY) === "1";
      window.localStorage.setItem(VOTE_NOTE_KEY, "1");
    } catch {}
    if (!noted) {
      window.setTimeout(() => show("Bu önizleme kopyasında oylar yalnız sizin tarayıcınızda tutulur. Gerçek sitede oy sunucuya kaydedilir; herkes güncel sayıları ve beğenme oranını görür."), 0);
    }
    return jsonResponse({ mine: wanted, likes: entry.l + (wanted === 1 ? 1 : 0), dislikes: entry.d + (wanted === -1 ? 1 : 0), at: entry.at }, 200);
  };

  window.addEventListener(
    "submit",
    (event) => {
      event.preventDefault();
      const form = event.target;
      const action = new URL(form.getAttribute("action") || window.location.pathname, window.location.href).pathname;
      const path = action.startsWith(ROOT) ? action.slice(ROOT.length) : action;
      if (/^\/yonetim\/ayarlar\/gorunum\/?$/.test(path)) {
        // Görünüm "kaydedilir": seçim bu tarayıcıda saklanır. Panelin kendi gönderim dinleyicisi de çalışır
        // ki "kaydedilmemiş değişiklik" uyarısı çıkmasın.
        const choice = form.querySelector('input[name="theme"]:checked');
        const theme = THEMES.find((item) => item.id === (choice && choice.value));
        if (theme) {
          storeTheme(theme.id);
          show("“" + theme.name + "” teması seçildi. Siteye geçince bu renkleri görürsünüz. Bu önizleme kopyasında seçim yalnız sizin tarayıcınızda geçerlidir; gerçek sitede kaydedince bütün ziyaretçiler siteyi bu renklerle görür.");
          return;
        }
      }
      event.stopImmediatePropagation();
      const note = NOTES.find(([pattern]) => pattern.test(path));
      show(note ? note[1] : "Bu bir önizleme kopyası; formlar burada gönderilmez.");
    },
    true,
  );
})();
