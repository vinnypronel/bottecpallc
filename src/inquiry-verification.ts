type Widget = {
  render: (target: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};

let loaded: Promise<Widget> | undefined;

function loadWidget() {
  if (!loaded) {
    loaded = new Promise<Widget>((resolve, reject) => {
      const script = document.createElement('script');
      const failed = () => {
        clearTimeout(timeout);
        script.remove();
        loaded = undefined;
        reject(new Error('Verification unavailable'));
      };
      const timeout = window.setTimeout(failed, 12000);
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.onerror = failed;
      script.onload = () => {
        clearTimeout(timeout);
        const widget = (window as Window & { turnstile?: Widget }).turnstile;
        if (widget) resolve(widget);
        else failed();
      };
      document.head.append(script);
    });
  }
  return loaded;
}

export function createVerification(target: HTMLElement, button: HTMLButtonElement) {
  let remove: (() => void) | undefined;
  let generation = 0;
  let token = '';
  const status = document.createElement('p');
  status.className = 'hint';
  status.setAttribute('role', 'status');
  target.after(status);

  function close() {
    generation++;
    token = '';
    button.disabled = true;
    status.textContent = '';
    remove?.();
    remove = undefined;
    // Clear any widget DOM left behind so a retry never renders a second one.
    target.replaceChildren();
  }

  async function open() {
    close();
    const current = generation;
    const set = (value: string, message: string) => {
      if (current !== generation) return;
      token = value;
      button.disabled = !value;
      status.textContent = message;
    };
    set('', 'Checking for spam…');
    try {
      const sitekey = target.dataset.sitekey;
      if (!sitekey) throw new Error('Missing site key');
      const widget = await loadWidget();
      if (current !== generation) return;
      const id = widget.render(target, {
        sitekey,
        action: 'inquiry',
        size: target.clientWidth < 300 ? 'compact' : 'flexible',
        theme: 'light',
        callback: (value: string) => set(value, ''),
        'expired-callback': () => set('', 'Refreshing verification…'),
        'error-callback': () => set('', 'Verification failed. Please retry or call 732-281-2700.'),
        'timeout-callback': () => set('', 'Verification timed out. Please retry.'),
      });
      remove = () => widget.remove(id);
    } catch {
      set('', 'Verification unavailable. Please reopen this inquiry or call 732-281-2700.');
    }
  }

  return { open, close, get token() { return token; } };
}
