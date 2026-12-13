/**
 * Developed by Mohammad Rameez Imdad (Rameez Scripts)
 * WhatsApp: https://wa.me/923435347417 (For Custom Projects)
 * YouTube: https://www.youtube.com/@rameezimdad (Subscribe for more!)
 */
// My portal page: key, test, status line, the receiver file (kit/wa_ingest.php)
import { $, esc, bg, toast, busy, ago, confirmBox } from './ui.js';
import { newKey, portalUrlOk, portalOrigin } from './portal.js';

const KEY_OK = /^[A-Za-z0-9_-]{32,200}$/; // safe to write into the PHP file
const shown = () => !$('portalStatus')?.closest('.view')?.hidden;

const paint = async () => {
  const box = $('portalStatus');
  if (!box) return;
  const [s, { cfg = {} }] = await Promise.all([bg({ type: 'portalGet' }), chrome.storage.local.get('cfg')]);
  const [cls, word] = !cfg.portalOn ? ['c-skip', 'Off'] : s.stop || s.ok === false ? ['c-error', 'Not sending'] : s.ok ? ['c-sent', 'Connected'] : ['c-skip', 'Not tested yet'];
  box.innerHTML = `<div class="portal-line"><span class="pill dot-l ${cls}">${word}</span>
      <span class="hint">${s.last ? `Last sent ${ago(new Date(s.last).toISOString())}` : 'Nothing sent yet'} · ${s.waiting || 0} waiting${s.sent ? ` · ${s.sent} sent in total` : ''}${s.dropped ? ` · ${s.dropped} dropped (more than 5,000 waited)` : ''}</span></div>
    ${s.err ? `<p class="warn-note"><i class="fa-solid fa-circle-exclamation"></i> ${esc(s.err)}</p>` : ''}
    ${cfg.portalOn && s.ok ? `<p class="hint"><i class="fa-solid fa-clock-rotate-left"></i> ${s.filled === cfg.portalUrl ? 'Your recent chats were sent to the portal.' : 'Your recent chats go to the portal once WhatsApp Web is open (checked every 5 minutes).'}</p>` : ''}
    ${cfg.portalOn ? `<div class="btn-row"><button type="button" class="btn btn-secondary btn-sm" data-p="now"><i class="fa-solid fa-arrows-rotate"></i> Send to portal now</button>
      <button type="button" class="btn btn-secondary btn-sm" data-p="fill"><i class="fa-solid fa-clock-rotate-left"></i> Send my recent chats</button>
      <button type="button" class="btn btn-secondary btn-sm" data-p="all"><i class="fa-solid fa-database"></i> Send saved orders, bookings and screening</button>
      ${s.waiting ? '<button type="button" class="btn btn-secondary btn-sm" data-p="clear"><i class="fa-solid fa-trash-can"></i> Clear waiting</button>' : ''}</div>` : ''}`;
};

$('portalStatus')?.addEventListener('click', async e => {
  const b = e.target.closest('[data-p]');
  if (!b) return;
  const k = b.dataset.p;
  if (k === 'clear' && !(await confirmBox('Clear the waiting messages?', 'They will never reach your portal. Use this only when your portal will not take them.', { ok: 'Clear' }))) return;
  busy(b, true);
  const r = await bg({ type: { now: 'portalFlush', all: 'portalAll', clear: 'portalClear', fill: 'portalFill' }[k], force: true });
  busy(b, false);
  r?.ok === false ? toast(r.err, true) : toast(k === 'now' ? `Sent ${r.sent || 0}` : k === 'all' ? `${r.n || 0} rows queued for your portal` : k === 'fill' ? `${r.n || 0} messages from ${r.chats || 0} chats going to your portal` : 'Cleared');
  paint();
});

$('portalMake')?.addEventListener('click', async () => {
  const el = $('portalKey');
  if (el.value.trim() && !(await confirmBox('Make a new key?', 'Your portal keeps working with the old key until you upload wa_ingest.php again with the new one.', { ok: 'Make a new key', danger: false }))) return;
  el.value = newKey();
  el.type = 'text';
  el.dispatchEvent(new Event('input', { bubbles: true })); // save bar
  toast('New key made. Download wa_ingest.php again, then Save.');
});
$('portalCopy')?.addEventListener('click', async () => {
  const v = $('portalKey').value.trim();
  if (!v) return toast('Make a key first', true);
  (await navigator.clipboard.writeText(v).then(() => true, () => false)) ? toast('Key copied') : toast('Copy failed: show the key and copy it by hand', true);
});

$('portalTest')?.addEventListener('click', async e => {
  const btn = e.currentTarget, url = $('portalUrl').value.trim(), key = $('portalKey').value.trim();
  if (!portalUrlOk(url)) { $('portalUrl').classList.add('bad'); $('portalUrl').focus(); return toast('Paste the full https address of wa_ingest.php first', true); }
  let perm = Promise.resolve(false);
  try { perm = chrome.permissions.request({ origins: [portalOrigin(url)] }); } catch {} // inside the click
  busy(btn, true);
  if (!(await perm)) { busy(btn, false); return toast('Allow access to your site to connect it', true); }
  const r = await bg({ type: 'portalTest', url, key });
  busy(btn, false);
  paint();
  if (!r.ok) return toast(r.err, true);
  toast($('portalOn').checked ? 'Connected. The tables are ready on your portal.' : 'Connected. Turn on Send chats to my portal, then Save.');
});

// receiver file, with my key already in it (no BOM: PHP must start at byte 0)
$('portalKit')?.addEventListener('click', async () => {
  const key = $('portalKey').value.trim();
  let php = await (await fetch(chrome.runtime.getURL('kit/wa_ingest.php'))).text();
  KEY_OK.test(key) && (php = php.replace("'paste-the-key-from-the-extension-here'", `'${key}'`));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([php], { type: 'text/plain;charset=utf-8' }));
  a.download = 'wa_ingest.php';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast(KEY_OK.test(key) ? 'Downloaded with your key inside. Add your database login next.' : 'Downloaded. Press Make a key and download again to have the key inside.');
});

addEventListener('waai:view', e => e.detail === 'portal' && paint());
// any save (Save bar, wizard, Sheet restore): portal turned on or its address / key changed → send what waits
chrome.storage.onChanged.addListener(c => {
  const o = c.cfg?.oldValue || {}, n = c.cfg?.newValue || {};
  if (c.cfg && n.portalOn && ['portalOn', 'portalUrl', 'portalKey'].some(k => o[k] !== n[k])) return void bg({ type: 'portalFlush' }).then(() => bg({ type: 'portalFill' })).then(() => shown() && paint()); // turned on: recent chats go once
  (c.portalSt || c.portalQ || (c.cfg && o.portalOn !== n.portalOn)) && shown() && paint();
});
