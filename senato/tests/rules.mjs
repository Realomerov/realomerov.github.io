// node senato/tests/rules.mjs — kurallardaki bilinen açıkların kapalı kaldığını sınar.
import { T } from '../js/data.js';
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
{ // ifşa: hırsız −2, ifşa eden +1; ikinci kez ifşa edilemez
  const s = mk(); elect(s, 'p0'); s.treasury = 400; law(s, 'steal'); rest(s); turns(s); law(s, 'keep'); rest(s); elect(s, 'p1'); const a = E.P(s, 'p0').rep, b = E.P(s, 'p1').rep; ok(s, 'p1', { a: 'expose' }); assert.equal(E.P(s, 'p0').rep, a - 2); assert.equal(E.P(s, 'p1').rep, b + 1); no(s, 'p1', { a: 'expose' });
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
  const s = mk(), c = s.cur, p = E.P(s, c), q = s.players.find(x => x !== p); s.stage = 'act'; s.tiles[1].o = c; no(s, c, { a: "dev", i: 1 }); p.pos = 1; no(s, c, { a: 'dev', i: 1, pot: true }); s.pacts.push({ id: 'x', m: [c, q.id], pot: 100, age: 2 }); const m = p.cash, d = E.devCost(s, 1, c);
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
  s.pacts = []; law(s, 'keep'); s.fx = {}; const n = s.players.map(p => E.provs?.(s, p.id)?.length); if (!n.some(Boolean)) { { let left = 2; s.players.forEach(p => ok(s, p.id, { a: 'vote', v: p.id === s.consul ? true : left-- > 0 ? false : null, x: 0 })); assert.equal(s.out.y, s.out.n); } assert.equal(s.out.pass, false); }
  E.P(s, 'p0').here = 'gizli'; assert.ok(!JSON.stringify(E.view(s, 'p2')).includes('gizli')); assert.equal(E.view(s, 'p0').players[0].here, 'gizli');
}
console.log('eşitlik tamam');
{ // suikast planı: hedef görmez, iki hançer tutar; sözünü tutmayan belli olur
  const s = mk(); s.round = 3; const [a, b, z, w] = s.players; a.cards = ['hancer']; b.cards = ['hancer']; no(s, a.id, { a: 'offer', k: 'plot', to: b.id, x: a.id });
  ok(s, a.id, { a: 'offer', k: 'plot', to: b.id, x: z.id }); assert.equal(E.view(s, z.id).offers.length, 0); ok(s, b.id, { a: 'accept', id: s.offers[0].id });
  for (const q of [z, w]) assert.ok(!E.view(s, q.id).players.some(p => p.plot)); assert.equal(E.view(s, a.id).players[0].plot.x, z.id);
  elect(s, w.id); s.lawOpts = ['af', 'barista']; law(s, 'keep'); s.players.forEach(p => ok(s, p.id, { a: 'vote', v: false })); s.players.forEach(p => ok(s, p.id, { a: 'ok' })); a.cards = ['hancer']; b.cards = ['hancer']; z.cards = []; const r = z.rep, ra = a.rep, ia = a.inf;
  s.players.forEach(p => ok(s, p.id, { a: 'night', dagger: p === a || p === b ? z.id : null })); assert.equal(z.rep, r - 4); assert.equal(a.rep, ra); assert.equal(a.inf, ia + 2); assert.ok(!a.plot);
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
{ // oy sözü, günde tek suikast teklifi, gece kartları, botun yerine oturan arkadaş
  const s = mk(5), p = id => E.P(s, id); assert.equal(E.voteKind(s), 'elect');
  ok(s, 'p0', { a: 'offer', k: 'oy', to: 'p1', x: 'p0', cash: 100 }); no(s, 'p0', { a: 'offer', k: 'oy', to: 'p2', x: 'yok', cash: 0 }); no(s, 'p0', { a: 'offer', k: 'oy', to: 'p2', x: 'p0', cash: 500 });
  const c = p('p1').cash; ok(s, 'p1', { a: 'accept', id: s.offers[0].id }); assert.equal(p('p1').cash, c + 100); assert.equal(E.view(s, 'p2').players.find(q => q.id === 'p1').vow, undefined); ok(s, 'p2', { a: 'offer', k: 'oy', to: 'p1', x: 'p2', cash: 0 }); /* teklif edene sözün satıldığı sızmaz, kabul edilince düşer */ ok(s, 'p1', { a: 'accept', id: s.offers[0].id }); assert.equal(p('p1').vow.x, 'p0'); assert.equal(s.offers.length, 0);
  s.round = 3; ok(s, 'p0', { a: 'offer', k: 'plot', to: 'p1', x: 'p2' }); no(s, 'p0', { a: 'offer', k: 'plot', to: 'p3', x: 'p2' });
  turns(s); s.players.forEach(q => ok(s, q.id, { a: 'elect', to: q.id === 'p1' ? 'p4' : 'p0' })); assert.ok(p('p0').priv.some(x => /O1 sözünü tutmadı/.test(x.t))); assert.equal(p('p1').vow, null);
  law(s, 'keep'); for (const ph of ['vote', 'result']) s.players.forEach(q => s.phase === ph && ok(s, q.id, E.plain(s, q)));
  p('p0').cards = ['hirsiz', 'hancer']; p('p3').cards = ['veto']; no(s, 'p0', { a: 'night', dagger: 'p3', card: { k: 'hirsiz', to: 'p3' } }); no(s, 'p0', { a: 'night', card: { k: 'sabotaj', i: 1 } });
  ok(s, 'p0', { a: 'night', card: { k: 'hirsiz', to: 'p3' } }); s.players.forEach(q => q.id !== 'p0' && ok(s, q.id, E.plain(s, q))); assert.ok(p('p0').cards.includes('veto')); assert.ok(!s.log.some(l => /O0.*çal/.test(l.t)));
  const t = E.newGame('a'); E.addPlayer(t, { id: 'a', name: 'A' }); ok(t, 'a', { a: 'bots', n: 6 }); assert.equal(t.players.length, 7); assert.equal(E.addPlayer(t, { id: 'b', name: 'B' }), null); assert.equal(t.players.length, 7); assert.equal(t.players.filter(q => q.ai).length, 5); ok(t, 'a', { a: 'bots', n: 2 }); assert.equal(t.players.length, 4); assert.equal(new Set(t.players.map(q => q.color)).size, 4);
  console.log('oy sözü, gece kartı, masa tamam');
}
{ // başarılı suikastçılar kimseye görünmez: ne haberde, ne kayıtta, ne puanda
  const s = mk(); s.round = 3; elect(s, 'p0'); law(s, 'keep'); for (const ph of ['vote', 'result']) s.players.forEach(q => s.phase === ph && ok(s, q.id, E.plain(s, q)));
  const p = id => E.P(s, id); s.players.forEach(q => q.cards = []); p('p0').cards = ['hancer']; p('p1').cards = ['hancer']; const r = [E.rep(s, p('p0')), E.rep(s, p('p1')), E.rep(s, p('p2'))], n = p('p0').inf;
  ok(s, 'p0', { a: 'night', dagger: 'p2' }); ok(s, 'p1', { a: 'night', dagger: 'p2' }); ok(s, 'p2', { a: 'night' }); ok(s, 'p3', { a: 'night' });
  assert.equal(E.rep(s, p('p2')), r[2] - 4); assert.equal(E.rep(s, p('p0')), r[0]); assert.equal(E.rep(s, p('p1')), r[1]); assert.equal(p('p0').inf, n + 2);
  const x = s.last.news.find(q => q.k === 'stab'); assert.ok(!/O0|O1/.test(x.t)); const v = E.view(s, 'p2'); assert.ok(!v.log.some(l => /hançer/.test(l.t) && /O0|O1/.test(l.t))); assert.ok(!v.players.find(q => q.id === 'p2').priv.some(q => /O0|O1/.test(q.t) && /hançer|suikast/.test(q.t))); console.log('gizli suikast tamam');
}
{ // ihbar, konsülün iki oyu, oyunu vermiş kişiden söz alma, seçimi geri alma
  const s = mk(), p = id => E.P(s, id); s.round = 3; p('p0').cards = ['hancer']; ok(s, 'p0', { a: 'offer', k: 'plot', to: 'p1', x: 'p2' }); ok(s, 'p1', { a: 'accept', id: s.offers[0].id });
  elect(s, 'p3'); s.lawOpts = ['af', 'barista']; law(s, 'keep'); ok(s, 'p0', { a: 'vote', v: false }); ok(s, 'p0', { a: 'undo' }); ok(s, 'p0', { a: 'vote', v: false }); ok(s, 'p1', { a: 'vote', v: null });
  ok(s, 'p3', { a: 'offer', k: 'oy', to: 'p0', x: 'evet', cash: 50 }); ok(s, 'p0', { a: 'accept', id: s.offers.find(o => o.k === 'oy').id }); assert.ok(E.needs(s, 'p0')); ok(s, 'p0', { a: 'vote', v: true }); ok(s, 'p2', { a: 'vote', v: false }); ok(s, 'p3', { a: 'vote', v: true });
  assert.equal(s.out.y, 3); assert.equal(s.out.n, 1); s.players.forEach(q => ok(s, q.id, { a: 'ok' })); p('p0').cards = ['hancer']; const r = p('p0').rep, r2 = p('p2').rep, c = p('p1').cash;
  no(s, 'p2', { a: 'night', snitch: true }); ok(s, 'p0', { a: 'night', dagger: 'p2' }); ok(s, 'p1', { a: 'night', snitch: true }); ok(s, 'p2', { a: 'night' }); ok(s, 'p3', { a: 'night' });
  assert.equal(p('p0').rep, r - 2); assert.equal(p('p2').rep, r2); assert.ok(p('p1').cash >= c + 100); const n = s.last.news.find(q => q.k === 'snitch'); assert.ok(n && !/O1/.test(n.t)); assert.ok(!s.last.news.some(q => q.k === 'fail')); console.log('ihbar tamam');
}
{ // denetim: ajanda adı ve el sayısı suikastçıyı ele vermez; kasayla kaçarken ölen parayı götüremez; atlama botları susturmaz
  const s = mk(), p = id => E.P(s, id); s.round = 3; s.players.forEach(q => q.cards = []); p('p0').goal = { k: 'hancer' }; p('p0').st.stab = 1; ok(s, 'p0', { a: 'claim' }); assert.ok(!/Brutus/.test(JSON.stringify(E.view(s, 'p1')))); assert.equal(E.view(s, 'p1').players.find(q => q.id === 'p0').hand, undefined);
  assert.ok(E.view(s, 'p1').players.every(q => ['Fakir', 'Orta', 'Zengin'].includes(q.wealth)));
  s.pacts = [{ id: 'x', m: ['p2', 'p3'], pot: 180, age: 2 }]; elect(s, 'p1'); s.lawOpts = ['af', 'barista']; law(s, 'keep'); p('p2').bot = p('p2').ai = true;
  no(s, 'p0', { a: 'force' }); s.since = 0; ok(s, 'p0', { a: 'force' }); assert.ok(E.needs(s, 'p2')); ok(s, 'p2', { a: 'vote', v: false }); s.players.forEach(q => ok(s, q.id, { a: 'ok' }));
  s.round = 6; p('p2').hp = 1; p('p0').cards = ['hancer']; p('p1').cards = ['hancer']; const c = p('p3').cash;
  ok(s, 'p0', { a: 'night', dagger: 'p2' }); ok(s, 'p1', { a: 'night', dagger: 'p2' }); ok(s, 'p2', { a: 'night', steal: true }); ok(s, 'p3', { a: 'night' });
  assert.ok(p('p2').dead); assert.ok(p('p3').cash >= c + 180); const K = s.last.news.map(n => n.k); assert.ok(K.indexOf('snake') < K.indexOf('stab')); console.log('denetim tamam');
  const t = E.newGame('a'); E.addPlayer(t, { id: 'a', name: 'cicero' }); ok(t, 'a', { a: 'bots', n: 6 }); assert.ok(E.addPlayer(t, { id: 'b', name: 'CİCERO' })); assert.equal(t.players.length, 7);
}
{ // 2 kalp, 3 hançer, kalkan, kart değiştir, 1. tur yasağı, reddedilen plan
  const s = mk(5), p = id => E.P(s, id), ids = ['p0', 'p1', 'p2'];
  no(s, 'p0', { a: 'offer', k: 'plot', to: 'p1', x: 'p4' }); const night = () => { if (s.phase === 'turn') turns(s); if (s.phase === 'elect') s.players.forEach(q => ok(s, q.id, { a: 'elect', to: null })); s.lawOpts = ['af', 'barista']; law(s, 'keep'); for (const f of ['vote', 'result']) s.players.forEach(q => s.phase === f && ok(s, q.id, f === 'vote' ? { a: 'vote', v: null } : { a: 'ok' })); assert.equal(s.phase, 'night'); };
  const stab = l => { night(); p('p4').cards = p('p4').cards.filter(c => c !== 'kalkan'); s.players.forEach(q => { if (l.includes(q.id)) q.cards = ['hancer']; }); const r = p('p4').rep; [...s.players].forEach(q => ok(s, q.id, { a: 'night', dagger: l.includes(q.id) ? 'p4' : null })); return r - p('p4').rep; };
  night(); p('p0').cards = ['hancer', 'casus']; no(s, 'p0', { a: 'night', dagger: 'p4' }); no(s, 'p0', { a: 'night', swap: 'veto' }); s.deck = ['sabotaj']; ok(s, 'p0', { a: 'night', swap: 'casus' }); s.players.slice(1).forEach(q => ok(s, q.id, { a: 'night' })); assert.ok(p('p0').cards.includes('sabotaj')); assert.ok(!s.players.some(q => q.cards.includes('cifte')));
  assert.equal(stab(ids.slice(0, 2)), 4); assert.equal(p('p4').hp, 1); p('p4').hp = 2; assert.equal(stab(ids), 6); assert.equal(p('p4').hp, 1); assert.ok(!p('p4').dead); // 4. turdan önce son kalp gitmez
  ok(s, 'p0', { a: 'offer', k: 'plot', to: 'p1', x: 'p4' }); no(s, 'p0', { a: 'offer', k: 'plot', to: 'p2', x: 'p4' }); ok(s, 'p1', { a: 'refuse', id: s.offers[0].id }); no(s, 'p0', { a: 'offer', k: 'plot', to: 'p1', x: 'p4' }); ok(s, 'p0', { a: 'offer', k: 'plot', to: 'p2', x: 'p4' });
  s.round = 5; assert.equal(stab(ids.slice(0, 2)), 4); assert.ok(p('p4').dead); console.log('kalp tamam');
  const o = mk(); o.players.forEach(q => { delete q.hp; q.cards.push('cifte'); }); o.players[0].wound = true; E.revive(o); assert.equal(o.players[0].hp, 1); assert.equal(o.players[1].hp, 2); o.players[1].hp = 3; E.revive(o); assert.equal(o.players[1].hp, 2); /* eski 3 kalpli kayıt */ assert.ok(!o.players.some(q => q.cards.includes('cifte')));
}
{ // bot kişiliği oyun boyunca gizli, sonda açık; yeni alınan şehir aynı sırada gelişmez
  const s = E.newGame('p0'); E.addPlayer(s, { id: 'p0', secret: 'x', name: 'A' }); ok(s, 'p0', { a: 'bots', n: 3 }); ok(s, 'p0', { a: 'start' }); assert.ok(s.players.slice(1).every(q => q.mind) && !s.players[0].mind); assert.ok(!/"mind"|"grudge"/.test(JSON.stringify(E.view(s, 'p0'))));
  const t = mk(), p = E.P(t, t.cur); t.stage = 'land'; t.land = { k: 'buy' }; p.pos = 1; ok(t, p.id, { a: 'yes' }); if (t.cur === p.id) { no(t, p.id, { a: 'dev', i: 1 }); t.fresh = -1; ok(t, p.id, { a: 'dev', i: 1 }); assert.equal(t.tiles[1].l, 1); } console.log('kişilik tamam');
}

{ // turda her tür teklif için tek kişi; aynı kişiyle pazarlık serbest, cevapsız geri çekilen hak yemez
  const s = mk(), c = s.cur, [a, b] = s.players.filter(q => q.id !== c), p = E.P(s, c); s.stage = 'act'; p.cash = 1000; const tr = (q, n) => ({ a: 'offer', k: 'trade', to: q.id, give: { cash: n }, get: { inf: 1 } }), last = () => s.offers.at(-1).id;
  ok(s, c, tr(a, 10)); ok(s, c, { a: 'refuse', id: last() }); ok(s, c, tr(b, 10)); ok(s, b.id, { a: 'refuse', id: last() }); no(s, c, tr(a, 10)); ok(s, c, tr(b, 20)); ok(s, c, { a: 'refuse', id: last() }); no(s, c, tr(a, 10));
  ok(s, c, { a: 'offer', k: 'pact', to: a.id }); no(s, c, { a: 'offer', k: 'pact', to: b.id }); assert.ok(!('used' in E.view(s, a.id).players.find(q => q.id === c))); s.round++; ok(s, c, tr(a, 10)); console.log('teklif sınırı tamam');
}
{ // yeni kartlar
  const day = (k, x, f) => { const s = mk(), p = E.P(s, s.cur); s.stage = 'act'; p.cards = [k]; p.cash = 1000; const q = s.players.find(z => z !== p); f(s, p, q, () => ok(s, p.id, { a: 'card', k, ...x(q) })); assert.ok(!p.cards.includes(k) || s.round > 1); };
  day('hatip', () => ({}), (s, p, q, go) => { const n = p.inf; go(); assert.equal(p.inf, n + 2); });
  day('santaj', q => ({ to: q.id }), (s, p, q, go) => { q.cash = 90; go(); assert.equal(q.cash, 0); assert.equal(p.cash, 1090); });
  day('mimar', () => ({ i: 1 }), (s, p, q, go) => { no(s, p.id, { a: 'card', k: 'mimar', i: 1 }); s.tiles[1].o = p.id; p.pos = 5; const d = E.devCost(s, 1, p.id); go(); assert.equal(s.tiles[1].l, 1); assert.equal(p.cash, 1000 - d); });
  const s = mk(), [a, b, c] = s.players; s.phase = 'night'; s.sub = {}; s.cur = null; s.round = 3; a.cards = ['fitne']; b.cards = ['hekim']; b.hp = 1; c.cards = ['hekim']; c.hp = 2; s.pacts = [{ id: 'x', m: [b.id, c.id], pot: 100, age: 2 }];
  const N = (p, card) => ({ a: 'night', card }); no(s, c.id, N(c, { k: 'hekim' })); no(s, b.id, N(b, { k: 'fitne', to: a.id })); ok(s, a.id, N(a, { k: 'fitne', to: b.id })); ok(s, b.id, N(b, { k: 'hekim' })); for (const p of s.players) if (s.phase === 'night' && !s.sub[p.id]) ok(s, p.id, { a: 'night' });
  assert.equal(b.hp, 2); assert.equal(s.pacts.length, 1); assert.equal(s.pacts[0].pot, 100); assert.ok(E.cold(s, b.id)); s.round++; assert.ok(!E.cold(s, b.id)); assert.ok(s.last.news.some(n => /fitne/.test(n.t)) && !s.last.news.some(n => n.t.includes(a.name) && /fitne/.test(n.t))); console.log('yeni kartlar tamam');
}

{ // çalınan kart gider, yeni turun kartıyla birlikte tek mesajda söylenir; askıdaki ortaklar vergi öder
  const s = mk(), [a, b] = s.players; s.phase = 'night'; s.sub = {}; s.cur = null; s.round = 4; a.cards = ['hirsiz']; b.cards = ['veto']; ok(s, a.id, { a: 'night', card: { k: 'hirsiz', to: b.id } }); for (const p of s.players) if (s.phase === 'night' && !s.sub[p.id]) ok(s, p.id, { a: 'night' });
  assert.ok(a.cards.includes('veto')); assert.equal(b.cards.length, 0); assert.ok(b.priv.some(z => z.b === 1 && /Veto kartın çalındı!/.test(z.t))); assert.ok(!b.robbed);
  for (const c of [0, 1]) { const t = mk(), p = E.P(t, t.cur), q = t.players.find(z => z !== p); t.pacts = [{ id: 'x', m: [p.id, q.id], pot: 0, age: 1, cold: c ? t.round : 0 }]; t.tiles[3].o = q.id; t.stage = 'pick'; t.dice = [1, 2]; p.pos = 0; p.cash = 1000; ok(t, p.id, { a: 'go', n: 3 }); assert.equal(p.cash < 1000, !!c); } console.log('hırsız ve fitne tamam');
}

{ // ifşa mülk sattırmaz; nüfuz oy verirken turda bir; karşılıksız teklif düşer
  const s = mk(); elect(s, 'p0'); s.treasury = 400; law(s, 'steal'); rest(s); turns(s); law(s, 'keep'); rest(s); elect(s, 'p1'); const q = E.P(s, 'p0'); s.tiles[1].o = 'p0'; q.cash = 30; const r = q.rep, h = s.treasury; ok(s, 'p1', { a: 'expose' }); assert.equal(q.cash, 0); assert.equal(q.rep, r - 2); assert.equal(s.tiles[1].o, 'p0'); assert.equal(s.treasury, h + 30);
  law(s, 'keep'); const p = E.P(s, 'p2'); p.cash = 500; const n = p.inf; ok(s, 'p2', { a: 'inf' }); assert.equal(p.inf, n + 1); assert.equal(p.cash, 350); no(s, 'p2', { a: 'inf' }); assert.ok(!('infAt' in E.view(s, 'p0').players.find(z => z.id === 'p2')));
  ok(s, 'p2', { a: 'offer', k: 'trade', to: 'p0', give: { cash: 350 }, get: { inf: 1 } }); p.cash = 100; ok(s, 'p1', { a: 'vote', v: null }); assert.ok(!s.offers.length); assert.ok(p.priv.some(z => /teklifin düştü/.test(z.t)));
  const t = mk(); t.stage = 'act'; no(t, t.cur, { a: 'inf' }); const o = mk(); o.phase = 'present'; o.lawOpts = ['senlik', 'af']; o.law = null; E.revive(o); assert.ok(!o.lawOpts.includes('senlik')); console.log('eğlence düzeltmeleri tamam');
}

{ // gizli anlaşmalar kayda düşmez: oy sözü ve şehirsiz takas; şehir takası görünür
  const s = mk(); elect(s, 'p0'); s.lawOpts = ['af', 'barista']; s.deck = []; const [a, b] = ['p1', 'p2'].map(i => E.P(s, i)); a.cash = b.cash = 900; const n = s.log.length, h = s.hist.length, yes = () => ok(s, 'p2', { a: 'accept', id: s.offers.at(-1).id });
  law(s, 'keep'); const m = s.log.length; ok(s, 'p1', { a: 'offer', k: 'oy', to: 'p2', x: 'evet', cash: 50 }); yes(); ok(s, 'p1', { a: 'offer', k: 'trade', to: 'p2', give: { cash: 100 }, get: { inf: 1 } }); yes();
  assert.equal(s.log.length, m); assert.ok(s.hist.length >= h + 2); for (const i of ['p0', 'p3']) assert.ok(!/oy sözü|O1 verdi/.test(JSON.stringify(E.view(s, i))));
  s.tiles[1].o = 'p1'; ok(s, 'p1', { a: 'offer', k: 'trade', to: 'p2', give: { tiles: [1] }, get: { cash: 50 } }); yes(); assert.match(s.log.at(-1).t, /O1 ile O2 anlaştı: .* el değiştirdi/);
  s.log.push({ r: 1, t: 'O1 ile O2 gizlice anlaştı.' }); E.revive(s); assert.ok(!s.log.some(l => /gizlice/.test(l.t))); console.log('gizli anlaşma tamam');
}

{ // borçta satılacak yeri insan seçer, herkes bekler; bot ve ödenemeyen borç kendiliğinden işler
  const S = () => { const s = mk(), p = E.P(s, s.cur), q = s.players.find(z => z !== p); s.round = 5; s.tiles[39].o = q.id; s.tiles[39].l = 0; s.tiles[1].o = s.tiles[8].o = s.tiles[5].o = p.id; p.bot = false; p.pos = 37; p.cash = 20; s.stage = 'pick'; s.dice = [2, 6]; return [s, p, q]; };
  { const [s, p, q] = S(), qc = q.cash, r = E.rent(s, 39), need = r <= 20 + [1, 8, 5].reduce((a, i) => a + E.half(s, i), 0); if (need) { ok(s, p.id, { a: 'go', n: 2 }); assert.equal(p.debt.amt, r); assert.ok(E.needs(s, p.id) && !E.needs(s, q.id)); no(s, q.id, { a: 'offer', k: 'pact', to: p.id }); no(s, p.id, { a: 'end' }); no(s, p.id, { a: 'sell', i: 39 });
    let g = 0; while (p.debt && g++ < 5) ok(s, p.id, { a: 'sell', i: [8, 5, 1].find(i => s.tiles[i].o === p.id) }); assert.ok(!p.debt && !p.dead); assert.equal(q.cash, qc + r - Math.round(r * .1 / 5) * 5); assert.equal(s.stage, 'act'); assert.equal(s.tiles[8].o, null); } else assert.fail('kurulum: borç ödenebilir olmalı ' + r); }
  { const [s, p] = S(); p.bot = true; ok(s, p.id, { a: 'go', n: 2 }); assert.ok(!p.debt); }
  { const [s, p] = S(); s.tiles[8].o = s.tiles[5].o = null; ok(s, p.id, { a: 'go', n: 2 }); assert.ok(!p.debt); }
  { const [s, p] = S(); ok(s, p.id, { a: 'go', n: 2 }); E.force(s); assert.ok(!p.debt && !p.dead); }
  { const s = mk(), p = s.players[0], g = T.map((x, i) => i).filter(i => T[i].g === 'G'), dear = T.findIndex(x => x.g && x.p > 300); g.concat(dear).forEach(i => { s.tiles[i].o = p.id; }); assert.equal(E.provs(s, p.id).length, 1); assert.equal(E.cheapest(s, p), dear); }
  assert.equal(E.tribute(7), 0); assert.equal(E.tribute(8), 40); assert.equal(E.tribute(40), 350); console.log('borç tamam');
}
{ // bedava kart gelmez; hazineye şehirlerden pay gitmez; sus payı sırlarda anlaşılır yazar
  for (const [r, n] of [[3, 0], [4, 0]]) { const s = mk(); s.phase = 'night'; s.sub = {}; s.cur = null; s.round = r; s.players.forEach(p => p.cards = []); s.tiles[1].o = 'p0'; const h = s.treasury; s.players.forEach(p => ok(s, p.id, { a: 'night' })); assert.equal(s.round, r + 1); s.players.forEach(p => assert.equal(p.cards.length, n)); assert.equal(s.treasury, h); }
  const s = mk(); elect(s, 'p0'); s.treasury = 400; law(s, 'steal'); rest(s); turns(s); law(s, 'keep'); rest(s); elect(s, 'p1'); ok(s, 'p1', { a: 'offer', k: 'trade', to: 'p0', get: { cash: 60 } }); assert.equal(s.offers[0].note, 'sus'); ok(s, 'p0', { a: 'accept', id: s.offers[0].id }); assert.match(s.hist.at(-1).t, /O0, hırsızlığı duyulmasın diye O1 oyuncusuna 60 altın sus payı ödedi/); console.log('kart hızı ve sus payı tamam');
}

{ // oyuncunun okuduğu hiçbir cümlede ham kod kalmaz
  const s = mk(); s.phase = 'night'; s.sub = {}; s.cur = null; s.round = 7; s.players.forEach(p => ok(s, p.id, { a: 'night' })); const all = [...s.log, ...s.players.flatMap(p => p.priv)].map(z => z.t); assert.ok(all.some(z => z.includes('en çok 350 altın'))); assert.ok(!all.some(z => /\$\{|undefined|NaN/.test(z))); console.log('metinler tamam');
}

{ // yasası geçmeyen ya da veto edilen konsül 1 itibar kaybeder, geçen 2 kazanır; Anadolu her tur 1 kart çeker
  for (const [v, veto, d] of [[true, false, 2], [false, false, -1], [true, true, -1]]) { const s = mk(); elect(s, 'p0'); s.lawOpts = ['af', 'barista']; law(s, 'keep'); const c = E.P(s, 'p0'), r = c.rep, q = E.P(s, 'p1'); q.cards = veto ? ['veto'] : []; s.players.forEach(p => ok(s, p.id, { a: 'vote', v, x: 0 })); s.players.forEach(p => ok(s, p.id, { a: 'ok', veto: veto && p === q })); assert.equal(c.rep, r + d); }
  const s = mk(); s.phase = 'night'; s.sub = {}; s.cur = null; s.round = 4; s.players.forEach(p => p.cards = []); T.forEach((t, i) => { if (t.g === 'N') s.tiles[i].o = 'p1'; }); s.players.forEach(p => ok(s, p.id, { a: 'night' })); s.players.forEach(p => assert.equal(p.cards.length, p.id === 'p1' ? 1 : 0)); console.log('yasa bedeli ve kart karesi tamam');
}

{ // haracı önce hazine öder; elenen oy vermez; iki kişi kalınca tek hançer işler
  const go = (h, r = 8) => { const s = mk(); s.phase = 'night'; s.sub = {}; s.cur = null; s.round = r; s.treasury = h; s.players.forEach(p => { p.cash = 1000; p.cards = []; }); s.players.forEach(p => ok(s, p.id, { a: 'night' })); return s; }, due = E.tribute(9);
  { const s = go(4000), n = s.players.length; s.players.forEach(p => assert.equal(p.cash, 1000)); assert.equal(s.treasury, 4000 - due * n); assert.ok(s.log.some(l => /tamamını hazine ödedi/.test(l.t))); }
  { const s = go(0); s.players.forEach(p => assert.equal(p.cash, 1000 - due)); assert.ok(s.log.some(l => /hazine yardım edemedi/.test(l.t))); }
  { const s = mk(), n = s.players.length, t = go(n * 60 + 3); t.players.forEach(p => assert.equal(p.cash, 1000 - due + 30)); assert.equal(t.treasury, n * 30 + 3); /* hazinenin yarısı kalır */ }
  const s = mk(); elect(s, 'p0'); s.lawOpts = ['af', 'kamu']; law(s, 'keep'); const d = E.P(s, 'p1'); d.dead = 5; assert.ok(!E.needs(s, 'p1')); no(s, 'p1', { a: 'vote', v: true, x: 0 }); s.players.filter(p => p !== d).forEach(p => ok(s, p.id, { a: 'vote', v: true, x: 0 })); assert.equal(s.phase, 'result'); assert.equal(s.out.y, s.players.length); s.players.filter(p => p !== d).forEach(p => ok(s, p.id, { a: 'ok' })); assert.equal(s.phase, 'night');
  const [a, b, ...x] = s.players.filter(p => p !== d); x.forEach(p => { p.dead = 5; }); s.fx = {}; s.round = 6; a.cards = ['hancer']; b.cards = []; const r = b.rep, h = b.hp, ar = a.rep; ok(s, a.id, { a: 'night', dagger: b.id }); ok(s, b.id, { a: 'night' }); assert.equal(b.rep, r - 4); assert.equal(b.hp, h - 1); assert.equal(a.rep, ar); console.log('hazine, elenen ve düello tamam');
}

{ // eyalet içi geliştirme, boş ele iki kart, düşen teklifler, vekil konsül, yeni hedef
  const at = (pos, stage = 'act') => { const s = mk(), p = E.P(s, s.cur); s.stage = stage; p.pos = pos; p.cash = 2000; return [s, p]; };
  { const g = T.map((x, i) => i).filter(i => T[i].g === T[1].g), far = T.findIndex(x => x.g && x.g !== T[1].g), [s, p] = at(g[0]); [...g, far].forEach(i => { s.tiles[i].o = p.id; }); assert.equal(E.devHere(s, p)[0], g[0]); no(s, p.id, { a: 'dev', i: far }); s.tiles[g[0]].l = 2; assert.ok(E.canDev(s, p)); no(s, p.id, { a: 'dev', i: g[0] }); ok(s, p.id, { a: 'dev', i: g[1] }); assert.equal(s.tiles[g[1]].l, 1); }
  { const g = T.map((x, i) => i).filter(i => T[i].g === T[1].g), [s, p] = at(g[0]); s.tiles[g[1]].o = p.id; no(s, p.id, { a: 'dev', i: g[1] }); }
  const e = T.findIndex(x => x.k === 'E'); for (const [own, add] of [[0, 2], [1, 1]]) { const [s, p] = at(e - 1, 'pick'); s.dice = [1, 1]; p.cards = own ? ['veto'] : []; ok(s, p.id, { a: 'go', n: 1 }); assert.equal(p.cards.length, own + add); }
  { const s = mk(5); ok(s, 'p0', { a: 'offer', k: 'pact', to: 'p1' }); ok(s, 'p2', { a: 'offer', k: 'pact', to: 'p1' }); ok(s, 'p1', { a: 'accept', id: s.offers[0].id }); assert.equal(s.offers.length, 0); assert.ok(E.P(s, 'p2').priv.some(x => /teklifin düştü/.test(x.t))); }
  { const s = mk(); elect(s, 'p0'); s.treasury = 400; law(s, 'steal'); rest(s); turns(s); law(s, 'keep'); rest(s); elect(s, 'p1'); ok(s, 'p1', { a: 'offer', k: 'trade', to: 'p0', get: { cash: 60 } }); law(s, 'keep'); rest(s); turns(s); law(s, 'keep'); rest(s); elect(s, 'p2'); assert.ok(!s.offers.some(o => o.note === 'sus')); }
  { const s = mk(); s.phase = 'night'; s.sub = {}; s.cur = null; s.round = 5; const p = E.P(s, 'p0'); p.plot = { x: 'p2', w: 'p1', r: 5 }; p.inf = 0; no(s, 'p0', { a: 'night', snitch: true }); p.inf = 1; ok(s, 'p0', { a: 'night', snitch: true }); }
  console.log('eyalet içi, iki kart ve düşen teklifler tamam');
}

{ // kamulaştırılan şehri herkes öğrenir
  const s = mk(); elect(s, 'p0'); T.map((t, i) => i).filter(i => T[i].g).slice(0, 3).forEach(i => { s.tiles[i].o = 'p1'; }); const i = E.kamuCity(s, 'p1'); s.lawOpts = ['kamu', 'af']; ok(s, 'p0', { a: 'law', k: 'kamu', x: null, t: 'keep' }); s.players.forEach(p => ok(s, p.id, { a: 'vote', v: true, x: 0 })); s.players.forEach(p => ok(s, p.id, { a: 'ok' }));
  assert.equal(s.tiles[i].o, null); s.players.forEach(p => assert.ok(p.priv.some(x => x.t.startsWith('Kamulaştırma: ') && x.t.includes(T[i].n)))); console.log('kamulaştırma tamam');
}

{ // bankadan alınan mülkün payı hazineye gider; herkese açık olay listesi hırsızlığı ele vermez
  const s = mk(), p = E.P(s, s.cur); s.stage = 'land'; s.land = { k: 'buy' }; p.pos = 1; p.cash = 1000; const h = s.treasury; ok(s, p.id, { a: 'yes' }); assert.equal(p.cash, 1000 - T[1].p); assert.equal(s.treasury, h + E.cut(T[1])); assert.ok(E.cut(T[1]) > 0);
  const z = mk(); elect(z, 'p0'); z.treasury = 400; const G = () => JSON.stringify((E.view(z, 'p1').show || []).filter(e => e.k !== 'yasa')), n = G(); law(z, 'steal'); assert.equal(G(), n); console.log('şehir payı tamam');
}

{ // kart sahneleri: çalan ve çalınan kartı bilir, başkası yalnızca kimin soyulduğunu
  const s = mk(), [a, b, c] = s.players; s.shade = []; a.cards = []; b.cards = ['veto']; c.cards = [];
  s.phase = 'night'; s.cur = null; s.queue = []; a.cards = ['hirsiz']; s.sub = {}; ok(s, a.id, { a: 'night', card: { k: 'hirsiz', to: b.id } }); for (const p of s.players.slice(1)) if (!p.dead) ok(s, p.id, { a: 'night' });
  const n = s.last.news.find(x => x.z?.k === 'hirsiz'), V = id => E.view(s, id), m = id => E.P(V(id), id).sh?.find(x => x.z === n.z.id);
  assert.equal(m(a.id).c, 'veto'); assert.equal(m(b.id).c, 'veto'); assert.ok(!m(c.id)); const o = E.P(V(c.id), a.id); assert.ok(!('sh' in o)); assert.ok(!JSON.stringify(V(c.id).last).includes(`"${a.id}"`)); console.log('kart sahneleri tamam');
}

{ // hazine payı: tur gelirinin ve ödenen şehir vergisinin onda biri; herkese görünür
  const s = mk(), p = E.P(s, s.cur), q = s.players.find(z => z !== p); s.tiles[39] = { o: q.id, l: 2 }; p.pos = 37; p.cash = q.cash = 1000; s.stage = 'pick'; s.dice = [2, 6]; const h = s.treasury, r = E.rent(s, 39), x = Math.round(r * .1 / 5) * 5; ok(s, p.id, { a: 'go', n: 2 });
  assert.ok(x > 0); assert.equal(p.cash, 1000 - r); assert.equal(q.cash, 1000 + r - x); assert.equal(s.treasury, h + x); for (const z of s.players) assert.ok(E.view(s, z.id).show.some(e => e.k === 'pay' && e.p === q.id && e.n === x));
  console.log('hazine payı tamam');
}

{ // anlaşma sahnesi: gizli olan yalnızca iki tarafın görüşünde; yasa ve sayım herkeste, kimin ne oy verdiği hiçbir yerde
  const s = mk(5); s.round = 5; elect(s, 'p0'); law(s, 'keep'); const V = i => JSON.stringify([E.view(s, i).show, E.view(s, i).players.map(p => p.sh)]);
  ok(s, 'p1', { a: 'offer', k: 'oy', to: 'p2', x: 'evet', cash: 50 }); ok(s, 'p2', { a: 'accept', id: s.offers[0].id }); for (const i of ['p1', 'p2']) assert.match(V(i), /"anlas"/); for (const i of ['p0', 'p3', 'p4']) assert.ok(!/"anlas"/.test(V(i)));
  ok(s, 'p1', { a: 'offer', k: 'plot', to: 'p3', x: 'p4' }); ok(s, 'p3', { a: 'accept', id: s.offers[0].id }); assert.match(V('p3'), /"plot"/); for (const i of ['p0', 'p2', 'p4']) assert.ok(!/"plot"/.test(V(i)));
  ok(s, 'p1', { a: 'offer', k: 'pact', to: 'p4' }); ok(s, 'p4', { a: 'refuse', id: s.offers[0].id }); assert.match(V('p1'), /"ret"/); for (const i of ['p0', 'p2', 'p3']) assert.ok(!/"ret"/.test(V(i)));
  assert.match(V('p3'), /"konsul"/); assert.match(V('p3'), /"yasa"/); s.players.forEach((p, i) => ok(s, p.id, { a: 'vote', v: i > 1, x: 0 })); const e = E.view(s, 'p3').show.find(x => x.k === 'sayim'); assert.deepEqual(Object.keys(e).sort(), ['c', 'id', 'k', 'law', 'n', 'r', 'y']); console.log('pazarlık ve yasa sahneleri tamam');
}

{ // sus payı yalnızca salt altındır; şehir de istenirse açık bir takastır. Reddetmek her zaman serbest.
  const s = mk(); elect(s, 'p0'); s.treasury = 400; law(s, 'steal'); rest(s); turns(s); law(s, 'keep'); rest(s); elect(s, 'p1'); s.tiles[39] = { o: 'p0', l: 0 }; E.P(s, 'p0').cash = 500; const G = { cash: 10, inf: 0, tiles: [39] }; ok(s, 'p1', { a: 'offer', k: 'trade', to: 'p0', get: G }); assert.ok(s.offers[0].note !== 'sus');
  ok(s, 'p0', { a: 'accept', id: s.offers[0].id }); const e = E.view(s, 'p2').show.at(-1); assert.equal(e.o, 'trade'); assert.deepEqual(e.is, [39]); assert.ok(!('get' in e));
  const z = mk(); elect(z, 'p0'); ok(z, 'p1', { a: 'offer', k: 'pact', to: 'p2' }); z.phase = 'result'; no(z, 'p2', { a: 'accept', id: z.offers[0].id }); ok(z, 'p2', { a: 'refuse', id: z.offers[0].id }); assert.equal(z.offers.length, 0); console.log('sus payı ve ret tamam');
}
{ // yakalanan eski konsül susması için altın önerebilir; tutar yalnızca ikisinde kalır, defter kapanır
  const kur = () => { const s = mk(); elect(s, 'p0'); s.treasury = 400; law(s, 'steal'); rest(s); turns(s); law(s, 'keep'); rest(s); elect(s, 'p1'); E.P(s, 'p0').cash = 500; E.P(s, 'p1').cash = 100; return s; };
  const s = kur(); assert.equal(s.phase, 'present'); const n = s.prevLoot.n; assert.ok(n > 0); assert.equal(E.view(s, 'p0').sucum, n); assert.equal(E.view(s, 'p2').sucum, 0); assert.equal(E.view(s, 'p1').sucum, 0);
  no(s, 'p2', { a: 'offer', k: 'trade', sus: true, to: 'p1', cash: 50 }); no(s, 'p0', { a: 'offer', k: 'trade', sus: true, to: 'p2', cash: 50 }); for (const c of [0, -5, 1.5, 9999]) no(s, 'p0', { a: 'offer', k: 'trade', sus: true, to: 'p1', cash: c });
  ok(s, 'p0', { a: 'offer', k: 'trade', sus: true, to: 'p1', cash: 50 }); ok(s, 'p0', { a: 'offer', k: 'trade', sus: true, to: 'p1', cash: 120 }); assert.equal(s.offers.length, 1); assert.equal(E.view(s, 'p2').offers.length, 0);
  const A = JSON.stringify({ ...E.view(s, 'p2'), offers: 0 }); ok(s, 'p1', { a: 'accept', id: s.offers[0].id }); assert.equal(E.P(s, 'p1').cash, 220); assert.equal(E.P(s, 'p0').cash, 380); assert.equal(s.prevLoot, null); no(s, 'p1', { a: 'expose' }); assert.equal(E.view(s, 'p0').sucum, 0);
  const x = E.P(s, 'p1').sh.at(-1), y = E.P(s, 'p0').sh.at(-1); for (const z of [x, y]) { assert.equal(z.o, 'sus'); assert.equal(z.a, 'p1'); assert.equal(z.b, 'p0'); assert.equal(z.get.cash, 120); } assert.equal(JSON.stringify({ ...E.view(s, 'p2'), offers: 0 }).replace(/orta|fakir|zengin/g, ''), A.replace(/orta|fakir|zengin/g, ''));
  const z = kur(); ok(z, 'p0', { a: 'offer', k: 'trade', sus: true, to: 'p1', cash: 60 }); ok(z, 'p1', { a: 'expose' }); assert.equal(z.offers.length, 0); assert.ok(z.show.some(q => q.k === 'ifsa' && q.p === 'p0' && q.c === 'p1')); console.log('hırsızdan sus payı tamam');
}
{ // hazine girdisi: tur başında yalnızca toplam; canlı sayaç kimseye gitmez
  const s = mk(); elect(s, 'p0'); const a = s.akan || 0; s.law = null; law(s, 'keep'); E.P(s, 'p2').cash = 500; const t = s.treasury; ok(s, 'p2', { a: 'inf' }); assert.equal(s.akan, a + 150); assert.equal(s.treasury, t + 150); for (const p of s.players) assert.ok(!('akan' in E.view(s, p.id)));
  s.players.forEach(p => ok(s, p.id, { a: 'vote', v: true })); assert.equal(s.phase, 'result'); for (const p of E.view(s, 'p1').players) if (p.id !== 'p1') assert.ok(p.ready); assert.deepEqual(E.view(s, 'p1').voted, []); const b = s.akan; rest(s); assert.ok(s.girdi >= b); assert.equal(E.view(s, 'p3').girdi, s.girdi); console.log('hazine girdisi tamam');
}
