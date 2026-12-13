/**
 * Developed by Mohammad Rameez Imdad (Rameez Scripts)
 * WhatsApp: https://wa.me/923435347417 (For Custom Projects)
 * YouTube: https://www.youtube.com/@rameezimdad (Subscribe for more!)
 */
import { DEFAULTS, NEEDS, BIZ, PRESETS, buildPrompt, presetOf, getCfg, setCfg, ready, canRun, today, money, month, bizDemo, demoSeq, sheetCsv, SHEET_HOSTS, OUT_KIND, outDue } from './cfg.js';
import { $, esc, bg, toast, busy, ago, optoutHtml, connState, openWa, confirmBox, ENGINE, ST, outSend, confPill, confLine, sendBtn } from './ui.js';
import './qr.js';
import { syncModels } from './models.js';
import './orders.js';
import './products.js';
import './payments.js';
import './followups.js';
import './bookings.js';
import './ordset.js';
import './rules.js';
import './screening.js';
import './kb.js';
import './reports.js';
import './customers.js';
import { openWizard, openTour, wizLater } from './wizard.js';
import './account.js';
import { portalUrlOk } from './portal.js';
import './portalui.js';
import { STORE_BUILD } from './build.js';
import { mountSwitcher, startLanguage } from './translate.js';
import './health.js';
import './budget.js';
import { viewShown, counts, countsReady, paintAdv, paintFeats, showMore } from './features.js';

// business type tiles are form fields, draw them before the field list is read
$('bizTypes').innerHTML = Object.entries(BIZ).map(([k, b]) => `<label class="tile"><input type="radio" name="bizType" data-k="bizType" value="${k}">
  <span class="ic"><i class="fa-solid ${b.ic}"></i></span><b>${b.label}</b><i class="chk fa-solid fa-circle-check"></i></label>`).join('');
const fields = [...document.querySelectorAll('[data-k]')];
const BIZ_FIELDS = new Set(['orderCur', 'orderDelivery', 'orderFreeOver', 'orderAreas', 'orderPay', 'bizType', 'bizName', 'bizAbout', 'bizProducts', 'bizHours', 'bizAddress', 'bizDelivery', 'bizPayment', 'bizReturns', 'bizOrder', 'bizTone', 'bizExtra', 'sheetOn']);
const engineOf = () => document.querySelector('[name=engine]:checked')?.value || DEFAULTS.engine;
const NUMS = { fuUnpaidH: [1, 168], fuQuoteD: [1, 30], fuQuietD: [2, 30], fuCartH: [1, 20], revAfterH: [0, 168], revGapD: [1, 365], bookSlot: [5, 480], bookCap: [1, 50], bookAhead: [1, 90], delayMin: [1, 120], delayMax: [1, 300], history: [1, 50], hourCap: [1, 200], humanPause: [0, 1440], dayCap: [1, 5000], minuteCap: [1, 30], maxAge: [0, 1440], errStop: [0, 50], budget: [1, 100000], priceIn: [0, 1000], priceOut: [0, 1000], fxRate: [0, 100000], memoryDepth: [50, 1000], orderDelivery: [0, 1000000], orderFreeOver: [0, 100000000], orderMin: [0, 100000000], bookLeadH: [0, 168], bookPerDay: [0, 500], bookChangeH: [0, 72] };
// view → [menu row, title, icon]; a row with more than one page shows them as tabs, Settings as a list
const VIEWS = {
  dashboard: ['inbox', 'Today', 'fa-inbox'], followups: ['inbox', 'To send', 'fa-paper-plane'],
  orders: ['orders', 'Orders', 'fa-bag-shopping'], payments: ['orders', 'Payments', 'fa-money-check-dollar'], products: ['orders', 'Products', 'fa-boxes-stacked'],
  deals: ['orders', 'Deals', 'fa-tags'], waits: ['orders', 'Waiting list', 'fa-bell'], ordset: ['orders', 'Setup', 'fa-gear'],
  bookings: ['bookings', 'Bookings', 'fa-calendar-check'], bookset: ['bookings', 'Setup', 'fa-gear'],
  customers: ['customers', 'Customers', 'fa-user-group'], screening: ['customers', 'Screening', 'fa-user-check'], screenset: ['customers', 'Screening setup', 'fa-gear'],
  business: ['teach', 'Business info', 'fa-store'], knowledge: ['teach', 'Knowledge', 'fa-book-open'], qr: ['teach', 'Quick replies', 'fa-bolt'], style: ['teach', 'Reply style', 'fa-pen-nib'], test: ['teach', 'Test the AI', 'fa-vial'],
  reports: ['reports', 'Reports', 'fa-chart-line'], budget: ['reports', 'AI cost', 'fa-wallet'],
  features: ['settings', 'Features', 'fa-toggle-on'], engine: ['settings', 'AI engine', 'fa-microchip'], rules: ['settings', 'Reply rules', 'fa-sliders'], safety: ['settings', 'Safety', 'fa-shield-halved'],
  media: ['settings', 'Voice & photos', 'fa-microphone'], fuset: ['settings', 'Follow-ups', 'fa-reply'], mcp: ['settings', 'MCP tools', 'fa-plug'], portal: ['settings', 'My portal', 'fa-server'], general: ['settings', 'Look and alerts', 'fa-palette'],
  account: ['settings', 'Google account', 'fa-circle-user'], health: ['settings', 'Health', 'fa-heart-pulse'], updates: ['settings', 'Updates', 'fa-cloud-arrow-down'], guide: ['settings', 'Guide', 'fa-book'], about: ['settings', 'About', 'fa-circle-info']
};
STORE_BUILD && delete VIEWS.updates;
const GROUPS = { inbox: 'Inbox', orders: 'Orders', bookings: 'Bookings', customers: 'Customers', teach: 'Teach the AI', reports: 'Reports', settings: 'Settings' };
const GROUP_IC = { inbox: 'fa-inbox', orders: 'fa-bag-shopping', bookings: 'fa-calendar-check', customers: 'fa-user-group', teach: 'fa-graduation-cap', reports: 'fa-chart-line', settings: 'fa-gear' };
const PILL = { orders: 'pillOrders', payments: 'pillPay', products: 'pillStock', bookings: 'pillBook', screening: 'pillScreen', knowledge: 'pillKb', account: 'pillAcct', updates: 'pillUpd' }; // a page's waiting work
const lastSub = {};
const pagesOf = g => Object.keys(VIEWS).filter(v => VIEWS[v][0] === g && viewShown(v));
const firstOf = g => viewShown(lastSub[g]) && VIEWS[lastSub[g]] ? lastSub[g] : pagesOf(g)[0];
const nameOf = g => g === 'orders' && !viewShown('orders') && pagesOf(g)[0] ? VIEWS[pagesOf(g)[0]][1] : GROUPS[g]; // Orders off, Products on: the row says Products
const modelOf = cfg => ({ claude: cfg.claudeModel, openai: cfg.openaiModel, gemini: cfg.geminiModel, grok: cfg.grokModel }[cfg.engine] || '');
const isDemo = q => /Demo (Store|Bank)/.test(q.text);
const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
let saved = {}; // last saved cfg
let logFilter = '', cur = 'dashboard';
let info = {}; // latest dashboard numbers, feeds the header

// page header tier 2: primary labelled, the rest icon-only with a tooltip
const ACTS = {
  wa: ['fa-brands fa-whatsapp', 'Open WhatsApp', () => openWa()],
  test: ['fa-solid fa-vial', 'Test the AI', () => go('test')],
  csv: ['fa-solid fa-file-csv', 'Export CSV', () => $('ordCsv').click()],
  addord: ['fa-solid fa-plus', 'Add order', () => $('ordAdd').click()],
  addscr: ['fa-solid fa-plus', 'Add', () => $('scrAdd').click()],
  scsv: ['fa-solid fa-file-csv', 'Export CSV', () => $('scrCsv').click()],
  addqr: ['fa-solid fa-plus', 'Add quick reply', () => $('qrAdd').click()],
  addkb: ['fa-solid fa-plus', 'Add fact', () => $('kbAdd').click()],
  addcust: ['fa-solid fa-plus', 'Add customer', () => $('custAdd').click()],
  addbook: ['fa-solid fa-plus', 'Add booking', () => $('bookAdd').click()],
  bcsv: ['fa-solid fa-file-csv', 'Export CSV', () => $('bookCsv').click()],
  furules: ['fa-solid fa-gear', 'Follow-up rules', () => go('fuset')],
  addprod: ['fa-solid fa-plus', 'Add product', () => $('prodAdd').click()],
  pimp: ['fa-solid fa-file-import', 'Import CSV', () => $('prodImp').click()],
  ptpl: ['fa-solid fa-file-arrow-down', 'CSV template', () => $('prodTpl').click()],
  pcsv: ['fa-solid fa-file-csv', 'Export CSV', () => $('prodCsv').click()],
  psheet: ['fa-solid fa-table-cells', 'Import from my menu Sheet', () => $('prodSheet').click()],
  adddeal: ['fa-solid fa-plus', 'Add deal', () => $('dealAdd').click()],
  paycsv: ['fa-solid fa-file-csv', 'Export CSV', () => $('payCsv').click()],
  repcsv: ['fa-solid fa-file-csv', 'Export CSV', () => $('repCsv').click()]
};
const PAGE_ACTS = { dashboard: ['wa', 'test'], followups: ['furules'], reports: ['repcsv'], orders: ['addord', 'csv'], products: ['addprod', 'pimp', 'ptpl', 'pcsv', 'psheet'], deals: ['adddeal'], payments: ['paycsv'], screening: ['addscr', 'scsv'], bookings: ['addbook', 'bcsv'], qr: ['addqr'], knowledge: ['addkb'], customers: ['addcust'], test: ['wa'] };
const head = () => {
  const { cfg } = info;
  if (!cfg) return;
  const on = cfg.enabled, noReview = !STORE_BUILD && cfg.autoSend, ro = !!cfg.readOnly;
  $('pageStatus').innerHTML = {
    dashboard: `<span class="pill dot-l ${on ? (noReview && !ro ? 'c-new' : 'c-sent') : 'c-skip'}">${!on ? 'Bot is off' : ro ? 'Read-only: reading chats, nothing is sent' : noReview ? 'Bot sends replies itself' : 'Bot is replying, you press Send'}</span>`,
    orders: info.fresh ? `<span class="pill dot-l c-new">${info.fresh} new to check</span>` : '',
    screening: !cfg.screenOn ? '<span class="pill dot-l c-skip">Screening off</span>' : `<span class="pill dot-l c-sent">${cfg.screenMode === 'read' ? 'Reading chats' : 'Asking questions'}</span>`,
    bookings: !cfg.bookOn ? '<span class="pill dot-l c-skip">Booking off</span>' : info.bookToday ? `<span class="pill dot-l c-human">${info.bookToday} today</span>` : '',
    qr: `<span class="pill dot-l c-skip">${info.qrOn || 0} on</span>`,
    engine: `<span class="pill dot-l ${ready(cfg) ? 'c-sent' : 'c-error'}">${ready(cfg) ? 'Ready' : 'Needs a key'}</span>`,
    budget: info.budgetPct === null ? '' : `<span class="pill dot-l ${info.over ? 'c-error' : info.budgetPct >= 80 ? 'c-new' : 'c-sent'}">${info.over ? 'Budget used up' : `${info.budgetPct}% used`}</span>`
  }[cur] || '';
  const acts = PAGE_ACTS[cur] || [];
  // primary keeps its label, the rest are icon + tooltip
  $('pageActs').innerHTML = acts.map((k, i) => `<button type="button" class="head-btn${i === 0 && !['test', 'followups'].includes(cur) ? ' primary' : ''}" data-act="${k}" title="${ACTS[k][1]}" aria-label="${ACTS[k][1]}"><i class="${ACTS[k][0]}"></i><span>${ACTS[k][1]}</span></button>`).join('');
  // pages of this row as tabs, with the work waiting on each
  const g = VIEWS[cur][0], tabs = g === 'settings' ? [] : pagesOf(g);
  tabs.length && !tabs.includes(cur) && tabs.push(cur); // opened by search while switched off
  const bar = $('pageTabs'), at = bar.scrollLeft, first = !bar.children.length; // counts change often: the strip stays where it is
  bar.hidden = tabs.length < 2;
  const done = { bookset: cfg.bookOn, screenset: cfg.screenOn, ordset: cfg.ordersOn };
  bar.innerHTML = tabs.length < 2 ? '' : tabs.map(k => {
    const x = VIEWS[k], n = k === 'dashboard' ? (info.live || 0) + (info.drafts || 0) : k === 'followups' ? info.outs || 0 : pillN(PILL[k]);
    return `<button class="rs-tab${k === cur ? ' active' : ''}" data-go="${k}"${k === cur ? ' aria-current="page"' : ''}><i class="fa-solid ${x[2]}"></i> ${esc(x[1])}${n ? `<span class="rs-tab-n">${n > 99 ? '99+' : n}</span>` : done[k] ? '<span class="rs-tab-n"><i class="fa-solid fa-check"></i></span>' : ''}</button>`;
  }).join('');
  first ? tabSight() : (bar.scrollLeft = at);
};
// phones: the open tab is in sight
const tabSight = () => { const b = $('pageTabs'), t = b.querySelector('.active'); t && (b.scrollLeft = t.offsetLeft - b.offsetLeft - (b.clientWidth - t.offsetWidth) / 2); };
// menu: rows, settings list and phone bar follow the features; each row's pill = the work on its pages
const pillN = id => { const p = id && $(id); return !p || p.hidden ? 0 : parseInt(p.textContent, 10) || 1; };
const paintPills = () => {
  Object.keys(GROUPS).forEach(g => {
    const n = g === 'inbox' ? pillN('pillHuman') : pagesOf(g).reduce((t, v) => t + pillN(PILL[v]), 0); // Inbox: replies + to send + needs you, counted together
    document.querySelectorAll(`[data-pill-for="${g}"]`).forEach(p => { p.hidden = !n; p.textContent = n > 99 ? '99+' : n; });
  });
  foldSum();
  document.querySelectorAll('[data-pill-of]').forEach(p => { const x = $(p.dataset.pillOf); p.hidden = !x || x.hidden; x && (p.textContent = x.textContent); });
  head();
};
let navReady = false; // settings read: before that nothing is called switched off
const paintNav = () => {
  navReady = true;
  let bar = 0; // phone bar: first four rows + More
  document.querySelectorAll('[data-group]').forEach(el => {
    const g = el.dataset.group, mob = el.matches('.mobile-nav-item');
    el.hidden = !pagesOf(g).length || (mob && ++bar > 4);
    const t = nameOf(g);
    if (!mob) { el.dataset.tooltip = t; el.querySelector('span').textContent = t; }
    else if (g === 'orders') el.querySelector('span').textContent = t;
  });
  document.querySelectorAll('[data-setv]').forEach(a => { a.hidden = !VIEWS[a.dataset.setv] || !viewShown(a.dataset.setv); });
  paintPills();
  bars();
};
const bars = () => {
  const f = navReady && !viewShown(cur);
  $('featBar').hidden = !f;
  f && ($('featBarT').textContent = `${VIEWS[cur][1] === 'Setup' ? GROUPS[VIEWS[cur][0]] : VIEWS[cur][1]} is switched off`);
};
new MutationObserver(paintPills).observe($('pillSrc'), { subtree: true, attributes: true, attributeFilter: ['hidden'], childList: true, characterData: true });
addEventListener('waai:feats', () => { if (!navReady) return; paintFeats(values()); paintNav(); renderDash(); });
$('pageActs').addEventListener('click', e => { const b = e.target.closest('[data-act]'); b && (moreSet(false), ACTS[b.dataset.act][2]()); });

// routing
const go = v => {
  v = v === 'settings' ? 'features' : v === 'license' ? 'account' : VIEWS[v] ? v : 'dashboard';   // old #license links
  cur = v;
  const [g, t, ic] = VIEWS[v], set = g === 'settings', one = !set && pagesOf(g).length < 2;
  lastSub[g] = v;
  document.querySelectorAll('.view').forEach(s => s.hidden = s.dataset.view !== v);
  $('setApp').hidden = !set;
  document.querySelectorAll('[data-nav]').forEach(b => b.classList.toggle('active', b.dataset.nav === g));
  document.querySelectorAll('[data-railv]').forEach(a => a.classList.toggle('active', a.dataset.railv === v));
  document.querySelectorAll('[data-setv]').forEach(a => { const on = a.dataset.setv === v; a.classList.toggle('active', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); on && narrowSet.matches && a.scrollIntoView({ block: 'nearest', inline: 'center' }); });
  $('pageIcon').className = `fa-solid ${one ? ic : GROUP_IC[g]}`;
  $('pageTitle').textContent = one ? t : nameOf(g);
  const sep = '<i class="fa-solid fa-chevron-right crumb-sep"></i>';
  $('pageCrumb').innerHTML = `<a href="#dashboard" data-go="dashboard"><i class="fa-solid fa-house"></i><span>Home</span></a>${sep}`
    + (one ? '' : `<span class="crumb-group">${esc(nameOf(g))}</span>${sep}`) + `<span class="crumb-now" aria-current="page">${esc(t)}</span>`;
  document.title = `${t} · WA AI Reply`;
  drawer(false);
  history.replaceState(null, '', '#' + v);
  $('main').scrollTo(0, 0);
  bars();
  head();
  tabSight();
  dispatchEvent(new CustomEvent('waai:view', { detail: v })); // tables size themselves when shown
};
addEventListener('hashchange', () => go(location.hash.slice(1))); // plain #links and the address bar
const narrowSet = matchMedia('(max-width: 900px)');
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go], [data-nav]');
  if (!b) return;
  b.tagName === 'A' && e.preventDefault();
  go(b.dataset.nav ? firstOf(b.dataset.nav) : b.dataset.go);
});

// sidebar: icon rail on desktop, drawer on phones (bottom bar More)
const narrow = matchMedia('(max-width: 768px)'), sb = $('sidebar');
const drawer = on => { sb.classList.toggle('mobile-open', on); $('sidebarOverlay').classList.toggle('active', on); };
const railTip = () => $('menuBtn').dataset.tooltip = sb.classList.contains('collapsed') ? 'Expand sidebar' : 'Collapse sidebar';
railTip();
$('menuBtn').onclick = () => narrow.matches ? drawer(false) : (ls.set('waai_rail', sb.classList.toggle('collapsed') ? '1' : '0'), railTip(), tipOff());
$('mobMore').onclick = () => drawer(true);
$('sidebarOverlay').onclick = () => drawer(false);
document.addEventListener('keydown', e => e.key === 'Escape' && (drawer(false), moreSet(false)));
// names: one tooltip on <body>, always on the icon rail, on the panel when it is folded
const tip = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'sb-tip', role: 'tooltip' }));
const tipOff = () => tip.classList.remove('on');
const tipOn = e => {
  const el = e.target.closest('.sidebar [data-tooltip]');
  if (!el || narrow.matches || !(el.closest('.sb-rail') || sb.classList.contains('collapsed')) || el.querySelector('.sb-user-menu.open')) return tipOff();
  const r = el.getBoundingClientRect(), rtl = document.documentElement.dir === 'rtl';
  tip.textContent = el.dataset.tooltip;
  tip.style.top = `${r.top + r.height / 2}px`;
  tip.style.left = rtl ? 'auto' : `${r.right + 8}px`;
  tip.style.right = rtl ? `${innerWidth - r.left + 8}px` : 'auto';
  tip.classList.add('on');
};
sb.addEventListener('mouseover', tipOn);
sb.addEventListener('focusin', tipOn);
sb.addEventListener('mouseleave', tipOff);
sb.addEventListener('focusout', tipOff);
// sections fold, a folded title carries the sum of its rows
const fold = (() => { try { return JSON.parse(ls.get('waai_fold') || '{}'); } catch { return {}; } })();
const foldSum = () => document.querySelectorAll('.submenu-toggle').forEach(t => {
  const n = [...$(t.dataset.sec).querySelectorAll('li:not([hidden]) > .nav-pill:not([hidden])')].reduce((x, p) => x + (parseInt(p.textContent, 10) || 1), 0), p = t.querySelector('.nav-pill-group');
  p.textContent = n > 99 ? '99+' : n;
  p.classList.toggle('sb-off', !n);
  t.closest('.sb-sec').hidden = !$(t.dataset.sec).querySelector('li:not([hidden])');
});
document.querySelectorAll('.submenu-toggle').forEach(t => t.onclick = () => {
  const ul = $(t.dataset.sec), open = ul.classList.toggle('open');
  t.classList.toggle('open', open);
  t.setAttribute('aria-expanded', open);
  open ? delete fold[ul.id] : (fold[ul.id] = 1);
  ls.set('waai_fold', JSON.stringify(fold));
});
// rail: search opens the panel and lands in the box ("/" does the same), WhatsApp, account menu
const findOpen = () => { sb.classList.contains('collapsed') && !narrow.matches && $('menuBtn').click(); narrow.matches && drawer(true); $('setSearch').focus(); };
$('railFind').onclick = findOpen;
document.querySelector('.sb-find').addEventListener('click', () => sb.classList.contains('collapsed') && findOpen());
document.addEventListener('keydown', e => e.key === '/' && !e.ctrlKey && !e.metaKey && !e.target.closest('input, textarea, select, [contenteditable], dialog[open]') && (e.preventDefault(), findOpen()));
$('railWa').onclick = () => openWa();
const userMenu = on => { $('sbUserMenu').classList.toggle('open', on); $('sbUserBtn').setAttribute('aria-expanded', on); tipOff(); };
$('sbUserBtn').onclick = e => { e.stopPropagation(); userMenu(!$('sbUserMenu').classList.contains('open')); };
document.addEventListener('click', e => (!e.target.closest('.sb-user') || e.target.closest('#sbUserMenu a')) && userMenu(false));
document.addEventListener('keydown', e => e.key === 'Escape' && userMenu(false));
// dark mode: own choice wins, else the system
const darkSync = () => { const d = document.body.classList.contains('dark-mode'); $('sbMode').setAttribute('aria-checked', d); };
darkSync();
$('sbMode').onclick = () => { ls.set('theme', document.body.classList.toggle('dark-mode') ? 'dark' : 'light'); darkSync(); };
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => { if (!ls.get('theme')) { document.body.classList.toggle('dark-mode', e.matches); darkSync(); } });
// phones: header buttons + tools live in the ⋮ sheet
const moreSet = on => { $('rsHeader').classList.toggle('is-more', on); $('rsHdrMore').setAttribute('aria-expanded', on); };
$('rsHdrMore').onclick = e => { e.stopPropagation(); moreSet(!$('rsHeader').classList.contains('is-more')); };
document.addEventListener('click', e => !e.target.closest('#rsHdrSheet, #rsHdrMore') && moreSet(false));

// settings search: every setting row and section, by label, hint and tip
const SKIP_VIEWS = new Set(['dashboard', 'orders', 'guide', 'test', 'about']);
const index = () => [...document.querySelectorAll('.view')].filter(v => !SKIP_VIEWS.has(v.dataset.view) && VIEWS[v.dataset.view]).flatMap(v =>
  [...v.querySelectorAll('.set-row, .set-head, .bk-card-h, .bk-field, .bk-tile')].map(el => {
    const b = el.querySelector('.set-label b, h2, h3, label');
    return b && { el, view: v.dataset.view, label: b.textContent.trim(), hay: `${b.textContent} ${el.querySelector('.set-label span, .set-head p, .bk-card-h p, small')?.textContent || ''} ${[...el.querySelectorAll('.tip')].map(t => t.dataset.tip).join(' ')}`.toLowerCase() };
  }).filter(Boolean));
// search finds a setting by its English words and, in another language, by the translated words too
const WORDS = { payments: 'screenshot bank transfer receipt', followups: 'reminder message send later', products: 'menu price list stock item', deals: 'coupon discount offer code', waits: 'back in stock', ordset: 'order delivery charge currency', bookings: 'appointment', bookset: 'appointment hours days slot', customers: 'lead stage notes memory', screening: 'lead applicant qualify', screenset: 'lead questions',
  business: 'shop products prices address timings', knowledge: 'facts learn unanswered questions', qr: 'saved answers code', style: 'emoji tone length language', budget: 'ai cost budget price money', engine: 'key api claude chatgpt gemini grok model', rules: 'block allow number group working hours', safety: 'limit ban speed wait opt out stop',
  media: 'voice note photo image audio', fuset: 'follow up rules review request', mcp: 'server tools live data order status stock', portal: 'php mysql', general: 'dark theme sound alert notification language backup restore', account: 'google sign in sheet backup source code license free', health: 'check problem not working', guide: 'help video setup wizard', features: 'turn on off menu simple orders bookings screening products' };
const PAGES = Object.entries(VIEWS).map(([v, [g, t]]) => ({ page: true, view: v, label: t === 'Setup' ? `${GROUPS[g]} setup` : t, hay: `${t} ${GROUPS[g]} ${WORDS[v] || ''}`.toLowerCase() }));
const EN_INDEX = index();
let INDEX = EN_INDEX;
addEventListener('waai:lang', e => { INDEX = e.detail === 'en' ? EN_INDEX : index().map((x, i) => ({ ...x, hay: `${x.hay} ${EN_INDEX[i]?.hay || ''}` })); });
let hits = [], hiIx = 0;
const shown = x => !x.el.closest('[data-engine][hidden], [data-bizmode][hidden]'); // other engine / other mode
const paintHits = () => {
  $('setResults').hidden = !$('setSearch').value.trim();
  $('setResults').innerHTML = hits.length ? hits.map((x, i) => `<button type="button" role="option" class="${i === hiIx ? 'hi' : ''}" data-hit="${i}"><b>${esc(x.label)}</b><small>${x.page ? `Page${viewShown(x.view) ? '' : ' · switched off'}` : esc(VIEWS[x.view][1] === 'Setup' ? `${GROUPS[VIEWS[x.view][0]]} setup` : VIEWS[x.view][1])}</small></button>`).join('')
    : '<p>Nothing matches</p>';
};
const openHit = x => {
  if (!x) return;
  x.page || showMore(x.el);
  go(x.view);
  $('setSearch').value = '';
  $('setResults').hidden = true;
  if (x.page) return;
  requestAnimationFrame(() => { x.el.scrollIntoView({ behavior: 'smooth', block: 'center' }); x.el.classList.remove('flash'); void x.el.offsetWidth; x.el.classList.add('flash'); });
};
$('setSearch').addEventListener('input', e => {
  const words = e.target.value.toLowerCase().split(/\s+/).filter(Boolean);
  const match = x => words.every(w => x.hay.includes(w));
  const rank = x => x.label.toLowerCase().startsWith(words[0]) ? 0 : 1; // the page called that comes first
  hits = words.length ? [...PAGES.filter(match).sort((a, b) => rank(a) - rank(b)).slice(0, 4), ...INDEX.filter(x => shown(x) && match(x))].slice(0, 9) : [];
  hiIx = 0;
  paintHits();
});
$('setSearch').addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); hiIx = (hiIx + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % (hits.length || 1); paintHits(); }
  else if (e.key === 'Enter') openHit(hits[hiIx]);
  else if (e.key === 'Escape') { e.target.value = ''; $('setResults').hidden = true; }
});
$('setResults').addEventListener('mousedown', e => { const b = e.target.closest('[data-hit]'); b && (e.preventDefault(), openHit(hits[+b.dataset.hit])); });
$('setSearch').addEventListener('blur', () => setTimeout(() => $('setResults').hidden = true, 150));

// collapsible cards
document.addEventListener('click', e => {
  const b = e.target.closest('[data-collapse]');
  if (!b) return;
  const c = b.closest('.lte-card').classList.toggle('collapsed');
  b.querySelector('i').className = `fa-solid ${c ? 'fa-plus' : 'fa-minus'}`;
  b.setAttribute('aria-label', c ? 'Expand' : 'Collapse');
});

// corner shape, saved with the settings
// look flags on <html>, mirrored for the pre-paint script (js/shape.js)
const LOOK = { shape: ['waai_shape', 'rounded'], look: ['waai_ui', 'soft', 'ui'], sbar: ['waai_sb', 'navy', 'sb'] };
const applyLook = (k, v, keep = true) => { const [key, def, attr = k] = LOOK[k]; document.documentElement.dataset[attr] = v || def; keep && ls.set(key, v || def); };
const applyShape = s => applyLook('shape', s);

// form <-> cfg
const showEngine = () => {
  const e = engineOf();
  document.querySelectorAll('[data-engine]').forEach(el => el.hidden = !el.dataset.engine.split(' ').includes(e));
  $('mcpWarn').hidden = e !== 'gemini';
};
// which key will hear voice notes
const voiceNote = () => {
  const via = document.querySelector('[name=voiceVia]:checked')?.value || 'auto', g = !!$('geminiKey').value.trim(), o = !!$('openaiKey').value.trim();
  const use = via !== 'openai' && g ? 'Gemini' : via !== 'gemini' && o ? 'OpenAI' : '';
  $('voiceNote').innerHTML = use ? `<i class="fa-solid fa-circle-check"></i> Using your ${use} key`
    : `<i class="fa-solid fa-circle-exclamation"></i> No ${via === 'auto' ? 'Gemini or OpenAI' : via === 'gemini' ? 'Gemini' : 'OpenAI'} key yet. Add one on AI engine (pick its tile, paste the key, pick your main AI again, Save).`;
  $('voiceNote').className = use ? 'ok-note' : 'warn-note';
};
const keyBadges = () => { voiceNote(); document.querySelectorAll('[data-keyfor]').forEach(el => {
  const has = !!$(NEEDS[el.dataset.keyfor]).value.trim(), hook = el.dataset.keyfor === 'webhook';
  el.className = has ? 'ok' : '';
  el.innerHTML = has ? `<i class="fa-solid fa-circle-check"></i> ${hook ? 'URL added' : 'Key added'}` : (hook ? 'No URL yet' : 'No key yet');
}); };

// saved keys stay hidden (sk-an…a1b2 + Replace): the full key is never shown on screen again
const MASKED = ['claudeKey', 'openaiKey', 'geminiKey', 'grokKey', 'mcpToken', 'hookSecret'];
const maskOf = v => v.length > 12 ? `${v.slice(0, 5)}…${v.slice(-4)}` : '••••••';
const maskKey = id => {
  const el = $(id), box = el?.closest('.pwd');
  if (!box) return;
  delete el.dataset.old;
  box.querySelector('.pwd-mask') || box.insertAdjacentHTML('beforeend', `<span class="pwd-mask"><i class="fa-solid fa-lock"></i><code></code><button type="button" class="btn btn-secondary btn-sm" data-replace="${id}"><i class="fa-solid fa-pen"></i> Replace</button></span>
    <button type="button" class="btn btn-secondary btn-sm pwd-keep" data-keep="${id}"><i class="fa-solid fa-rotate-left"></i> Keep the saved key</button>`);
  box.querySelector('.pwd-mask code').textContent = maskOf(el.value.trim());
  box.classList.toggle('masked', !!el.value.trim());
  box.classList.remove('replacing');
  el.type = 'password';
};
document.addEventListener('click', e => {
  const r = e.target.closest('[data-replace]'), k = e.target.closest('[data-keep]');
  if (r) { const el = $(r.dataset.replace), box = el.closest('.pwd'); el.dataset.old = el.value; el.value = ''; box.classList.remove('masked'); box.classList.add('replacing'); el.focus(); }
  if (k) { const el = $(k.dataset.keep); el.value = el.dataset.old ?? el.value; maskKey(k.dataset.keep); el.dispatchEvent(new Event('input', { bubbles: true })); }
});

const fill = cfg => {
  // old saved text opens in "write it yourself" so nothing is overwritten
  cfg = { ...cfg, bizMode: cfg.bizMode || (cfg.prompt.trim() === DEFAULTS.prompt.trim() ? 'form' : 'text') };
  saved = cfg;
  fields.forEach(el => el.type === 'checkbox' ? (el.checked = !!cfg[el.dataset.k]) : el.type === 'radio' ? (el.checked = String(cfg[el.dataset.k]) === el.value) : (el.value = cfg[el.dataset.k] ?? ''));
  (document.querySelector(`[name=engine][value="${cfg.engine}"]`) || document.querySelector('[name=engine]')).checked = true;
  (document.querySelector(`[name=voiceVia][value="${cfg.voiceVia}"]`) || document.querySelector('[name=voiceVia]')).checked = true;
  (document.querySelector(`[name=shape][value="${cfg.shape}"]`) || document.querySelector('[name=shape]')).checked = true;
  applyShape(cfg.shape || 'rounded');
  applyLook('look', cfg.look);
  applyLook('sbar', cfg.sbar);
  document.querySelectorAll('.field.bad').forEach(f => f.classList.remove('bad'));
  showEngine();
  keyBadges();
  syncModels();
  showBiz();
  paintPreset();
  MASKED.forEach(maskKey);
  paintAdv(cfg);
  paintFeats(cfg);
  paintNav();
  dirty();
};

const values = () => {
  const c = { engine: engineOf(), voiceVia: document.querySelector('[name=voiceVia]:checked')?.value || 'auto', shape: document.querySelector('[name=shape]:checked')?.value || 'rounded' };
  fields.forEach(el => {
    const k = el.dataset.k;
    if (el.type === 'radio') return void ((el.checked || !(k in c)) && (c[k] = el.checked ? el.value : saved[k] ?? ''));
    c[k] = el.type === 'checkbox' ? el.checked : el.type === 'number' ? Number(el.value) : el.value.trim();
    el.dataset.old !== undefined && !c[k] && (c[k] = el.dataset.old.trim()); // Replace pressed but nothing typed: the saved key stays
  });
  return c;
};

// business info: easy form writes the AI text
const bizMode = () => document.querySelector('[name=bizMode]:checked')?.value || 'form';
const showBiz = () => {
  const mode = bizMode(), t = BIZ[document.querySelector('[name=bizType]:checked')?.value] || BIZ.other;
  document.querySelectorAll('[data-bizmode]').forEach(el => el.hidden = el.dataset.bizmode !== mode);
  $('bizProductsLabel').textContent = t.products;
  $('bizProducts').placeholder = t.ph;
  const sheet = $('sheetOn').checked, mine = (document.querySelector('[name=menuFrom]:checked')?.value || 'mine') !== 'link'; // live menu replaces the products box
  document.querySelectorAll('[data-sheet]').forEach(el => el.hidden = !sheet);
  document.querySelectorAll('[data-sheet-link]').forEach(el => el.hidden = !sheet || mine);
  document.querySelectorAll('[data-sheet-mine]').forEach(el => el.hidden = !sheet || !mine);
  sheet && mine && paintMine();
  $('bizProductsRow').hidden = sheet;
  $('bizPreview').textContent = $('prompt').value;
};
const rebuild = () => { $('prompt').value = buildPrompt(values()); showBiz(); };
// auto fill: values into the boxes as if typed (Save / Undo work as usual)
const putBiz = (f, onlyEmpty) => {
  let n = 0;
  if (f.bizType && (!onlyEmpty || !document.querySelector('[name=bizType]:checked'))) {
    const r = document.querySelector(`[name=bizType][value="${f.bizType}"]`);
    r && !r.checked && (r.checked = true, n++);
  }
  Object.entries(f).forEach(([k, v]) => {
    const el = k !== 'bizType' && document.querySelector(`[data-k="${k}"]:not([type=radio])`);
    if (!el || (onlyEmpty && el.value.trim())) return;
    el.value = v; n++;
  });
  if (bizMode() !== 'form') document.querySelector('[name=bizMode][value=form]').checked = true;
  rebuild(); dirty();
  return n;
};
$('bizFillWa').onclick = async e => {
  const btn = e.currentTarget;
  busy(btn, true);
  try {
    const r = await bg({ type: 'bizFill' });
    if (!r?.ok) return toast(r?.err || 'Could not read WhatsApp', true);
    const n = putBiz(r.fields, true);
    toast(n ? `${n} empty ${n === 1 ? 'box' : 'boxes'} filled from WhatsApp. Check them, then Save.` : r.business || r.ai ? 'Nothing new found. Your boxes are already filled.' : 'This number is not a WhatsApp Business account and no AI key is saved, so nothing could be read.', !n);
  } finally { busy(btn, false); }
};
$('bizFillDemo').onclick = () => {
  const n = demoSeq('biz');
  putBiz(bizDemo(document.querySelector('[name=bizType]:checked')?.value || 'shop', n), false);
  toast(`Demo set #${n} filled. Undo or Save.`);
};

// safety presets
const paintPreset = () => {
  const cur = presetOf(values());
  $('presetTiles').innerHTML = Object.entries(PRESETS).map(([k, p]) => `<button type="button" class="tile${k === cur ? ' on' : ''}" data-preset="${k}" aria-pressed="${k === cur}">
    <span class="ic"><i class="fa-solid ${p.ic}"></i></span><b>${p.label}</b><small>${p.note}</small><small class="nums">${p.set.minuteCap}/min · ${p.set.dayCap}/day · wait ${p.set.delayMin}-${p.set.delayMax}s</small><i class="chk fa-solid fa-circle-check"></i></button>`).join('')
    + `<div class="tile custom${cur === 'custom' ? ' on' : ''}" aria-hidden="${cur !== 'custom'}"><span class="ic"><i class="fa-solid fa-sliders"></i></span><b>Custom</b><small>Your own numbers</small><i class="chk fa-solid fa-circle-check"></i></div>`;
};
$('presetTiles').addEventListener('click', e => {
  const b = e.target.closest('[data-preset]');
  if (!b) return;
  Object.entries(PRESETS[b.dataset.preset].set).forEach(([k, n]) => $(k).value = n);
  paintPreset();
  dirty();
  toast(`${PRESETS[b.dataset.preset].label} picked. Press Save to keep it.`);
});
const dirty = () => {
  const c = values();
  $('saveBar').classList.toggle('show', Object.keys(c).some(k => String(c[k]) !== String(saved[k] ?? '')));
};

// bad input → mark field, jump to its view
const fail = (id, msg) => {
  const el = $(id) || document.querySelector(`[data-k="${id}"]`);   // number rows carry only data-k
  showMore(el);
  go(el.closest('.view').dataset.view);
  el.classList.add('bad');
  el.focus();
  toast(msg, true);
  return null;
};
const valid = () => {
  const c = values();
  document.querySelectorAll('.field.bad').forEach(f => f.classList.remove('bad'));
  for (const [k, [lo, hi]] of Object.entries(NUMS)) {
    if (!Number.isFinite(c[k]) || c[k] < lo || c[k] > hi) return fail(k, `Use a number from ${lo} to ${hi}`);
  }
  if (c.fxCode && !/^[A-Za-z]{3}$/.test(c.fxCode)) return fail('fxCode', 'Use a 3-letter currency code, like PKR');
  if (c.delayMax < c.delayMin) return fail('delayMax', 'Longest wait must be equal or more than the shortest wait');
  if (c.screenOn && !c.screenFields.trim()) return fail('screenFields', 'Add at least one detail to capture');
  if (c.bookOn) {
    const hm = s => { const m = String(s || '').match(/^(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : null; };
    if (hm(c.bookFrom) == null || hm(c.bookTo) == null || hm(c.bookTo) - hm(c.bookFrom) < c.bookSlot) return fail('bookTo', 'Last time must be after the first time, with room for one booking');
    if (!c.bookDays.trim()) return fail('bookAhead', 'Pick at least one day for bookings');
    if (c.bookBreak.trim() && !c.bookBreak.split(',').every(r => /^\s*\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}\s*$/.test(r))) return fail('bookBreak', 'Breaks look like 13:00-14:00, comma separated');
  }
  if (c.sheetOn && c.menuFrom === 'link' && !sheetCsv(c.sheetUrl)) return fail('sheetUrl', 'Paste the link of your Google Sheet, it starts with https://docs.google.com/spreadsheets/');
  if (c.mcpOn && !/^https:\/\//i.test(c.mcpUrl)) return fail('mcpUrl', 'MCP server URL must start with https://');
  if (c.revUrl.trim() && !/^https:\/\/\S+$/i.test(c.revUrl.trim())) return fail('revUrl', 'The review link must be a full address that starts with https://');
  const SAFE_URL = /^https:\/\/|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i; // https only, local test server allowed
  if (!/\bitems\b/i.test(c.orderFields)) return fail('orderFields', 'Keep "items" in the details to collect');
  if (c.engine === 'webhook' && c.hookUrl && !SAFE_URL.test(c.hookUrl)) return fail('hookUrl', 'Server URL must start with https://');
  if (c.portalOn && !portalUrlOk(c.portalUrl)) return fail('portalUrl', 'Portal URL must be the full https address of wa_ingest.php');
  if (c.portalOn && c.portalKey.trim().length < 32) return fail('portalKey', 'The API key must be at least 32 characters. Press Make a key.');
  return c;
};

// webhook host needs a one-time browser permission
const askHost = urls => {
  try {
    const o = [...new Set(urls.filter(Boolean).flatMap(u => {
      const h = new URL(u).origin;
      if (h === 'https://docs.google.com') return SHEET_HOSTS; // menu sheet
      return h === 'https://script.google.com' ? [h + '/*', 'https://script.googleusercontent.com/*'] : [h + '/*']; // Apps Script redirects
    }))];
    return o.length ? chrome.permissions.request({ origins: o }) : Promise.resolve(true);
  } catch { return Promise.resolve(false); }
};

const save = async btn => {
  const c = valid();
  if (!c) return false;
  const perm = askHost([c.engine === 'webhook' && c.hookUrl, c.sheetOn && c.menuFrom === 'link' && c.sheetUrl, c.portalOn && c.portalUrl]); // before any await, the click still counts
  busy(btn, true);
  try {
    if (!(await perm)) return toast('Allow access to your server to use it', true), false;
    if (!canRun(c) && saved.enabled) c.enabled = false; // engine lost its key
    await setCfg(c);
    fill(await getCfg());
    return true;
  } finally { busy(btn, false); }
};

$('saveBtn').onclick = async e => (await save(e.currentTarget)) && toast('Settings saved');
$('resetBtn').onclick = () => { fill(saved); toast('Changes undone'); };
document.addEventListener('input', e => e.target.matches('[data-k], [name=engine], [name=voiceVia], [name=shape]') && (e.target.classList.remove('bad'), keyBadges(), dirty()));
document.addEventListener('change', e => {
  if (!e.target.matches('[data-k], [name=engine], [name=voiceVia], [name=shape]')) return;
  LOOK[e.target.name] && applyLook(e.target.name, e.target.value, false); // preview, kept on Save
  e.target.name === 'bizMode' && e.target.value === 'form' ? rebuild() : showBiz();
  showEngine();
  dirty();
});
document.addEventListener('input', e => {
  const k = e.target.dataset?.k;
  BIZ_FIELDS.has(k) && bizMode() === 'form' ? (rebuild(), dirty()) : k === 'prompt' && showBiz();
  k in PRESETS.normal.set && paintPreset();
});

// no review: only after a clear warning (direct build only, the store copy has no switch)
$('autoSend')?.addEventListener('change', async e => {
  if (!e.target.checked) return;
  const ok = await confirmBox('Send replies without review?', 'Every reply the AI writes will go to customers straight away, without you checking it. Wrong prices or answers go out too, and fully automatic sending raises the risk of a WhatsApp ban. You can turn it off any time. Turn it on and press Save?', { ok: 'Turn it on', danger: true });
  if (!ok) { e.target.checked = false; dirty(); }
});

// menu sheet: status + the first rows, as the AI reads them
const paintSheet = r => {
  const box = $('sheetBox');
  if (!r.count && !r.err) return void (box.innerHTML = '');
  const cols = r.head.slice(0, 6).map((h, i) => h || `Column ${i + 1}`);
  const USE = { item: 'Item name', price: 'Price', stock: 'Stock', details: 'Details' };
  const check = r.count && r.cols?.length ? `<h3 class="sheet-h"><i class="fa-solid fa-list-check"></i> Column check</h3>
    <div class="about-table-wrapper"><table class="about-roles-table"><thead><tr><th>Column</th><th>Used as</th><th>Filled</th><th>Status</th></tr></thead><tbody>
    ${r.cols.map(c => { const ok = !c.noHead && !c.bad && c.filled; return `<tr><td>${esc(c.h)}</td><td>${USE[c.kind]}</td><td>${c.filled} of ${r.count}</td>
      <td class="${ok ? 'ok-note' : 'warn-note'}"><i class="fa-solid ${ok ? 'fa-circle-check' : 'fa-triangle-exclamation'}"></i> ${c.noHead ? 'No heading' : c.bad ? `${c.bad} to fix` : c.filled ? 'OK' : 'Empty'}</td></tr>`; }).join('')}</tbody></table></div>
    ${r.warns.length ? `<ul class="plain sheet-warns">${r.warns.map(w => `<li class="warn-note">${esc(w)}</li>`).join('')}</ul>` : '<p class="ok-note"><i class="fa-solid fa-circle-check"></i> Every column was read correctly.</p>'}
    <h3 class="sheet-h"><i class="fa-solid fa-table"></i> First rows</h3>` : '';
  box.innerHTML = (r.err ? `<p class="warn-note"><i class="fa-solid fa-circle-exclamation"></i> ${esc(r.err)}${r.count ? ` Replies use the copy read ${esc(ago(new Date(r.at).toISOString()))}.` : ''}</p>` : '')
    + (r.count ? `${r.err ? '' : `<p class="ok-note"><i class="fa-solid fa-circle-check"></i> Read ${r.count} ${r.count === 1 ? 'item' : 'items'} · ${esc(ago(new Date(r.at).toISOString()))}</p>`}
      ${check}<div class="about-table-wrapper"><table class="about-roles-table"><thead><tr>${cols.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${r.rows.map(row => `<tr>${cols.map((_, i) => `<td>${esc(row[i] || '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      ${r.count > r.rows.length ? `<p class="hint">First ${r.rows.length} of ${r.count} shown.</p>` : ''}` : '');
};
$('sheetReadBtn').onclick = async e => {
  const btn = e.currentTarget, url = $('sheetUrl').value.trim();
  if (!sheetCsv(url)) { $('sheetUrl').classList.add('bad'); $('sheetUrl').focus(); return toast('Paste the link of your Google Sheet first', true); }
  let perm = Promise.resolve(false);
  try { perm = chrome.permissions.request({ origins: SHEET_HOSTS }); } catch {} // inside the click
  busy(btn, true);
  try {
    if (!(await perm)) return toast('Allow access to Google Sheets to read the menu', true);
    const r = await bg({ type: 'sheetRead', url });
    paintSheet(r);
    r.ok ? toast(`Read ${r.count} ${r.count === 1 ? 'item' : 'items'}`) : toast(r.err, true);
  } finally { busy(btn, false); }
};
// menu from my connected Sheet: which Sheet, how many products, when it was last pulled
async function paintMine() { // hoisted: showBiz() can run before this line
  const box = $('sheetMineBox');
  if (!box) return;
  const [g, { products = [] }] = await Promise.all([bg({ type: 'gState' }), chrome.storage.local.get('products')]);
  const n = products.filter(p => p.on !== false && p.name).length;
  box.innerHTML = !g?.acct ? `<p class="warn-note"><i class="fa-solid fa-circle-exclamation"></i> Sign in with Google first. Your Sheet is made then, with a Products tab for the menu.</p>
      <div class="btn-row"><button type="button" class="btn btn-primary btn-sm" data-mine="acct"><i class="fa-brands fa-google"></i> Continue with Google</button></div>`
    : !g.sheet ? `<p class="warn-note"><i class="fa-solid fa-circle-exclamation"></i> ${esc(g.err || 'Your Google Sheet is not connected yet.')}</p>
      <div class="btn-row"><button type="button" class="btn btn-primary btn-sm" data-mine="acct"><i class="fa-solid fa-wrench"></i> Fix it on the Google account page</button></div>`
    : `<p class="ok-note"><i class="fa-solid fa-circle-check"></i> <b>${esc(g.sheet.name)}</b> › Products tab · ${n} ${n === 1 ? 'product' : 'products'} selling · ${g.last ? `pulled ${esc(ago(new Date(g.last).toISOString()))}` : 'not pulled yet'}</p>
      ${g.err ? `<p class="warn-note"><i class="fa-solid fa-circle-exclamation"></i> ${esc(g.err)}</p>` : ''}${n ? '' : '<p class="hint">The Products tab is empty: add your items there (or on the Products page) and the AI uses them.</p>'}
      <div class="btn-row"><button type="button" class="btn btn-primary btn-sm" data-mine="pull"><i class="fa-solid fa-rotate"></i> Pull now</button>
        <a class="btn btn-secondary btn-sm" href="${esc(g.sheet.url)}" target="_blank" rel="noopener"><i class="fa-solid fa-table"></i> Open the Sheet</a>
        <a class="btn btn-secondary btn-sm" href="#products"><i class="fa-solid fa-boxes-stacked"></i> Products page</a></div>`;
}
$('sheetMineBox').addEventListener('click', async e => {
  const b = e.target.closest('[data-mine]');
  if (!b) return;
  if (b.dataset.mine === 'acct') return go('account');
  busy(b, true);
  const r = await bg({ type: 'gSync' });
  busy(b, false);
  r.ok ? toast('Pulled from your Google Sheet') : toast(r.err || 'Could not read your Google Sheet', true);
  paintMine();
});
chrome.storage.onChanged.addListener(c => (c.products || c.gsync) && !$('sheetMineBox').closest('[hidden]') && paintMine());
addEventListener('waai:view', async e => { if (e.detail !== 'business') return; const [r, c] = await Promise.all([bg({ type: 'sheetState' }), getCfg()]); r.src && r.src === sheetCsv(c.sheetUrl) && paintSheet(r); });

// MCP: check the server, tick the tools the AI may use (all ticked = empty = every tool)
let mcpList = [];
const mcpTicks = () => {
  const on = [...document.querySelectorAll('[data-tool]:checked')].map(c => c.dataset.tool);
  $('mcpTools').value = on.length === mcpList.length ? '' : on.join(', ');
  dirty();
};
$('mcpCheck').onclick = async e => {
  const btn = e.currentTarget, url = $('mcpUrl').value.trim(), box = $('mcpResult');
  if (!/^https:\/\//i.test(url)) { $('mcpUrl').classList.add('bad'); $('mcpUrl').focus(); return toast('Add the server URL first, starting with https://', true); }
  let perm = Promise.resolve(false);
  try { perm = chrome.permissions.request({ origins: [new URL(url).origin + '/*'] }); } catch {} // inside the click
  busy(btn, true);
  if (!(await perm)) { busy(btn, false); return toast('Allow access to the server to check it', true); }
  const r = await bg({ type: 'mcpTest', url, token: $('mcpToken').value.trim() });
  busy(btn, false);
  box.hidden = false;
  if (!r.ok) { mcpList = []; box.innerHTML = `<p class="warn-note"><i class="fa-solid fa-circle-exclamation"></i> ${esc(r.err)}</p>`; return; }
  mcpList = r.tools;
  const allowed = $('mcpTools').value.split(',').map(x => x.trim()).filter(Boolean);
  box.innerHTML = `<p class="ok-note"><i class="fa-solid fa-circle-check"></i> Connected${r.name ? ` to ${esc(r.name)}` : ''} · ${r.tools.length} ${r.tools.length === 1 ? 'tool' : 'tools'}. Tick the ones the AI may use.</p>`
    + (r.tools.length ? `<div class="mcp-tools">${r.tools.map(t => `<label><input type="checkbox" data-tool="${esc(t.name)}" ${!allowed.length || allowed.includes(t.name) ? 'checked' : ''}>
      <span><b>${esc(t.name)}</b>${t.desc ? `<small>${esc(t.desc)}</small>` : ''}</span>${t.ro ? '<span class="pill c-sent">Read only</span>' : '<span class="pill c-skip">Not marked read-only</span>'}</label>`).join('')}</div>` : '<p class="hint">The server has no tools yet.</p>');
};
$('mcpResult').addEventListener('change', e => e.target.matches('[data-tool]') && mcpTicks());

$('alertTest').onclick = async e => {
  if ($('saveBar').classList.contains('show')) return toast('Save your changes first', true);
  const btn = e.currentTarget; // gone after the first await
  busy(btn, true);
  const r = await bg({ type: 'alertTest' });
  busy(btn, false);
  r.ok ? toast(r.note || 'Test alert sent') : toast(r.err, true);
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-eye]');
  if (!b) return;
  const inp = $(b.dataset.eye), show = inp.type === 'password';
  inp.type = show ? 'text' : 'password';
  b.querySelector('i').className = `fa-solid ${show ? 'fa-eye-slash' : 'fa-eye'}`;
});
addEventListener('beforeunload', e => $('saveBar').classList.contains('show') && e.preventDefault());

// bot switch saves at once
const paintBot = on => {
  $('botToggle').checked = on;
  $('botText').textContent = on ? 'Bot on' : 'Bot off';
};
const setBot = async on => {
  const cfg = await getCfg();
  if (on && !canRun(cfg)) {
    paintBot(false);
    go('engine');
    return toast('Save an API key for the selected AI first', true);
  }
  if (on && !cfg.consent) { // plain notice + agreement before any chat is read
    paintBot(false);
    const ok = await confirmBox('Before the bot starts', `WA AI Reply reads new messages in your WhatsApp Web chats and sends them, with your business info, to ${ENGINE[cfg.engine] || 'the AI you picked'} so it can write replies. Every reply waits for your Send, except saved quick replies to numbers you approved. Nothing is sent to Rameez Scripts. Do you agree?`, { ok: 'I agree', danger: false });
    if (!ok) return toast('The bot stays off', true);
    await setCfg({ consent: true });
    paintBot(true);
  }
  await setCfg({ enabled: on });
  toast(on ? 'Auto-reply is ON' : 'Auto-reply is OFF');
};
$('botToggle').addEventListener('change', e => setBot(e.target.checked));

// dashboard
const MARK = { sent: 'fa-check', human: 'fa-exclamation', error: 'fa-xmark', stop: 'fa-hand', held: 'fa-pause' };
const tlItem = l => {
  const [, , label] = ST[l.st] || ST.error;
  return `<li class="tl ${esc(l.st)}"><span class="mk">${MARK[l.st] ? `<i class="fa-solid ${MARK[l.st]}"></i>` : ''}</span><div class="tx">
    <b>${esc(l.name || l.phone || l.chatId || 'Chat')}</b>${l.qr?.length ? `<span class="qr-pill"><i class="fa-solid fa-bolt"></i>/${esc(l.qr.join(' /'))}</span>` : ''}${l.booking ? '<span class="qr-pill"><i class="fa-solid fa-calendar-check"></i>Booking</span>' : ''}${l.order ? '<span class="qr-pill"><i class="fa-solid fa-bag-shopping"></i>Order</span>' : ''}
    <span class="meta">${label} · <time title="${esc(l.at)}">${ago(l.at)}</time></span>
    ${l.in ? `<p><i class="fa-solid fa-arrow-down"></i> ${esc(l.in)}</p>` : ''}
    ${l.out ? `<p><i class="fa-solid fa-arrow-up"></i> ${esc(l.out)}</p>` : ''}
    ${l.err ? `<p${l.raw ? ` title="${esc(l.raw)}"` : ''}><i class="fa-solid fa-circle-info"></i> ${esc(l.err)}</p>` : ''}
    ${l.fix && l.fix !== 'dashboard' && VIEWS[l.fix] ? `<button class="btn btn-secondary btn-sm tl-fix" data-go="${esc(l.fix)}"><i class="fa-solid fa-wrench"></i> ${l.st === 'held' ? 'Change' : 'Fix it'}</button>` : ''}</div></li>`;
};
const paintSide = () => {
  const { cfg, st, qr = [] } = info;
  if (!cfg) return;
  // daily limit meter
  const sent = st.sent || 0, cap = Math.max(1, +cfg.dayCap), r = sent / cap;   // my own messages-a-day limit
  const lvl = r >= 0.9 ? ['bad', 'Near limit'] : r >= 0.7 ? ['warn', 'Getting close'] : ['', 'Safe'];
  $('mSent').textContent = sent;
  $('mOf').textContent = `/ ${cap}`;
  $('mBar').parentElement.className = `ib-bar ${lvl[0]}`;
  $('mBar').style.width = `${Math.min(100, Math.round(r * 100))}%`;
  $('mTag').className = `tag ${lvl[0]}`;
  $('mTag').textContent = lvl[1];
  $('mNote').textContent = `${Math.max(0, cap - sent)} replies left today, resets at midnight`;
  // setup checklist
  const voiceOk = !cfg.voiceOn || (cfg.voiceVia !== 'openai' && cfg.geminiKey.trim()) || (cfg.voiceVia !== 'gemini' && cfg.openaiKey.trim());
  const realQr = qr.some(q => q.on !== false && !isDemo(q));
  const checks = [
    [ready(cfg), `${ENGINE[cfg.engine] || 'AI'} ${cfg.engine === 'webhook' ? 'URL' : 'key'} added`, 'engine'],
    [cfg.prompt.trim() !== DEFAULTS.prompt.trim() && (cfg.bizMode === 'form' ? !!cfg.bizName.trim() : cfg.prompt.trim().length > 40), 'Business info written', 'business'],
    [realQr, 'Your own quick replies', 'qr'],
    [info.conn === 'ok', 'WhatsApp Web connected', 'wa'],
    [voiceOk, 'Voice notes can be heard', 'media'],
    ...(viewShown('bookings') && (cfg.bookOn || !counts.bookings) ? [[cfg.bookOn, 'Booking times set', 'bookset']] : []),
    ...(viewShown('screening') && (cfg.screenOn || !counts.screens) ? [[cfg.screenOn, 'Screening questions set', 'screenset']] : [])
  ];
  $('setupList').innerHTML = checks.map(([ok, t, to]) => `<li class="${ok ? '' : 'no'}"><i class="fa-solid ${ok ? 'fa-check' : 'fa-exclamation'}"></i>${esc(t)}${ok ? '' : `<button class="btn btn-secondary btn-sm" ${to === 'wa' ? 'data-nba="wa"' : `data-go="${to}"`}>Fix</button>`}</li>`).join('');
  // next best action
  const n = (k, txt, acts) => ({ k, txt, acts });
  const demoLeft = qr.some(isDemo);
  const pick = !ready(cfg) ? n('key', 'Run the short setup: pick the AI, add its key, describe your business, choose what it does', [['wiz', 'Start the setup', 'fa-solid fa-wand-magic-sparkles'], ['go:engine', 'AI engine', 'fa-solid fa-key', 1]])
    : info.over ? n('budget', 'The monthly AI budget is used up, so the bot is not replying. Raise the budget or wait for next month', [['go:budget', 'AI budget', 'fa-solid fa-wallet'], ['wa', 'Open WhatsApp', 'fa-brands fa-whatsapp', 1]])
    : info.drafts ? n('drafts', `${info.drafts} ${info.drafts === 1 ? 'reply is' : 'replies are'} waiting for your Send. Check them on WhatsApp Web or here`, [['wa', 'Open WhatsApp', 'fa-brands fa-whatsapp'], ['top', 'See them', 'fa-solid fa-list', 1]])
    : info.conn !== 'ok' ? n('wa', 'Open WhatsApp Web and keep the tab open, the bot works inside it', [['wa', 'Open WhatsApp', 'fa-brands fa-whatsapp'], ['go:guide', 'How it works', 'fa-solid fa-book', 1]])
    : info.live ? n('live', `${info.live} ${info.live === 1 ? 'chat needs' : 'chats need'} you. Reply in WhatsApp, then press Resume`, [['wa', 'Open WhatsApp', 'fa-brands fa-whatsapp'], ['f:human', 'See them', 'fa-solid fa-list', 1]])
    : info.fresh && viewShown('orders') ? n('ord', `${info.fresh} new ${info.fresh === 1 ? 'order is' : 'orders are'} waiting for your check`, [['go:orders', 'Open orders', 'fa-solid fa-bag-shopping'], ['wa', 'Open WhatsApp', 'fa-brands fa-whatsapp', 1]])
    : cfg.prompt.trim() === DEFAULTS.prompt.trim() ? n('biz', 'The AI still uses the demo Business info. Write your real products, prices and timings', [['go:business', 'Business info', 'fa-solid fa-store'], ['go:test', 'Test the AI', 'fa-solid fa-vial', 1]])
    : viewShown('bookings') && !cfg.bookOn && !counts.bookings ? n('book', 'Set the days and hours customers can book, then the AI starts booking', [['go:bookset', 'Booking setup', 'fa-solid fa-calendar-check'], ['go:features', 'Not needed', 'fa-solid fa-toggle-off', 1]])
    : demoLeft ? n('demo', 'Change the demo quick replies to your real prices, address and bank details', [['go:qr', 'Quick replies', 'fa-solid fa-bolt'], ['go:test', 'Test the AI', 'fa-solid fa-vial', 1]])
    : !cfg.enabled ? n('on', 'Everything is ready. Turn the bot on to start replying', [['on', 'Turn the bot on', 'fa-solid fa-power-off'], ['go:test', 'Test first', 'fa-solid fa-vial', 1]])
    : n('ok', 'All good. Read a few replies in Activity now and then to keep the tone right', [['go:test', 'Test the AI', 'fa-solid fa-vial'], ['go:qr', 'Quick replies', 'fa-solid fa-bolt', 1]]);
  $('nba').innerHTML = `<small><i class="fa-solid fa-bolt"></i> Next best action</small><h3>${esc(pick.txt)}</h3>
    <div class="btn-row">${pick.acts.map(([a, t, ic, ghost]) => `<button class="btn ${ghost ? 'btn-secondary' : 'btn-primary'}" data-nba="${a}"><i class="${ic}"></i> ${esc(t)}</button>`).join('')}</div>`;
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-nba]');
  if (!b) return;
  const a = b.dataset.nba;
  a === 'top' ? $('drafts').scrollIntoView({ behavior: 'smooth', block: 'start' }) : a === 'wiz' ? openWizard() : a === 'wa' ? openWa() : a === 'on' ? setBot(true) : a.startsWith('go:') ? go(a.slice(3))
    : a.startsWith('f:') && (logFilter = a.slice(2), renderDash(), $('logChips').scrollIntoView({ behavior: 'smooth', block: 'center' }));
});

const renderDash = async () => {
  const cfg = await getCfg(), ro = !!cfg.readOnly;
  const { stats, log = [], paused = {}, optout = {}, orders = [], bookings = [], qr = [], usage: u } = await chrome.storage.local.get(['stats', 'log', 'paused', 'optout', 'orders', 'bookings', 'qr', 'usage']);
  const usage = u?.month === month() ? u : { cost: 0 }, br = cfg.budgetOn && +cfg.budget > 0 ? usage.cost / cfg.budget : 0;
  $('dCost').textContent = money(usage.cost, cfg);
  $('dCostBar').style.width = `${Math.min(100, Math.round(br * 100))}%`;
  $('dCostBar').parentElement.className = `ib-bar ${br >= 1 ? 'bad' : br >= 0.8 ? 'warn' : ''}`;
  $('dCostNote').textContent = cfg.budgetOn ? `${Math.round(br * 100)}% of the $${cfg.budget} budget` : 'No budget set';
  const st = stats?.day === today() ? stats : {};
  const live = Object.entries(paused).filter(([, t]) => t > Date.now());
  const fresh = orders.filter(o => o.status === 'new').length;
  const tk = today(), bToday = bookings.filter(b => b.date === tk && b.status === 'booked').sort((a, b) => a.time.localeCompare(b.time)), hhmm = new Date().toTimeString().slice(0, 5), bNext = bToday.find(b => b.time >= hhmm);
  $('ibBook').hidden = !viewShown('bookings') || !viewShown('orders'); // no orders: bookings have the big box
  $('fBookToday').textContent = bToday.length;
  $('fBookNext').textContent = bNext ? `Next: ${bNext.time} ${bNext.name || bNext.chatName || ''}` : bToday.length ? 'All done for today' : cfg.bookOn ? 'Nothing booked today' : 'Booking is off';
  info = { ...info, cfg, st, qr, bookToday: bToday.length, bookings: bookings.length, over: br >= 1, budgetPct: cfg.budgetOn ? Math.round(br * 100) : null, live: live.length, fresh, orders: orders.length, qrAll: qr.length, qrOn: qr.filter(q => q.on !== false).length };
  // today rows
  $('kSent').textContent = st.sent || 0;
  $('kHuman').textContent = live.length;
  $('kSkip').textContent = st.skip || 0;
  $('kError').textContent = st.error || 0;
  $('todayDate').textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  // third box: the work this business does
  const [n3, t3, ic3, go3, a3] = viewShown('orders') ? [fresh, 'New orders', 'fa-bag-shopping', 'orders', 'Open orders'] : viewShown('bookings') ? [bToday.length, 'Bookings today', 'fa-calendar-check', 'bookings', 'Open bookings']
    : viewShown('screening') ? [pillN('pillScreen'), 'New to screen', 'fa-user-check', 'screening', 'Open screening'] : [info.outs || 0, 'Messages to send', 'fa-paper-plane', 'followups', 'Open To send'];
  $('kBox3').innerHTML = `<div class="inner"><h3>${n3}</h3><p>${t3}</p></div><i class="icon fa-solid ${ic3}"></i><button class="small-box-footer" data-go="${go3}">${a3} <i class="fa-solid fa-circle-arrow-right"></i></button>`;
  // settings at a glance
  const voiceVia = cfg.voiceVia !== 'openai' && cfg.geminiKey.trim() ? 'Gemini' : cfg.voiceVia !== 'gemini' && cfg.openaiKey.trim() ? 'OpenAI' : '';
  $('fEngine').textContent = `${ENGINE[cfg.engine] || 'Claude'}${ready(cfg) ? '' : ' · no key'}`;
  $('fModel').textContent = modelOf(cfg) || '-';
  $('fQr').textContent = `${info.qrOn} of ${qr.length}`;
  $('fVoice').textContent = !cfg.voiceOn ? 'Off' : voiceVia ? `On, ${voiceVia}` : 'On, no key';
  $('fHours').textContent = cfg.hoursOn ? `${cfg.hoursFrom} – ${cfg.hoursTo}` : 'All day';
  // waiting for you + timeline
  const names = Object.fromEntries([...log].reverse().map(l => [l.chatId, l]));
  $('paused').innerHTML = live.length ? `<span class="sub">Waiting for you</span>` + live.map(([id, t]) => {
    const l = names[id] || {};
    return `<div class="wrow"><span class="ic"><i class="fa-solid fa-user-clock"></i></span>
      <div><b>${esc(l.name || l.phone || id.split('@')[0])}</b><small>${esc(l.err || l.in || 'You replied yourself')} · paused till ${new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small></div>
      <div class="btn-row"><button class="btn btn-secondary btn-sm" data-open-chat="${esc(id)}">Open chat</button><button class="btn btn-secondary btn-sm" data-resume="${esc(id)}">Resume</button></div></div>`;
  }).join('') : '';
  // replies waiting for my Send; keep what I typed while it re-renders
  const { drafts: dl = [] } = await chrome.storage.local.get('drafts'), drafts = dl.filter(d => Date.now() - new Date(d.at) < 864e5);
  info.drafts = drafts.length;
  if (!document.activeElement?.matches?.('[data-dtext]')) {
    const typed = Object.fromEntries([...document.querySelectorAll('[data-dtext]')].map(t => [t.dataset.dtext, t.value]));
    $('drafts').innerHTML = drafts.length ? `<span class="sub">${ro ? 'Suggested replies to copy' : 'Waiting for your Send'} (${drafts.length})</span>` + drafts.map(d => `<div class="drow">
      <div class="dhead"><b>${esc(d.name || d.phone || 'Customer')}</b>${d.kind === 'reminder' ? '<span class="pill c-human">Reminder</span>' : d.kind === 'optout' ? '<span class="pill c-skip">Stop note</span>' : d.kind === 'payment' ? '<span class="pill c-new">Payment</span>' : ''}${confPill(d)}<time>${ago(d.at)}</time></div>
      ${d.inText ? `<p class="din"><i class="fa-solid fa-arrow-down"></i> ${esc(d.inText)}</p>` : ''}
      ${confLine(d)}
      <textarea class="field dtext" data-dtext="${esc(d.id)}" rows="3" aria-label="Reply to ${esc(d.name || d.phone || 'customer')}, you can change it">${esc(typed[d.id] ?? d.text)}</textarea>
      ${(d.files || []).length || d.loc ? `<span class="sub">${[(d.files || []).length ? `+ ${d.files.length} file${d.files.length > 1 ? 's' : ''}` : '', d.loc ? '+ map pin' : ''].filter(Boolean).join(' · ')}</span>` : ''}
      <div class="btn-row">${sendBtn(ro, 'dsend', d.id, d.chatId)}<button class="btn btn-secondary btn-sm" data-dskip="${esc(d.id)}"><i class="fa-solid fa-forward"></i> Skip</button><button class="btn btn-secondary btn-sm" data-open-chat="${esc(d.chatId)}"><i class="fa-brands fa-whatsapp"></i> Open chat</button></div></div>`).join('') : '';
  }
  // messages I start (status updates, reminders, follow-ups): due now, one click each
  const { outbox: ob = [] } = await chrome.storage.local.get('outbox'), outs = outDue(ob);
  info.outs = outs.length;
  if (!document.activeElement?.matches?.('[data-otext]')) {
    const typed = Object.fromEntries([...document.querySelectorAll('[data-otext]')].map(t => [t.dataset.otext, t.value]));
    $('outbox').innerHTML = outs.length ? `<span class="sub">To send (${outs.length})</span>` + outs.map(x => `<div class="drow">
      <div class="dhead"><b>${esc(x.name || x.phone || 'Customer')}</b><span class="pill c-new">${esc(OUT_KIND[x.kind] || 'Message')}</span><time>${ago(x.due)}</time></div>
      ${x.about ? `<p class="din"><i class="fa-solid fa-link"></i> ${esc(x.about)}</p>` : ''}
      <textarea class="field dtext" data-otext="${esc(x.id)}" rows="3" aria-label="Message to ${esc(x.name || x.phone || 'customer')}, you can change it">${esc(typed[x.id] ?? x.text)}</textarea>
      ${x.pdf ? `<span class="sub"><i class="fa-solid fa-file-pdf"></i> + ${x.pdf === 'receipt' ? 'receipt' : 'invoice'} PDF</span>` : ''}
      <div class="btn-row">${sendBtn(ro, 'osend', x.id, x.chatId)}<button class="btn btn-secondary btn-sm" data-osnooze="${esc(x.id)}"><i class="fa-solid fa-clock"></i> Tomorrow</button><button class="btn btn-secondary btn-sm" data-oskip="${esc(x.id)}"><i class="fa-solid fa-forward"></i> Skip</button><button class="btn btn-secondary btn-sm" data-open-chat="${esc(x.chatId)}"><i class="fa-brands fa-whatsapp"></i> Open chat</button></div></div>`).join('') : '';
  }
  const waiting = live.length + drafts.length + outs.length;
  $('pillHuman').hidden = $('bellDot').hidden = !waiting;
  $('pillHuman').textContent = $('bellDot').textContent = waiting > 99 ? '99+' : waiting;
  const rows = logFilter ? log.filter(l => l.st === logFilter) : log;
  $('log').innerHTML = rows.slice(0, 40).map(tlItem).join('')
    || `<li class="empty"><i class="fa-regular fa-comments"></i><b>${logFilter ? 'Nothing here' : 'No activity yet'}</b>${logFilter ? 'Nothing with this label in the last 100 entries.' : 'Turn the bot on and every reply shows up here.'}</li>`;
  $('logCount').textContent = rows.length ? `${Math.min(40, rows.length)} of ${rows.length} shown` : '';
  document.querySelectorAll('#logChips [data-f]').forEach(b => b.classList.toggle('active', b.dataset.f === logFilter));
  $('optouts').innerHTML = optoutHtml(optout, log);
  paintBot(cfg.enabled);
  paintSide();
  head();
};
const renderConn = async () => {
  const [cls, txt] = await connState();
  $('connChip').innerHTML = `<span class="dot ${cls}"></span><span>${esc(txt)}</span>`;
  $('fConn').textContent = cls === 'ok' ? 'Connected' : cls === 'wait' ? 'Loading…' : txt;
  if (info.conn !== cls) { info.conn = cls; paintSide(); }
};
document.querySelectorAll('[data-filter]').forEach(b => b.onclick = () => { logFilter = b.dataset.filter; renderDash(); });
$('logChips').addEventListener('click', e => { const b = e.target.closest('[data-f]'); b && (logFilter = b.dataset.f, renderDash()); });
$('logClear').onclick = async e => { const btn = e.currentTarget; busy(btn, true); await bg({ type: 'clearLog' }); busy(btn, false); toast('Activity cleared'); };
$('optouts').addEventListener('click', async e => {
  const b = e.target.closest('[data-optin]');
  if (!b) return;
  busy(b, true);
  await bg({ type: 'optin', chatId: b.dataset.optin });
  toast('Auto-replies allowed again for this chat');
});
// customer notes count + forget
const memoCount = async () => { const n = Object.keys((await chrome.storage.local.get('memo')).memo || {}).length; $('memoCount').textContent = n ? `${n} ${n === 1 ? 'customer' : 'customers'} remembered` : 'No notes yet'; };
$('memoClear').onclick = async e => {
  const btn = e.currentTarget; // gone after the confirm
  if (!(await confirmBox('Forget all customer notes?', 'The AI will read older chats again the next time each customer writes. Orders are not touched.'))) return;
  busy(btn, true);
  await bg({ type: 'memoClear' });
  busy(btn, false);
  toast('All customer notes forgotten');
};
chrome.storage.onChanged.addListener(c => c.memo && memoCount());
memoCount();

$('drafts').addEventListener('click', async e => {
  const s = e.target.closest('[data-dsend]'), k = e.target.closest('[data-dskip]'), o = e.target.closest('[data-open-chat]');
  if (o) return bg({ type: 'openChat', chatId: o.dataset.openChat });
  const b = s || k;
  if (!b) return;
  busy(b, true);
  const r = s ? await bg({ type: 'draftSend', id: s.dataset.dsend, text: document.querySelector(`[data-dtext="${CSS.escape(s.dataset.dsend)}"]`)?.value })
    : await bg({ type: 'draftSkip', id: k.dataset.dskip });
  busy(b, false);
  r.ok === false ? toast(r.err, true) : toast(s ? 'Sent' : 'Skipped');
});
$('outbox').addEventListener('click', async e => {
  const s = e.target.closest('[data-osend]'), k = e.target.closest('[data-oskip]'), z = e.target.closest('[data-osnooze]'), o = e.target.closest('[data-open-chat]');
  if (o) return bg({ type: 'openChat', chatId: o.dataset.openChat });
  const b = s || k || z;
  if (!b) return;
  busy(b, true);
  const r = s ? await outSend(s.dataset.osend, document.querySelector(`[data-otext="${CSS.escape(s.dataset.osend)}"]`)?.value)
    : await bg({ type: k ? 'outSkip' : 'outSnooze', id: (k || z).dataset[k ? 'oskip' : 'osnooze'], days: 1 });
  busy(b, false);
  r.ok === false ? toast(r.err, true) : toast(s ? 'Sent' : k ? 'Skipped' : 'Moved to tomorrow');
});
$('paused').addEventListener('click', async e => {
  const r = e.target.closest('[data-resume]'), o = e.target.closest('[data-open-chat]');
  if (o) return bg({ type: 'openChat', chatId: o.dataset.openChat });
  if (!r) return;
  busy(r, true);
  await bg({ type: 'resume', chatId: r.dataset.resume });
  toast('Chat resumed');
});

// test chat
const bubble = (cls, html) => {
  const d = document.createElement('div');
  d.className = `bubble ${cls}`;
  d.innerHTML = html;
  $('chatLog').append(d);
  $('chatLog').scrollTop = $('chatLog').scrollHeight;
  return d;
};
const chatIntro = () => !$('chatLog').children.length && bubble('note', 'Type a message the way a customer would, or send a photo or a voice note. Saved settings are used. The chat here continues, so you can test follow-up questions.');
// the chat so far (text + photos), so the AI remembers what it already said here
let testItems = [], testAtt = null, rec = null;
const b64 = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(blob); });
const shrinkImg = async blob => { // like the WhatsApp tab: 1280 px jpeg
  const bmp = await createImageBitmap(blob), k = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
  const c = new OffscreenCanvas(Math.round(bmp.width * k), Math.round(bmp.height * k));
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return c.convertToBlob({ type: 'image/jpeg', quality: 0.8 });
};
const toWav = async blob => { // mic recordings → 16-bit mono wav, which Gemini and Whisper both take
  const ac = new AudioContext(), buf = await ac.decodeAudioData(await blob.arrayBuffer()); ac.close();
  const n = buf.length, ch = buf.numberOfChannels, sr = buf.sampleRate, out = new DataView(new ArrayBuffer(44 + n * 2));
  const str = (o, s) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); out.setUint32(4, 36 + n * 2, true); str(8, 'WAVEfmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true);
  out.setUint32(24, sr, true); out.setUint32(28, sr * 2, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true); str(36, 'data'); out.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) { let v = 0; for (let c = 0; c < ch; c++) v += buf.getChannelData(c)[i]; v = Math.max(-1, Math.min(1, v / ch)); out.setInt16(44 + i * 2, v < 0 ? v * 32768 : v * 32767, true); }
  return new Blob([out], { type: 'audio/wav' });
};
const paintAtt = () => {
  const s = $('testAtt');
  s.hidden = !testAtt;
  s.innerHTML = testAtt ? `<span class="att-chip">${testAtt.kind === 'image' ? `<img src="data:${testAtt.mime};base64,${testAtt.data}" alt="">` : '<i class="fa-solid fa-microphone"></i>'}<span>${esc(testAtt.label)}</span><button type="button" class="nav-btn" id="testAttX" aria-label="Remove attachment" title="Remove"><i class="fa-solid fa-xmark"></i></button></span>` : '';
  $('testAttX') && ($('testAttX').onclick = () => { testAtt = null; paintAtt(); });
};
const attach = async (kind, blob, label) => {
  try {
    const b = kind === 'image' ? await shrinkImg(blob) : blob;
    if (b.size > 12e6) return toast('That file is too big', true);
    testAtt = { kind, mime: (b.type || (kind === 'image' ? 'image/jpeg' : 'audio/wav')).split(';')[0], data: await b64(b), label };
    paintAtt();
  } catch (e) { toast(`Could not read that file: ${e.message}`, true); }
};
$('testPhoto').onclick = () => $('testPhotoFile').click();
$('testPhotoFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; f && attach('image', f, f.name); };
$('testAudioFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; f && attach('voice', f, `Voice note · ${f.name}`); };
// mic: click = record, click again = stop (60 s max); no mic → pick an audio file
$('testVoice').onclick = async () => {
  const btn = $('testVoice');
  if (rec) return rec.stop();
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch { toast('No microphone. Pick an audio file instead.'); return $('testAudioFile').click(); }
  const chunks = [], t0 = Date.now();
  rec = new MediaRecorder(stream);
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  rec.onstop = async () => {
    stream.getTracks().forEach(t => t.stop());
    btn.classList.remove('rec'); btn.title = 'Record a voice note (or pick an audio file)';
    const secs = Math.round((Date.now() - t0) / 1000);
    rec = null;
    if (!chunks.length || secs < 1) return toast('Nothing was recorded', true);
    try { await attach('voice', await toWav(new Blob(chunks, { type: chunks[0].type })), `Voice note · ${secs} s`); }
    catch (e) { toast(`Recording failed: ${e.message}`, true); }
  };
  rec.start();
  btn.classList.add('rec'); btn.title = 'Stop recording';
  toast('Recording. Click the microphone again to stop.');
  setTimeout(() => rec && rec.stop(), 60000);
};
// Orders setup: say or type what to collect → the AI writes the list → Use it
let aiRec = null;
const aiFields = async payload => {
  const btn = $('aiFieldsGo'), out = $('aiFieldsOut');
  busy(btn, true);
  try {
    const r = await bg({ type: 'fieldsAI', now: $('orderFields').value, ...payload });
    if (!r.ok) return toast(r.err || 'Could not make the list', true);
    out.hidden = false;
    out.innerHTML = `${r.heard ? `<small class="heard"><i class="fa-solid fa-microphone"></i> Heard: ${esc(r.heard)}</small>` : ''}
      <div class="ai-chips">${r.fields.split(', ').map(f => `<span>${esc(f)}</span>`).join('')}</div>
      <button type="button" class="btn btn-primary btn-sm" id="aiFieldsUse"><i class="fa-solid fa-check"></i> Use this list</button>`;
    $('aiFieldsUse').onclick = () => {
      $('orderFields').value = r.fields;
      $('orderFields').dispatchEvent(new Event('input', { bubbles: true })); // save bar appears
      out.hidden = true; $('aiFieldsIn').value = '';
      toast('List added. Press Save to keep it.');
    };
  } finally { busy(btn, false); }
};
$('aiFieldsGo').onclick = () => { const t = $('aiFieldsIn').value.trim(); t ? aiFields({ text: t }) : ($('aiFieldsIn').focus(), toast('Type what you need, or press the microphone', true)); };
$('aiFieldsIn').addEventListener('keydown', e => e.key === 'Enter' && (e.preventDefault(), $('aiFieldsGo').click()));
$('aiFieldsMic').onclick = async () => {
  const btn = $('aiFieldsMic');
  if (aiRec) return aiRec.stop();
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch { return toast('Allow the microphone for this page, or type it instead', true); }
  const chunks = [], t0 = Date.now();
  aiRec = new MediaRecorder(stream);
  aiRec.ondataavailable = e => e.data.size && chunks.push(e.data);
  aiRec.onstop = async () => {
    stream.getTracks().forEach(t => t.stop());
    btn.classList.remove('rec'); btn.title = 'Say it';
    aiRec = null;
    if (!chunks.length || Date.now() - t0 < 800) return toast('Nothing was recorded', true);
    try { const wav = await toWav(new Blob(chunks, { type: chunks[0].type })); await aiFields({ voice: { mime: 'audio/wav', data: await b64(wav) } }); }
    catch (e) { toast(`Recording failed: ${e.message}`, true); }
  };
  aiRec.start();
  btn.classList.add('rec'); btn.title = 'Stop';
  toast('Listening. Press the microphone again when you finish.');
  setTimeout(() => aiRec && aiRec.stop(), 45000);
};

$('testClear')?.addEventListener('click', () => { $('chatLog').innerHTML = ''; testItems = []; testAtt = null; paintAtt(); chatIntro(); });
$('testForm').onsubmit = async e => {
  e.preventDefault();
  const btn = $('testBtn'), text = $('testIn').value.trim(), att = testAtt;
  if (!text && !att) return $('testIn').focus();
  if ($('saveBar').classList.contains('show') && !(await save(btn))) return;
  const cfg = await getCfg();
  if (!ready(cfg)) return go('engine'), toast('Add an API key for the selected AI first', true);
  $('testIn').value = ''; testAtt = null; paintAtt();
  const items = testItems;
  const inB = bubble('in', `${att?.kind === 'image' ? `<img class="att-img" src="data:${att.mime};base64,${att.data}" alt="Photo">` : att ? `<span class="att-voice"><i class="fa-solid fa-microphone"></i> ${esc(att.label)}</span>` : ''}${esc(text)}`);
  const wait = bubble('out', '<span class="typing" aria-label="AI is typing"><i></i><i></i><i></i></span>');
  busy(btn, true);
  try {
    const r = await bg({ type: 'test', text, items, ...(att?.kind === 'voice' && { voice: { mime: att.mime, data: att.data } }), ...(att?.kind === 'image' && { img: { mime: att.mime, data: att.data } }) });
    const out = r.text || '';
    att?.kind === 'voice' && r.inText && inB.insertAdjacentHTML('beforeend', `<small class="heard">${esc(r.inText.replace(/^\[voice note\] ?/, 'Heard: '))}</small>`);
    wait.className = `bubble ${r.ok ? 'out' : 'err'}`;
    wait.innerHTML = !r.ok ? `<i class="fa-solid fa-circle-exclamation"></i> ${esc(r.err)}${r.fix ? ` <button type="button" class="tb-link" data-go="${esc(r.fix)}">Open</button>` : ''}`
      : /\[HUMAN\]/.test(out) ? '<i class="fa-solid fa-user-clock"></i> AI would hand this chat to you (Needs you)'
      : !out || /\[SKIP\]/.test(out) ? '<i class="fa-solid fa-forward"></i> AI would not reply to this'
      : `${esc(out).replace(/\*([^*\n]+)\*/g, '<b>$1</b>')}<small>${esc(ENGINE[cfg.engine])}</small>${r.conf ? `<small class="heard">${confPill(r)} ${confLine(r)}</small>` : ''}${r.note ? `<small class="heard"><i class="fa-solid fa-calendar-check"></i> ${esc(r.note)}</small>` : ''}${r.tone ? `<small class="heard"><i class="fa-solid fa-user-pen"></i> Matched your style: ${esc(r.tone)}</small>` : ''}`;
    if (r.ok) {
      testItems = [...items, { me: false, text: r.inText || text, ...(att?.kind === 'image' && { img: { mime: att.mime, data: att.data } }) }, ...(out && !/\[(HUMAN|SKIP)\]/.test(out) ? [{ me: true, text: out }] : [])].slice(-24);
    }
  } finally { busy(btn, false); $('testIn').focus(); }
};

chrome.storage.onChanged.addListener(c => {
  c.cfg && (saved = { ...saved, enabled: !!c.cfg.newValue?.enabled });
  (c.stats || c.log || c.paused || c.cfg || c.optout || c.orders || c.bookings || c.qr || c.usage || c.drafts || c.outbox) && renderDash();
  c.status && renderConn();
});

getCfg().then(async cfg => {
  await countsReady; // saved rows decide which pages show
  fill(cfg);
  go(cur);
  renderDash();
  !cfg.setupDone && !ready(cfg) && !wizLater() ? openWizard() : openTour(); // first run
});
addEventListener('waai:saved', () => getCfg().then(fill));
$('wizOpen').onclick = () => openWizard();
$('tourOpen').onclick = () => openTour(true);
renderConn();
setInterval(renderConn, 20000);
go(location.hash.slice(1));
mountSwitcher();
startLanguage();
$('langOpen').onclick = e => { e.stopPropagation(); $('main').scrollTo(0, 0); $('langBtn').click(); };
chatIntro();
