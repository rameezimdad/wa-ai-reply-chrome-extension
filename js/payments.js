/**
 * Developed by Mohammad Rameez Imdad (Rameez Scripts)
 * WhatsApp: https://wa.me/923435347417 (For Custom Projects)
 * YouTube: https://www.youtube.com/@rameezimdad (Subscribe for more!)
 */
// payments page: screenshots the customers sent, what was read, which order it fits. paid only on my click
import { $, esc, bg, toast, busy, confirmBox, toCSV, download, userCell } from './ui.js';
import { getCfg, orderNo } from './cfg.js';

const MATCH = { match: ['Fits the order', 'c-sent', 'fa-circle-check'], amount: ['Amount differs', 'c-human', 'fa-scale-unbalanced'], none: ['No open order', 'c-skip', 'fa-circle-question'],
  dup: ['Sent before', 'c-error', 'fa-copy'], account: ['Not your account', 'c-error', 'fa-building-columns'], notpaid: ['Not a payment', 'c-error', 'fa-ban'] };
const ST = { check: ['To check', 'c-new', 'fa-hourglass-half'], ok: ['Paid', 'c-sent', 'fa-circle-check'], reject: ['Not paid', 'c-error', 'fa-ban'] };
let rows = [], orders = [], table = null, built = false, stage = 'check', curId = null, cur = 'Rs';
const money = n => (+n || 0).toLocaleString('en-US');
const when = iso => new Date(iso).toLocaleString('en-US', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' });
const pill = ([l, c, i]) => `<span class="pill ${c}"><i class="fa-solid ${i}"></i> ${l}</span>`;
const amt = p => p.amount ? `${p.cur || cur} ${money(p.amount)}` : 'Not read';

const build = () => {
  table = new Tabulator($('payTable'), {
    data: rows, layout: 'fitColumns', responsiveLayout: 'collapse', renderVertical: 'basic', placeholder: 'No payment screenshots yet. When a customer sends one, it shows up here for you to check.',
    pagination: 'local', paginationSize: 10, paginationSizeSelector: [10, 25, 50, 100, true], paginationCounter: 'rows', movableColumns: true,
    columns: [
      { title: 'Date', field: 'at', minWidth: 120, formatter: c => esc(when(c.getValue())) },
      { title: 'Customer', field: 'name', minWidth: 170, formatter: c => { const p = c.getData(); return userCell(p.name || '-', p.phone || ''); } },
      { title: 'Amount', field: 'amount', sorter: 'number', hozAlign: 'right', minWidth: 100, formatter: c => `<b class="num tb-money">${esc(amt(c.getData()))}</b>` },
      { title: 'Transaction id', field: 'tid', minWidth: 130, formatter: c => c.getValue() ? `<span class="mono">${esc(c.getValue())}</span>` : '-' },
      { title: 'Check', field: 'match', minWidth: 140, formatter: c => pill(MATCH[c.getValue()] || MATCH.none) },
      { title: 'Order', field: 'orderNo', minWidth: 120, formatter: c => c.getValue() ? `<b class="mono">${esc(c.getValue())}</b>` : '-' },
      { title: 'Status', field: 'st', minWidth: 110, formatter: c => pill(ST[c.getValue()] || ST.check) },
      { title: 'Actions', field: 'id', headerSort: false, download: false, width: 96, hozAlign: 'right',
        formatter: () => '<button class="nav-btn ic-view" data-act="view" aria-label="Open" title="Open"><i class="fa-solid fa-eye"></i></button><button class="nav-btn ic-del" data-act="del" aria-label="Delete" title="Delete"><i class="fa-solid fa-trash"></i></button>',
        cellClick: (e, c) => { const b = e.target.closest('[data-act]'); b && (b.dataset.act === 'view' ? open(c.getData().id) : remove(c.getData().id)); } }
    ]
  });
  table.on('tableBuilt', () => { built = true; table.setData(rows); applyFilter(); });
};
const applyFilter = () => {
  if (!built) return;
  const k = $('paySearch').value.trim().toLowerCase();
  table.setFilter(p => (stage === 'all' || p.st === stage) && (!k || `${p.name} ${p.phone} ${p.tid} ${p.app} ${p.orderNo}`.toLowerCase().includes(k)));
};
const pipe = () => {
  $('payPipe').innerHTML = ['check', 'ok', 'reject', 'all'].map(s => `<button role="tab" aria-selected="${s === stage}" class="${s === stage ? 'active' : ''}" data-stage="${s}">
    ${s === 'all' ? '<i class="fa-solid fa-layer-group"></i> All' : `<i class="fa-solid ${ST[s][2]}"></i> ${ST[s][0]}`} <b>${s === 'all' ? rows.length : rows.filter(r => r.st === s).length}</b></button>`).join('');
};
const kpiBox = ([cls, val, label, ic, st, more]) => `<div class="small-box ${cls}"><div class="inner"><h3>${val}</h3><p>${label}</p></div><i class="icon fa-solid ${ic}"></i>
  <button type="button" class="small-box-footer" data-kstage="${st}">${more} <i class="fa-solid fa-circle-arrow-right"></i></button></div>`;
const kpis = () => {
  const m = new Date().toISOString().slice(0, 7), paid = rows.filter(r => r.st === 'ok' && String(r.at).slice(0, 7) === m).reduce((t, r) => t + (+r.amount || 0), 0);
  $('payKpis').innerHTML = [['bg-info', rows.filter(r => r.st === 'check').length, 'To check', 'fa-hourglass-half', 'check', 'Check them'],
    ['bg-danger', rows.filter(r => r.st === 'check' && ['dup', 'account', 'notpaid'].includes(r.match)).length, 'Look wrong', 'fa-triangle-exclamation', 'check', 'See them'],
    ['bg-success', `<small>${esc(cur)}</small> ${money(paid)}`, 'Marked paid this month', 'fa-sack-dollar', 'ok', 'See paid'], ['bg-navy', rows.filter(r => r.st === 'reject').length, 'Not paid', 'fa-ban', 'reject', 'See not paid']].map(kpiBox).join('');
};
$('payKpis').addEventListener('click', e => { const b = e.target.closest('[data-kstage]'); if (!b) return; stage = b.dataset.kstage; pipe(); applyFilter(); $('payPipe').scrollIntoView({ behavior: 'smooth', block: 'start' }); });

const load = async () => {
  const st = await chrome.storage.local.get(['payments', 'orders']);
  cur = (await getCfg()).orderCur || 'Rs';
  orders = st.orders || [];
  rows = (st.payments || []).map(p => { const o = orders.find(x => x.id === p.orderId); return { ...p, orderNo: o ? orderNo(o) : '' }; });
  const n = rows.filter(r => r.st === 'check').length;   // clears as I check them
  $('pillPay').hidden = !n;
  $('pillPay').textContent = n > 99 ? '99+' : n;
  $('payCount').textContent = rows.length;
  pipe(); kpis();
  built && (table.replaceData(rows), applyFilter());
  curId && $('payDlg').open && open(curId);
};

// 360: screenshot LEFT, what was read + the order it fits RIGHT, my decision at the bottom
const kv = (k, v) => v ? `<div class="kv"><span>${esc(k)}</span><b>${esc(v)}</b></div>` : '';
const card = (title, ic, body) => `<div class="ord-card"><h4><i class="fa-solid ${ic}"></i> ${title}</h4>${body}</div>`;
const open = id => {
  const p = rows.find(r => r.id === id);
  if (!p) return $('payDlg').open && $('payDlg').close();
  curId = id;
  const mine = orders.filter(o => o.chatId === p.chatId && o.type !== 'lead' && o.status !== 'cancelled').slice(0, 10);
  $('payTitle').innerHTML = `<i class="fa-solid fa-money-check-dollar"></i> ${esc(amt(p))} ${pill(ST[p.st] || ST.check)}`;
  $('payShot').innerHTML = p.img?.data ? `<img src="data:${esc(p.img.mime)};base64,${p.img.data}" alt="Payment screenshot from ${esc(p.name || p.phone)}">` : '<p class="sub">The screenshot is no longer kept (older than 60 days).</p>';
  $('payInfo').innerHTML = `<div class="ord-cards">
    ${card('What it says', 'fa-receipt', kv('Amount', amt(p)) + kv('Transaction id', p.tid) + kv('Date', [p.date, p.time].filter(Boolean).join(' ')) + kv('From', p.from) + kv('To', p.to) + kv('Account', p.account) + kv('App / bank', p.app))}
    ${card('Customer', 'fa-user', kv('Name', p.name) + kv('Phone', p.phone) + kv('Sent', when(p.at)) + kv('They wrote', p.inText))}
    </div>
    ${card('Check', 'fa-magnifying-glass-dollar', `<p>${pill(MATCH[p.match] || MATCH.none)}</p><p class="sub">The app only compares; you decide after checking your bank or wallet.</p>`)}
    ${card('Order', 'fa-bag-shopping', mine.length ? `<div class="pay-orders">${mine.map(o => `<label class="pay-ord"><input type="radio" name="payOrder" value="${esc(o.id)}"${o.id === p.orderId ? ' checked' : ''}>
      <span><b class="mono">${esc(orderNo(o))}</b> · ${esc(o.cur || cur)} ${money(o.total)} · ${esc(o.status)}${o.paid ? ' · <i class="fa-solid fa-circle-check"></i> paid' : ''}</span></label>`).join('')}</div>` : '<p class="sub">This customer has no order. Mark it paid anyway only if you know what it is for.</p>')}`;
  $('payActs').innerHTML = `<button class="btn btn-primary" data-p="ok"${p.st === 'ok' ? ' disabled' : ''}><i class="fa-solid fa-circle-check"></i> I checked: paid</button>
    <button class="btn btn-secondary" data-p="reject"${p.st === 'reject' ? ' disabled' : ''}><i class="fa-solid fa-ban"></i> Not paid</button>
    ${p.st !== 'check' ? '<button class="btn btn-secondary" data-p="check"><i class="fa-solid fa-rotate-left"></i> Back to check</button>' : ''}
    <button class="btn btn-secondary" data-p="chat"><i class="fa-brands fa-whatsapp"></i> Open chat</button>
    <button class="btn btn-secondary del" data-p="del"><i class="fa-solid fa-trash"></i> Delete</button>`;
  $('payDlg').open || $('payDlg').showModal();
};
const remove = async id => {
  if (!(await confirmBox('Delete this payment screenshot?', 'An order already marked paid stays paid.'))) return false;
  const r = await bg({ type: 'payDel', ids: [id] });
  r.ok ? toast('Deleted') : toast(r.err, true);
  return r.ok;
};
$('payActs').addEventListener('click', async e => {
  const b = e.target.closest('[data-p]');
  if (!b || !curId) return;
  const a = b.dataset.p, p = rows.find(r => r.id === curId);
  if (a === 'chat') return bg({ type: 'openChat', chatId: p?.chatId });
  if (a === 'del') return (await remove(curId)) && $('payDlg').close();
  if (a === 'ok' && !(await confirmBox('Mark this payment as received?', 'Only after you saw the money in your bank or wallet. The order is marked paid.', { ok: 'Paid', danger: false }))) return;
  busy(b, true);
  const r = await bg({ type: 'paySet', id: curId, st: a, orderId: document.querySelector('input[name="payOrder"]:checked')?.value || '' });
  busy(b, false);
  r.ok ? toast(a === 'ok' ? 'Marked paid' : a === 'reject' ? 'Marked not paid' : 'Back to check') : toast(r.err, true);
});
$('payDlg').addEventListener('click', e => e.target.closest('[data-close]') && $('payDlg').close());
$('payDlg').addEventListener('close', () => { curId = null; });

$('payPipe').addEventListener('click', e => { const b = e.target.closest('[data-stage]'); b && (stage = b.dataset.stage, pipe(), applyFilter()); });
$('paySearch').oninput = applyFilter;
$('payCsv').onclick = () => {
  const list = built ? table.getData('active') : rows;
  if (!list.length) return toast('No payments to export', true);
  download('payments.csv', toCSV([['Date', 'Name', 'Phone', 'Amount', 'Currency', 'Transaction id', 'App', 'From', 'To', 'Account', 'Check', 'Order', 'Status'],
    ...list.map(p => [p.at, p.name, p.phone, p.amount, p.cur, p.tid, p.app, p.from, p.to, p.account, (MATCH[p.match] || MATCH.none)[0], p.orderNo, (ST[p.st] || ST.check)[0]])]));
};

addEventListener('waai:view', e => { if (e.detail === 'payments') table ? built && table.redraw(true) : build(); });
chrome.storage.onChanged.addListener(c => (c.payments || c.orders) && load());
load();
