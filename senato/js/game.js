// Oturum: masayı kuran telefon oyunu yönetir, diğerleri hamle yollar ve kendi görünümünü alır.
import * as E from './engine.js';
import { botMove, botDeal, bribe } from './bots.js';
import { Net } from './net.js';
const LS = { get: k => { try { return JSON.parse(localStorage.getItem('senato.' + k)); } catch { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem('senato.' + k) : localStorage.setItem('senato.' + k, JSON.stringify(v)); } catch { /* gizli sekme */ } } };
const ABC = 'ABCDEFGHJKLMNPRSTUVYZ23456789', rid = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => ABC[b % ABC.length]).join('');
export const G = { ses: null, view: null, up: false, lost: false, waiting: false, on: { view() {}, err() {}, gone() {}, status() {} } };
let net, S, tick, queue = [], lastHb = 0, seenAt = {}, botAt = 0, startAt = 0, dealRound = '', best = null;
export const saved = () => LS.get('ses');
export const lastName = () => LS.get('ad') || '';

export async function host(name) { const id = rid(10), code = rid(5), secret = rid(16); S = E.newGame(id); const e = E.addPlayer(S, { id, secret, name }); if (e) return e; LS.set('ad', name); await open({ code, id, secret, name, host: true }); }
// Tek başına: botlarla hemen başlar.
export async function solo(name, n = 3) { const e = await host(name || 'Sen'); if (e) return e; E.act(S, G.ses.id, { a: 'bots', n }); E.act(S, G.ses.id, { a: 'start' }); commit(); }
export async function join(code, name) { code = code.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 5) return 'Masa kodu 5 karakterdir.'; if (!name.trim()) return 'İsim yaz.'; LS.set('ad', name); await open({ code, id: rid(10), secret: rid(16), name: name.trim(), host: false }); }
export async function resume() { const s = saved(); if (!s) return; if (s.host) { S = LS.get('masa'); if (!S || S.hostPid !== s.id) { LS.set('ses', null); return; } E.revive(S); if (S.deadline) S.deadline = Date.now() + S.cfg.timer * 1000; } await open(s); }
async function open(ses) {
  close(true); G.ses = ses; G.view = null; G.lost = false; G.waiting = !ses.host; LS.set('ses', ses); startAt = lastHb = Date.now(); seenAt = {};
  if (ses.host) { G.view = E.view(S, ses.id); save(); G.on.view(); }
  if (!window.mqtt) { G.up = true; tick = setInterval(beat, 450); G.on.status(); return; } // çevrimdışı deneme sürümü
  net = new Net(ses.code, recv, (up, fresh) => { G.up = up; if (fresh) { if (G.ses.host) publish(true); else hello(); } G.on.status(); });
  net.sub('hb'); if (ses.host) net.sub('up'); else { net.sub('v/' + ses.id); net.sub('m/' + ses.id); }
  tick = setInterval(beat, 450); await net.start();
}
export function close(keep) { clearInterval(tick); if (net) { if (!keep && !G.ses?.host) send({ a: 'leave' }); const n = net; setTimeout(() => n.stop(), keep ? 0 : 400); net = null; } queue = []; G.up = false; if (!keep) { LS.set('ses', null); G.ses = G.view = null; } }
const save = () => LS.set('masa', S);
const hello = () => net?.pub('up', { t: 'hello', id: G.ses.id, secret: G.ses.secret, name: G.ses.name });

/* ---------- masa sahibi ---------- */
function publish(all) { if (!net) return; net.pub('full', S, true); hb(); for (const p of S.players) if (!p.bot && p.id !== G.ses.id) net.pub('v/' + p.id, { e: S.epoch, n: S.ver, v: E.view(S, p.id) }, true); }
const hb = () => net?.pub('hb', { e: S.epoch, n: S.ver, h: G.ses.id }, true);
function commit() { S.ver++; save(); G.view = E.view(S, G.ses.id); publish(); G.on.view(); }
function hostRecv(t, m) {
  if (t !== 'up' || !m.id) return; let p = E.P(S, m.id);
  if (m.t === 'hello' && !p) {
    const same = S.players.find(q => !q.ai && q.id !== S.hostPid && q.name.toLocaleLowerCase('tr') === String(m.name).toLocaleLowerCase('tr'));
    if (same && !same.online) { net.pub('m/' + m.id, { rebind: same.id, secret: same.secret }); return; } // aynı isimle geri dönen, koltuğunu geri alır
    const e = E.addPlayer(S, { id: m.id, secret: m.secret, name: m.name }); if (e) { net.pub('m/' + m.id, { deny: S.phase === 'lobby' ? e : 'Bu oyun başlamış. Oyundaysan aynı isimle tekrar gir.' }); return; }
    seenAt[m.id] = Date.now(); commit(); return;
  }
  if (!p || p.secret !== m.secret) { if (p === undefined && m.t !== 'hello') net.pub('m/' + m.id, { deny: 'Masadan çıkarıldın.' }); return; }
  seenAt[p.id] = Date.now(); let ch = false; if (m.t === 'hello' && p.bot && !p.ai) { p.bot = false; ch = true; } if (!p.online) { p.online = true; ch = true; }
  if (m.t === 'act' && typeof m.i === 'string' && m.a && typeof m.a === 'object') {
    const seen = ((S.seen ||= {})[p.id] ||= []);
    if (!seen.includes(m.i)) { let e; try { spyBot(S, p.id, m.a); e = E.act(S, p.id, m.a); } catch (x) { console.error(x); e = 'Geçersiz hamle.'; } if (e) net.pub('m/' + p.id, { i: m.i, err: e }); else { if (p.bot && m.a.a !== 'leave') p.bot = false; seen.push(m.i); if (seen.length > 15) seen.shift(); ch = true; } } else ch = true;
  }
  if (ch) commit(); else if (m.t === 'hello' || (m.n !== undefined && m.n !== S.ver)) net.pub('v/' + p.id, { e: S.epoch, n: S.ver, v: E.view(S, p.id) }, true);
}
// Casus kararını vermemiş bir bota yollanırsa bot o an karar verir.
function spyBot(S, id, a) { const q = a.a === 'spy' && E.P(S, id)?.cards.includes('casus') && E.P(S, a.to); if (q?.bot && S.phase === 'vote') for (let i = 0; i < 4 && !S.sub[q.id]; i++) E.act(S, q.id, botMove(S, q)); } // önce nüfuz alabilir, sonra oy verir
// Olay, Entrika, vergi ve satın alma görülsün diye botlar biraz bekler.
let held = '';
function hold(now) { const f = S.flash; if (!f || f.id === held) return; held = f.id; const k = PACE[pace()], me = [f.p, f.o].some(id => S.players.some(p => p.id === id && !p.bot));
  botAt = Math.max(botAt, now + ({ event: 6200, E: me ? 4000 : 0, dead: 4600 }[f.k] || 0) * Math.max(1, k), now + (({ rent: 2700, buy: 2300, E: 1700, expose: 3000, claim: 2600 }[f.k] || 0) + (f.k === 'rent' && me ? 900 : 0)) * k); }
// Bot hızı: masayı kuran Menü’den seçer. Her adım okunacak kadar ekranda kalsın.
const PACE = [1.7, 1, 0.5], STEP = { roll: 1100, go: 1600, end: 700, dev: 2300, card: 2600 };
export const pace = () => LS.get('hiz') ?? 1; export const setPace = n => { LS.set('hiz', n); botAt = 0; };
// Bütün insanlar elendiyse botlar kalan oyunu bir anda bitirir.
export function finishNow() {
  if (!G.ses?.host || !S || S.players.some(p => !p.bot && !p.dead)) return;
  for (let i = 0; i < 30000 && S.phase !== 'end'; i++) {
    const d = S.offers.length ? S.players.find(p => p.bot && !p.dead && S.offers.some(o => o.to === p.id)) : null, m = d && botDeal(S, d); if (m) E.act(S, d.id, m);
    const p = S.players.find(q => E.needs(S, q.id)); if (!p) break; if (!p.bot || E.act(S, p.id, botMove(S, p))) E.act(S, p.id, E.plain(S, p));
  }
  S.last = null; S.flash = null; // sonuç ekranının önüne haber açılmasın
  commit();
}
export const skip = () => { if (G.ses?.host && S && S.players.filter(p => !p.bot).length < 2) botAt = 0; };
// Kararı yalnızca botlar verecekse yeni konsülün adı ve oylama sonucu bir süre ekranda kalır.
let lookAt = 0;
// Tek insan varken botlar, sahne bitene ve gece haberi kapanana kadar bekler (en çok 25 sn). Kalabalık masada kimse kimseyi bekletmez, yalnızca kısa bir ara verilir.
function looking(now) { if (!G.look?.() || S.players.filter(p => !p.bot).length > 1) { lookAt = 0; return false; } lookAt ||= now; return now - lookAt < 25000; }
let shown = ''; const SHOW = { harac: 5200, dagit: 2600, vergi: 2900, hatip: 2600, mimar: 3000, ifsa: 3600, santaj: 3400, veto: 3400, konsul: 2600, yasa: 2900, sayim: 3300 };
function showTime(now) { const x = S.show?.at(-1); if (!x || x.id === shown) return; shown = x.id; if (S.players.filter(p => !p.bot).length > 1) botAt = Math.max(botAt, now + (SHOW[x.k] || 0) * PACE[pace()]); }
let paused = '';
function pause(now) { if (!['present', 'result'].includes(S.phase) || (S.phase === 'result' && S.players.some(p => !p.bot && !p.dead))) return false; // insan varken sonucu sayım sahnesi okutur
  const k = [S.epoch, S.round, S.phase].join(); if (k === paused) return false; paused = k; if (S.players.some(p => !p.bot && E.needs(S, p.id))) return false; botAt = Math.max(botAt, now + 2600 * PACE[pace()]); return true; }
// Sonuç evresinde kimin beklendiği yazmaz (veto kartını ele verirdi). Telefonu kilitli biri masayı durdurmasın: 40 saniyede geçilir, veto ekranı bunu söyler.
let resK = '', resAt = 0;
function stuck(now) { const k = S.phase === 'result' ? S.out.id : ''; if (k !== resK) { resK = k; resAt = now; } if (!k || now - resAt < 40000 || S.players.filter(p => !p.bot && !p.dead).length < 2) return false; const L = S.players.filter(p => !p.bot && E.needs(S, p.id)); L.forEach(p => E.act(S, p.id, { a: 'ok' })); return L.length > 0; }
function hostBeat(now) {
  let ch = false;
  for (const p of S.players) if (!p.bot && p.id !== G.ses.id) { const on = now - (seenAt[p.id] || startAt) < 17000; if (p.online !== on) { p.online = on; ch = true; } }
  if (S.deadline && now > S.deadline && S.players.some(p => !p.bot && E.needs(S, p.id))) { E.force(S); if (S.deadline && now > S.deadline) S.deadline = now + S.cfg.timer * 1000; ch = true; }
  else if (stuck(now)) ch = true;
  else if (looking(now)) { /* sahne ya da gece haberi bitsin */ }
  else if (pause(now)) { /* yeni konsül ya da sonuç okunsun */ }
  else if (now > botAt && !['lobby', 'end'].includes(S.phase)) {
    const bots = S.players.filter(p => p.bot);
    // Seçimde, oylamada ve gece botlar en son karar verir: insanlar önce rahatça pazarlık eder.
    const talk = ['elect', 'vote', 'night'].includes(S.phase) && S.players.some(p => !p.bot && p.online && E.needs(S, p.id));
    const b = talk ? null : bots.find(p => E.needs(S, p.id)), k = S.round + S.phase + S.cur;
    const d = bots.find(p => S.offers.some(o => o.to === p.id)) || bribe(S) || (dealRound !== k && bots.length ? bots[Math.floor(Math.random() * bots.length)] : null); dealRound = k;
    const m = d && botDeal(S, d); if (m && !E.act(S, d.id, m)) ch = true;
    else if (b) { const turn = S.phase === 'turn', mv = botMove(S, b), e = E.act(S, b.id, mv); if (e) E.act(S, b.id, E.plain(S, b)); ch = true; botAt = now + (turn ? (STEP[mv.a] || 1100) * PACE[pace()] : S.hush ? 1050 : 350); }
    hold(now); showTime(now);
  }
  if (ch) commit(); else if (now - lastHb > 5000) { lastHb = now; hb(); }
}
/* ---------- oyuncu ---------- */
function recv(t, m, retained) {
  if (!G.ses) return;
  if (t === 'hb') {
    if (G.ses.host) { if (m.h !== G.ses.id && (m.e > S.epoch || (m.e === S.epoch && m.h > G.ses.id))) { const s = { ...G.ses, host: false }; open(s); } else if (m.e < S.epoch && !retained) publish(); return; } // masa başkasına devredilmiş
    if (!retained) { lastHb = Date.now(); if (G.lost) { G.lost = false; G.on.status(); } }
    if (G.view && (m.e !== G.view.epoch || m.n > G.view.ver)) hello(); return;
  }
  if (G.ses.host) return hostRecv(t, m);
  if (t === 'full' && G.taking) { if (!best || m.epoch > best.epoch || (m.epoch === best.epoch && m.ver > best.ver)) best = m; return; }
  if (t === 'v/' + G.ses.id && (!G.view || m.e > G.view.epoch || (m.e === G.view.epoch && m.n > G.view.ver))) { G.view = m.v; G.waiting = false; queue = queue.filter(x => !m.v.acks.includes(x.i)); G.on.view(); }
  if (t === 'm/' + G.ses.id) {
    if (m.err) { queue = queue.filter(x => x.i !== m.i); G.on.err(m.err); G.on.view(); }
    if (m.deny) { close(); G.on.gone(m.deny); }
    if (m.rebind) open({ ...G.ses, id: m.rebind, secret: m.secret });
  }
}
function beat() {
  const now = Date.now(); if (!G.ses) return; if (G.ses.host) return hostBeat(now);
  if (now % 5000 < 450) { if (G.view) net.pub('up', { t: 'ping', id: G.ses.id, secret: G.ses.secret, n: G.view.ver }); else hello(); }
  for (const x of queue) if (now - x.at > 2500) { x.at = now; net.pub('up', x.m); }
  const lost = !!G.view && G.up && now - lastHb > 20000; if (lost !== G.lost) { G.lost = lost; G.on.status(); }
  if (G.waiting && now - startAt > 20000 && !G.view) { G.waiting = false; G.on.status(); }
}
export const busy = () => queue.length > 0;
export function send(a) {
  if (!G.ses) return; a.ph ??= G.view?.phase;
  if (G.ses.host) { spyBot(S, G.ses.id, a); const e = E.act(S, G.ses.id, a); if (e) G.on.err(e); else commit(); return; }
  const i = rid(8), m = { t: 'act', id: G.ses.id, secret: G.ses.secret, i, a }; queue.push({ i, m, at: Date.now() }); net?.pub('up', m);
}
// Masa sahibi kopar ve dönmezse, herhangi bir oyuncu oyunu kendi telefonuna alır.
export function takeSeat() { if (G.taking) return; G.taking = true; best = null; net.sub('full'); setTimeout(() => { G.taking = false; if (!G.lost) return; net.unsub('full'); if (best) takeover(best); else G.on.err('Oyun kaydına ulaşılamadı, tekrar dene.'); }, 3000); }
function takeover(full) { if (!E.P(full, G.ses.id)) return; S = E.revive(full); S.epoch++; S.hostPid = G.ses.id; if (S.deadline) S.deadline = Date.now() + 60000; const old = queue; open({ ...G.ses, host: true }).then(() => { commit(); old.filter(x => !S.seen?.[G.ses.id]?.includes(x.i)).forEach(x => send(x.m.a)); }); }
document.addEventListener('visibilitychange', () => { if (!document.hidden && net) { lastHb = Date.now(); net.wake(); if (!G.ses.host) hello(); lock(); } });
let wl; async function lock() { try { wl = await navigator.wakeLock?.request('screen'); } catch { /* desteklenmiyor */ } } export { lock };
