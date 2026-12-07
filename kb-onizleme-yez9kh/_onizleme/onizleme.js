// Önizleme kopyası: formlar gönderilmez, yerine ne olacağını anlatan bir pencere açılır.
(() => {
  const ROOT = "/kb-onizleme-yez9kh";
  const NOTES = [
    [/\/soru-sor\/?$/, "Soru bu kopyada gönderilmez. Gerçek sitede soru Kadir Hoca'ya iletilir ve öğrenciye bir takip bağlantısı verilir; soru cevaplanınca o bağlantıdan görülür."],
    [/\/iletisim\/?$/, "Mesaj bu kopyada gönderilmez. Gerçek sitede mesaj, yönetim panelindeki Mesajlar bölümüne düşer."],
    [/\/sorular\/?$/, "Arama bu kopyada çalışmaz. Gerçek sitede soru ve cevaplarda arama yapılır."],
    [/\/soru-takip\/?$/, "Takip bu kopyada çalışmaz. Gerçek sitede öğrenci, takip bağlantısıyla sorusunun durumunu ve cevabını görür."],
    [/\/yonetim(\/|$)/, "Bu bir önizleme: panel düğmeleri burada çalışmaz. Gerçek panelde bu işlem kaydedilir ve site hemen güncellenir."],
  ];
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
      event.stopImmediatePropagation();
      const form = event.target;
      const action = new URL(form.getAttribute("action") || window.location.pathname, window.location.href).pathname;
      const path = action.startsWith(ROOT) ? action.slice(ROOT.length) : action;
      const note = NOTES.find(([pattern]) => pattern.test(path));
      show(note ? note[1] : "Bu bir önizleme kopyası; formlar burada gönderilmez.");
    },
    true,
  );
})();
