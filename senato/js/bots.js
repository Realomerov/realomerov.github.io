// Bot aklı: eksik oyuncuyu tamamlar, kopan oyuncunun yerine geçer.
import { T, LAWS, PROV, R, MINDS } from './data.js';
import { P, guilty, cheapest, cold, canDev, devHere, limitBad, devFar, strife, alive, owned, cities, hasProv, rent, rep, value, devCost, barred, askBad, pactOf, mate, need, goalDone, candidates, ports, voteKind, winAt } from './engine.js';
const rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)], best = (a, f) => a.map(x => [x, f(x) + rnd()]).sort((x, y) => y[1] - x[1])[0]?.[0];
const same = (s, id, i) => T[i].g ? cities(s, id).filter(j => T[j].g === T[i].g && j !== i).length : ports(s, id).length;
const mind = p => MINDS[p.mind] || { soz: 0.88, kasa: 1, cal: 0.45, ihbar: 1, plan: 1, oy: 1, kin: 10, hirs: 1 };
const foes = (s, p) => alive(s).filter(q => q !== p);
const danger = (s, p) => best(foes(s, p), q => rep(s, q) * 3 + (q.cand ? 40 : rep(s, q) >= winAt(s) - 3 ? 20 : 0) - (mate(s, p.id) === q.id ? 8 : 0) + (p.grudge === q.id ? mind(p).kin : 0));
function spot(s, p, i) {
  const t = T[i]; if (!t.p) return { forum: 150, surgun: -40, tapinak: p.cash > 400 ? 140 : 10, arena: p.cash > 300 ? 60 : 5, E: [150, 115, 85, 60][p.cards.length] || 0, O: 15 }[t.k];
  const o = s.tiles[i].o; if (!o) return p.cash >= t.p ? 110 + same(s, p.id, i) * 60 + (T[i].g && Object.keys(PROV).length ? 0 : 10) : 0;
  return o === p.id ? (T[i].g && devHere(s, { ...p, pos: i }).some(j => p.cash > T[j].p) ? 95 : 10) : mate(s, p.id) === o && !cold(s, p.id) ? 5 : -rent(s, i) * (p.cash < rent(s, i) * 1.5 ? 2 : 0.8);
}
// Susmanın fiyatı: huya göre çalınanın %15 ile %55’i, ortağa yarısı. Öndekine ve kin tuttuğuna susmaz.
const hushPrice = (s, p, q) => p.grudge === q.id || rep(s, q) >= winAt(s) - 3 ? null : Math.max(20, Math.round(s.prevLoot.n * (0.3 + 0.12 * mind(p).ihbar) * (mate(s, p.id) === q.id ? 0.5 : 1) / 10) * 10);
function lawScore(s, p, l) {
  const D = danger(s, p);
  const c = q => cities(s, q.id).filter(i => T[i].g === l.x).length, cash = [...alive(s)].sort((a, b) => b.cash - a.cash), con = s.consul === p.id;
  let v = con ? 60 : D.id === s.consul ? -45 : -12;
  if (l.k === 'zengin') v += cash[0] === p ? -80 : cash.at(-1) === p ? 80 : 0; if (l.k === 'evergi') v += c(p) * -50 + c(D) * 25; if (l.k === 'tesvik') v += c(p) * 45 - c(D) * 20;
  if (l.k === 'kamu') { const m = best(alive(s), q => cities(s, q.id).length); v += m === p ? -40 : 25; } if (['surgun', 'sorgu'].includes(l.k)) v += l.x === p.id ? -90 : l.x === mate(s, p.id) ? -20 : 25;
  if (l.k === 'barista') v += p.cand || D === p ? 60 : D.cand ? -60 : 0; if (l.k === 'denetim') v += pactOf(s, p.id) ? -40 : 25; if (l.k === 'af') v += cities(s, p.id).length > 4 ? -25 : 25; return v;
}
export function botMove(s, p) {
  if (p.debt) return { a: 'sell', i: cheapest(s, p) };
  if (goalDone(s, p) && (s.phase !== 'goal')) return { a: 'claim' };
  const F = foes(s, p), D = danger(s, p);
  if (s.phase === 'goal') return { a: 'goal', i: rnd() < 0.5 ? 0 : 1 };
  if (s.phase === 'turn') {
    if (s.stage === 'roll') return { a: 'roll' };
    if (s.stage === 'will') return { a: 'will', to: pick(F).id };
    if (s.stage === 'pick') { const [x, y] = s.dice; return { a: 'go', n: best([x, y, x + y], n => spot(s, p, (p.pos + n) % 40) + (p.pos + n >= 40 ? 150 : 0)) }; }
    if (s.stage === 'land') {
      const k = s.land.k, keep = 120 + s.round * 15;
      if (k === 'tapinak') return { a: p.cash >= 320 ? 'yes' : 'no' }; if (k === 'arena') return { a: p.cash > 300 && p.inf < 7 ? 'yes' : 'no' };
      if (k === 'port') return s.land.buy && p.cash >= 200 ? { a: 'yes' } : rnd() < 0.5 ? { a: 'no' } : { a: 'sail', to: best([5, 15, 25, 35].filter(i => i !== p.pos), i => spot(s, p, i)) };
      return { a: p.cash - T[p.pos].p >= (same(s, p.id, p.pos) ? 0 : keep) ? 'yes' : 'no' };
    }
    if (canDev(s, p)) { const x = pactOf(s, p.id), H = devHere(s, p), top = L => best(L, i => rent(s, i)), a = H.filter(i => x && x.pot >= devCost(s, i, p.id)), b = H.filter(i => p.cash - devCost(s, i, p.id) > 150); if (a.length && rnd() < 0.5) return { a: 'dev', i: top(a), pot: true }; if (b.length) return { a: 'dev', i: top(b) }; }
    if (p.cards.includes('mimar')) { const c = devFar(s, p).filter(i => p.cash - devCost(s, i, p.id) > 150); if (c.length) return { a: 'card', k: 'mimar', i: best(c, i => rent(s, i)) }; }
    if (p.cards.includes('santaj') && D.cash >= 80 && rnd() < 0.5) return { a: 'card', k: 'santaj', to: D.id };
    if (p.cards.includes('hatip') && p.inf < 8 && rnd() < 0.6) return { a: 'card', k: 'hatip' };
    if (p.cards.includes('casus') && rnd() < 0.3) return { a: 'card', k: 'casus', to: D.id };
    return { a: 'end' };
  }
  if (['elect', 'vote'].includes(s.phase) && p.infAt !== s.round && p.cash > 600 && p.inf < 6) return { a: 'inf' };
  if (s.phase === 'elect') { const c = candidates(s), me = c.includes(p), M = P(s, mate(s, p.id)), V = p.vow && c.find(q => q.id === p.vow.x);
    if (V && rnd() < mind(p).soz) return { a: 'elect', to: V.id, x: 0 }; if (M && c.includes(M) && (!me || rep(s, M) < winAt(s) - 3 && rnd() < 0.4)) return { a: 'elect', to: M.id, x: 0 };
    return { a: 'elect', to: me && rnd() < 0.8 * mind(p).hirs ? p.id : best(c, q => -rep(s, q) + (mate(s, p.id) === q.id ? 8 : 0)).id, x: me && p.goal?.k !== 'nufuz' ? Math.floor(rnd() * Math.min(4, p.inf + 1)) : 0 }; }
  const score = l => lawScore(s, p, l);
  if (s.phase === 'present') {
    const L = s.prevLoot;
    if (L?.n && L.p !== p.id && !P(s, L.p).dead && !s.hush?.ok) { // Önce sus payı iste; olmazsa ifşa et.
      if (!s.hush && L.n >= 60 && rep(s, P(s, L.p)) < winAt(s) - 3 && rnd() < 0.65) return { a: 'offer', k: 'trade', to: L.p, get: { cash: Math.round(L.n / 20) * 10 }, note: 'sus' };
      if (s.hush && s.hush.n < 30 && s.offers.some(o => o.id === s.hush.id)) return { a: 'wait' };
      // Suçlu insansa kısa bir süre onun teklifini bekler.
      if (!P(s, L.p).bot && P(s, L.p).online !== false && !s.hush?.id && (s.hush?.n || 0) < 15) return { a: 'wait' };
      return { a: 'expose' };
    }
    const mk = k => ({ k, x: LAWS[k].t === 'player' ? D.id : LAWS[k].t === 'prov' ? best(Object.keys(PROV), g => score({ k, x: g })) : null }), l = best(s.lawOpts.map(mk), score);
    return { a: 'law', ...l, t: s.treasury >= 100 ? (pactOf(s, p.id) && rnd() < 0.35 ? 'pot' : rnd() < mind(p).cal ? 'steal' : rnd() < 0.3 && s.treasury >= 25 * alive(s).length ? 'share' : 'keep') : 'keep' };
  }
  if (s.phase === 'vote') { if (p.vow && rnd() < mind(p).soz) return { a: 'vote', v: p.vow.x === 'evet', x: 0 }; const v = score(s.law) + rnd() * 24 - 12, m = Math.abs(v), x = Math.min(p.inf, p.goal?.k === 'nufuz' && !p.claimed ? 0 : m > 80 ? 3 : m > 50 ? 2 : m > 25 ? 1 : 0); return { a: 'vote', v: m < 6 ? null : v > 0, x }; }
  if (s.phase === 'result') return { a: 'ok', veto: s.out.pass && !s.out.veto && p.cards.includes('veto') && score(s.law) < -40 };
  const pot = pactOf(s, p.id)?.pot || 0;
  const go = p.cards.includes('hancer') && !barred(s) && (need(s) === 1 ? 0.6 : D.cand ? 0.95 : 0) > rnd();
  const plan = p.plot && !P(s, p.plot.x).dead && p.cards.includes('hancer') && !barred(s) && rnd() < mind(p).soz; // arada sözünü tutmaz
  const dagger = plan ? p.plot.x : go && !p.plot ? D.id : null, card = dagger || rnd() < 0.3 ? null : shadeMove(s, p, F, D);
  const W = p.plot && P(s, p.plot.w), snitch = !!W && !W.dead && p.inf > 0 && !dagger && !plan && rnd() < (rep(s, W) >= rep(s, p) ? 0.6 : 0.3) * mind(p).ihbar; if (snitch) return { a: 'night', snitch: true, steal: false };
  const junk = !dagger && !card && p.cards.length > 2 && !p.cards.includes('hancer') && rnd() < 0.6 ? ['casus', 'veto', 'fitne', 'hirsiz', 'sabotaj'].find(k => p.cards.includes(k)) : null;
  return { a: 'night', dagger, card, swap: junk, steal: pot >= 125 && rnd() < (p.goal?.k === 'kasa' && !p.claimed ? 0.6 : pot / 2200 * mind(p).kasa) };
}
function shadeMove(s, p, F, D) {
  if (p.cards.includes('hekim') && p.hp < R.hp) return { k: 'hekim' };
  if (p.cards.includes('fitne')) { const c = strife(s, p); if (c.length && (c.includes(D) || rnd() < 0.3)) return { k: 'fitne', to: (c.includes(D) ? D : pick(c)).id }; }
  if (p.cards.includes('sabotaj')) { const c = F.filter(q => q.id !== mate(s, p.id) && !hasProv(s, q.id, 'G')).flatMap(q => cities(s, q.id)); if (c.length) return { k: 'sabotaj', i: best(c, i => rent(s, i)) }; }
  if (p.cards.includes('hirsiz')) { const q = F.filter(q => q.cards.length); if (q.length) return { k: 'hirsiz', to: pick(q).id }; }
  return null;
}
// Oy sözünün bedeli: 0 bedava, null hiçbir fiyata. Ortak daha kolay ikna olur.
function vowPrice(s, p, q, x) {
  const M = mate(s, p.id) === q.id; if (x === p.id) return 0;
  if (['evet', 'hayir'].includes(x)) { const v = lawScore(s, p, s.law) * (x === 'evet' ? 1 : -1); return v > -10 ? 0 : v < -75 ? null : Math.ceil(-v * (M ? 0.8 : 1.8) * mind(p).oy / 50) * 50; }
  const r = rep(s, P(s, x)); const W = winAt(s); if (r >= W - 1) return null; return M && r < W - 3 ? 0 : Math.min(200, Math.max(50, Math.round((r >= W - 4 ? 200 : r >= W - 8 ? 100 : 50) * mind(p).oy / 50) * 50));
}
// Ret cümlesi hançeri olup olmadığını ya da kişiliğini ele vermez.
const NOPE = ['Onunla derdim yok.', 'Bu gece olmaz.', 'Adımı bu işe karıştırma.', 'Bana ne faydası var?', 'Dostum, inan ki çok isterdim.'];
// Yakalanan bot, yeni konsül insansa bazen kendisi sus payı önerir.
export const bribe = s => { const q = s.phase === 'present' && !s.hush && s.prevLoot && P(s, s.prevLoot.p); return q && q.bot && !P(s, s.consul).bot && guilty(s, q.id) >= 60 && q.cash >= 100 && s.prevLoot.n / 5 % 5 < 3 ? q : null; };
export function botDeal(s, p) {
  if (p.dead || ['lobby', 'goal', 'end'].includes(s.phase)) return null;
  const o = s.offers.find(x => x.to === p.id);
  if (o) {
    const q = P(s, o.from);
    if (o.k === 'pact') return { a: !pactOf(s, p.id) && !pactOf(s, q.id) && p.traitor < s.round && q.traitor < s.round && rep(s, q) < winAt(s) + 1 && p.grudge !== q.id ? 'accept' : 'refuse', id: o.id };
    if (o.k === 'trade' && s.prevLoot?.p === p.id && s.consul === q.id && !o.get.tiles.length && !o.get.inf && o.get.cash <= Math.min(p.cash, s.prevLoot.n)) return { a: 'accept', id: o.id }; // sus payı
    if (o.note === 'sus' && guilty(s, q.id)) { const w = hushPrice(s, p, q); return w != null && o.give.cash >= w ? { a: 'accept', id: o.id } : { a: 'refuse', id: o.id, why: w == null ? 'Bunu saklamam.' : `En az ${w} altın isterim.` }; }
    if (o.k === 'plot') {
      const z = P(s, o.x), no = why => ({ a: 'refuse', id: o.id, why }); if (!z || z.dead || barred(s)) return no('Bu gece olmaz.');
      if (p.plot) return no('Bu gece için sözüm var.'); if (p.grudge === q.id) return no('Sana bir daha güvenmem.'); if (mate(s, p.id) === z.id && rnd() < 0.7) return no('O benim ortağım.');
      if (!p.cards.includes('hancer')) return rnd() < 0.12 ? { a: 'accept', id: o.id } : no(pick(NOPE));
      return p.grudge === z.id || z === danger(s, p) || rep(s, z) >= rep(s, p) || rnd() < 0.4 ? { a: 'accept', id: o.id } : no(pick(NOPE));
    }
    if (o.k === 'oy' && p.vow) return { a: 'refuse', id: o.id, why: 'Bunu hiçbir fiyata yapmam.' };
    if (o.k === 'oy') { const w = vowPrice(s, p, q, o.x); return w != null && o.cash >= w ? { a: 'accept', id: o.id } : { a: 'refuse', id: o.id, why: w == null ? 'Bunu hiçbir fiyata yapmam.' : `En az ${w} altın isterim.` }; }
    if (o.k === 'split') return { a: rnd() < 0.6 ? 'accept' : 'refuse', id: o.id };
    const w = (x, get) => x.cash + x.inf * (get ? 60 : 130) + x.cards.length * (get ? 50 : 110) + x.tiles.reduce((a, i) => a + value(s, i) * (get ? 1.1 + same(s, p.id, i) * 0.45 : 1.5 + same(s, p.id, i) * 0.4) + 60, 0);
    // Karşı tarafa eyalet tamamlatmak pahalıdır.
    const gift = Object.keys(PROV).filter(g => { const n = o.get.tiles.filter(i => T[i].g === g).length; return n && n + cities(s, q.id).filter(i => T[i].g === g).length >= 3; }).length * 500;
    const ok = o.get.cash <= Math.max(0, p.cash - 150) && o.get.inf <= p.inf && o.get.tiles.every(i => s.tiles[i].o === p.id);
    // Karşısındakini zafer eşiğine taşıyacak şehri satmaz.
    if (o.get.tiles.length && !o.note) { const z = { ...s, tiles: { ...s.tiles } }; o.get.tiles.forEach(i => { z.tiles[i] = { ...z.tiles[i], o: q.id }; }); o.give.tiles.forEach(i => { z.tiles[i] = { ...z.tiles[i], o: p.id }; }); const r = rep(z, q); if (r >= winAt(s) && r > rep(s, q)) return { a: 'refuse', id: o.id, why: 'Seni Sezar yapacak şehri satmam.' }; }
    const gw = w(o.give, true), aw = w(o.get, false); if (ok && gw >= aw + gift) return { a: 'accept', id: o.id };
    return { a: 'refuse', id: o.id, why: o.note === 'sus' ? 'O kadar veremem.' : gw === 0 ? 'Karşılığında bir şey vermiyorsun.' : gw >= aw + gift ? 'Buna gücüm yetmez.' : gift && gw >= aw ? 'Sana eyalet tamamlatmam.' : gw >= (aw + gift) * 0.75 ? 'Yaklaştın, biraz daha ver.' : 'Çok az.' };
  }
  if (bribe(s) === p) return { a: 'offer', k: 'trade', to: s.consul, sus: true, cash: Math.min(p.cash, Math.round(s.prevLoot.n * (0.25 + rnd() * 0.2) / 10) * 10) };
  if (s.phase !== 'turn' || s.offers.some(x => x.from === p.id)) return null;
  if (voteKind(s) === 'elect' && rnd() < 0.12 && candidates(s).includes(p)) { const c = foes(s, p).filter(q => !q.vow && !limitBad(s, p, 'oy', q)); if (c.length) { const q = c.find(q => q.id === mate(s, p.id)) || pick(c); return { a: 'offer', k: 'oy', to: q.id, x: p.id, cash: mate(s, p.id) === q.id ? 0 : p.cash > 500 ? pick([50, 100]) : 0 }; } }
  if (!p.plot && p.cards.includes('hancer') && !askBad(s, p) && !barred(s) && rnd() < (danger(s, p).cand || p.grudge === danger(s, p).id && mind(p).kin > 20 || rep(s, danger(s, p)) > winAt(s) - 5 ? 0.8 : 0.35) * mind(p).plan) { // Suikast için ortak arar
    const D = danger(s, p), c = foes(s, p).filter(q => q !== D && !q.plot && !askBad(s, p, q) && mate(s, q.id) !== D.id); if (rep(s, D) >= 4 && c.length) return { a: 'offer', k: 'plot', to: pick(c).id, x: D.id };
  }
  if (!pactOf(s, p.id) && p.traitor < s.round && rnd() < 0.15) { const c = foes(s, p).filter(q => !pactOf(s, q.id) && q.traitor < s.round && !limitBad(s, p, 'pact', q)); if (c.length) return { a: 'offer', k: 'pact', to: best(c, q => -rep(s, q)).id }; }
  if (rnd() < 0.2) { // Eyaletini büyütecek şehre teklif
    const c = foes(s, p).filter(q => !limitBad(s, p, 'trade', q)).flatMap(q => cities(s, q.id)).filter(i => same(s, p.id, i)); if (c.length) { const i = pick(c), pay = Math.round(value(s, i) * (1.5 + rnd() * 0.6) / 10) * 10 + 60; if (p.cash > pay + 80) return { a: 'offer', k: 'trade', to: s.tiles[i].o, give: { cash: pay }, get: { tiles: [i] } }; }
  }
  return null;
}
