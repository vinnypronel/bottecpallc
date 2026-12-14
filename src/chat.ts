import { matchChatIntent, QUICK_REPLIES, type ChatReply } from './data/chat-kb';

function createTextParagraphs(container: HTMLElement, text: string) {
  const lines = text.split('\n');
  for (const line of lines) {
    if (!line.trim()) continue;
    const p = document.createElement('p');
    p.textContent = line;
    container.appendChild(p);
  }
}

function renderBotReply(
  log: HTMLElement,
  reply: ChatReply,
) {
  const msg = document.createElement('div');
  msg.className = 'chat-msg chat-msg--bot';

  const bubble = document.createElement('div');
  bubble.className = 'chat-bubble';
  createTextParagraphs(bubble, reply.text);
  msg.appendChild(bubble);

  if (reply.links && reply.links.length > 0) {
    const linksWrap = document.createElement('div');
    linksWrap.className = 'chat-links';
    for (const link of reply.links) {
      const a = document.createElement('a');
      a.className = 'chat-link';
      a.href = link.href;
      a.textContent = link.label;
      linksWrap.appendChild(a);
    }
    msg.appendChild(linksWrap);
  }

  if (reply.actions && reply.actions.length > 0) {
    const actionsWrap = document.createElement('div');
    actionsWrap.className = 'chat-actions';
    for (const action of reply.actions) {
      if (action.type === 'inquiry') {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chat-action-btn';
        btn.textContent = action.label;
        btn.dataset.openInquiry = inquiryTopic(reply.id);
        actionsWrap.appendChild(btn);
      } else if (action.type === 'call' && action.href) {
        const a = document.createElement('a');
        a.className = 'chat-action-link';
        a.href = action.href;
        a.textContent = action.label;
        actionsWrap.appendChild(a);
      }
    }
    msg.appendChild(actionsWrap);
  }

  log.appendChild(msg);
  log.scrollTop = Math.min(log.scrollHeight, msg.offsetTop - 12);
}

function renderUserMessage(log: HTMLElement, text: string) {
  const msg = document.createElement('div');
  msg.className = 'chat-msg chat-msg--user';

  const bubble = document.createElement('div');
  bubble.className = 'chat-bubble';
  bubble.textContent = text;
  msg.appendChild(bubble);

  log.appendChild(msg);
  log.scrollTop = log.scrollHeight;
}

function inquiryTopic(intent: string) {
  if (intent === 'business' || intent === 'bookkeeping') return 'business';
  if (intent === 'trust') return 'estate';
  if (intent === 'retiree') return 'retirees';
  if (intent === 'notice') return 'tax-notices';
  return '';
}

// Check the small set of controls once per scroll frame. IntersectionObserver
// callbacks can lag a frame on fast swipes. The launcher must never take a
// tap meant for a form, a service link or the document checklist.
function watchLauncher(button: HTMLButtonElement, signal: AbortSignal) {
  const controls = document.querySelectorAll(
    'main :is(a, button, input, label, summary, textarea, select), .site-footer',
  );
  let pending = 0;
  function check() {
    pending = 0;
    const pos = button.getBoundingClientRect();
    let available = scrollY > 140;
    for (const el of controls) {
      if (!available) break;
      const r = el.getBoundingClientRect();
      if (r.left < pos.right + 6 && r.right > pos.left - 6 && r.top < pos.bottom + 6 && r.bottom > pos.top - 6) {
        available = false;
      }
    }
    button.classList.toggle('available', available);
  }
  function schedule() {
    if (!pending) pending = requestAnimationFrame(check);
  }
  const layout = new ResizeObserver(schedule);
  layout.observe(document.body);
  const classes = new MutationObserver(schedule);
  classes.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('toggle', schedule, {capture: true, signal});
  window.addEventListener('scroll', schedule, {passive: true, signal});
  window.addEventListener('resize', schedule, {signal});
  signal.addEventListener('abort', () => {
    layout.disconnect();
    classes.disconnect();
    cancelAnimationFrame(pending);
  });
}

document.addEventListener('astro:page-load', () => {
  const root = document.getElementById('botte-chat')!;
  const launcher = root.querySelector<HTMLButtonElement>('[data-chat-launcher]')!;
  const panel = root.querySelector<HTMLDialogElement>('[data-chat-panel]')!;
  const log = root.querySelector<HTMLElement>('[data-chat-log]')!;
  const chips = root.querySelector<HTMLElement>('[data-chat-chips]')!;
  const input = root.querySelector<HTMLInputElement>('[data-chat-input]')!;
  const events = new AbortController();
  watchLauncher(launcher, events.signal);
  let topic = '';

  function ask(question: string) {
    if (!question) return;
    if (/\b(?:\d[ -]?){9,}\b/.test(question)) {
      renderBotReply(log, {
        id: 'privacy',
        confidence: 1,
        text: 'Please ask without personal numbers or account details. For private matters, call 732-281-2700.',
      });
      return;
    }
    renderUserMessage(log, question);
    const reply = matchChatIntent(question);
    renderBotReply(log, reply);
    topic = inquiryTopic(reply.id) || topic;
    chips.querySelector<HTMLButtonElement>('[data-open-inquiry]')!.dataset.openInquiry = topic;
  }

  for (const label of QUICK_REPLIES) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chat-chip';
    chip.textContent = label;
    if (label === 'Start an inquiry') chip.dataset.openInquiry = '';
    else chip.addEventListener('click', () => ask(label));
    chips.appendChild(chip);
  }

  launcher.addEventListener('click', () => {
    panel.showModal();
    log.scrollTop = 0;
  });
  panel.addEventListener('click', event => {
    if (event.target === panel || (event.target instanceof Element && event.target.closest('a, [data-chat-close]'))) {
      panel.close();
    }
  });
  panel.addEventListener('close', () => {
    topic = input.value = '';
    chips.querySelector<HTMLButtonElement>('[data-open-inquiry]')!.dataset.openInquiry = '';
    while (chips.nextElementSibling) chips.nextElementSibling.remove();
    if (!document.querySelector('dialog[open]')) launcher.focus({preventScroll: true});
  });
  panel.querySelector('form')!.addEventListener('submit', event => {
    event.preventDefault();
    const question = input.value.trim();
    input.value = '';
    ask(question);
  });
  document.addEventListener('astro:before-swap', () => {
    events.abort();
    panel.close();
  }, {once: true});
});
