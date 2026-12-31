// Saf oyun motoru: DOM ve ağ bilmez. Durumu yalnızca masayı kuran telefon değiştirir.
import { TILES, GROUPS, CHARS, NIGHT, COLORS, START_CASH, START_INF, MAX_PACTS, MAX_PLAYERS, MIN_PLAYERS } from './data.js';

const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const r5 = x => Math.round(x / 5) * 5;
export const uid = () => Math.random().toString(36).slice(2, 10);
const int = x => Number.isInteger(x) && x >= 0;

/* ---------- sorgular (istemci görünümüyle de çalışır) ---------- */
export const P = (s, id) => s.players.find(p => p.id === id);
export const owned = (s, id) => Object.keys(s.tiles).filter(i => s.tiles[i].owner === id).map(Number);
export const upCost = (i, p) => r5(TILES[i].price * 0.6 * (p?.char === 'muteahhit' ? 0.7 : 1));
export const tileValue = (s, i) => TILES[i].price + (s.tiles[i].level - 1) * r5(TILES[i].price * 0.6);
export const antitrust = s => (s.fx.antitrust || 0) >= s.round;
export function hasTekel(s, i) {
  const o = s.tiles[i].owner;
  return !!o && !antitrust(s) && TILES.every((t, j) => t.g !== TILES[i].g || s.tiles[j].owner === o);
}
export const income = (s, i) => r5(TILES[i].price * 0.15) * s.tiles[i].level * (hasTekel(s, i) ? 2 : 1) * ((s.fx.boost?.[TILES[i].g] || 0) >= s.round ? 2 : 1);
export const rent = (s, i) => r5(r5(TILES[i].price * 0.4) * s.tiles[i].level * (hasTekel(s, i) ? 2 : 1) * (s.fx.rent?.round === s.round ? s.fx.rent.mul : 1));
export const takeCost = (s, i) => r5(tileValue(s, i) * 1.5);
export const pactOf = (s, a, b) => s.pacts.find(x => x.m.includes(a) && x.m.includes(b));
export const pactsOf = (s, a) => s.pacts.filter(x => x.m.includes(a));
export const other = (pact, id) => pact.m[0] === id ? pact.m[1] : pact.m[0];
export const propWorth = (s, id) => owned(s, id).reduce((a, i) => a + tileValue(s, i), 0);
export const net = (s, id) => P(s, id).cash + propWorth(s, id) + pactsOf(s, id).reduce((a, x) => a + x.pot / 2, 0);
export const isTraitor = (s, p) => (p.hain || 0) >= s.round;
export const openBooks = s => (s.fx.open || 0) >= s.round;
export const buyCost = (i, p) => r5(TILES[i].price * (p?.char === 'emlakci' ? 0.85 : 1));
export function nightCost(s, p, type, target) {
  if (type === 'soygun' && p.char === 'kabadayi') return 0;
  const victim = type === 'sabotaj' ? s.tiles[target]?.owner : target;
  if (NIGHT[type].crime && victim && p.kin?.[victim]) return 0;
  return NIGHT[type].cost;
}

/* ---------- gizli gündemler ---------- */
export function goalText(s, g) {
  if (g.k === 'grup') return { t: `${GROUPS[g.g].name} Baronu`, d: `Oyun sonunda ${GROUPS[g.g].name} bölgesinde en az 2 mülkün olsun.`, b: 350 };
  return {
    hain: { t: 'Yılan', d: 'En az bir ortağını sat ve kasayı kap.', b: 300 },
    sadik: { t: 'Sadık Dost', d: 'Kimseyi satma ve oyunu en az bir ortaklıkla bitir.', b: 300 },
    yeralti: { t: 'Yeraltı Kralı', d: 'Başarılı 3 gece suçu işle (soygun, sabotaj, skandal).', b: 350 },
    kukla: { t: 'Kukla Ustası', d: `En az ${g.n} oylamada kazanan tarafta ol.`, b: 300 },
    rakip: { t: 'Can Düşmanı', d: `Oyunu şu kişiden zengin bitir: ${P(s, g.p)?.name}.`, b: 250 },
    emlak: { t: 'Toprak Ağası', d: `Oyun sonunda en az ${g.n} mülkün olsun.`, b: 350 },
    baskan: { t: 'Koltuk Sevdası', d: 'Oyun bittiğinde başkan sen ol.', b: 300 },
  }[g.k];
}
function goalDone(s, p) {
  const g = p.goal, st = p.st;
  switch (g.k) {
    case 'grup': return owned(s, p.id).filter(i => TILES[i].g === g.g).length >= 2;
    case 'hain': return st.betray > 0;
    case 'sadik': return !st.tried && pactsOf(s, p.id).length > 0;
    case 'yeralti': return st.crime >= 3;
    case 'kukla': return st.votes >= g.n;
    case 'rakip': return net(s, p.id) > net(s, g.p);
    case 'emlak': return owned(s, p.id).length >= g.n;
    case 'baskan': return s.mayor === p.id;
  }
}
function dealGoals(s) {
  const n = s.players.length;
  const deck = shuffle([...GROUPS.map((_, g) => ({ k: 'grup', g })), ...['hain', 'sadik', 'yeralti', 'baskan'].flatMap(k => [{ k }, { k }]),
    { k: 'kukla', n: Math.ceil(s.cfg.rounds * 0.7) }, { k: 'emlak', n: n > 5 ? 3 : n > 3 ? 4 : 5 }]);
  for (const p of s.players) {
    const a = deck.shift(), j = deck.findIndex(x => x.k !== a.k);
    p.goalOpts = [a, deck.splice(j, 1)[0]];
    if (Math.random() < 0.3) p.goalOpts[1] = { k: 'rakip', p: pick(s.players.filter(x => x !== p)).id };
  }
}

/* ---------- yasalar ---------- */
const byNet = s => [...s.players].sort((a, b) => net(s, b.id) - net(s, a.id));
const LAWS = {
  vergi: { mk: s => { const gs = [...new Set(Object.keys(s.tiles).filter(i => s.tiles[i].owner).map(i => TILES[i].g))]; return gs.length ? { g: pick(gs) } : null; },
    t: l => `${GROUPS[l.g].name} Vergisi`, d: l => `${GROUPS[l.g].name} bölgesinde mülkü olanlar, seviye başına 50₺ öder.`,
    f: (s, l) => { for (const i in s.tiles) if (s.tiles[i].owner && TILES[i].g === l.g) P(s, s.tiles[i].owner).cash -= 50 * s.tiles[i].level; } },
  tesvik: { late: 1, mk: () => ({ g: rnd(6) }), t: l => `${GROUPS[l.g].name} Teşviki`, d: l => `${GROUPS[l.g].name} mülkleri iki sabah boyunca çift gelir getirir.`,
    f: (s, l) => { (s.fx.boost ||= {})[l.g] = s.round + 1; } },
  servet: { t: () => 'Servet Vergisi', d: () => 'En zengin oyuncu 200₺ öder, en fakir ikisi 100’er ₺ alır.',
    f: s => { const o = byNet(s); o[0].cash -= 200; o.slice(-2).forEach(p => p.cash += 100); return `Ödeyen: ${o[0].name}. Alanlar: ${o.slice(-2).map(p => p.name).join(', ')}.`; } },
  tekel: { late: 1, t: () => 'Tekel Karşıtı Yasa', d: () => 'Gelecek turun sonuna kadar tekellerin çift geliri ve zorla satışa karşı koruması kalkar.', f: s => { s.fx.antitrust = s.round + 1; } },
  yasak: { t: () => 'Sokağa Çıkma Yasağı', d: () => 'Bu gece kulis dışında gece işi yok. Ortağını satmak yine serbest.', f: s => { s.fx.curfew = s.round; } },
  seffaf: { late: 1, t: () => 'Şeffaflık Yasası', d: () => 'Gelecek turun sonuna kadar herkesin parası ve nüfuzu açık.', f: s => { s.fx.open = s.round + 1; } },
  tavan: { late: 1, t: () => 'Kira Tavanı', d: () => 'Gelecek tur bütün kiralar yarıya iner.', f: s => { s.fx.rent = { round: s.round + 1, mul: 0.5 }; } },
  serbest: { late: 1, t: () => 'Serbest Piyasa', d: () => 'Gelecek tur bütün kiralar iki katına çıkar.', f: s => { s.fx.rent = { round: s.round + 1, mul: 2 }; } },
  denetim: { mk: s => s.pacts.length ? {} : null, t: () => 'Ortaklık Denetimi', d: () => 'Bütün ortak kasaların yarısına el konur.', f: s => s.pacts.forEach(x => x.pot = r5(x.pot / 2)) },
  ortak: { mk: s => s.pacts.length ? {} : null, t: () => 'Ortaklık Teşviki', d: () => 'Bütün ortak kasalara 80₺ eklenir.', f: s => s.pacts.forEach(x => x.pot += 80) },
  maas: { t: () => 'Dar Gelirli Desteği', d: () => 'Fakir yarı kişi başı 120₺ alır.',
    f: s => { const o = byNet(s).slice(-Math.floor(s.players.length / 2)); o.forEach(p => p.cash += 120); return `Alanlar: ${o.map(p => p.name).join(', ')}.`; } },
  sorusturma: { mk: s => ({ p: pick(byNet(s).slice(0, Math.ceil(s.players.length / 2))).id }), t: (l, s) => `Soruşturma: ${P(s, l.p).name}`, d: (l, s) => `${P(s, l.p).name} 150₺ ve 2 nüfuz kaybeder.`,
    f: (s, l) => { const p = P(s, l.p); p.cash -= 150; p.inf = Math.max(0, p.inf - 2); } },
  odul: { mk: s => ({ p: pick(byNet(s).slice(-Math.ceil(s.players.length / 2))).id }), t: (l, s) => `Şehir Ödülü: ${P(s, l.p).name}`, d: (l, s) => `${P(s, l.p).name} 180₺ alır.`, f: (s, l) => { P(s, l.p).cash += 180; } },
  imar: { t: () => 'İmar Affı', d: () => 'Herkesin en ucuz yükseltilebilir mülkü bedavaya bir seviye çıkar.',
    f: s => s.players.forEach(p => { const i = owned(s, p.id).filter(i => s.tiles[i].level < 3)[0]; if (i !== undefined) s.tiles[i].level++; }) },
  dosya: { mk: s => s.crimes.some(c => c.r === s.round - 1 && !c.exposed) ? {} : null, t: () => 'Gizli Dosyalar', d: () => 'Dün geceki bütün suçların faili açıklanır.',
    f: s => { const c = s.crimes.filter(c => c.r === s.round - 1 && !c.exposed); c.forEach(x => x.exposed = true); return c.map(x => crimeText(s, x)).join(' '); } },
};
export const crimeText = (s, c) => `${P(s, c.by).name} → ${P(s, c.to).name}: ${NIGHT[c.k].name.toLocaleLowerCase('tr')}${c.tile != null ? ' (' + TILES[c.tile].name + ')' : ''}${c.caught ? ', yakalandı' : ''}.`;
function drawLaws(s) {
  const last = s.round >= s.cfg.rounds, out = [];
  for (const k of shuffle(Object.keys(LAWS))) {
    const L = LAWS[k];
    if ((last && L.late) || s.usedLaws.slice(-6).includes(k)) continue;
    const a = L.mk ? L.mk(s) : {};
    if (!a) continue;
    const l = { k, ...a };
    out.push({ ...l, t: L.t(l, s), d: L.d(l, s) });
    if (out.length === 2) break;
  }
  s.usedLaws.push(...out.map(l => l.k));
  s.laws = out;
}

/* ---------- akış ---------- */
export function newGame(hostPid) {
  return { v: 1, epoch: 1, ver: 1, hostPid, phase: 'lobby', round: 0, cfg: { rounds: 8, timer: 0 }, players: [], tiles: {}, pacts: [], offers: [], fx: {}, log: [], crimes: [], usedLaws: [], laws: [], sub: {}, pend: {}, report: null, mayor: null, deadline: 0 };
}
export function addPlayer(s, { id, secret, name, bot }) {
  if (s.phase !== 'lobby') return 'Oyun başlamış.';
  if (s.players.length >= MAX_PLAYERS) return 'Masa dolu.';
  name = String(name || '').trim().slice(0, 12);
  if (!name) return 'İsim yaz.';
  if (s.players.some(p => p.name.toLocaleLowerCase('tr') === name.toLocaleLowerCase('tr'))) return 'Bu isim masada var, başka bir isim seç.';
  const free = Object.keys(CHARS).filter(c => !s.players.some(p => p.char === c));
  s.players.push({ id, secret, name, bot: !!bot, online: true, char: pick(free), color: COLORS.find(c => !s.players.some(p => p.color === c)),
    pos: 0, cash: START_CASH, inf: START_INF, cards: [1, 2, 3, 4, 5, 6], kin: {}, hain: 0, guard: false, priv: null, st: { betray: 0, betrayed: 0, tried: 0, crime: 0, votes: 0, robbed: 0, stolen: 0, rent: 0, trades: 0 } });
  return null;
}
const log = (s, i, t) => { s.log.push({ r: s.round, i, t }); if (s.log.length > 90) s.log.shift(); };
function setPhase(s, ph) { s.phase = ph; s.sub = {}; s.pend = {}; s.deadline = s.cfg.timer && ph !== 'end' ? Date.now() + s.cfg.timer * 1000 * (ph === 'move' ? 1.5 : 1) : 0; }
function start(s) {
  if (s.players.length < MIN_PLAYERS) return `En az ${MIN_PLAYERS} oyuncu gerekli. Eksikse bot ekle.`;
  s.players = shuffle(s.players);
  TILES.forEach((t, i) => { if (t.type === 'prop') s.tiles[i] = { owner: null, level: 1 }; });
  s.round = 1; s.mayor = pick(s.players).id;
  dealGoals(s); setPhase(s, 'goal');
  log(s, '🏛️', `Oyun başladı. İlk başkan: ${P(s, s.mayor).name}.`);
}
export const needs = (s, id) => s.phase === 'tile' ? !!s.pend[id] && !s.pend[id].done : ['goal', 'move', 'council', 'night'].includes(s.phase) && !s.sub[id];
function advance(s) {
  for (let guard = 0; guard < 10; guard++) {
    if (['lobby', 'end'].includes(s.phase) || s.players.some(p => needs(s, p.id))) return;
    if (s.phase === 'goal') { drawLaws(s); setPhase(s, 'move'); }
    else if (s.phase === 'move') doMoves(s);
    else if (s.phase === 'tile') { if (s.stage === 'term') landAll(s); else setPhase(s, 'council'); }
    else if (s.phase === 'council') doVote(s);
    else if (s.phase === 'night') doNight(s);
  }
}
function doMoves(s) {
  const sub = s.sub; setPhase(s, 'tile'); s.stage = 'term';
  for (const p of s.players) {
    const c = sub[p.id].card;
    p.cards = p.cards.filter(x => x !== c);
    if (p.cards.length <= 2) p.cards = [1, 2, 3, 4, 5, 6];
    p.pos += c;
    if (p.pos >= 24) { p.pos -= 24; p.cash += 100; }
    if (TILES[p.pos].type === 'terminal') s.pend[p.id] = { type: 'terminal' };
  }
}
function landAll(s) {
  s.stage = 'land'; s.pend = {};
  const spots = {};
  for (const p of s.players) (spots[p.pos] ||= []).push(p);
  for (const p of s.players) {
    const i = p.pos, t = TILES[i];
    if (t.type === 'meydan') { p.cash += 100; log(s, t.icon, `${p.name} Meydan’da durdu: +100₺.`); }
    else if (t.type === 'gazete') { p.inf += 2; log(s, t.icon, `${p.name} Gazete’de: +2 nüfuz.`); }
    else if (t.type === 'karakol') { p.guard = true; log(s, t.icon, `${p.name} Karakol’da. Bu gece korunuyor.`); }
    else if (t.type === 'karaborsa') s.pend[p.id] = { type: 'karaborsa' };
    else if (t.type === 'vergi') s.pend[p.id] = { type: 'vergi' };
    else if (t.type === 'prop') {
      const o = s.tiles[i].owner;
      if (!o) {
        const c = spots[i].filter(x => x.cash >= buyCost(i, x));
        if (!c.includes(p)) log(s, t.icon, `${p.name} ${t.name} önünden bakıp geçti.`);
        else s.pend[p.id] = c.length > 1 ? { type: 'auction', tile: i, vs: c.filter(x => x !== p).map(x => x.id) } : { type: 'buy', tile: i };
      } else if (o === p.id) {
        if (s.tiles[i].level < 3 && p.cash >= upCost(i, p)) s.pend[p.id] = { type: 'up', tile: i };
      } else if (pactOf(s, o, p.id)) log(s, t.icon, `${p.name}, ortağı ${P(s, o).name} sayesinde ${t.name} için kira ödemedi.`);
      else {
        const r = rent(s, i), O = P(s, o);
        p.cash -= r; O.cash += r; O.st.rent += r;
        log(s, t.icon, `${p.name} → ${O.name}: ${r}₺ kira (${t.name}).`);
        s.pend[p.id] = { type: 'take', tile: i, paid: r, can: p.cash >= takeCost(s, i) && !hasTekel(s, i) };
      }
    }
  }
}
function actTile(s, p, a) {
  const d = s.pend[p.id];
  if (!d || d.done) return 'Şu an yapacak bir şeyin yok.';
  const t = d.tile != null ? TILES[d.tile] : null, T = d.tile != null ? s.tiles[d.tile] : null, no = !!a.pass;
  if (d.type === 'terminal') {
    if (!int(a.to) || a.to > 23 || TILES[a.to].type === 'terminal') return 'Bir kare seç.';
    p.pos = a.to; log(s, '🚌', `${p.name} Terminal’den ${TILES[a.to].name} karesine geçti.`);
  } else if (d.type === 'karaborsa') {
    if (a.op === 'buy') { if (p.cash < 100) return '100₺ gerekli.'; p.cash -= 100; p.inf += 2; }
    else if (a.op === 'sell') { if (p.inf < 2) return '2 nüfuz gerekli.'; p.inf -= 2; p.cash += 150; }
    else if (!no) return 'Bir seçenek seç.';
    log(s, '🕶️', no ? `${p.name} Karaborsa’da kimseyle göz göze gelmedi.` : `${p.name} Karaborsa’da bir iş çevirdi.`);
  } else if (d.type === 'vergi') {
    if (!no) { const v = P(s, a.target); if (!v || v === p) return 'Birini seç.'; v.cash -= 120; p.cash += 60; log(s, '🧾', `${p.name}, ${v.name} hakkında ihbarda bulundu: 120₺ ceza.`); }
  } else if (d.type === 'buy') {
    if (!no) { const c = buyCost(d.tile, p); if (p.cash < c) return 'Paran yetmiyor.'; p.cash -= c; T.owner = p.id; T.level = 1; log(s, t.icon, `${p.name} ${t.name} mülkünü aldı.`); }
  } else if (d.type === 'up') {
    if (!no) { if (T.owner !== p.id || T.level > 2) return 'Bu mülk artık yükseltilemez.'; const c = upCost(d.tile, p); if (p.cash < c) return 'Paran yetmiyor.'; p.cash -= c; T.level++; log(s, t.icon, `${p.name} ${t.name} mülkünü ${T.level}. seviyeye çıkardı.`); }
  } else if (d.type === 'take') {
    if (!no) {
      const c = takeCost(s, d.tile), O = P(s, T.owner);
      if (!O || O === p) return 'Bu mülk zaten sende.';
      if (pactOf(s, O.id, p.id)) return 'Ortağının mülküne el koyamazsın.';
      if (hasTekel(s, d.tile)) return 'Tekel koruması var.';
      if (p.cash < c) return 'Paran yetmiyor.';
      p.cash -= c; O.cash += c; T.owner = p.id;
      log(s, '⚔️', `${p.name}, ${O.name} oyuncusunun ${t.name} mülkünü ${c}₺ ile zorla aldı!`);
    }
  } else if (d.type === 'auction') {
    if (no) d.bid = 0;
    else { if (!int(a.bid) || a.bid < t.price) return `En az ${t.price}₺ vermelisin.`; if (a.bid > maxBid(p)) return 'Paran yetmiyor.'; d.bid = a.bid; }
    d.done = true;
    const all = s.players.filter(x => s.pend[x.id]?.type === 'auction' && s.pend[x.id].tile === d.tile);
    if (all.every(x => s.pend[x.id].done)) {
      const ok = all.filter(x => s.pend[x.id].bid > 0 && x.cash >= bidPay(x, s.pend[x.id].bid));
      const w = shuffle(ok).sort((x, y) => s.pend[y.id].bid - s.pend[x.id].bid || owned(s, x.id).length - owned(s, y.id).length)[0];
      if (w) { const b = s.pend[w.id].bid; w.cash -= bidPay(w, b); T.owner = w.id; log(s, '🔨', `${t.name} ihalesi ${b}₺ ile ${w.name} oyuncusuna gitti. (${all.map(x => `${x.name}: ${s.pend[x.id].bid ? s.pend[x.id].bid + '₺' : 'çekildi'}`).join(', ')})`); }
      else log(s, '🔨', `${t.name} ihalesinden alıcı çıkmadı.`);
      all.forEach(x => delete s.pend[x.id]);
    }
    return null;
  }
  delete s.pend[p.id];
  return null;
}
export const bidPay = (p, b) => p.char === 'emlakci' ? r5(b * 0.85) : b;
export const maxBid = p => Math.max(0, Math.floor((p.char === 'emlakci' ? p.cash / 0.85 : p.cash) / 10) * 10);

function doVote(s) {
  const tot = [0, 0], sides = [[], []], abst = [], spent = {};
  for (const p of s.players) {
    const v = s.sub[p.id];
    if (v.pick == null) { abst.push(p.id); continue; }
    const x = Math.min(v.extra, p.inf); p.inf -= x; spent[p.id] = x;
    tot[v.pick] += x + (p.char === 'avukat' ? 2 : 1); sides[v.pick].push(p.id);
  }
  const tie = tot[0] === tot[1], mv = s.sub[s.mayor].pick;
  const w = tie ? (mv ?? rnd(2)) : tot[0] > tot[1] ? 0 : 1, l = s.laws[w];
  sides[w].forEach(id => P(s, id).st.votes++);
  const extra = LAWS[l.k].f(s, l) || '';
  // Kazanan tarafa en çok nüfuz yatıran, yeni başkan olur. Eşitlikte koltuk el değiştirmez.
  const max = Math.max(0, ...sides[w].map(id => spent[id]));
  const top = sides[w].filter(id => spent[id] === max);
  const old = s.mayor;
  if (max > 0 && top.length === 1) s.mayor = top[0];
  s.report = { id: uid(), kind: 'vote', round: s.round, laws: s.laws, tot, sides, abst, w, tie, extra, mayor: s.mayor, changed: old !== s.mayor };
  log(s, '🏛️', `Yasa geçti: ${l.t} (${tot[w]}–${tot[1 - w]}). ${extra}`);
  if (old !== s.mayor) log(s, '🎖️', `Yeni başkan: ${P(s, s.mayor).name}.`);
  setPhase(s, 'night');
}

function doNight(s) {
  const sub = s.sub, news = [], priv = {}, acts = {};
  const tell = (id, t) => (priv[id] ||= []).push(t);
  const curfew = s.fx.curfew === s.round;
  for (const p of s.players) {
    let a = sub[p.id];
    if (a.type !== 'kulis') {
      const c = nightCost(s, p, a.type, a.target);
      if (curfew || p.inf < c) { a = { type: 'kulis' }; tell(p.id, 'Gece işin suya düştü, onun yerine kulis yaptın.'); }
      else p.inf -= c;
    }
    acts[p.id] = a;
    if (a.type === 'nobet') p.guard = true;
    if (a.type === 'kulis') p.inf += 1;
  }
  // 1) İhanetler
  for (const x of [...s.pacts]) {
    const b = x.m.filter(id => (sub[id].betray || []).includes(x.id));
    if (!b.length) continue;
    s.pacts = s.pacts.filter(y => y !== x);
    b.forEach(id => { const p = P(s, id); p.st.tried++; p.hain = s.round + 2; });
    const [A, B] = x.m.map(id => P(s, id));
    if (b.length === 2) news.push({ i: '🔥', h: 'İKİSİ DE HAİN ÇIKTI', t: `${A.name} ve ${B.name} aynı gece birbirini sattı. ${x.pot}₺’lik kasa kül oldu.` });
    else {
      const h = P(s, b[0]), v = P(s, other(x, b[0]));
      h.cash += x.pot; h.st.betray++; v.st.betrayed++; v.kin[h.id] = true;
      news.push({ i: '🐍', h: 'ORTAĞINI SATTI', t: `${h.name}, ${v.name} ile ortak kasayı boşaltıp kaçtı: ${x.pot}₺.` });
      tell(v.id, `${h.name} sana kazık attı. İntikam hakkın var: ona karşı ilk suçun bedava ve iki kat etkili.`);
    }
    log(s, '🐍', news.at(-1).t);
  }
  // 2) Suçlar
  const nightCrimes = [];
  const robBase = Object.fromEntries(s.players.map(p => [p.id, p.cash]));
  for (const p of shuffle(s.players)) {
    const a = acts[p.id];
    if (!NIGHT[a.type].crime) continue;
    const vid = a.type === 'sabotaj' ? s.tiles[a.target].owner : a.target, v = P(s, vid);
    if (!v || v === p) { tell(p.id, 'Hedef el değiştirmiş, gece işin boşa çıktı.'); continue; }
    const c = { r: s.round, by: p.id, to: v.id, k: a.type, tile: a.type === 'sabotaj' ? a.target : null };
    const x2 = p.kin[v.id] ? 2 : 1; if (x2 === 2) delete p.kin[v.id];
    s.crimes.push(c); nightCrimes.push(c);
    if (v.guard) {
      c.caught = c.exposed = true; p.cash -= 100; v.cash += 100;
      news.push({ i: '🚨', h: 'SUÇÜSTÜ', t: `${p.name}, ${v.name} nöbetteyken yakalandı ve 100₺ ödedi.` });
      continue;
    }
    p.st.crime++;
    if (a.type === 'soygun') {
      const kb = p.char === 'kabadayi', amt = Math.max(0, Math.min((kb ? 250 : 200) * x2, r5(Math.max(0, robBase[v.id]) * (kb ? 0.22 : 0.15) * x2)));
      v.cash -= amt; p.cash += amt; p.st.stolen += amt; v.st.robbed += amt;
      news.push({ i: '🔦', h: 'GECE SOYGUNU', t: `${v.name} evine dönünce kasayı açık buldu. Fail meçhul.` });
      tell(v.id, `Soyuldun: ${amt}₺ gitti.`); tell(p.id, `Soygun tamam: ${v.name} oyuncusundan ${amt}₺ aldın.`);
    } else if (a.type === 'sabotaj') {
      const T = s.tiles[a.target]; T.level = Math.max(1, T.level - x2); T.dark = true;
      news.push({ i: '🧨', h: 'PATLAMA', t: `${TILES[a.target].name} (${v.name}) sabote edildi. Fail meçhul.` });
      tell(p.id, `${TILES[a.target].name} sabotajı tamam.`);
    } else {
      const l = Math.min(v.inf, 2 * x2); v.inf -= l;
      news.push({ i: '📸', h: 'SKANDAL', t: `${v.name} manşetlere düştü. Fotoğrafları kimin sızdırdığı bilinmiyor.` });
      tell(v.id, `Skandal yüzünden ${l} nüfuz kaybettin.`); tell(p.id, `Skandal tuttu: ${v.name} ${l} nüfuz kaybetti.`);
    }
  }
  // 3) Casuslar ve gazeteci
  for (const p of s.players) {
    const a = acts[p.id];
    if (a.type === 'casus') {
      const v = P(s, a.target), g = goalText(s, v.goal), b = acts[v.id];
      tell(p.id, `${v.name} dosyası: ${v.cash}₺, ${v.inf} nüfuz. Gizli gündemi: ${g.t} (${g.d}) Bu gece: ${NIGHT[b.type].name}.`);
    }
    if (p.char === 'gazeteci') { const c = pick(nightCrimes.filter(c => c.by !== p.id && !c.exposed)); if (c) tell(p.id, `Muhabirin fısıldadı: ${crimeText(s, c)}`); }
  }
  if (!news.length) news.push({ i: '🌙', h: 'SAKİN BİR GECE', t: 'Kimsenin burnu kanamadı. Bu da şüpheli.' });
  // 4) Sabah
  const last = s.round >= s.cfg.rounds;
  if (!last) {
    const inc = Object.fromEntries(s.players.map(p => [p.id, 0]));
    for (const i in s.tiles) if (s.tiles[i].owner && !s.tiles[i].dark) inc[s.tiles[i].owner] += income(s, i);
    for (const p of s.players) {
      const parts = [`mülk ${inc[p.id]}₺`]; let sum = inc[p.id];
      if (s.mayor === p.id) { sum += 50; parts.push('başkan maaşı 50₺'); }
      if (p.char === 'tefeci' && p.cash > 0) { const f = Math.min(60, r5(p.cash * 0.08)); sum += f; parts.push(`faiz ${f}₺`); }
      if (p.cash < 0) { const f = r5(-p.cash * 0.1); sum -= f; parts.push(`borç faizi −${f}₺`); }
      p.cash += sum; p.inf += 1;
      tell(p.id, `Sabah hesabı: ${sum}₺ (${parts.join(', ')}) ve +1 nüfuz.`);
    }
    for (const x of s.pacts) { x.pot += 50 + 10 * x.age + (x.m.some(id => P(s, id).char === 'diplomat') ? 25 : 0); x.age++; }
  }
  for (const i in s.tiles) delete s.tiles[i].dark;
  for (const p of s.players) { p.guard = false; p.priv = priv[p.id] || []; }
  s.report = { id: uid(), kind: 'dawn', round: s.round, news };
  news.forEach(n => n.i !== '🐍' && log(s, n.i, n.t));
  if (last) return finish(s);
  s.round++; s.laws = []; drawLaws(s); setPhase(s, 'move');
}
function finish(s) {
  const rows = s.players.map(p => {
    const pot = pactsOf(s, p.id).reduce((a, x) => a + x.pot / 2, 0), g = goalText(s, p.goal), ok = goalDone(s, p);
    const row = { id: p.id, cash: p.cash, prop: propWorth(s, p.id), pot, goal: g, ok, bonus: ok ? g.b : 0 };
    row.total = row.cash + row.prop + row.pot + row.bonus; return row;
  }).sort((a, b) => b.total - a.total);
  const best = (k, i, t, f) => { const p = [...s.players].sort((a, b) => b.st[k] - a.st[k])[0]; return p.st[k] > 0 ? { i, t, n: p.name, d: f(p.st[k]) } : null; };
  s.result = { rows, awards: [best('betray', '🐍', 'Yılın Haini', n => `${n} ortağını sattı`), best('betrayed', '🥲', 'Saf Kalpli', n => `${n} kez satıldı`), best('stolen', '🔦', 'Gece Kuşu', n => `${n}₺ çaldı`),
    best('robbed', '🫥', 'Yolunacak Kaz', n => `${n}₺ çaldırdı`), best('rent', '🏠', 'Ev Sahibi', n => `${n}₺ kira topladı`), best('trades', '🤝', 'Pazarlıkçı', n => `${n} takas yaptı`)].filter(Boolean),
    crimes: s.crimes.map(c => ({ r: c.r, t: crimeText(s, c) })) };
  s.offers = []; setPhase(s, 'end');
}

/* ---------- pazarlık ---------- */
const side = x => ({ cash: x?.cash || 0, inf: x?.inf || 0, tiles: [...new Set(x?.tiles || [])] });
function badSide(s, id, x) {
  const p = P(s, id);
  if (!int(x.cash) || !int(x.inf) || !Array.isArray(x.tiles)) return 'Geçersiz teklif.';
  if (x.cash > Math.max(0, p.cash)) return `${p.name}: para yetmiyor.`;
  if (x.inf > p.inf) return `${p.name}: nüfuz yetmiyor.`;
  if (x.tiles.some(i => s.tiles[i]?.owner !== id)) return `${p.name}: mülk artık onda değil.`;
  return null;
}
function canPact(s, a, b) {
  if (pactOf(s, a, b)) return 'Zaten ortaksınız.';
  for (const id of [a, b]) {
    if (isTraitor(s, P(s, id))) return `${P(s, id).name} hain damgalı. ${P(s, id).hain}. tur bitene kadar ortaklık kuramaz.`;
    if (pactsOf(s, id).length >= MAX_PACTS) return `${P(s, id).name}: en fazla ${MAX_PACTS} ortaklık olabilir.`;
  }
  return null;
}
function deal(s, p, a) {
  if (a.a === 'offer') {
    const q = P(s, a.to); if (!q || q === p) return 'Kime?';
    if (s.offers.filter(o => o.from === p.id).length >= 4) return 'Önce bekleyen tekliflerini temizle.';
    const o = { id: uid(), kind: a.kind, from: p.id, to: q.id };
    if (a.kind === 'trade') {
      o.give = side(a.give); o.get = side(a.get);
      if (![o.give, o.get].some(x => x.cash || x.inf || x.tiles.length)) return 'Boş teklif olmaz.';
      const e = badSide(s, p.id, o.give); if (e) return e;
      // Karşı tarafın parası gizli olduğundan burada ipucu verilmez; kabul anında kontrol edilir.
      if (!int(o.get.cash) || !int(o.get.inf) || o.get.tiles.some(i => s.tiles[i]?.owner !== q.id)) return 'Geçersiz teklif.';
    } else {
      if (s.offers.some(x => x.kind === a.kind && [x.from, x.to].includes(p.id) && [x.from, x.to].includes(q.id))) return 'Aranızda zaten bekleyen bir teklif var.';
      if (a.kind === 'pact') { const e = canPact(s, p.id, q.id); if (e) return e; }
      else if (a.kind === 'split') { if (!pactOf(s, p.id, q.id)) return 'Ortak değilsiniz.'; }
      else return 'Geçersiz teklif.';
    }
    s.offers.push(o); return null;
  }
  const o = s.offers.find(x => x.id === a.id);
  if (!o || ![o.from, o.to].includes(p.id)) return 'Bu teklif artık yok.';
  const drop = () => { s.offers = s.offers.filter(x => x !== o); };
  if (a.a === 'refuse') { drop(); return null; }
  if (o.to !== p.id) return 'Bu teklifi karşı taraf kabul etmeli.';
  const q = P(s, o.from);
  if (o.kind === 'trade') {
    const e = badSide(s, p.id, o.get) || (badSide(s, q.id, o.give) ? 'Karşı taraf artık bu teklifi karşılayamıyor.' : null); if (e) return e;
    const mv = (A, B, x) => { A.cash -= x.cash; B.cash += x.cash; A.inf -= x.inf; B.inf += x.inf; x.tiles.forEach(i => s.tiles[i].owner = B.id); };
    mv(q, p, o.give); mv(p, q, o.get); p.st.trades++; q.st.trades++;
    const n = [...o.give.tiles, ...o.get.tiles].map(i => TILES[i].name);
    log(s, '🤝', `${q.name} ve ${p.name} el sıkıştı${n.length ? ': ' + n.join(', ') + ' el değiştirdi' : '. Masadan ne geçtiği belli değil'}.`);
  } else if (o.kind === 'pact') {
    const e = canPact(s, p.id, q.id); if (e) return e;
    s.pacts.push({ id: uid(), m: [q.id, p.id], pot: 0, age: 0 }); log(s, '🫱', `${q.name} ve ${p.name} ortak oldu.`);
  } else {
    const x = pactOf(s, p.id, q.id); if (x) { p.cash += x.pot / 2; q.cash += x.pot / 2; s.pacts = s.pacts.filter(y => y !== x); log(s, '💔', `${q.name} ve ${p.name} kasayı bölüşüp dostça ayrıldı.`); }
  }
  drop(); return null;
}

/* ---------- tek giriş noktası: hata metni ya da null döner ---------- */
export function act(s, pid, a) {
  const p = P(s, pid); if (!p) return 'Masada değilsin.';
  const e = act2(s, p, a) || null;
  if (!e) advance(s);
  return e;
}
function act2(s, p, a) {
  const host = p.id === s.hostPid;
  if (s.phase === 'lobby') {
    if (a.a === 'char') { if (!CHARS[a.c]) return 'Yok öyle biri.'; if (s.players.some(q => q !== p && q.char === a.c)) return 'Bu karakteri başkası kaptı.'; p.char = a.c; return null; }
    if (a.a === 'leave' && !host) { s.players = s.players.filter(q => q !== p); return null; }
    if (!host) return 'Bunu yalnızca masa sahibi yapabilir.';
    if (a.a === 'cfg') { if ([6, 8, 10].includes(a.rounds)) s.cfg.rounds = a.rounds; if ([0, 60, 120].includes(a.timer)) s.cfg.timer = a.timer; return null; }
    if (a.a === 'bot') return addPlayer(s, { id: 'b' + uid(), secret: uid(), bot: true, name: ['Şevket', 'Nermin', 'Cavit', 'Müjgan', 'Rıfkı', 'Perihan', 'Hulusi'].find(n => !s.players.some(q => q.name === n)) });
    if (a.a === 'kick') { if (a.id === p.id) return 'Kendini atamazsın.'; s.players = s.players.filter(q => q.id !== a.id); return null; }
    if (a.a === 'start') return start(s);
    return 'Oyun başlamadı.';
  }
  if (host && a.a === 'again' && s.phase === 'end') {
    const f = newGame(s.hostPid); const old = s.players, chars = Object.fromEntries(old.map(q => [q.id, q.char]));
    Object.assign(s, f, { epoch: s.epoch, ver: s.ver, cfg: s.cfg }); delete s.result; delete s.stage;
    old.forEach(q => { addPlayer(s, q); });
    s.players.forEach(q => q.char = chars[q.id]); return null;
  }
  if (s.phase === 'end') return 'Oyun bitti.';
  if (host && a.a === 'force') { force(s); return null; }
  if (host && a.a === 'tobot') { const q = P(s, a.id); if (!q || q === p) return 'Olmaz.'; q.bot = !q.bot; return null; }
  if (['offer', 'accept', 'refuse'].includes(a.a)) return deal(s, p, a);
  if (a.a === 'sell') {
    const T = s.tiles[a.tile]; if (T?.owner !== p.id) return 'Bu mülk sende değil.';
    const c = r5(tileValue(s, a.tile) * 0.6); p.cash += c; T.owner = null; T.level = 1; log(s, '🏦', `${p.name} ${TILES[a.tile].name} mülkünü bankaya sattı.`); return null;
  }
  // Telefon, gördüğü evreyi de yollar: geç kalan bir seçim yanlış evreye işlenmesin.
  if (a.ph && a.ph !== s.phase) return 'Geç kaldın, evre değişti.';
  if (a.a === 'goal' && s.phase === 'goal') { if (!p.goalOpts[a.i]) return 'Seçim yap.'; p.goal = p.goalOpts[a.i]; s.sub[p.id] = {}; return null; }
  if (a.a === 'move' && s.phase === 'move') { if (!p.cards.includes(a.card)) return 'Bu kart elinde yok.'; s.sub[p.id] = { card: a.card }; return null; }
  if (a.a === 'tile' && s.phase === 'tile') return actTile(s, p, a);
  if (a.a === 'vote' && s.phase === 'council') {
    if (![0, 1, null].includes(a.pick)) return 'Oy ver.'; const x = a.pick == null ? 0 : a.extra || 0;
    if (!int(x) || x > p.inf) return 'Nüfuzun yetmiyor.'; s.sub[p.id] = { pick: a.pick, extra: x }; return null;
  }
  if (a.a === 'night' && s.phase === 'night') {
    const N = NIGHT[a.type]; if (!Object.hasOwn(NIGHT, a.type)) return 'Bir iş seç.';
    if (a.type !== 'kulis' && s.fx.curfew === s.round) return 'Sokağa çıkma yasağı var.';
    if (N.target === 'player' && (!P(s, a.target) || a.target === p.id)) return 'Birini seç.';
    if (N.target === 'tile' && (!s.tiles[a.target]?.owner || s.tiles[a.target].owner === p.id)) return 'Bir mülk seç.';
    if (nightCost(s, p, a.type, a.target) > p.inf) return 'Nüfuzun yetmiyor.';
    const mine = pactsOf(s, p.id).map(x => x.id);
    s.sub[p.id] = { type: a.type, target: N.target ? a.target : null, betray: (Array.isArray(a.betray) ? a.betray : []).filter(i => mine.includes(i)) }; return null;
  }
  return 'Geç kaldın, evre değişti.';
}
// Süre bitince ya da masa sahibi beklemekten sıkılınca: seçmeyenler için en sade hamle.
export function force(s) {
  const ph = s.phase, st = s.stage;
  for (const p of s.players) {
    if (s.phase !== ph || (ph === 'tile' && s.stage !== st)) break;
    if (!needs(s, p.id)) continue;
    act(s, p.id, ph === 'goal' ? { a: 'goal', i: 0 } : ph === 'move' ? { a: 'move', card: Math.min(...p.cards) } : ph === 'council' ? { a: 'vote', pick: null }
      : ph === 'night' ? { a: 'night', type: 'kulis' } : s.pend[p.id].type === 'terminal' ? { a: 'tile', to: 13 } : { a: 'tile', pass: true });
  }
}
/* ---------- bir oyuncunun görmeye hakkı olan durum ---------- */
export function view(s, pid) {
  const open = openBooks(s), end = s.phase === 'end', me = P(s, pid);
  const { crimes, sub, pend, players, offers, usedLaws, laws, deadline, seen, ...pub } = s;
  return { ...pub, me: pid, left: deadline ? Math.max(0, deadline - Date.now()) : null,
    laws: ['council', 'night'].includes(s.phase) || me?.char === 'lobici' ? laws : [],
    offers: offers.filter(o => o.from === pid || o.to === pid),
    sub: sub[pid] || null, pend: pend[pid] || null, acks: seen?.[pid] || [],
    players: players.map(p => {
      const { secret, goal, goalOpts, priv, kin, cash, inf, guard, st, ...q } = p;
      q.ready = !needs(s, p.id);
      if (p.id === pid) Object.assign(q, { cash, inf, goal, goalOpts, priv, kin, guard, st }); else if (open || end) Object.assign(q, { cash, inf });
      return q;
    }) };
}
