/**
 * Developed by Mohammad Rameez Imdad (Rameez Scripts)
 * WhatsApp: https://wa.me/923435347417 (For Custom Projects)
 * YouTube: https://www.youtube.com/@rameezimdad (Subscribe for more!)
 */
// Features page (what the bot does, which pages are in the menu) + simple mode: rows most people never need wait
// behind More options, unless they were changed from the usual value
import { $, esc, toast } from './ui.js';
import { DEFAULTS, PRESETS, presetOf, FEATS, VIEW_FEAT, BIZ_FEATS, BIZ, featShown } from './cfg.js';

const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const box = k => document.querySelector(`[data-k="${k}"]`);
const COUNT_KEYS = [...new Set([...Object.values(FEATS).flatMap(F => F.data), 'payments'])];
export const counts = {};
let now = DEFAULTS; // settings as they stand in the form

const loadCounts = async () => {
  const st = await chrome.storage.local.get(COUNT_KEYS);
  COUNT_KEYS.forEach(k => { counts[k] = (st[k] || []).length; });
};
export const shown = f => featShown(f, now, counts);
export const viewShown = v => v === 'payments' ? shown('orders') || counts.payments > 0 : !VIEW_FEAT[v] || shown(VIEW_FEAT[v]);
const changed = () => dispatchEvent(new CustomEvent('waai:feats'));

// features page: one switch each. on = in the menu, and the AI does it (the ones with a setup page start there)
const paint = () => {
  $('featRows').innerHTML = Object.entries(FEATS).map(([f, F]) => {
    const on = shown(f), n = F.data.reduce((t, k) => t + (counts[k] || 0), 0), todo = on && F.setup && !now[F.on];
    return `<div class="set-row inline feat-row${on ? ' on' : ''}" data-frow="${f}">
      <div class="set-label"><span class="feat-ic" aria-hidden="true"><i class="fa-solid ${F.ic}"></i></span><div><b>${esc(F.label)}${n ? ` <em class="count">${n}</em>` : ''}</b><span>${esc(F.line)}</span></div></div>
      <div class="set-ctrl">${todo ? `<button type="button" class="btn btn-secondary btn-sm" data-go="${F.setup}"><i class="fa-solid fa-gear"></i> Set it up</button>` : ''}<input type="checkbox" class="toggle" data-feature="${f}"${on ? ' checked' : ''} aria-label="${esc(F.label)}"></div></div>`;
  }).join('');
  $('featBiz').textContent = (BIZ[now.bizType] || BIZ.other).label;
};
const setBox = (k, on) => { const b = box(k); if (b && b.checked !== on) { b.checked = on; b.dispatchEvent(new Event('change', { bubbles: true })); } };
const put = set => {
  $('feats').value = [...set].join(',') || 'none';
  Object.entries(FEATS).forEach(([f, F]) => F.on && (!set.has(f) ? setBox(F.on, false) : F.setup || setBox(F.on, true)));
  $('feats').dispatchEvent(new Event('input', { bubbles: true })); // save bar
  changed();
};
const picked = () => new Set(Object.keys(FEATS).filter(shown));
const noProducts = () => toast(`You have ${counts.products || counts.deals} saved, and the AI uses them. Delete them on the Products page first.`, true);
$('featRows').addEventListener('change', e => {
  const f = e.target.dataset.feature;
  if (!f) return;
  const set = picked(), on = e.target.checked;
  if (!on && f === 'products' && (counts.products || counts.deals)) { e.target.checked = true; return noProducts(); }
  on ? set.add(f) : set.delete(f);
  on && FEATS[f].needs && set.add(FEATS[f].needs);
  on || Object.entries(FEATS).forEach(([x, X]) => X.needs === f && set.delete(x));
  put(set);
  toast(on ? (FEATS[f].setup ? `${FEATS[f].label} is in your menu. Set it up, then Save.` : `${FEATS[f].label} is on. Press Save to keep it.`) : `${FEATS[f].label} is off. Nothing saved is deleted. Press Save to keep it.`);
});
// business type's usual features; anything with saved rows stays
$('featMatch').onclick = () => {
  const set = new Set(BIZ_FEATS[now.bizType] || BIZ_FEATS.other);
  Object.entries(FEATS).forEach(([f, F]) => (F.data.some(k => counts[k] > 0) || (F.setup && now[F.on])) && set.add(f));
  put(set);
  toast(`Set for ${(BIZ[now.bizType] || BIZ.other).label}. Press Save to keep it.`);
};

// simple mode: single rows here, whole cards carry .adv in the page
const ADV_KEYS = ['leadsOn', 'orderMin', 'payAck', 'payAccounts', 'orderAreas', 'orderZones', 'bookWhat', 'bookFields', 'bookSvc', 'bookStaff', 'bookCap', 'bookAhead', 'bookLeadH', 'bookPerDay',
  'fuUnpaidMsg', 'fuQuoteMsg', 'fuLaterMsg', 'fuQuietMsg', 'fuCartMsg', 'revOrders', 'revBookings', 'revAfterH', 'revGapD', 'revMsg', 'revBookMsg', 'stockMsg',
  'creativity', 'noRepeat', 'toneMatch', 'useName', 'intro', 'useWords', 'avoidWords', 'claudeModel', 'openaiModel', 'geminiModel', 'grokModel',
  'bizAbout', 'bizReturns', 'bizOrder', 'qrOn', 'qrCode', 'qrLearn', 'qrStyle', 'kbLearn', 'gapsOn', 'savedOnly', 'maxAge', 'stopReply'];
const rowOf = el => el.closest('.set-row, .bk-field, .bk-tile');
ADV_KEYS.forEach(k => { const el = box(k); el && rowOf(el)?.classList.add('adv'); });
document.querySelector('[name=voiceVia]')?.closest('.set-row').classList.add('adv');
const UNITS = [...document.querySelectorAll('.adv')].map(el => ({ el, view: el.closest('.view'), keys: el.dataset.advK ? [el.dataset.advK] : [...new Set([...el.querySelectorAll('[data-k], [name=voiceVia]')].map(x => x.dataset.k || x.name))] }));
// a value that is not the usual one keeps its row on screen. safety numbers of a picked level count as usual
const own = (k, c) => k in PRESETS.normal.set ? presetOf(c) === 'custom' : String(c[k] ?? '') !== String(DEFAULTS[k] ?? '');
const VIEWS_ADV = [...new Set(UNITS.map(u => u.view))];
VIEWS_ADV.forEach(v => (v.querySelector('.bk-main') || v).append(Object.assign(document.createElement('button'), { type: 'button', className: 'adv-more' })));
const moreKey = v => `waai_more_${v.dataset.view}`;
const isOpen = v => ls.get('waai_all') === '1' || ls.get(moreKey(v)) === '1';
// first / last row of a run on screen carries the round corners
const corners = v => v.querySelectorAll('.set-group').forEach(g => {
  const on = [...g.children].filter(x => !x.hidden && !x.matches('.adv-off, .feat-off'));
  on.forEach((x, i) => x.matches('.set-row') && (x.classList.toggle('row-first', !on[i - 1]?.matches('.set-row')), x.classList.toggle('row-last', !on[i + 1]?.matches('.set-row'))));
});
let usual = DEFAULTS; // saved settings: typing never makes a row disappear
export const paintAdv = saved => {
  saved && (usual = saved);
  UNITS.forEach(u => { u.off = !isOpen(u.view) && !u.keys.some(k => own(k, usual)); u.el.classList.toggle('adv-off', u.off); });
  VIEWS_ADV.forEach(v => {
    const b = v.querySelector('.adv-more'), all = ls.get('waai_all') === '1', open = ls.get(moreKey(v)) === '1';
    const n = UNITS.filter(u => u.view === v && u.off && !u.el.closest('.feat-off, [data-engine][hidden], [data-bizmode][hidden]')).length;
    b.hidden = all || (!n && !open);
    b.setAttribute('aria-expanded', open);
    b.innerHTML = open ? '<i class="fa-solid fa-angle-up"></i> Fewer options' : '<i class="fa-solid fa-sliders"></i> More options';
  });
  document.querySelectorAll('.view').forEach(corners);
  $('advToggle').checked = ls.get('waai_all') === '1';
};
export const showMore = el => { const v = el.closest('.adv') && el.closest('.view'); v && !isOpen(v) && (ls.set(moreKey(v), '1'), paintAdv()); };
document.addEventListener('click', e => {
  const b = e.target.closest('.adv-more');
  if (!b) return;
  const v = b.closest('.view');
  ls.set(moreKey(v), ls.get(moreKey(v)) === '1' ? '0' : '1');
  paintAdv();
  b.scrollIntoView({ block: 'nearest' });
});
$('advToggle').addEventListener('change', e => { ls.set('waai_all', e.target.checked ? '1' : '0'); paintAdv(); toast(e.target.checked ? 'Every option is shown' : 'Simple: only the options you need'); });

// parts of a page that belong to one feature
export const paintFeats = cfg => {
  now = cfg;
  document.querySelectorAll('[data-feat]').forEach(el => el.classList.toggle('feat-off', !shown(el.dataset.feat)));
  const plain = !shown('orders') && !String(cfg.orderPay || '').trim(); // no orders: how customers pay is one plain box
  $('bizOrdRow').classList.toggle('feat-off', plain);
  $('bizPayRow').classList.toggle('feat-off', !plain);
  paint();
  paintAdv();
};
chrome.storage.onChanged.addListener((c, area) => area === 'local' && COUNT_KEYS.some(k => c[k]) && loadCounts().then(changed));
export const countsReady = loadCounts();
