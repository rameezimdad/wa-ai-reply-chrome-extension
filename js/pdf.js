/**
 * Developed by Mohammad Rameez Imdad (Rameez Scripts)
 * WhatsApp: https://wa.me/923435347417 (For Custom Projects)
 * YouTube: https://www.youtube.com/@rameezimdad (Subscribe for more!)
 */
// invoice / receipt PDF for an order: black & white, thin borders, letterhead + boxes + items + totals + footer.
// jsPDF + AutoTable are bundled in lib/jspdf and loaded only when a PDF is made
import { orderNo, orderCur, itemName } from './cfg.js';

const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('The PDF maker could not load')); document.head.appendChild(s); });
let ready = null;
const deps = () => ready ||= (window.jspdf?.jsPDF ? Promise.resolve() : load('lib/jspdf/jspdf.umd.min.js').then(() => load('lib/jspdf/jspdf.plugin.autotable.min.js')));
// jsPDF core fonts are WinAnsi: other scripts drop out (a name in Urdu falls back to the phone)
const safe = v => String(v ?? '').replace(/₹/g, 'Rs.').replace(/[^\x00-\xFF·—–…‘’“”•€]/g, '').replace(/\s{2,}/g, ' ').trim();
const amt = n => (+n || 0).toLocaleString('en-US');
const pad = n => String(n).padStart(2, '0');
const stamp = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;

// the document model: the same fields every Rameez Scripts invoice uses
const model = (o, cfg, kind) => {
  const cur = orderCur(o, cfg), m = n => `${cur} ${amt(n)}`, sub = (o.items || []).reduce((t, i) => t + i.qty * (+i.price || 0), 0), receipt = kind === 'receipt';
  const name = safe(o.name) || safe(o.chatName) || (o.phone ? `+${String(o.phone).replace(/\D/g, '')}` : 'Customer');
  return {
    title: receipt ? 'Receipt' : 'Invoice', number: `${receipt ? 'RCT' : 'INV'}-${orderNo(o).slice(4)}`, date: stamp(new Date()),
    brand: { name: safe(cfg.bizName) || 'Our shop', contact: safe([cfg.bizAddress, cfg.bizHours].filter(Boolean).join(' · ')).slice(0, 120) },
    party: { label: 'Bill to', name, lines: [o.phone && `+${String(o.phone).replace(/\D/g, '')}`, safe(o.address), safe(o.city)].filter(Boolean) },
    info: [['Order', orderNo(o)], ['Order date', String(o.at).slice(0, 10)], ['Status', o.status], ...(receipt && o.paid ? [['Paid', m(o.paid.amt || o.total)], ['Transaction id', o.paid.tid || '-'], ['Paid on', String(o.paid.at).slice(0, 10)]] : [['Currency', cur]])],
    rows: (o.items || []).map(i => [itemName(i), i.qty, i.price ? amt(i.price) : '-', i.price ? amt(i.qty * i.price) : '-']),
    totals: [['Subtotal', m(sub)], ...(+o.disc ? [[`Discount${o.deal ? ` (${o.deal})` : ''}`, `-${m(o.disc)}`]] : []), ['Delivery', +o.delivery ? m(o.delivery) : 'Free'], [receipt ? 'Total paid' : 'Total due', m(o.total)]],
    notes: receipt ? 'Thank you, this order is paid.' : safe(cfg.orderPay) ? `How to pay:\n${safe(String(cfg.orderPay).replace(/\n/g, ' | ')).replace(/ \| /g, '\n')}` : '',
    footNote: 'Computer-generated document. No signature or stamp is required.'
  };
};

// → { name, dataUrl } (a PDF, ready to attach)
export const orderPdf = async (o, cfg, kind = 'invoice') => {
  await deps();
  const d = model(o, cfg, kind), b = d.brand;
  const J = new window.jspdf.jsPDF({ unit: 'pt', format: 'a4' }), W = J.internal.pageSize.getWidth(), H = J.internal.pageSize.getHeight(), M = 40;
  const grid = { theme: 'grid', styles: { font: 'helvetica', fontSize: 9, textColor: 0, lineColor: 0, lineWidth: 0.5, cellPadding: { top: 3, bottom: 3, left: 5, right: 5 }, fillColor: false },
    headStyles: { fillColor: false, textColor: 0, fontStyle: 'bold', fontSize: 8 }, margin: { left: M, right: M, bottom: 50 } };
  // letterhead
  J.setFont('helvetica', 'bold'); J.setFontSize(14); J.text(safe(b.name.toUpperCase()), M, 50, { charSpace: 1 });
  J.setFont('helvetica', 'normal'); J.setFontSize(8); J.setTextColor(102);
  let y = 62;
  b.contact && (J.text(b.contact, M, y), y += 10);
  J.setTextColor(0); J.setFont('helvetica', 'bold'); J.setFontSize(16);
  const tt = d.title.toUpperCase(), tw = J.getTextWidth(tt) + 2 * tt.length;   // align right ignores charSpace
  J.text(tt, W - M - tw, 50, { charSpace: 2 });
  J.setFontSize(10); J.text(d.number, W - M, 63, { align: 'right' });
  J.setFont('helvetica', 'normal'); J.setFontSize(8); J.setTextColor(102); J.text(d.date, W - M, 74, { align: 'right' }); J.setTextColor(0);
  y = Math.max(y, 80) + 4; J.setLineWidth(0.6); J.line(M, y, W - M, y); y += 12;
  // party LEFT + meta RIGHT
  const top = y, ends = [y];
  J.autoTable({ ...grid, startY: top, tableWidth: W - 2 * M - 208, head: [[d.party.label.toUpperCase()]],
    body: [d.party.name, ...d.party.lines].map((l, i, a) => [{ content: l, styles: { fontStyle: i ? 'normal' : 'bold', fontSize: i ? 8 : 10, textColor: i ? 85 : 0,
      cellPadding: { top: i ? 0 : 3, bottom: i === a.length - 1 ? 3 : 1, left: 5, right: 5 }, lineWidth: { left: 0.5, right: 0.5, top: i ? 0 : 0.5, bottom: i === a.length - 1 ? 0.5 : 0 } } }]) });
  ends.push(J.lastAutoTable.finalY);
  J.autoTable({ ...grid, startY: top, tableWidth: 200, margin: { left: W - M - 200, right: M }, styles: { ...grid.styles, fontSize: 8 },
    body: d.info.map(([k, v]) => [safe(k), safe(v)]), columnStyles: { 0: { fontStyle: 'bold' }, 1: { halign: 'right' } } });
  ends.push(J.lastAutoTable.finalY);
  y = Math.max(...ends) + 10;
  // items: header on every page, numbers right, # centred
  J.autoTable({ ...grid, startY: y, showHead: 'everyPage', rowPageBreak: 'avoid', head: [['#', 'ITEM', 'QTY', 'PRICE', 'AMOUNT']],
    body: d.rows.length ? d.rows.map((r, n) => [n + 1, ...r.map(safe)]) : [[{ content: 'No items', colSpan: 5, styles: { halign: 'center', fontStyle: 'italic', textColor: 85 } }]],
    columnStyles: { 0: { halign: 'center', cellWidth: 24 }, 2: { halign: 'right', cellWidth: 40 }, 3: { halign: 'right', cellWidth: 80 }, 4: { halign: 'right', cellWidth: 90 } },
    didParseCell: x => { x.section === 'head' && x.column.index >= 2 && (x.cell.styles.halign = 'right'); x.section === 'head' && x.column.index === 0 && (x.cell.styles.halign = 'center'); } });
  y = J.lastAutoTable.finalY + 8;
  // totals box RIGHT, last row bold
  J.autoTable({ ...grid, startY: y, tableWidth: 220, margin: { left: W - M - 220, right: M }, rowPageBreak: 'avoid',
    body: d.totals.map(([k, v], i, a) => { const last = i === a.length - 1, st = { halign: 'right', fontStyle: last ? 'bold' : 'normal', fontSize: last ? 10 : 9 }; return [{ content: safe(k), styles: st }, { content: safe(v), styles: st }]; }) });
  y = J.lastAutoTable.finalY + 12;
  if (d.notes) { J.autoTable({ ...grid, startY: y, head: [['NOTES']], body: [[safe(d.notes)]], styles: { ...grid.styles, fontSize: 8 } }); y = J.lastAutoTable.finalY + 10; }
  if (y > H - 80) { J.addPage(); y = 50; }
  J.setDrawColor(153); J.setLineWidth(0.4); J.line(M, y, W - M, y); J.setDrawColor(0);
  J.setFont('helvetica', 'italic'); J.setFontSize(7); J.setTextColor(102); J.text(d.footNote, W / 2, y + 12, { align: 'center' }); J.setTextColor(0);
  // footer on every page
  const n = J.getNumberOfPages();
  for (let p = 1; p <= n; p++) {
    J.setPage(p); J.setLineWidth(0.4); J.line(M, H - 32, W - M, H - 32);
    J.setFont('helvetica', 'normal'); J.setFontSize(7); J.setTextColor(102);
    J.text(safe(b.name + (b.contact ? `  |  ${b.contact}` : '')).slice(0, 90), M, H - 22);
    J.text(d.number, W / 2, H - 22, { align: 'center' });
    J.text(`Page ${p} of ${n}`, W - M, H - 22, { align: 'right' });
    J.setTextColor(0);
  }
  return { name: `${d.number}.pdf`, dataUrl: J.output('datauristring').replace(/^data:application\/pdf;[^,]*base64,/, 'data:application/pdf;base64,'), save: () => J.save(`${d.number}.pdf`) };
};
