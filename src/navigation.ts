const root = document.documentElement;
let navigateTimer: number | undefined;
let recoveryTimer: number | undefined;

function resetTransition() {
  clearTimeout(navigateTimer);
  clearTimeout(recoveryTimer);
  delete root.dataset.route;
}

export function startTransition(href: string) {
  if (!href.startsWith('/') || href.startsWith('//') ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const url = new URL(href, location.href);
  if (url.origin !== location.origin || url.pathname === location.pathname) return false;

  clearTimeout(navigateTimer);
  clearTimeout(recoveryTimer);
  root.dataset.route = 'leaving';
  navigateTimer = window.setTimeout(() => {
    try { sessionStorage.setItem('botte:arrival', url.pathname); } catch { /* Navigate anyway. */ }
    location.assign(url.href);
  }, 180);
  recoveryTimer = window.setTimeout(resetTransition, 4000);
  return true;
}

window.addEventListener('pagehide', resetTransition);
window.addEventListener('pageshow', event => {
  if (event.persisted) resetTransition();
});
window.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
      event.altKey || event.shiftKey || !(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>('a[href]');
  if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
  if (startTransition(link.getAttribute('href')!)) event.preventDefault();
});
