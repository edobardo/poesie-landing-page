(() => {
  const key = 'poesie-theme';
  let preference = 'light';
  let picker;
  let timer;
  let posters = [];
  let closingImage;
  let christmasPosters = false;

  function updatePosters(christmas) {
    if ((!posters.length && !closingImage) || christmas === christmasPosters) return;
    christmasPosters = christmas;
    const directory = christmas ? '/assets/showcase/christmas/' : '/assets/showcase/';
    const themed = value => value.replaceAll('/assets/showcase/', directory);
    if (closingImage) closingImage.src = directory + 'feature-1024.webp';
    const enlarged = document.querySelector('#lightbox[open] img');
    for (const {link, image, href, src, srcset} of posters) {
      const isEnlarged = enlarged && enlarged.src === link.href;
      link.setAttribute('href', themed(href));
      image.setAttribute('srcset', themed(srcset));
      image.setAttribute('src', themed(src));
      if (isEnlarged) enlarged.src = link.href;
    }
  }

  function readPreference() {
    try {
      preference = localStorage.getItem(key);
    } catch { /* Keep the current choice when storage is unavailable. */ }
  }

  function applyTheme() {
    const now = new Date();
    const december = now.getMonth() === 11;
    let theme = preference === 'dark' ? 'dark' : 'light';
    if (december && preference === 'christmas-' + now.getFullYear()) theme = 'christmas';
    if (picker) {
      const seasonal = picker.querySelector('option[value="christmas"]');
      if (december && !seasonal) picker.add(new Option(picker.dataset.christmas, 'christmas'));
      if (!december && seasonal) seasonal.remove();
      picker.value = theme;
    }
    document.documentElement.dataset.theme = theme;
    updatePosters(theme === 'christmas');
    const browserColor = document.querySelector('meta[name="theme-color"]');
    if (browserColor) {
      browserColor.content = {light: '#f7f1e7', dark: '#191e1b', christmas: '#102e27'}[theme];
    }
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    clearTimeout(timer);
    timer = setTimeout(applyTheme, midnight - now);
  }

  readPreference();
  applyTheme();
  window.addEventListener('pageshow', () => { readPreference(); applyTheme(); });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) { readPreference(); applyTheme(); }
  });
  document.addEventListener('DOMContentLoaded', () => {
    picker = document.getElementById('theme-select');
    closingImage = document.querySelector('.closing figure img');
    posters = Array.from(document.querySelectorAll('a[data-lightbox]'), link => {
      const image = link.querySelector('img');
      return {link, image, href: link.getAttribute('href'),
        src: image.getAttribute('src'), srcset: image.getAttribute('srcset')};
    });
    applyTheme();
    picker.parentElement.hidden = false;
    picker.addEventListener('change', () => {
      preference = picker.value === 'christmas' ? 'christmas-' + new Date().getFullYear() : picker.value;
      try { localStorage.setItem(key, preference); } catch { /* Session-only choice. */ }
      applyTheme();
    });
  });
})();
