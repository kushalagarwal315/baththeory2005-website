/* Bath Theory website: optional extras on top of plain HTML pages.
   Shortlist, live WhatsApp messages, opening status, filters and search. Every page reads fine without it. */
{
document.documentElement.classList.add('js');
const WA = '916361740996';
const $ = (id) => document.getElementById(id);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inr = (n) => '₹' + Number(n).toLocaleString('en-IN');
const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CAT_NAME = { toilets: 'Toilets and seats', faucets: 'Faucets', showers: 'Showers', basins: 'Basins and vanities', baths: 'Baths and bath fillers', accessories: 'Accessories', kitchen: 'Kitchen' };

/* toast and copy */
let toastT;
function toast(msg) { const t = $('toast'); if (!t) return; t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200); }
async function copy(text) { try { await navigator.clipboard.writeText(text); toast('Copied'); } catch { toast('Copy was blocked. Select the text and copy it instead.'); } }

/* menu */
$('menuBtn')?.addEventListener('click', () => { const o = $('nav').classList.toggle('open'); $('menuBtn').setAttribute('aria-expanded', String(o)); });

/* opening status, in India time */
const HOURS = { Monday: [10, 19], Tuesday: [10, 19], Wednesday: [10, 19], Thursday: [10, 19], Friday: [10, 19], Saturday: [10, 19], Sunday: [10, 14] };
const DAYS = Object.keys(HOURS);
const hm = (h) => (h === 12 ? '12pm' : h > 12 ? (h - 12) + 'pm' : h + 'am');
function status() {
  let day, h;
  try {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'long', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    const g = (t) => p.find((x) => x.type === t)?.value; day = g('weekday'); h = Number(g('hour')) + Number(g('minute')) / 60;
  } catch { return; }
  const [a, b] = HOURS[day], next = DAYS[(DAYS.indexOf(day) + 1) % 7];
  const text = h >= a && h < b ? `Open now, until ${hm(b)}` : h < a ? `Closed now, opens at ${hm(a)} today` : `Closed now, opens ${next} at ${hm(HOURS[next][0])}`;
  $$('[data-status]').forEach((el) => { el.textContent = text; });
  $$('[data-open]').forEach((el) => { el.textContent = text; });
  $$('tr[data-day]').forEach((tr) => tr.classList.toggle('today', tr.dataset.day === day));
}
status(); setInterval(status, 60000);
const yr = $('yr'); if (yr) yr.textContent = new Date().getFullYear();

/* ---------- shortlist, kept on this device ---------- */
const KEY = 'bt-shortlist-v1', SL = new Map();
try { JSON.parse(localStorage.getItem(KEY) || '[]').forEach((x) => SL.set(x.sku, x)); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...SL.values()])); } catch {} };
const prod = (li) => ({ id: li.dataset.id, n: li.dataset.n, v: JSON.parse(li.dataset.v || '[]') });
function add(p, v) {
  if (SL.has(v[0])) SL.get(v[0]).q += 1; else SL.set(v[0], { sku: v[0], id: p.id, n: p.n, f: v[1], mrp: v[2], q: 1 });
  save(); render(); toast(`${p.n} added to your shortlist`);
}
function slText(name) {
  const items = [...SL.values()], total = items.reduce((a, x) => a + x.mrp * x.q, 0);
  return `Hello Bath Theory${name ? ', this is ' + name : ''}. My shortlist from your website:\n\n` +
    items.map((x, i) => `${i + 1}. ${x.n}${x.f ? ' (' + x.f + ')' : ''}\n   Code ${x.sku}, ${x.q} x ${inr(x.mrp)}`).join('\n') +
    `\n\nTotal at MRP: ${inr(total)}\nPlease confirm availability and your best price.`;
}
function sync() {
  $$('li.card[data-v]').forEach((li) => {
    const b = li.querySelector('[data-add]'); if (!b) return;
    const on = JSON.parse(li.dataset.v).some((v) => SL.has(v[0]));
    b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'On your shortlist' : 'Add to shortlist';
  });
}
function render() {
  const items = [...SL.values()];
  if ($('slCount')) $('slCount').textContent = items.reduce((a, x) => a + x.q, 0);
  if (!$('slList')) return;
  $('slEmpty').hidden = items.length > 0; $('slTotalRow').hidden = !items.length;
  $('slList').innerHTML = items.map((x) => `<li data-sku="${esc(x.sku)}"><div><div class="nm">${esc(x.n)}</div><div class="mt">${esc([x.f, 'Code ' + x.sku].filter(Boolean).join(', '))}</div><div class="mt">${inr(x.mrp)} each</div></div>
    <div class="qty"><button data-q="-1" aria-label="One fewer ${esc(x.n)}">−</button><output>${x.q}</output><button data-q="1" aria-label="One more ${esc(x.n)}">+</button></div></li>`).join('');
  $('slTotal').textContent = inr(items.reduce((a, x) => a + x.mrp * x.q, 0));
  $('slSend').href = waLink(slText($('sl-name').value.trim()));
  $('slSend').setAttribute('aria-disabled', String(!items.length));
  sync(); enquiry();
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-add]');
  if (a) {
    const li = a.closest('li.card'), p = prod(li), has = p.v.filter((v) => SL.has(v[0]));
    const want = $('ff')?.value; if (has.length) { has.forEach((v) => SL.delete(v[0])); save(); render(); toast('Removed from your shortlist'); } else add(p, p.v.find((v) => want && v[1] === want) || p.v[0]);
    return;
  }
  const s = e.target.closest('[data-addsku]');
  if (s) { const p = prod(s.closest('li.card')); add(p, p.v.find((v) => v[0] === s.dataset.addsku)); s.textContent = 'Add one more'; }
});
const dlg = $('slDlg');
const openDlg = () => { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); };
const closeDlg = () => { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); };
$('slBtn')?.addEventListener('click', () => { render(); openDlg(); });
dlg?.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) closeDlg(); });
$('slList')?.addEventListener('click', (e) => {
  const b = e.target.closest('[data-q]'); if (!b) return;
  const sku = b.closest('li').dataset.sku, x = SL.get(sku); x.q += Number(b.dataset.q); if (x.q <= 0) SL.delete(sku);
  save(); render();
});
$('sl-name')?.addEventListener('input', render);
$('slCopy')?.addEventListener('click', () => (SL.size ? copy(slText($('sl-name').value.trim())) : toast('Your shortlist is empty')));
$('slClear')?.addEventListener('click', () => { SL.clear(); save(); render(); });
$('slSend')?.addEventListener('click', (e) => { if (!SL.size) { e.preventDefault(); toast('Add a product first'); } });

/* ---------- enquiry form: the WhatsApp link is rebuilt as you type ---------- */
function enquiryText() {
  const v = (id) => $(id).value.trim();
  const ints = $$('#enq input[type=checkbox]:checked').map((c) => c.value);
  const l = [`Hello Bath Theory, this is ${v('e-name') || '(name)'}.`, `Phone: ${v('e-phone') || '(phone)'}`];
  if (v('e-area')) l.push(`Area: ${v('e-area')}`);
  l.push(`Project: ${$('e-type').value}`);
  if (ints.length) l.push(`Interested in: ${ints.join(', ')}`);
  if (v('e-visit')) l.push(`Visit: ${v('e-visit')}`);
  if (v('e-msg')) l.push('', v('e-msg'));
  if ($('e-sl').value === 'yes' && SL.size) { l.push('', 'My shortlist:'); [...SL.values()].forEach((x, i) => l.push(`${i + 1}. ${x.n}${x.f ? ' (' + x.f + ')' : ''}, code ${x.sku}, ${x.q} x ${inr(x.mrp)}`)); }
  return l.join('\n');
}
function enquiry() {
  if (!$('enq')) return;
  const t = enquiryText();
  $('e-preview').textContent = t; $('e-send').href = waLink(t);
  $('e-mail').href = `mailto:info@baththeory.in?subject=${encodeURIComponent('Enquiry from the website')}&body=${encodeURIComponent(t)}`;
}
function valid() {
  const n = $('e-name'), p = $('e-phone'), nOk = n.value.trim().length >= 2, d = p.value.replace(/\D/g, ''), pOk = d.length >= 10 && d.length <= 13;
  n.setAttribute('aria-invalid', String(!nOk)); $('e-name-err').textContent = nOk ? '' : 'Please add your name';
  p.setAttribute('aria-invalid', String(!pOk)); $('e-phone-err').textContent = pOk ? '' : 'Please add a 10-digit mobile number';
  if (!nOk) n.focus(); else if (!pOk) p.focus();
  return nOk && pOk;
}
if ($('enq')) {
  $('enq').addEventListener('input', enquiry); $('enq').addEventListener('change', enquiry);
  $('enq').addEventListener('submit', (e) => { e.preventDefault(); if (valid()) $('e-send').click(); });
  $('e-send').addEventListener('click', (e) => { if (!valid()) e.preventDefault(); else toast('Opening WhatsApp with your message'); });
  $('e-mail').addEventListener('click', (e) => { if (!valid()) e.preventDefault(); });
  $('e-copy').addEventListener('click', () => copy(enquiryText()));
}

/* ---------- category pages: filter the cards already on the page ---------- */
if ($('fq')) {
  const list = $('results'), cards = $$('li.card', list), order = cards.slice();
  const run = () => {
    const words = $('fq').value.toLowerCase().split(/\s+/).filter(Boolean), t = $('ft').value, f = $('ff').value, s = $('fs').value;
    let shown = 0;
    cards.forEach((li) => {
      const ok = (!t || li.dataset.t === t) && (!f || li.dataset.f.split('|').includes(f)) && words.every((w) => li.dataset.h.includes(w));
      li.hidden = !ok; if (ok) shown++;
    });
    const sorted = s === 'lo' ? cards.slice().sort((a, b) => a.dataset.p - b.dataset.p) : s === 'hi' ? cards.slice().sort((a, b) => b.dataset.p - a.dataset.p)
      : s === 'az' ? cards.slice().sort((a, b) => a.dataset.n.localeCompare(b.dataset.n)) : order;
    sorted.forEach((li) => list.appendChild(li));
    $('resCount').textContent = shown === cards.length ? `${cards.length} products` : `${shown} of ${cards.length} products`;
    $('empty').hidden = shown > 0;
  };
  let T; $('fq').addEventListener('input', () => { clearTimeout(T); T = setTimeout(run, 120); });
  $('fq').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.isComposing && e.keyCode !== 229) run(); } });
  ['ft', 'ff', 'fs'].forEach((id) => $(id).addEventListener('change', run));
}

/* ---------- price list search: across every category ---------- */
if ($('searchOut')) {
  const params = new URLSearchParams(location.search);
  let DATA = null, THUMBS = null, rows = [], shown = 48;
  const sw = (f) => { const s = (f || '').toLowerCase(); return /chrome/.test(s) ? 'f-chrome' : /rose/.test(s) ? 'f-rose' : /gold|brass/.test(s) ? 'f-gold' : /bronze|copper/.test(s) ? 'f-bronze' : /black|graphite|anthracite/.test(s) || s === 'k4' ? 'f-black' : /nickel|stainless|steel/.test(s) ? 'f-nickel' : /white|ice|almond/.test(s) ? 'f-white' : /grey|gray|dgs|stone/.test(s) ? 'f-grey' : ''; };
  const thumb = (p) => {
    const t = THUMBS?.items?.[p.id]; if (!t) return `<span class="ph-name">${esc(p.r || p.t || p.n)}</span>`;
    const C = THUMBS.cols, R = THUMBS.rows;
    return `<span class="sp" style="background-image:url(thumbs/${t[0]}.webp);background-size:${C * 100}% ${R * 100}%;background-position:${t[1] / (C - 1) * 100}% ${t[2] / (R - 1) * 100}%" role="img" aria-label="${esc(p.n)}"></span>`;
  };
  const card = (p) => {
    const v = p.v, lo = v[0][2], multi = v.length > 1 && v.some((x) => x[2] !== lo), fins = [...new Set(v.map((x) => x[1]).filter(Boolean))];
    const rowsH = v.map((x) => `<tr><td>${esc(x[1] || 'Standard')}</td><td><code class="sku">${esc(x[0])}</code></td><td class="r">${inr(x[2])}</td><td class="js-only"><button class="btn sm" data-addsku="${esc(x[0])}">Add</button></td></tr>`).join('');
    const detail = v.length > 1 ? `<details class="fins"><summary>${v.length} finishes and codes</summary><table class="variants"><thead><tr><th>Finish</th><th>Code</th><th class="r">MRP</th><th class="js-only"></th></tr></thead><tbody>${rowsH}</tbody></table></details>`
      : `<span class="meta">Code <code class="sku">${esc(v[0][0])}</code>${v[0][1] ? ', ' + esc(v[0][1]) : ''}</span>`;
    return `<li class="card" data-id="${esc(p.id)}" data-n="${esc(p.n)}" data-v="${esc(JSON.stringify(v))}"><div class="pic">${thumb(p)}</div><div class="wl"><h3>${esc(p.n)}</h3>
      <span class="meta">${esc([p.r, CAT_NAME[p.c]].filter(Boolean).join(', '))}</span><span class="mrp">${multi ? 'From ' : ''}${inr(lo)}</span>
      ${fins.length > 1 ? `<span class="swatches">${fins.slice(0, 8).map((f) => `<span class="sw ${sw(f)}" title="${esc(f)}"></span>`).join('')}</span>` : ''}${detail}</div>
      <button class="btn sm add js-only" data-add>Add to shortlist</button></li>`;
  };
  const show = () => {
    $('searchOut').hidden = false;
    $('results').innerHTML = rows.slice(0, shown).map(card).join('');
    $('moreBtn').hidden = rows.length <= shown;
    $('resCount').textContent = rows.length ? `${rows.length.toLocaleString('en-IN')} product${rows.length === 1 ? '' : 's'}${rows.length > shown ? `, showing ${shown}` : ''}` : 'Nothing matches that yet. Try a range name such as Vive, Cuff or Purewash.';
    sync();
  };
  const search = async (q, range) => {
    if (!DATA) {
      $('searchOut').hidden = false; $('resCount').textContent = 'Loading the price list';
      try {
        [DATA, THUMBS] = await Promise.all([fetch('catalog.json').then((r) => r.json()), fetch('thumbs/map.json').then((r) => (r.ok ? r.json() : null)).catch(() => null)]);
        DATA.forEach((p) => { p._h = (p.n + ' ' + p.r + ' ' + p.t + ' ' + CAT_NAME[p.c] + ' ' + p.v.map((v) => v.join(' ')).join(' ')).toLowerCase(); });
      } catch { $('resCount').textContent = 'The price list could not load. Open a category below instead.'; return; }
    }
    const words = (q || '').toLowerCase().split(/\s+/).filter(Boolean);
    rows = DATA.filter((p) => (!range || p.r === range) && words.every((w) => p._h.includes(w)));
    if (words.length) rows.sort((a, b) => b.n.toLowerCase().startsWith(words[0]) - a.n.toLowerCase().startsWith(words[0]));
    shown = 48; show();
  };
  const q0 = params.get('q') || '', r0 = params.get('range') || '';
  if (q0 || r0) { $('q').value = q0 || r0; search(q0, r0); }
  let T;
  $('q').addEventListener('input', () => {
    clearTimeout(T);
    T = setTimeout(() => {
      const q = $('q').value.trim();
      try { history.replaceState(null, '', q ? '?q=' + encodeURIComponent(q) : location.pathname); } catch {}
      if (q.length >= 2) search(q); else $('searchOut').hidden = true;
    }, 200);
  });
  $('q').closest('form').addEventListener('submit', (e) => { e.preventDefault(); if (!e.isComposing) search($('q').value.trim()); });
  $('moreBtn').addEventListener('click', () => { shown += 48; show(); });
}

/* ---------- rail and reveal ---------- */
$$('[data-rail]').forEach((b) => b.addEventListener('click', () => {
  const rail = $(b.dataset.rail), item = rail?.firstElementChild; if (!item) return;
  rail.scrollBy({ left: Number(b.dataset.dir) * (item.getBoundingClientRect().width + 32) * 2, behavior: still ? 'auto' : 'smooth' });
}));
if ('IntersectionObserver' in window && !still) {
  const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach((el) => io.observe(el));
} else $$('.rv').forEach((el) => el.classList.add('in'));

render();
}
