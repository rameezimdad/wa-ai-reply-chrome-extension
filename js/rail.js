/**
 * Developed by Mohammad Rameez Imdad (Rameez Scripts)
 * WhatsApp: https://wa.me/923435347417 (For Custom Projects)
 * YouTube: https://www.youtube.com/@rameezimdad (Subscribe for more!)
 */
// folded panel + sections before paint
try {
  const c = localStorage.getItem('waai_rail'), sb = document.getElementById('sidebar');
  innerWidth > 768 && (c === '1' || (c === null && innerWidth < 1200)) && sb.classList.add('collapsed');
  // folded sections
  Object.keys(JSON.parse(localStorage.getItem('waai_fold') || '{}')).forEach(id => {
    const ul = document.getElementById(id), tg = sb.querySelector(`[data-sec="${id}"]`);
    ul && tg && (ul.classList.remove('open'), tg.classList.remove('open'), tg.setAttribute('aria-expanded', 'false'));
  });
} catch {}
