import { T, PROV, CARDS, LAWS, GOALS, R } from './data.js';
import * as E from './engine.js';
import { G, host, join, resume, close, send, saved, lastName, takeSeat, busy, lock } from './game.js';
const $ = q => document.querySelector(q), esc = x => String(x ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const svg = (b, v = '0 0 24 24') => `<svg viewBox="${v}" aria-hidden="true">${b}</svg>`;
/* ---------- çizimler ---------- */
const IC = {
  forum: '<path d="M12 2l10 6H2zM4 10h3v9H4zM10.500 10h3v9h-3zM17 10h3v9h-3zM2 20h20v2H2z" fill="#74191a"/>', surgun: '<path d="M3 15h18l-3 6H6zM11 2h2v12h-2zM13 3l7 9h-7z" fill="#1c5d9f"/>',
  tapinak: '<path d="M5 13h14l-3 5v3H8v-3z" fill="#8a6410"/><path d="M12 1c5 6 4 9 0 11-4-2-4-5 0-11z" fill="#d9481c"/>', arena: '<path d="M2 6h20v15H2z" fill="#8a6410"/><path d="M4 21v-5a2 2 0 014 0v5zM10 21v-5a2 2 0 014 0v5zM16 21v-5a2 2 0 014 0v5zM5 8h2v3H5zM11 8h2v3h-2zM17 8h2v3h-2z" fill="#fff"/>',
  E: '<path d="M12 2l3 11H9zM7 13h10v2.500H7zM10.700 15.500h2.600V22h-2.600z" fill="#74191a"/>', O: '<path d="M13 2L5 14h6l-1 8 9-13h-6z" fill="#c98a0c"/>', port: '<path d="M11 6h2v13h-2zM7 9h10v2H7zM4 13h3c0 4 2 5 5 6 3-1 5-2 5-6h3c0 6-4 9-8 10-4-1-8-4-8-10z" fill="#17415f"/><circle cx="12" cy="4" r="2.500" fill="none" stroke="#17415f" stroke-width="1.800"/>',
};
const V40 = '0 0 40 44', CI = {
  hancer: '<path d="M20 1l5 24H15z" fill="#eee"/><path d="M20 1l5 24h-5z" fill="#aaa6a3"/><path d="M9 25h22v4H9z" fill="#f0b63a"/><path d="M17.500 29h5v10h-5z" fill="#7a4a22"/><circle cx="20" cy="41" r="3" fill="#f0b63a"/>',
  casus: '<path d="M3 22q17-20 34 0-17 20-34 0z" fill="#fff"/><circle cx="20" cy="22" r="8" fill="#2c8fe0"/><circle cx="20" cy="22" r="3.500" fill="#160b0c"/>',
  iftira: '<path d="M5 6h30v22H20l-9 9v-9H5z" fill="#fff"/><path d="M18 10h4v9h-4zM18 21h4v4h-4z" fill="#c2331f"/>',
  sabotaj: '<path d="M20 3c10 11 12 17 12 24a12 13 0 01-24 0c0-5 3-7 5-12 2 3 3 4 4 4 1-5 0-9 3-16z" fill="#f0762a"/><path d="M20 21c5 6 6 8 6 11a6 7 0 01-12 0c0-4 4-6 6-11z" fill="#ffd976"/>',
  veto: '<circle cx="20" cy="22" r="17" fill="#c2331f"/><path d="M8 18h24v8H8z" fill="#fff"/>', cifte: '<path d="M4 14h18v24H4z" fill="#d8cfc4"/><path d="M17 5h19v26H17z" fill="#fff"/><path d="M20 18l5 6 9-12-3-2-6 8-3-3z" fill="#2f8f46"/>',
  kalkan: '<path d="M20 2l16 6c0 18-5 28-16 34C9 36 4 26 4 8z" fill="#f0b63a"/><path d="M20 2l16 6c0 18-5 28-16 34z" fill="#c98a0c"/><path d="M17 10h6v24h-6zM10 17h20v6H10z" fill="#74191a"/>',
  hirsiz: '<path d="M4 15q16-9 32 0v9q-7 8-14 1h-4q-7 7-14-1z" fill="#fff"/><path d="M9 18l8 2q-3 5-8-2zM31 18l-8 2q3 5 8-2z" fill="#160b0c"/>',
};
const pawn = c => svg(`<ellipse cx="20" cy="47" rx="15" ry="4" fill="#0005"/><path d="M6 46q1-14 14-14t14 14z" fill="${c}"/><path d="M20 32q13 0 14 14H20z" fill="#0003"/><path d="M10 14q0-9 10-9t10 9v13q-3 6-10 6t-10-6z" fill="${c}" stroke="#fff" stroke-width="2"/><path d="M14 17h12v4h-4v9h-4v-9h-4z" fill="#160b0c"/><path d="M5 11Q8-3 22-2q12 1 14 14-6-8-16-8T5 11z" fill="#74191a" stroke="#fff" stroke-width="1.500"/>`, '0 -4 40 56');
const art = n => svg(`<defs><linearGradient id="k${+n}" x2="0" y2="1"><stop stop-color="${n ? '#141b3d' : '#e8894a'}"/><stop offset="1" stop-color="${n ? '#47407a' : '#f8d79c'}"/></linearGradient></defs><path fill="url(#k${+n})" d="M0 0h280v280H0z"/><circle cx="206" cy="${n ? 48 : 78}" r="${n ? 20 : 30}" fill="#fff0c4"/><path d="M0 168q60-46 120-16t160-22v150H0z" fill="${n ? '#353064' : '#d98f62'}"/><path d="M0 196q80-30 160-8t120-10v110H0z" fill="${n ? '#25224c' : '#b5603f'}"/><path d="M40 118L140 62l100 56z" fill="${n ? '#a9a6c4' : '#fbf8f3'}"/><path d="M62 112l78-40 78 40z" fill="${n ? '#5c2a4a' : '#b5423a'}"/><path d="M44 118h192v12H44z" fill="${n ? '#8f8cb0' : '#efe8e0'}"/><path d="M52 130h176v78H52z" fill="${n ? '#e0a13a' : '#7c3a33'}"/>${[56, 92, 128, 164, 200].map(x => `<path d="M${x} 130h24v78h-24z" fill="${n ? '#a9a6c4' : '#fbf8f3'}"/><path d="M${x + 15} 130h9v78h-9z" fill="${n ? '#7a779c' : '#cfc3b9'}"/>`).join('')}<path d="M40 208h200v9H40z" fill="${n ? '#a9a6c4' : '#fbf8f3'}"/><path d="M28 217h224v9H28z" fill="${n ? '#8f8cb0' : '#e3dad1'}"/><path d="M16 226h248v60H16z" fill="${n ? '#5f5c84' : '#c9bdb2'}"/>`, '0 0 280 280');
const die = n => svg('<rect x="2" y="2" width="44" height="44" rx="9" fill="#fff" stroke="#241314" stroke-width="2"/>' + ({ 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] })[n].map(i => `<circle cx="${13 + i % 3 * 11}" cy="${13 + (i / 3 | 0) * 11}" r="4.200" fill="#74191a"/>`).join(''), '0 0 48 48');
/* ---------- arayüz durumu ---------- */
let U = {}, sheet = null, D = null, key = '', pos = {}, anim, zoom = false, focus = null, booted = false, seenIds = {}, capMsg = '', err = '';
const V = () => G.view, me = () => E.P(V(), V().me), N = id => esc(E.P(V(), id)?.name), foes = () => E.alive(V()).filter(p => p.id !== V().me);
const btn = (d, t, c = '', x = '') => `<button data-a='${esc(JSON.stringify(d))}' class="${c}" ${x}>${t}</button>`;
const act = (a, t, c, dis) => btn({ s: a }, t, c, dis ? 'disabled' : ''), set = (o, t, on, c = '') => btn({ u: o }, t, c + (on ? ' sel' : ''), `aria-pressed="${!!on}"`);
const toast = (t, e) => { const d = document.createElement('div'); d.textContent = t; if (e) d.className = 'err'; $('#toasts').append(d); while ($('#toasts').children.length > 3) $('#toasts').firstChild.remove(); setTimeout(() => d.remove(), 4200); };
const step = (l, k, v, max, by = 1) => `<div class="step"><span>${l}</span>${btn({ u: { [k]: Math.max(0, v - by) } }, '−', '', v <= 0 ? 'disabled aria-label="azalt"' : 'aria-label="azalt"')}<b>${v}</b>${btn({ u: { [k]: Math.min(max, v + by) } }, '+', '', v >= max ? 'disabled aria-label="artır"' : 'aria-label="artır"')}</div>`;
const put = (q, h) => { const e = $(q); if (e && e._h !== h) { e.innerHTML = h; e._h = h; } };
const pick = (list, k) => `<div class="chips">${list.map(p => set({ [k]: p.id }, esc(p.name), U[k] === p.id, 'pc').replace('<button', `<button style="--c:${p.color}"`)).join('')}</div>`;
const tileChip = (i, k, on) => btn({ tog: [k, i] }, esc(T[i].n) + (V().tiles[i].l ? ` (${V().tiles[i].l}. seviye)` : ''), 'pc' + (on ? ' sel' : ''), `style="--c:${PROV[T[i].g]?.c || '#17415f'}"`);
/* ---------- ekranlar ---------- */
function render() {
  if (!G.ses) return home(); const v = V();
  if (!v) return shell('wait', `<div class="home"><h1>Senato</h1><div class="panel"><h2>${G.waiting ? 'Masaya bağlanılıyor' : 'Masa bulunamadı'}</h2><p>${G.waiting ? `Kod: ${esc(G.ses.code)}. Masayı kuranın oyunu açık olmalı.` : 'Kodu ve masayı kuranın sayfasının açık olduğunu kontrol et.'}</p>${btn({ f: 'exit' }, 'Geri dön')}</div></div>`);
  if (v.phase === 'lobby') return lobby(v); if (v.phase === 'end') return finish(v); game(v);
}
function shell(k, h) { if (key !== k || $('#app')._s !== h) { $('#app').innerHTML = h; $('#app')._s = h; key = k; } }
function home() {
  if (key === 'home') { const e = $('#err'); if (e) { e.textContent = err; e.hidden = !err; } return; }
  const c = location.hash.slice(1).toUpperCase(), s = saved(); shell('home', `<div class="home"><div class="art">${art(false).replace('<svg', '<svg preserveAspectRatio="xMidYMid slice"')}</div><div><h1>Senato</h1><p>Şehirleri al, yasaları geçir, sırtını kolla. 3-4 kişi, herkes kendi telefonundan.</p></div>
  ${s ? btn({ f: 'resume' }, `Oyuna dön (${esc(s.code)})`, 'y') : ''}<div class="panel"><div><label for="ad">Adın</label><input id="ad" maxlength="12" autocomplete="off" value="${esc(lastName())}"></div>
  <div><label for="kod">Masa kodu</label><input id="kod" maxlength="5" autocapitalize="characters" autocomplete="off" value="${esc(/^[A-Z0-9]{5}$/.test(c) ? c : '')}"></div><p id="err" class="warn" role="alert" hidden></p>
  ${btn({ f: 'join' }, 'Masaya katıl', 'b')}${btn({ f: 'host' }, 'Yeni masa kur', 'r')}${btn({ f: 'rules' }, 'Nasıl oynanır?')}</div></div>`);
}
const link = () => location.origin + location.pathname + location.search + '#' + G.ses.code;
function qr() { const q = window.qrcode(0, 'M'); q.addData(link()); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
function lobby(v) {
  const h = v.me === v.hostPid;
  shell('lobby', `<div class="home"><h1 style="font-size:36px">Senato</h1><div class="panel"><div class="row" style="align-items:center"><div><p>Masa kodu</p><div class="code">${esc(G.ses.code)}</div><p class="mut">${G.up ? 'Arkadaşların QR’ı okutsun ya da kodu girsin.' : 'İnternete bağlanılıyor…'}</p></div><div class="qr">${qr()}</div></div>${btn({ f: 'share' }, 'Bağlantıyı paylaş', 'b')}</div>
  <div class="panel"><h2>Oyuncular (${v.players.length}/4)</h2>${v.players.map(p => `<div class="seat">${pawn(p.color)}<span><b>${esc(p.name)}</b>${p.id === v.hostPid ? ' masayı kurdu' : p.bot ? ' bot' : p.online ? '' : ' bağlantısı koptu'}</span>${h && p.id !== v.me ? act({ a: 'kick', id: p.id }, 'Çıkar') : ''}</div>`).join('')}
  ${h ? `${v.players.length < 4 ? act({ a: 'bot' }, 'Bot ekle') : ''}<p>Seçim süresi</p><div class="seg">${[[0, 'Süresiz'], [60, '60 sn'], [120, '120 sn']].map(([n, t]) => act({ a: 'timer', n }, t, v.cfg.timer === n ? 'on' : '')).join('')}</div>${act({ a: 'start' }, v.players.length < 3 ? 'En az 3 oyuncu gerekli' : 'Oyunu başlat', 'r', v.players.length < 3)}<p class="mut">Oyunu bu telefon yönetiyor. Oyun boyunca sayfayı açık tut.</p>` : '<p>Masayı kuranın başlatması bekleniyor.</p>'}</div>
  <div class="row">${btn({ f: 'rules' }, 'Nasıl oynanır?')}${btn({ f: 'exit' }, 'Masadan çık')}</div></div>`);
}
const PH = { goal: 'Gizli ajanda', turn: 'Hamleler', elect: 'Konsül seçimi', present: 'Senato', vote: 'Oylama', result: 'Sonuç', night: 'Gece' };
const cell = i => i < 11 ? [11, 11 - i] : i < 21 ? [21 - i, 1] : i < 31 ? [1, i - 19] : [i - 29, 11];
function game(v) {
  if (key !== 'game') {
    shell('game', `<div class="game"><div class="top" id="top"></div><div id="net"></div><div class="ppl" id="ppl"></div><div class="bw" id="bw"><div class="view" id="vw"><div class="board" id="board">${T.map((t, i) => { const [r, c] = cell(i); return `<button class="t ${t.g ? 'p' : t.k}" data-t="${i}" style="grid-area:${r}/${c};${t.g ? `--g:${PROV[t.g].c}` : ''}" aria-label="${t.n}"><span style="display:contents">${t.g ? t.ab : svg(IC[t.k])}</span><u></u></button>`; }).join('')}<div class="mid"><div id="art" style="display:contents"></div></div></div><div class="dice" id="dice"></div><div class="cap" id="cap"></div></div></div><div class="me" id="me"></div><div class="act" id="act"></div><div class="nav" id="nav"></div></div>`);
    pos = Object.fromEntries(v.players.map(p => [p.id, p.pos])); $('#board').insertAdjacentHTML('beforeend', v.players.map(p => `<div class="pawn" id="pw-${esc(p.id)}">${pawn(p.color)}</div>`).join(''));
    for (const q of ['#top', '#net', '#ppl', '#me', '#act', '#nav', '#art', '#dice', '#cap']) $(q)._h = null;
  }
  const m = me(), W = v.phase === 'night', mine = E.needs(v, v.me) && !busy();
  put('#top', `<b>${v.round ? v.round + '. tur' : 'Hazırlık'}</b><span>${PH[v.phase]}${v.consul ? ` · Konsül: ${N(v.consul)}` : ''}${v.left != null ? ` · <span id="left"></span>` : ''}</span>`);
  put('#net', !G.up ? '<div class="net"><span>Bağlantı koptu, yeniden deneniyor.</span></div>' : G.lost ? `<div class="net"><span>Masayı kuranın bağlantısı yok.</span>${btn({ f: 'take' }, G.taking ? 'Alınıyor…' : 'Oyunu ben yöneteyim')}</div>` : '');
  put('#ppl', v.players.map(p => btn({ o: 'player', id: p.id }, `<b>${esc(p.name)}</b>${p.dead ? 'Halk' : `${p.repNow} itibar<br>${p.id === v.me ? 'Sen' : p.cash != null ? p.cash + ' altın' : p.wealth}`}${p.ready && !['turn', 'present'].includes(v.phase) ? '<i title="hazır"></i>' : ''}`, `${v.cur === p.id || (v.phase === 'present' && v.consul === p.id) ? 'on' : ''} ${p.dead ? 'dead' : ''} ${p.online || p.bot ? '' : 'off'}`, `style="--c:${p.color}"`)).join(''));
  document.querySelectorAll('.t').forEach((e, i) => { const t = v.tiles[i]; if (!t) return; const o = t.o && E.P(v, t.o); e.classList.toggle('o', !!o); e.style.setProperty('--w', o?.color || ''); e.classList.toggle('dark', !!t.o && E.dark(v, i)); const l = '<i></i>'.repeat(t.l), u = e.querySelector('u'); if (u._l !== l) { u.innerHTML = l; u._l = l; } });
  $('#bw').classList.toggle('small', !['turn', 'goal'].includes(v.phase));
  put('#art', art(W)); put('#dice', v.phase === 'turn' && v.dice ? v.dice.map(die).join('') : ''); put('#cap', esc(capMsg || caption(v)));
  put('#me', m.dead ? '<span>Elendin. Her Senato’da bir oyun var.</span>' : `<span><b>${m.cash}</b> altın</span><span><b>${m.inf}</b> nüfuz</span><span><b>${m.repNow}</b>/${R.win} itibar</span>${v.treasury != null ? `<span style="background:var(--gold)"><b>${v.treasury}</b> hazine</span>` : ''}`);
  put('#act', (E.goalDone(v, m) ? act({ a: 'claim' }, `Ajandan tamam: +${R.goal} itibar al`, 'y') : '') + (busy() ? '<p>Gönderiliyor…</p>' : mine ? '' : waiting(v)) + (busy() ? '' : panel(v, m, mine)));
  const inb = v.offers.filter(o => o.to === v.me).length;
  put('#nav', btn({ o: 'hand' }, `Kartlarım${m.cards.length ? `<em>${m.cards.length}</em>` : ''}`) + btn({ o: 'deals' }, `Pazarlık${inb ? `<em>${inb}</em>` : ''}`) + btn({ o: 'log' }, 'Kayıt') + btn({ o: 'menu' }, 'Menü')); walk();
}
function caption(v) { const c = v.cur && N(v.cur).replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)); return v.phase === 'turn' ? (v.cur === v.me ? 'Sıra sende' : `Sıra: ${c}`) : v.phase === 'night' ? 'Roma’ya gece çöktü' : v.law && v.phase !== 'present' ? E.lawText(v, v.law) : PH[v.phase]; }
function waiting(v) { const w = v.players.filter(p => !p.ready).map(p => esc(p.name)); return `<p class="mut">${v.sub[v.me] ? 'Seçimin kilitlendi. ' : ''}Beklenen: ${w.join(', ') || 'kimse'}.</p>`; }
/* ---------- hamle paneli ---------- */
function panel(v, m, mine) {
  const x = Math.min(U.x || 0, m.inf || 0);
  if (v.phase === 'goal') return mine ? `<h3>Gizli ajandanı seç</h3><p>Tamamlayınca açar, ${R.goal} itibar alırsın. Kimseye söyleme.</p>${m.goalOpts.map((g, i) => act({ a: 'goal', i }, `<b>${GOALS[g.k].n}</b>${esc(E.goalText(v, g))}`, 'opt')).join('')}` : '';
  if (v.phase === 'turn') return mine ? turn(v, m) : `${nextUp(v)}<p>Beklerken pazarlık edebilirsin.</p>${btn({ o: 'deals' }, 'Pazarlık yap', 'b')}`;
  if (v.phase === 'elect') return mine ? `<h3>Yeni konsülü seç</h3><p>Konsül 2 tur boyunca yasa sunar ve hazineyi yönetir. Oylar gizli.</p>${pick(E.candidates(v), 'to')}${m.dead ? '' : step('Ek nüfuz', 'x', x, m.inf)}<div class="row">${act({ a: 'elect', to: null }, 'Çekimser')}${act({ a: 'elect', to: U.to, x }, 'Oy ver', 'r', !U.to)}</div>` : '';
  if (v.phase === 'present') return mine ? present(v, m) : '';
  if (v.phase === 'vote') {
    const L = `<h3>${esc(E.lawText(v, v.law))}</h3><p>${LAWS[v.law.k].d}</p>${v.fx.acikoy === v.round ? '<p class="warn">Açık oylama: herkes ne dediğini görecek.</p>' : ''}`;
    const spy = m.cards.includes('casus') ? `<div class="note col"><span>Casus kartın var. Oy vermiş birinin oyunu gör:</span><div class="chips">${v.players.filter(p => p.id !== v.me && v.voted.includes(p.id)).map(p => btn({ s: { a: 'spy', to: p.id } }, esc(p.name), '', 'style="color:var(--ink)"')).join('') || 'Henüz kimse oy vermedi.'}</div></div>` : '';
    return L + (mine ? `${m.dead ? '' : step('Ek nüfuz (geri gelmez)', 'x', x, m.inf)}${m.cards.includes('cifte') ? set({ dbl: !U.dbl }, 'Çifte Oy kartını kullan', U.dbl) : ''}<div class="row">${act({ a: 'vote', v: false, x, dbl: !!U.dbl }, 'Hayır', 'r')}${act({ a: 'vote', v: true, x, dbl: !!U.dbl }, 'Evet', 'b')}</div>${act({ a: 'vote', v: null }, 'Çekimser kal')}` : '') + spy;
  }
  if (v.phase === 'result') { const o = v.out; return `<h3>${o.veto ? 'Yasa veto edildi' : o.pass ? 'Yasa geçti' : 'Yasa reddedildi'}</h3><p>${esc(E.lawText(v, v.law))}</p><div class="bar"><span style="flex:${o.y || .01};background:var(--blue)">Evet ${o.y}</span><span style="flex:${o.n || .01};background:var(--wall)">Hayır ${o.n}</span></div>${o.who ? `<p>${v.players.map(p => `${esc(p.name)}: ${o.who[p.id] == null ? 'çekimser' : o.who[p.id] ? 'Evet' : 'Hayır'}`).join(', ')}</p>` : ''}${mine ? `<div class="row">${m.cards.includes('veto') && o.pass && !o.veto ? act({ a: 'ok', veto: true }, 'Veto et', 'r') : ''}${act({ a: 'ok' }, 'Devam', 'b')}</div>` : ''}`; }
  if (v.phase === 'night' && mine) {
    const dag = m.cards.includes('hancer'), ban = v.fx.barista === v.round, x = E.pactOf(v, v.me), n = E.need(v);
    return `<h3>Gece</h3>${ban ? '<p class="warn">Hançer Yasağı: bu gece suikast yok.</p>' : dag ? `<p>Hançerini birine atabilirsin. ${n > 1 ? 'Aynı kişiye 2 hançer gerek. Tek kalırsan yakalanır, 2 itibar kaybedersin.' : 'İki kişi kaldınız: tek hançer yeter.'}</p>${pickOpt(foes(), 'dg')}` : '<p>Hançerin yok. Belli etme.</p>'}${x ? set({ steal: !U.steal }, `<b>Ortak kasayı kaçır (${x.pot} altın)</b>${N(E.mate(v, v.me))} bunu sabah öğrenir. O da kaçırırsa para yanar.`, U.steal, 'opt') : ''}${act({ a: 'night', dagger: !ban && dag ? U.dg || null : null, steal: !!U.steal }, U.dg || U.steal ? 'Yap' : 'Uyu', 'r')}`;
  } return '';
}
const pickOpt = (l, k) => `<div class="chips">${l.map(p => set({ [k]: U[k] === p.id ? null : p.id }, `${esc(p.name)} (${p.repNow})`, U[k] === p.id, 'pc').replace('<button', `<button style="--c:${p.color}"`)).join('')}</div>`;
function nextUp(v) { const t = E.tribute(v.round + 1), c = v.players.filter(p => p.cand && !p.dead); return (c.length ? `<p class="warn">Son Tur: ${c.map(p => esc(p.name)).join(', ')} bu gecenin sonunda ${R.win} itibarda kalırsa kazanıyor!</p>` : '') + (t ? `<p class="mut">Gelecek tur barbar haracı: ${t} altın.</p>` : ''); }
const spotText = (v, i) => { const t = T[i], o = v.tiles[i]?.o; return t.p ? o === v.me ? 'senin' : o ? E.mate(v, v.me) === o ? 'ortağının' : `${E.rent(v, i)} vergi` : `${t.p} altın` : ''; };
function turn(v, m) {
  const t = T[m.pos], tl = v.tiles[m.pos];
  if (v.stage === 'will') return `<h3>İflas ettin</h3><p>Kartlarını kime miras bırakıyorsun?</p><div class="chips">${E.alive(v).map(p => act({ a: 'will', to: p.id }, esc(p.name), 'pc')).join('')}</div>`;
  if (v.stage === 'roll') return nextUp(v) + act({ a: 'roll' }, 'Zar at', 'r wide');
  if (v.stage === 'pick') { const [a, b] = v.dice; return `<h3>Hangisini oynuyorsun?</h3><div class="row">${[...new Set([a, b, a + b])].map(n => { const i = (m.pos + n) % 40; return btn({ s: { a: 'go', n } }, `<i>${n}</i>${T[i].n}<small>${spotText(v, i)}</small>`, 'die', `data-h="${i}"`); }).join('')}</div>${E.hasProv(v, v.me, 'A') && !v.rerolled ? act({ a: 'roll' }, 'Afrika’nın gücü: yeniden at') : ''}`; }
  if (v.stage === 'land') {
    const k = v.land.k; if (k === 'tapinak' || k === 'arena') return `<h3>${t.n}</h3><p>${t.d}</p><div class="row">${act({ a: 'no' }, 'Geç')}${act({ a: 'yes' }, k === 'arena' ? '100 altın harca' : '200 altın bağışla', 'b')}</div>`;
    const same = t.g && E.cities(v, v.me).filter(i => T[i].g === t.g).length;
    return `<h3>${t.n}</h3>${k === 'buy' || v.land.buy ? `<p>${t.g ? `${PROV[t.g].n} eyaleti. Vergisi ${E.rent({ ...v, tiles: { ...v.tiles, [m.pos]: { o: v.me, l: 0 } } }, m.pos)}, her tur geliri ${E.income({ ...v, tiles: { ...v.tiles, [m.pos]: { l: 0 } } }, m.pos)} altın.${same ? ` Bu eyalette ${same} şehrin var.` : ''}` : 'Limanların arttıkça vergileri artar.'} +1 itibar.</p><div class="row">${act({ a: 'no' }, 'Geç')}${act({ a: 'yes' }, `${t.p} altına al`, 'b')}</div>` : ''}${k === 'port' ? `<p>Limanın olduğu için gemiyle geçebilirsin:</p><div class="chips">${T.map((q, i) => q.k === 'port' && i !== m.pos ? act({ a: 'sail', to: i }, `${q.n} <span class="mut">${spotText(v, i)}</span>`) : '').join('')}</div>` : ''}${k === 'port' && !v.land.buy ? act({ a: 'no' }, 'Burada kal') : ''}`;
  }
  const dev = E.cities(v, v.me).filter(i => v.tiles[i].l < 2), pc = m.cards.filter(k => ['iftira', 'hirsiz', 'casus', 'sabotaj'].includes(k));
  if (U.mv === 'dev') return `<h3>Hangi şehir?</h3><div class="col">${dev.map(i => act({ a: 'dev', i }, `<b>${T[i].n}: ${E.devCost(v, i, v.me)} altın</b>${v.tiles[i].l + 1}. seviye, +1 itibar`, 'opt', m.cash < E.devCost(v, i, v.me))).join('')}</div>${btn({ u: { mv: null } }, 'Geri')}`;
  if (U.mv === 'card') { const k = U.k; return `<h3>${k ? CARDS[k].n : 'Hangi kart?'}</h3>${k ? `<p>${CARDS[k].d}</p>${k === 'sabotaj' ? `<div class="chips">${foes().flatMap(p => E.cities(v, p.id).map(i => act({ a: 'card', k, i }, `${T[i].n} <span class="mut">${esc(p.name)}</span>`, '', E.hasProv(v, p.id, 'G')))).join('') || 'Hedef alınacak şehir yok.'}</div>` : `<div class="chips">${foes().map(p => act({ a: 'card', k, to: p.id }, esc(p.name), '', k === 'hirsiz' && !p.hand)).join('')}</div>`}` : `<div class="cards">${pc.map(k => btn({ u: { k } }, svg(CI[k], V40) + CARDS[k].n, 'card')).join('')}</div>`}${btn({ u: k ? { k: null } : { mv: null } }, 'Geri')}`; }
  return `<h3>Bir ek hamlen var</h3><div class="row">${btn({ u: { mv: 'dev' } }, 'Şehir geliştir', '', dev.length ? '' : 'disabled')}${btn({ u: { mv: 'card', k: null } }, 'Kart oyna', '', pc.length ? '' : 'disabled')}</div><div class="row">${act({ a: 'inf' }, '150 altına 1 nüfuz', '', m.cash < 150)}${act({ a: 'end' }, 'Sıramı bitir', 'r')}</div>`;
}
function present(v, m) {
  const k = U.law, L = k && LAWS[k], n = E.alive(v).length, tr = U.tr || 'keep';
  return `${v.prevLoot ? `<div class="note col"><span>Defterde açık var: ${N(v.prevLoot.p)} konsülken ${v.prevLoot.n} altın çalmış. Susup rüşvet isteyebilirsin de.</span>${act({ a: 'expose' }, 'İfşa et (−3 itibar)', 'y')}</div>` : ''}<h3>Hangi yasayı sunuyorsun?</h3><p>Öbürünü yalnızca sen gördün. İstediğini anlatabilirsin.</p>${v.lawOpts.map(q => set({ law: q, tx: null }, `<b>${LAWS[q].n}</b>${LAWS[q].d}`, k === q, 'opt')).join('')}
  ${L?.t === 'player' ? pick(E.alive(v), 'tx') : L?.t === 'prov' ? `<div class="chips">${Object.entries(PROV).map(([g, p]) => set({ tx: g }, p.n, U.tx === g, 'pc').replace('<button', `<button style="--c:${p.c}"`)).join('')}</div>` : ''}
  <h3>Hazine: ${v.treasury} altın</h3><div class="col">${[['keep', 'Dokunma', 'Hazinede kalsın.'], ['share', 'Halka dağıt', `Kişi başı ${Math.floor(v.treasury / n / 5) * 5} altın. Sana +1 itibar.`], ['steal', 'Yarısını gizlice çal', 'Masa bilmez, ama sonraki konsül defterde görür.']].map(([q, t, d]) => set({ tr: q }, `<b>${t}</b>${d}`, tr === q, 'opt')).join('')}</div>${act({ a: 'law', k, x: U.tx || null, t: tr }, 'Senato’ya sun', 'r', !k || (L.t && !U.tx))}`;
}
/* ---------- piyon yürüyüşü ---------- */
function place(id, i, p) { const e = document.getElementById('pw-' + id); if (!e) return; const [r, c] = cell(p), w = 100 / 11; e.style.left = (c - 1) * w + [-.3, 2.6, -.3, 2.6][i] + '%'; e.style.top = (r - 1) * w + [-2, -2, 1, 1][i] + '%'; e.classList.toggle('dead', !!E.P(V(), id)?.dead); }
function look() { const b = $('#board'); if (!b) return; const p = focus ?? V()?.players.find(p => p.id === (V().cur || V().me))?.pos ?? 0; const near = zoom || focus != null, [r, c] = cell(p); $('#cap').className = 'cap' + (near ? r > 6 ? ' up' : ' down' : ''); if (!near) { b.style.transform = ''; return; } const s = zoom ? 2 : 1.6, f = x => Math.max(1 - s, Math.min(0, .5 - (x - .5) / 11 * s)) * 100; b.style.transformOrigin = '0 0'; b.style.transform = `translate(${f(c)}%,${f(r)}%) scale(${s})`; }
function walk() {
  const v = V(); v.players.forEach((p, i) => place(p.id, i, pos[p.id] ?? (pos[p.id] = p.pos))); look(); if (anim) return;
  const go = () => { const v = V(); if (!v || key !== 'game') { anim = null; return; } const i = v.players.findIndex(p => pos[p.id] !== p.pos); if (i < 0) { anim = null; if (focus != null) setTimeout(() => { if (!anim) { focus = null; look(); } }, 900); return; }
    const p = v.players[i], d = (p.pos - pos[p.id] + 40) % 40; pos[p.id] = d > 12 ? p.pos : (pos[p.id] + 1) % 40; focus = pos[p.id]; place(p.id, i, pos[p.id]); look(); anim = setTimeout(go, 190); };
  if (v.players.some(p => pos[p.id] !== p.pos)) anim = setTimeout(go, 60);
}
/* ---------- alt pencereler ---------- */
function newDeal(to) { D = { to, gc: 0, gi: 0, gt: [], gk: [], ac: 0, ai: 0, at: [] }; }
const sideHtml = x => esc(E.sideText(x));
function sheetHtml() {
  const v = V(), k = sheet.k; if (k === 'rules') return ['Nasıl oynanır?', rules()]; if (!v || !me()) return null; const m = me();
  if (k === 'tile') { const i = sheet.i, t = T[i], o = v.tiles[i]; if (!t.p) return [t.n, `<p>${t.d}</p>`];
    const sib = T.map((q, j) => j).filter(j => t.g ? T[j].g === t.g : T[j].k === 'port'); return [t.n, `<p>${t.g ? `${PROV[t.g].n} eyaleti` : 'Liman'}, fiyatı ${t.p} altın. ${o.o ? `Sahibi ${N(o.o)}, vergisi ${E.rent(v, i)} altın.` : 'Sahipsiz.'}${o.l ? ` Seviye ${o.l}/2.` : ''}${o.o && E.dark(v, i) ? ' Sabote edildi.' : ''}</p>${t.g ? `<p class="warn">Üç şehri toplayana: vergiler iki katı, +3 itibar. Özel gücü: ${PROV[t.g].pow}.</p>` : '<p>Limanın varsa bir limana geldiğinde başka bir limana geçebilirsin. Her liman vergiyi 50 altın artırır.</p>'}${sib.map(j => `<div class="pr" style="--c:${E.P(v, v.tiles[j].o)?.color || '#ccc'}"><i></i><span><b>${T[j].n}</b> ${v.tiles[j].o ? N(v.tiles[j].o) : 'sahipsiz'}</span></div>`).join('')}`]; }
  if (k === 'player') { const p = E.P(v, sheet.id), own = p.id === v.me, x = E.pactOf(v, p.id); if (!p) return null;
    return [esc(p.name), `<p>${p.dead ? `${p.dead}. turda elendi. Halk olarak oy veriyor.` : `${p.repNow} itibar, ${p.hand} kart, ${own ? m.cash + ' altın' : p.cash != null ? p.cash + ' altın' : p.wealth.toLocaleLowerCase('tr') + ' görünüyor'}.`}${p.wound && !p.dead ? ' <b>Yaralı: bir kez daha hançerlenirse ölür.</b>' : ''}${p.traitor >= v.round ? ` Hain damgalı (${p.traitor}. tura kadar).` : ''}${x ? ` Ortağı ${N(E.mate(v, p.id))}, kasada ${x.pot} altın.` : ''}</p>${p.cards && !own ? `<p class="note">Soruşturma: elinde ${p.cards.map(c => CARDS[c].n).join(', ') || 'kart yok'}.</p>` : ''}
    ${E.owned(v, p.id).map(i => `<div class="pr" style="--c:${PROV[T[i].g]?.c || '#17415f'}"><i></i><span><b>${T[i].n}</b> ${T[i].g ? PROV[T[i].g].n : 'Liman'}${v.tiles[i].l ? `, ${v.tiles[i].l}. seviye` : ''}, vergi ${E.rent(v, i)}</span></div>`).join('') || '<p>Mülkü yok.</p>'}${E.provs(v, p.id).map(g => `<p class="warn">${PROV[g].n} gücü: ${PROV[g].pow}</p>`).join('')}
    ${!own && !p.dead && !m.dead && v.phase !== 'goal' ? btn({ deal: p.id }, 'Takas teklif et', 'b') + (x && E.mate(v, v.me) === p.id ? act({ a: 'offer', k: 'split', to: p.id }, 'Kasayı bölüşüp ayrılmayı öner') : !x && !E.pactOf(v, v.me) ? act({ a: 'offer', k: 'pact', to: p.id }, 'Ortaklık teklif et') : '') : ''}${v.me === v.hostPid && !own ? act({ a: 'tobot', id: p.id }, p.bot ? 'Botu kaldır' : 'Yerine bot oynasın') : ''}`]; }
  if (k === 'hand') return ['Kartlarım', `<div class="cards">${m.cards.map((c, i) => btn({ info: c + i }, svg(CI[c], V40) + CARDS[c].n, 'card' + (sheet.c === c + i ? ' sel' : ''))).join('')}</div>${m.cards.length ? '' : '<p>Elinde kart yok. Her tur başında bir kart çekersin.</p>'}${[...new Set(m.cards)].map(c => `<p><b>${CARDS[c].n}:</b> ${CARDS[c].d}</p>`).join('')}
    ${m.goal ? `<h3>Gizli ajandan</h3><p><b>${GOALS[m.goal.k].n}:</b> ${esc(E.goalText(v, m.goal))} ${m.claimed ? 'Tamamlandı.' : `Ödülü ${R.goal} itibar.`}</p>` : ''}<h3>Yalnızca senin bildiklerin</h3>${[...m.priv].reverse().map(p => `<p class="line">${esc(p.t)}</p>`).join('')}`];
  if (k === 'deals') { if (m.dead) return ['Pazarlık', '<p>Elenen oyuncu pazarlık yapamaz.</p>'];
    return ['Pazarlık', `${v.offers.map(o => { const inc = o.to === v.me, q = N(inc ? o.from : o.to); return `<div class="panel" style="background:#fff"><b>${inc ? `${q} teklif ediyor` : `${q} cevabı bekleniyor`}</b>${o.k === 'trade' ? `<p>${inc ? 'Alacağın' : 'Vereceğin'}: ${sideHtml(o.give)}<br>${inc ? 'Vereceğin' : 'Alacağın'}: ${sideHtml(o.get)}</p>` : o.k === 'pact' ? '<p>Ortaklık. Birbirinize vergi ödemezsiniz, ortak kasanız her tur büyür. Biri gece kaçırabilir.</p>' : '<p>Kasayı yarı yarıya bölüşüp ayrılmak.</p>'}<div class="row">${act({ a: 'refuse', id: o.id }, inc ? 'Reddet' : 'Geri çek')}${inc ? act({ a: 'accept', id: o.id }, 'Kabul et', 'b') : ''}</div></div>`; }).join('') || '<p>Bekleyen teklif yok.</p>'}<h3>Kiminle konuşuyorsun?</h3>${foes().map(p => `<div class="seat">${pawn(p.color)}<span><b>${esc(p.name)}</b></span>${btn({ deal: p.id }, 'Takas')}${!E.pactOf(v, p.id) && !E.pactOf(v, v.me) ? act({ a: 'offer', k: 'pact', to: p.id }, 'Ortaklık') : ''}</div>`).join('')}<p class="mut">Sözlü anlaşmaları oyun zorlamaz. Yalnızca buradaki takaslar kesindir.</p>`]; }
  if (k === 'trade') { const q = E.P(v, D.to); if (!q || q.dead) return null; D.gt = D.gt.filter(i => v.tiles[i].o === v.me); D.at = D.at.filter(i => v.tiles[i].o === q.id); D.gc = Math.min(D.gc, m.cash); D.gi = Math.min(D.gi, m.inf);
    const st = (l, f, val, max, by) => step(l, 'D.' + f, val, max, by);
    return [`${esc(q.name)} ile takas`, `<h3>Sen veriyorsun</h3>${st('Altın', 'gc', D.gc, m.cash, 10)}${m.cash >= 100 ? `<div class="chips">${[50, 100, 200].map(n => btn({ u: { 'D.gc': Math.min(m.cash, D.gc + n) } }, '+' + n)).join('')}${btn({ u: { 'D.gc': 0 } }, 'Sıfırla')}</div>` : ''}${st('Nüfuz', 'gi', D.gi, m.inf)}<div class="chips">${E.owned(v, v.me).map(i => tileChip(i, 'gt', D.gt.includes(i))).join('')}${m.cards.map((c, i) => btn({ tog: ['gk', i] }, CARDS[c].n + ' kartı', D.gk.includes(i) ? 'sel' : '')).join('')}</div>
    <h3>Sen alıyorsun</h3>${st('Altın', 'ac', D.ac, 9990, 10)}<div class="chips">${[50, 100, 200].map(n => btn({ u: { 'D.ac': D.ac + n } }, '+' + n)).join('')}${btn({ u: { 'D.ac': 0 } }, 'Sıfırla')}</div>${st('Nüfuz', 'ai', D.ai, 30)}<div class="chips">${E.owned(v, q.id).map(i => tileChip(i, 'at', D.at.includes(i))).join('')}</div>${btn({ f: 'offer' }, 'Teklifi gönder', 'b')}`]; }
  if (k === 'log') return ['Kayıt', [...v.log].reverse().map(l => `<p class="line"><b>${l.r ? l.r + '. tur' : 'Başlangıç'}</b> ${esc(l.t)}</p>`).join('')];
  if (k === 'news') return [`${sheet.d.round}. turun gecesi`, sheet.d.news.map(n => `<p class="news ${n.k}">${esc(n.t)}</p>`).join('') + btn({ f: 'shut' }, 'Devam', 'b')];
  if (k === 'menu') return ['Menü', `<p>Masa kodu: <b>${esc(G.ses.code)}</b></p>${btn({ o: 'rules' }, 'Nasıl oynanır?')}${btn({ f: 'zoom' }, zoom ? 'Tahtayı uzaklaştır' : 'Tahtayı yakınlaştır')}${v.me === v.hostPid ? act({ a: 'force' }, 'Beklenenleri atla') + '<p class="mut">Cevap vermeyen oyuncular adına en sade seçim yapılır.</p>' : ''}${btn({ f: sheet.sure ? 'exit' : 'sure' }, sheet.sure ? 'Eminim, masadan çık' : 'Masadan çık', sheet.sure ? 'r' : '')}`];
}
function drawSheet() { const e = $('#sheet'), r = sheet && sheetHtml(); if (r && e.hidden) $('#toasts').replaceChildren(); if (!r) { sheet = null; e.hidden = true; e._h = ''; return; } const h = `<div class="sh" role="dialog" aria-modal="true"><header><h2>${r[0]}</h2>${btn({ f: 'shut' }, 'Kapat')}</header>${r[1]}</div>`; if (e._h !== h) { const y = e.firstChild?.scrollTop, same = e._k === sheet.k; e.innerHTML = h; e._h = h; e._k = sheet.k; if (same) e.firstChild.scrollTop = y || 0; } e.hidden = false; }
const rules = () => `<p>${R.win} itibara ulaş ve bir tur orada kal, ya da son ayakta kalan ol.</p><h3>Her tur</h3><ul><li><b>Hamleler:</b> Sırayla zar at. Birini, ötekini ya da toplamını oyna. Şehir al, vergi öde, sonra bir ek hamle yap.</li><li><b>Seçim:</b> İki turda bir gizli oyla konsül seçilir. Aynı kişi üst üste seçilemez.</li><li><b>Senato:</b> Konsül iki yasadan birini sunar. Herkesin bir oyu var, nüfuzla artar. Eşitlikte yasa geçmez.</li><li><b>Gece:</b> Hançer atılır, ortak kasalar kaçırılır.</li></ul><h3>İtibar</h3><ul><li>Şehir, liman ve her geliştirme +1, tam eyalet +3.</li><li>Konsülken geçen yasan +2, başarılı hançer +2, gizli ajanda +${R.goal}.</li><li>Tapınak’ta 200 altına +2.</li></ul><h3>Altın</h3><ul><li>Şehirler her tur %15 kazandırır: %10’u sana, %5’i hazineye.</li><li>Hazineyi konsül yönetir ve çalabilir. Sonraki konsül defteri görür.</li><li>Rakiplerin parasını yalnızca fakir, orta, zengin diye görürsün.</li></ul><h3>Hançer</h3><ul><li>Aynı kişiye 2 hançer gelirse 4 itibar kaybeder, atanlar 2’şer kazanır.</li><li>Tek hançer yakalanır: −2 itibar.</li><li>${R.safe}. turdan sonra ikinci kez hançerlenen ölür.</li></ul><h3>Elenme</h3><ul><li>İlk ${R.safe} turda kimse elenmez. Sonra vergi borcunu mülk satarak da ödeyemeyen elenir.</li><li>${R.crisis + 1}. turdan itibaren barbarlar her tur artan haraç alır: ${R.trib}, ${R.trib * 2}, ${R.trib * 3} altın…</li><li>Elenen, oy vermeye devam eder.</li></ul><h3>Eyalet güçleri</h3>${Object.values(PROV).map(p => `<div class="pr" style="--c:${p.c}"><i></i><span><b>${p.n}:</b> ${p.pow}</span></div>`).join('')}<h3>Kartlar</h3><p>Oynanan kart hemen desteye karışır.</p>${Object.values(CARDS).map(c => `<p><b>${c.n}</b> (${c.q}): ${c.d}</p>`).join('')}`;
function finish(v) {
  sheet = sheet?.k === 'rules' ? sheet : null; if (key !== 'end') $('#toasts').replaceChildren(); const w = v.result.rows[0]; shell('end', `<div class="home"><h1 style="font-size:40px">Yeni Sezar: ${N(w.id)}</h1><p>${v.result.how === 'itibar' ? 'Son Tur’u atlattı ve Roma’yı aldı.' : 'Roma’da ayakta kalan son kişi.'}</p><div class="panel">${v.result.rows.map((r, i) => `<div class="rank ${i ? '' : 'w'}">${pawn(E.P(v, r.id).color)}<div><b>${N(r.id)}</b><br>${r.dead ? `${r.dead}. turda elendi` : `${r.cash} altın`}. Ajandası: ${GOALS[r.goal.k].n}${r.claimed ? ' (tamam)' : ''}</div><b>${r.rep}</b></div>`).join('')}${v.me === v.hostPid ? act({ a: 'again' }, 'Aynı masada yeniden oyna', 'r') : '<p>Masayı kuran yeni oyun başlatabilir.</p>'}${btn({ f: 'exit' }, 'Masadan çık')}</div><div class="panel"><h2>Bütün sırlar</h2>${v.result.hist.map(h => `<p class="line"><b>${h.r}. tur</b> ${esc(h.t)}</p>`).join('')}</div></div>`);
}
/* ---------- olaylar ---------- */
let stamp = '', leftAt = 0, wasMine = false, capT;
G.on.view = () => {
  const v = V(); err = ''; if (v) {
    const k = [v.phase, v.round, v.cur, v.stage].join(); if (k !== stamp) { stamp = k; U = {}; $('#act') && ($('#act').scrollTop = 0); }
    leftAt = v.left != null ? Date.now() + v.left : 0; const first = seenIds.g !== G.ses.code + v.me; if (first) seenIds = { g: G.ses.code + v.me, p: new Set(me()?.priv?.map(p => p.id)), l: v.last?.id, f: v.flash?.id, o: new Set(v.offers.map(o => o.id)) };
    if (v.flash && v.flash.id !== seenIds.f) { seenIds.f = v.flash.id; capMsg = flash(v); clearTimeout(capT); capT = setTimeout(() => { capMsg = ''; render(); }, 4500); }
    for (const p of me()?.priv || []) if (!seenIds.p.has(p.id)) { seenIds.p.add(p.id); toast(p.t); }
    for (const o of v.offers) if (!seenIds.o.has(o.id)) { seenIds.o.add(o.id); if (o.to === v.me) { toast(`${E.P(v, o.from).name} sana teklif yaptı.`); navigator.vibrate?.(60); } }
    if (v.last && v.last.id !== seenIds.l) { seenIds.l = v.last.id; if (v.phase !== 'end') sheet = { k: 'news', d: v.last }; }
    const mine = E.needs(v, v.me); if (mine && !wasMine) navigator.vibrate?.(90); wasMine = mine;
  } render(); drawSheet();
};
function flash(v) { const f = v.flash, n = E.P(v, f.p)?.name; return { rent: () => `${n} → ${E.P(v, f.o).name}: ${f.r} altın`, buy: () => `${n}, ${T[f.i].n} mülkünü aldı`, event: () => f.t, dead: () => `${n} elendi`, expose: () => `İfşa! ${n} ${f.r} altın çalmış`, claim: () => `${n} ajandasını açtı: ${f.t}` }[f.k]?.() || ''; }
G.on.err = e => { toast(e, true); render(); }; G.on.status = () => render(); G.on.gone = e => { key = ''; sheet = null; render(); err = e; render(); drawSheet(); };
const F = {
  async host() { const e = await host($('#ad').value); if (e) { err = e; home(); } lock(); }, async join() { const e = await join($('#kod').value, $('#ad').value); if (e) { err = e; home(); } else render(); lock(); }, async resume() { await resume(); render(); lock(); },
  exit() { close(); sheet = null; key = ''; err = ''; history.replaceState(null, '', location.pathname + location.search); render(); drawSheet(); }, take() { takeSeat(); render(); }, shut() { sheet = null; drawSheet(); }, rules() { sheet = { k: 'rules' }; drawSheet(); }, sure() { sheet.sure = true; drawSheet(); }, zoom() { zoom = !zoom; sheet = null; drawSheet(); look(); },
  async share() { try { if (navigator.share) await navigator.share({ title: 'Senato', url: link() }); else { await navigator.clipboard.writeText(link()); toast('Bağlantı kopyalandı.'); } } catch { /* vazgeçildi */ } },
  offer() { const m = me(); send({ a: 'offer', k: 'trade', to: D.to, give: { cash: D.gc, inf: D.gi, tiles: D.gt, cards: D.gk.map(i => m.cards[i]).filter(Boolean) }, get: { cash: D.ac, inf: D.ai, tiles: D.at } }); sheet = { k: 'deals' }; drawSheet(); },
};
document.addEventListener('click', e => {
  if (e.target.id === 'sheet') return F.shut(); const t = e.target.closest('[data-t]'); if (t) { sheet = { k: 'tile', i: +t.dataset.t }; return drawSheet(); }
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const d = JSON.parse(b.dataset.a);
  if (d.s) { send(d.s); render(); return drawSheet(); } if (d.f) return F[d.f](); if (d.o) { sheet = { k: d.o, id: d.id }; return drawSheet(); } if (d.deal) { newDeal(d.deal); sheet = { k: 'trade' }; return drawSheet(); } if (d.info) { sheet.c = d.info; return drawSheet(); }
  if (d.tog) { const a = D[d.tog[0]], i = a.indexOf(d.tog[1]); i < 0 ? a.push(d.tog[1]) : a.splice(i, 1); return drawSheet(); }
  if (d.u) { for (const k in d.u) k.startsWith('D.') ? D[k.slice(2)] = d.u[k] : U[k] = d.u[k]; if (sheet) drawSheet(); else render(); }
});
const hot = i => document.querySelectorAll('.t').forEach((t, j) => t.classList.toggle('hot', j === i));
document.addEventListener('pointerover', e => { const h = e.target.closest?.('[data-h]'); hot(h ? +h.dataset.h : -1); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && sheet) F.shut(); if (e.key === 'Enter' && e.target.id === 'kod') F.join(); });
addEventListener('hashchange', () => { if (!G.ses) { key = ''; render(); } });
setInterval(() => { const e = $('#left'); if (e) { const n = Math.max(0, Math.ceil((leftAt - Date.now()) / 1000)); e.textContent = n + ' sn'; } }, 500);
render(); { const s = saved(), h = location.hash.slice(1).toUpperCase(); if (s && (!h || h === s.code)) F.resume(); } window.__G = G;
