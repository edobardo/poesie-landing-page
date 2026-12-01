(() => {
  const dialog = document.querySelector('#lightbox');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const root = document.documentElement;
  let opener = null;
  let pageScroll = null;
  const close = () => {
    dialog.close();
  };
  document.querySelectorAll('a[data-lightbox]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (pageScroll) return;
      opener = link;
      const img = dialog.querySelector('img');
      img.src = link.href;
      img.alt = link.dataset.lightbox;
      dialog.querySelector('p').textContent = link.dataset.lightbox;
      const {scrollX, scrollY} = window;
      dialog.showModal();
      pageScroll = {left: scrollX, top: scrollY};
      root.style.setProperty('--lightbox-page-top', `${-scrollY}px`);
      root.classList.add('lightbox-open');
    });
  });
  dialog.querySelector('.close').addEventListener('click', close);
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
  });
  dialog.addEventListener('close', () => {
    root.classList.remove('lightbox-open');
    root.style.removeProperty('--lightbox-page-top');
    if (pageScroll) window.scrollTo({...pageScroll, behavior: 'instant'});
    pageScroll = null;
    if (opener) opener.focus({preventScroll: true});
  });
})();
