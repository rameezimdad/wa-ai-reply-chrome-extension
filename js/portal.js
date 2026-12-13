/**
 * Developed by Mohammad Rameez Imdad (Rameez Scripts)
 * WhatsApp: https://wa.me/923435347417 (For Custom Projects)
 * YouTube: https://www.youtube.com/@rameezimdad (Subscribe for more!)
 */
// My portal: chats (and saved orders / bookings / screening rows) go to the owner's own PHP app, kit/wa_ingest.php.
// Queue first (storage portalQ), then POST in batches with the API key; a failed batch stays and goes again.
import { getCfg } from './cfg.js';

const store = chrome.storage.local;
const MAX = 5000, BATCH = 100, ROUNDS = 20;
const REC = { orders: 'order', bookings: 'booking', screens: 'screen' };
let chain = Promise.resolve(), running = null, soonT = 0;
const lock = fn => (chain = chain.then(fn, fn));
const stopErr = msg => Object.assign(new Error(msg), { stop: true });

// https only; http just for a test server on this computer
export const portalUrlOk = u => { try { const x = new URL(String(u || '').trim()); return x.protocol === 'https:' || (x.protocol === 'http:' && /^(localhost|127\.0\.0\.1)$/.test(x.hostname)); } catch { return false; } };
export const portalOrigin = u => new URL(String(u).trim()).origin + '/*';
export const newKey = () => [...crypto.getRandomValues(new Uint8Array(40))].map(b => 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'[b % 57]).join('');

const getSt = async () => (await store.get('portalSt')).portalSt || {};
const setSt = p => lock(async () => store.set({ portalSt: { ...(await getSt()), ...p } }));
export const portalState = async () => ({ ...(await getSt()), waiting: ((await store.get('portalQ')).portalQ || []).length, busy: !!running });

const post = async (url, key, events) => {
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 20000), { status } = await store.get('status');
  try {
    const r = await fetch(url.trim(), { method: 'POST', signal: ctl.signal, cache: 'no-store', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key.trim()}`, 'X-WA-Key': key.trim() }, // some hosts drop Authorization
      body: JSON.stringify({ v: 1, app: 'wa-ai-reply', ver: chrome.runtime.getManifest().version, me: status?.me || '', events }) });
    const j = await r.json().catch(() => null);
    if (r.status === 401 || r.status === 403) throw stopErr('Your portal refused the API key. The key here must match WA_KEY in wa_ingest.php.');
    if (r.status === 404) throw stopErr('Nothing found at this address. Check the Portal URL (the full path to wa_ingest.php).');
    if (!j) throw new Error(`Your portal answered HTTP ${r.status} without JSON. Open the URL in the browser to see the error.`);
    if (!r.ok || !j.ok) throw new Error(j.error || `Your portal answered HTTP ${r.status}`);
    return j;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('Your portal did not answer within 20 seconds');
    if (e instanceof TypeError) throw new Error('Could not reach your portal. Check the address and that the site is online.');
    throw e;
  } finally { clearTimeout(to); }
};

// next try: a minute, then longer after each failure (max 15 min)
const retry = fails => chrome.alarms.create('portal', { delayInMinutes: Math.min(15, 2 ** Math.max(0, fails - 1)) });
const soon = async () => {
  if ((await getSt()).stop) return;
  clearTimeout(soonT);
  soonT = setTimeout(() => portalFlush(), 3000);
  (await chrome.alarms.get('portal')) || chrome.alarms.create('portal', { delayInMinutes: 1 }); // the worker may sleep first
};

export const portalAdd = evs => lock(async () => {
  const { portalQ: q = [] } = await store.get('portalQ'), all = [...q, ...[].concat(evs).map(e => ({ qid: crypto.randomUUID(), ...e }))], cut = Math.max(0, all.length - MAX);
  const s = await getSt();
  await store.set({ portalQ: all.slice(cut), ...(cut && { portalSt: { ...s, dropped: (s.dropped || 0) + cut } }) });
}).then(soon);

export const portalFlush = () => running ??= (async () => {
  const cfg = await getCfg();
  if (!cfg.portalOn || !portalUrlOk(cfg.portalUrl) || !cfg.portalKey.trim()) return { ok: false, err: 'My portal is not set up' };
  if (!(await chrome.permissions.contains({ origins: [portalOrigin(cfg.portalUrl)] }))) throw stopErr('Chrome has no access to your portal yet. Press Test connection on the My portal page.');
  let sent = 0;
  for (let i = 0; i < ROUNDS; i++) {
    const batch = ((await store.get('portalQ')).portalQ || []).slice(0, BATCH);
    if (!batch.length) break;
    await post(cfg.portalUrl, cfg.portalKey, batch.map(({ qid, ...e }) => e));
    const ids = new Set(batch.map(e => e.qid));
    await lock(async () => store.set({ portalQ: ((await store.get('portalQ')).portalQ || []).filter(e => !ids.has(e.qid)) }));
    sent += batch.length;
  }
  const s = await getSt();
  await setSt({ ok: true, err: '', stop: false, fails: 0, at: Date.now(), ...(sent && { last: Date.now(), sent: (s.sent || 0) + sent }) });
  ((await store.get('portalQ')).portalQ || []).length && soon(); // more than one round's worth
  return { ok: true, sent };
})().catch(async e => {
  const fails = ((await getSt()).fails || 0) + 1;
  await setSt({ ok: false, err: e.message, stop: !!e.stop, fails, at: Date.now() });
  e.stop || retry(fails);
  return { ok: false, err: e.message };
}).finally(() => { running = null; });

// Test connection: ping makes the tables on the portal; a good answer also lets the queue go again
export const portalTest = async (url, key) => {
  if (!portalUrlOk(url)) return { ok: false, err: 'Use the full https address of wa_ingest.php' };
  if (String(key || '').trim().length < 32) return { ok: false, err: 'The API key must be at least 32 characters' };
  try {
    const j = await post(url, key, [{ type: 'ping' }]);
    await setSt({ ok: true, err: '', stop: false, fails: 0, at: Date.now() });
    return { ok: true, ready: !!j.ready, app: String(j.app || '') };
  } catch (e) { return { ok: false, err: e.message }; }
};

// check-in: a ping every 30 min while the bot + portal are on, so the portal can show the extension is connected
export const portalBeat = async () => {
  const cfg = await getCfg();
  if (!cfg.enabled || !cfg.portalOn || !portalUrlOk(cfg.portalUrl) || !cfg.portalKey.trim()) return;
  const s = await getSt();
  if (s.stop || running || Date.now() - (s.at || 0) < 30 * 60e3) return;
  if (((await store.get('portalQ')).portalQ || []).length) return void portalFlush(); // a real batch checks in too
  if (!(await chrome.permissions.contains({ origins: [portalOrigin(cfg.portalUrl)] }))) return;
  try { await post(cfg.portalUrl, cfg.portalKey, [{ type: 'ping' }]); await setSt({ ok: true, err: '', fails: 0, at: Date.now() }); }
  catch (e) { await setSt({ ok: false, err: e.message, stop: !!e.stop, at: Date.now() }); }
};

export const portalMark = p => setSt(p);
export const portalClear = () => lock(async () => store.set({ portalQ: [] }));

// saved rows: a new or changed one goes as it is now, a deleted one as deleted
const recEvents = (k, oldL = [], newL = []) => {
  const was = new Map(oldL.map(x => [x.id, JSON.stringify(x)])), now = new Set(newL.map(x => x.id));
  return [...newL.filter(x => was.get(x.id) !== JSON.stringify(x)).map(x => ({ type: REC[k], key: x.id, chatId: x.chatId || '', data: x, at: x.upd || x.at || new Date().toISOString() })),
    ...oldL.filter(x => !now.has(x.id)).map(x => ({ type: REC[k], key: x.id, chatId: x.chatId || '', deleted: true, at: new Date().toISOString() }))];
};
export const portalWatch = async (changes, gate) => {
  const keys = Object.keys(REC).filter(k => changes[k]);
  if (!keys.length) return;
  const cfg = await getCfg();
  if (!cfg.portalOn || !cfg.portalExtras || !(await gate(cfg))) return;
  const evs = keys.flatMap(k => recEvents(k, changes[k].oldValue, changes[k].newValue));
  evs.length && portalAdd(evs);
};
// first connection: everything already saved
export const portalAll = async () => {
  const d = await store.get(Object.keys(REC)), evs = Object.keys(REC).flatMap(k => recEvents(k, [], d[k] || []));
  evs.length && await portalAdd(evs);
  return { ok: true, n: evs.length };
};
