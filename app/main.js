// Black Friday Deal Finder 2026: the list, the filters and one page per deal,
// on hash routes. The deals live in data.js, so the site needs no network to
// show them; each deal links out to its store and names its source.
//
//   #/               the board, with search and filters
//   #/deal/<id>      one deal, with its evidence
//   #/method         how a deal earns its verdict
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { DEALS, META } from './data.js';
import { applyFilters, dealPage, list, methodPage, missing } from './views.js';

const app = document.getElementById('app');
const statsBox = document.getElementById('stats');

const categories = [...new Set(DEALS.map((d) => d.category))];
const stores = [...new Set(DEALS.map((d) => d.store))];

/** The filters, read from the URL hash so a filtered view is a link. */
function filtersFromHash() {
  const params = new URLSearchParams(location.hash.split('?')[1] ?? '');
  return {
    q: params.get('q') ?? '',
    category: params.get('category') ?? 'All',
    store: params.get('store') ?? 'All',
    minOff: Number(params.get('minoff') ?? 0) || 0,
    sort: params.get('sort') ?? 'off',
  };
}

function hashFor(f) {
  const params = new URLSearchParams();
  if (f.q) params.set('q', f.q);
  if (f.category !== 'All') params.set('category', f.category);
  if (f.store !== 'All') params.set('store', f.store);
  if (f.minOff) params.set('minoff', String(f.minOff));
  if (f.sort !== 'off') params.set('sort', f.sort);
  const query = params.toString();
  return `#/${query ? `?${query}` : ''}`;
}

function renderStats() {
  const offs = DEALS.map((d) => Math.round((1 - d.price / d.was) * 100));
  const best = DEALS.reduce((a, b) => (b.price / b.was < a.price / a.was ? b : a));
  const saved = DEALS.reduce((sum, d) => sum + (d.was - d.price), 0);
  const avg = Math.round(offs.reduce((a, b) => a + b, 0) / offs.length);
  statsBox.innerHTML =
    `<b>${DEALS.length} deals</b> checked ${META.checked_at_cst} · ` +
    `average <b>${avg}% off</b> · ` +
    `deepest cut <b>${best.title} (−${Math.round((1 - best.price / best.was) * 100)}%)</b> · ` +
    `total savings on the board <b>$${Math.round(saved).toLocaleString('en-US')}</b>`;
}

function render() {
  window.__shotReady = false;
  const dealMatch = location.hash.match(/^#\/deal\/([^/?]+)/);
  const methodMatch = location.hash.startsWith('#/method');
  if (dealMatch) {
    const found = DEALS.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : 'Not found'} | Black Friday Deal Finder 2026`;
    app.innerHTML = found ? dealPage(found) : missing();
  } else if (methodMatch) {
    document.title = 'How we check a deal | Black Friday Deal Finder 2026';
    app.innerHTML = methodPage();
  } else {
    document.title = 'Black Friday Deal Finder 2026 — Real deals, checked';
    const f = filtersFromHash();
    app.innerHTML = list(DEALS, f, categories, stores);
    const search = app.querySelector('#q');
    const store = app.querySelector('#store');
    const minoff = app.querySelector('#minoff');
    const sort = app.querySelector('#sort');
    const apply = () => {
      const next = { q: search.value, category: f.category, store: store.value, minOff: Number(minoff.value), sort: sort.value };
      history.replaceState(null, '', hashFor(next));
      render();
      const again = app.querySelector('#q');
      again.focus();
      again.setSelectionRange(again.value.length, again.value.length);
    };
    search.addEventListener('input', apply);
    store.addEventListener('change', apply);
    minoff.addEventListener('change', apply);
    sort.addEventListener('change', apply);
    app.querySelectorAll('.chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const next = { ...filtersFromHash(), category: chip.dataset.category };
        history.replaceState(null, '', hashFor(next));
        render();
      });
    });
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

renderStats();
window.addEventListener('hashchange', render);
render();
