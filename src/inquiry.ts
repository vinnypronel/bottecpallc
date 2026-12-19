import { createVerification } from './inquiry-verification';
import { topics as labels, serviceOptions as options } from './data/inquiry.js';

const topics: Record<string, string> = labels;
const serviceOptions: Record<string, string[]> = options;

function pageTopic() {
  const path = location.pathname.match(/^\/services\/([^/]+)\/?$/)?.[1];
  if (path === 'individuals') return 'personal';
  if (path === 'trusts-estates') return 'estate';
  return path && Object.hasOwn(topics, path) ? path : '';
}

// Keep native dialogs inside the visible part of a phone screen above its keyboard.
function fitDialogs() {
  const viewport = window.visualViewport;
  if (!viewport) return;
  const style = document.documentElement.style;
  style.setProperty('--dialog-height', viewport.height + 'px');
  style.setProperty('--dialog-top', viewport.offsetTop + 'px');
  style.setProperty('--dialog-bottom', Math.max(0, innerHeight - viewport.height - viewport.offsetTop) + 'px');
}

window.visualViewport?.addEventListener('resize', fitDialogs);
window.visualViewport?.addEventListener('scroll', fitDialogs);

function initInquiry() {
  fitDialogs();
  const dialog = document.querySelector<HTMLDialogElement>('#inquiry-modal')!;
  const intro = dialog.querySelector<HTMLElement>('#inquiry-start')!;
  const services = dialog.querySelector<HTMLFormElement>('#inquiry-services')!;
  const contact = dialog.querySelector<HTMLFormElement>('#inquiry-contact')!;
  const review = dialog.querySelector<HTMLElement>('#inquiry-review')!;
  const success = dialog.querySelector<HTMLElement>('#inquiry-success')!;
  const demo = dialog.querySelector<HTMLElement>('#demo-note');
  const submit = review.querySelector<HTMLButtonElement>('#send-inquiry');
  const edit = review.querySelector<HTMLButtonElement>('#edit')!;
  const error = review.querySelector<HTMLElement>('#inquiry-error')!;
  const website = contact.querySelector<HTMLInputElement>('[name=website]')!;
  let requestId = '';
  const verification = submit
    ? createVerification(review.querySelector<HTMLElement>('#inquiry-verification')!, submit)
    : null;
  const summary = review.querySelector('dl')!;
  const items = services.querySelector<HTMLElement>('.items')!;
  const name = contact.querySelector<HTMLInputElement>('[name=name]')!;
  const address = contact.querySelector<HTMLInputElement>('[name=contact]')!;
  const note = contact.querySelector('textarea')!;
  const preference = contact.querySelector<HTMLSelectElement>('[name=preference]')!;
  let topic = '';
  let method = 'email';
  const values: Record<string, string> = { email: '', phone: '' };

  function step(next: HTMLElement) {
    for (const el of [intro, services, contact, review, success]) el.hidden = next !== el;
    error.hidden = true;
    if (next === review) void verification?.open();
    else verification?.close();
    const number = next === intro ? 1 : next === services || !serviceOptions[topic] ? 2 : 3;
    const label = next === review ? 'Review' : 'Step ' + number;
    dialog.querySelector('#inquiry-step')!.textContent = next === success ? 'Submitted' : next === intro ? label : label + ' · ' + topics[topic];
    if (demo) demo.hidden = next === review;
    dialog.scrollTop = 0;
    next.querySelector<HTMLElement>('.step-title')?.focus({ preventScroll: true });
  }

  function setMethod(next: string) {
    method = next;
    const email = method === 'email';
    contact.querySelector('.contact-label')!.textContent = email ? 'Email address' : 'Phone number';
    address.type = email ? 'email' : 'tel';
    address.autocomplete = email ? 'email' : 'tel';
    address.maxLength = email ? 254 : 32;
    address.value = values[method];
    address.setCustomValidity('');
  }

  function clear() {
    requestId = '';
    edit.disabled = false;
    if (submit) {
      submit.textContent = 'Send inquiry';
    }
    topic = values.email = values.phone = '';
    contact.reset();
    setMethod('email');
    name.setCustomValidity('');
    summary.replaceChildren();
    items.replaceChildren();
    step(intro);
  }

  function start(next: string) {
    if (!Object.hasOwn(topics, next)) return;
    if (next !== topic) {
      items.replaceChildren();
      for (const option of serviceOptions[next] ?? []) {
        const label = document.createElement('label');
        label.className = 'option';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.name = 'service';
        checkbox.value = option;
        label.append(checkbox, option);
        items.append(label);
      }
    }
    topic = next;
    step(serviceOptions[topic] ? services : contact);
  }

  function openInquiry(next = pageTopic()) {
    if (dialog.open) return;
    clear();
    dialog.showModal();
    if (next) start(next);
  }

  // Handle inquiry actions from the page, mobile menu and after-hours dialog.
  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const trigger = event.target.closest<HTMLElement>('[data-open-inquiry], [data-start], a[href="#inquiry"], a[href="/#inquiry"]');
    if (!trigger || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    trigger.closest('dialog')?.close();
    document.querySelector<HTMLDialogElement>('#mobile-menu[open]')?.close();
    openInquiry(trigger.dataset.start || trigger.dataset.openInquiry || pageTopic());
  }, { capture: true });

  dialog.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    if (event.target === dialog || event.target.closest('[data-close-inquiry]')) dialog.close();
    const branch = event.target.closest<HTMLElement>('[data-branch]')?.dataset.branch;
    if (branch) start(branch);
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    clear();
    if (location.hash === '#inquiry') history.replaceState(history.state, '', location.pathname + location.search);
  });
  services.addEventListener('change', event => {
    const selected = event.target as HTMLInputElement;
    for (const input of items.querySelectorAll('input')) {
      input.setCustomValidity('');
      if (selected.checked && input !== selected && [selected, input].some(i => i.value === 'I’m not sure')) {
        input.checked = false;
      }
    }
  });
  services.addEventListener('submit', event => {
    event.preventDefault();
    if (items.querySelector(':checked')) return step(contact);
    const input = items.querySelector('input')!;
    input.setCustomValidity('Choose a service or select “I’m not sure”.');
    input.reportValidity();
  });
  services.querySelector('.back')!.addEventListener('click', () => step(intro));
  contact.querySelector('.back')!.addEventListener('click', () => step(serviceOptions[topic] ? services : intro));
  contact.querySelectorAll<HTMLInputElement>('[name=method]').forEach(input => {
    input.addEventListener('change', () => {
      values[method] = address.value;
      setMethod(input.value);
    });
  });
  name.addEventListener('input', () => name.setCustomValidity(''));
  address.addEventListener('input', () => address.setCustomValidity(''));

  contact.addEventListener('submit', event => {
    event.preventDefault();
    if (!name.value.trim()) name.setCustomValidity('Enter your name.');
    if (method === 'phone' && (!/^\+?[\d().\s-]+$/.test(address.value) || !/^\d{7,15}$/.test(address.value.replace(/\D/g, '')))) {
      address.setCustomValidity('Enter a phone number with 7 to 15 digits.');
    }
    if (!contact.reportValidity()) return;
    summary.replaceChildren();
    const fields = [
      ['Name', name.value],
      ['Service', new FormData(services).getAll('service').join(', ') || topics[topic]],
      [method === 'phone' ? 'Call' : 'Email', address.value],
      ['Meeting preference', preference.value],
      ['Note', note.value],
    ];
    for (const [label, value] of fields) {
      if (!value.trim()) continue;
      const term = document.createElement('dt');
      const detail = document.createElement('dd');
      term.textContent = label;
      detail.textContent = value.trim();
      summary.append(term, detail);
    }
    step(review);
  });
  edit.addEventListener('click', () => step(contact));
  review.querySelector('#restart')?.addEventListener('click', clear);
  submit?.addEventListener('click', async () => {
    if (submit.disabled || !verification?.token) return;
    const id = requestId ||= crypto.randomUUID();
    const token = verification.token;
    verification.close();
    submit.disabled = edit.disabled = true;
    submit.textContent = 'Sending…';
    error.hidden = true;
    let message = 'We couldn’t confirm your request. Please try again or call 732-281-2700.';
    try {
      const response = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(20000),
        body: JSON.stringify({
          id, token, topic, services: new FormData(services).getAll('service'), method,
          name: name.value.trim(), contact: address.value.trim(), preference: preference.value,
          note: note.value.trim(), website: website.value,
        }),
      });
      if (response.ok && (await response.json()).ok === true) {
        if (requestId !== id) return;
        clear();
        step(success);
        return;
      }
      if (response.status === 400) message = 'Check your contact details and remove any links or sensitive information.';
      if (response.status === 429) message = 'Please wait a minute before trying again, or call 732-281-2700.';
      if (response.status === 403) message = 'We couldn’t verify this request. Please try again or call 732-281-2700.';
    } catch {
      // Keep the review available for a retry with the same idempotency key.
    }
    if (requestId !== id) return;
    error.textContent = message;
    error.hidden = false;
    edit.disabled = false;
    submit.textContent = 'Send inquiry';
    void verification.open();
  });

  const syncHash = () => {
    if (location.hash === '#inquiry') openInquiry();
    else if (dialog.open) dialog.close();
  };
  syncHash();
  window.addEventListener('hashchange', syncHash);
}

initInquiry();
