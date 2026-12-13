/**
 * Developed by Mohammad Rameez Imdad (Rameez Scripts)
 * WhatsApp: https://wa.me/923435347417 (For Custom Projects)
 * YouTube: https://www.youtube.com/@rameezimdad (Subscribe for more!)
 */
// reports page: day rows (rep:YYYY-MM-DD) + orders + customer stages, charts drawn only while the page is open
import { $, esc, toast, toCSV, download } from './ui.js';
import { getCfg, localDay, STAGES } from './cfg.js';

let days = 30, shown = false, charts = [], last = null;
const DAYMS = 864e5;
const money = n => (+n || 0).toLocaleString('en-US');
const dur = s => !(s > 0) ? '-' : s < 60 ? `${Math.round(s)} s` : s < 3600 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1)} h`;
const short = d => new Date(`${d}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const tok = n => getComputedStyle($('repMsg')).getPropertyValue(n).trim();
const dayOf = iso => localDay(new Date(iso));

// chart.js ships inside the extension, loaded the first time this page opens
let libP = null;
const lib = () => libP ||= new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'lib/chart/chart.umd.min.js'; s.onload = res; s.onerror = () => { libP = null; rej(new Error('Charts could not load')); }; document.head.append(s); });

const gather = async () => {
  const ks = Array.from({ length: days }, (_, i) => localDay(new Date(Date.now() - (days - 1 - i) * DAYMS)));
  const st = await chrome.storage.local.get([...ks.map(k => `rep:${k}`), 'orders', 'memo', 'gaps']), cfg = await getCfg();
  const from = ks[0], live = (st.orders || []).filter(o => o.type !== 'lead' && o.status !== 'cancelled' && dayOf(o.at) >= from);
  const rows = ks.map(d => { const os = live.filter(o => dayOf(o.at) === d); return { d, ...(st[`rep:${d}`] || {}), orders: os.length, rev: os.reduce((t, o) => t + (+o.total || 0), 0) }; });
  const sum = k => rows.reduce((t, r) => t + (+r[k] || 0), 0);
  const ppl = new Set(rows.flatMap(r => r.ppl || [])), buyers = new Set(live.map(o => o.chatId).filter(id => ppl.has(id)));
  const top = {}; rows.forEach(r => Object.entries(r.top || {}).forEach(([t, n]) => top[t] = (top[t] || 0) + n));
  const stages = {}; Object.values(st.memo || {}).forEach(m => { const k = STAGES[m.stage] ? m.stage : ''; stages[k] = (stages[k] || 0) + 1; });
  const tracked = rows.find(r => r.ask || r.sent || r.human);   // message counts start with this version
  return { rows, sum, cur: cfg.orderCur || 'Rs', ppl: ppl.size, buyers: buyers.size, top: Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 10), stages,
    gapsOpen: (st.gaps || []).filter(g => g.st === 'open').length, since: tracked?.d || '' };
};

const kpi = ([cls, val, label, ic, go, more]) => `<div class="small-box ${cls}"><div class="inner"><h3>${val}</h3><p>${label}</p></div><i class="icon fa-solid ${ic}"></i>
  <button type="button" class="small-box-footer" data-go="${go}">${more} <i class="fa-solid fa-circle-arrow-right"></i></button></div>`;

const paint = async () => {
  if (!shown) return;
  const g = last = await gather(), { rows, sum, cur } = g;
  const conv = g.ppl ? Math.round(g.buyers * 100 / g.ppl) : null;
  $('repKpis').innerHTML = [
    ['bg-info', money(sum('sent')), `Replies sent · AI read ${money(sum('ask'))} chats`, 'fa-paper-plane', 'dashboard', 'Open dashboard'],
    ['bg-success', dur(sum('rtS') / sum('rtN')), `Average reply time${sum('rtN') ? ` · ${money(sum('rtN'))} replies` : ''}`, 'fa-stopwatch', 'dashboard', 'See activity'],
    ['bg-navy', `${esc(cur)} ${money(sum('rev'))}`, `Order value · ${money(sum('orders'))} ${sum('orders') === 1 ? 'order' : 'orders'}`, 'fa-sack-dollar', 'orders', 'Open orders'],
    ['bg-danger', conv === null ? '-' : `${conv}%`, g.ppl ? `Chat to order · ${money(g.buyers)} of ${money(g.ppl)} customers` : 'Chat to order', 'fa-filter', 'customers', 'Open customers']].map(kpi).join('');
  $('repNote').textContent = !g.since ? 'Message counts start from today. Orders show their full history.' : g.since > rows[0].d ? `Message counts start on ${short(g.since)}.` : '';

  // what customers ask most (the AI names the topic of every question)
  const max = g.top[0]?.[1] || 1;
  $('repTop').innerHTML = (g.top.length ? `<div class="about-table-wrapper"><table class="about-roles-table rep-top"><thead><tr><th>Topic</th><th class="num">Times</th><th>Share</th></tr></thead><tbody>${
    g.top.map(([t, n]) => `<tr><td>${esc(t)}</td><td class="num"><b>${money(n)}</b></td><td><span class="rep-share"><i style="width:${Math.round(n * 100 / max)}%"></i></span></td></tr>`).join('')}</tbody></table></div>`
    : '<div class="empty"><i class="fa-solid fa-circle-question"></i><p>No questions counted yet. Every question the AI answers is counted here by topic.</p></div>')
    + (g.gapsOpen ? `<p class="rep-gap"><i class="fa-solid fa-circle-exclamation"></i> ${g.gapsOpen} ${g.gapsOpen === 1 ? 'question' : 'questions'} the AI could not answer. <button type="button" class="btn btn-secondary btn-sm" data-go="knowledge"><i class="fa-solid fa-reply"></i> Answer them</button></p>` : '');

  // leads to orders: who wrote in this period, who ordered, and the stage every customer is at now
  const all = Object.values(g.stages).reduce((t, n) => t + n, 0), stRows = [...Object.entries(STAGES), ['', 'No stage yet']].filter(([k]) => g.stages[k]);
  $('repFunnel').innerHTML = `<div class="about-table-wrapper"><table class="about-roles-table"><tbody>
    <tr><td>Customers who wrote</td><td class="num"><b>${money(g.ppl)}</b></td></tr><tr><td>Of them, placed an order</td><td class="num"><b>${money(g.buyers)}</b></td></tr>
    <tr><td>Chat to order</td><td class="num"><b>${conv === null ? '-' : `${conv}%`}</b></td></tr></tbody></table></div>
    ${stRows.length ? `<h4 class="rep-sub">Every customer by stage now</h4><div class="about-table-wrapper"><table class="about-roles-table"><thead><tr><th>Stage</th><th class="num">Customers</th><th>Share</th></tr></thead><tbody>${
      stRows.map(([k, l]) => `<tr><td>${esc(l)}</td><td class="num"><b>${money(g.stages[k])}</b></td><td><span class="rep-share"><i style="width:${Math.round(g.stages[k] * 100 / all)}%"></i></span></td></tr>`).join('')}</tbody></table></div>` : ''}`;

  $('repDays').innerHTML = `<thead><tr><th>Day</th><th class="num">AI read</th><th class="num">Sent</th><th class="num">Drafts</th><th class="num">Handed to you</th><th class="num">Avg reply</th><th class="num">Orders</th><th class="num">Order value</th></tr></thead><tbody>${
    [...rows].reverse().map(r => `<tr><td>${esc(short(r.d))}</td><td class="num">${money(r.ask)}</td><td class="num">${money(r.sent)}</td><td class="num">${money(r.draft)}</td><td class="num">${money(r.human)}</td><td class="num">${dur(r.rtS / r.rtN)}</td><td class="num">${money(r.orders)}</td><td class="num">${esc(cur)} ${money(r.rev)}</td></tr>`).join('')}</tbody>`;

  try { await lib(); } catch (e) { return toast(e.message, true); }
  draw(g);
};

// two charts, one axis each: messages (2 lines) and order value (bars, orders in the tooltip)
const draw = ({ rows, cur }) => {
  charts.forEach(c => c.destroy());
  const C = window.Chart, ink = tok('--text-muted'), grid = tok('--border-color'), c1 = tok('--viz-1'), c2 = tok('--viz-2'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const labels = rows.map(r => short(r.d)), base = {
    responsive: true, maintainAspectRatio: false, animation: still ? false : { duration: 300 }, interaction: { mode: 'index', intersect: false },
    scales: { x: { grid: { display: false }, border: { color: grid }, ticks: { color: ink, maxRotation: 0, autoSkip: true, maxTicksLimit: 8 } },
      y: { beginAtZero: true, grid: { color: grid }, border: { display: false }, ticks: { color: ink, precision: 0, maxTicksLimit: 6 } } },
    plugins: { legend: { labels: { color: ink, usePointStyle: true, pointStyle: 'line', boxWidth: 24 } }, tooltip: { padding: 10 } } };
  const line = (label, key, color) => ({ label, data: rows.map(r => +r[key] || 0), borderColor: color, backgroundColor: color, borderWidth: 2, pointRadius: days <= 7 ? 3 : 0, pointHoverRadius: 5, pointHitRadius: 12, tension: 0.25 });
  charts = [
    new C($('repMsg'), { type: 'line', data: { labels, datasets: [line('Replies sent', 'sent', c1), line('Handed to you', 'human', c2)] }, options: base }),
    new C($('repRev'), { type: 'bar', data: { labels, datasets: [{ label: 'Order value', data: rows.map(r => r.rev), backgroundColor: c1, borderRadius: 4, borderSkipped: 'start', maxBarThickness: 28 }] },
      options: { ...base, plugins: { ...base.plugins, legend: { display: false }, tooltip: { padding: 10, callbacks: { label: c => `${cur} ${money(c.raw)} · ${rows[c.dataIndex].orders} ${rows[c.dataIndex].orders === 1 ? 'order' : 'orders'}` } } } } })];
};

$('repRange').addEventListener('click', e => {
  const b = e.target.closest('[data-days]');
  if (!b) return;
  days = +b.dataset.days;
  $('repRange').querySelectorAll('[data-days]').forEach(x => x.classList.toggle('on', x === b));
  paint();
});
$('repCsv').onclick = () => {
  if (!last) return;
  download(`report-${localDay()}.csv`, toCSV([['day', 'ai_read', 'sent', 'drafts', 'handed_to_you', 'avg_reply_seconds', 'orders', 'order_value'],
    ...last.rows.map(r => [r.d, +r.ask || 0, +r.sent || 0, +r.draft || 0, +r.human || 0, r.rtN ? Math.round(r.rtS / r.rtN) : '', r.orders, r.rev])]));
};
addEventListener('waai:view', e => { shown = e.detail === 'reports'; shown && paint(); });
// colours follow dark mode
let dark = document.body.classList.contains('dark-mode');
new MutationObserver(() => { const d = document.body.classList.contains('dark-mode'); d !== dark && (dark = d, shown && last && charts.length && draw(last)); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
chrome.storage.onChanged.addListener(c => shown && (c.orders || c.memo || c.gaps || Object.keys(c).some(k => k === `rep:${localDay()}`)) && paint());
