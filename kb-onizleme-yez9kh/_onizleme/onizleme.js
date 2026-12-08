// Önizleme kopyası: formlar gönderilmez, yerine ne olacağını anlatan bir pencere açılır.
// Renk teması şeritteki seçiciyle ya da panelde Ayarlar > Görünüm kaydedilince bu tarayıcıda değişir.
(() => {
  const ROOT = "/kb-onizleme-yez9kh";
  const THEMES = [{"id":"lacivert","name":"Lacivert","favicon":"/kb-onizleme-yez9kh/assets/img/favicon-lacivert-20c843e791.svg"},{"id":"adacayi","name":"Adaçayı","favicon":"/kb-onizleme-yez9kh/assets/img/favicon-adacayi-2a9c348042.svg"},{"id":"nane","name":"Nane","favicon":"/kb-onizleme-yez9kh/assets/img/favicon-nane-08fb671616.svg"},{"id":"gokyuzu","name":"Gökyüzü","favicon":"/kb-onizleme-yez9kh/assets/img/favicon-gokyuzu-97de0eff91.svg"},{"id":"lavanta","name":"Lavanta","favicon":"/kb-onizleme-yez9kh/assets/img/favicon-lavanta-ba84d56489.svg"},{"id":"gul","name":"Gül","favicon":"/kb-onizleme-yez9kh/assets/img/favicon-gul-21d2182660.svg"},{"id":"seftali","name":"Şeftali","favicon":"/kb-onizleme-yez9kh/assets/img/favicon-seftali-e62ade4584.svg"},{"id":"limon","name":"Limon","favicon":"/kb-onizleme-yez9kh/assets/img/favicon-limon-c314766ece.svg"}];
  const THEME_KEY = "kb-onizleme-tema";
  const NOTES = [
    [/\/soru-sor\/?$/, "Soru bu kopyada gönderilmez. Gerçek sitede soru Kadir Hoca'ya iletilir ve öğrenciye bir takip bağlantısı verilir; soru cevaplanınca o bağlantıdan görülür."],
    [/\/iletisim\/?$/, "Mesaj bu kopyada gönderilmez. Gerçek sitede mesaj, yönetim panelindeki Mesajlar bölümüne düşer."],
    [/\/sorular\/?$/, "Arama bu kopyada çalışmaz. Gerçek sitede soru ve cevaplarda arama yapılır."],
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
