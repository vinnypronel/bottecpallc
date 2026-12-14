import { navigate } from 'astro:transitions/client';
import { SEARCH_ITEMS, type SearchItem } from './data/search-index';

interface ScoredItem {
  item: SearchItem;
  score: number;
}

function scoreItem(item: SearchItem, query: string, tokens: string[]): number {
  const title = item.title.toLowerCase();
  const category = item.category.toLowerCase();
  const summary = item.summary.toLowerCase();
  const keywords = item.keywords.map(k => k.toLowerCase());

  let total = 0;

  if (title === query) total += 50;
  else if (title.startsWith(query)) total += 25;
  else if (title.includes(query)) total += 15;

  for (const token of tokens) {
    let tokenScore = 0;

    if (title.includes(token)) {
      tokenScore += title.startsWith(token) ? 14 : 10;
    }

    for (const kw of keywords) {
      if (kw === token) {
        tokenScore += 12;
        break;
      }
      if (kw.includes(token)) {
        tokenScore += 8;
        break;
      }
    }

    if (category.includes(token)) {
      tokenScore += 5;
    }

    if (summary.includes(token)) {
      tokenScore += 3;
    }

    if (tokenScore === 0) return 0;
    total += tokenScore;
  }

  return total;
}

function searchItems(rawQuery: string): SearchItem[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return SEARCH_ITEMS;

  const tokens = query.split(/[^a-z0-9@-]+/).filter(t => t && !/^(the|my|how|to|do|does|your|what|where|is|you|can|i|we|a|are|s|when|about|for)$/.test(t));
  if (!tokens.length) return [];
  const scored: ScoredItem[] = [];

  for (const item of SEARCH_ITEMS) {
    const score = scoreItem(item, query, tokens);
    if (score > 0) {
      scored.push({ item, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.map(entry => entry.item);
}

function createResultElement(item: SearchItem, index: number, isActive: boolean): HTMLLIElement {
  const li = document.createElement('li');
  li.id = `site-search-opt-${index}`;
  li.setAttribute('role', 'option');
  li.setAttribute('aria-selected', String(isActive));
  if (isActive) li.classList.add('is-active');

  li.classList.add('site-search-item');
  li.dataset.url = item.url;
  if (item.url === '/#inquiry') li.dataset.openInquiry = '';

  const top = document.createElement('div');
  top.className = 'site-search-item-top';

  const title = document.createElement('span');
  title.className = 'site-search-item-title';
  title.textContent = item.title;

  const badge = document.createElement('span');
  badge.className = 'site-search-item-cat';
  badge.textContent = item.category;

  top.append(title, badge);

  const summary = document.createElement('p');
  summary.className = 'site-search-item-summary';
  summary.textContent = item.summary;

  li.append(top, summary);
  return li;
}

document.addEventListener('astro:page-load', () => {
  const trigger = document.querySelector<HTMLButtonElement>('#site-search-trigger');
  const dialog = document.querySelector<HTMLDialogElement>('#site-search-modal');
  const input = document.querySelector<HTMLInputElement>('#site-search-input');
  const resultsList = document.querySelector<HTMLUListElement>('#site-search-results');
  const emptyState = document.querySelector<HTMLElement>('#site-search-empty');
  const closeBtn = document.querySelector<HTMLButtonElement>('#site-search-close');

  if (!trigger || !dialog || !input || !resultsList || !emptyState || !closeBtn) return;

  const events = new AbortController();
  const opts = { signal: events.signal };

  let currentResults: SearchItem[] = SEARCH_ITEMS;
  let activeIndex = 0;

  function updateActive(nextIndex: number, scroll = true) {
    const items = resultsList!.querySelectorAll<HTMLLIElement>('li[role="option"]');
    if (!items.length) {
      input!.removeAttribute('aria-activedescendant');
      return;
    }

    activeIndex = ((nextIndex % items.length) + items.length) % items.length;

    items.forEach((li, idx) => {
      const selected = idx === activeIndex;
      li.classList.toggle('is-active', selected);
      li.setAttribute('aria-selected', String(selected));
      if (selected) {
        input!.setAttribute('aria-activedescendant', li.id);
        if (scroll) {
          li.scrollIntoView({ block: 'nearest' });
        }
      }
    });
  }

  function renderResults(query: string) {
    currentResults = searchItems(query);
    activeIndex = 0;
    resultsList!.replaceChildren();
    resultsList!.scrollTop = 0;

    if (currentResults.length === 0) {
      resultsList!.hidden = true;
      emptyState!.hidden = false;
      input!.removeAttribute('aria-activedescendant');
      return;
    }

    resultsList!.hidden = false;
    emptyState!.hidden = true;

    const fragment = document.createDocumentFragment();
    currentResults.forEach((item, idx) => {
      fragment.append(createResultElement(item, idx, idx === 0));
    });
    resultsList!.append(fragment);
    updateActive(0, false);
  }

  function openModal() {
    if (document.querySelector('dialog[open]:not(#mobile-menu)')) return;
    input!.value = '';
    renderResults('');
    dialog!.showModal();
    requestAnimationFrame(() => {
      input!.focus();
    });
  }

  function closeModal() {
    if (dialog!.open) {
      dialog!.close();
    }
  }

  trigger.addEventListener('click', openModal, opts);
  closeBtn.addEventListener('click', closeModal, opts);

  dialog.addEventListener(
    'click',
    event => {
      if (event.target === dialog) {
        closeModal();
      }
    },
    opts
  );

  dialog.addEventListener(
    'close',
    () => {
      const menuSearch = document.querySelector<HTMLButtonElement>('.menu-open #menu-search');
      if (!document.querySelector('dialog[open]:not(#mobile-menu)')) (menuSearch ?? trigger).focus({ preventScroll: true });
      input.value = '';
    },
    opts
  );

  input.addEventListener(
    'input',
    () => {
      renderResults(input.value);
    },
    opts
  );

  input.addEventListener(
    'keydown',
    event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
        return;
      }
      if (!currentResults.length) return;

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        updateActive(activeIndex + 1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        updateActive(activeIndex - 1);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        resultsList.querySelector<HTMLElement>('li.is-active')?.click();
      }
    },
    opts
  );

  resultsList.addEventListener(
    'mousemove',
    event => {
      const li = (event.target as Element).closest<HTMLLIElement>('li[role="option"]');
      if (!li) return;
      const items = Array.from(resultsList.querySelectorAll<HTMLLIElement>('li[role="option"]'));
      const idx = items.indexOf(li);
      if (idx !== -1 && idx !== activeIndex) {
        updateActive(idx, false);
      }
    },
    opts
  );

  resultsList.addEventListener(
    'click',
    event => {
      const option = (event.target as Element).closest<HTMLElement>('[data-url]');
      if (event.defaultPrevented || !option?.dataset.url) return;
      closeModal();
      document.querySelector<HTMLDialogElement>('#mobile-menu[open]')?.close();
      void navigate(option.dataset.url);
    },
    opts
  );

  document.addEventListener(
    'keydown',
    event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (dialog.open) {
          closeModal();
        } else {
          openModal();
        }
      }
    },
    opts
  );

  document.addEventListener(
    'astro:before-swap',
    () => {
      if (dialog.open) dialog.close();
      events.abort();
    },
    { once: true }
  );
});
