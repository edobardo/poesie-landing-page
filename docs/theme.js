(() => {
  const key = 'poesie-theme';
  let preference = 'light';
  let picker;
  let themeOptions;
  let timer;
  let posters = [];
  let closingImage;
  let christmasPosters = false;

  function updateAppIcons(christmas) {
    const standardIcon = '/assets/appicon.webp';
    const christmasIcon = '/assets/appicon-christmas.webp';
    const icon = christmas ? christmasIcon : standardIcon;
    const previousIcon = christmas ? standardIcon : christmasIcon;
    for (const image of document.querySelectorAll(`img[src="${previousIcon}"]`)) {
      image.src = icon;
    }
    const favicon = document.querySelector(`link[rel="icon"][href="${previousIcon}"]`);
    if (favicon) favicon.href = icon;
  }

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
      for (const option of themeOptions) {
        option.setAttribute('aria-pressed', String(option.value === theme));
      }
      picker.querySelector('button[value="christmas"]').hidden = !december;
      const activeOption = picker.querySelector('button[aria-pressed="true"]');
      const summary = picker.querySelector('summary');
      summary.setAttribute('aria-label', `${picker.dataset.label}: ${activeOption.textContent}`);
      summary.querySelector('.picker-name').textContent = activeOption.textContent;
      summary.querySelector('.theme-icon').dataset.themeIcon = theme;
    }
    document.documentElement.dataset.theme = theme;
    const christmas = theme === 'christmas';
    updateAppIcons(christmas);
    updatePosters(christmas);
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
    picker = document.querySelector('.theme-picker');
    themeOptions = picker?.querySelectorAll('button[value]');
    closingImage = document.querySelector('.closing figure img');
    posters = Array.from(document.querySelectorAll('a[data-lightbox]'), link => {
      const image = link.querySelector('img');
      return {link, image, href: link.getAttribute('href'),
        src: image.getAttribute('src'), srcset: image.getAttribute('srcset')};
    });
    applyTheme();
    if (!picker) return;
    picker.hidden = false;
    for (const option of themeOptions) {
      option.addEventListener('click', () => {
        preference = option.value === 'christmas' ? 'christmas-' + new Date().getFullYear() : option.value;
        try { localStorage.setItem(key, preference); } catch { /* Session-only choice. */ }
        applyTheme();
        picker.open = false;
        picker.querySelector('summary').focus();
      });
    }
  });
})();
