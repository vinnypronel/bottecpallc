// Native scrolling preserves pinch zoom, browser scroll restoration and touch momentum.
document.addEventListener('astro:page-load', () => {
  const root = document.documentElement;
  const controller = new AbortController();
  const { signal } = controller;
  const menu = document.querySelector<HTMLDialogElement>('#mobile-menu')!;
  const toggle = document.querySelector<HTMLButtonElement>('#menu-toggle')!;
  const desktop = document.querySelector<HTMLElement>('.bar nav')!;
  const mobile = matchMedia('(max-width: 64em)');
  const bar = document.querySelector<HTMLElement>('.quick-actions')!;
  const landmark = document.querySelector<HTMLElement>('.hero-actions, .inside-head');
  const footer = document.querySelector('.inside-contact, .home-closing, footer.site-footer')!;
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
    { signal },
  );
  menu.addEventListener('close', () => {
    window.clearTimeout(menuCloseTimer);
    menu.classList.remove('is-closing');
    toggle.setAttribute('aria-expanded', 'false');
    root.classList.remove('menu-open');
  }, { signal });
  menu.querySelector('#menu-close')!.addEventListener('click', closeMenu, { signal });
  menu.querySelector('#menu-search')!.addEventListener(
    'click',
    () => {
      document.querySelector<HTMLButtonElement>('#site-search-trigger')!.click();
    },
    { signal },
  );
  // Close the outer dialog first so the next one restores focus to the menu trigger.
  window.addEventListener(
    'click',
    (event) => {
      if (!(event.target instanceof Element)) return;
      if (menu.open && event.target.closest('a,[data-open-inquiry]')) closeMenu();
      if (!event.target.closest('.nav-group')) closeDropdown();
    },
    { signal, capture: true },
  );

  function closeDropdown(restoreFocus = false) {
    const group = desktop.querySelector<HTMLDetailsElement>('details[open]');
    if (!group) return;
    group.open = false;
    if (restoreFocus) group.querySelector('summary')?.focus();
  }
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) closeDropdown(true);
    },
    { signal },
  );
  document.addEventListener(
    'focusin',
    (e) => {
      if (e.target instanceof Node && !desktop.contains(e.target)) closeDropdown();
    },
    { signal },
  );

  let passed = false;
  let atFooter = false;
  function updateBar() {
    const visible = mobile.matches && passed && !atFooter;
    bar.inert = !visible;
    root.classList.toggle('quick-visible', visible);
  }
  mobile.addEventListener(
    'change',
    () => {
      closeMenu();
      closeDropdown();
      updateBar();
    },
    { signal },
  );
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
  if (landmark) observer.observe(landmark);
  observer.observe(footer);
  document.addEventListener(
    'astro:before-swap',
    () => {
      closeMenu();
      observer.disconnect();
      root.classList.remove('quick-visible');
      controller.abort();
    },
    { once: true },
  );
});
