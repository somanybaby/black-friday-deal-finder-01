// HTML for the deal finder, built from the deal data in data.js. Every value
// is escaped before it goes into the page. The verdict badge is the site's
// "is it really a deal" signal: it comes from the deal's own `signal` field
// plus the discount the code computes from price and was — never from a
// hand-written percentage.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** Dollars with cents only when the amount has them (no $1,300.00 float artefacts). */
const usd = (n) => `$${(Math.round(Number(n) * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => Math.round((d.was - d.price) * 100) / 100;
const checkedText = (iso) =>
  new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Shanghai' }) + ' CST';

const VERDICTS = {
  lowest: { cls: 'verdict-real', label: 'REAL DEAL — lowest we have seen' },
  good: { cls: 'verdict-good', label: 'GOOD DEAL — a solid cut' },
  modest: { cls: 'verdict-modest', label: 'MODEST — small cut, buy only if you need it' },
};

export function verdictBadge(d) {
  const v = VERDICTS[d.signal] ?? VERDICTS.modest;
  return `<p class="verdict ${v.cls}"><b>${v.label}</b>${percentOff(d)}% off the usual price.</p>`;
}

export function card(d) {
  return `<li class="card">
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <p class="meta"><span class="pill">${escape(d.store)}</span><span class="pill">${escape(d.category)}</span></p>
  <p class="price-row"><span class="price">${usd(d.price)}</span><span class="was">${usd(d.was)}</span><span class="off">−${percentOff(d)}%</span></p>
  <p class="save">You save ${usd(saved(d))}</p>
  ${verdictBadge(d)}
  <p class="evidence">${escape(d.evidence)}</p>
  <a class="store-link" href="${escape(d.url)}" rel="noopener" target="_blank">View at ${escape(d.store)} ↗</a>
  <p class="checked">Checked ${checkedText(d.checked)}</p>
</li>`;
}

/** The current filters: query text, one category, one store, a minimum discount, a sort. */
export function applyFilters(deals, f) {
  const q = f.q.trim().toLowerCase();
  let shown = deals.filter(
    (d) =>
      (f.category === 'All' || d.category === f.category) &&
      (f.store === 'All' || d.store === f.store) &&
      percentOff(d) >= f.minOff &&
      (q === '' || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)),
  );
  const by = {
    off: (a, b) => percentOff(b) - percentOff(a),
    save: (a, b) => saved(b) - saved(a),
    price: (a, b) => a.price - b.price,
  };
  shown = [...shown].sort(by[f.sort] ?? by.off);
  return shown;
}

export function list(deals, f, categories, stores) {
  const shown = applyFilters(deals, f);
  const chips = ['All', ...categories]
    .map(
      (c) =>
        `<button class="chip" type="button" data-category="${escape(c)}" aria-pressed="${f.category === c}">${escape(c)}</button>`,
    )
    .join('');
  const storeOptions = ['All', ...stores]
    .map((s) => `<option value="${escape(s)}"${f.store === s ? ' selected' : ''}>${escape(s)}</option>`)
    .join('');
  const body =
    shown.length === 0
      ? '<p class="empty">No deal matches those filters. Try clearing the search or lowering the discount.</p>'
      : `<ul class="deals">${shown.map(card).join('')}</ul>`;
  return `<section class="controls" aria-label="Find a deal">
  <input type="search" id="q" placeholder="Search deals — try “AirPods”, “OLED”, “vacuum”…" value="${escape(f.q)}" aria-label="Search deals">
  <label>Store <select id="store">${storeOptions}</select></label>
  <label>At least <select id="minoff">
    ${[0, 20, 30, 40, 50]
      .map((n) => `<option value="${n}"${f.minOff === n ? ' selected' : ''}>${n}% off</option>`)
      .join('')}
  </select></label>
  <label>Sort <select id="sort">
    <option value="off"${f.sort === 'off' ? ' selected' : ''}>Biggest % off</option>
    <option value="save"${f.sort === 'save' ? ' selected' : ''}>Biggest $ saving</option>
    <option value="price"${f.sort === 'price' ? ' selected' : ''}>Lowest price</option>
  </select></label>
</section>
<div class="chips" role="group" aria-label="Category">${chips}</div>
<p class="count">Showing <b>${shown.length}</b> of ${deals.length} deals.</p>
${body}`;
}

export function dealPage(d) {
  return `<p><a class="back" href="#/">&larr; All deals</a></p>
<article class="detail">
  <h1>${escape(d.title)}</h1>
  <p class="meta"><span class="pill">${escape(d.store)}</span><span class="pill">${escape(d.category)}</span></p>
  <p class="price-row"><span class="price">${usd(d.price)}</span><span class="was">${usd(d.was)}</span><span class="off">−${percentOff(d)}%</span></p>
  <p class="save">You save ${usd(saved(d))} off the usual price of ${usd(d.was)}.</p>
  ${verdictBadge(d)}
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Checked</dt><dd>${checkedText(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)} — <a class="source-link" href="${escape(d.source_url)}" rel="noopener" target="_blank">open the source ↗</a></dd>
  </dl>
  <div class="why">
    <h2>Why we believe this price</h2>
    <p>${escape(d.evidence)}</p>
  </div>
  <p><a class="store-link" href="${escape(d.url)}" rel="noopener" target="_blank">View at ${escape(d.store)} ↗</a></p>
</article>`;
}

export function methodPage() {
  return `<p><a class="back" href="#/">&larr; All deals</a></p>
<article class="method">
  <h1>How we check a deal</h1>
  <p>A “70% off” tag means nothing on its own: a store can raise the “was” price first. So every deal on this board passed three checks before it was listed.</p>
  <ol>
    <li><b>The price is real.</b> Each sale price was read from the store's own product page or a published deals roundup dated 21–26 Nov 2026, and re-checked on 27 Nov 2026 at 16:00 CST. The source is named on every deal page.</li>
    <li><b>The “was” price is real.</b> The usual price is the store's own list or comparable value, not a number invented for the sale. Where two stores list the same item, the board says so.</li>
    <li><b>The verdict is earned.</b> “Real deal” means the price matches or beats the lowest price the sources tracked this season. “Good deal” means a solid cut (usually 20–30% off) on an item that rarely drops. “Modest” means the cut is real but small — buy it only if you already wanted it.</li>
  </ol>
  <p>Prices move fast in Black Friday week: a deal listed here can sell out or change. Tap “View at the store” to see the live price before you buy.</p>
</article>`;
}

export function missing() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
