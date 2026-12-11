(function () {
  const top = document.querySelector('[data-zos-ad-top]');
  const floating = document.querySelector('[data-zos-ad-float]');
  if (!top || !floating || !window.ZOS_AD_POOLS) return;
  const locale = top.getAttribute('data-locale');
  const pool = window.ZOS_AD_POOLS[locale] || window.ZOS_AD_POOLS.en;
  let index = 0;
  try {
    index = Number(sessionStorage.getItem('zos-ad-next-' + locale)) || 0;
    sessionStorage.setItem('zos-ad-next-' + locale, String((index + 1) % pool.ads.length));
  } catch (_) { /* static first message remains available */ }
  const item = pool.ads[index % pool.ads.length];
  top.querySelector('[data-ad-title]').textContent = item[0];
  top.querySelector('[data-ad-body]').textContent = item[1];
  floating.querySelector('[data-ad-short]').textContent = item[2];
  if (!document.querySelector('.ticker')) floating.classList.add('zos-ad-float--no-ticker');
  let dismissed = false;
  try { dismissed = sessionStorage.getItem('zos-ad-dismissed') === '1'; } catch (_) {}
  if (!dismissed && 'IntersectionObserver' in window) {
    new IntersectionObserver(entries => { if (!dismissed) floating.hidden = entries[0].isIntersecting; }, { threshold: 0.1 }).observe(top);
  }
  document.addEventListener('click', event => {
    if (!event.target.closest('[data-ad-close]')) return;
    floating.hidden = true;
    dismissed = true;
    try { sessionStorage.setItem('zos-ad-dismissed', '1'); } catch (_) {}
  });
})();
