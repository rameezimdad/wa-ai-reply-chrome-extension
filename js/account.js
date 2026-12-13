/**
 * Developed by Mohammad Rameez Imdad (Rameez Scripts)
 * WhatsApp: https://wa.me/923435347417 (For Custom Projects)
 * YouTube: https://www.youtube.com/@rameezimdad (Subscribe for more!)
 */
// Google account page: sign in = your own Google Sheet (orders, customers, settings saved, back on another computer).
// The extension is free for everyone and works without signing in. Also the source code offer + help.
import { $, esc, bg, toast, busy, ago, confirmBox } from './ui.js';

// background down: say so with a Reload button, never an endless spinner
const alive = async () => {
  const r = await Promise.race([bg({ type: 'ping' }), new Promise(done => setTimeout(done, 6000))]);
  $('acctDown').hidden = !!r?.ok;
  return !!r?.ok;
};
$('acctDown').addEventListener('click', e => e.target.closest('[data-ext-reload]') && chrome.runtime.reload());

let gLast = null;
const gPaint = g => {
  const inn = !!g?.acct, relog = inn && g.kind === 'login';
  $('gBanner').hidden = !relog;
  $('pillAcct').hidden = !relog;   // Settings › Google account: sign in again
  $('gOut').hidden = inn;
  $('gIn').hidden = !inn;
  if (!inn) return;
  $('gAvatar').textContent = (g.acct.name || g.acct.email || 'G')[0].toUpperCase();
  $('gName').textContent = g.acct.name;
  $('gEmail').textContent = g.acct.email;
  $('gSheetName').textContent = g.sheet?.name || 'Google Sheet';
  $('gSheetWhen').textContent = g.busy ? 'Saving now…' : g.last ? `Saved ${ago(new Date(g.last).toISOString())}` : 'Not saved yet';
  $('gOpen').hidden = !g.sheet?.url;
  g.sheet?.url && ($('gOpen').href = g.sheet.url);
  $('gErr').hidden = !g.err;
  $('gErrText').textContent = g.err;
  $('gRelogin').hidden = !relog;
};
const gLoad = async () => gPaint(gLast = await bg({ type: 'gState' }));
const NOUN = { Orders: 'orders', Bookings: 'bookings', Customers: 'customers', 'Quick replies': 'quick replies', Knowledge: 'facts', 'Opted out': 'opt-outs' };
const brought = sum => { const p = Object.entries(sum || {}).filter(([t, n]) => NOUN[t] && n).map(([t, n]) => `${n} ${NOUN[t]}`); sum?.Settings && p.push('your settings'); return p.join(', '); };
const gGo = async e => {
  const btn = e.currentTarget; // gone after the first await
  busy(btn, true);
  try {
    if (!(await alive())) return;
    const r = await bg({ type: 'gLogin' });
    if (!r.acct) return toast(r.err || 'Google sign-in did not finish. Try again.', true);
    gPaint(gLast = r);
    const back = brought(r.sync?.sum);
    r.sync?.sum?.Settings && dispatchEvent(new CustomEvent('waai:saved'));
    r.sync && !r.sync.ok ? toast(r.sync.err, true) : toast(back ? `Signed in. Brought back from your Sheet: ${back}.` : 'Signed in. Your data is saved in your Google Sheet.');
  } finally { busy(btn, false); }
};
$('gLogin').onclick = gGo;
$('gRelogin').onclick = gGo;
$('gSyncBtn').onclick = async e => {
  const btn = e.currentTarget;
  busy(btn, true);
  try {
    const r = await bg({ type: 'gSync' });
    gPaint(gLast = r);
    const back = brought(r.sum);
    r.ok ? toast(back ? `Saved. Brought back: ${back}.` : 'Saved in your Google Sheet') : toast(r.err || 'Could not save', true);
  } finally { busy(btn, false); }
};
$('gLogout').onclick = async e => {
  const btn = e.currentTarget;
  if (!(await confirmBox('Sign out of Google?', 'Your Google Sheet stops saving on this computer. Your data stays here and in your Sheet, and the bot keeps working.', { ok: 'Sign out', danger: true }))) return;
  busy(btn, true);
  try { await bg({ type: 'gLogout' }); await gLoad(); toast('Signed out of Google'); }
  finally { busy(btn, false); }
};

addEventListener('waai:view', e => (e.detail === 'account' || e.detail === 'dashboard') && gLoad());
chrome.storage.onChanged.addListener(c => (c.gsync || c.gAcct) && gLoad());
alive();
gLoad();
