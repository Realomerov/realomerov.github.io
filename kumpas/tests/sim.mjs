// node kumpas/tests/sim.mjs — binlerce bot oyunu oynatıp motoru ve dengeyi sınar.
import * as E from '../js/engine.js';
import { botMove, botDeal } from '../js/bots.js';
import { CHARS } from '../js/data.js';
import assert from 'node:assert';
const N = +process.argv[2] || 2000, win = {}, played = {}, goals = {}, tot = [], gap = []; let betrays = 0, pacts = 0, deals = 0, lead = 0, own = 0, neg = 0;
for (let g = 0; g < N; g++) {
  const n = 3 + g % 6, s = E.newGame('p0');
  for (let i = 0; i < n; i++) assert.equal(E.addPlayer(s, { id: 'p' + i, secret: 'GIZLI', name: 'O' + i }), null);
  s.cfg.rounds = [6, 8, 10][g % 3]; assert.equal(E.act(s, 'p0', { a: 'start' }), null);
  let half; for (let k = 0; s.phase !== 'end'; k++) {
    assert(k < 5000, 'oyun takıldı: ' + s.phase);
    if (!half && s.round > s.cfg.rounds / 2) half = [...s.players].sort((a, b) => E.net(s, b.id) - E.net(s, a.id))[0].id;
    for (const p of [...s.players]) { const d = Math.random() < .3 && botDeal(s, p); if (d) { const e = E.act(s, p.id, d); if (!e && d.a === 'accept') deals++; } }
    if (Math.random() < .02) { E.force(s); continue; }
    for (const p of [...s.players]) if (E.needs(s, p.id)) { const m = botMove(s, p); const e = E.act(s, p.id, m); assert.equal(e, null, JSON.stringify([e, m, s.phase, s.pend[p.id]])); break; }
    for (const p of s.players) assert(Number.isFinite(p.cash) && p.inf >= 0 && Number.isInteger(p.inf), 'bozuk para/nüfuz');
    const v = JSON.stringify(E.view(s, 'p1')); assert(!v.includes('GIZLI')); if (s.phase !== 'end' && !E.openBooks(s)) assert(E.view(s, 'p1').players.every(p => p.id === 'p1' || (p.cash === undefined && p.goal === undefined)));
  }
  const r = s.result.rows; const w = E.P(s, r[0].id); if (half === w.id) lead++;
  win[w.char] = (win[w.char] || 0) + n; s.players.forEach(p => { played[p.char] = (played[p.char] || 0) + 1; betrays += p.st.betray; if (p.cash < 0) neg++; });
  r.forEach(x => { const k = x.goal.t.includes('Baronu') ? 'Baron' : x.goal.t; goals[k] ||= [0, 0]; goals[k][x.ok ? 0 : 1]++; tot.push(x.total); });
  gap.push(1 - r[1].total / r[0].total); own += Object.values(s.tiles).filter(t => t.owner).length / 18;
}
const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
console.log('oyun', N, '| ort. servet', Math.round(avg(tot)), '| 1.-2. farkı %', (avg(gap) * 100).toFixed(1), '| yarıdaki lider kazandı %', (lead / N * 100).toFixed(0), '| ihanet/oyun', (betrays / N).toFixed(2), '| anlaşma/oyun', (deals / N).toFixed(1), '| sahipli mülk %', (own / N * 100).toFixed(0), '| borçlu biten %', (neg / tot.length * 100).toFixed(1));
console.log('karakter kazanma endeksi (1=adil)', Object.fromEntries(Object.keys(CHARS).map(c => [c, +((win[c] || 0) / played[c]).toFixed(2)])));
console.log('gündem başarı %', Object.fromEntries(Object.entries(goals).map(([k, [a, b]]) => [k, Math.round(a / (a + b) * 100)])));
