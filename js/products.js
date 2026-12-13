/**
 * Developed by Mohammad Rameez Imdad (Rameez Scripts)
 * WhatsApp: https://wa.me/923435347417 (For Custom Projects)
 * YouTube: https://www.youtube.com/@rameezimdad (Subscribe for more!)
 */
// products + deals pages: the shop's own list, every price the AI quotes is worked out from it
import { $, esc, bg, toast, busy, ago, confirmBox, toCSV, download, parseCSV, waFormat } from './ui.js';
import { getCfg, demoSeq, csvList, parseAddons, localDay, dealLive, dealWho } from './cfg.js';

let rows = [], deals = [], waits = [], table = null, built = false, dtable = null, dbuilt = false, wtable = null, wbuilt = false, stage = 'all', wstage = 'wait', cur = 'Rs';
const money = n => (+n || 0).toLocaleString('en-US');
const counted = p => p.stock !== '' && p.stock != null;
const isOut = p => counted(p) && +p.stock <= 0, isLow = p => counted(p) && +p.stock > 0 && +p.low > 0 && +p.stock <= +p.low;
const stockPill = p => !counted(p) ? '<span class="tb-pill zero">Not counted</span>' : isOut(p) ? '<span class="pill c-error"><i class="fa-solid fa-ban"></i> Out</span>'
  : isLow(p) ? `<span class="pill c-human"><i class="fa-solid fa-triangle-exclamation"></i> ${money(p.stock)} left</span>` : `<span class="tb-pill ok">${money(p.stock)}</span>`;
const opts = p => [p.sizes && `Sizes: ${p.sizes}`, p.colours && `Colours: ${p.colours}`, p.addons && `Add-ons: ${p.addons}`].filter(Boolean).join(' · ');
const STAGES = { all: ['All', 'fa-layer-group', () => true], on: ['Selling', 'fa-store', p => p.on !== false], low: ['Low stock', 'fa-triangle-exclamation', isLow],
  out: ['Out of stock', 'fa-ban', isOut], off: ['Not selling', 'fa-toggle-off', p => p.on === false] };
const ACT = '<button class="nav-btn ic-edit" data-act="edit" aria-label="Edit" title="Edit"><i class="fa-solid fa-pen"></i></button>'
  + '<button class="nav-btn ic-del" data-act="del" aria-label="Delete" title="Delete"><i class="fa-solid fa-trash"></i></button>';
const tabOpts = (el, data, placeholder, columns, extra = {}) => new Tabulator(el, {
  data, layout: 'fitColumns', responsiveLayout: 'collapse', placeholder, renderVertical: 'basic',   // 10 a page: no virtual fill (it loops when row height follows width)
  pagination: 'local', paginationSize: 10, paginationSizeSelector: [10, 25, 50, 100, true], paginationCounter: 'rows', movableColumns: true, columns, ...extra });

// products table
const build = () => {
  table = tabOpts($('prodTable'), rows, 'No products yet. Add them here, import a CSV, or bring them in from your menu Sheet.', [
    { title: 'Product', field: 'name', minWidth: 180, formatter: c => { const p = c.getData(); return `<b>${esc(p.name)}</b>${p.cat ? `<small class="sub tb-sub">${esc(p.cat)}</small>` : ''}`; } },
    { title: 'Price', field: 'price', sorter: 'number', hozAlign: 'right', minWidth: 100, formatter: c => `<b class="num tb-money">${esc(cur)} ${money(c.getValue())}</b>` },
    { title: 'Options', field: 'optsLine', minWidth: 180, formatter: c => `<span class="clip">${esc(c.getValue() || '-')}</span>` },
    { title: 'Stock', field: 'stockN', sorter: 'number', minWidth: 110, formatter: c => stockPill(c.getData()) },
    { title: 'Selling', field: 'on', minWidth: 100, formatter: c => c.getValue() === false ? '<span class="tb-pill off">No</span>' : '<span class="tb-pill ok">Yes</span>' },
    { title: 'Waiting', field: 'waitN', sorter: 'number', minWidth: 96, formatter: c => +c.getValue() ? `<span class="pill c-new"><i class="fa-solid fa-bell"></i> ${+c.getValue()}</span>` : '<span class="sub">-</span>' },
    { title: 'Actions', field: 'id', headerSort: false, download: false, width: 96, hozAlign: 'right', formatter: () => ACT,
      cellClick: (e, c) => { const b = e.target.closest('[data-act]'); b && (b.dataset.act === 'edit' ? openForm(c.getData()) : remove([c.getData().id])); } }
  ], { selectableRows: 'highlight', rowHeader: { formatter: 'rowSelection', titleFormatter: 'rowSelection', titleFormatterParams: { rowRange: 'active' }, headerSort: false, resizable: false,
    frozen: true, headerHozAlign: 'center', hozAlign: 'center', width: 46, download: false, cellClick: (e, c) => c.getRow().toggleSelect() } });
  table.on('rowSelectionChanged', d => { $('prodSel').textContent = d.length; document.querySelectorAll('[data-pbulk]').forEach(b => b.disabled = !d.length); });
  table.on('tableBuilt', () => { built = true; table.setData(rows); applyFilter(); });
};
const applyFilter = () => {
  if (!built) return;
  const k = $('prodSearch').value.trim().toLowerCase();
  table.setFilter(p => STAGES[stage][2](p) && (!k || `${p.name} ${p.cat} ${p.optsLine}`.toLowerCase().includes(k)));
};
const pipe = () => {
  $('prodPipe').innerHTML = Object.entries(STAGES).map(([s, [l, ic, fn]]) => `<button role="tab" aria-selected="${s === stage}" class="${s === stage ? 'active' : ''}" data-stage="${s}">
    <i class="fa-solid ${ic}"></i> ${l} <b>${rows.filter(fn).length}</b></button>`).join('');
};
const kpiBox = ([cls, val, label, ic, act, more]) => `<div class="small-box ${cls}"><div class="inner"><h3>${val}</h3><p>${label}</p></div><i class="icon fa-solid ${ic}"></i>
  <button type="button" class="small-box-footer" ${act === 'deals' ? 'data-go="deals"' : `data-kact="${act}"`}>${more} <i class="fa-solid fa-circle-arrow-right"></i></button></div>`;
const kpis = () => {
  $('prodKpis').innerHTML = [['bg-info', rows.filter(STAGES.on[2]).length, 'Selling now', 'fa-store', 'on', 'See them'], ['bg-danger', rows.filter(isLow).length, 'Low stock', 'fa-triangle-exclamation', 'low', 'See low stock'],
    ['bg-navy', rows.filter(isOut).length, 'Out of stock', 'fa-ban', 'out', 'See out of stock'], ['bg-success', deals.filter(d => dealLive(d)).length, 'Deals running today', 'fa-tags', 'deals', 'Open deals']].map(kpiBox).join('');
};
$('prodKpis').addEventListener('click', e => {
  const b = e.target.closest('[data-kact]');
  if (!b) return;
  stage = b.dataset.kact; pipe(); applyFilter(); $('prodPipe').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

const load = async () => {
  const st = await chrome.storage.local.get(['products', 'deals', 'orders', 'waits']), cfg = await getCfg();
  cur = cfg.orderCur || 'Rs';
  waits = (st.waits || []).filter(w => w.st === 'wait' || Date.now() - Date.parse(w.toldAt || w.at) < 30 * 864e5);
  const wn = {}; waits.forEach(w => w.st === 'wait' && (wn[w.pid] = (wn[w.pid] || 0) + 1));
  rows = (st.products || []).map(p => ({ ...p, optsLine: opts(p), stockN: counted(p) ? +p.stock : -1, waitN: wn[p.id] || 0 }));
  const used = {}; (st.orders || []).forEach(o => o.dealId && o.type !== 'lead' && o.status !== 'cancelled' && (used[o.dealId] = (used[o.dealId] || 0) + 1));   // coupon uses
  deals = (st.deals || []).map(d => ({ ...d, used: used[d.id] || 0 }));
  const need = rows.filter(p => p.on !== false && (isLow(p) || isOut(p))).length;   // clears when restocked
  $('pillStock').hidden = !need;
  $('pillStock').textContent = need > 99 ? '99+' : need;
  $('prodCount').textContent = rows.length;
  $('dealCount').textContent = deals.length;
  pipe(); kpis();
  built && (table.replaceData(rows), applyFilter());
  dbuilt && dtable.replaceData(deals);
  $('waitCount').textContent = waits.filter(w => w.st === 'wait').length;
  wpipe();
  wbuilt && (wtable.replaceData(waits), wfilter());
};

// product form: form LEFT, the product + what the AI reads RIGHT
const f = $('prodForm'), fdlg = $('prodFormDlg');
let editId = null;
const pane = (dlg, p) => {
  dlg.querySelectorAll('[data-pane]').forEach(b => b.classList.toggle('active', b.dataset.pane === p));
  dlg.querySelectorAll('[data-pane-box]').forEach(b => b.classList.toggle('show', b.dataset.paneBox === p));
};
const kv = (k, v) => v !== '' && v != null ? `<div class="kv"><span>${esc(k)}</span><b>${esc(v)}</b></div>` : '';
const card = (title, ic, body) => `<div class="ord-card"><h4><i class="fa-solid ${ic}"></i> ${title}</h4>${body}</div>`;
const formRow = () => ({ id: editId, name: f.name.value.trim(), cat: f.cat.value.trim(), price: f.price.value, stock: f.stock.value.trim(), low: f.low.value, img: f.img.value.trim(),
  sizes: csvList(f.sizes.value).join(', '), colours: csvList(f.colours.value).join(', '), addons: parseAddons(f.addons.value).map(a => a.price ? `${a.name} +${a.price}` : a.name).join(', '), on: f.on.checked });
const preview = () => {
  const p = formRow(), adds = parseAddons(p.addons);
  $('pfPreview').innerHTML = card(esc(p.name || 'New product'), 'fa-box', kv('Category', p.cat) + kv('Price', p.price !== '' ? `${cur} ${money(p.price)}` : '') + kv('In stock', p.stock === '' ? 'Not counted' : money(p.stock))
    + kv('Sizes', p.sizes) + kv('Colours', p.colours) + adds.map(a => kv(`+ ${a.name}`, `${cur} ${money(a.price)}`)).join('') + kv('Selling now', p.on ? 'Yes' : 'No'))
    + `<p class="sub need">${!p.name ? 'Still needed: the name' : p.price === '' ? 'Still needed: the price' : 'Ready to save'}</p>`;
  $('pfAiPrev').innerHTML = waFormat(p.on ? `- ${p.name || 'Product'}${p.cat ? ` [${p.cat}]` : ''}: ${cur} ${money(p.price)}${p.sizes ? ` · sizes: ${p.sizes}` : ''}${p.colours ? ` · colours: ${p.colours}` : ''}${p.addons ? ` · add-ons: ${p.addons}` : ''}${p.stock === '' ? '' : +p.stock <= 0 ? ' · OUT OF STOCK' : ` · ${p.stock} left`}`
    : 'Not selling: the AI does not offer it.');
};
const openForm = async p => {
  editId = p?.id || null;
  cur = (await getCfg()).orderCur || 'Rs';
  fdlg.querySelectorAll('.cur-u').forEach(u => u.textContent = cur);
  $('prodFormTitle').innerHTML = `<i class="fa-solid ${editId ? 'fa-pen' : 'fa-box'}"></i> ${editId ? `Edit ${esc(p.name)}` : 'Add product'}`;
  f.name.value = p?.name || ''; f.cat.value = p?.cat || ''; f.price.value = p ? +p.price || 0 : ''; f.stock.value = p && counted(p) ? +p.stock : ''; f.low.value = p?.low ? +p.low : '';
  f.img.value = p?.img || ''; f.sizes.value = p?.sizes || ''; f.colours.value = p?.colours || ''; f.addons.value = p?.addons || ''; f.on.checked = p ? p.on !== false : true;
  f.querySelectorAll('.bad').forEach(x => x.classList.remove('bad'));
  pane(fdlg, 'form'); preview();
  fdlg.showModal();
  setTimeout(() => f.name.focus(), 50);
};
fdlg.addEventListener('click', e => { e.target.closest('[data-close]') && fdlg.close(); const t = e.target.closest('[data-pane]'); t && pane(fdlg, t.dataset.pane); });
f.addEventListener('input', preview);
f.onsubmit = async e => {
  e.preventDefault();
  const p = formRow();
  if (!p.name) { f.name.classList.add('bad'); f.name.focus(); return toast('Write the product name', true); }
  if (p.price === '') { f.price.classList.add('bad'); f.price.focus(); return toast('Write the price', true); }
  const btn = $('prodSave');
  busy(btn, true);
  try {
    const r = await bg({ type: 'prodPut', p });
    if (!r.ok) return toast(r.err, true);
    fdlg.close();
    toast(editId ? 'Product updated' : 'Product added');
  } finally { busy(btn, false); }
};
$('prodDemo').onclick = () => { // demo set #n
  const n = demoSeq('product');
  f.name.value = `Product ${n}`; f.cat.value = n % 2 ? 'Category A' : 'Category B'; f.price.value = 1000 + (n % 5) * 500; f.stock.value = 20; f.low.value = 5; f.img.value = '';
  f.sizes.value = n % 2 ? 'Small, Medium, Large' : ''; f.colours.value = n % 3 ? '' : 'Red, Blue'; f.addons.value = n % 2 ? 'Gift wrap +100' : ''; f.on.checked = true;
  preview();
};
$('prodAdd').onclick = () => openForm(null);

const remove = async ids => {
  if (!(await confirmBox(`Delete ${ids.length > 1 ? `${ids.length} products` : 'this product'}?`, 'The AI stops offering it. Orders already taken keep their items.'))) return;
  const r = await bg({ type: 'prodDel', ids });
  r.ok ? toast('Deleted') : toast(r.err, true);
};
document.querySelectorAll('[data-pbulk]').forEach(b => b.onclick = async () => {
  const ids = table.getSelectedData().map(d => d.id);
  if (!ids.length) return;
  if (b.dataset.pbulk === 'del') await remove(ids);
  else { busy(b, true); const r = await bg({ type: 'prodSet', ids, on: b.dataset.pbulk === 'on' }); busy(b, false); r.ok ? toast(b.dataset.pbulk === 'on' ? 'Selling' : 'Not selling') : toast(r.err, true); }
  table.deselectRow();
});
$('prodPipe').addEventListener('click', e => { const b = e.target.closest('[data-stage]'); b && (stage = b.dataset.stage, pipe(), applyFilter()); });
$('prodSearch').oninput = applyFilter;

// csv: export · template · import (same name = updated) · from the menu Sheet
const COLS = ['name', 'category', 'price', 'stock', 'low at', 'sizes', 'colours', 'add-ons', 'photo', 'selling'];
$('prodCsv').onclick = () => {
  const list = built ? table.getData('active') : rows;
  if (!list.length) return toast('No products to export', true);
  download('products.csv', toCSV([COLS, ...list.map(p => [p.name, p.cat, p.price, counted(p) ? p.stock : '', p.low || '', p.sizes, p.colours, p.addons, p.img, p.on === false ? 'No' : 'Yes'])]));
};
$('prodTpl').onclick = () => download('products-template.csv', toCSV([COLS, ['Product 1', 'Category A', 1000, 20, 5, 'Small, Medium, Large', 'Red, Blue', 'Gift wrap +100', '', 'Yes']]));
$('prodImp').onclick = () => $('prodFile').click();
$('prodFile').onchange = async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  const [head = [], ...data] = parseCSV(await file.text()), ix = Object.fromEntries(COLS.map(c => [c, head.findIndex(h => h.trim().toLowerCase() === c)]));
  if (ix.name < 0 || ix.price < 0) return toast('The file needs "name" and "price" columns. Download the template.', true);
  const at = (r, c) => ix[c] < 0 ? undefined : r[ix[c]];
  const list = data.filter(r => r.some(Boolean)).map(r => ({ name: at(r, 'name'), cat: at(r, 'category'), price: at(r, 'price'), stock: at(r, 'stock') ?? '', low: at(r, 'low at'), sizes: at(r, 'sizes'), colours: at(r, 'colours'),
    addons: at(r, 'add-ons'), img: at(r, 'photo'), on: !/^(no|0|false)$/i.test(String(at(r, 'selling') ?? 'yes').trim()) }));
  if (!list.length) return toast('The file has no rows', true);
  if (!(await confirmBox(`Import ${list.length} products?`, 'A product with the same name is updated, a new name is added. Rows with no name or price are skipped.', { ok: 'Import', danger: false }))) return;
  busy($('prodImp'), true);
  const r = await bg({ type: 'prodImport', rows: list });
  busy($('prodImp'), false);
  r.ok ? toast(`${r.added} added, ${r.updated} updated${r.skipped ? `, ${r.skipped} skipped` : ''}`) : toast(r.err, true);
};
$('prodSheet').onclick = async () => {
  if (!(await confirmBox('Bring products in from your menu Sheet?', 'Each row with a name and a price becomes a product (same name = updated). From then on the AI uses this list, not the Sheet.', { ok: 'Import', danger: false }))) return;
  busy($('prodSheet'), true);
  const r = await bg({ type: 'prodFromSheet' });
  busy($('prodSheet'), false);
  r.ok ? toast(`${r.added} added, ${r.updated} updated${r.skipped ? `, ${r.skipped} skipped` : ''}`) : toast(r.err, true);
};

// deals
const dealState = d => d.on === false ? ['Off', 'c-skip'] : +d.max && (+d.used || 0) >= +d.max ? ['Used up', 'c-error'] : dealLive(d) ? ['Running', 'c-sent'] : d.from && d.from > localDay() ? ['Starts later', 'c-new'] : ['Ended', 'c-error'];
const dealOff = d => d.type === 'off' ? `${cur} ${money(d.value)} off` : `${+d.value}% off`;
const buildDeals = () => {
  dtable = tabOpts($('dealTable'), deals, 'No deals yet. Add one and the app applies it by itself on its days.', [
    { title: 'Deal', field: 'name', minWidth: 160, formatter: c => `<b>${esc(c.getValue())}</b>` },
    { title: 'Discount', field: 'value', minWidth: 110, formatter: c => esc(dealOff(c.getData())) },
    { title: 'On', field: 'items', minWidth: 140, formatter: c => `<span class="clip">${esc(c.getValue() || 'Everything')}</span>` },
    { title: 'Code', field: 'code', minWidth: 90, formatter: c => c.getValue() ? `<b class="mono">${esc(c.getValue())}</b>` : '<span class="sub">By itself</span>' },
    { title: 'For', field: 'nth', minWidth: 150, formatter: c => { const d = c.getData(); return `<span class="clip">${esc(dealWho(d) || 'Everyone')}${d.once ? ' · once each' : ''}</span>`; } },
    { title: 'Used', field: 'used', sorter: 'number', hozAlign: 'right', minWidth: 90, formatter: c => { const d = c.getData(); return `<b class="num">${+d.used || 0}${+d.max ? ` / ${+d.max}` : ''}</b>`; } },
    { title: 'Days', field: 'to', minWidth: 160, formatter: c => { const d = c.getData(); return esc(`${d.from || 'Now'} to ${d.to || 'no end'}`); } },
    { title: 'Status', field: 'on', minWidth: 110, formatter: c => { const [l, k] = dealState(c.getData()); return `<span class="pill ${k}">${l}</span>`; } },
    { title: 'Actions', field: 'id', headerSort: false, download: false, width: 96, hozAlign: 'right', formatter: () => ACT,
      cellClick: (e, c) => { const b = e.target.closest('[data-act]'); b && (b.dataset.act === 'edit' ? openDeal(c.getData()) : delDeal(c.getData().id)); } }]);
  dtable.on('tableBuilt', () => { dbuilt = true; dtable.setData(deals); });
};
const g = $('dealForm'), gdlg = $('dealFormDlg');
let dealId = null;
const dealRowOf = () => ({ id: dealId, name: g.name.value.trim(), type: g.type.value, value: +g.value.value || 0, min: +g.min.value || 0, from: g.from.value, to: g.to.value, items: csvList(g.items.value).join(', '), code: g.code.value.trim().toUpperCase(), on: g.on.checked,
  max: +g.max.value || 0, once: g.once.checked, nth: +g.nth.value || 0, every: g.every.checked, used: deals.find(x => x.id === dealId)?.used || 0 });
const dealPreview = () => {
  const d = dealRowOf();
  gdlg.querySelectorAll('[data-dtype]').forEach(b => b.classList.toggle('on', b.dataset.dtype === d.type));
  $('dfUnit').textContent = d.type === 'off' ? cur : '%';
  const [l] = dealState(d);
  $('dfPreview').innerHTML = card(esc(d.name || 'New deal'), 'fa-tags', kv('Discount', d.value ? dealOff(d) : '') + kv('On', d.items || 'Everything') + kv('Order at least', d.min ? `${cur} ${money(d.min)}` : 'Any')
    + kv('Code', d.code || 'Applies by itself') + kv('For', `${dealWho(d) || 'Everyone'}${d.once ? ', once per customer' : ''}`) + kv('Uses', `${d.used}${d.max ? ` of ${d.max}` : ', no limit'}`)
    + kv('Days', `${d.from || 'Now'} to ${d.to || 'no end'}`) + kv('Status', l))
    + `<p class="sub need">${!d.name ? 'Still needed: the name' : !d.value ? 'Still needed: how much off' : d.type === 'pct' && d.value > 100 ? 'Percent off is 100 at most'
      : d.once && !d.code ? 'Once per customer needs a code' : d.every && !(d.nth > 1) ? 'Every Nth order needs the order number (2 or more)' : 'Ready to save'}</p>`;
};
const openDeal = d => {
  dealId = d?.id || null;
  $('dealFormTitle').innerHTML = `<i class="fa-solid ${dealId ? 'fa-pen' : 'fa-tags'}"></i> ${dealId ? `Edit ${esc(d.name)}` : 'Add deal'}`;
  g.name.value = d?.name || ''; g.type.value = d?.type || 'pct'; g.value.value = d?.value || ''; g.min.value = d?.min || ''; g.from.value = d?.from || ''; g.to.value = d?.to || '';
  g.items.value = d?.items || ''; g.code.value = d?.code || ''; g.on.checked = d ? d.on !== false : true;
  g.max.value = d?.max || ''; g.once.checked = !!d?.once; g.nth.value = d?.nth || ''; g.every.checked = !!d?.every;
  pane(gdlg, 'form'); dealPreview();
  gdlg.showModal();
  setTimeout(() => g.name.focus(), 50);
};
const delDeal = async id => {
  if (!(await confirmBox('Delete this deal?', 'Orders already taken keep their discount.'))) return;
  const r = await bg({ type: 'dealDel', ids: [id] });
  r.ok ? toast('Deleted') : toast(r.err, true);
};
gdlg.addEventListener('click', e => {
  e.target.closest('[data-close]') && gdlg.close();
  const t = e.target.closest('[data-pane]'); t && pane(gdlg, t.dataset.pane);
  const ty = e.target.closest('[data-dtype]'); ty && (g.type.value = ty.dataset.dtype, dealPreview());
});
g.addEventListener('input', dealPreview);
g.onsubmit = async e => {
  e.preventDefault();
  const d = dealRowOf(), btn = $('dealSave');
  if (!d.name) { g.name.classList.add('bad'); g.name.focus(); return toast('Write the deal name', true); }
  busy(btn, true);
  try {
    const r = await bg({ type: 'dealPut', d });
    if (!r.ok) return toast(r.err, true);
    gdlg.close();
    toast(dealId ? 'Deal updated' : 'Deal added');
  } finally { busy(btn, false); }
};
$('dealDemo').onclick = () => { const n = demoSeq('deal'); g.name.value = `Deal ${n}`; g.type.value = n % 2 ? 'pct' : 'off'; g.value.value = n % 2 ? 10 : 200; g.min.value = 1000; g.from.value = localDay(); g.to.value = ''; g.items.value = ''; g.code.value = n % 2 ? '' : `SAVE${n}`; g.on.checked = true;
  g.max.value = n % 2 ? '' : 50; g.once.checked = !(n % 2); g.nth.value = n % 3 === 0 ? 3 : ''; g.every.checked = false; dealPreview(); };
$('dealAdd').onclick = () => openDeal(null);

// waiting list: customers who asked to hear when an item is back
const WST = { wait: ['Waiting', 'fa-bell', w => w.st === 'wait'], told: ['Message made', 'fa-paper-plane', w => w.st === 'told'], drop: ['Removed', 'fa-xmark', w => w.st === 'drop'], all: ['All', 'fa-layer-group', () => true] };
const wpipe = () => {
  $('waitPipe').innerHTML = Object.entries(WST).map(([k, [l, ic, fn]]) => `<button role="tab" aria-selected="${k === wstage}" class="${k === wstage ? 'active' : ''}" data-wst="${k}"><i class="fa-solid ${ic}"></i> ${l} <b>${waits.filter(fn).length}</b></button>`).join('');
};
const wfilter = () => {
  if (!wbuilt) return;
  const k = $('waitSearch').value.trim().toLowerCase();
  wtable.setFilter(w => WST[wstage][2](w) && (!k || `${w.name} ${w.phone} ${w.item}`.toLowerCase().includes(k)));
};
const buildWaits = () => {
  wtable = tabOpts($('waitTable'), waits, 'Nobody is waiting. When a customer asks for an item that is out of stock, the AI offers to message them and they show up here.', [
    { title: 'Customer', field: 'name', minWidth: 160, formatter: c => { const w = c.getData(); return `<b>${esc(w.name || w.phone || 'Customer')}</b>${w.phone ? `<small class="sub tb-sub">+${esc(w.phone)}</small>` : ''}`; } },
    { title: 'Item', field: 'item', minWidth: 150, formatter: c => `<b>${esc(c.getValue())}</b>` },
    { title: 'Asked', field: 'at', minWidth: 120, formatter: c => esc(ago(c.getValue())) },
    { title: 'Status', field: 'st', minWidth: 140, formatter: c => { const w = c.getData(); return w.st === 'wait' ? '<span class="pill c-new"><i class="fa-solid fa-bell"></i> Waiting</span>'
      : w.st === 'told' ? `<span class="pill c-sent">In To send ${esc(ago(w.toldAt))}</span>` : '<span class="pill c-skip">Removed</span>'; } },
    { title: 'Actions', field: 'id', headerSort: false, download: false, width: 96, hozAlign: 'right',
      formatter: c => `<button class="nav-btn" data-wact="chat" aria-label="Open chat" title="Open chat"><i class="fa-brands fa-whatsapp"></i></button>${c.getData().st === 'wait' ? '<button class="nav-btn ic-del" data-wact="drop" aria-label="Remove" title="Remove from the list"><i class="fa-solid fa-xmark"></i></button>' : ''}`,
      cellClick: async (e, c) => {
        const b = e.target.closest('[data-wact]'), w = c.getData();
        if (!b) return;
        if (b.dataset.wact === 'chat') return void bg({ type: 'openChat', chatId: w.chatId });
        if (!(await confirmBox(`Take ${w.name || 'this customer'} off the list?`, `They will not get a message when ${w.item} is back.`, { ok: 'Remove' }))) return;
        busy(b, true);
        const r = await bg({ type: 'waitDrop', ids: [w.id] });
        r.ok ? toast('Removed from the waiting list') : (busy(b, false), toast(r.err, true));
      } }]);
  wtable.on('tableBuilt', () => { wbuilt = true; wtable.setData(waits); wfilter(); });
};
$('waitPipe').addEventListener('click', e => { const b = e.target.closest('[data-wst]'); b && (wstage = b.dataset.wst, wpipe(), wfilter()); });
$('waitSearch').addEventListener('input', wfilter);

// build the first time each page is shown, Tabulator needs a visible box
addEventListener('waai:view', e => {
  if (e.detail === 'products') table ? built && table.redraw(true) : build();
  if (e.detail === 'deals') dtable ? dbuilt && dtable.redraw(true) : buildDeals();
  if (e.detail === 'waits') wtable ? wbuilt && wtable.redraw(true) : buildWaits();
});
chrome.storage.onChanged.addListener(c => (c.products || c.deals || c.cfg || c.orders || c.waits) && load());
load();
