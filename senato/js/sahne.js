// Tahtanın ortasında oynayan kısa sahneler. Herkesin bildiği olayları gösterir; gizli olan hiçbir şeyi ele vermez.
import { PROV, R, T, CARDS, LAWS } from './data.js';
import * as E from './engine.js';
import { ghost, enter, away } from './gecis.js';
const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)], still = matchMedia('(prefers-reduced-motion:reduce)');
/* ---------- çizimler ---------- */
const CHEST = `<svg viewBox="0 0 120 96" aria-hidden="true"><ellipse cx="60" cy="88" rx="50" ry="6" fill="#0006"/>
<g id="ici"><path d="M17 27h86v29H17z" fill="#120c0d"/><g id="altin"><ellipse cx="60" cy="47" rx="38" ry="10" fill="#b98a3e"/><circle cx="36" cy="43" r="8" fill="#dcb878"/><circle cx="53" cy="38" r="9" fill="#efcf92"/><circle cx="71" cy="40" r="9" fill="#dcb878"/><circle cx="87" cy="44" r="7" fill="#efcf92"/></g></g>
<g id="kapak"><path d="M14 46V32q0-22 22-22h48q22 0 22 22v14z" fill="#7d3b35"/><path d="M14 46V32q0-22 22-22h10q-20 2-20 24v12z" fill="#fff" opacity=".09"/><path d="M12 40h96v7H12z" fill="#dcb878"/><path d="M27 11h9v36h-9zM84 11h9v36h-9z" fill="#c79f5c"/></g>
<path d="M14 47h92v32q0 8-8 8H22q-8 0-8-8z" fill="#6b2f2b"/><path d="M14 47h92v6H14z" fill="#dcb878"/><path d="M27 53h9v34h-9zM84 53h9v34h-9z" fill="#c79f5c"/><path d="M48 50h24v18q0 7-12 9-12-2-12-9z" fill="#dcb878"/><circle cx="60" cy="60" r="4" fill="#2a1e10"/><path d="M58 61h4l1.500 9h-7z" fill="#2a1e10"/></svg>`;
const BARBAR = `<svg viewBox="0 0 90 96" aria-hidden="true"><ellipse cx="45" cy="90" rx="34" ry="5" fill="#0006"/><path d="M12 90q0-34 33-34t33 34z" fill="#5d4a3a"/><path d="M12 90q2-30 26-33l7 12 7-12q24 3 26 33z" fill="#8a6b4c"/><path d="M25 36q0-24 20-24t20 24v12q0 26-20 34-20-8-20-34z" fill="#d9a988"/><path d="M25 44q4 8 12 6 8-4 16 0 8 2 12-6v10q0 26-20 34-20-8-20-34z" fill="#b5532c"/><path d="M22 36q-1-30 23-30t23 30q-23-9-46 0z" fill="#7b858c"/><path d="M42 5h6v29h-6z" fill="#aeb6ba"/><path d="M23 26Q6 22 7 3q8 13 21 12zM67 26q17-4 16-23-8 13-21 12z" fill="#efe5db"/><circle cx="37" cy="42" r="2.600" fill="#1d1618"/><circle cx="53" cy="42" r="2.600" fill="#1d1618"/><path d="M31 36l10 3M59 36l-10 3" stroke="#7a3216" stroke-width="3" stroke-linecap="round"/><path d="M38 60q7 4 14 0" stroke="#4a1f10" stroke-width="2.500" fill="none" stroke-linecap="round"/></svg>`;
const MOTH = '<svg viewBox="0 0 40 30"><path d="M20 15Q8-2 2 9q-3 9 16 9zM20 15Q32-2 38 9q3 9-16 9z" fill="#c9bab2"/><path d="M20 16q-9 2-9 9 7 3 9-7 2 10 9 7 0-7-9-9z" fill="#a08f87"/><path d="M20 10v13" stroke="#473a40" stroke-width="3" stroke-linecap="round"/></svg>';
export const DAG = '<svg viewBox="0 0 40 46"><path d="M20 45l5-24H15z" fill="#eee"/><path d="M20 45l5-24h-5z" fill="#aaa6a3"/><path d="M9 17h22v4H9z" fill="#dcb878"/><path d="M17.500 7h5v10h-5z" fill="#7a4a22"/><circle cx="20" cy="5" r="3" fill="#dcb878"/></svg>';
const HEART = 'M20 34Q3 22 4 12 6 3 14 5q5 2 6 7 1-5 6-7 8-2 10 7 1 10-16 22z';
const LAUREL = `<svg viewBox="0 0 120 60" aria-hidden="true">${[1, -1].map(d => `<g transform="translate(60 0) scale(${d} 1)">${[0, 1, 2, 3, 4].map(i => { const a = .25 + i * .5, x = 44 * Math.sin(a), y = 30 + 24 * Math.cos(a); return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="10" ry="4.500" transform="rotate(${(-a * 57 + 25).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${i % 2 ? '#dcb878' : '#efcf92'}"/>`; }).join('')}</g>`).join('')}</svg>`;

export const KESE = '<svg viewBox="0 0 90 80" aria-hidden="true"><ellipse cx="45" cy="74" rx="34" ry="5" fill="#0006"/><path d="M30 22Q4 40 10 62q3 12 35 12t35-12q6-22-20-40z" fill="#7a4a35"/><path d="M30 22Q4 40 10 62q2 8 14 10Q14 46 40 22z" fill="#fff" opacity=".09"/><path d="M26 8q19 8 38 0l-5 15H31z" fill="#93604a"/><path d="M28 20h34v6H28z" fill="#dcb878"/></svg>';
const ALEV = '<svg viewBox="0 0 40 44"><path d="M20 2c10 11 13 18 13 25a13 14 0 01-26 0c0-6 3-8 5-13 2 3 3 5 4 5 1-6 0-10 4-17z" fill="#e8743c"/><path d="M20 19c6 7 7 10 7 13a7 8 0 01-14 0c0-5 5-7 7-13z" fill="#ffd98a"/></svg>';
export const ZARF = '<svg viewBox="0 0 120 84" aria-hidden="true"><path d="M4 8h112v70H4z" fill="#d9c7b2"/><path d="M4 78l44-38h24l44 38z" fill="#efe5db"/><g class="kpk"><path d="M4 8h112L66 50q-6 5-12 0z" fill="#e6d8c7"/><path d="M4 8h112L66 50q-6 5-12 0z" fill="none" stroke="#b9a58f" stroke-width="1.500"/></g><g class="mum"><circle cx="60" cy="46" r="13" fill="#a8372c"/><circle cx="60" cy="46" r="9" fill="none" stroke="#c9584b" stroke-width="2"/><path d="M55 41h10v3h-3.500v8h-3v-8H55z" fill="#f1cfc4"/></g></svg>';
export const HALKA = '<svg viewBox="0 0 90 40" aria-hidden="true"><g id="z1"><rect x="6" y="12" width="40" height="17" rx="8.500" fill="none" stroke="#c99b4f" stroke-width="6"/></g><g id="z2"><rect x="42" y="12" width="40" height="17" rx="8.500" fill="none" stroke="#dcb878" stroke-width="6"/></g></svg>';
export const DEFTER = '<svg viewBox="0 0 90 70" aria-hidden="true"><path d="M4 10q22-8 41 2 19-10 41-2v50q-22-8-41 2-19-10-41-2z" fill="#f6eee4" stroke="#7d3b35" stroke-width="4"/><path d="M45 12v50" stroke="#c9b9aa" stroke-width="2"/><path d="M13 22h22M13 31h22M13 40h14M55 22h22M55 31h22" stroke="#c9b9aa" stroke-width="3"/><path d="M55 42h22" stroke="#a8291a" stroke-width="4"/></svg>';
export const HELM = '<svg viewBox="0 0 90 60" aria-hidden="true"><path d="M20 52q-2-40 25-40t25 40q-25-10-50 0z" fill="#aeb6ba"/><path d="M41 8h8v40h-8z" fill="#e3e7e8"/><path d="M22 34Q4 30 3 4q9 16 24 15zM68 34q18-4 19-30-9 16-24 15z" fill="#efe5db"/></svg>';
/* ---------- yardımcılar ---------- */
let ui = {}, Q = [], cur = null, run = 0, slow = 1; // ui: sayfanın verdikleri (N, chip, tile, V, free, change)
export const setup = o => { ui = o; };
export const over = () => !!cur?.d.ust, on = () => !!cur && !over(), waiting = () => !!cur || Q.length > 0;
const wait = ms => { const r = run; return new Promise((ok, no) => setTimeout(() => r === run ? ok() : no('dur'), ms * slow)); };
const box = e => { const g = $('.game').getBoundingClientRect(), r = e.getBoundingClientRect(); return [r.left - g.left + r.width / 2, r.top - g.top + r.height / 2]; };
// Bir parçayı yay çizerek uçurur. from ve to: öğe ya da [x, y].
export function fly(html, from, to, { ms = 900, delay = 0, arc = 46, cls = 'coin', spin = 0, end = .5 } = {}) {
  const g = $('.game'); if (still.matches || !g || !from || !to) return; const [x, y] = Array.isArray(from) ? from : box(from), [X, Y] = Array.isArray(to) ? to : box(to), e = document.createElement('i'), j = () => (Math.random() - .5) * 14; e.className = 'u ' + cls; e.innerHTML = html; g.append(e);
  const w = e.offsetWidth / 2, h = e.offsetHeight / 2, x0 = x + j(), y0 = y + j() / 2, X1 = X + j(), K = []; for (let i = 0; i <= 10; i++) { const t = i / 10; K.push({ transform: `translate(${x0 + (X1 - x0) * t - w}px,${y0 + (Y - y0) * t - arc * 4 * t * (1 - t) - h}px) rotate(${spin * t}deg) scale(${t < .15 ? .4 + t * 4 : t > .85 ? 1 - (t - .85) / .15 * (1 - end) : 1})`, opacity: t === 0 ? 0 : 1 }); }
  e.animate(K, { duration: ms * slow, delay: delay * slow, easing: 'cubic-bezier(.35,.1,.4,1)', fill: 'backwards' }).finished.catch(() => 0).then(() => e.remove());
}
const an = (e, f, o) => still.matches || !e ? null : e.animate(f, { easing: 'ease-out', ...o, duration: (o?.duration || 500) * slow, delay: (o?.delay || 0) * slow });
export function float(e, t, up) { const g = $('.game'); if (!e || !g) return; const [x, y] = box(e), b = document.createElement('b'); b.className = 'u yaz ' + (up ? 'art' : 'eks'); b.textContent = t; g.append(b); b.style.left = Math.max(4, Math.min(g.clientWidth - b.offsetWidth - 4, x - b.offsetWidth / 2)) + 'px'; b.style.top = y + 6 + 'px';
  b.animate(still.matches ? [{ opacity: 1 }, { opacity: 1 }] : [{ transform: 'translateY(6px) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1, offset: .15 }, { transform: 'translateY(-6px)', opacity: 1, offset: .75 }, { transform: 'translateY(-14px)', opacity: 0 }], { duration: 1700 * slow }).finished.catch(() => 0).then(() => b.remove()); }
const pulse = (e, c) => an(e, [{ boxShadow: `0 0 0 0 ${c}` }, { boxShadow: `0 0 0 9px ${c}00` }], { duration: 700 });
const jump = (e, d = 0) => an(e, [{ transform: 'none' }, { transform: 'scale(1.1,.9)' }, { transform: 'translateY(-7px) scale(.95,1.08)' }, { transform: 'none' }], { duration: 380, delay: d });
const shake = n => an($('#vw'), [0, -n, n, -n / 2, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 300 });
const scene = h => { if ($('#sahne').firstChild) ghost($('#sahne'), { ms: 200, z: over() ? 31 : 8 }); $('#sahne').innerHTML = h; an($('#sahne'), [{ opacity: 0, transform: 'scale(.86)' }, { opacity: 1, transform: 'none' }], { duration: 280 }); };
const say = t => { const e = $('#sahne .soz:last-child'); if (e) { ghost(e, { ms: 160, z: over() ? 32 : 9, to: { transform: 'translateY(-5px)' } }); e.innerHTML = t; an(e, [{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], { duration: 250 }); } };
const lid = x => $('#kapak')?.classList.toggle('acik', x), full = n => { const e = $('#altin'); if (e) e.style.transform = `translateY(${(1 - n) * 30}px)`; };
const chest = t => `<div class="kasa">${CHEST}</div><p class="soz">${t}</p>`, gate = t => `<div class="ikili"><div class="barbar">${BARBAR}</div><div class="kasa">${CHEST}</div></div><p class="soz">${t}</p>`;
const coins = (n, a, b, o = {}) => { for (let k = 0; k < n; k++) fly('', a, b, { ...o, delay: (o.delay || 0) + k * (o.gap || 90) }); };
const col = id => E.P(ui.V(), id)?.color || '#dcb878';
const wob = (e, n = 4) => an(e, [0, -n, n, 0].map(r => ({ transform: `rotate(${r}deg)` })), { duration: 350 });
const mid = () => box(over() ? $('#sahne') : $('#vw')), Ben = id => id === ui.V().me;
const night = async () => { $('#bw').classList.add('gece'); await wait(650); $('#bw').classList.remove('gece'); };
const card = (k, back) => `<div class="kart${back ? ' ters' : ''}"><div class="yuz">${ui.icon(k)}<b>${CARDS[k].n}</b></div><div class="arka">${LAUREL}</div></div>`;
const flip = e => { if (!e) return; e.classList.remove('ters'); an(e, [{ transform: 'rotateY(180deg)' }, { transform: 'rotateY(0) scale(1.12)', offset: .7 }, { transform: 'none' }], { duration: 520 }); };
const nm = id => Ben(id) ? 'Sen' : ui.N(id);
// Hazineden çıkan para; kalanı yalnızca hazineyi görebilen (konsül ve ortağı) okur.
const cikan = n => `<br>Hazineden <b class="no2">−${n}</b>${ui.V().treasury != null ? `, kalan <b>${ui.V().treasury}</b>` : ''}`;
// Her tur dönen sahneler ilk iki turda uzun, sonra kısa.
const kisa = () => ui.V().round > 2;
// Aynı olay herkeste aynı süre oynar: ekrana kimin daha uzun baktığı, kimin yaptığını ele vermesin.
const even = (t0, ms) => wait(Math.max(0, ms - (Date.now() - t0) / slow));
/* ---------- sahneler ---------- */
const S = {
  // Tur başı: herkes şehirlerinden gelir alır. Yalnızca kendi toplamını görürsün.
  async gelir({ round, sum, tax, girdi }) {
    const gt = `Geçen tur hazineye <b class="hit">${girdi} altın</b> girdi`;
    if (kisa()) { const v = ui.V(), L = Object.keys(v.tiles).filter(i => v.tiles[i].o); scene(`<p class="soz buyuk">${round}. tur</p><p class="soz">${gt}</p>`); L.forEach((i, k) => coins(1, ui.tile(i), ui.chip(v.tiles[i].o), { delay: 150 + k * 20, arc: 14, ms: 700 })); await wait(900); if (sum) { float(ui.chip(v.me), '+' + sum, true); pulse(ui.chip(v.me), '#dcb878'); } await wait(1400); return; }
    const v = ui.V(), L = Object.keys(v.tiles).filter(i => v.tiles[i].o); scene(`<p class="soz buyuk">${round}. tur</p><p class="soz">Şehirler gelir getiriyor</p>`); await wait(300);
    L.forEach((i, k) => { jump(ui.tile(i), k * 30); coins(2, ui.tile(i), ui.chip(v.tiles[i].o), { delay: k * 30, gap: 110, arc: 14, ms: 800 }); }); await wait(1000); if (sum) { float(ui.chip(v.me), '+' + sum, true); pulse(ui.chip(v.me), '#dcb878'); } await wait(500); if (tax) { scene(`<div class="kasa">${CHEST}</div><p class="soz">Onda biri devletin: hazineye <b>+${tax}</b></p>`); lid(true); full(.5); E.alive(v).forEach((p, k) => coins(2, ui.chip(p.id), $('.kasa'), { delay: k * 70, gap: 90, ms: 650 })); await wait(1300); if (girdi) { say(gt); await wait(1500); } } else await wait(500);
  },
  async yaklas({ round }) {
    const from = R.crisis - 3, n = R.crisis + 1 - round; scene(`<p class="soz buyuk">${n > 1 ? `${n} tur kaldı` : 'Son hazırlık'}</p><div class="yol"><div class="barbar">${BARBAR}</div><ol>${[0, 1, 2, 3, 4].map(k => `<li class="${from + k <= round ? 'gecti' : ''}">${from + k}</li>`).join('')}</ol></div><p class="soz">${n > 1 ? 'Barbarlar yolda, altın biriktir' : `Gelecek tur haraç: kişi başı <b class="hit">${E.tribute(round + 1)} altın</b>`}</p>`);
    const b = $('.yol .barbar'), at = r => 10 + (r - from) * 20 + '%'; b.style.left = at(round); an(b, [{ left: at(Math.max(from, round - 1)) }, { left: at(round) }], { duration: 700 }); jump($('#harac')); await wait(n > 1 ? 2300 : 2900);
  },
  async harac({ due, aid, tr, L }) {
    scene(gate(`Haraç: kişi başı <b class="hit">${due} altın</b>`)); full(aid ? .9 : 0); an($('.barbar'), [{ transform: 'translateX(-60px)', opacity: 0 }, { transform: 'translateX(6px)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 600 }); await wait(650); shake(4); await wait(900); lid(true); await wait(250);
    if (aid) { say((tr ? `Hazine kişi başı <b class="hit">${aid}</b> ödedi` : 'Hepsini <b class="hit">hazine ödedi</b>') + cikan(aid * L.length)); coins(10, $('.kasa'), $('.barbar'), { gap: 70, arc: 34, ms: 650 }); full(.4); await wait(1900); lid(false); }
    else { an($('.barbar'), [{ transform: 'none' }, { transform: 'translateX(9px) rotate(5deg)', offset: .3 }, { transform: 'translateX(9px) rotate(5deg)', offset: .8 }, { transform: 'none' }], { duration: 1400 }); for (const [d, q] of [[0, '#tc'], [350, '#top']]) fly(MOTH, $('.kasa'), $(q), { cls: 'guve', delay: d, ms: 2000, arc: 60, end: 1 }); say('Hazineden <b class="no2">yardım yok!</b>'); await wait(1600); lid(false); }
    if (tr) { say(`Cebinizden <b class="no2">${tr}</b> çıktı`); L.forEach((id, i) => { coins(2, ui.chip(id), $('.barbar'), { delay: i * 70, gap: 110, arc: 10, ms: 750 }); float(ui.chip(id), '−' + tr); }); await wait(1800); }
  },
  async vergi({ g, L }) {
    const v = ui.V(), is = Object.keys(v.tiles).filter(i => ui.g(i) === g && v.tiles[i].o); scene(chest(`Eyalet Vergisi: <b>${PROV[g].n}</b>`)); full(.35); await wait(350); lid(true); await wait(200);
    is.forEach((i, k) => { pulse(ui.tile(i), '#dcb878'); jump(ui.tile(i), k * 150); coins(4, ui.tile(i), $('.kasa'), { delay: k * 150, ms: 800 }); }); L.forEach(([id, n]) => float(ui.chip(id), '−' + n)); await wait(1200); full(1); jump($('.kasa')); say(`Hazineye <b class="hit">+${L.reduce((a, z) => a + z[1], 0)} altın</b>`); await wait(700); lid(false); await wait(700);
  },
  async dagit({ p, n }) {
    const A = E.alive(ui.V()).map(q => q.id); scene(chest(`${ui.N(p)} hazineyi dağıtıyor`)); full(1); await wait(500); lid(true); await wait(200); A.forEach((id, i) => coins(4, $('.kasa'), ui.chip(id), { delay: i * 35, gap: 120, arc: 20, ms: 800 })); full(.05); await wait(850); A.forEach(id => { float(ui.chip(id), '+' + n, true); pulse(ui.chip(id), '#7fb3a6'); }); say(`Kişi başı <b class="hit">+${n}</b>${cikan(n * A.length)}`); await wait(1300); lid(false); await wait(800);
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
  // Gece kartları. own: bu olayda payım varsa benim gördüğüm; yoksa yok.
  async hirsiz({ to, own }) {
    const t0 = Date.now(), C = ui.chip(to), m = Ben(to);
    if (own && !m) {
      scene(`<div class="cekme"><div class="kese">${KESE}</div></div><p class="soz">Hırsızın ${ui.N(to)} evinde…</p>`); await night(); wob($('.kese'), 7); await wait(350); $('.cekme').insertAdjacentHTML('beforeend', card(own.c, 1)); const c = $('.cekme .kart'); an(c, [{ translate: '0 60px', scale: .4, opacity: 0 }, { translate: '0 0', scale: 1, opacity: 1 }], { duration: 420 }); await wait(650); flip(c); await wait(250); say(`${ui.N(to)} evinden <b class="hit">${CARDS[own.c].n}</b> çaldın`); await wait(1900);
      fly(`<div class="kart kucuk"><div class="yuz">${ui.icon(own.c)}</div></div>`, c, ui.chip(ui.V().me), { cls: 'ucan', ms: 700, end: .7, arc: 20 }); if (c) c.style.visibility = 'hidden'; await wait(600); float(ui.chip(ui.V().me), '+1 kart', true);
    } else if (own) {
      scene(`<div class="cekme">${card(own.c)}</div><p class="soz">Evine biri girdi…</p>`); await night(); const c = $('.cekme .kart'); await wait(400); wob(c, 5); await wait(450); an(c, [{ translate: '0 0', opacity: 1 }, { translate: '0 10px', opacity: 1, offset: .3 }, { translate: '0 -90px', scale: .5, opacity: 0 }], { duration: 650 }); await wait(620); if (c) c.style.opacity = 0; float(C, '−1 kart'); pulse(C, '#ff8a78'); say(`<b class="no2">${CARDS[own.c].n}</b> kartın çalındı`); await wait(1700); say('Kimin yaptığı bilinmiyor');
    } else { scene(`<div class="ikon">${ui.icon('hirsiz')}</div><p class="soz">Gece bitti…</p>`); await night(); await wait(300); float(C, '−1 kart'); pulse(C, '#ff8a78'); wob(C); say(`${ui.N(to)} bir kartını çaldırdı`); await wait(2000); say('Kimin yaptığı bilinmiyor'); }
    await even(t0, 5600);
  },
  async bos({ to, own }) {
    const t0 = Date.now(); scene(`<div class="cekme"><div class="kese">${KESE}</div></div><p class="soz">${own ? `Hırsızın ${ui.N(to)} evinde…` : 'Gece bitti…'}</p>`); await night(); const k = $('.kese'); an(k, [{ transform: 'none' }, { transform: 'rotate(180deg)' }], { duration: 500 }); if (k) k.style.transform = 'rotate(180deg)'; await wait(600); for (const [d, q] of [[0, '#tc'], [250, '#vw']]) fly(MOTH, k, $(q), { cls: 'guve', delay: d, ms: 1600, arc: 60, end: 1 }); say(own ? 'Çalacak kart yoktu, eli boş döndü' : `${ui.N(to)} evinde bir hırsız gezindi, eli boş döndü`); await even(t0, 4000);
  },
  async sabotaj({ to, i, own }) {
    const t0 = Date.now(), t = ui.tile(i), n = T[i].n; scene(`<div class="ikon">${ui.icon('sabotaj')}</div><p class="soz">Gece bitti…</p>`); await night(); fly(ALEV, mid(), t, { cls: 'alev', arc: 30, ms: 700, end: .8 }); await wait(720); t.classList.add('yandi'); shake(4); const f = document.createElement('i'), [x, y] = box(t); f.className = 'u alev yanar'; f.innerHTML = ALEV; $('.game').append(f); f.style.left = x - 14 + 'px'; f.style.top = y - 24 + 'px';
    say(Ben(to) ? `Şehrin yanıyor: ${n}` : `${n} yanıyor`); await wait(1300); say(own ? 'Bu tur geliri yok. Senin işin, kimse bilmiyor.' : 'Bu tur gelir ve vergi yok. Fail meçhul.'); await even(t0, 4600);
  },
  async fitne({ m, own }) {
    const t0 = Date.now(), v = ui.V(); scene(`<div class="bag"><span>${nm(m[0])}</span><svg viewBox="0 0 90 40" aria-hidden="true"><g id="z1"><rect x="6" y="12" width="40" height="17" rx="8.500" fill="none" stroke="#dcb878" stroke-width="6"/></g><g id="z2"><rect x="42" y="12" width="40" height="17" rx="8.500" fill="none" stroke="#dcb878" stroke-width="6"/></g><path id="simsek" d="M50-6L36 18h9l-6 26 17-30h-9z" fill="#ff8a78"/></svg><span>${nm(m[1])}</span></div><p class="soz">Bir fısıltı dolaşıyor…</p>`);
    await wait(900); $('.bag')?.classList.add('koptu'); shake(4); for (const id of m) { wob(ui.chip(id)); pulse(ui.chip(id), '#ff8a78'); } say(`${m.includes(v.me) ? 'Ortaklığın' : 'Ortaklıkları'} bu tur askıda. ${own ? 'Senin işin, kimse bilmiyor.' : 'Fail meçhul.'}`); await even(t0, 3900);
  },
  async hekim({ to }) {
    scene(`<svg class="kalp kirik" viewBox="0 0 40 38"><g id="k1"><path d="${HEART}" fill="#e8604f"/></g><g id="k2"><path d="${HEART}" fill="#e8604f"/></g></svg><p class="soz">Gece kapı çaldı…</p>`); await wait(900); const [x, y] = mid(); fly(ui.icon('hekim'), [x, y - 60], $('.kalp'), { cls: 'mektup', ms: 500, arc: 0 }); await wait(520); $('.kalp')?.classList.remove('kirik'); jump($('.kalp')); pulse(ui.chip(to), '#7fb3a6'); float(ui.chip(to), '+1 kalp', true); say(Ben(to) ? 'Hekim geldi, 1 kalbin iyileşti' : `${ui.N(to)} gece iyileşti`); await wait(2000);
  },
  async kalkan({ to }) {
    scene(`<div class="ikon kocaman">${ui.icon('kalkan')}</div><p class="soz">Karanlıkta hançerler…</p>`); await wait(700); const [x, m] = mid(), y = m - $('#vw').offsetHeight / 2 + 34, k = $('.ikon'); for (const s of [-1, 1]) fly(DAG, [x + s * 60, y], k, { cls: 'hanc', arc: 0, ms: 400, delay: s > 0 ? 150 : 0, end: 1 }); await wait(400); const [kx, ky] = box(k); an(k, [{ transform: 'none' }, { transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 300 }); shake(5);
    if (!still.matches) for (const s of [-1, 1]) { const e = document.createElement('i'); e.className = 'u hanc'; e.innerHTML = DAG; $('.game').append(e); e.style.left = kx - 15 + 'px'; e.style.top = ky - 20 + 'px'; an(e, [{ transform: 'none', opacity: 1 }, { transform: `translate(${s * 70}px,-34px) rotate(${s * 220}deg)`, opacity: 1, offset: .5 }, { transform: `translate(${s * 85}px,60px) rotate(${s * 420}deg)`, opacity: 0 }], { duration: 800, fill: 'forwards' }); }
    say(Ben(to) ? 'Kalkanın seni kurtardı' : `${ui.N(to)} kalkanıyla kurtuldu`); pulse(ui.chip(to), '#dcb878'); await wait(1300); say('Saldıranlar karanlıkta kaçtı'); await wait(1500);
  },
  // Gündüz kartları
  async casus({ to, cash, inf, cards }) {
    scene(`<div class="goz">${ui.icon('casus')}</div><p class="soz">Casusun ${ui.N(to)} peşinde</p>`); an($('.goz'), [{ transform: 'scaleY(.06)' }, { transform: 'scaleY(.06)', offset: .4 }, { transform: 'scaleY(1.1)', offset: .8 }, { transform: 'none' }], { duration: 800 }); await wait(1100);
    scene(`<div class="el${cards.length > 2 ? ' cok' : ''}">${cards.map(k => card(k, 1)).join('') || '<p class="soz">Elinde kart yok</p>'}</div><p class="soz">${ui.N(to)}: <b class="hit">${cash} altın, ${inf} nüfuz</b></p>`); await wait(400); for (const c of $$('.el .kart')) { flip(c); await wait(350); } await wait(3200);
  },
  async casusoy({ to, v, x }) {
    const w = v == null ? 'Çekimser' : v ? 'Evet' : 'Hayır'; scene(`<div class="goz">${ui.icon('casus')}</div><p class="soz">Casusun ${ui.N(to)} peşinde</p>`); an($('.goz'), [-10, 10, 0].map(q => ({ transform: `translateX(${q}px)` })), { duration: 700 }); await wait(1000);
    scene(`<div class="pusula ters"><span class="yuz"><b class="${v ? 'evet' : ''}">${w}</b>${x} nüfuz</span><span class="arka">Oy</span></div><p class="soz">${ui.N(to)} ne yazdı?</p>`); await wait(450); flip($('.pusula')); await wait(350); say(`${ui.N(to)}: <b class="hit">${w}</b>, ${x} nüfuz`); await wait(2200);
  },
  async santaj({ p, to, n }) {
    scene(`<div class="ikon">${ui.icon('santaj')}</div><p class="soz">${Ben(p) ? `${ui.N(to)} için bir mektup yazdın` : Ben(to) ? `${ui.N(p)} sana bir mektup yolladı` : `${ui.N(p)}, ${ui.N(to)} için bir mektup yazdı`}</p>`); await wait(1000); const k = $('.ikon'); if (k) k.style.visibility = 'hidden'; const a = ui.chip(p), b = ui.chip(to); fly(ui.icon('santaj'), mid(), b, { cls: 'mektup', ms: 700, end: .8, arc: 20 }); await wait(720); wob(b); float(b, '−' + n); coins(7, b, a, { gap: 80, arc: 16, ms: 800 }); say(`Şantaj: ${n} altın`); await wait(950); float(a, '+' + n, true); pulse(a, '#dcb878'); await wait(1300);
  },
  // Senato: seçim, kürsüdeki yasa ve oy sayımı. Kimin ne oy verdiği görünmez: pusulalar kapalı uçar.
  async konsul({ p, n, vekil }) {
    scene(`<div class="celenk">${LAUREL}</div><p class="soz buyuk">${Ben(p) ? 'Konsül sensin' : ui.N(p)}</p><p class="soz">${vekil ? 'Konsül öldü, yerine geçti' : n ? `${n} oyla konsül seçildi` : 'Yeni konsül'}</p>`); an($('.celenk'), [{ transform: 'translateY(-60px) scale(1.5)', opacity: 0 }, { transform: 'none', opacity: 1, offset: .75 }, { transform: 'scale(1.08,.92)', opacity: 1, offset: .85 }, { transform: 'none' }], { duration: 650 });
    await wait(650); pulse(ui.chip(p), '#dcb878'); jump(ui.chip(p)); await wait(1100); say(Ben(p) ? 'Hazine ve kürsü iki tur senin' : 'Hazinenin anahtarı artık onda'); await wait(1700);
  },
  async yasa({ p, law }) {
    const v = ui.V(), t = ui.law(law); scene(`<p class="soz">${Ben(p) ? 'Yasanı okuyorsun' : `Konsül ${ui.N(p)} kürsüde`}</p><div class="ferman tomar"><b>${t.n}</b><p>${t.d}</p></div><p class="soz">Oylama başlıyor</p>`); an($('.tomar'), [{ clipPath: 'inset(0 0 100% 0)', transform: 'translateY(-14px)' }, { clipPath: 'inset(0 0 -20% 0)', transform: 'none' }], { duration: kisa() ? 450 : 700 }); wob(ui.chip(p)); await wait(kisa() ? 500 : 900); if (t.me) say(t.me); await wait(kisa() ? 1900 : 2600);
  },
  async sayim({ y, n, c, law }) {
    const hz = kisa() && Math.abs(y - n) > 1; // başa baş oylama her zaman ağır sayılır
    const L = E.alive(ui.V()), K = Math.max(y, n, 1), cz = t => { const a = $('#oyE'), b = $('#oyH'); if (!a) return; a.firstChild.textContent = Math.round(y * t); b.firstChild.textContent = Math.round(n * t); a.lastChild.style.height = 8 + 58 * y * t / K + 'px'; b.lastChild.style.height = 8 + 58 * n * t / K + 'px'; };
    $('.game').classList.add('sir'); scene(`<p class="soz">Oylar sayılıyor…</p><div class="terazi"><div id="oyH" class="hayir"><b>0</b><i></i></div><div class="sandik"></div><div id="oyE" class="evet"><b>0</b><i></i></div></div><p class="soz">Hayır mı, Evet mi?</p>`); cz(0);
    L.forEach((p, k) => fly('', ui.chip(p.id), $('.sandik'), { cls: 'pus', delay: k * (hz ? 45 : 90), ms: hz ? 500 : 650, arc: 24, end: .8 })); await wait(hz ? 550 + L.length * 45 : 750 + L.length * 90); wob($('.sandik'), 5); await wait(hz ? 120 : 300);
    if (still.matches) cz(1); else for (let k = 1; k <= 8; k++) { cz(k / 8); await wait(hz ? 45 : 95); } await wait(250); const ok = y > n, T0 = $('.terazi'); if (T0) T0.insertAdjacentHTML('beforeend', `<span class="muhur gor ${ok ? 'gecti' : ''}">${ok ? 'GEÇTİ' : 'KALDI'}</span>`); an($('.gor'), [{ transform: 'rotate(-10deg) scale(3)', opacity: 0 }, { transform: 'rotate(-10deg) scale(.92)', opacity: 1, offset: .75 }, { transform: 'rotate(-10deg)', opacity: 1 }], { duration: 320 }); await wait(260); an($('#sahne'), [0, -6, 6, -3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 300 });
    say(y === n ? 'Eşitlik: yasa geçmedi' : ok ? `Yasa geçti: ${y} Evet, ${n} Hayır` : `Yasa kaldı: ${n} Hayır, ${y} Evet`); if (!E.P(ui.V(), c)?.dead) float(ui.chip(c), ok ? '+2 itibar' : '−1 itibar', ok);
    // Yasanın sana etkisi burada söylenir: sahneden sonra aynı sonuç bir daha gösterilmez.
    if (ok && law) { await wait(200); const t = ui.law(law), e = document.createElement('p'); e.className = 'etki'; e.innerHTML = `<b>${t.n}</b>${t.me ? `<br>${t.me}` : ''}`; const w = $('#sahne'), h = w.offsetHeight; w.append(e); an(e, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300 }); const d = (w.offsetHeight - h) / 2; an($('.terazi'), [{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 300 }); await wait(hz ? 1800 : 2100); } else await wait(1600);
  },
  async veto({ law, y, n, own }) {
    const t0 = Date.now(); scene(`<div class="ferman"><b>${LAWS[law].n}</b><i></i><i></i><i></i><span class="muhur">VETO</span></div><p class="soz">Yasa geçti: ${y} Evet, ${n} Hayır</p>`); await wait(1100); const m = $('.muhur'); if (m) m.style.opacity = 1; an(m, [{ transform: 'rotate(-14deg) scale(3)', opacity: 0 }, { transform: 'rotate(-14deg) scale(.92)', opacity: 1, offset: .75 }, { transform: 'rotate(-14deg)', opacity: 1 }], { duration: 320 }); await wait(260); shake(7); say(own ? 'Mührü sen bastın, kimse bilmiyor' : 'Yasa iptal. Kimin bastığı bilinmiyor.'); await even(t0, 3700);
  },
  async mimar({ p, i }) {
    const t = ui.tile(i), n = T[i].n; scene(`<div class="ikon">${ui.icon('mimar')}</div><p class="soz">${Ben(p) ? `${n} için mimar tuttun` : `${ui.N(p)}, ${n} için mimar tuttu`}</p>`); jump($('.ikon')); await wait(900); for (let k = 0; k < 5; k++) fly('', mid(), t, { cls: 'tas', delay: k * 110, ms: 600, arc: 30, end: 1 }); await wait(700); t.classList.add('zafer'); for (let k = 0; k < 3; k++) jump(t, k * 240); say(`${n} gelişti, vergisi arttı`); await wait(1700);
  },
  async hatip({ p, own }) {
    const c = ui.chip(p); scene(`<div class="ikon">${ui.icon('hatip')}</div><p class="soz">${Ben(p) ? 'Forum’da konuşuyorsun' : `${ui.N(p)} Forum’da konuşuyor`}</p>`); for (let k = 0; k < 3; k++) an($('.ikon'), [{ transform: 'none' }, { transform: 'scale(1.12) rotate(-4deg)' }, { transform: 'none' }], { duration: 360, delay: k * 380 }); await wait(1200); if (own) { float(c, '+2 nüfuz', true); pulse(c, '#dcb878'); } say(own ? 'Herkes alkışladı: <b class="hit">+2 nüfuz</b>' : 'Üç saat sürdü. Herkes alkışladı.'); await wait(1500);
  },
  // Pazarlık: anlaşma olunca iki taraf ayrıntısıyla görür (is yoksa), masanın kalanı yalnızca açık olanı.
  async anlas({ o, a, b, give, get, x, cash, n, is }) {
    const v = ui.V(), me = v.me, A = ui.chip(a), B = ui.chip(b), in_ = a === me || b === me, q = ui.N(a === me ? b : a), akit = (f, t, c = 6) => coins(c, f, t, { gap: 80, arc: 18, ms: 800 });
    if (o === 'trade') {
      const al = a === me ? get : give, ver = a === me ? give : get, L = in_ ? [...give.tiles, ...get.tiles] : is, Q = a === me ? B : A;
      scene(in_ ? `<div class="iki2"><p>Aldın<b>${E.sideText(al)}</b></p><p>Verdin<b>${E.sideText(ver)}</b></p></div><p class="soz">${q} ile anlaştın</p>` : `<p class="soz buyuk">${L.map(i => T[i].n).join(', ')}</p><p class="soz">${nm(a)} ile ${nm(b)} anlaştı</p>`); await wait(450);
      L.forEach(i => { ui.tile(i).classList.add('zafer'); jump(ui.tile(i)); }); if (in_) { const s = z => z.cash || z.inf || z.tiles.length || z.cards.length; if (s(al)) akit(Q, ui.chip(me), al.cash ? 6 : 2); if (s(ver)) akit(ui.chip(me), Q, ver.cash ? 6 : 2); } else { wob(A); wob(B); await wait(700); say('Şehir el değiştirdi, karşılığı gizli'); } await wait(2600);
    } else if (o === 'pact') {
      scene(`<div class="bag2 ayri"><span>${nm(a)}</span>${HALKA}<span>${nm(b)}</span></div><p class="soz">El sıkışılıyor…</p>`); await wait(600); $('.bag2')?.classList.remove('ayri'); await wait(300); shake(3); for (const c of [A, B]) { pulse(c, '#dcb878'); jump(c); } say(in_ ? `${q} artık ortağın: vergi yok, kasa ortak` : `${nm(a)} ile ${nm(b)} ortak oldu`); await wait(2300);
    } else if (o === 'plot') {
      scene(`<div class="capraz">${DAG}${DAG}</div><p class="soz">Bu gece ${q} ile: ${ui.N(x)}</p>`); const [p, r] = $('.capraz').children; an(p, [{ translate: '-70px -30px', opacity: 0 }, { translate: '0', opacity: 1 }], { duration: 300 }); an(r, [{ translate: '70px -30px', opacity: 0 }, { translate: '0', opacity: 1 }], { duration: 300, delay: 100 }); await wait(1900); say(`${q} sözünde durur mu, gece belli olur`); await wait(1900);
    } else if (o === 'oy') {
      scene(`<div class="muhurlu"><span class="pusula2">OY<b>${x === 'evet' ? 'Evet' : x === 'hayir' ? 'Hayır' : ui.N(x)}</b></span><i class="mum2"></i></div><p class="soz">${b === me ? `${q} için söz verdin` : `${q} sana söz verdi`}</p>`); an($('.mum2'), [{ transform: 'scale(3)', opacity: 0 }, { transform: 'scale(.9)', opacity: 1, offset: .75 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: 300 }); await wait(700); if (cash) { akit(A, B, 5); await wait(800); float(B, '+' + cash, true); float(A, '−' + cash); } await wait(1800);
    } else if (o === 'split') {
      scene(`<div class="kese">${KESE}</div><p class="soz">${in_ ? 'Ortak kasa bölünüyor' : `${nm(a)} ile ${nm(b)} kasayı bölüşüyor`}</p>`); wob($('.kese'), 7); await wait(500); for (const c of [A, B]) akit($('.kese'), c); await wait(950); if (in_) for (const c of [A, B]) float(c, '+' + n, true); say(in_ ? `${q} ile ortaklığın bitti` : 'Ortaklıkları bitti'); await wait(1800);
    } else {
      scene(`<div class="dft">${DEFTER}</div><p class="soz">${b === me ? 'Sus payını ödüyorsun' : `${q} sus payını ödüyor`}</p>`); akit(B, A, 7); await wait(950); float(B, '−' + get.cash); float(A, '+' + get.cash, true); an($('.dft'), [{ transform: 'none' }, { transform: 'scaleX(.08)' }], { duration: 350 }); await wait(340); if ($('.dft')) $('.dft').style.transform = 'scaleX(.08)'; say('Defter kapandı, bu iş aranızda'); await wait(1800);
    }
  },
  // İhanetler: ortak kasasını kaçıran, pusuya düşen ve defterde yakalanan.
  async kacan({ a, b, n }) {
    scene(`<div class="bag2 kacis"><span>${nm(a)}</span>${HALKA}<span>${nm(b)}</span></div><div class="kese dar">${KESE}</div><p class="soz">Ortak kasa bu gece…</p>`); await night(); wob($('.kese'), 7); await wait(700); $('.bag2')?.classList.add('koptu'); shake(6); navigator.vibrate?.(60); wob(ui.chip(b)); pulse(ui.chip(b), '#ff8a78'); await wait(350);
    const k = $('.kese'); fly(KESE, k, ui.chip(a), { cls: 'kacankese', ms: 850, arc: 40, end: .5 }); if (k) k.style.visibility = 'hidden'; say(!n ? `${Ben(a) ? 'Ortaklığı bozdun' : Ben(b) ? `${ui.N(a)} seni sattı` : `${ui.N(a)} ortağını sattı`}, ama kasa boştu` : Ben(a) ? `Kasayı kaçırdın: <b class="hit">${n} altın</b>` : Ben(b) ? `${ui.N(a)} seni sattı, <b class="no2">${n} altınla</b> kaçtı` : `${ui.N(a)} ortağını sattı, <b class="no2">${n} altınla</b> kaçtı`); await wait(850); if (n) float(ui.chip(a), '+' + n, true); await wait(1700);
  },
  async pusu({ to }) {
    scene(`<div class="pusu"><i>${ALEV}</i><span>${DAG}</span><i>${ALEV}</i></div><p class="soz">Biri konuştu…</p>`); const [x, d, y] = $('.pusu').children; an(d, [{ transform: 'translateY(-50px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 500 }); for (const [e, s] of [[x, -1], [y, 1]]) { e.style.opacity = 0; an(e, [{ opacity: 0, transform: `translateX(${s * 40}px)` }, { opacity: 1, transform: 'none' }], { duration: 350, delay: 750 }); } await wait(1100); for (const e of [x, y]) if (e) e.style.opacity = 1; shake(5);
    if (d) d.style.transform = 'rotate(100deg) translateX(14px)'; an(d, [{ transform: 'none' }, { transform: 'rotate(100deg) translateX(14px)' }], { duration: 350 }); say(Ben(to) ? 'Pusuya düştün' : `${ui.N(to)} pusuya düştü`); float(ui.chip(to), '−2 itibar'); wob(ui.chip(to)); await wait(1900);
  },
  async ifsa({ p, c, n }) {
    scene(`<div class="dft buyuk2">${DEFTER}</div><p class="soz">${Ben(c) ? 'Defteri açıyorsun' : `Konsül ${ui.N(c)} defteri açtı`}</p>`); an($('.dft'), [{ transform: 'scaleX(.08)' }, { transform: 'scaleX(1.08)', offset: .8 }, { transform: 'none' }], { duration: 650 }); await wait(1000); shake(6); const a = ui.chip(p); wob(a, 6); pulse(a, '#ff8a78'); say(Ben(p) ? `Yakalandın: <b class="no2">${n} altın</b> çalmıştın` : `${ui.N(p)} <b class="no2">${n} altın</b> çalmış!`); coins(5, a, $('.dft'), { gap: 90, arc: 18, ms: 800 }); float(a, '−2 itibar'); await wait(900); float(ui.chip(c), '+1 itibar', true); await wait(1500);
  },
  async ret({ to, why }) {
    fly(ZARF, ui.chip(to), mid(), { cls: 'mini', ms: 550, end: 1.4, arc: 20 }); wob(ui.chip(to)); await wait(550); scene(`<div class="iade"><div>${ZARF}</div><div>${ZARF}</div></div><p class="soz">${ui.N(to)} teklifini reddetti</p>${why ? `<p class="soz mut">“${why.replace(/[&<>"']/g, '')}”</p>` : ''}`); shake(4); const [a, b] = $('.iade').children; a.style.transform = 'translate(-9px,3px) rotate(-9deg)'; b.style.transform = 'translate(9px,5px) rotate(9deg)'; for (const e of [a, b]) an(e, [{ transform: 'none' }, { transform: e.style.transform }], { duration: 300 }); await wait(why ? 2300 : 1700);
  },
  async son({ p }) {
    $('#bw').classList.add('son'); scene(`<div class="celenk">${LAUREL}</div><p class="soz buyuk">Son Tur</p><p class="soz">${ui.N(p)} bu geceyi atlatırsa Sezar</p>`); const c = ui.chip(p); fly('<svg viewBox="0 0 48 30"><path d="M4 26 2 6l11 9L24 2l11 13 11-9-2 20z" fill="#dcb878"/></svg>', $('.celenk'), c, { cls: 'tac', delay: 500, ms: 900, end: 1, arc: 30 }); await wait(1400); pulse(c, '#dcb878'); jump(c); await wait(1500);
  },
  async dolar() {
    const v = ui.V(), a = ui.chip(v.me), T = q => [$(q)]; scene(chest('Hazine nasıl dolar?')); full(0); await wait(900); lid(true); await wait(300); let n = 0;
    for (const [L, t] of [[[ui.tile(1), ui.tile(3), ui.tile(4)], `Tur gelirinin <b class="hit">%${R.tax * 100}</b>’u`], [[a], `Ödenen şehir vergisinin <b class="hit">%${R.tax * 100}</b>’u`], [[ui.tile(1), ui.tile(3), ui.tile(4)], `Bankadan alınan mülkün <b class="hit">%${R.cut * 100}</b>’si`], [[a], 'Satın alınan nüfuz: <b class="hit">150</b>'], [[a], 'Yakalanan hırsızın geri ödediği'], [T('.t.tapinak'), 'Tapınak’a bağış: <b class="hit">200</b>'], [T('.t.arena'), 'Arena’da oyun: <b class="hit">100</b>'], [[ui.tile(33), ui.tile(36), ui.tile(39)], 'Eyalet Vergisi: şehir başı <b class="hit">75</b>']]) { say(t); L.forEach(e => { pulse(e, '#dcb878'); jump(e); coins(6 / L.length, e, $('.kasa'), { delay: 150, gap: 85, ms: 800, arc: 24 }); }); await wait(1050); full(++n / 8); jump($('.kasa')); await wait(1000); }
    lid(false); await wait(400);
  },
};
/* ---------- sıra ---------- */
function clean() { if ($('.game')?.classList.contains('sir')) { $('.game').classList.remove('sir'); enter($('#act')); } $$('.game>.u').forEach(e => away(e)); const s = $('#sahne'); if (s) { if (s.firstChild) ghost(s, { ms: 260, z: s.classList.contains('ust') ? 31 : 8, to: { transform: 'scale(.96)' } }); s.innerHTML = ''; if (s.classList.contains('ust')) { s.classList.remove('ust'); $('#vw').append(s); } } $('#bw')?.classList.remove('oyn', 'gece', 'son'); $$('.zafer,.yandi').forEach(e => e.classList.remove('zafer', 'yandi')); }
export function add(k, d = {}, then) { Q.push({ k, d, then, at: Date.now() }); pump(); }
let pumpT;
function pump() {
  clearTimeout(pumpT); if (cur || !Q.length) return; const x = Q[0]; if (!x.then && Date.now() - x.at > 30000) { Q.shift(); return pump(); }
  if (document.hidden && x.then) { Q.shift(); x.then(); return pump(); } if (!ui.free(x) || document.hidden) { pumpT = setTimeout(pump, 150); return; }
  Q.shift(); cur = x; run++; slow = ui.speed() * (x.d.hiz || 1); clean(); if (x.d.ust) { $('#sahne').classList.add('ust'); $('.game').append($('#sahne')); $('#perde')?.classList.add('on'); } else $('#bw').classList.add('oyn'); ui.change(); if (!x.d.ust) $('#bw').classList.add('oyn'); S[x.k](x.d).catch(e => { if (e !== 'dur') console.error(e); }).then(() => { if (cur === x) stop(); });
}
// Oynayan sahneyi bitirir; bekleyenler sırayla sürer. all: hepsini at.
export function stop(all) { const x = cur; cur = null; run++; clean(); const rest = all ? Q : []; if (all) Q = []; if (x) ui.change(); x?.then?.(); rest.forEach(q => q.then?.()); if (!all) pumpT = setTimeout(pump, 120); }
export const next = () => !!Q.length && !Q[0].d.ust;
export const pending = () => !!cur?.then || Q.some(q => q.then);
// Mülk alımı, bağış ya da geri ödeme: altının bir kısmı küçük bir sandığa akar.
export function pay(from, n) { const w = $('#vw'); if (!w || !from || cur || $('#sahne.ust') || w.closest('.flat') || still.matches) return; $('#mini')?.remove(); const e = document.createElement('div'); e.id = 'mini'; e.innerHTML = CHEST.replace(/ id="\w+"/g, '') + (n ? `<b>+${n}</b>` : ''); w.append(e); $('#bw').classList.add('minik'); coins(Math.min(6, 2 + (n || 160) / 40 | 0), from, e, { delay: 200, gap: 80, ms: 750, arc: 20 }); an(e, [{ opacity: 0, transform: 'translateX(-50%) scale(.7)' }, { opacity: 1, transform: 'translateX(-50%)' }], { duration: 250 }); an(e.firstChild, [{ transform: 'none' }, { transform: 'scale(1.12,.9)' }, { transform: 'none' }], { duration: 300, delay: 950 }); setTimeout(() => { if (!still.matches) e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }); }, 1740 * slow); setTimeout(() => { e.remove(); if (!$('#mini')) $('#bw')?.classList.remove('minik'); }, 2000 * slow); }
