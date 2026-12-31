// node senato/tests/sim.mjs [oyun sayısı] — botlarla oynatır, kuralları ve dengeyi sınar.
import * as E from '../js/engine.js'; import { botMove, botDeal } from '../js/bots.js'; import { R, CARDS } from '../js/data.js'; import assert from 'node:assert';
if (process.env.V) Object.assign(R, JSON.parse(process.env.V)); const N = +process.argv[2] || 2000, NS = (process.argv[3] || '3,4').split(',').map(Number), S = {}, add = (k, v) => (S[k] ||= []).push(v), pow = {}, gl = {}, how = {};
for (let g = 0; g < N; g++) {
  const n = NS[g % NS.length], s = E.newGame('p0'); for (let i = 0; i < n; i++) assert.equal(E.addPlayer(s, { id: 'p' + i, secret: 'GIZLI', bot: true, name: 'O' + i }), null);
  assert.equal(E.act(s, 'p0', { a: 'start' }), null); if (process.env.INSAN) s.players.forEach((p, i) => { if (i % 2) p.bot = false; }); let k = 0, moves = 0, lead7; const deckN = s.deck.length + s.players.reduce((a, p) => a + p.cards.length, 0);
  while (s.phase !== 'end') {
    assert(k++ < 20000, 'takıldı ' + s.phase + s.stage);
    if (Math.random() < .15) for (const p of [...s.players]) { const d = botDeal(s, p); if (d) { const e = E.act(s, p.id, d); if (!e && d.a === 'accept') add('anlaşma', g); } }
    if (s.phase === 'end') break; if (Math.random() < .003) { E.force(s); continue; }
    const p = s.players.find(p => E.needs(s, p.id)); assert(p, 'kimse beklenmiyor ' + s.phase); const m = botMove(s, p), human = !p.bot; if (m.note === 'sus' || m.a === 'wait') p.bot = true; const e = E.act(s, p.id, m); if (human) p.bot = false; assert.equal(e, null, JSON.stringify([e, m, s.phase, s.stage, s.land])); if (m.a === 'sell') add('borç satışı', g); if (m.a === 'roll') { add('el', p.cards.length); add('hançerli', p.cards.includes('hancer') ? 1 : 0); } if (m.a === 'law') add('hz', s.treasury); if (s.phase === 'turn') moves++;
    if (s.round === 7 && !lead7) lead7 = [...E.alive(s)].sort((a, b) => E.rep(s, b) - E.rep(s, a))[0].id;
    let c = s.deck.length; for (const q of s.players) { assert(Number.isInteger(q.cash) && q.cash >= 0 && q.inf >= 0, 'para ' + q.cash); c += q.cards.length; if (q.dead) assert(q.dead > R.safe); if (s.hush?.ok && !s.hush.c) { s.hush.c = 1; add('sus payı', g); } } assert.equal(c, deckN, 'kart sayısı');
    assert(Number.isInteger(s.treasury) && s.treasury >= 0, 'hazine ' + s.treasury);
    if (s.phase !== 'end') { const v = E.view(s, 'p1'), j = JSON.stringify(v); assert(!j.includes('GIZLI')); assert(v.deck === undefined && v.hist === undefined); assert(v.players.every(q => q.id === 'p1' || (q.cash === undefined && q.goal === undefined && q.inf === undefined))); }
  }
  const w = E.P(s, s.result.rows[0].id); how[s.result.how] = (how[s.result.how] || 0) + 1; add('tur', s.round); add('tur' + n, s.round); add('iflas', s.log.length && s.players.filter(p => p.dead && !p.fell).length); add('suikast ölümü', s.players.filter(p => p.fell).length); add('elenen', s.players.filter(p => p.dead).length); add('hançerlenen', s.stabbed.length); add('kasa kaçırma', s.players.reduce((a, p) => a + p.st.loot, 0));
  add('lider7', w.id === lead7 ? 1 : 0); add('ilk sıra', s.order[0] === w.id ? n : 0); add('hırsız konsül', s.hist.filter(h => h.t.startsWith('Konsül')).length); add('tam eyalet', s.players.reduce((a, p) => a + E.provs(s, p.id).length, 0));
  s.players.forEach(p => { gl[p.goal.k] ||= [0, 0, 0]; gl[p.goal.k][0]++; p.claimed && gl[p.goal.k][1]++; p === w && gl[p.goal.k][2]++; });
}
const avg = a => a.reduce((x, y) => x + y, 0) / a.length; const T = [...S.tur].sort((a, b) => a - b);
console.log('oyun', N, how, '| tur ort', avg(S.tur).toFixed(1), NS.map(n => `${n} kişi ${avg(S['tur' + n]).toFixed(1)}`).join(', '), '%10/%50/%90/max', T[N * .1 | 0], T[N * .5 | 0], T[N * .9 | 0], T.at(-1));
for (const k of ['elenen', 'iflas', 'suikast ölümü', 'hançerlenen', 'kasa kaçırma', 'hırsız konsül', 'tam eyalet', 'lider7', 'ilk sıra']) console.log(k, avg(S[k]).toFixed(2)); console.log('sus payı/oyun', ((S['sus payı'] || []).length / N).toFixed(2)); console.log('anlaşma/oyun', (S.anlaşma.length / N).toFixed(1));
console.log('ajanda: tamamlama% / kazanma endeksi', Object.fromEntries(Object.entries(gl).map(([k, [a, b, c]]) => [k, `${(b / a * 100).toFixed(0)}% ${(c / a * 3.43).toFixed(2)}`])));
if (process.env.INSAN) console.log('borç satışı/oyun', ((S['borç satışı'] || []).length / N).toFixed(1));
const ort = a => (a || []).reduce((x, y) => x + y, 0) / (a?.length || 1); console.log('el ort', ort(S.el).toFixed(2), 'hançeri olan', ort(S['hançerli']).toFixed(2), 'hazine ort', ort(S.hz).toFixed(0));
