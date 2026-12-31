// Tahtanın ortasında oynayan kısa sahneler. Herkesin bildiği olayları gösterir; gizli olan hiçbir şeyi ele vermez.
import { PROV, R } from './data.js';
import * as E from './engine.js';
const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)], still = matchMedia('(prefers-reduced-motion:reduce)');
/* ---------- çizimler ---------- */
const CHEST = `<svg viewBox="0 0 120 96" aria-hidden="true"><ellipse cx="60" cy="88" rx="50" ry="6" fill="#0006"/>
<g id="ici"><path d="M17 27h86v29H17z" fill="#120c0d"/><g id="altin"><ellipse cx="60" cy="47" rx="38" ry="10" fill="#b98a3e"/><circle cx="36" cy="43" r="8" fill="#dcb878"/><circle cx="53" cy="38" r="9" fill="#efcf92"/><circle cx="71" cy="40" r="9" fill="#dcb878"/><circle cx="87" cy="44" r="7" fill="#efcf92"/></g></g>
<g id="kapak"><path d="M14 46V32q0-22 22-22h48q22 0 22 22v14z" fill="#7d3b35"/><path d="M14 46V32q0-22 22-22h10q-20 2-20 24v12z" fill="#fff" opacity=".09"/><path d="M12 40h96v7H12z" fill="#dcb878"/><path d="M27 11h9v36h-9zM84 11h9v36h-9z" fill="#c79f5c"/></g>
<path d="M14 47h92v32q0 8-8 8H22q-8 0-8-8z" fill="#6b2f2b"/><path d="M14 47h92v6H14z" fill="#dcb878"/><path d="M27 53h9v34h-9zM84 53h9v34h-9z" fill="#c79f5c"/><path d="M48 50h24v18q0 7-12 9-12-2-12-9z" fill="#dcb878"/><circle cx="60" cy="60" r="4" fill="#2a1e10"/><path d="M58 61h4l1.500 9h-7z" fill="#2a1e10"/></svg>`;
const BARBAR = `<svg viewBox="0 0 90 96" aria-hidden="true"><ellipse cx="45" cy="90" rx="34" ry="5" fill="#0006"/><path d="M12 90q0-34 33-34t33 34z" fill="#5d4a3a"/><path d="M12 90q2-30 26-33l7 12 7-12q24 3 26 33z" fill="#8a6b4c"/><path d="M25 36q0-24 20-24t20 24v12q0 26-20 34-20-8-20-34z" fill="#d9a988"/><path d="M25 44q4 8 12 6 8-4 16 0 8 2 12-6v10q0 26-20 34-20-8-20-34z" fill="#b5532c"/><path d="M22 36q-1-30 23-30t23 30q-23-9-46 0z" fill="#7b858c"/><path d="M42 5h6v29h-6z" fill="#aeb6ba"/><path d="M23 26Q6 22 7 3q8 13 21 12zM67 26q17-4 16-23-8 13-21 12z" fill="#efe5db"/><circle cx="37" cy="42" r="2.600" fill="#1d1618"/><circle cx="53" cy="42" r="2.600" fill="#1d1618"/><path d="M31 36l10 3M59 36l-10 3" stroke="#7a3216" stroke-width="3" stroke-linecap="round"/><path d="M38 60q7 4 14 0" stroke="#4a1f10" stroke-width="2.500" fill="none" stroke-linecap="round"/></svg>`;
const MOTH = '<svg viewBox="0 0 40 30"><path d="M20 15Q8-2 2 9q-3 9 16 9zM20 15Q32-2 38 9q3 9-16 9z" fill="#c9bab2"/><path d="M20 16q-9 2-9 9 7 3 9-7 2 10 9 7 0-7-9-9z" fill="#a08f87"/><path d="M20 10v13" stroke="#473a40" stroke-width="3" stroke-linecap="round"/></svg>';
const DAG = '<svg viewBox="0 0 40 46"><path d="M20 45l5-24H15z" fill="#eee"/><path d="M20 45l5-24h-5z" fill="#aaa6a3"/><path d="M9 17h22v4H9z" fill="#dcb878"/><path d="M17.500 7h5v10h-5z" fill="#7a4a22"/><circle cx="20" cy="5" r="3" fill="#dcb878"/></svg>';
const HEART = 'M20 34Q3 22 4 12 6 3 14 5q5 2 6 7 1-5 6-7 8-2 10 7 1 10-16 22z';
const LAUREL = `<svg viewBox="0 0 120 60" aria-hidden="true">${[1, -1].map(d => `<g transform="translate(60 0) scale(${d} 1)">${[0, 1, 2, 3, 4].map(i => { const a = .25 + i * .5, x = 44 * Math.sin(a), y = 30 + 24 * Math.cos(a); return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="10" ry="4.500" transform="rotate(${(-a * 57 + 25).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${i % 2 ? '#dcb878' : '#efcf92'}"/>`; }).join('')}</g>`).join('')}</svg>`;

export const HELM = '<svg viewBox="0 0 90 60" aria-hidden="true"><path d="M20 52q-2-40 25-40t25 40q-25-10-50 0z" fill="#aeb6ba"/><path d="M41 8h8v40h-8z" fill="#e3e7e8"/><path d="M22 34Q4 30 3 4q9 16 24 15zM68 34q18-4 19-30-9 16-24 15z" fill="#efe5db"/></svg>';
/* ---------- yardımcılar ---------- */
let ui = {}, Q = [], cur = null, run = 0, slow = 1; // ui: sayfanın verdikleri (N, chip, tile, V, free, change)
export const setup = o => { ui = o; };
export const on = () => !!cur, waiting = () => !!cur || Q.length > 0;
const wait = ms => { const r = run; return new Promise((ok, no) => setTimeout(() => r === run ? ok() : no('dur'), ms * slow)); };
const box = e => { const g = $('.game').getBoundingClientRect(), r = e.getBoundingClientRect(); return [r.left - g.left + r.width / 2, r.top - g.top + r.height / 2]; };
// Bir parçayı yay çizerek uçurur. from ve to: öğe ya da [x, y].
export function fly(html, from, to, { ms = 900, delay = 0, arc = 46, cls = 'coin', spin = 0, end = .5 } = {}) {
  const g = $('.game'); if (still.matches || !g || !from || !to) return; const [x, y] = Array.isArray(from) ? from : box(from), [X, Y] = box(to), e = document.createElement('i'), j = () => (Math.random() - .5) * 14; e.className = 'u ' + cls; e.innerHTML = html; g.append(e);
  const w = e.offsetWidth / 2, h = e.offsetHeight / 2, x0 = x + j(), y0 = y + j() / 2, X1 = X + j(), K = []; for (let i = 0; i <= 10; i++) { const t = i / 10; K.push({ transform: `translate(${x0 + (X1 - x0) * t - w}px,${y0 + (Y - y0) * t - arc * 4 * t * (1 - t) - h}px) rotate(${spin * t}deg) scale(${t < .15 ? .4 + t * 4 : t > .85 ? 1 - (t - .85) / .15 * (1 - end) : 1})`, opacity: t === 0 ? 0 : 1 }); }
  e.animate(K, { duration: ms * slow, delay: delay * slow, easing: 'cubic-bezier(.35,.1,.4,1)', fill: 'backwards' }).finished.catch(() => 0).then(() => e.remove());
}
const an = (e, f, o) => still.matches || !e ? null : e.animate(f, { easing: 'ease-out', ...o, duration: (o?.duration || 500) * slow, delay: (o?.delay || 0) * slow });
export function float(e, t, up) { const g = $('.game'); if (!e || !g) return; const [x, y] = box(e), b = document.createElement('b'); b.className = 'u yaz ' + (up ? 'art' : 'eks'); b.textContent = t; g.append(b); b.style.left = Math.max(4, Math.min(g.clientWidth - b.offsetWidth - 4, x - b.offsetWidth / 2)) + 'px'; b.style.top = y + 6 + 'px';
  b.animate(still.matches ? [{ opacity: 1 }, { opacity: 1 }] : [{ transform: 'translateY(6px) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1, offset: .15 }, { transform: 'translateY(-6px)', opacity: 1, offset: .75 }, { transform: 'translateY(-14px)', opacity: 0 }], { duration: 1700 * slow }).finished.catch(() => 0).then(() => b.remove()); }
const pulse = (e, c) => an(e, [{ boxShadow: `0 0 0 0 ${c}` }, { boxShadow: `0 0 0 9px ${c}00` }], { duration: 700 });
const jump = (e, d = 0) => an(e, [{ transform: 'none' }, { transform: 'scale(1.1,.9)' }, { transform: 'translateY(-7px) scale(.95,1.08)' }, { transform: 'none' }], { duration: 380, delay: d });
const shake = n => an($('#vw'), [0, -n, n, -n / 2, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 300 });
const scene = h => { $('#sahne').innerHTML = h; an($('#sahne'), [{ opacity: 0, transform: 'scale(.86)' }, { opacity: 1, transform: 'none' }], { duration: 280 }); };
const say = t => { const e = $('#sahne .soz:last-child'); if (e) { e.innerHTML = t; an(e, [{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], { duration: 250 }); } };
const lid = x => $('#kapak')?.classList.toggle('acik', x), full = n => { const e = $('#altin'); if (e) e.style.transform = `translateY(${(1 - n) * 30}px)`; };
const chest = t => `<div class="kasa">${CHEST}</div><p class="soz">${t}</p>`, gate = t => `<div class="ikili"><div class="barbar">${BARBAR}</div><div class="kasa">${CHEST}</div></div><p class="soz">${t}</p>`;
const coins = (n, a, b, o = {}) => { for (let k = 0; k < n; k++) fly('', a, b, { ...o, delay: (o.delay || 0) + k * (o.gap || 90) }); };
const col = id => E.P(ui.V(), id)?.color || '#dcb878';
/* ---------- sahneler ---------- */
const S = {
  // Tur başı: herkes şehirlerinden gelir alır. Yalnızca kendi toplamını görürsün.
  async gelir({ round, sum }) {
    const v = ui.V(), L = Object.keys(v.tiles).filter(i => v.tiles[i].o); scene(`<p class="soz buyuk">${round}. tur</p><p class="soz">Şehirler gelir getiriyor</p>`); await wait(300);
    L.forEach((i, k) => { jump(ui.tile(i), k * 30); coins(2, ui.tile(i), ui.chip(v.tiles[i].o), { delay: k * 30, gap: 110, arc: 14, ms: 800 }); }); await wait(1000); if (sum) { float(ui.chip(v.me), '+' + sum, true); pulse(ui.chip(v.me), '#dcb878'); } await wait(1000);
  },
  async yaklas({ round }) {
    const from = R.crisis - 3, n = R.crisis + 1 - round; scene(`<p class="soz buyuk">${n > 1 ? `${n} tur kaldı` : 'Son hazırlık'}</p><div class="yol"><div class="barbar">${BARBAR}</div><ol>${[0, 1, 2, 3, 4].map(k => `<li class="${from + k <= round ? 'gecti' : ''}">${from + k}</li>`).join('')}</ol></div><p class="soz">${n > 1 ? 'Barbarlar yolda, altın biriktir' : `Gelecek tur haraç: kişi başı <b class="hit">${E.tribute(round + 1)} altın</b>`}</p>`);
    const b = $('.yol .barbar'), at = r => 10 + (r - from) * 20 + '%'; b.style.left = at(round); an(b, [{ left: at(Math.max(from, round - 1)) }, { left: at(round) }], { duration: 700 }); jump($('#harac')); await wait(n > 1 ? 2300 : 2900);
  },
  async harac({ due, aid, tr, L }) {
    scene(gate(`Haraç: kişi başı <b class="hit">${due} altın</b>`)); full(aid ? .9 : 0); an($('.barbar'), [{ transform: 'translateX(-60px)', opacity: 0 }, { transform: 'translateX(6px)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 600 }); await wait(650); shake(4); await wait(900); lid(true); await wait(250);
    if (aid) { say(tr ? `Hazine her birinize <b class="hit">${aid}</b> verdi` : 'Hepsini <b class="hit">hazine ödedi</b>'); coins(10, $('.kasa'), $('.barbar'), { gap: 70, arc: 34, ms: 650 }); full(.4); await wait(1500); lid(false); }
    else { an($('.barbar'), [{ transform: 'none' }, { transform: 'translateX(9px) rotate(5deg)', offset: .3 }, { transform: 'translateX(9px) rotate(5deg)', offset: .8 }, { transform: 'none' }], { duration: 1400 }); for (const [d, q] of [[0, '#tc'], [350, '#top']]) fly(MOTH, $('.kasa'), $(q), { cls: 'guve', delay: d, ms: 2000, arc: 60, end: 1 }); say('Hazineden <b class="no2">yardım yok!</b>'); await wait(1600); lid(false); }
    if (tr) { say(`Cebinizden <b class="no2">${tr}</b> çıktı`); L.forEach((id, i) => { coins(2, ui.chip(id), $('.barbar'), { delay: i * 70, gap: 110, arc: 10, ms: 750 }); float(ui.chip(id), '−' + tr); }); await wait(1800); }
  },
  async vergi({ g, L }) {
    const v = ui.V(), is = Object.keys(v.tiles).filter(i => ui.g(i) === g && v.tiles[i].o); scene(chest(`Eyalet Vergisi: <b>${PROV[g].n}</b>`)); full(.35); await wait(350); lid(true); await wait(200);
    is.forEach((i, k) => { pulse(ui.tile(i), '#dcb878'); jump(ui.tile(i), k * 150); coins(4, ui.tile(i), $('.kasa'), { delay: k * 150, ms: 800 }); }); L.forEach(([id, n]) => float(ui.chip(id), '−' + n)); await wait(1200); full(1); jump($('.kasa')); say(`Hazineye <b class="hit">+${L.reduce((a, z) => a + z[1], 0)} altın</b>`); await wait(700); lid(false); await wait(700);
  },
  async dagit({ p, n }) {
    const A = E.alive(ui.V()).map(q => q.id); scene(chest(`${ui.N(p)} hazineyi dağıtıyor`)); full(1); await wait(500); lid(true); await wait(200); A.forEach((id, i) => coins(4, $('.kasa'), ui.chip(id), { delay: i * 35, gap: 120, arc: 20, ms: 800 })); full(.05); await wait(850); A.forEach(id => { float(ui.chip(id), '+' + n, true); pulse(ui.chip(id), '#7fb3a6'); }); await wait(600); lid(false); await wait(800);
  },
  async eyalet({ g, o, is }) {
    is.forEach((i, k) => { ui.tile(i).classList.add('zafer'); an(ui.tile(i), [{ transform: 'none' }, { transform: 'scale(1.6)' }, { transform: 'none' }], { duration: 420, delay: k * 200 }); }); $(`.pl[data-g="${g}"]`)?.classList.add('zafer'); scene(`<div class="celenk">${LAUREL}</div><p class="soz buyuk">${PROV[g].n}</p><p class="soz">${ui.N(o)} eyaleti tamamladı</p>`); await wait(700);
    is.forEach(i => coins(3, ui.tile(i), ui.chip(o), { gap: 120, cls: 'yildiz', arc: 30 })); await wait(850); float(ui.chip(o), '+3 itibar', true); pulse(ui.chip(o), col(o)); await wait(1500);
  },
  // Hançerler hep tahtanın içinden, aynı iki noktadan çıkar; oyuncu adlarının yanından geçmez: kimden geldiği anlaşılmaz.
  async hancer({ to, t }) {
    scene(`<svg class="kalp" viewBox="0 0 40 38"><g id="k1"><path d="${HEART}" fill="#e8604f"/></g><g id="k2"><path d="${HEART}" fill="#e8604f"/></g></svg><p class="soz">Gece bitti…</p>`); $('#bw').classList.add('gece'); await wait(750); $('#bw').classList.remove('gece'); const [x] = box($('.kalp')), y = box($('#vw'))[1] - $('#vw').offsetHeight / 2 + 34;
    fly(DAG, [x - 60, y], $('.kalp'), { cls: 'hanc', arc: 0, ms: 420, end: 1 }); fly(DAG, [x + 60, y], $('.kalp'), { cls: 'hanc', arc: 0, ms: 420, delay: 140, end: 1 }); await wait(520); $('.kalp').classList.add('kirik'); shake(6); navigator.vibrate?.(60);
    say(`${ui.N(to)} hançerlendi`); const c = ui.chip(to); an(c, [0, -5, 5, 0].map(r => ({ transform: `rotate(${r}deg)` })), { duration: 350 }); pulse(c, '#e8604f'); if (t) float(c, t); await wait(1700);
  },
  async son({ p }) {
    $('#bw').classList.add('son'); scene(`<div class="celenk">${LAUREL}</div><p class="soz buyuk">Son Tur</p><p class="soz">${ui.N(p)} bu geceyi atlatırsa Sezar</p>`); const c = ui.chip(p); fly('<svg viewBox="0 0 48 30"><path d="M4 26 2 6l11 9L24 2l11 13 11-9-2 20z" fill="#dcb878"/></svg>', $('.celenk'), c, { cls: 'tac', delay: 500, ms: 900, end: 1, arc: 30 }); await wait(1400); pulse(c, '#dcb878'); jump(c); await wait(1500);
  },
  async dolar() {
    const v = ui.V(), a = ui.chip(v.me), T = q => [$(q)]; scene(chest('Hazine nasıl dolar?')); full(0); await wait(900); lid(true); await wait(300); let n = 0;
    for (const [L, t] of [[[ui.tile(1), ui.tile(3), ui.tile(4)], `Bankadan alınan mülkün <b class="hit">%${R.cut * 100}</b>’si`], [[a], 'Satın alınan nüfuz: <b class="hit">150</b>'], [[a], 'Yakalanan hırsızın geri ödediği'], [T('.t.tapinak'), 'Tapınak’a bağış: <b class="hit">200</b>'], [T('.t.arena'), 'Arena’da oyun: <b class="hit">100</b>'], [[ui.tile(33), ui.tile(36), ui.tile(39)], 'Eyalet Vergisi: şehir başı <b class="hit">75</b>']]) { say(t); L.forEach(e => { pulse(e, '#dcb878'); jump(e); coins(6 / L.length, e, $('.kasa'), { delay: 150, gap: 85, ms: 800, arc: 24 }); }); await wait(1050); full(++n / 6); jump($('.kasa')); await wait(1000); }
    lid(false); await wait(400);
  },
};
/* ---------- sıra ---------- */
function clean() { $$('.u').forEach(e => e.remove()); const s = $('#sahne'); if (s) s.innerHTML = ''; $('#bw')?.classList.remove('oyn', 'gece', 'son'); $$('.zafer').forEach(e => e.classList.remove('zafer')); }
export function add(k, d = {}, then) { Q.push({ k, d, then, at: Date.now() }); pump(); }
let pumpT;
function pump() {
  clearTimeout(pumpT); if (cur || !Q.length) return; const x = Q[0]; if (!x.then && Date.now() - x.at > 30000) { Q.shift(); return pump(); }
  if (document.hidden && x.then) { Q.shift(); x.then(); return pump(); } if (!ui.free(x) || document.hidden) { pumpT = setTimeout(pump, 150); return; }
  Q.shift(); cur = x; run++; slow = ui.speed(); clean(); $('#bw').classList.add('oyn'); ui.change(); $('#bw').classList.add('oyn'); S[x.k](x.d).catch(e => { if (e !== 'dur') console.error(e); }).then(() => { if (cur === x) stop(); });
}
// Oynayan sahneyi bitirir; bekleyenler sırayla sürer. all: hepsini at.
export function stop(all) { const x = cur; cur = null; run++; clean(); const rest = all ? Q : []; if (all) Q = []; if (x) ui.change(); x?.then?.(); rest.forEach(q => q.then?.()); if (!all) pumpT = setTimeout(pump, 120); }
export const pending = () => !!cur?.then || Q.some(q => q.then);
// Mülk alımı, bağış ya da geri ödeme: altının bir kısmı küçük bir sandığa akar.
export function pay(from, n) { const w = $('#vw'); if (!w || !from || cur || w.closest('.flat') || still.matches) return; $('#mini')?.remove(); const e = document.createElement('div'); e.id = 'mini'; e.innerHTML = CHEST.replace(/ id="\w+"/g, '') + (n ? `<b>+${n}</b>` : ''); w.append(e); $('#bw').classList.add('minik'); coins(Math.min(6, 2 + (n || 160) / 40 | 0), from, e, { delay: 200, gap: 80, ms: 750, arc: 20 }); an(e, [{ opacity: 0, transform: 'translateX(-50%) scale(.7)' }, { opacity: 1, transform: 'translateX(-50%)' }], { duration: 250 }); an(e.firstChild, [{ transform: 'none' }, { transform: 'scale(1.12,.9)' }, { transform: 'none' }], { duration: 300, delay: 950 }); setTimeout(() => { e.remove(); if (!$('#mini')) $('#bw')?.classList.remove('minik'); }, 2000 * slow); }
