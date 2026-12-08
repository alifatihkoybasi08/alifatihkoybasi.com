// Önizleme kopyası: bu tarayıcıda seçilen renk temasını sayfa çizilmeden önce uygular.
// (Gerçek sitede temayı sunucu yazar; burada sayfalar dosya olduğu için seçim tarayıcıda saklanır.)
(() => {
  const KEY = "kb-onizleme-tema";
  const IDS = ["lacivert","adacayi","nane","gokyuzu","lavanta","gul","seftali","limon"];
  const requested = new URLSearchParams(window.location.search).get("tema");
  let theme = IDS.includes(requested) ? requested : null;
  try {
    if (theme) window.localStorage.setItem(KEY, theme);
    else theme = window.localStorage.getItem(KEY);
  } catch {}
  if (IDS.includes(theme)) document.documentElement.setAttribute("data-theme", theme);
})();
