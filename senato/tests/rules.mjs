// node senato/tests/rules.mjs — kurallardaki bilinen açıkların kapalı kaldığını sınar.
import * as E from '../js/engine.js'; import assert from 'node:assert';
const mk = (n = 4) => { const s = E.newGame('p0'); for (let i = 0; i < n; i++) E.addPlayer(s, { id: 'p' + i, secret: 'x', name: 'O' + i }); E.act(s, 'p0', { a: 'start' }); s.players.forEach(p => E.act(s, p.id, { a: 'goal', i: 0 })); return s; };
const ok = (s, id, a) => assert.equal(E.act(s, id, a), null, JSON.stringify(a)), no = (s, id, a) => assert.ok(E.act(s, id, a), 'izin verildi: ' + JSON.stringify(a));
const turns = s => { while (s.phase === 'turn') { s.players.forEach(p => p.cash = 1000); E.act(s, s.cur, E.plain(s, E.P(s, s.cur))); } };
const elect = (s, to) => { turns(s); assert.equal(s.phase, 'elect'); s.players.forEach(p => ok(s, p.id, { a: 'elect', to })); assert.equal(s.consul, to); };
const law = (s, t) => { const k = s.lawOpts[0]; ok(s, s.consul, { a: 'law', k, x: { evergi: 'S', tesvik: 'S', surgun: 'p3', sorgu: 'p3' }[k], t }); };
const rest = s => { for (const ph of ['vote', 'result', 'night']) { const r = s.round; s.players.forEach(p => s.phase === ph && s.round === r && ok(s, p.id, E.plain(s, p))); } };
{ // 1. konsül çalar, 2. konsül görüp susar, 3. konsül göremez
  const s = mk(); elect(s, 'p0'); s.treasury = 400; law(s, 'steal'); rest(s); turns(s); law(s, 'keep'); rest(s);
  assert.equal(E.view(s, 'p1').prevLoot, null); elect(s, 'p1');
  assert.deepEqual(E.view(s, 'p1').prevLoot, { p: 'p0', n: 200 }); for (const q of ['p0', 'p2', 'p3']) { const v = E.view(s, q); assert.equal(v.prevLoot, null); assert.equal(v.treasury, null); assert.ok(!('loot' in v) && !('hist' in v) && !('hush' in v)); }
  ok(s, 'p0', { a: 'offer', k: 'trade', to: 'p1', give: { cash: 100 }, get: {} }); ok(s, 'p1', { a: 'accept', id: s.offers[0].id });
  law(s, 'keep'); rest(s); turns(s); law(s, 'keep'); rest(s); elect(s, 'p2');
  assert.equal(E.view(s, 'p2').prevLoot, null, '3. konsül görmemeli'); no(s, 'p2', { a: 'expose' }); assert.ok(!s.log.some(l => /çal/.test(l.t))); assert.ok(s.hist.some(h => /sustu/.test(h.t)));
}
{ // ifşa: hırsız −3, ifşa eden +1; ikinci kez ifşa edilemez
  const s = mk(); elect(s, 'p0'); s.treasury = 400; law(s, 'steal'); rest(s); turns(s); law(s, 'keep'); rest(s); elect(s, 'p1'); const a = E.P(s, 'p0').rep, b = E.P(s, 'p1').rep; ok(s, 'p1', { a: 'expose' }); assert.equal(E.P(s, 'p0').rep, a - 3); assert.equal(E.P(s, 'p1').rep, b + 1); no(s, 'p1', { a: 'expose' });
}
{ // ödünç limanla ajanda açılamaz; tur başında da elindeyse açılır
  const s = mk(), p = E.P(s, 'p0'); p.goal = { k: 'liman' }; s.tiles[5].o = 'p0'; s.tiles[15].o = 'p1'; ok(s, 'p1', { a: 'offer', k: 'trade', to: 'p0', give: { tiles: [15] }, get: {} }); ok(s, 'p0', { a: 'accept', id: s.offers[0].id }); no(s, 'p0', { a: 'claim' });
  elect(s, 'p2'); law(s, 'keep'); rest(s); no(s, 'p0', { a: 'claim' });
  turns(s); law(s, 'keep'); rest(s); ok(s, 'p0', { a: 'claim' }); // ödünç olmadığı belli
}
{ // boş kasayı danışıklı kaçırmak ajandayı açmaz; yasa sonucu açıkken pazarlık kapalı
  const s = mk(); ok(s, 'p0', { a: 'offer', k: 'pact', to: 'p1' }); ok(s, 'p1', { a: 'accept', id: s.offers[0].id }); elect(s, 'p2'); law(s, 'keep'); s.players.forEach(p => ok(s, p.id, { a: 'vote', v: null })); no(s, 'p0', { a: 'offer', k: 'trade', to: 'p3', give: { cash: 10 }, get: {} });
  s.players.forEach(p => ok(s, p.id, { a: 'ok' })); s.players.forEach(p => ok(s, p.id, { a: 'night', steal: p.id === 'p0' })); assert.equal(E.P(s, 'p0').st.loot, 0);
}
console.log('kurallar tamam');
{ // ortak kasadan geliştirme kasadan düşer, ortak haber alır, ortaksız olmaz
  const s = mk(), c = s.cur, p = E.P(s, c), q = s.players.find(x => x !== p); s.stage = 'act'; s.tiles[1].o = c; no(s, c, { a: 'dev', i: 1, pot: true }); s.pacts.push({ id: 'x', m: [c, q.id], pot: 100, age: 2 }); const m = p.cash, d = E.devCost(s, 1, c);
  ok(s, c, { a: 'dev', i: 1, pot: true }); assert.equal(p.cash, m); assert.equal(s.pacts[0].pot, 100 - d); assert.equal(s.tiles[1].l, 1); assert.ok(q.priv.some(z => z.b && /ortak kasadan/.test(z.t)));
}
console.log('ortak kasa tamam');
{ // konsülün ortağı hazineyi ve yasaları görür, masa görmez; ortak kasaya kaçırmanın suçu konsülündür
  const s = mk(); elect(s, 'p0'); no(s, 'p0', { a: 'law', k: s.lawOpts[0], x: 'S', t: 'pot' });
  s.pacts.push({ id: 'x', m: ['p0', 'p1'], pot: 50, age: 1 }); s.treasury = 400; const o = [...s.lawOpts];
  assert.deepEqual(E.view(s, 'p1').lawOpts, o); assert.equal(E.view(s, 'p1').treasury, 400); assert.equal(E.view(s, 'p2').treasury, null); assert.deepEqual(E.view(s, 'p2').lawOpts, []);
  law(s, 'pot'); assert.equal(s.pacts[0].pot, 250); assert.equal(s.treasury, 200); assert.ok(!E.P(s, 'p2').priv.some(z => /kaçır/.test(z.t))); s.pacts.push(); s.sub = {}; s.law = { k: 'af', x: null };
  rest(s); s.treasury = 0; turns(s); law(s, 'keep'); s.law = { k: 'af', x: null }; rest(s); elect(s, 'p1'); assert.deepEqual(E.view(s, 'p1').prevLoot, { p: 'p0', n: 200 });
  const a = E.P(s, 'p1').rep; ok(s, 'p1', { a: 'expose' }); assert.equal(E.P(s, 'p1').rep, a + 1);
}
console.log('konsülün ortağı tamam');
{ // seçimde eşitlik: itibarı düşük olan; yasada eşitlik: geçmez. Çekilen kart başkasına görünmez.
  const s = mk(4); turns(s); s.players.forEach((p, i) => { p.rep = i === 1 ? -9 : 0; }); s.players.forEach((p, i) => ok(s, p.id, { a: 'elect', to: i < 2 ? 'p0' : 'p1', x: 0 })); assert.equal(s.consul, 'p1');
  s.pacts = []; law(s, 'keep'); s.fx = {}; const n = s.players.map(p => E.provs?.(s, p.id)?.length); if (!n.some(Boolean)) { s.players.forEach((p, i) => ok(s, p.id, { a: 'vote', v: i < 2, x: 0 })); assert.equal(s.out.pass, false); }
  E.P(s, 'p0').here = 'gizli'; assert.ok(!JSON.stringify(E.view(s, 'p2')).includes('gizli')); assert.equal(E.view(s, 'p0').players[0].here, 'gizli');
}
console.log('eşitlik tamam');
{ // suikast planı: hedef görmez, iki hançer tutar; sözünü tutmayan belli olur
  const s = mk(); const [a, b, z, w] = s.players; a.cards = ['hancer']; b.cards = ['hancer']; no(s, a.id, { a: 'offer', k: 'plot', to: b.id, x: a.id });
  ok(s, a.id, { a: 'offer', k: 'plot', to: b.id, x: z.id }); assert.equal(E.view(s, z.id).offers.length, 0); ok(s, b.id, { a: 'accept', id: s.offers[0].id });
  for (const q of [z, w]) assert.ok(!E.view(s, q.id).players.some(p => p.plot)); assert.equal(E.view(s, a.id).players[0].plot.x, z.id);
  elect(s, w.id); s.lawOpts = ['af', 'acikoy']; law(s, 'keep'); s.players.forEach(p => ok(s, p.id, { a: 'vote', v: false })); s.players.forEach(p => ok(s, p.id, { a: 'ok' })); a.cards = ['hancer']; b.cards = ['hancer']; z.cards = []; const r = z.rep, ra = a.rep;
  s.players.forEach(p => ok(s, p.id, { a: 'night', dagger: p === a || p === b ? z.id : null })); assert.equal(z.rep, r - 4); assert.equal(a.rep, ra + 2); assert.ok(!a.plot);
}
console.log('suikast planı tamam');
{ // sus payı defteri kapatır: para alındıktan sonra ifşa edilemez, bir daha istenemez
  const s = mk(); elect(s, 'p0'); s.treasury = 400; law(s, 'steal'); rest(s); turns(s); law(s, 'keep'); rest(s); elect(s, 'p1');
  ok(s, 'p1', { a: 'offer', k: 'trade', to: 'p0', give: {}, get: { cash: 100 } }); assert.equal(s.offers[0].note, 'sus'); const r = E.P(s, 'p0').rep; ok(s, 'p0', { a: 'accept', id: s.offers[0].id });
  no(s, 'p1', { a: 'expose' }); assert.equal(E.P(s, 'p0').rep, r); assert.equal(E.view(s, 'p1').prevLoot, null); console.log('sus payı tamam');
}
{ // eski sürümden kalan, gecede kilitlenmiş kayıt açılınca yürür
  const s = mk(); elect(s, 'p0'); law(s, 'keep'); for (const ph of ['vote', 'result']) s.players.forEach(p => s.phase === ph && ok(s, p.id, E.plain(s, p)));
  delete s.shade; s.players.forEach(p => s.sub[p.id] = { dagger: null, steal: false }); const r = s.round; E.revive(s); assert.equal(s.round, r + 1); assert.equal(s.phase, 'turn'); console.log('eski kayıt tamam');
}
