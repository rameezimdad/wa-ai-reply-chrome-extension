/**
 * Developed by Mohammad Rameez Imdad (Rameez Scripts)
 * WhatsApp: https://wa.me/923435347417 (For Custom Projects)
 * YouTube: https://www.youtube.com/@rameezimdad (Subscribe for more!)
 */
export const SECRET = ['claudeKey', 'openaiKey', 'geminiKey', 'grokKey', 'mcpToken', 'hookSecret', 'portalKey']; // keys: never in a backup or the Sheet unless asked
export const DEFAULTS = {
  enabled: false,
  engine: 'claude', // claude | openai | gemini | grok | webhook
  claudeKey: '', claudeModel: 'claude-opus-5-5',
  openaiKey: '', openaiModel: 'gpt-4.1-mini',
  geminiKey: '', geminiModel: 'gemini-3.6-flash',
  grokKey: '', grokModel: 'grok-4.3',
  prompt: 'You are the WhatsApp assistant for Demo Store.\nWe sell demo products. Shop hours: 10am to 9pm, Monday to Saturday.\nDelivery all over the country in 2-4 days. Payment: cash on delivery or bank transfer.\nBe friendly and short. Ask for name and address when someone wants to order.',
  mcpOn: false, mcpLabel: 'business', mcpUrl: '', mcpToken: '', mcpTools: '',
  hookUrl: '', hookSecret: '',
  groups: false,
  delayMin: 3, delayMax: 8,
  typingWait: true, // hold the reply while the customer is still typing
  history: 12,
  humanPause: 30, // min
  hourCap: 20,
  hoursOn: false, hoursFrom: '09:00', hoursTo: '21:00', hoursDays: 'mon,tue,wed,thu,fri,sat,sun',
  allow: '', block: '',
  // safety
  dayCap: 300, minuteCap: 6, maxAge: 10, errStop: 5,
  savedOnly: false, markRead: true, noLinks: true, footer: '',
  stopWords: 'stop, unsubscribe, band karo, mat bhejo',
  stopReply: 'Okay, you will not get automatic replies anymore. Our team can still reply to you here.',
  // quick replies
  qrOn: true, qrLearn: true, qrCode: true,
  // voice + photos
  voiceOn: true, voiceVia: 'auto', // auto | gemini | openai
  photoOn: true,
  payAck: 'Thank you, we got your payment screenshot. Our team will check it and confirm shortly.',
  payCheck: true, payAccounts: '', // read payment screenshots · my own account numbers / titles, one per line (money sent elsewhere is flagged)
  // orders
  ordersOn: true, orderFields: 'name, phone, city, address, items', leadsOn: true,
  orderCur: 'Rs', orderDelivery: 0, orderFreeOver: 0, orderMin: 0, // delivery 0 = free · free-over / minimum 0 = off
  orderPay: '', orderAreas: '', // how to pay · where you deliver (empty = everywhere)
  orderZones: '', // delivery by area, one per line "Area: charge, free from, minimum" (empty = the flat charge above)
  orderMsg: 'Your order {no} is confirmed ✅\n{items}\nDelivery: {delivery}\nTotal: {cur} {total}\nWe will deliver to {address}, {city}. Thank you, {name}!',
  shipMsgOn: true, orderShipMsg: 'Hi {name}, your order {no} is on its way 🚚\nCourier: {courier}\nTracking number: {tracking}{track_link}',
  doneMsgOn: true, orderDoneMsg: 'Hi {name}, your order {no} has been delivered. Thank you for shopping with us!',
  trackUrl: '', // courier tracking page, {tracking} = the number
  // follow-ups: one message per record and rule, waiting in To send (never sent by itself)
  fuOn: true, fuUnpaidOn: true, fuUnpaidH: 24, fuUnpaidMsg: 'Hi {name}, a gentle reminder about your order {no}: the total is {cur} {total}.\n{pay}',
  fuQuoteOn: true, fuQuoteD: 2, fuQuoteMsg: 'Hi {name}, just checking in about the price we shared. Any questions? We are happy to help.',
  fuLaterOn: true, fuLaterMsg: 'Hi {name}, you asked us to get back to you{why}. Is now a good time?',
  fuQuietOn: true, fuQuietD: 7, fuQuietMsg: 'Hi {name}, we have not heard from you in a while. Can we help you with anything?',
  fuCartOn: true, fuCartH: 3, fuCartMsg: 'Hi {name}, your order is still waiting:\n{items}\nTotal: {cur} {total}\nShall I confirm it for you?',   // read back, never confirmed
  // review request after an order is delivered or a visit is done (needs my review link)
  revOn: true, revUrl: '', revAfterH: 2, revOrders: true, revBookings: true, revGapD: 60,
  revMsg: 'Hi {name}, thank you for your order! If you are happy with it, a quick review would mean a lot to us:\n{link}',
  revBookMsg: 'Hi {name}, thank you for visiting us! If you liked it, a quick review would mean a lot to us:\n{link}',
  // back in stock: customers who asked to be told
  stockOn: true, stockMsg: 'Hi {name}, good news: {item} is back in stock{price}. Would you like to order it?',
  // questions the AI could not answer wait on the Knowledge page
  gapsOn: true,
  // screening: ask = the AI asks the questions · read = it only reads the chat; one row per chat, fit from the goal
  screenOn: false, screenMode: 'ask', screenWhat: 'lead', screenFields: 'name, phone, city, budget', screenGoal: '',
  screenMsg: 'Hi {name}, thank you for sharing your details. Our team will contact you soon.',
  // appointments: the AI books only into free times it was given
  bookOn: false, bookWhat: 'appointment', bookDays: 'mon,tue,wed,thu,fri,sat', bookFrom: '10:00', bookTo: '18:00', bookSlot: 30, bookCap: 1, bookAhead: 14, bookBreak: '',
  bookLeadH: 1, bookPerDay: 0, bookClosed: '', bookServices: '', // notice hours · most a day (0 = no limit) · closed dates YYYY-MM-DD · what you offer
  bookFields: 'name, phone, service',
  bookMsg: 'Your {what} is booked ✅\n{date} at {time}\n{service}\nSee you then, {name}!',
  bookRemind: true, bookRemindMsg: 'Reminder: your {what} is {when} at {time}. Reply here if you need to change it.',
  bookRemind2: false, bookRemind2Msg: 'See you soon: your {what} is today at {time}{staff_with}.',
  bookSvc: '', bookStaff: '', // services "Name: minutes, price, staff / staff" · staff "Name: mon,tue,wed, 10:00-18:00, off 2026-12-25" (one per line, empty = one calendar)
  bookSelfChange: true, bookChangeH: 2, // customers may move or cancel their own booking by chat, up to this many hours before
  // alerts
  alertOn: true, alertSound: true,
  // look
  shape: 'rounded', look: 'soft', sbar: 'navy', // rounded | squared | glass · soft | classic · navy | theme | light
  // easy setup
  setupDone: false,
  feats: '', // features in the menu, comma separated · '' = by business type · 'none' = nothing extra
  // sending (Chrome Web Store: the user confirms content + recipient)
  consent: false, reviewPanel: true, qrAuto: false, autoNums: '',
  autoSend: false, // direct build only: AI replies go without review
  readOnly: false, // read chats only: nothing is ever sent, replies wait to be copied
  // my portal: chats to my own PHP app (kit/wa_ingest.php)
  portalOn: false, portalUrl: '', portalKey: '', portalExtras: true,
  // customer memory: notes from older chats + past orders
  memoryOn: true, memoryDepth: 300,
  // monthly AI budget (USD)
  budgetOn: false, budget: 10, priceIn: 0, priceOut: 0, fxCode: '', fxRate: 0,
  // how it writes
  replyLen: 'medium', // short | medium | long
  emoji: 'some', // none | some | match
  useName: true, replyLang: '', creativity: 'normal', // low | normal | high
  agentName: '', intro: '', avoidWords: '', useWords: '',
  noRepeat: true, // never the same reply twice in a chat
  toneMatch: true, // each customer's own style: language, length, formal / casual, sir / bhai, emoji, mood
  qrStyle: 'exact', // exact | personal: saved replies sent word for word, or rewritten for the customer
  // knowledge base + learning from my own answers
  kbOn: true, kbLearn: true,
  bizMode: '', // form | text, '' = decide from the saved text
  bizType: 'shop', bizName: '', bizAbout: '', bizProducts: '', bizHours: '', bizAddress: '', bizDelivery: '', bizPayment: '',
  bizReturns: '', bizOrder: '', bizTone: 'friendly and short', bizExtra: '',
  sheetOn: false, sheetUrl: '', // menu / price list from a Google Sheet
  menuFrom: 'mine' // mine = the Products tab of my connected Google Sheet (Continue with Google), link = any shared sheet link
};

// RFC 4180 csv
export const parseCSV = txt => {
  const rows = [[]];
  let f = '', q = false;
  txt = txt.replace(/^\ufeff/, '');
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (q) c === '"' ? (txt[i + 1] === '"' ? (f += '"', i++) : (q = false)) : (f += c);
    else if (c === '"') q = true;
    else if (c === ',') rows.at(-1).push(f), f = '';
    else if (c === '\n' || c === '\r') { c === '\r' && txt[i + 1] === '\n' && i++; rows.at(-1).push(f); f = ''; rows.push([]); }
    else f += c;
  }
  rows.at(-1).push(f);
  return rows.filter(r => r.some(x => x.trim()));
};

// sheet link (edit, share or published) → its csv address, '' when it is not a Google Sheet
export const sheetCsv = u => {
  const s = String(u || '').trim(), gid = s.match(/[#&?]gid=(\d+)/)?.[1], g = gid ? `&gid=${gid}` : '';
  const pub = s.match(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/e\/([\w-]+)/);
  if (pub) return `https://docs.google.com/spreadsheets/d/e/${pub[1]}/pub?output=csv${g}`;
  const id = s.match(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/([\w-]{20,})/);
  return id ? `https://docs.google.com/spreadsheets/d/${id[1]}/export?format=csv${g}` : '';
};
export const SHEET_HOSTS = ['https://docs.google.com/*', 'https://*.googleusercontent.com/*']; // export redirects there

// business types: label, icon, products label, placeholders, extra rules for the AI
export const BIZ = {
  shop: { label: 'Shop', ic: 'fa-shop', products: 'Products and prices', ph: 'Rice 5 kg: Rs 1,500\nCooking oil 1 L: Rs 650', rules: ['If you are not sure something is in stock, say you will check.'] },
  restaurant: { label: 'Restaurant', ic: 'fa-utensils', products: 'Menu and prices', ph: 'Chicken biryani: Rs 450\nZinger burger: Rs 550', rules: ['For delivery orders ask for the items, quantity, address and phone, and say how long delivery takes.'] },
  clinic: { label: 'Clinic', ic: 'fa-stethoscope', products: 'Services, doctors and fees', ph: 'General check-up: Rs 1,000\nDr. Demo (Mon to Fri, 5 to 9 pm)', rules: ['Never give medical advice, a diagnosis or medicine names.', 'If someone mentions pain, bleeding, breathing trouble or an emergency, tell them to go to the nearest hospital now, then reply with exactly: [HUMAN]', 'Help book appointments: name, phone, preferred day and time.'] },
  salon: { label: 'Salon', ic: 'fa-scissors', products: 'Services and prices', ph: 'Haircut: Rs 800\nFacial: Rs 2,500', rules: ['Help book appointments: service, day, time and name.'] },
  online: { label: 'Online store', ic: 'fa-cart-shopping', products: 'Products and prices', ph: 'T-shirt (S, M, L): Rs 1,200\nHoodie: Rs 2,800', rules: ['Share delivery charges and time when someone wants to order.'] },
  property: { label: 'Property', ic: 'fa-house', products: 'Properties and prices', ph: '5 marla house, Demo Town: Rs 1.5 crore\n2 bed flat for rent: Rs 45,000 a month', rules: ['Never agree a price or a deal. Collect name, budget, area and a good time to visit, then reply with exactly: [HUMAN] when they want to negotiate.'] },
  pharmacy: { label: 'Pharmacy', ic: 'fa-prescription-bottle-medical', products: 'Items and prices', ph: 'Paracetamol 500 mg (10 tabs): Rs 50\nDigital thermometer: Rs 900', rules: ['Never suggest a medicine, a dose or a substitute. Only say whether an item is listed and its price.', 'Prescription items need a prescription: ask them to send a photo of it, then reply with exactly: [HUMAN]', 'If someone describes an emergency, tell them to go to the nearest hospital now, then reply with exactly: [HUMAN]'] },
  electronics: { label: 'Electronics', ic: 'fa-mobile-screen', products: 'Products and prices', ph: 'Demo Phone 128 GB: Rs 85,000\nWireless earbuds: Rs 4,500', rules: ['Ask for the exact model, variant and colour before quoting a price.', 'Mention warranty and PTA / tax status only as written in the business info.'] },
  grocery: { label: 'Grocery', ic: 'fa-basket-shopping', products: 'Items and prices', ph: 'Rice 5 kg: Rs 1,500\nEggs (dozen): Rs 350', rules: ['Take the shopping list with quantities and read it back. Delivery area and minimum order only as written.'] },
  bakery: { label: 'Bakery', ic: 'fa-cake-candles', products: 'Items and prices', ph: 'Chocolate cake 1 kg: Rs 2,200\nCupcakes (6): Rs 900', rules: ['For cakes ask the flavour, size, date and time needed, and any message on the cake. Lead time only as written.'] },
  gym: { label: 'Gym', ic: 'fa-dumbbell', products: 'Plans and fees', ph: 'Monthly: Rs 5,000\nQuarterly: Rs 13,500', rules: ['Share plans and timings. Book a free trial or visit: name, phone and a preferred time. Never give diet or medical advice.'] },
  education: { label: 'Education', ic: 'fa-graduation-cap', products: 'Classes and fees', ph: 'O Level Maths (Mon, Wed, Fri 5-6 pm): Rs 8,000 a month\nIELTS 6 weeks: Rs 25,000', rules: ['For admission collect the student name, class or level, phone and preferred timing. Never promise grades or results.'] },
  travel: { label: 'Travel', ic: 'fa-plane', products: 'Packages and prices', ph: 'Umrah 15 days: Rs 350,000\nDubai 4 nights: Rs 180,000', rules: ['Never confirm a seat, a visa or a date. Collect destination, dates, number of travellers and phone, then reply with exactly: [HUMAN] when they want to book or pay.'] },
  hotel: { label: 'Hotel', ic: 'fa-hotel', products: 'Rooms and rates', ph: 'Deluxe room: Rs 9,000 a night\nFamily suite: Rs 15,000 a night', rules: ['Collect check-in and check-out dates, guests and room type. Never confirm availability unless the business info says so; reply with exactly: [HUMAN] to confirm a booking.'] },
  auto: { label: 'Auto', ic: 'fa-car', products: 'Services, parts and prices', ph: 'Oil change (with filter): Rs 3,500\nAC service: Rs 4,000', rules: ['Ask the car make, model, year and the problem. Never diagnose or quote a repair cost that is not in the business info; offer a visit or a call instead.'] },
  tailor: { label: 'Tailor', ic: 'fa-shirt', products: 'Services and prices', ph: 'Shalwar kameez stitching: Rs 2,500\n3-piece suit: Rs 12,000', rules: ['Ask what to stitch, the fabric, measurements or a sample and the date needed. Stitching time only as written.'] },
  services: { label: 'Home services', ic: 'fa-screwdriver-wrench', products: 'Services and charges', ph: 'AC service: Rs 3,000\nPlumber visit: Rs 1,500 + parts', rules: ['Collect the area, the problem, a preferred time and phone. Visit charge only as written; never quote a repair cost before the visit.'] },
  freelancer: { label: 'Freelancer', ic: 'fa-laptop-code', products: 'Services and prices', ph: 'Logo design: Rs 8,000\n5-page website: Rs 60,000', rules: ['Collect what they need, the deadline and the budget. Never promise a delivery date or a custom price that is not written; reply with exactly: [HUMAN] for custom quotes.'] },
  courier: { label: 'Courier', ic: 'fa-truck-fast', products: 'Services and rates', ph: 'Within city (up to 1 kg): Rs 150\nNationwide (up to 1 kg): Rs 300', rules: ['Collect the pickup and delivery cities, the weight and what is being sent. Rates only as written. Tracking only from your tools or the business info, never guessed.'] },
  events: { label: 'Events', ic: 'fa-champagne-glasses', products: 'Packages and prices', ph: 'Wedding photography (1 day): Rs 80,000\nBirthday decor: Rs 25,000', rules: ['Collect the event type, date, venue and number of guests. Packages only as written; reply with exactly: [HUMAN] for custom pricing or to confirm a date.'] },
  legal: { label: 'Legal', ic: 'fa-scale-balanced', products: 'Services and fees', ph: 'Consultation (30 min): Rs 5,000\nAgreement drafting: from Rs 15,000', rules: ['Never give legal advice or predict an outcome. Book a consultation: name, phone, the type of matter and a preferred time.'] },
  other: { label: 'Other', ic: 'fa-briefcase', products: 'Products or services and prices', ph: 'Service A: Rs 2,000\nService B: Rs 3,500', rules: [] }
};
// features the owner can switch off: pages they add, the setting that makes the AI do it, the page to set up first, saved rows
export const FEATS = {
  orders: { label: 'Orders', ic: 'fa-bag-shopping', line: 'Takes orders, reads them back and saves them', views: ['orders', 'payments', 'ordset'], on: 'ordersOn', data: ['orders'] },
  products: { label: 'Products and deals', ic: 'fa-boxes-stacked', line: 'Your price list, stock, deals and coupon codes', views: ['products', 'deals'], data: ['products', 'deals'] },
  waits: { label: 'Waiting list', ic: 'fa-bell', line: 'Tells customers when an item is back in stock', views: ['waits'], on: 'stockOn', data: ['waits'], needs: 'products' },
  bookings: { label: 'Bookings', ic: 'fa-calendar-check', line: 'Books appointments into your free times', views: ['bookings', 'bookset'], on: 'bookOn', setup: 'bookset', data: ['bookings'] },
  screening: { label: 'Screening', ic: 'fa-user-check', line: 'Asks new people a few questions and marks the good ones', views: ['screening', 'screenset'], on: 'screenOn', setup: 'screenset', data: ['screens'] },
  followups: { label: 'Follow-ups', ic: 'fa-reply', line: 'Writes reminders for unpaid orders, quotes and quiet customers', views: ['fuset'], on: 'fuOn', data: [] },
  mcp: { label: 'MCP tools', ic: 'fa-plug', line: 'The AI checks live orders, stock or bookings in your own system', views: ['mcp'], on: 'mcpOn', setup: 'mcp', data: [] },
  portal: { label: 'My portal', ic: 'fa-server', line: 'Sends every chat to your own PHP app', views: ['portal'], on: 'portalOn', setup: 'portal', data: [] }
};
export const VIEW_FEAT = Object.fromEntries(Object.entries(FEATS).flatMap(([f, F]) => F.views.map(v => [v, f])));
const SELLS = ['orders', 'products', 'followups'], STOCKS = ['orders', 'products', 'waits', 'followups'], BOOKS = ['bookings', 'followups'], ASKS = ['screening', 'followups'];
export const BIZ_FEATS = {
  shop: SELLS, restaurant: SELLS, grocery: SELLS, bakery: SELLS, online: STOCKS, pharmacy: STOCKS, electronics: STOCKS, tailor: ['orders', 'followups'],
  clinic: BOOKS, salon: BOOKS, gym: BOOKS, auto: BOOKS, services: BOOKS, legal: BOOKS,
  property: ASKS, education: ASKS, travel: ASKS, hotel: ASKS, freelancer: ASKS, courier: ASKS, events: ASKS, other: ['orders', 'followups']
};
export const featList = c => String(c.feats || '').split(',').map(x => x.trim()).filter(f => FEATS[f]);
// n = saved rows per storage key. never picked yet: by business type, plus everything already on or holding rows (nothing in use is ever hidden)
export const featShown = (f, c, n = {}) => {
  const F = FEATS[f], has = F.data.some(k => n[k] > 0);
  if (F.on && c[F.on]) return true;
  if (!c.feats) return has || (BIZ_FEATS[c.bizType] || BIZ_FEATS.other).includes(f);
  return featList(c).includes(f) || (f === 'products' && has); // the AI keeps using saved products, so their page stays
};

// creativity → model temperature
export const TEMPS = { low: 0.3, normal: 0.7, high: 1 };
export const TONES = { 'friendly and short': 'Friendly', 'polite and formal': 'Formal', 'friendly, in Roman Urdu when the customer writes Urdu': 'Roman Urdu' };

// form fields → the text the AI reads
// delivery + payment are set once, in Orders setup; the old Business info text is the fallback
const deliveryText = c => {
  const cur = c.orderCur || 'Rs', m = n => `${cur} ${(+n || 0).toLocaleString('en-US')}`, d = +c.orderDelivery || 0, f = +c.orderFreeOver || 0, a = String(c.orderAreas || '').trim();
  if (!d && !a) return c.bizDelivery;
  return [d ? `${m(d)}${f ? `, free on orders of ${m(f)} or more` : ''}` : 'free delivery', a && `to ${a}`].filter(Boolean).join(', ');
};
export const buildPrompt = c => {
  const t = BIZ[c.bizType] || BIZ.other, v = x => String(x || '').trim();
  const line = (k, x) => v(x) ? `${k}: ${v(x)}` : '';
  return [
    `You are the WhatsApp assistant for ${v(c.bizName) || 'our business'}${c.bizType !== 'other' ? ` (${t.label.toLowerCase()})` : ''}.`,
    line('About us', c.bizAbout), v(c.bizProducts) && !c.sheetOn ? `${t.products}:\n${v(c.bizProducts)}` : '', // sheet on: the live list replaces it
    line('Timings', c.bizHours), line('Address', c.bizAddress), line('Delivery', deliveryText(c)), line('Payment', String(c.orderPay || '').trim().replace(/\n+/g, ' · ') || c.bizPayment),
    line('Returns and refunds', c.bizReturns), line('To order or book, ask for', c.bizOrder), line('More', c.bizExtra),
    `Tone: ${v(c.bizTone) || 'friendly and short'}.`, ...t.rules
  ].filter(Boolean).join('\n');
};

// demo business for testing, set #n, by type
const DEMO_HOURS = ['10am to 9pm, Monday to Saturday. Sunday closed', '9am to 6pm, every day', '11am to 11pm, Monday to Sunday'];
const DEMO_DELIVERY = ['All over the country in 2-4 days, Rs 200, free above Rs 5,000', 'Demo City same day, Rs 150', 'Pickup only from the shop'];
const DEMO_PAY = ['Cash on delivery or bank transfer', 'Bank transfer or mobile wallet', 'Cash at the counter or card'];
export const bizDemo = (type, n) => {
  const t = BIZ[type] || BIZ.other, i = (n - 1) % 3;
  return { bizType: BIZ[type] ? type : 'other', bizName: `Demo ${t.label} ${n}`, bizAbout: `${t.label} in Demo City`, bizProducts: t.ph,
    bizHours: DEMO_HOURS[i], bizAddress: `House ${n}, Street ${n}, Demo City`, bizDelivery: DEMO_DELIVERY[i], bizPayment: DEMO_PAY[i],
    bizReturns: 'Unused items within 7 days with the receipt', bizOrder: 'Name, full address, phone and the items' };
};
export const demoSeq = key => { let n = 1; try { n = (+localStorage.getItem(`rsDemoSeq_${key}`) || 0) + 1; localStorage.setItem(`rsDemoSeq_${key}`, n); } catch {} return n; };

// safety presets → the numbers they set
export const PRESETS = {
  careful: { label: 'Careful', note: 'New number or first weeks', ic: 'fa-shield-heart', set: { delayMin: 5, delayMax: 12, minuteCap: 3, dayCap: 150, hourCap: 10, humanPause: 60, maxAge: 10 } },
  normal: { label: 'Normal', note: 'Most businesses', ic: 'fa-shield-halved', set: { delayMin: 3, delayMax: 8, minuteCap: 6, dayCap: 300, hourCap: 20, humanPause: 30, maxAge: 10 } },
  busy: { label: 'Busy', note: 'Old number, many chats', ic: 'fa-bolt', set: { delayMin: 2, delayMax: 6, minuteCap: 10, dayCap: 600, hourCap: 30, humanPause: 20, maxAge: 15 } }
};
export const presetOf = c => Object.keys(PRESETS).find(k => Object.entries(PRESETS[k].set).every(([f, n]) => +c[f] === n)) || 'custom';

// field that must be filled per engine
export const NEEDS = { claude: 'claudeKey', openai: 'openaiKey', gemini: 'geminiKey', grok: 'grokKey', webhook: 'hookUrl' };
export const ready = cfg => !!String(cfg[NEEDS[cfg.engine]] || '').trim();
// bot may run: an AI key, or read-only into my portal (the portal does the AI)
export const canRun = cfg => ready(cfg) || (!!cfg.readOnly && !!cfg.portalOn && !!String(cfg.portalUrl || '').trim() && !!String(cfg.portalKey || '').trim());

export const getCfg = async () => ({ ...DEFAULTS, ...(await chrome.storage.local.get('cfg')).cfg });
export const setCfg = async patch => chrome.storage.local.set({ cfg: { ...(await getCfg()), ...patch } });

// numbers list → digits set
export const numList = s => new Set(String(s || '').split(/[\s,;]+/).map(n => n.replace(/\D/g, '')).filter(Boolean));
export const today = () => new Date().toISOString().slice(0, 10);
// booking: services (own length + price, who does it) and staff (own days + hours + days off), one per line
export const parseSvc = c => String(c.bookSvc || '').split('\n').filter(l => l.includes(':')).map(l => {
  const i = l.indexOf(':'), [m, p, w] = l.slice(i + 1).split(',');
  return { name: l.slice(0, i).trim(), mins: Math.min(480, Math.max(5, +String(m || '').replace(/\D/g, '') || +c.bookSlot || 30)), price: +String(p || '').replace(/[^\d.]/g, '') || 0, staff: String(w || '').split('/').map(x => x.trim()).filter(Boolean) };
}).filter(x => x.name).concat(String(c.bookSvc || '').trim() ? [] : String(c.bookServices || '').split(',').map(x => x.trim()).filter(Boolean).map(name => ({ name, mins: Math.max(5, +c.bookSlot || 30), price: 0, staff: [] })));
export const parseStaff = c => String(c.bookStaff || '').split('\n').filter(l => l.includes(':')).map(l => {
  const i = l.indexOf(':'), rest = l.slice(i + 1), hrs = rest.match(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/), off = [...rest.matchAll(/\d{4}-\d{2}-\d{2}/g)].map(m => m[0]);
  const days = (rest.match(/\b(mon|tue|wed|thu|fri|sat|sun)\w*/gi) || []).map(d => d.slice(0, 3).toLowerCase());
  return { name: l.slice(0, i).trim(), days: days.length ? days : String(c.bookDays || '').split(',').map(d => d.trim().slice(0, 3)), from: hrs ? hrs[1] : c.bookFrom, to: hrs ? hrs[2] : c.bookTo, off };
}).filter(x => x.name);
const skey = s => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
export const findSvc = (c, name) => { const k = skey(name), all = parseSvc(c); return k ? all.find(x => skey(x.name) === k) || all.find(x => skey(x.name).includes(k) || k.includes(skey(x.name))) || null : null; };
// lead stages (Customers) + heat
export const STAGES = { new: 'New', interested: 'Interested', quote: 'Quote sent', won: 'Won', lost: 'Lost' }, HEAT = { hot: 'Hot', warm: 'Warm', cold: 'Cold' };
// To send: what each message I start is about
export const OUT_KIND = { remind: 'Reminder', remind24: 'Reminder', remind2: 'Reminder', ship: 'Shipped', deliver: 'Delivered', invoice: 'Invoice', receipt: 'Receipt',
  unpaid: 'Payment follow-up', quote: 'Quote follow-up', later: 'Follow-up', quiet: 'Follow-up', cart: 'Unfinished order', review: 'Review request', stock: 'Back in stock', answer: 'Answer' };
// To send rows I can act on now
export const outDue = (list = [], now = Date.now()) => list.filter(x => x.st === 'wait' && !(x.exp && Date.parse(x.exp) < now) && Date.parse(x.due) <= now);
// a newer than b (1.18.0 vs 1.17.2)
export const vNewer = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };

// usual price, USD per 1M tokens [input, output]; Claude from Anthropic's list, others may be out of date
export const PRICES = [
  [/^claude-opus-5-5/, 4, 20], [/^claude-opus-(5|4)/, 5, 25], [/^claude-sonnet-5/, 2, 10], [/^claude-sonnet-4/, 3, 15],
  [/^claude-haiku-5/, 0.1, 0.5], [/^claude-haiku-4/, 1, 5], [/^claude-(fable|mythos)/, 10, 50],
  [/^gpt-4\.1-nano/, 0.1, 0.4], [/^gpt-4\.1-mini/, 0.4, 1.6], [/^gpt-4\.1/, 2, 8], [/^gpt-5-nano/, 0.05, 0.4], [/^gpt-5-mini/, 0.25, 2], [/^gpt-5/, 1.25, 10],
  [/^gpt-4o-mini/, 0.15, 0.6], [/^gpt-4o/, 2.5, 10],
  [/^gemini-.*flash-lite/, 0.1, 0.4], [/^gemini-.*flash/, 0.3, 2.5], [/^gemini-.*pro/, 1.25, 10],
  [/^grok/, 3, 15]
];
export const usualPrice = model => { const p = PRICES.find(([rx]) => rx.test(model || '')); return p ? [p[1], p[2]] : null; };
// own price wins when set
export const priceFor = (c, model) => (+c.priceIn > 0 || +c.priceOut > 0) ? [+c.priceIn || 0, +c.priceOut || 0] : usualPrice(model);
export const month = () => new Date().toISOString().slice(0, 7);
// orders: number, item lines and the confirmation text, the same in the service worker and the pages
const amt = n => (+n || 0).toLocaleString('en-US');
export const orderNo = o => `ORD-${o.at.slice(0, 4)}-${String(o.no).padStart(3, '0')}`;
export const orderCur = (o, cfg) => o?.cur || cfg?.orderCur || 'Rs';
const detail = i => { const d = [i.size, i.colour, ...(i.addons || []).map(a => `+ ${a}`)].filter(Boolean); return d.length ? ` (${d.join(', ')})` : ''; };
export const itemName = i => `${i.name}${detail(i)}`;
export const orderItems = (o, cur = orderCur(o)) => o.items.map(i => `${i.qty} x ${itemName(i)}${i.price ? ` (${cur} ${amt(i.qty * i.price)})` : ''}`).join('\n');
export const screenNo = x => `SCR-${String(x.at).slice(0, 4)}-${String(x.no).padStart(3, '0')}`;
export const fillScreen = (tpl, x, cfg = {}) => tpl.replace(/\{(\w+)\}/g, (m, k) => ({ no: screenNo(x), name: x.name || '', phone: x.phone || '', what: cfg.screenWhat || 'lead', summary: x.summary || '' }[k]
  ?? x.fields?.[k] ?? m));
// products + prices worked out in code: the AI only names the items, every number comes from the shop's own list
export const KIND = [['item', /item|name|product|menu|dish|service|title|cheez|naam/i], ['price', /price|rate|fee|cost|amount|charges|qeemat|\brs\b|pkr|inr|usd/i], ['stock', /stock|qty|quantity|available|in ?stock|status/i]];
export const sheetCols = (head = []) => { const at = {}; head.forEach((h, i) => { const k = KIND.find(([k, rx]) => !(k in at) && rx.test(h))?.[0] || (i === 0 && !('item' in at) ? 'item' : ''); k && (at[k] = i); }); return at; };
const ikey = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
export const csvList = s => (Array.isArray(s) ? s : String(s || '').split(',')).map(x => String(x).trim()).filter(Boolean);
// "Cheese +100, Sauce +50" → [{name, price}]
export const parseAddons = s => csvList(s).map(x => { const m = x.match(/^(.*?)\s*\+\s*([\d,.]+)\s*$/); return { name: (m ? m[1] : x).trim(), price: m ? +m[2].replace(/,/g, '') || 0 : 0 }; }).filter(a => a.name);
// one line per area: "Area: charge, free from, minimum"
export const parseZones = s => String(s || '').split('\n').filter(l => l.includes(':')).map(l => { const i = l.indexOf(':'), [c, f, m] = l.slice(i + 1).split(',').map(x => +String(x || '').replace(/[^\d.]/g, '') || 0); return { area: l.slice(0, i).trim(), charge: c, free: f, min: m }; }).filter(z => z.area);
const stockOf = v => { const s = String(v ?? '').trim().toLowerCase(); return s === '' ? null : /^\d+$/.test(s) ? +s : /^(0|no|none|out|out of stock|sold ?out|khatam|nahi|nhi)$/.test(s) ? 0 : null; };
// the list to price from: the Products page, else the menu Sheet's item / price / stock columns
export const catalog = (products = [], sheet = null) => {
  if (products.length) return products.filter(p => p.on !== false && p.name).map(p => ({ pid: p.id, name: p.name, cat: p.cat || '', price: +p.price || 0, stock: stockOf(p.stock), sizes: csvList(p.sizes), colours: csvList(p.colours), addons: parseAddons(p.addons) }));
  const at = sheetCols(sheet?.head);
  if (!sheet?.rows?.length || !('price' in at)) return [];
  return sheet.rows.map(r => ({ pid: '', name: String(r[at.item] || '').trim(), cat: '', price: +String(r[at.price] || '').replace(/[^\d.]/g, '') || 0, stock: 'stock' in at ? stockOf(r[at.stock]) : null, sizes: [], colours: [], addons: [] })).filter(p => p.name);
};
const overlap = (a, b) => { const A = new Set(a.split(' ')), B = b.split(' '); return B.filter(w => A.has(w)).length / Math.max(A.size, B.length); };
// exact name, else the one name that contains it, else the closest by words; two close ones = ask which
const findItem = (cat, name) => {
  const k = ikey(name);
  if (!k) return null;
  const exact = cat.find(p => ikey(p.name) === k);
  if (exact) return exact;
  const part = cat.filter(p => ikey(p.name).includes(k) || k.includes(ikey(p.name)));
  if (part.length === 1) return part[0];
  if (part.length > 1) return { many: part.slice(0, 4).map(p => p.name) };
  const best = cat.map(p => [p, overlap(ikey(p.name), k)]).filter(([, s]) => s >= 0.6).sort((a, b) => b[1] - a[1]);
  return best.length > 1 && best[0][1] === best[1][1] ? { many: best.slice(0, 4).map(([p]) => p.name) } : best[0]?.[0] || null;
};
export const localDay = (d = new Date()) => d.toLocaleDateString('sv');
export const dealLive = (d, day = localDay()) => d.on !== false && (!d.from || d.from <= day) && (!d.to || d.to >= day);
// coupon limits: all uses taken, or this customer used it before
export const dealLimit = (d, uses = {}, mine = []) => +d.max > 0 && (uses[d.id] || 0) >= +d.max ? 'used' : d.once && mine.includes(d.id) ? 'mine' : '';
// repeat-customer deal: from the Nth order on, or only every Nth (prev = the customer's earlier orders)
export const nthOk = (d, prev = 0) => !(+d.nth > 1) || (d.every ? (prev + 1) % +d.nth === 0 : prev + 1 >= +d.nth);
export const ordinal = n => `${n}${[, 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th'}`;
// who a deal is for, in words
export const dealWho = d => +d.nth > 1 ? (d.every ? `every ${ordinal(+d.nth)} order of a customer` : `customers on their ${ordinal(+d.nth)} order or later`) : '';
// null = nothing to price from (the AI's numbers stay); problems = what to tell the customer instead
export const priceOrder = (items = [], { products = [], deals = [], sheet = null, cfg = {}, city = '', code = '', now = new Date(), uses = {}, mine = [], prev = 0 } = {}) => {
  const cat = catalog(products, sheet), cur = cfg.orderCur || 'Rs', problems = [], lines = [];
  if (!cat.length) return null;
  for (const it of Array.isArray(items) ? items : []) {
    const want = String(it?.name || '').trim();
    if (!want) continue;
    const p = findItem(cat, want);
    if (!p || p.many) { problems.push(p?.many ? `"${want}" could be ${p.many.join(' or ')}: ask which one` : `"${want}" is not on the list`); continue; }
    const qty = Math.max(1, Math.round(+it.qty || 1));
    const one = (list, v, what) => { if (!list.length) return ''; const m = list.find(x => ikey(x) === ikey(v)); m || problems.push(v ? `${p.name} has no ${what} "${v}" (there is ${list.join(', ')})` : `Ask which ${what} for ${p.name}: ${list.join(', ')}`); return m || ''; };
    const size = one(p.sizes, it.size, 'size'), colour = one(p.colours, it.colour ?? it.color, 'colour');
    const adds = csvList(it.addons).map(a => { const m = p.addons.find(x => ikey(x.name) === ikey(a)); m || problems.push(`${p.name} has no add-on "${a}"`); return m; }).filter(Boolean);
    p.stock !== null && qty > p.stock && problems.push(p.stock > 0 ? `Only ${p.stock} ${p.name} left` : `${p.name} is out of stock`);
    const unit = p.price + adds.reduce((t, a) => t + a.price, 0);
    lines.push({ name: p.name, qty, size, colour, addons: adds.map(a => a.name), price: unit, line: unit * qty, pid: p.pid, cat: p.cat });
  }
  lines.length || problems.length || problems.push('No items were named');
  const sub = lines.reduce((t, l) => t + l.line, 0), day = localDay(now);
  const offs = deals.filter(d => dealLive(d, day) && (!d.code || ikey(d.code) === ikey(code)) && sub >= (+d.min || 0) && !dealLimit(d, uses, mine) && nthOk(d, prev)).map(d => {
    const names = csvList(d.items).map(ikey), base = lines.filter(l => !names.length || names.includes(ikey(l.name)) || names.includes(ikey(l.cat))).reduce((t, l) => t + l.line, 0);
    return [d, Math.min(base, d.type === 'pct' ? Math.round(base * (+d.value || 0) / 100) : +d.value || 0)];
  }).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const [deal, disc = 0] = offs[0] || [];
  const coded = String(code || '').trim() && deals.find(d => d.code && ikey(d.code) === ikey(code) && dealLive(d, day)), lim = coded && dealLimit(coded, uses, mine);
  String(code || '').trim() && !offs.some(([d]) => d.code) && problems.push(lim === 'used' ? `The code "${code}" has been used up` : lim === 'mine' ? `The code "${code}" works once per customer and this customer used it already`
    : coded && !nthOk(coded, prev) ? `The code "${code}" is for ${dealWho(coded)}` : coded && sub < +coded.min ? `The code "${code}" needs items of ${cur} ${amt(coded.min)} or more` : `The code "${code}" does not work today`);
  const zones = parseZones(cfg.orderZones), place = ikey(city), z = place && zones.find(x => place.includes(ikey(x.area)) || ikey(x.area).includes(place));
  const areas = csvList(cfg.orderAreas);
  place && (zones.length ? !z : areas.length && !areas.some(a => place.includes(ikey(a)) || ikey(a).includes(place)))
    && problems.push(`No delivery to ${city}. Delivery is to ${(zones.length ? zones.map(x => x.area) : areas).join(', ')}`);
  const charge = z ? z.charge : +cfg.orderDelivery || 0, free = z ? z.free : +cfg.orderFreeOver || 0, min = z ? z.min : +cfg.orderMin || 0;
  const net = sub - disc, delivery = free > 0 && net >= free ? 0 : charge;
  lines.length && min > 0 && net < min && problems.push(`The minimum order is ${cur} ${amt(min)} (now ${cur} ${amt(net)})`);
  return { lines, sub, disc, deal: deal?.name || '', dealId: deal?.id || '', delivery, total: net + delivery, problems, cur };
};
// the read-back the customer sees: every number from code
export const cartText = r => [...r.lines.map(l => `${l.qty} x ${itemName(l)} = ${r.cur} ${amt(l.line)}`), r.disc ? `Discount${r.deal ? ` (${r.deal})` : ''}: -${r.cur} ${amt(r.disc)}` : '',
  `Delivery: ${r.delivery ? `${r.cur} ${amt(r.delivery)}` : 'Free'}`, `*Total: ${r.cur} ${amt(r.total)}*`].filter(Boolean).join('\n');
export const fillOrder = (tpl, o, cfg = {}) => {
  const cur = orderCur(o, cfg);
  return tpl.replace(/\{(\w+)\}/g, (m, k) => ({ no: orderNo(o), items: orderItems(o, cur), total: amt(o.total), cur, delivery: +o.delivery ? `${cur} ${amt(o.delivery)}` : 'Free',
    pay: cfg.orderPay || '', name: o.name, phone: o.phone, city: o.city, address: o.address, courier: o.courier || '', tracking: o.tracking || '',
    track_link: o.tracking && /^https:\/\//.test(cfg.trackUrl || '') ? `\n${cfg.trackUrl.replace('{tracking}', encodeURIComponent(o.tracking))}` : '' }[k] ?? o.extra?.[k] ?? m));
};
export const money = (usd, c) => `$${(+usd || 0).toFixed(2)}${c?.fxCode && +c.fxRate > 0 ? ` · ${c.fxCode} ${Math.round(usd * c.fxRate).toLocaleString('en-US')}` : ''}`;

// per-customer style: read from how they write, so every chat gets its own voice
const ROMAN = new Set('hai hain hy kya kia kyun kyu nahi nahin nhi kar karo krna kro krdo kardo karna krein karein mujhe mjhe muje chahiye chahye chaiye chiye kitne kitna kitni kab kahan kaha kaise kese kaisa bhai bhi aap ap apka apki apko aapka aapki aapko mera meri mere hum ham tha thi wala wali acha accha achha theek thik ji jee bata batao btao batain bataen dena dedo lena abhi kal aaj sath saath liye lye hoga hogi milega milegi wapis paise paisay kuch koi yeh woh sakta sakti sakte raha rahi rahe gaya gya gayi'.split(' '));
const SLANG = /\b(bro|bruh|yaar|yar|yr|u|ur|r|pls|plz+|thx|thnx|tnx|ty|kk+|okk+|hmm+|haha+|hehe+|lol|jani|dude|hey+|yo|sup|wassup|wanna|gonna|gimme)\b/i;
const FORMAL = /\b(dear|respected|kindly|regards|sincerely|greetings|janab|mohtaram|i would like|could you please|would you please|i am writing|please advise|good (morning|afternoon|evening))\b/i;
const ADDR = /\b(sir|sirr|sirji|madam|maam|ma'am|bhai|bhaiya|bhaijan|bhaijaan|bro|brother|janab|boss|ji|jee)\b/gi;
const ADDR_KEY = { sirr: 'sir', sirji: 'sir', maam: 'madam', "ma'am": 'madam', bhaiya: 'bhai', bhaijan: 'bhai', bhaijaan: 'bhai', brother: 'bro', jee: 'ji' };
const UPSET = /\b(worst|fraud|scam|cheat|cheater|cheating|bakwas|bekar|bekaar|ghatiya|fazool|pathetic|useless|disappointed|not happy|unhappy|angry|complain|complaint|ridiculous|terrible|horrible|rubbish|still waiting|abhi tak nahi|kitni dair|late again|no response|no reply|jawab nahi|jawab nhi)\b/i;
const HURRY = /\b(urgent|urgently|asap|jaldi|jldi|right now|immediately|foran|fauran|turant|aaj hi)\b|\?{2,}/i;
const SALAM = /^[\s\p{P}]*(assalam|asalam|aslam|as-salam|assalamu|salam|slam|salaam|aoa|a\.o\.a|السلام|سلام)/iu;
const CAPS_OK = /^(ORD|PKR|USD|INR|AED|SAR|COD|TCS|DHL|ATM|EMI|GST|VAT|PDF|URL|SMS|OTP|PIN|LCD|LED|USB|AC|ID)$/;
export const EMO_RX = /(?![©®™])\p{Extended_Pictographic}(?:️|[\u{1F3FB}-\u{1F3FF}]|‍\p{Extended_Pictographic}️?)*/gu;
const bare = m => String(m.text || '').replace(/^\[(voice note|image|video|document|sticker|file)[^\]]*\]\s*/i, '').trim();
export const toneOf = (items = []) => {
  const mine = items.filter(m => !m.me).map(bare).filter(Boolean).slice(-12);
  if (!mine.length) return null;
  const burst = items.slice(items.findLastIndex(m => m.me) + 1).filter(m => !m.me).map(bare).filter(Boolean), now = burst.join('\n');
  const all = mine.join('\n'), w = all.toLowerCase().match(/[\p{L}']+/gu) || [], n = mine.length, avg = w.length / n;
  const latin = mine.filter(t => /[a-z]/i.test(t) && !/[؀-ۿऀ-ॿ]/.test(t));
  const low = latin.filter(t => t === t.toLowerCase()).length, neat = latin.filter(t => /^[A-Z0-9]/.test(t) && /[.!?]$/.test(t)).length;
  const casual = SLANG.test(all) + (latin.length >= 2 && low / latin.length >= 0.6), formal = FORMAL.test(all) * 2 + (latin.length >= 2 && neat / latin.length >= 0.7 && avg >= 7);
  const cnt = {};
  (all.toLowerCase().match(ADDR) || []).forEach(a => { const k = ADDR_KEY[a] || a; cnt[k] = (cnt[k] || 0) + (k === 'ji' ? 0.5 : 1); });   // "ji sir" = sir
  const caps = (now.match(/\b[A-Z]{3,}\b/g) || []).filter(x => !CAPS_OK.test(x)).length;
  return { n, avg: Math.round(avg), len: avg <= 6 ? 'short' : avg <= 20 ? 'medium' : 'long', reg: formal > casual ? 'formal' : casual > formal ? 'casual' : '',
    roman: !/[؀-ۿऀ-ॿ]/.test(all) && new Set(w.filter(x => ROMAN.has(x))).size >= 2, arab: /[؀-ۿ]/.test(all),
    addr: Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || '', emo: +((all.match(EMO_RX) || []).length / n).toFixed(2),
    mood: UPSET.test(now) || caps >= 2 ? 'upset' : HURRY.test(now) ? 'hurry' : '', salam: SALAM.test(burst[0] || '') };
};
// little to go on in this chat (a "hi") → the style saved from their older chats fills the gaps
export const toneMerge = (now, saved) => !saved ? now : !now ? { ...saved, mood: '', salam: false } : now.n >= 3 ? now
  : { ...now, len: saved.len || now.len, avg: saved.avg ?? now.avg, reg: now.reg || saved.reg, roman: now.roman || saved.roman, addr: now.addr || saved.addr, emo: saved.emo ?? now.emo };
const BACK = { sir: 'sir', bhai: 'bhai', bro: 'bro', boss: 'boss', janab: 'janab' };   // madam / sister say nothing about the customer
export const toneBlock = (t, cfg = {}, set = '') => {
  if (!t && !set) return '';
  t = t || {};
  const reg = set === 'formal' ? 'formal' : set === 'friendly' ? 'casual' : t.reg;
  const L = [
    t.roman && !String(cfg.replyLang || '').trim() && 'They write Urdu / Hindi in English letters (Roman Urdu / Hinglish). Reply the same way, in English letters, with the simple words people really type on WhatsApp. Not Urdu or Hindi script, not formal English. Always "aap", never "tum" or "tu".',
    t.len === 'short' && `Their messages are short (about ${t.avg} words). Keep yours short too: one or two lines, the answer first.`,
    t.len === 'long' && 'They write in detail. Answer every point they raised, still in plain short sentences.',
    reg === 'casual' && 'They write casually. Be relaxed and warm, like a friendly person at the shop. Keep your spelling right: never copy their typos or slang.',
    reg === 'formal' && 'They write formally. Be polite and complete, no slang, no emoji.',
    BACK[t.addr] && `They call you "${t.addr}". A respectful "${BACK[t.addr]}" back now and then fits, not in every message.`,
    t.addr === 'ji' && 'They use "ji". A "ji" in your reply fits.',
    cfg.emoji !== 'none' && t.mood !== 'upset' && reg !== 'formal' && t.n && (t.emo >= 0.3 ? 'They use emoji. One fitting emoji is fine.' : t.n >= 3 || cfg.emoji === 'match' ? 'They use no emoji, so use none.' : ''),
    t.mood === 'upset' && 'They sound upset. Stay calm and kind: say sorry once in plain words if something went wrong, then give the fix or the next step. No emoji, no jokes, no sales talk.',
    t.mood === 'hurry' && 'They are in a hurry. Your first words are the answer. No small talk.',
    t.salam && 'They opened with salam: start by returning it (Walaikum Assalam, in their script), even in an old chat, then answer.'
  ].filter(Boolean);
  return L.length ? `\n\nThis customer's style (match it, so the chat feels personal):\n- ${L.join('\n- ')}` : '';
};
export const toneLabel = (t, set = '') => [t?.roman ? 'Roman Urdu / Hinglish' : t?.arab ? 'Urdu / Arabic script' : '',
  set === 'formal' ? 'Formal (set by me)' : set === 'friendly' ? 'Friendly (set by me)' : t?.reg === 'casual' ? 'Casual' : t?.reg === 'formal' ? 'Formal' : '',
  t?.len === 'short' ? 'Short messages' : t?.len === 'long' ? 'Detailed' : '', BACK[t?.addr] ? `Calls you ${t.addr}` : '', t?.emo >= 0.3 ? 'Emoji' : ''].filter(Boolean).join(' · ');
// most emoji a reply may keep
export const emoCap = (cfg, t) => cfg.emoji === 'none' || t?.mood === 'upset' || t?.reg === 'formal' ? 0
  : t?.n >= 3 && t.emo < 0.3 && cfg.toneMatch !== false ? 0 : cfg.emoji === 'match' ? (t?.emo >= 0.3 ? 3 : 0) : 1;

// last pass on what the AI wrote: no chatbot openers / closers, no em dashes or markdown, WhatsApp formatting
const OPENER = /^(?:(?:certainly|absolutely|of course|great question|good question|sure thing)[!.,]*\s+|i(?:'|’)?d be (?:happy|glad|delighted) to (?:help|assist)(?: you)?(?: with (?:that|this))?[!.,]*\s+|(?:thank you|thanks) (?:so much )?for (?:reaching out|contacting us|getting in touch|your (?:message|inquiry|enquiry|query))[!.,]*\s+|i hope (?:this|my) message finds you well[!.,]*\s+|dear (?:valued )?customer[!.,]*\s+)+/i;
const CLOSER = /\s*(?:(?:please )?(?:let (?:me|us) know|feel free to (?:ask|reach out|contact us|message us)|don(?:'|’)?t hesitate to (?:ask|reach out|contact us))(?: if you (?:have|need) any(?:thing)?(?: (?:other|more|further|else))?(?: questions?| help| info(?:rmation)?| assistance)?)?|i hope (?:this|that) helps|hope (?:this|that) helps|is there anything else (?:i|we) can (?:help|assist) you with(?: today)?|we(?:'re| are) (?:always )?here to help|(?:happy|glad) to help(?: further)?)[.!?]*\s*$/i;
const KEEP = /(https?:\/\/\S+|www\.\S+|\[[A-Z]+(?::[\w-]+)?\])/;   // links + [QR:x] / [HUMAN] tokens stay as they are
export const humanize = (text, emoMax = 9) => {
  let e = 0, x = 0, s = String(text || '').replace(/\[([^\]\n]+)\]\((https?:\/\/[^)\s]+)\)/g, '$1: $2').replace(/^([ \t]*)[—–]\s+/gm, '$1- ');
  s = s.split(KEEP).map((p, i) => i % 2 ? p : p
    .replace(/[\u200B\u2060\uFEFF\u00AD\u180E]/g, '').replace(/[\u00A0\u202F]/g, ' ')
    .replace(/\*\*([^*\n]+)\*\*/g, '*$1*').replace(/__([^_\n]+)__/g, '_$1_').replace(/~~([^~\n]+)~~/g, '~$1~').replace(/^#{1,6}\s+(.+)$/gm, '*$1*')
    .replace(/(\d)(?:[ \t]*–[ \t]*|—)(\d)/g, '$1-$2').replace(/\s*—\s*/g, ', ').replace(/[ \t]+–[ \t]+/g, ', ')
    .replace(/,\s*([.!?,;:])/g, '$1').replace(/!{2,}/g, '!')
    .replace(EMO_RX, m => ++e > emoMax ? '\0' : m).replace(/[ \t]*\0+/g, '').replace(/(?<!\?)!/g, () => ++x > 2 ? '.' : '!')).join('');
  const lead = s.match(OPENER)?.[0];
  if (lead && s.length - lead.length >= 8) s = s.slice(lead.length).replace(/^\p{Ll}/u, c => c.toUpperCase());
  for (let i = 0; i < 2; i++) { const t = s.replace(CLOSER, ''); if (t === s || !t.trim()) break; s = t; }
  return s.replace(/[ \t]+,/g, ',').replace(/[ \t]*,[ \t]*$/gm, '').replace(/[ \t]{2,}/g, ' ').replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim();
};
