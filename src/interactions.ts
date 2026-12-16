// Native scrolling preserves pinch zoom, browser scroll restoration and touch momentum.
function initNavigation() {
  const root = document.documentElement;
  const menu = document.querySelector<HTMLDialogElement>('#mobile-menu')!;
  const toggle = document.querySelector<HTMLButtonElement>('#menu-toggle')!;
  const mobile = matchMedia('(max-width: 64em)');
  const bar = document.querySelector<HTMLElement>('.quick-actions')!;
  const landmark = document.querySelector<HTMLElement>('.hero-actions');
  const footer = document.querySelector('footer.site-footer')!;
  const header = document.querySelector('.masthead')!;
  let menuCloseTimer: number | undefined;

  function closeMenu() {
    if (menu.open && !menu.classList.contains('is-closing')) {
      menu.classList.add('is-closing');
      const delay = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 260;
      menuCloseTimer = window.setTimeout(() => {
        if (menu.open) menu.close();
        menu.classList.remove('is-closing');
      }, delay);
    }
    toggle.setAttribute('aria-expanded', 'false');
    root.classList.remove('menu-open');
  }

  toggle.addEventListener(
    'click',
    () => {
      window.clearTimeout(menuCloseTimer);
      menu.classList.remove('is-closing');
      root.classList.add('menu-open');
      toggle.setAttribute('aria-expanded', 'true');
      menu.showModal();
      menu.scrollTop = 0;
    },
  );
  menu.addEventListener('close', () => {
    window.clearTimeout(menuCloseTimer);
    menu.classList.remove('is-closing');
    toggle.setAttribute('aria-expanded', 'false');
    root.classList.remove('menu-open');
  });
  menu.querySelector('#menu-close')!.addEventListener('click', closeMenu);
  // Release the modal before activating an anchor or opening the inquiry.
  menu.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('a, [data-open-inquiry]')) {
      menu.close();
    }
  }, { capture: true });

  let passed = false;
  let atFooter = false;
  function updateBar() {
    const visible = mobile.matches && passed && !atFooter;
    bar.inert = !visible;
    root.classList.toggle('quick-visible', visible);
  }
  mobile.addEventListener('change', () => {
    closeMenu();
    updateBar();
  });
  if (!landmark) return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.target === footer) atFooter = entry.isIntersecting || entry.boundingClientRect.top < 0;
        else passed = entry.boundingClientRect.bottom <= header.getBoundingClientRect().bottom + 1;
      }
      updateBar();
    },
    { rootMargin: '-64px 0px 0px 0px' },
  );
  observer.observe(landmark);
  observer.observe(footer);
}

initNavigation();
