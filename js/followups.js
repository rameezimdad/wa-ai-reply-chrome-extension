/**
 * Developed by Mohammad Rameez Imdad (Rameez Scripts)
 * WhatsApp: https://wa.me/923435347417 (For Custom Projects)
 * YouTube: https://www.youtube.com/@rameezimdad (Subscribe for more!)
 */
// follow-ups page: every message I start (reminders, shipped / delivered, invoices, follow-ups) — one click each, never in bulk
import { $, esc, bg, toast, busy, userCell, waFormat, outSend } from './ui.js';
import { OUT_KIND, outDue, STAGES } from './cfg.js';

let rows = [], memo = {}, table = null, built = false, stage = 'due', curId = null;
const when = iso => iso ? new Date(iso).toLocaleString('en-US', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : '-';
const isDue = x => outDue([x]).length === 1;
const ST = { due: ['Due now', 'fa-bell', isDue], later: ['Later', 'fa-clock', x => x.st === 'wait' && !isDue(x) && !(x.exp && Date.parse(x.exp) < Date.now())],
  sent: ['Sent', 'fa-paper-plane', x => x.st === 'sent'], skip: ['Skipped', 'fa-forward', x => x.st === 'skip' || x.st === 'late' || (x.st === 'wait' && x.exp && Date.parse(x.exp) < Date.now())], all: ['All', 'fa-layer-group', () => true] };
const stPill = x => x.st === 'sent' ? '<span class="pill c-sent"><i class="fa-solid fa-paper-plane"></i> Sent</span>' : ST.skip[2](x) ? '<span class="pill c-skip"><i class="fa-solid fa-forward"></i> Skipped</span>'
  : isDue(x) ? '<span class="pill c-new"><i class="fa-solid fa-bell"></i> Due</span>' : '<span class="pill c-human"><i class="fa-solid fa-clock"></i> Later</span>';
const kindPill = k => `<span class="tb-pill role"><i class="fa-solid ${k === 'ship' ? 'fa-truck' : k === 'deliver' ? 'fa-box-open' : k === 'invoice' || k === 'receipt' ? 'fa-file-pdf' : /remind/.test(k) ? 'fa-calendar-check' : 'fa-reply'}"></i>${esc(OUT_KIND[k] || 'Message')}</span>`;

const build = () => {
  table = new Tabulator($('fuTable'), {
    data: rows, layout: 'fitColumns', responsiveLayout: 'collapse', renderVertical: 'basic', placeholder: 'Nothing here. Reminders, shipped and delivered messages, invoices and follow-ups show up here for your Send.',
    pagination: 'local', paginationSize: 10, paginationSizeSelector: [10, 25, 50, 100, true], paginationCounter: 'rows', movableColumns: true, initialSort: [{ column: 'due', dir: 'desc' }],
    columns: [
      { title: 'Customer', field: 'name', minWidth: 170, formatter: c => { const x = c.getData(); return userCell(x.name || (x.phone ? `+${x.phone}` : 'Customer'), x.phone ? `+${x.phone}` : ''); } },
      { title: 'About', field: 'kind', minWidth: 190, formatter: c => `${kindPill(c.getValue())}<small class="sub tb-sub">${esc(c.getData().about || '')}</small>` },
      { title: 'Message', field: 'text', minWidth: 220, formatter: c => `<span class="clip2">${esc(c.getValue() || '-')}</span>` },
      { title: 'Due', field: 'due', minWidth: 120, formatter: c => esc(when(c.getValue())) },
      { title: 'Status', field: 'st', minWidth: 100, formatter: c => stPill(c.getData()) },
      { title: 'Actions', field: 'id', headerSort: false, download: false, width: 96, hozAlign: 'right',
        formatter: () => '<button class="nav-btn ic-view" data-act="open" aria-label="Open" title="Open"><i class="fa-solid fa-eye"></i></button><button class="nav-btn ic-msg" data-act="chat" aria-label="Open chat" title="Open chat"><i class="fa-brands fa-whatsapp"></i></button>',
        cellClick: (e, c) => { const b = e.target.closest('[data-act]'); b && (b.dataset.act === 'open' ? open(c.getData().id) : bg({ type: 'openChat', chatId: c.getData().chatId })); } }
    ]
  });
  table.on('tableBuilt', () => { built = true; table.setData(rows); applyFilter(); });
};
const applyFilter = () => {
  if (!built) return;
  const k = $('fuSearch').value.trim().toLowerCase();
  table.setFilter(x => ST[stage][2](x) && (!k || `${x.name} ${x.phone} ${x.about} ${x.text} ${OUT_KIND[x.kind]}`.toLowerCase().includes(k)));
};
const pipe = () => {
  $('fuPipe').innerHTML = Object.entries(ST).map(([s, [l, ic, fn]]) => `<button role="tab" aria-selected="${s === stage}" class="${s === stage ? 'active' : ''}" data-stage="${s}"><i class="fa-solid ${ic}"></i> ${l} <b>${rows.filter(fn).length}</b></button>`).join('');
};
const load = async () => {
  const st = await chrome.storage.local.get(['outbox', 'memo']);
  rows = st.outbox || []; memo = st.memo || {};
  const n = outDue(rows).length;   // clears as I send / skip / move them
  $('pillFu').hidden = !n;
  $('pillFu').textContent = n > 99 ? '99+' : n;
  $('fuCount').textContent = rows.length;
  pipe();
  built && (table.replaceData(rows), applyFilter());
  curId && $('fuDlg').open && open(curId, true);
};

// one message: edit LEFT (write with AI, send, tomorrow, 3 days, skip), the customer + preview RIGHT
const kv = (k, v) => v ? `<div class="kv"><span>${esc(k)}</span><b>${esc(v)}</b></div>` : '';
const open = (id, keep = false) => {
  const x = rows.find(r => r.id === id);
  if (!x) return $('fuDlg').open && $('fuDlg').close();
  curId = id;
  const m = memo[x.chatId] || {}, wait = x.st === 'wait' && !ST.skip[2](x);
  $('fuTitle').innerHTML = `<i class="fa-solid fa-reply"></i> ${esc(OUT_KIND[x.kind] || 'Message')} ${stPill(x)}`;
  keep && document.activeElement === $('fuText') || ($('fuText').value = x.text || '');
  $('fuText').disabled = !wait;
  $('fuAbout').innerHTML = `<div class="ord-card"><h4><i class="fa-solid fa-user"></i> ${esc(x.name || 'Customer')}</h4>${kv('WhatsApp', x.phone ? `+${x.phone}` : '')}${kv('About', x.about)}${kv('Stage', STAGES[m.stage])}${kv('Follow up on', m.next)}${kv('Due', when(x.due))}${kv('Sent', when(x.sentAt))}</div>`
    + (m.s ? `<div class="ord-card"><h4><i class="fa-solid fa-brain"></i> What the AI knows</h4><p class="sub">${esc(m.s)}</p></div>` : '');
  $('fuPrev').innerHTML = waFormat($('fuText').value || ' ') + (x.pdf ? `<small class="heard"><i class="fa-solid fa-file-pdf"></i> + ${x.pdf} PDF</small>` : '');
  $('fuActs').querySelectorAll('button').forEach(b => b.disabled = !wait && b.dataset.f !== 'chat');
  $('fuDlg').open || $('fuDlg').showModal();
};
$('fuText').addEventListener('input', () => { $('fuPrev').innerHTML = waFormat($('fuText').value || ' '); });
$('fuActs').addEventListener('click', async e => {
  const b = e.target.closest('[data-f]');
  if (!b || !curId) return;
  const a = b.dataset.f, x = rows.find(r => r.id === curId);
  if (a === 'chat') return bg({ type: 'openChat', chatId: x?.chatId });
  busy(b, true);
  try {
    if (a === 'ai') { const r = await bg({ type: 'fuWrite', id: curId }); r.ok ? ($('fuText').value = r.text, $('fuPrev').innerHTML = waFormat(r.text), toast('Written by the AI. Read it, then Send.')) : toast(r.err, true); return; }
    if (a === 'send') { const r = await outSend(curId, $('fuText').value); if (!r.ok) return toast(r.err, true); toast('Sent'); return $('fuDlg').close(); }
    $('fuText').value !== x?.text && await bg({ type: 'outEdit', id: curId, text: $('fuText').value });   // keep what I typed
    const r = await bg(a === 'skip' ? { type: 'outSkip', id: curId } : { type: 'outSnooze', id: curId, days: +a.slice(1) });
    r.ok ? (toast(a === 'skip' ? 'Skipped' : `Moved ${a === 'd1' ? 'to tomorrow' : `by ${a.slice(1)} days`}`), $('fuDlg').close()) : toast(r.err, true);
  } finally { busy(b, false); }
});
$('fuDlg').addEventListener('click', e => e.target.closest('[data-close]') && $('fuDlg').close());
$('fuDlg').addEventListener('close', () => { curId = null; });
$('fuPipe').addEventListener('click', e => { const b = e.target.closest('[data-stage]'); b && (stage = b.dataset.stage, pipe(), applyFilter()); });
$('fuSearch').oninput = applyFilter;

addEventListener('waai:view', e => { if (e.detail === 'followups') table ? built && table.redraw(true) : build(); });
chrome.storage.onChanged.addListener(c => (c.outbox || c.memo) && load());
load();
