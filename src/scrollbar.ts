import Lenis from 'lenis';

export function initScrolling() {
  const thumb = document.querySelector<HTMLElement>('.page-scrollbar')!;
  const native = matchMedia('(max-width: 768px), (prefers-reduced-motion: reduce)');
  let lenis: Lenis | undefined;

  function sync() {
    if (native.matches || document.querySelector('dialog[open]')) {
      lenis?.destroy();
      lenis = undefined;
      return;
    }
    lenis ??= new Lenis({
      autoRaf: true,
      duration: 1.2,
      easing: t => Math.min(1, 1.001 - 2 ** (-10 * t)),
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
      prevent: node => node.matches('textarea, select, [data-lenis-prevent]'),
    });
  }

  // Stop wheel momentum before the browser handles the fragment, focus and history.
  function interruptForAnchor(event: MouseEvent) {
    if (lenis?.isScrolling !== 'smooth' || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (!link?.hash || link.origin !== location.origin || link.pathname !== location.pathname ||
        link.search !== location.search || link.target === '_blank' || link.hasAttribute('download')) return;
    lenis.stop();
    lenis.start();
  }

  window.addEventListener('click', interruptForAnchor);
  const dialogs = new MutationObserver(sync);
  document.querySelectorAll('dialog').forEach(dialog => dialogs.observe(dialog, { attributeFilter: ['open'] }));
  native.addEventListener('change', sync);
  sync();
  const unmount = mountScrollbar(thumb, top => {
    if (lenis) lenis.scrollTo(top, { immediate: true });
    else window.scrollTo({ top, behavior: 'instant' });
  });

  // Keep the active listeners for pages restored from the back/forward cache.
  window.addEventListener('pagehide', event => {
    if (event.persisted) return;
    dialogs.disconnect();
    window.removeEventListener('click', interruptForAnchor);
    native.removeEventListener('change', sync);
    lenis?.destroy();
    unmount();
  });
}

function mountScrollbar(thumb: HTMLElement, instantScroll: (top:number) => void) {
    let hideTimer: ReturnType<typeof setTimeout>;
    let drag: { y: number; scroll: number } | null = null;

    const metrics = () => {
      const viewport = document.documentElement.clientHeight;
      const height = document.documentElement.scrollHeight;
      const track = Math.max(0, viewport - 8);
      const size = Math.min(track, Math.max(36, (viewport / height) * track));

      return {
        size,
        travel: track - size,
        max: Math.max(0, height - viewport),
      };
    };

    const update = () => {
      const { size, travel, max } = metrics();
      const progress = max ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;

      thumb.style.height = `${size}px`;
      thumb.style.transform = `translateY(${4 + progress * travel}px)`;
      thumb.hidden = max === 0;
      thumb.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
    };

    const reveal = () => {
      update();
      thumb.dataset.visible = "true";
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        if (!drag) thumb.dataset.visible = "false";
      }, 2500);
    };

    const down = (event: PointerEvent) => {
      if (event.button !== 0) return;

      instantScroll(window.scrollY);
      drag = { y: event.clientY, scroll: window.scrollY };
      thumb.setPointerCapture(event.pointerId);
      reveal();
      event.preventDefault();
    };

    const move = (event: PointerEvent) => {
      if (!drag) return;

      const { travel, max } = metrics();
      if (travel > 0) {
        instantScroll(drag.scroll + ((event.clientY - drag.y) / travel) * max);
      }
    };

    const up = () => {
      drag = null;
      reveal();
    };

    const keydown = (event: KeyboardEvent) => {
      const targets: Record<string, number> = {
        ArrowDown: window.scrollY + 40,
        ArrowUp: window.scrollY - 40,
        PageDown: window.scrollY + window.innerHeight,
        PageUp: window.scrollY - window.innerHeight,
        Home: 0,
        End: metrics().max,
      };

      if (!(event.key in targets)) return;

      event.preventDefault();
      instantScroll(targets[event.key]);
      reveal();
    };

    document.documentElement.classList.add("overlay-scrollbar");
    update();

    const observer = new ResizeObserver(update);
    observer.observe(document.body);

    window.addEventListener("scroll", reveal, { passive: true });
    window.addEventListener("resize", update);
    thumb.addEventListener("pointerdown", down);
    thumb.addEventListener("pointermove", move);
    thumb.addEventListener("lostpointercapture", up);
    thumb.addEventListener("keydown", keydown);

    return () => {
      clearTimeout(hideTimer);
      observer.disconnect();
      document.documentElement.classList.remove("overlay-scrollbar");
      window.removeEventListener("scroll", reveal);
      window.removeEventListener("resize", update);
      thumb.removeEventListener("pointerdown", down);
      thumb.removeEventListener("pointermove", move);
      thumb.removeEventListener("lostpointercapture", up);
      thumb.removeEventListener("keydown", keydown);
    };
}
