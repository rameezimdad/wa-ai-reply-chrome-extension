/**
 * Developed by Mohammad Rameez Imdad (Rameez Scripts)
 * WhatsApp: https://wa.me/923435347417 (For Custom Projects)
 * YouTube: https://www.youtube.com/@rameezimdad (Subscribe for more!)
 */
// side panel beside WhatsApp Web: replies to check, chats that need me, To send, payments, today — every send is my click
import { $, esc, bg, toast, busy, ago, confPill, confLine, outSend, sendBtn } from './ui.js';
import { OUT_KIND, outDue, orderNo, orderCur } from './cfg.js';
import { startLanguage } from './translate.js';

const TABS = [['drafts', 'Replies', 'fa-paper-plane'], ['human', 'Needs you', 'fa-user-clock'], ['out', 'To send', 'fa-reply'], ['pay', 'Payments', 'fa-money-check-dollar'], ['today', 'Today', 'fa-calendar-day']];
let tab = 'drafts', S = {};
try { tab = localStorage.getItem('spTab') || 'drafts'; } catch {}
const money = n => (+n || 0).toLocaleString('en-US');
const today = () => new Date().toLocaleDateString('sv');
const empty = (ic, b, t) => `<div class="empty"><i class="fa-solid ${ic}"></i><b>${b}</b>${t}</div>`;
const chatBtn = id => id ? `<button class="btn btn-secondary btn-sm" data-chat="${esc(id)}" aria-label="Open chat"><i class="fa-brands fa-whatsapp"></i> Chat</button>` : '';

// lists from storage: the same rows the dashboard shows
const lists = () => {
  const now = Date.now(), names = Object.fromEntries([...(S.log || [])].reverse().map(l => [l.chatId, l]));
  return {
    drafts: (S.drafts || []).filter(d => now - Date.parse(d.at) < 864e5),
    human: Object.entries(S.paused || {}).filter(([, t]) => t > now).map(([id, t]) => ({ id, t, ...names[id] })),
    out: outDue(S.outbox || []),
    pay: (S.payments || []).filter(p => p.st === 'check'),
    today: [...(S.orders || []).filter(o => o.status === 'new').map(o => ({ k: 'order', o })), ...(S.bookings || []).filter(b => b.status === 'booked' && b.date === today()).map(b => ({ k: 'book', b }))]
  };
};
const paint = async () => {
  const l = lists();
  $('spTabs').innerHTML = TABS.map(([k, label, ic]) => `<button role="tab" aria-selected="${k === tab}" class="${k === tab ? 'active' : ''}" data-tab="${k}"><i class="fa-solid ${ic}"></i><span>${label}</span>${l[k].length ? `<b>${l[k].length > 99 ? '99+' : l[k].length}</b>` : ''}</button>`).join('');
  $('spLine').textContent = !S.cfg?.enabled ? 'Bot is off' : S.cfg.readOnly ? 'Read-only: nothing is sent' : 'Bot is on';
  if (document.activeElement?.matches?.('#spBody textarea')) return;   // keep what I am typing
  $('spBody').innerHTML = BODY[tab](l[tab]);
};
const BODY = {
  drafts: list => list.length ? list.map(d => `<div class="drow">
    <div class="dhead"><b>${esc(d.name || d.phone || 'Customer')}</b>${confPill(d)}<time>${ago(d.at)}</time></div>
    ${d.inText ? `<p class="din"><i class="fa-solid fa-arrow-down"></i> ${esc(d.inText)}</p>` : ''}${confLine(d)}
    <textarea class="field dtext" data-d="${esc(d.id)}" rows="4" aria-label="Reply, you can change it">${esc(d.text)}</textarea>
    <div class="btn-row">${sendBtn(S.cfg?.readOnly, 'send', d.id, d.chatId)}<button class="btn btn-secondary btn-sm" data-skip="${esc(d.id)}"><i class="fa-solid fa-forward"></i> Skip</button>${chatBtn(d.chatId)}</div></div>`).join('')
    : empty('fa-circle-check', 'Nothing to check', 'AI replies wait here for your Send.'),
  human: list => list.length ? list.map(h => `<div class="drow">
    <div class="dhead"><b>${esc(h.name || h.phone || h.id.split('@')[0])}</b><time>till ${new Date(h.t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time></div>
    <p class="din"><i class="fa-solid fa-circle-info"></i> ${esc(h.err || h.in || 'You replied yourself')}</p>
    <div class="btn-row">${chatBtn(h.id)}<button class="btn btn-secondary btn-sm" data-resume="${esc(h.id)}"><i class="fa-solid fa-play"></i> Resume</button></div></div>`).join('')
    : empty('fa-mug-hot', 'No chat needs you', 'Chats the AI hands to you show up here.'),
  out: list => list.length ? list.map(x => `<div class="drow">
    <div class="dhead"><b>${esc(x.name || x.phone || 'Customer')}</b><span class="pill c-new">${esc(OUT_KIND[x.kind] || 'Message')}</span><time>${ago(x.due)}</time></div>
    ${x.about ? `<p class="din"><i class="fa-solid fa-link"></i> ${esc(x.about)}</p>` : ''}
    <textarea class="field dtext" data-o="${esc(x.id)}" rows="3" aria-label="Message, you can change it">${esc(x.text)}</textarea>
    ${x.pdf ? `<span class="sub"><i class="fa-solid fa-file-pdf"></i> + ${esc(x.pdf)} PDF</span>` : ''}
    <div class="btn-row">${sendBtn(S.cfg?.readOnly, 'osend', x.id, x.chatId)}<button class="btn btn-secondary btn-sm" data-snooze="${esc(x.id)}"><i class="fa-solid fa-clock"></i> Tomorrow</button><button class="btn btn-secondary btn-sm" data-oskip="${esc(x.id)}"><i class="fa-solid fa-forward"></i> Skip</button>${chatBtn(x.chatId)}</div></div>`).join('')
    : empty('fa-inbox', 'Nothing to send', 'Reminders, shipped messages, invoices and follow-ups wait here.'),
  pay: list => list.length ? list.map(p => { const o = (S.orders || []).find(x => x.id === p.orderId); return `<div class="drow">
    <div class="dhead"><b>${esc(p.name || p.phone || 'Customer')}</b><time>${ago(p.at)}</time></div>
    ${p.img?.data ? `<img class="sp-shot" src="data:${esc(p.img.mime)};base64,${p.img.data}" alt="Payment screenshot">` : ''}
    <p class="din"><i class="fa-solid fa-receipt"></i> ${p.amount ? `${esc(p.cur || orderCur(o))} ${money(p.amount)}` : 'Amount not read'}${p.tid ? ` · ${esc(p.tid)}` : ''}${o ? ` · ${esc(orderNo(o))} (${esc(orderCur(o))} ${money(o.total)})` : ''}</p>
    <div class="btn-row"><button class="btn btn-primary btn-sm" data-paid="${esc(p.id)}"><i class="fa-solid fa-circle-check"></i> I checked: paid</button><button class="btn btn-secondary btn-sm" data-notpaid="${esc(p.id)}"><i class="fa-solid fa-ban"></i> Not paid</button>${chatBtn(p.chatId)}</div></div>`; }).join('')
    : empty('fa-money-check-dollar', 'No payment to check', 'Payment screenshots customers send show up here.'),
  today: list => list.length ? list.map(({ k, o, b }) => k === 'order'
    ? `<div class="drow"><div class="dhead"><b>${esc(o.name || o.phone || 'Customer')}</b><span class="pill c-new">New order</span><time>${ago(o.at)}</time></div><p class="din"><i class="fa-solid fa-bag-shopping"></i> ${esc(orderNo(o))} · ${esc(orderCur(o))} ${money(o.total)}</p><div class="btn-row"><button class="btn btn-secondary btn-sm" data-page="orders"><i class="fa-solid fa-up-right-from-square"></i> Open</button>${chatBtn(o.chatId)}</div></div>`
    : `<div class="drow"><div class="dhead"><b>${esc(b.name || b.phone || 'Customer')}</b><span class="pill c-human">${esc(b.time)}</span></div><p class="din"><i class="fa-solid fa-calendar-check"></i> ${esc(b.service || 'Booking')}${b.staff ? ` · ${esc(b.staff)}` : ''}</p><div class="btn-row"><button class="btn btn-secondary btn-sm" data-page="bookings"><i class="fa-solid fa-up-right-from-square"></i> Open</button>${chatBtn(b.chatId)}</div></div>`).join('')
    : empty('fa-sun', 'Nothing new today', 'New orders and today\'s bookings show up here.')
};
const openPage = p => chrome.tabs.create({ url: chrome.runtime.getURL(`options.html#${p}`) });

document.addEventListener('click', async e => {
  const t = e.target.closest('[data-tab]');
  if (t) { tab = t.dataset.tab; try { localStorage.setItem('spTab', tab); } catch {} return paint(); }
  const op = e.target.closest('[data-open], [data-page]');
  if (op) return openPage(op.dataset.open || op.dataset.page);
  const c = e.target.closest('[data-chat]');
  if (c) return bg({ type: 'openChat', chatId: c.dataset.chat });
  const b = e.target.closest('[data-send], [data-skip], [data-resume], [data-osend], [data-snooze], [data-oskip], [data-paid], [data-notpaid]');
  if (!b) return;
  const d = b.dataset, val = sel => document.querySelector(sel)?.value;
  busy(b, true);
  const r = d.send ? await bg({ type: 'draftSend', id: d.send, text: val(`[data-d="${CSS.escape(d.send)}"]`) }) : d.skip ? await bg({ type: 'draftSkip', id: d.skip })
    : d.resume ? await bg({ type: 'resume', chatId: d.resume }) : d.osend ? await outSend(d.osend, val(`[data-o="${CSS.escape(d.osend)}"]`))
    : d.snooze ? await bg({ type: 'outSnooze', id: d.snooze, days: 1 }) : d.oskip ? await bg({ type: 'outSkip', id: d.oskip })
    : await bg({ type: 'paySet', id: d.paid || d.notpaid, st: d.paid ? 'ok' : 'reject' });
  busy(b, false);
  r?.ok === false ? toast(r.err, true) : toast(d.send || d.osend ? 'Sent' : d.skip || d.oskip ? 'Skipped' : d.resume ? 'Resumed' : d.snooze ? 'Moved to tomorrow' : d.paid ? 'Marked paid' : 'Marked not paid');
});

const KEYS = ['drafts', 'paused', 'log', 'outbox', 'payments', 'orders', 'bookings', 'cfg'];
const load = async () => { S = await chrome.storage.local.get(KEYS); paint(); };
chrome.storage.onChanged.addListener(c => KEYS.some(k => c[k]) && load());
setInterval(paint, 60000);   // "due" and "today" move with the clock
load();
startLanguage();
