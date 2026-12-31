// Bot aklı: eksik oyuncuyu tamamlar, kopan oyuncunun yerine geçer.
import { TILES } from './data.js';
import { P, owned, rent, net, needs, pactOf, pactsOf, takeCost, maxBid, tileValue, income, other, isTraitor, nightCost, upCost, hasTekel } from './engine.js';
const rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)];
const mates = (s, p, i) => owned(s, p.id).filter(j => TILES[j].g === TILES[i].g && j !== i).length;
function spot(s, p, i) {
  const t = TILES[i];
  if (t.type !== 'prop') return { meydan: 90, gazete: 85, karaborsa: 50, terminal: 130, vergi: 75, karakol: 40 }[t.type];
  const o = s.tiles[i].owner, left = s.cfg.rounds - s.round;
  if (!o) return p.cash >= t.price ? 35 + income(s, i) * left + mates(s, p, i) * 70 + (p.goal?.g === t.g ? 120 : 0) : 5;
  if (o === p.id) return s.tiles[i].level < 3 && p.cash >= upCost(i, p) ? 20 + t.price * 0.15 * left : 5;
  return pactOf(s, o, p.id) ? 5 : -rent(s, i);
}
export function botMove(s, p) {
  const best = a => a.map(x => [x, spotOf(x) + rnd() * 40]).sort((x, y) => y[1] - x[1])[0][0];
  let spotOf;
  const foes = s.players.filter(q => q !== p && !pactOf(s, p.id, q.id)), rich = [...(foes.length ? foes : s.players.filter(q => q !== p))].sort((a, b) => net(s, b.id) - net(s, a.id))[0];
  if (s.phase === 'goal') return { a: 'goal', i: rnd() < 0.5 ? 0 : 1 };
  if (s.phase === 'move') { spotOf = c => spot(s, p, (p.pos + c) % 24) + (p.pos + c >= 24 ? 100 : 0); return { a: 'move', card: best(p.cards) }; }
  if (s.phase === 'tile') {
    const d = s.pend[p.id];
    if (d.type === 'terminal') { spotOf = i => spot(s, p, i); return { a: 'tile', to: best(TILES.map((_, i) => i).filter(i => i !== 12)) }; }
    if (d.type === 'karaborsa') return p.inf >= 5 ? { a: 'tile', op: 'sell' } : p.cash > 350 ? { a: 'tile', op: 'buy' } : { a: 'tile', pass: true };
    if (d.type === 'vergi') return { a: 'tile', target: rich.id };
    if (d.type === 'buy' || d.type === 'up') return { a: 'tile' };
    if (d.type === 'take') return d.can && p.cash >= takeCost(s, d.tile) && !hasTekel(s, d.tile) && s.tiles[d.tile].owner !== p.id && !pactOf(s, s.tiles[d.tile].owner, p.id) && mates(s, p, d.tile) === 2 ? { a: 'tile' } : { a: 'tile', pass: true };
    const t = TILES[d.tile].price, b = Math.min(maxBid(p), Math.round(t * (1 + rnd() * 0.35 + mates(s, p, d.tile) * 0.2) / 10) * 10);
    return b >= t ? { a: 'tile', bid: b } : { a: 'tile', pass: true };
  }
  if (s.phase === 'council') {
    const sc = l => {
      const mine = owned(s, p.id), av = s.players.reduce((a, q) => a + net(s, q.id), 0) / s.players.length, lead = net(s, p.id) - av;
      switch (l.k) {
        case 'vergi': return -mine.filter(i => TILES[i].g === l.g).length * 60 + 15; case 'tesvik': return mine.filter(i => TILES[i].g === l.g).length * 50 - 15;
        case 'servet': case 'maas': return lead > 0 ? -80 : 80; case 'sorusturma': return l.p === p.id ? -200 : pactOf(s, l.p, p.id) ? -10 : 50; case 'odul': return l.p === p.id ? 200 : -40;
        case 'denetim': return pactsOf(s, p.id).length ? -50 : 50; case 'ortak': return pactsOf(s, p.id).length ? 60 : -50; case 'imar': return mine.length ? 60 : -40;
        case 'serbest': return mine.length > 3 ? 30 : -30; case 'tavan': return mine.length > 3 ? -30 : 30; case 'dosya': return s.crimes.some(c => c.by === p.id && c.r === s.round - 1) ? -60 : 30;
        default: return 0;
      }
    };
    const a = sc(s.laws[0]) + rnd() * 20, b = sc(s.laws[1]) + rnd() * 20, d = Math.abs(a - b);
    return { a: 'vote', pick: a >= b ? 0 : 1, extra: Math.min(p.inf, d > 120 ? 2 : d > 60 ? 1 : 0) };
  }
  const last = s.round >= s.cfg.rounds;
  const betray = pactsOf(s, p.id).filter(x => p.goal?.k !== 'sadik' && x.pot >= 100 && rnd() < (last ? 0.45 : p.goal?.k === 'hain' && !p.st.betray ? 0.4 : x.pot / 2500)).map(x => x.id);
  const o = [{ type: 'kulis', w: last ? 0.1 : 3 }, { type: 'nobet', w: 1.5 }, { type: 'soygun', target: pick(foes.length ? foes : [rich]).id, w: last ? 5 : 2.5 }, { type: 'skandal', target: rich.id, w: last ? 0 : 0.8 }];
  const tl = foes.flatMap(q => owned(s, q.id)).sort((a, b) => tileValue(s, b) - tileValue(s, a))[0];
  if (tl !== undefined) o.push({ type: 'sabotaj', target: tl, w: s.tiles[tl].level > 1 ? 2 : 0.5 });
  const ok = o.filter(x => (x.type === 'kulis' || s.fx.curfew !== s.round) && nightCost(s, p, x.type, x.target) <= p.inf);
  let r = rnd() * ok.reduce((a, x) => a + x.w, 0); const c = ok.find(x => (r -= x.w) <= 0) || ok[0];
  return { a: 'night', type: c.type, target: c.target, betray };
}
// Bota gelen tekliflere cevap; bekleyen yoksa ara sıra kendisi ortaklık önerir.
export function botDeal(s, p) {
  const o = s.offers.find(x => x.to === p.id);
  if (o) {
    if (o.kind !== 'trade') return { a: o.kind === 'split' ? (rnd() < 0.6 ? 'accept' : 'refuse') : !isTraitor(s, p) && !isTraitor(s, P(s, o.from)) && pactsOf(s, p.id).length < 2 && !p.kin[o.from] ? 'accept' : 'refuse', id: o.id };
    const w = (x, mine) => x.cash + x.inf * 45 + x.tiles.reduce((a, i) => a + tileValue(s, i) * (1.25 + (mine ? 0.4 : 0.25) * mates(s, p, i)), 0);
    const can = o.get.cash <= p.cash && o.get.inf <= p.inf;
    return { a: can && w(o.give) >= w(o.get, true) * 1.05 ? 'accept' : 'refuse', id: o.id };
  }
  if (s.phase === 'move' && rnd() < 0.25 && !isTraitor(s, p) && pactsOf(s, p.id).length < 2) {
    const c = s.players.filter(q => q !== p && !pactOf(s, p.id, q.id) && !isTraitor(s, q) && pactsOf(s, q.id).length < 2 && !p.kin[q.id] && !s.offers.some(x => [x.from, x.to].includes(p.id) && [x.from, x.to].includes(q.id)));
    if (c.length && !s.offers.some(x => x.from === p.id)) return { a: 'offer', kind: 'pact', to: pick(c).id };
  }
  return null;
}
