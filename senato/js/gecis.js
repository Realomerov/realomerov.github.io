// Yumuşak geçişler: ekrandan kalkan parça bir anda silinmez, yerinde solan cansız bir kopya bırakır.
const $ = q => document.querySelector(q), still = matchMedia('(prefers-reduced-motion:reduce)');
export const calm = () => still.matches || document.hidden;
const EASE = 'cubic-bezier(.3,.7,.3,1)';
// Kopyalar kapalı bir gölge kökte durur: aynı kimlikleri taşısalar da sayfanın geri kalanı onları görmez.
let lay; function layer() {
  if (lay) return lay; const h = document.createElement('div'); h.id = 'hay'; h.inert = true; h.setAttribute('aria-hidden', 'true'); document.body.append(h); const r = h.attachShadow({ mode: 'closed' }), css = $('link[rel=stylesheet]').cloneNode(), st = document.createElement('style');
  st.textContent = '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}'; lay = document.createElement('div'); lay.style.display = 'contents'; r.append(css, st, lay); return lay;
}
export const ready = layer; // stil dosyası ilk geçişten önce yüklensin
export function ghost(e, { ms = 220, z = 8, to = {}, at } = {}) {
  if (!e?.isConnected || calm()) return null; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return null; const L = layer();
  while (L.children.length > 7) L.firstChild.remove();
  const w = document.createElement('div'), c = e.cloneNode(true), cs = getComputedStyle(e), bw = e.closest('.bw'); w.style.display = 'contents'; if (bw && bw !== e) w.className = bw.className;
  Object.assign(c.style, { position: 'fixed', inset: 'auto', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', maxWidth: 'none', maxHeight: 'none', minHeight: 0, margin: 0, zIndex: z, transform: 'none', pointerEvents: 'none', textAlign: cs.textAlign, color: cs.color, font: cs.font, visibility: 'visible' });
  c.hidden = false; w.append(c); L.append(w); if (e.scrollTop) c.scrollTop = e.scrollTop;
  let t = to; if (at?.isConnected) { const q = at.getBoundingClientRect(); if (q.width) t = { transform: `translate(${q.left + q.width / 2 - r.left - r.width / 2}px,${q.top + q.height / 2 - r.top - r.height / 2}px) scale(${Math.max(.1, q.width / r.width)})`, ...to }; }
  c.animate([{ opacity: cs.opacity, transform: 'none' }, { opacity: 0, transform: 'none', ...t }], { duration: ms, easing: EASE, fill: 'forwards' }).finished.catch(() => 0).then(() => w.remove()); return c;
}
export const enter = (e, { ms = 280, y = 8, delay = 0, s = 1 } = {}) => calm() || !e ? null : e.animate([{ opacity: 0, transform: `translateY(${y}px) scale(${s})` }, { opacity: 1, transform: 'none' }], { duration: ms, delay, easing: EASE, fill: 'backwards' });
// Tahta ile dar görünüm arasında yükseklik kayarak değişir, eski hali üstünde solar.
export function resize(box, view, draw) {
  const h0 = box.offsetHeight; ghost(view, { ms: 300, z: 6 }); draw(); const h1 = box.offsetHeight; if (calm() || !h0 || Math.abs(h0 - h1) < 6) return;
  box.animate([{ height: h0 + 'px', overflow: 'clip' }, { height: h1 + 'px', overflow: 'clip' }], { duration: 340, easing: EASE }); view.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
}
// Yalnızca değişen yeri günceller: düğüm aynı kalınca renk ve çerçeve geçişleri çalışır.
export function morph(e, h) { const t = document.createElement('template'); t.innerHTML = h; kids(e, t.content); }
function kids(a, b) {
  const A = [...a.childNodes], B = [...b.childNodes]; if (A.length !== B.length || A.some((n, i) => n.nodeName !== B[i].nodeName)) return a.replaceChildren(...B);
  A.forEach((n, i) => { const m = B[i]; if (n.nodeType !== 1) { if (n.data !== m.data) n.data = m.data; return; } if (n.isEqualNode(m)) return; for (const x of [...n.attributes]) if (!m.hasAttribute(x.name)) n.removeAttribute(x.name); for (const x of m.attributes) if (n.getAttribute(x.name) !== x.value) n.setAttribute(x.name, x.value); kids(n, m); });
}
export const away = (e, ms = 180) => { if (!e) return; if (calm()) return e.remove(); e.animate([{ opacity: getComputedStyle(e).opacity }, { opacity: 0 }], { duration: ms, fill: 'forwards' }).finished.catch(() => 0).then(() => e.remove()); };
// Boyu değişen satırın altındakiler zıplamaz, yeni yerine kayar.
export function shift(e, below, draw) { const a = e.offsetHeight; draw(); const d = a - e.offsetHeight; if (!d || !a || calm()) return; below.forEach(x => x?.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 260, easing: EASE })); }
export function flip(e, draw) { const a = e.getBoundingClientRect().top; draw(); const d = a - e.getBoundingClientRect().top; if (Math.abs(d) > 2 && Math.abs(d) < 90 && !calm()) e.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 240, easing: EASE }); }
export function grow(e, h0) { const h1 = e?.offsetHeight; if (h1 && h0 && Math.abs(h0 - h1) > 4 && !calm()) e.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 240, easing: EASE }); }
