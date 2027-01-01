// Saf oyun motoru: DOM ve ağ bilmez. Asıl durumu yalnızca masayı kuran telefon değiştirir.
import { MINDS, T, PROV, CARDS, LAWS, GOALS, COLORS, R, SAY } from './data.js';
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const r5 = x => Math.round(x / 5) * 5, int = x => Number.isInteger(x) && x >= 0;
export const uid = () => Math.random().toString(36).slice(2, 10);
// Herkesin görebileceği olaylar: arayüz bunları canlandırır. Gizli bilgi (hazinedeki para, hırsızlık, nüfuz alan) buraya yazılmaz.
const show = (s, k, d) => { s.show = [...(s.show || []).slice(-5), { id: uid(), k, r: s.round, ...d }]; };
// Yalnızca o oyuncunun gördüğü sahne bilgisi: z, herkesin gördüğü olayın kimliği (o olayı yapan ya da başına gelen); k, kendi başına bir sahne.
// Hazineye giren her altın sayılır; tur başında yalnızca toplamı söylenir, kimden geldiği söylenmez.
const gain = (s, n) => { s.treasury += n; s.akan = (s.akan || 0) + n; };
const own = (p, d) => { p.sh = [...(p.sh || []).slice(-7), { id: uid(), ...d }]; };
export const cut = t => Math.round(t.p * R.cut / 5) * 5; // bankadan alınan mülkün fiyatından hazineye giden pay

/* ---------- sorgular: istemci görünümüyle de çalışır ---------- */
export const P = (s, id) => s.players.find(p => p.id === id);
export const alive = s => s.players.filter(p => !p.dead);
export const owned = (s, id) => Object.keys(s.tiles).filter(i => s.tiles[i].o === id).map(Number);
export const cities = (s, id) => owned(s, id).filter(i => T[i].k === 'city');
export const ports = (s, id) => owned(s, id).filter(i => T[i].k === 'port');
export const hasProv = (s, id, g) => !!id && T.every((t, i) => t.g !== g || s.tiles[i]?.o === id);
export const provs = (s, id) => Object.keys(PROV).filter(g => hasProv(s, id, g));
export const value = (s, i) => T[i].p + s.tiles[i].l * T[i].p / 2;
// Yalnızca üstünde durduğun ve bu tur almadığın kendi şehrin gelişir.
// Kendi şehrine gelince o şehri ya da aynı eyaletteki başka bir şehrini geliştirebilirsin.
export const devHere = (s, p) => T[p.pos]?.k === 'city' && s.tiles[p.pos]?.o === p.id && s.fresh !== p.pos ? cities(s, p.id).filter(i => T[i].g === T[p.pos].g && s.tiles[i].l < 2).sort((a, b) => (b === p.pos) - (a === p.pos)) : [];
export const canDev = (s, p) => devHere(s, p).length > 0;
export const devCost = (s, i, id) => r5(T[i].p / (hasProv(s, id, 'H') ? 4 : 2));
export const dark = (s, i) => (s.tiles[i].dark || 0) >= s.round;
export const income = (s, i) => dark(s, i) ? 0 : r5(T[i].p * 0.15 * (1 + s.tiles[i].l));
export function rent(s, i) {
  const t = s.tiles[i];
  if (!t.o || dark(s, i) || (s.fx.af || 0) === s.round) return 0;
  if (T[i].k === 'port') return r5(50 * ports(s, t.o).length);
  return r5(T[i].p * R.rent * (1 + t.l) * (hasProv(s, t.o, T[i].g) ? 2 : 1) * ((s.fx.boost?.[T[i].g] || 0) >= s.round ? 2 : 1));
}
export const rep = (s, p) => p.rep + owned(s, p.id).reduce((a, i) => a + 1 + s.tiles[i].l, 0) + 3 * provs(s, p.id).length;
export const net = (s, p) => p.cash + owned(s, p.id).reduce((a, i) => a + value(s, i), 0);
export const pactOf = (s, id) => s.pacts.find(x => x.m.includes(id));
export const cold = (s, id) => pactOf(s, id)?.cold === s.round; // fitne: ortaklık bu tur askıda
export const mate = (s, id) => { const x = pactOf(s, id); return x ? x.m.find(m => m !== id) : null; };
export const level = c => c < 300 ? 'Fakir' : c < 800 ? 'Orta' : 'Zengin';
export const barred = s => s.round < R.stab || s.fx.barista === s.round; // bu gece hançer yok
const asks = (s, p) => Array.isArray(p.asked) ? p.asked.filter(x => x.r === s.round).map(x => x.to) : [];
// Kişi başı turda bir suikast teklifi, aynı anda tek bekleyen teklif.
export const askBad = (s, p, q) => s.round < R.stab ? `Suikast ${R.stab}. turda başlar.` : s.offers.some(o => o.k === 'plot' && o.from === p.id) ? 'Önceki suikast teklifinin cevabını bekle.' : q && asks(s, p).includes(q.id) ? `${q.name} bu tur zaten cevap verdi.` : null;
// Turda her tür teklif için tek kişi: takas, ortaklık ve her oylamada oy isteği. Aynı kişiyle fiyat konuşulabilir.
export const useKey = (s, k) => k === 'oy' ? 'oy-' + voteKind(s) : k;
export const askedTo = (s, p, k) => { const u = p.used?.[useKey(s, k)]; return u && u.r === s.round ? u.to : null; };
export const limitBad = (s, p, k, q) => { const to = askedTo(s, p, k); return to && to !== q?.id ? `Bu ${k === 'oy' ? 'oylamada' : 'tur'} ${k === 'oy' ? 'oy isteme' : k === 'pact' ? 'ortaklık teklifi' : 'takas teklifi'} hakkını ${P(s, to).name} için kullandın.` : null; };
export const devFar = (s, p) => cities(s, p.id).filter(i => s.tiles[i].l < 2 && s.fresh !== i && i !== p.pos);
export const tribute = r => Math.min(R.tribMax, Math.max(0, r - R.crisis) * R.trib);
// Büyük masada mülk kişi başına az düşer, eşik de alçalır.
export const winAt = s => s.players.length > 4 ? R.winBig : R.win;
export const need = s => alive(s).length > 2 ? 2 : 1;
export const freeVotes = (s, p) => 1 + (!p.dead && hasProv(s, p.id, 'Y') ? 1 : 0);
export const candidates = s => { const a = alive(s); return a.length > 1 ? a.filter(p => p.id !== s.consul) : a; };
export function goalDone(s, p) {
  const g = p.goal; if (!g || p.claimed || p.dead || (HOLD.includes(g.k) && !p.held)) return false;
  return goalNow(s, p);
}
// Elde tutma ajandaları tur başında da sağlanmış olmalı; bir önceki tur takasla mal alan bir tur daha bekler; yoksa iki kişi mülkü bir anlığına ödünç verip puan toplar.
export const HOLD = ['dort', 'tam', 'liman', 'nufuz'];
export function goalNow(s, p) {
  const g = p.goal; if (!g || p.claimed || p.dead) return false;
  return { dort: () => new Set(cities(s, p.id).map(i => T[i].g)).size >= 4, tam: () => provs(s, p.id).length > 0, liman: () => ports(s, p.id).length >= 2, yasa: () => p.st.law >= 2,
    hancer: () => p.st.stab > 0, kasa: () => p.st.loot > 0, nufuz: () => p.inf >= 5, dusman: () => s.stabbed.includes(g.x) }[g.k]();
}
export const goalText = (s, g) => GOALS[g.k].d + (g.x ? P(s, g.x).name + '.' : '');
export const lawText = (s, l) => LAWS[l.k].n + (l.x ? ': ' + (PROV[l.x]?.n || P(s, l.x).name) : '');
export function needs(s, id) {
  const p = P(s, id); if (!p) return false;
  if (debtors(s).length) return !!p.debt && !p.dead; // önce borçlar ödenir
  switch (s.phase) {
    case 'goal': return !p.goal; case 'turn': return s.cur === id; case 'present': return s.consul === id;
    case 'elect': case 'vote': case 'result': return !p.dead && !s.sub[id]; case 'night': return !p.dead && !s.sub[id];
  } return false;
}

/* ---------- yardımcılar ---------- */
const log = (s, t) => { s.li = (s.li || 0) + 1; s.log.push({ r: s.round, t, i: s.li }); if (s.log.length > 80) s.log.shift(); };
// b: 1 kişiye özel büyük haber, 2 herkesin gördüğü büyük haber
const tell = (p, t, b) => { p.priv.push(b ? { id: uid(), t, b } : { id: uid(), t }); if (p.priv.length > 20) p.priv.shift(); };
const tellAll = (s, t) => s.players.forEach(p => tell(p, t, 2));
const secret = (s, t) => s.hist.push({ r: s.round, t });
function draw(s, p, n = 1) {
  while (n-- && p.cards.length < R.hand && s.deck.length) { const k = s.deck.pop(); p.cards.push(k); tell(p, `Kart çektin: ${CARDS[k].n}.`); }
}
// Oynanan kart hemen desteye karışır.
function spend(s, p, k) { const i = p.cards.indexOf(k); if (i < 0) return false; p.cards.splice(i, 1); s.deck.splice(rnd(s.deck.length + 1), 0, k); return true; }
const lose = (s, i) => { s.tiles[i] = { o: null, l: 0 }; };
// Borç için satış: yarı fiyat. Kendiliğinden satılırken en ucuzu gider, tam eyalet en son bozulur.
export const half = (s, i) => r5(value(s, i) / 2);
export const cheapest = (s, p) => { const full = i => T[i].g && hasProv(s, p.id, T[i].g) ? 1 : 0; return owned(s, p.id).sort((a, b) => full(a) - full(b) || value(s, a) - value(s, b))[0]; };
export const debtors = s => s.phase === 'end' ? [] : s.players.filter(p => p.debt && !p.dead);
const tenth = n => Math.round(n * R.tax / 5) * 5;
function charge(s, p, amt, to, isRent, auto) {
  // Satacak birden çok mülkü olan insan hangisini satacağını kendi seçer. Borcu ödenebilir olmalı, yoksa seçim anlamsız.
  if (!auto && !p.bot && !p.debt && p.cash < amt) { const own = owned(s, p.id); if (own.length > 1 && p.cash + own.reduce((a, i) => a + half(s, i), 0) >= amt) { p.debt = { amt, to: to?.id || to || null, rent: !!isRent }; return; } }
  while (p.cash < amt) {
    const i = cheapest(s, p); if (i === undefined) break;
    sellOff(s, p, i);
  }
  const paid = Math.min(p.cash, amt); p.cash -= paid;
  if (to === 'hazine') gain(s, paid); else if (to) { const x = isRent ? tenth(paid) : 0; to.cash += paid - x; gain(s, x); if (x && paid === amt) /* eksik ödemede tutar, ölenin cebini ele verirdi */ show(s, 'pay', { p: to.id, n: x }); } // kira değil, şehir vergisi: onda biri devletin
  if (paid < amt) {
    if (isRent && s.round > R.safe) return kill(s, p);
    const k = isRent ? 2 : 1; p.rep -= k; log(s, `${p.name} borcunu ödeyemedi: −${k} itibar.`);
  }
  return paid;
}
function payDebt(s, p, a) {
  if (a.a !== 'sell' || s.tiles[a.i]?.o !== p.id) return 'Önce borcun için satacağın yeri seç.'; const d = p.debt; sellOff(s, p, a.i);
  if (p.cash < d.amt && owned(s, p.id).length) return null;
  delete p.debt; charge(s, p, d.amt, d.to === 'hazine' ? d.to : P(s, d.to), d.rent, true);
  if (p.dead) { if (s.phase === 'turn' && s.cur === p.id) afterLand(s); else { s.deck = shuffle([...s.deck, ...p.cards]); p.cards = []; if (alive(s).length < 2) finish(s); } }
  return null;
}
function sellOff(s, p, i) {
    const v = half(s, i); p.cash += v; lose(s, i); log(s, `${p.name}, borcu için ${T[i].n} mülkünü ${v} altına bankaya sattı.`); tell(p, `Borcun için ${T[i].n} ${v} altına satıldı.`, 1);
}
function kill(s, p, stab) {
  p.dead = s.round; delete p.debt; p.inf = 0; p.cash = 0; owned(s, p.id).forEach(i => lose(s, i));
  const x = pactOf(s, p.id); if (x) { P(s, mate(s, p.id)).cash += x.pot; s.pacts = s.pacts.filter(y => y !== x); }
  s.offers = s.offers.filter(o => o.from !== p.id && o.to !== p.id && o.x !== p.id); s.players.forEach(q => { if (q.plot?.x === p.id || q.plot?.w === p.id) q.plot = null; if (q.vow?.x === p.id) q.vow = null; });
  log(s, `${p.name} ${stab ? 'suikastta öldü' : 'iflas etti'} ve oyundan elendi. Şehirleri sahipsiz kaldı.`);
  if (alive(s).length === 2 && s.players.length > 2) { const t = `${alive(s).map(q => q.name).join(' ve ')} baş başa kaldı. Artık tek hançer yeter!`; log(s, t); tellAll(s, t); }
  s.flash = { id: uid(), k: 'dead', p: p.id };
  // Kan Davası hedefi hançerlenmeden ölürse ajanda imkânsız kalmasın: yeni hedef.
  for (const q of alive(s)) if (q.goal?.k === 'dusman' && !q.claimed && q.goal.x === p.id && !stab && !s.stabbed.includes(p.id)) { const c = alive(s).filter(z => z !== q && !s.stabbed.includes(z.id)); if (c.length) { q.goal = { k: 'dusman', x: pick(c).id }; tell(q, `Ajandandaki hedef elendi. Yeni hedefin: ${P(s, q.goal.x).name}.`, 1); } }
}

/* ---------- akış ---------- */
export const newGame = host => ({ v: 2, epoch: 1, ver: 1, hostPid: host, phase: 'lobby', round: 0, tax: 0, akan: 0, girdi: 0, show: [], cfg: { timer: 0 }, players: [], order: [], tiles: {}, deck: [], pacts: [], shade: [], offers: [], fx: {}, log: [], hist: [], stabbed: [], sub: {}, treasury: 0, consul: null, loot: null, prevLoot: null, cur: null, stage: null, dice: null, law: null, lawOpts: [], out: null, last: null, flash: null, deadline: 0 });
const BOTS = ['Cicero', 'Livia', 'Cassius', 'Agrippa', 'Fulvia', 'Marius', 'Octavia', 'Crassus'];
export function addPlayer(s, { id, secret, name, bot, ai }) {
  if (s.phase !== 'lobby') return 'Oyun başlamış.';
  name = String(name || '').trim().slice(0, 12); if (!name) return 'İsim yaz.';
  if (s.players.some(p => p.name.toLocaleLowerCase('tr') === name.toLocaleLowerCase('tr'))) return 'Bu isim masada var, başka bir isim seç.';
  if (s.players.length >= R.max) { const i = bot ? -1 : s.players.findLastIndex(p => p.ai); if (i < 0) return 'Masa dolu.'; s.players.splice(i, 1); } // gelen arkadaş bir botun yerine oturur
  s.players.push({ id, secret, name, ai: ai ?? !!bot, bot: !!bot, online: true, color: COLORS.find(c => !s.players.some(p => p.color === c)), pos: 0, cash: R.cash, inf: R.inf, rep: 0, cards: [], goal: null, goalOpts: [], claimed: false, dead: 0, hp: R.hp, cand: 0, traitor: 0, skip: false, shown: 0, priv: [], st: { law: 0, stab: 0, loot: 0 } });
  return null;
}
function phase(s, ph) { s.phase = ph; s.since = Date.now(); s.sub = {}; s.deadline = s.cfg.timer && ph !== 'end' ? Date.now() + s.cfg.timer * 1000 : 0; }
function start(s) {
  if (s.players.length < R.min) return `En az ${R.min} kişi gerekli. Eksikse bot ekle.`;
  s.order = shuffle(s.players.map(p => p.id));
  T.forEach((t, i) => { if (t.p) s.tiles[i] = { o: null, l: 0 }; });
  s.deck = shuffle(Object.entries(CARDS).flatMap(([k, c]) => Array(Math.ceil(c.q * Math.max(1, s.players.length / 4))).fill(k)));
  const g = [...shuffle(Object.keys(GOALS)), ...shuffle(Object.keys(GOALS))]; // 4 kişiden sonra aynı ajanda iki kişide olabilir
  for (const p of s.players) {
    draw(s, p, 2); p.goalOpts = [g.pop(), g.pop()].map(k => k === 'dusman' ? { k, x: pick(s.players.filter(q => q !== p)).id } : { k });
  }
  const ks = []; for (const p of s.players) if (p.ai) { if (!ks.length) ks.push(...shuffle(Object.keys(MINDS))); p.mind = ks.pop(); }
  phase(s, 'goal'); log(s, 'Oyun başladı. Kartlar dağıtıldı.');
}
function startRound(s) {
  s.round++; s.law = null; s.out = null; s.tax = 0; s.girdi = s.akan || 0; s.akan = 0;
  for (const p of alive(s)) {
    let sum = 0;
    for (const i of owned(s, p.id)) sum += income(s, i);
    if (hasProv(s, p.id, 'S')) sum += 100;
    if (hasProv(s, p.id, 'M')) p.rep++;
    const x = tenth(sum); sum -= x; gain(s, x); s.tax += x; p.cash += sum; if (sum) tell(p, `${s.round}. tur geliri: ${sum} altın${x ? `, hazineye ${x} gitti` : ''}.`);
    const had = p.cards.length; if (hasProv(s, p.id, 'N')) draw(s, p); // başka herkes kartı Entrika karesinden alır
    // Çalınan kart ile yeni turun kartı aynı anda gelir: tek mesajda söylenmezse el hiç eksilmemiş görünür.
    if (p.robbed) { const g = p.cards.slice(had).map(k => CARDS[k].n).join(' ve '); tell(p, `Gece ${p.robbed.map(k => CARDS[k].n).join(' ve ')} kartın çalındı! ${g ? `Yeni tur için ${g} çektin.` : ''}`.trim(), 1); delete p.robbed; }
  }
  // Hazine, içindekinin en çok yarısıyla haraca yardım eder: konsül çaldıysa eksik kalan herkesin cebinden çıkar.
  const due = tribute(s.round), A = alive(s), aid = due ? Math.min(due, Math.floor(s.treasury / 2 / A.length / 5) * 5) : 0, tr = due - aid; s.treasury -= aid * A.length; if (due) show(s, 'harac', { due, aid, tr, L: A.map(p => p.id) });
  if (aid) { const t = `Barbarlar kapıda! Haraç kişi başı ${due} altın: ${tr ? `${aid} altınını hazine, ${tr} altınını siz ödediniz.` : 'tamamını hazine ödedi.'}`; log(s, `${t} Hazineden toplam ${aid * A.length} altın çıktı.`); tellAll(s, t); }
  if (tr && !aid) { log(s, `Barbarlar kapıda, hazine yardım edemedi! Herkes ${tr} altın haraç ödüyor.`); tellAll(s, `Barbarlar kapıda, hazine yardım edemedi! Herkes cebinden ${tr} altın haraç ödedi.`); }
  if (tr) { for (const p of alive(s).sort((a, b) => net(s, a) - net(s, b))) if (alive(s).length > 1) charge(s, p, tr, null, true); }
  for (const p of s.players) { if (p.dead && p.cards.length) { s.deck = shuffle([...s.deck, ...p.cards]); p.cards = []; } p.held = goalNow(s, p) && p.lent !== s.round - 1; }
  s.offers = s.offers.filter(o => o.k !== 'plot'); s.players.forEach(p => { p.plot = p.vow = null; });
  for (const x of s.pacts) if (x.cold !== s.round) { x.pot += 50 + 25 * x.age; x.age++; }
  log(s, `Yeni tur başladı.${s.round === R.safe + 1 ? ' Dikkat: artık iflas eden elenir.' : ''}${s.round === R.crisis + 1 ? ` Barbarlar göründü: haraç her tur artacak, en çok ${R.tribMax} altın.` : ''}`);
  if (s.round > 1) log(s, `Geçen tur hazineye toplam ${s.girdi} altın girdi.`);
  s.queue = s.order.map((_, i) => s.order[(i + s.round - 1) % s.order.length]);
  phase(s, 'turn'); nextTurn(s);
}
function nextTurn(s) {
  s.dice = null; s.land = null; s.fresh = -1;
  while (s.queue.length && P(s, s.queue[0]).dead) s.queue.shift();
  if (alive(s).length < 2) return finish(s);
  if (!s.queue.length) { s.cur = null; if (s.round % 2 && candidates(s).length < 2) alive(s).forEach(p => { if (p.vow) { const t = 'Tek aday kaldı, seçim yapılmadı: oy sözü düştü.'; tell(p, t); tell(P(s, p.vow.w), t); } }); return s.round % 2 && candidates(s).length > 1 ? phase(s, 'elect') : s.round % 2 ? setConsul(s, candidates(s)[0].id) : present(s); }
  s.since = Date.now(); s.cur = s.queue.shift(); const p = P(s, s.cur); p.here = ''; s.stage = 'roll'; s.rerolled = false; s.noact = false;
  if (s.cfg.timer) s.deadline = Date.now() + s.cfg.timer * 1000;
  if (p.skip) { p.skip = false; s.stage = 'act'; log(s, `${p.name} sürgünde, bu tur zar atamıyor.`); }
}
function afterLand(s) {
  const p = P(s, s.cur); s.land = null;
  if (p.dead) { if (p.cards.length && alive(s).length > 1) s.stage = 'will'; else nextTurn(s); }
  else if (s.noact) nextTurn(s); else s.stage = 'act';
}
function land(s, viaPort) {
  const p = P(s, s.cur), i = p.pos, t = T[i], own = s.tiles[i];
  const ask = x => { s.stage = 'land'; s.land = x; };
  // here: geldiğin karede ne oldu? Yalnızca o oyuncu görür, çekilen kart gizlidir.
  if (t.p) {
    p.here = own.o === p.id ? `${t.n} senin.` : !own.o && p.cash < t.p ? `${t.n} sahipsiz ama paran yetmedi.` : '';
    if (own.o && own.o !== p.id) {
      const o = P(s, own.o), r = rent(s, i), friend = mate(s, p.id) === o.id && !cold(s, p.id); p.here = friend ? `${t.n} ortağının, vergi yok.` : r ? `${r} altın vergi ödedin. Alan: ${o.name}.` : `${t.n} şu an vergi getirmiyor, ödemedin.`;
      if (friend) log(s, `${p.name}, ortağı ${o.name} sayesinde ${t.n} için vergi ödemedi.`);
      else if (r) { log(s, `${p.name}, ${t.n} için ${o.name} oyuncusuna ${r} altın vergi ödüyor.`); s.flash = { id: uid(), k: 'rent', p: p.id, o: o.id, r, i }; charge(s, p, r, o, true); if (p.dead) return afterLand(s); }
    }
    if (t.k === 'port' && !viaPort && ports(s, p.id).length) return ask({ k: 'port', buy: !own.o && p.cash >= t.p });
    if (!own.o && p.cash >= t.p) return ask({ k: 'buy' });
  } else if (t.k === 'surgun') { s.noact = true; log(s, `${p.name} Sürgün’e düştü. Bu sırada ek hamlesi yok.`); }
  else if (t.k === 'tapinak' && p.cash >= 200) return ask({ k: 'tapinak' });
  else if (t.k === 'arena' && p.cash >= 100) return ask({ k: 'arena' });
  else if (t.k === 'E') { s.flash = { id: uid(), k: 'E', p: p.id, ok: p.cards.length < R.hand && !!s.deck.length, bos: !s.deck.length }; log(s, `${p.name} entrika kartı ${!s.deck.length ? 'çekemedi, deste boş' : p.cards.length < R.hand ? 'çekti' : 'çekemedi, eli dolu'}.`); const n = p.cards.length; draw(s, p, n ? 1 : 2); /* eli boş olan 2 kart çeker */ p.here = p.cards.length > n ? `Entrika: ${p.cards.slice(n).map(k => CARDS[k].n).join(' ve ')} çektin.` : n >= R.hand ? 'Entrika karesi: elin dolu, kart çekemedin.' : 'Entrika karesi: destede kart kalmadı.'; }
  else if (t.k === 'O') { event(s, p); p.here = `Olay: ${s.flash?.t || ''}`; }
  afterLand(s);
}
function event(s, p) {
  const A = alive(s), all = Object.keys(s.tiles).map(Number), k = rnd(6); let t;
  if (k === 0) { const c = all.filter(i => s.tiles[i].l > 0); if (c.length) { const i = pick(c); s.tiles[i].l--; tell(P(s, s.tiles[i].o), `${T[i].n} yandı: bir seviye düştü.`, 1); t = `${T[i].n} alev aldı ve bir seviye düştü. Herkes “kaza” diyor.`; } else t = 'Yangın çıktı ama yanacak kadar güzel bir şey yoktu.'; }
  if (k === 1) { all.forEach(i => { if (s.tiles[i].o && 'SM'.includes(T[i].g || '-')) P(s, s.tiles[i].o).cash += 50; }); t = 'Bereketli Hasat: Sicilya ve Mısır’da şehir başına +50 altın.'; }
  if (k === 2) { A.forEach(q => { if (ports(s, q.id).length) charge(s, q, 100, null); }); t = 'Korsanlar limanları bastı. Liman sahipleri 100 altın ödedi.'; }
  if (k === 3) { A.forEach(q => q.inf = Math.max(0, q.inf - 1)); t = 'Salgın: kimse kimsenin elini sıkmıyor. Herkes 1 nüfuz kaybetti.'; }
  if (k === 4) { const q = [...A].sort((a, b) => a.cash - b.cash)[0]; q.cash += 200; t = `Hazine Yardımı: en fakir oyuncu ${q.name}, 200 altın aldı.`; }
  if (k === 5) { A.forEach(q => q.cash += 25 * cities(s, q.id).length); t = 'Pazar Günü: herkes şehir başına 25 altın aldı.'; }
  log(s, `Olay! ${t}`); s.flash = { id: uid(), k: 'event', p: p.id, t };
}
function turn(s, p, a) {
  if (s.cur !== p.id) return 'Sıra sende değil.';
  if (s.stage === 'will') {
    const h = P(s, a.to); if (a.a !== 'will' || !h || h.dead) return 'Kartlarını bırakacağın kişiyi seç.';
    h.cards.push(...p.cards); p.cards = []; log(s, `${p.name} kartlarını ${h.name} oyuncusuna miras bıraktı.`); nextTurn(s); return null;
  }
  if (s.stage === 'roll') { if (a.a !== 'roll') return 'Önce zar at.'; s.dice = [1 + rnd(6), 1 + rnd(6)]; s.stage = 'pick'; return null; }
  if (s.stage === 'pick') {
    if (a.a === 'roll') { if (s.rerolled || !hasProv(s, p.id, 'A')) return 'Zarı yeniden atamazsın.'; s.rerolled = true; s.dice = [1 + rnd(6), 1 + rnd(6)]; return null; }
    const [x, y] = s.dice; if (a.a !== 'go' || ![x, y, x + y].includes(a.n)) return 'Zarlardan birini ya da toplamı seç.';
    p.pos += a.n; if (p.pos >= 40) { p.pos -= 40; p.cash += 200; p.inf++; log(s, `${p.name} Forum’dan geçti: +200 altın, +1 nüfuz.`); }
    land(s); return null;
  }
  if (s.stage === 'land') {
    const L = s.land, t = T[p.pos];
    if (a.a === 'no') { afterLand(s); return null; }
    if (a.a === 'sail' && L.k === 'port') { if (!ports(s, p.id).length) return 'Artık limanın yok.'; if (!int(a.to) || T[a.to]?.k !== 'port' || a.to === p.pos) return 'Başka bir liman seç.'; p.pos = a.to; log(s, `${p.name} gemiyle ${T[a.to].n} karesine geçti.`); land(s, true); return null; }
    if (a.a !== 'yes') return 'Bir seçim yap.';
    if (L.k === 'buy' || (L.k === 'port' && L.buy)) { if (s.tiles[p.pos].o) return 'Bu mülk artık satılık değil.'; if (p.cash < t.p) return 'Altının yetmiyor.'; p.cash -= t.p; gain(s, cut(t)); show(s, 'pay', { p: p.id, i: p.pos, n: cut(t) }); s.tiles[p.pos] = { o: p.id, l: 0 }; s.fresh = p.pos; log(s, `${p.name}, ${t.n} mülkünü aldı.`); s.flash = { id: uid(), k: 'buy', p: p.id, i: p.pos }; }
    else if (L.k === 'tapinak') { if (p.cash < 200) return 'Altının yetmiyor.'; p.cash -= 200; gain(s, 200); show(s, 'pay', { p: p.id, i: p.pos, n: 200 }); p.rep += 2; log(s, `${p.name} Tapınak’a bağış yaptı: +2 itibar.`); }
    else if (L.k === 'arena') { if (p.cash < 100) return 'Altının yetmiyor.'; p.cash -= 100; gain(s, 100); show(s, 'pay', { p: p.id, i: p.pos, n: 100 }); p.inf += 2; log(s, `${p.name} Arena’da oyun düzenledi.`); }
    else return 'Bir seçim yap.';
    afterLand(s); return null;
  }
  // Tek ek hamle
  if (a.a === 'dev') {
    const t = s.tiles[a.i]; if (T[a.i]?.k !== 'city' || t.o !== p.id) return 'Kendi şehrini seç.'; if (t.l >= 2) return 'Bu şehir en üst seviyede.'; if (!devHere(s, p).includes(a.i)) return 'Önce o eyaletteki bir şehrine gelmelisin.';
    const c = devCost(s, a.i, p.id), x = a.pot && pactOf(s, p.id); if (a.pot && !x) return 'Ortağın yok.';
    if (x) { if (x.pot < c) return 'Ortak kasa yetmiyor.'; x.pot -= c; const q = P(s, mate(s, p.id)); log(s, `${p.name}, ${T[a.i].n} şehrini ortak kasayla geliştirdi.`); tell(q, `${p.name}, ortak kasadan ${c} altın alıp ${T[a.i].n} şehrini geliştirdi.`, 1); }
    else { if (p.cash < c) return 'Altının yetmiyor.'; p.cash -= c; log(s, `${p.name}, ${T[a.i].n} şehrini geliştirdi.`); } t.l++;
  }
  else if (a.a === 'card') { const e = playCard(s, p, a); if (e) return e; }
  else if (a.a !== 'end') return 'Bir hamle seç.';
  nextTurn(s); return null;
}
function playCard(s, p, a) {
  if (!DAY.includes(a.k)) return 'Bu kart sırada oynanmaz.'; if (!p.cards.includes(a.k)) return 'Bu kart elinde yok.';
  if (a.k === 'hatip') { spend(s, p, a.k); p.inf += 2; show(s, 'hatip', { p: p.id }); log(s, `${p.name} Forum’da ateşli bir konuşma yaptı.`); secret(s, `${p.name} Hatip kartıyla 2 nüfuz kazandı.`); return null; }
  if (a.k === 'mimar') {
    if (!devFar(s, p).includes(a.i)) return 'Üstünde olmadığın, geliştirilebilir bir şehrini seç.'; const c = devCost(s, a.i, p.id); if (p.cash < c) return 'Altının yetmiyor.';
    spend(s, p, a.k); p.cash -= c; s.tiles[a.i].l++; show(s, 'mimar', { p: p.id, i: a.i }); log(s, `${p.name}, ${T[a.i].n} şehrini mimar göndererek geliştirdi.`); return null;
  }
  const q = P(s, a.to); if (!q || q === p || q.dead) return 'Bir rakip seç.';
  if (a.k === 'santaj') { const n = Math.min(150, q.cash); if (!n) return `${q.name} beş parasız.`; spend(s, p, a.k); q.cash -= n; p.cash += n; q.grudge = p.id; show(s, 'santaj', { p: p.id, to: q.id, n }); log(s, `${p.name}, ${q.name} oyuncusuna şantaj yaptı ve ${n} altın aldı.`); tell(q, `${p.name} sana şantaj yaptı: −${n} altın.`, 1); return null; }
  spend(s, p, a.k); own(p, { k: 'casus', to: q.id, cash: q.cash, inf: q.inf, cards: [...q.cards] }); tell(p, `${q.name}: ${q.cash} altın, ${q.inf} nüfuz. Kartları: ${q.cards.map(c => CARDS[c].n).join(', ') || 'yok'}.`); secret(s, `${p.name}, ${q.name} oyuncusunu gözetledi.`);
  return null;
}
// Gölge kartlar gece, herkes aynı anda gizlice seçerken oynanır: gündüz oynansa kimin sırasıysa o yaptı demek olurdu.
export const DAY = ['casus', 'hatip', 'mimar', 'santaj'], SHADE = ['sabotaj', 'hirsiz', 'fitne', 'hekim'];
export const strife = (s, p) => alive(s).filter(q => q.id !== p.id && pactOf(s, q.id) && mate(s, q.id) !== p.id); // fitne sokulabilecekler
function shadeBad(s, p, c) {
  if (!SHADE.includes(c.k)) return 'Bu kart gece oynanmaz.'; if (!p.cards.includes(c.k)) return 'Bu kart elinde yok.';
  if (c.k === 'hekim') return p.hp < R.hp ? null : 'Kalplerin zaten tam.';
  if (c.k === 'fitne') return strife(s, p).some(q => q.id === c.to) ? null : 'Ortağı olan bir rakip seç.';
  if (c.k !== 'sabotaj') { const q = P(s, c.to); return !q || q === p || q.dead ? 'Bir rakip seç.' : null; }
  const t = int(c.i) && s.tiles[c.i]; if (!t || T[c.i].k !== 'city' || !t.o || t.o === p.id) return 'Rakip bir şehir seç.';
  return hasProv(s, t.o, 'G') ? 'Galya’nın sahibine sabotaj yapılamaz.' : null;
}
function doShade(s, news) {
  for (const x of shuffle(s.shade)) {
    const z = { id: uid(), k: x.k };
    if (x.k === 'hekim') { const p = P(s, x.by); if (!p.dead && p.hp < R.hp) { p.hp++; tell(p, 'Hekim geldi: 1 kalbin iyileşti.', 1); news.push({ k: 'heal', z: { ...z, to: p.id }, t: `${p.name} gece hekim çağırdı: 1 kalbi iyileşti.` }); } continue; }
    const p = P(s, x.by), q = P(s, x.k === 'sabotaj' ? s.tiles[x.i].o : x.to); if (!q || q.dead || q === p) continue;
    if (x.k === 'sabotaj') { const twice = s.tiles[x.i].dark === s.round + 1; s.tiles[x.i].dark = s.round + 1; own(p, { z: twice ? news.find(n => n.z?.i === x.i)?.z.id : z.id }); if (!twice) news.push({ k: 'shade', to: q.id, z: { ...z, to: q.id, i: x.i }, t: `${T[x.i].n} sabote edildi: bu tur gelir ve vergi yok. Fail meçhul.` }); secret(s, `${p.name}, ${T[x.i].n} şehrini sabote etti.`); }
    else if (x.k === 'fitne') { const y = pactOf(s, q.id); if (!y || y.m.includes(p.id)) continue; const m = y.m.map(id => P(s, id)); y.cold = s.round + 1; m.forEach((z, i) => tell(z, `Araya fitne girdi: ${m[1 - i].name} ile ortaklığınız bu tur askıda. Kasa büyümez, birbirinize vergi ödersiniz.`, 1)); own(p, { z: z.id }); news.push({ k: 'shade', z: { ...z, m: [...y.m] }, t: `${m[0].name} ile ${m[1].name} arasına fitne girdi: ortaklıkları bu tur askıda. Fail meçhul.` }); secret(s, `${p.name}, ${m[0].name} ile ${m[1].name} arasına fitne soktu.`); }
    else if (!q.cards.length || p.dead) { own(p, { z: z.id }); news.push({ k: 'shade', z: { ...z, k: 'bos', to: q.id }, t: `${q.name} evinde bir hırsız gezindi, ama eli boş döndü.` }); }
    else { const [c] = q.cards.splice(rnd(q.cards.length), 1); p.cards.push(c); own(p, { z: z.id, c }); own(q, { z: z.id, c }); tell(p, `${q.name} oyuncusundan ${CARDS[c].n} çaldın.`); q.robbed = [...(q.robbed || []), c]; news.push({ k: 'shade', to: q.id, z: { ...z, to: q.id }, t: `${q.name} bir kartını çaldırdı. Fail meçhul.` }); secret(s, `${p.name}, ${q.name} oyuncusundan ${CARDS[c].n} çaldı.`); }
  }
  s.shade = [];
}
/* ---------- Senato ---------- */
function setConsul(s, id, n, vekil) {
  // Defter yalnızca bir önceki dönemi gösterir: susulan hırsızlık sonraki konsüllere geçmez.
  if (s.prevLoot?.n && s.consul !== s.prevLoot.p) secret(s, `${P(s, s.consul).name}, ${P(s, s.prevLoot.p).name} oyuncusunun ${s.prevLoot.n} altınlık hırsızlığını gördü ve sustu.`);
  s.players.forEach(p => { p.vow = null; }); s.hush = null; s.offers = s.offers.filter(o => o.note !== 'sus'); s.prevLoot = s.loot; s.consul = id; s.loot = { p: id, n: 0 }; show(s, 'konsul', { p: id, n, vekil }); log(s, `Yeni konsül: ${P(s, id).name}.`); s.players.forEach(p => tell(p, vekil ? p.id === id ? 'Konsül öldü, yerine sen geçtin: yasayı bu tur sen sunarsın.' : `Konsül öldü, yerine ${P(s, id).name} geçti.` : p.id === id ? 'Konsül seçildin! 2 tur boyunca yasaları sen sunar, hazineyi sen yönetirsin.' : `Yeni konsül: ${P(s, id).name}${n ? ` (${n} oyla)` : ''}.`, 2)); present(s); }
function doElect(s) {
  const w = {}; for (const p of s.players) { const v = s.sub[p.id]; if (!v?.to) continue; const x = Math.min(v.x, p.inf); p.inf -= x; w[v.to] = (w[v.to] || 0) + x + freeVotes(s, p); secret(s, `${p.name} konsüllük için ${P(s, v.to).name} dedi (${x} nüfuz).`); }
  vows(s, (p, x) => s.sub[p.id]?.to === x);
  const c = shuffle(candidates(s)).sort((a, b) => (w[b.id] || 0) - (w[a.id] || 0) || rep(s, a) - rep(s, b));
  s.election = { w, id: uid(), round: s.round }; setConsul(s, c[0].id, w[c[0].id] || 0);
}
function present(s) {
  s.cur = null;
  if (P(s, s.consul)?.dead) return setConsul(s, shuffle(alive(s)).sort((a, b) => rep(s, a) - rep(s, b))[0].id, 0, true);
  const late = Object.keys(LAWS).filter(k => k !== s.law?.k && !s.lawOpts.includes(k) && !(k === 'denetim' && !s.pacts.length) && !(k === 'barista' && s.round < R.stab));
  s.lawOpts = shuffle(late).slice(0, 2); s.law = null; phase(s, 'present');
}
function doPresent(s, p, a) {
  if (s.consul !== p.id) return 'Yasayı konsül sunar.';
  if (a.a === 'wait' && p.bot) { (s.hush ||= { n: 0 }).n++; return null; }
  if (a.a === 'expose') {
    const L = s.prevLoot; if (!L?.n || L.p === p.id || P(s, L.p).dead) return 'Defterde bir şey yok.'; const q = P(s, L.p); show(s, 'ifsa', { p: q.id, c: p.id, n: L.n });
    q.grudge = p.id; s.offers = s.offers.filter(o => o.note !== 'sus'); const paid = Math.min(q.cash, L.n); q.cash -= paid; s.treasury += paid; if (paid) show(s, 'pay', { p: q.id }); /* tutar yazılmaz: cebindekini ele verirdi */ q.rep -= 2; /* mülkü satılmaz: elinde kalanı öder */ p.rep++; log(s, `İfşa! ${q.name} konsülken hazineden ${L.n} altın çalmış. 2 itibar kaybetti, ifşa eden 1 itibar kazandı.`); s.players.forEach(z => tell(z, z === q ? `Yakalandın! Konsül hırsızlığını ifşa etti. ${paid} altın geri ödedin, 2 itibar kaybettin.` : `İfşa! ${q.name} konsülken ${L.n} altın çalmış: −2 itibar.`, z === q ? 1 : 2)); s.flash = { id: uid(), k: 'expose', p: q.id, r: L.n }; s.prevLoot = null; return null;
  }
  if (a.a !== 'law' || !s.lawOpts.includes(a.k)) return 'Bir yasa seç.';
  const L = LAWS[a.k]; if (L.t === 'prov' && !PROV[a.x]) return 'Bir eyalet seç.'; if (L.t === 'player' && (!P(s, a.x) || P(s, a.x).dead)) return 'Bir oyuncu seç.';
  if (a.t === 'share') { const A = alive(s), n = Math.floor(s.treasury / A.length / 5) * 5; if (n < 25) return 'Dağıtmak için hazinede kişi başı en az 25 altın olmalı.'; A.forEach(q => { q.cash += n; tell(q, `Konsül hazineyi dağıttı: +${n} altın.`); }); s.treasury -= n * A.length; show(s, 'dagit', { p: p.id, n }); log(s, `Konsül ${p.name} hazineyi dağıttı: kişi başı ${n} altın, toplam ${n * A.length}.`); }
  else if (a.t === 'steal') { const n = r5(s.treasury / 2); p.cash += n; s.treasury -= n; s.loot.n += n; if (n) { tell(p, `Hazineden ${n} altın çaldın. Sonraki konsül bunu defterde görecek.`); secret(s, `Konsül ${p.name} hazineden ${n} altın çaldı.`); } }
  else if (a.t === 'pot') { // Ortak kasaya kaçırmak: para ortaklığın, suç konsülün.
    const x = pactOf(s, p.id), n = r5(s.treasury / 2); if (!x) return 'Ortağın yok.'; x.pot += n; s.treasury -= n; s.loot.n += n;
    if (n) { const q = P(s, mate(s, p.id)); tell(p, `Hazineden ortak kasaya ${n} altın kaçırdın. Yakalanırsan −2 itibar ve parayı sen geri ödersin.`); tell(q, `Ortağın ${p.name}, hazineden ortak kasaya ${n} altın kaçırdı. Bunu yalnızca ikiniz biliyorsunuz.`, 1); secret(s, `Konsül ${p.name}, hazineden ${q.name} ile ortak kasasına ${n} altın kaçırdı.`); }
  }
  s.law = { k: a.k, x: L.t ? a.x : null }; show(s, 'yasa', { p: p.id, law: s.law }); log(s, `Konsül ${p.name} bir yasa sundu: ${lawText(s, s.law)}.`); phase(s, 'vote'); return null;
}
function doVote(s) {
  let y = 0, n = 0;
  for (const p of s.players) {
    const v = s.sub[p.id]; if (v?.v == null) continue;
    const x = Math.min(v.x, p.inf); p.inf -= x; const w = freeVotes(s, p) + (s.consul === p.id ? 1 : 0) + x;
    if (v.v) y += w; else n += w; secret(s, `${lawText(s, s.law)}: ${p.name} ${v.v ? 'Evet' : 'Hayır'} dedi (${x} nüfuz).`);
  }
  vows(s, (p, x) => s.sub[p.id].v === (x === 'evet'));
  s.out = { id: uid(), y, n, pass: y > n, veto: false }; show(s, 'sayim', { y, n, c: s.consul, law: s.law }); phase(s, 'result');
}
// Kamulaştırmada gidecek şehir: en ucuzu.
export const kamuCity = (s, id) => cities(s, id).sort((a, b) => value(s, a) - value(s, b))[0];
function applyLaw(s) {
  const { k, x } = s.law, A = alive(s), c = P(s, s.consul), t = x && P(s, x);
  if ((s.out.veto || !s.out.pass) && !c.dead) { c.rep--; tell(c, 'Yasan geçmedi: −1 itibar.'); }
  if (s.out.veto) { show(s, 'veto', { id: s.out.id, law: k, y: s.out.y, n: s.out.n }); log(s, `${lawText(s, s.law)} veto edildi!`); tellAll(s, `Veto! ${lawText(s, s.law)} uygulanmıyor.`); }
  else if (!s.out.pass) log(s, `${lawText(s, s.law)} reddedildi (${s.out.y} evet, ${s.out.n} hayır).`);
  else {
    log(s, `${lawText(s, s.law)} kabul edildi (${s.out.y} evet, ${s.out.n} hayır).`);
    if (!c.dead) { c.rep += 2; c.st.law++; }
    const rich = [...A].sort((a, b) => b.cash - a.cash), nx = s.round + 1;
    if (k === 'zengin') { const a = rich[0], b = rich.at(-1); if (a !== b) { const n = charge(s, a, 200, b) ?? 200; log(s, `${a.name}, ${b.name} oyuncusuna ${n} altın ödüyor.`); tell(a, `En zengin sendin: ${b.name} oyuncusuna ${n} altın ödedin.`, 1); tell(b, `En fakir sendin: ${a.name} sana ${n} altın ödedi.`, 1); s.players.forEach(q => q !== a && q !== b && tell(q, `${a.name}, ${b.name} oyuncusuna ${n} altın ödüyor.`, 1)); } }
    if (k === 'evergi') { const L = A.map(p => [p.id, 75 * cities(s, p.id).filter(i => T[i].g === x).length]).filter(z => z[1]); if (L.length) show(s, 'vergi', { g: x, L }); }
    if (k === 'evergi') A.forEach(p => { const n = cities(s, p.id).filter(i => T[i].g === x).length; if (n) { tell(p, `Eyalet Vergisi: ${75 * n} altın ödüyorsun.`, 1); charge(s, p, 75 * n, 'hazine'); } });
    if (k === 'tesvik') (s.fx.boost ||= {})[x] = s.round + 2;
    if (k === 'kamu') { const p = shuffle(A).sort((a, b) => cities(s, b.id).length - cities(s, a.id).length)[0], i = kamuCity(s, p.id); if (i !== undefined) { const w = value(s, i); p.cash += w; lose(s, i); log(s, `${p.name}, ${T[i].n} şehrini bankaya satmak zorunda kaldı.`); s.players.forEach(q => tell(q, q === p ? `Kamulaştırma: ${T[i].n} elinden alındı, karşılığında ${w} altın geldi.` : `Kamulaştırma: ${p.name}, ${T[i].n} şehrini kaybetti. Şehir artık sahipsiz.`, 1)); } }
    if (k === 'surgun') { t.skip = true; tell(t, 'Sürgün edildin: gelecek tur zar atamazsın.', 1); } if (k === 'sorgu') t.shown = nx; if (k === 'barista') { s.fx.barista = s.round; for (const p of s.players) if (p.plot) { p.plot = null; tell(p, 'Hançer Yasağı çıktı, bu geceki suikast planın iptal.', 1); } }
    if (k === 'denetim') s.pacts.forEach(p => { const h = r5(p.pot / 2); p.pot -= h; gain(s, h); });
    if (k === 'af') s.fx.af = nx;
  }
  phase(s, 'night');
}
/* ---------- gece ---------- */
function doNight(s) {
  for (const p of alive(s)) if (p.plot && s.sub[p.id].dagger !== p.plot.x && s.sub[p.plot.w]?.dagger === p.plot.x && !s.sub[p.id].snitch) { tell(P(s, p.plot.w), `${p.name} sözünü tutmadı: ${P(s, p.plot.x).name} için hançer atmadı.`, 1); secret(s, `${p.name}, ${P(s, p.plot.w).name} oyuncusuna verdiği suikast sözünü tutmadı.`); }
  for (const p of alive(s)) if (p.plot && s.sub[p.id].dagger === p.plot.x && s.sub[p.plot.w]?.dagger === p.plot.x) tell(p, `${P(s, p.plot.w).name} sözünü tuttu: hançerini o da attı.`, 1);
  for (const p of alive(s)) { const c = s.sub[p.id].card; if (c && spend(s, p, c.k)) s.shade.push({ ...c, by: p.id }); }
  const news = [], N = need(s), hit = {}, off = barred(s);
  for (const p of alive(s)) { const d = s.sub[p.id].dagger; if (d && !off && spend(s, p, 'hancer')) (hit[d] ||= []).push(p); }
  // İhbar: plandaki ortağını hedefe satar. Ortak gerçekten geldiyse pusuda yakalanır.
  for (const p of alive(s)) if (p.plot && s.sub[p.id].snitch) {
    const w = P(s, p.plot.w), v = P(s, p.plot.x), h = hit[v.id], k = h ? h.indexOf(w) : -1;
    if (k < 0) { tell(p, `${w.name}, ${v.name} için hançer atmadı. İhbarın boşa gitti: −1 nüfuz.`, 1); p.inf = Math.max(0, p.inf - 1); secret(s, `${p.name}, ${w.name} oyuncusunu boşuna ihbar etti.`); continue; }
    w.grudge = p.id; h.splice(k, 1); if (!h.length) delete hit[v.id]; w.rep -= 2; p.cash += 100; tell(p, `${w.name} pusuya düştü: +100 altın.`, 1); tell(v, 'Sana kurulan suikast planı ihbar edildi. Kurtuldun.', 1);
    news.push({ k: 'snitch', to: w.id, z: { id: uid(), k: 'pusu', to: w.id }, t: `Biri konuştu! ${w.name}, ${v.name} için gittiği yerde pusuya düştü: −2 itibar.` }); secret(s, `${p.name}, suikast ortağı ${w.name} oyuncusunu ${v.name} için ihbar etti.`);
  }
  for (const id in hit) {
    const v = P(s, id), h = hit[id]; h.forEach(p => secret(s, `${p.name}, ${v.name} oyuncusuna hançer attı.`));
    if (h.length < N) { h.forEach(p => { v.grudge = p.id; p.rep -= 2; news.push({ k: 'fail', t: `${p.name}, ${v.name} oyuncusuna tek başına saldırdı ve yakalandı: −2 itibar.` }); }); continue; }
    const hits = h.length - (spend(s, v, 'kalkan') ? 1 : 0); if (hits < N) { news.push({ k: 'shield', z: { id: uid(), k: 'kalkan', to: v.id }, t: `${v.name} suikasttan kalkanıyla kurtuldu. Saldıranlar karanlıkta kaçtı.` }); continue; }
    const three = hits > 2, was = v.hp, again = v.hp - (three ? 2 : 1) <= 0 && s.round > R.safe; v.hp = Math.max(again ? 0 : 1, v.hp - (three ? 2 : 1)); const lost = was - v.hp; v.rep -= three ? 6 : 4; if (!s.stabbed.includes(id)) s.stabbed.push(id); h.forEach(p => { p.inf += 2; p.st.stab++; tell(p, `${v.name} suikastı başarılı: +2 nüfuz. Kimse senden bilmiyor.`); });
    if (again) { v.fell = true; news.push({ k: 'stab', to: id, t: `${v.name} hançerlendi, son kalbini kaybetti ve öldü! ${N > 1 ? `${h.length} hançer, fail meçhul.` : 'Şüpheli sayısı: bir.'}` }); continue; }
    news.push({ k: 'stab', to: id, t: `${v.name} hançerlendi: ${lost ? `−${lost} kalp, ` : ''}−${three ? 6 : 4} itibar! ${N > 1 ? `${h.length} hançer, fail meçhul.` : 'Şüpheli sayısı: bir.'}` });
  }
  for (const x of [...s.pacts]) {
    const th = x.m.filter(id => s.sub[id]?.steal); if (!th.length) continue;
    if (th.length === 1 && P(s, th[0]).fell) { const h = P(s, th[0]), v = P(s, mate(s, h.id)); v.cash += x.pot; s.pacts = s.pacts.filter(y => y !== x); news.push({ k: 'snake', to: v.id, t: `${h.name}, ortağı ${v.name} oyuncusunu satıp kasayla kaçarken yakalandı. ${x.pot} altın ${v.name} oyuncusunda kaldı.` }); continue; }
    s.pacts = s.pacts.filter(y => y !== x); th.forEach(id => P(s, id).traitor = s.round + 2);
    const [a, b] = x.m.map(id => P(s, id));
    if (th.length === 2) news.push({ k: 'burn', t: `${a.name} ve ${b.name} aynı gece birbirini satmaya kalktı. ${x.pot} altınlık ortak kasa yandı.` });
    else { const h = P(s, th[0]), v = h === a ? b : a; v.grudge = h.id; h.cash += x.pot; if (x.pot >= 100) h.st.loot++; news.push({ k: 'snake', to: v.id, z: { id: uid(), k: 'kacan', a: h.id, b: v.id, n: x.pot }, t: `${h.name}, ortağı ${v.name} oyuncusunu sattı${x.pot ? ` ve ${x.pot} altınlık kasayı kaçırdı` : ', ama ortak kasa boştu'}.` }); }
  }
  for (const v of alive(s)) if (v.fell) { s.deck = shuffle([...s.deck, ...v.cards]); v.cards = []; kill(s, v, true); }
  doShade(s, news);
  for (const p of alive(s)) { const k = s.sub[p.id].swap; if (!k || !p.cards.includes(k)) continue; p.cards.splice(p.cards.indexOf(k), 1); const had = s.deck.length, c = had ? s.deck.pop() : k; p.cards.push(c); if (had) s.deck.splice(rnd(s.deck.length + 1), 0, k); tell(p, `${CARDS[k].n} kartını attın, ${CARDS[c].n} çektin.`, 1); }
  if (!news.length) news.push({ k: 'calm', t: pick(SAY.calm) });
  news.sort((a, b) => (a.k === 'stab') - (b.k === 'stab')); // önce hırsızlık, sonra ölüm okunsun
  news.forEach(n => log(s, n.t));
  // Son Tur: 20 itibara ulaşan bir tur daha dayanmalı.
  const A = alive(s), won = A.filter(p => p.cand && rep(s, p) >= winAt(s));
  for (const p of A) { if (rep(s, p) < winAt(s)) { if (p.cand) { p.cand = 0; news.push({ k: 'fall', t: `${p.name} ${winAt(s)} itibarın altına düştü. Son Tur iptal.` }); } } else if (!p.cand) { p.cand = s.round; news.push({ k: 'cand', t: `Son Tur! ${p.name} ${rep(s, p)} itibara ulaştı. Gelecek turun sonunda hâlâ ${winAt(s)} veya üstündeyse kazanır.` }); } }
  s.last = { id: uid(), round: s.round, news: news.map(n => ({ ...n, q: SAY[n.k] && n.k !== 'calm' ? pick(SAY[n.k]) : '' })) };
  if (alive(s).length < 2) return finish(s);
  if (won.some(p => !p.dead)) return finish(s, won.sort((a, b) => rep(s, b) - rep(s, a) || net(s, b) - net(s, a))[0]);
  startRound(s);
}
function finish(s, w) {
  w ||= alive(s)[0] || [...s.players].sort((a, b) => b.dead - a.dead || rep(s, b) - rep(s, a))[0]; const rest = s.players.filter(p => p !== w).sort((a, b) => (a.dead || 99) === (b.dead || 99) ? rep(s, b) - rep(s, a) : (b.dead || 99) - (a.dead || 99));
  s.result = { rows: [w, ...rest].map(p => ({ id: p.id, rep: rep(s, p), cash: p.cash, dead: p.dead, goal: p.goal, claimed: p.claimed, mind: p.mind })), how: w.cand && rep(s, w) >= winAt(s) ? 'itibar' : 'son', hist: s.hist };
  s.offers = []; s.cur = null; phase(s, 'end');
}
/* ---------- pazarlık ---------- */
// Bu oyuncunun, şimdiki konsülün defterinde duran hırsızlığı (altın), yoksa 0.
export const guilty = (s, id) => s.prevLoot?.p === id && s.consul !== id && !P(s, id).dead && !P(s, s.consul)?.dead && s.prevLoot.n || 0;
const side = x => ({ cash: x?.cash || 0, inf: x?.inf || 0, tiles: [...new Set(x?.tiles || [])].filter(Number.isInteger), cards: [...(x?.cards || [])] });
const okSide = (s, p, x) => { const c = [...p.cards]; return int(x.cash) && int(x.inf) && x.cash <= p.cash && x.inf <= p.inf && x.tiles.every(i => s.tiles[i]?.o === p.id) && x.cards.every(k => { const i = c.indexOf(k); if (i < 0) return false; c.splice(i, 1); return true; }); };
// Zarı gördükten sonra mal kaçırmak ve gece kararından sonra kart devretmek yok.
export const frozen = (s, a, b) => { for (const p of [a, b]) { if (s.phase === 'turn' && s.cur === p.id && s.stage === 'pick') return p === a ? 'Önce zarını oyna, sonra pazarlık et.' : `${p.name} zar attı. Takas için hamlesini bekle.`; if (s.phase === 'night' && s.sub[p.id]) return 'Gece kararından sonra takas olmaz.'; } return null; };
// Oy sözü: seçimde bir adaya, oylamada Evet ya da Hayır. Bağlamaz, ama tutulup tutulmadığını isteyen öğrenir.
export const voteKind = s => s.phase === 'elect' || (s.phase === 'turn' && s.round % 2 && candidates(s).length > 1) ? 'elect' : s.phase === 'vote' ? 'law' : null;
const vowBad = (s, giver, x) => { const k = voteKind(s); if (!k) return 'Şu an yaklaşan bir oylama yok.'; return k === 'elect' ? candidates(s).some(c => c.id === x) ? null : 'Bu kişi aday olamaz.' : ['evet', 'hayir'].includes(x) ? null : 'Evet ya da Hayır seç.'; };
export const vowText = (s, x) => x === 'evet' ? 'Evet oyu' : x === 'hayir' ? 'Hayır oyu' : `konsüllük için ${P(s, x).name}`;
function vows(s, kept) { for (const p of s.players) { if (p.vow) { const w = P(s, p.vow.w), k = kept(p, p.vow.x); tell(w, k ? `${p.name} sözünü tuttu: istediğin gibi oy verdi.` : `${p.name} sözünü tutmadı: başka oy verdi.`, 1); secret(s, `${p.name}, ${w.name} oyuncusuna verdiği oy sözünü ${k ? 'tuttu' : 'tutmadı'}.`); } p.vow = null; } s.offers = s.offers.filter(o => o.k !== 'oy'); }
const plotBad = (s, a, b, z) => !z || z.dead || z === a || z === b ? 'Bir hedef seç.' : s.fx.barista === s.round ? 'Hançer Yasağı var: bu gece suikast olmaz.' : s.phase === 'night' && (s.sub[a.id] || s.sub[b.id]) ? 'Geç kaldın, bu gecenin kararı verildi.' : null;
function canPact(s, a, b) { for (const p of [a, b]) { if (pactOf(s, p.id)) return `${p.name} zaten birinin ortağı.`; if (p.traitor >= s.round) return `${p.name} hain damgalı, şimdilik ortak bulamaz.`; } return null; }
function deal(s, p, a) {
  if (p.dead) return 'Elenen oyuncu pazarlık yapamaz.';
  if (s.phase === 'result' && a.a !== 'refuse') return 'Yasa uygulanırken pazarlık kapalı.';
  if (a.a === 'offer') {
    const q = P(s, a.to); if (!q || q === p || q.dead) return 'Bir oyuncu seç.';
    if (!(a.note === 'sus' && p.bot) && s.offers.filter(o => o.from === p.id).length >= 3) return 'Önce bekleyen tekliflerini geri çek.';
    const o = { id: uid(), k: a.k, from: p.id, to: q.id };
    if (a.k === 'trade') {
      const f = frozen(s, p, q); if (f) return f;
      o.give = side(a.give); o.get = side(a.get); o.get.cards = [];
      if (a.sus) { // Defterde adı geçen eski konsül, susması için yeni konsüle altın önerir. Yeni teklif eskisinin yerine geçer.
        if (!guilty(s, p.id) || s.consul !== q.id) return 'Defterde adın yok.'; if (!int(a.cash) || !a.cash) return 'Bir tutar seç.'; if (a.cash > p.cash) return 'O kadar altının yok.';
        o.give = side({ cash: a.cash }); o.get = side(); o.note = 'sus'; s.offers = s.offers.filter(x => !(x.note === 'sus' && x.from === p.id)); if (p.bot) s.hush ||= { id: o.id, n: 0, ok: false };
      }
      if (s.phase === 'present' && s.consul === p.id && s.prevLoot?.n && s.prevLoot.p === q.id && o.get.cash && !o.get.inf && !o.get.tiles.length && !o.give.cash && !o.give.inf && !o.give.tiles.length && !o.give.cards.length) o.note = 'sus';
      if (![o.give, o.get].some(x => x.cash || x.inf || x.tiles.length || x.cards.length)) return 'Teklif boş.';
      if (!okSide(s, p, o.give)) return 'Verdiğin şeyler sende yok.';
      if (!int(o.get.cash) || !int(o.get.inf) || o.get.tiles.some(i => s.tiles[i]?.o !== q.id)) return 'Geçersiz teklif.';
    } else if (a.k === 'pact') { const e = frozen(s, p, q) || canPact(s, p, q); if (e) return e; if (s.offers.some(x => x.k === 'pact' && x.from === p.id && x.to === q.id)) return 'Bu teklif zaten bekliyor.'; }
    else if (a.k === 'split') { if (mate(s, p.id) !== q.id) return 'Ortak değilsiniz.'; if (s.offers.some(x => x.k === 'split' && x.from === p.id)) return 'Bu teklif zaten bekliyor.'; }
    else if (a.k === 'plot') { // Suikast planı: gizli bir söz. Kimseyi bağlamaz, kimin hançeri olduğunu da söylemez.
      const z = P(s, a.x), e = plotBad(s, p, q, z); if (e) return e; const w = askBad(s, p, q); if (w) return w; p.asked = [...(Array.isArray(p.asked) ? p.asked.filter(x => x.r === s.round) : []), { r: s.round, to: q.id }]; o.x = z.id;
    } else if (a.k === 'oy') {
      const e = vowBad(s, q, a.x) || (a.cash && frozen(s, p, q)); if (e) return e; if (!int(a.cash) || a.cash > 200 || a.cash > p.cash) return 'O kadar altının yok.'; if (s.offers.some(x => x.k === 'oy' && x.from === p.id && x.to === q.id)) return 'Bu teklif zaten bekliyor.'; o.x = a.x; o.cash = a.cash;
    } else return 'Geçersiz teklif.';
    if (['trade', 'pact', 'oy'].includes(a.k) && o.note !== 'sus' && !(a.note === 'sus' && p.bot && s.consul === p.id)) {
      const e = limitBad(s, p, a.k, q); if (e) return e; const k = useKey(s, a.k), u = p.used?.[k]; if (!u || u.r !== s.round) { p.used = { ...p.used, [k]: { r: s.round, to: q.id } }; } o.uk = k;
    }
    if (a.note === 'sus' && p.bot && s.consul === p.id) { o.note = 'sus'; s.hush = { id: o.id, n: 0, ok: false }; }
    s.offers.push(o); return null;
  }
  const o = s.offers.find(x => x.id === a.id); if (!o || ![o.from, o.to].includes(p.id)) return 'Bu teklif artık yok.';
  const drop = () => { s.offers = s.offers.filter(x => x !== o); };
  const u = o.uk && P(s, o.from).used?.[o.uk]; if (a.a === 'refuse' && u) { if (o.to === p.id) u.ans = 1; else if (!u.ans) delete P(s, o.from).used[o.uk]; } // cevap gelmeden geri çekilen teklif hakkı yemez
  if (a.a === 'refuse') { drop(); if (o.to === p.id) own(P(s, o.from), { k: 'ret', to: p.id, why: p.bot && a.why ? String(a.why).slice(0, 60) : '' }); if (o.to === p.id) tell(P(s, o.from), `${p.name} teklifini reddetti${p.bot && a.why ? ': “' + String(a.why).slice(0, 60) + '”' : '.'}`); return null; }
  if (o.to !== p.id) return 'Teklifi karşı taraf kabul etmeli.'; const q = P(s, o.from);
  // Artık yapılamayan teklif iki tarafta da düşer; teklif edenin hakkı yanmaz.
  let half = 0; const fail = t => { drop(); if (u && !u.ans) delete q.used[o.uk]; tell(p, t, 1); tell(q, `${p.name} oyuncusuna teklifin düştü.`); return null; };
  if (o.k === 'trade') {
    const f = frozen(s, p, q); if (f) return f;
    if (!okSide(s, p, o.get)) return 'İstenenler sende yok.'; if (!okSide(s, q, o.give)) return fail('Karşı taraf bu teklifi artık karşılayamıyor.');
    const mv = (A, B, x) => { A.cash -= x.cash; B.cash += x.cash; A.inf -= x.inf; B.inf += x.inf; x.tiles.forEach(i => s.tiles[i].o = B.id); x.cards.forEach(k => { A.cards.splice(A.cards.indexOf(k), 1); B.cards.push(k); }); };
    [[p, o.give], [q, o.get]].forEach(([b, x]) => { if (x.tiles.length || x.inf) b.lent = s.round; });
    mv(q, p, o.give); mv(p, q, o.get); const n = [...o.give.tiles, ...o.get.tiles].map(i => T[i].n);
    if (n.length) log(s, `${q.name} ile ${p.name} anlaştı: ${n.join(', ')} el değiştirdi.`); /* şehir haritada görünür; altın, nüfuz, kart ve sus payı gizli kalır */ secret(s, o.note === 'sus' ? `${(o.give.cash ? q : p).name}, hırsızlığı duyulmasın diye ${(o.give.cash ? p : q).name} oyuncusuna ${o.give.cash || o.get.cash} altın sus payı ödedi.` : `${q.name} verdi: ${sideText(o.give)}. ${p.name} verdi: ${sideText(o.get)}.`); tell(q, `${p.name} kabul etti. Aldığın: ${sideText(o.get)}. Verdiğin: ${sideText(o.give)}.`, 1);
  } else if (o.k === 'pact') { const e = frozen(s, p, q) || canPact(s, p, q); if (e) return pactOf(s, p.id) || pactOf(s, q.id) ? fail(e) : e; s.pacts.push({ id: uid(), m: [q.id, p.id], pot: 0, age: 0 }); log(s, `${q.name} ile ${p.name} ortak oldu.`); [[p, q], [q, p]].forEach(([a, b]) => tell(a, `${b.name} ile ortak oldun. Birbirinize vergi yok, ortak kasanız her tur büyüyecek.`, 1)); }
  else if (o.k === 'oy') {
    const e = vowBad(s, p, o.x) || (p.vow ? 'Oyunu zaten birine söz verdin.' : null); if (e) return fail(e); const f = o.cash && frozen(s, p, q); if (f) return f; if (q.cash < o.cash) return fail('Karşı tarafın altını yetmiyor.');
    q.cash -= o.cash; p.cash += o.cash; p.vow = { x: o.x, w: q.id }; if (s.phase !== 'turn') delete s.sub[p.id]; /* oyunu vermişse yeniden verir */ tell(q, `${p.name} söz verdi: ${vowText(s, o.x)}. `.trim(), 1); /* kayda düşmez: oyun sonunda sırlarda çıkar */ secret(s, `${p.name}, ${q.name} oyuncusuna ${o.cash ? o.cash + ' altına ' : ''}oy sözü verdi: ${vowText(s, o.x)}.`);
  }
  else if (o.k === 'plot') {
    const z = P(s, o.x), e = plotBad(s, p, q, z); if (e) return fail(e);
    [[p, q], [q, p]].forEach(([a, b]) => { a.plot = { x: z.id, w: b.id, r: s.round }; tell(a, `Anlaştınız: bu gece ${b.name} ile ${z.name} oyuncusuna hançer atıyorsunuz. Sözünde durur mu, gece belli olur.`, 1); });
    secret(s, `${q.name} ile ${p.name}, ${z.name} için suikast planladı.`);
  }
  else { const x = pactOf(s, p.id); if (!x || !x.m.includes(q.id)) return fail('Ortak değilsiniz.'); const h = half = Math.floor(x.pot / 2); p.cash += h; q.cash += h; s.pacts = s.pacts.filter(y => y !== x); log(s, `${q.name} ile ${p.name} kasayı bölüşüp ayrıldı.`); [p, q].forEach(a => tell(a, `Ortaklık bitti. Payına ${h} altın düştü.`, 1)); }
  const suclu = o.note === 'sus' ? o.give.cash ? q : p : null, alan = suclu === q ? p : q;
  if (suclu && s.prevLoot?.p === suclu.id) { s.hush = { id: o.id, n: 0, ok: true }; s.prevLoot = null; s.offers = s.offers.filter(x => x.note !== 'sus'); tell(alan, 'Sus payını aldın. Defter kapandı, bu hırsızlığı artık ifşa edemezsin.'); tell(suclu, 'Sus payını ödedin. Defter kapandı.'); }
  // Anlaşmanın sahnesi: iki taraf ayrıntıyı, masa yalnızca zaten açık olanı görür.
  { const d = { o: suclu ? 'sus' : o.k, a: suclu ? alan.id : q.id, b: suclu ? suclu.id : p.id }; [p, q].forEach(z => own(z, { k: 'anlas', ...d, give: suclu === q ? o.get : o.give, get: suclu === q ? o.give : o.get, x: o.x, cash: o.cash, n: half })); const is = o.k === 'trade' ? [...o.give.tiles, ...o.get.tiles] : []; if (is.length || ['pact', 'split'].includes(o.k)) show(s, 'anlas', { ...d, is }); }
  if (u) u.ans = 1; drop(); return null;
}
export const sideText = x => [x.cash && `${x.cash} altın`, x.inf && `${x.inf} nüfuz`, ...x.tiles.map(i => T[i].n), ...x.cards.map(k => `${CARDS[k].n} kartı`)].filter(Boolean).join(', ') || 'hiçbir şey';

/* ---------- tek giriş noktası: hata metni ya da null ---------- */
// Karşılığı kalmayan teklifler kendiliğinden düşer. Karşı tarafın gizli parası ya da nüfuzu yetmiyorsa teklif kalır: yoksa bilgi sızar.
function stale(s) {
  s.offers = s.offers.filter(o => {
    const p = P(s, o.from), q = P(s, o.to), bad = o.k === 'trade' ? !okSide(s, p, o.give) || o.get.tiles.some(i => s.tiles[i].o !== q.id) : o.k === 'oy' ? p.cash < o.cash : o.k === 'pact' ? !!canPact(s, p, q) : o.k === 'plot' ? s.fx.barista === s.round : false; if (!bad) return true;
    if (o.uk && p.used?.[o.uk] && !p.used[o.uk].ans) delete p.used[o.uk]; tell(p, `${q.name} oyuncusuna teklifin düştü: artık karşılığı yok.`); return false;
  });
}
export function act(s, id, a) {
  const p = P(s, id); if (!p) return 'Masada değilsin.';
  // Beklenmedik bir hata oyunu yarım bırakmasın: hamleden önceki duruma dönülür.
  const old = JSON.stringify(s);
  try { const e = route(s, p, a) || null; if (!e) { advance(s); stale(s); } return e; }
  catch (x) { console.error(x); for (const k in s) delete s[k]; Object.assign(s, JSON.parse(old)); return 'Bu hamle yapılamadı.'; }
}
// Eski sürümle başlamış kaydı yeni kurallara uydurur ve takılı kaldıysa yürütür.
export function revive(s) { const d = newGame(s.hostPid); for (const k in d) if (s[k] === undefined) s[k] = d[k]; s.deck = s.deck.filter(c => CARDS[c]); s.players.forEach(p => { p.cards = p.cards.filter(c => CARDS[c]); if (p.ai && s.phase !== 'lobby') p.mind ??= pick(Object.keys(MINDS)); p.hp = Math.min(R.hp, p.hp ?? (p.wound ? R.hp - 1 : R.hp)); }); 
  s.log = s.log.filter(l => !/ gizlice anlaştı\.$|Neyin el değiştirdiği bilinmiyor/.test(l.t)); // eski kayıttaki sızıntılar
  // Kaldırılan yasalar eski kayıtta duruyorsa yerine geçerli bir yasa konur.
  const L = Object.keys(LAWS); if (s.law && !LAWS[s.law.k]) s.law = { k: 'af', x: null }; if (s.lawOpts?.some(k => !LAWS[k])) s.lawOpts = shuffle(L.filter(k => k !== 'denetim')).slice(0, 2);
  advance(s); return s; }
function advance(s) {
  for (let i = 0; i < 6; i++) {
    if (!['goal', 'elect', 'vote', 'result', 'night'].includes(s.phase) || s.players.some(p => needs(s, p.id))) return;
    ({ goal: startRound, elect: doElect, vote: doVote, result: applyLaw, night: doNight })[s.phase](s);
  }
}
function route(s, p, a) {
  const host = p.id === s.hostPid;
  if (s.phase === 'lobby') {
    if (a.a === 'leave' && !host) { s.players = s.players.filter(q => q !== p); return null; }
    if (!host) return 'Bunu masayı kuran yapabilir.';
    if (a.a === 'timer' && [0, 60, 120].includes(a.n)) { s.cfg.timer = a.n; return null; }
    if (a.a === 'bots') { // bot sayısını ayarla
      const humans = s.players.filter(q => !q.ai).length, n = Math.min(R.max - humans, a.n); if (!int(a.n)) return 'Olmaz.';
      while (s.players.filter(q => q.ai).length > n) s.players.splice(s.players.findLastIndex(q => q.ai), 1);
      while (s.players.filter(q => q.ai).length < n) { const e = route(s, p, { a: 'bot' }); if (e) return e; } return null;
    }
    if (a.a === 'bot') return addPlayer(s, { id: 'b' + uid(), secret: uid(), bot: true, name: BOTS.find(n => !s.players.some(q => q.name.toLocaleLowerCase('tr') === n.toLocaleLowerCase('tr'))) });
    if (a.a === 'kick' && a.id !== p.id) { s.players = s.players.filter(q => q.id !== a.id); return null; }
    return a.a === 'start' ? start(s) : 'Oyun başlamadı.';
  }
  if (s.phase === 'end') {
    if (!host || a.a !== 'again') return 'Oyun bitti.'; const old = s.players; const keep = { epoch: s.epoch, ver: s.ver, cfg: s.cfg, seen: s.seen };
    delete s.result; delete s.hush; Object.assign(s, newGame(s.hostPid), keep); old.forEach(q => { addPlayer(s, q); if (q.bot && !q.ai) P(s, q.id).online = false; }); return null;
  }
  if (host && a.a === 'force') { // Yalnızca bekleten atlanır; oyunun başındaki kişiye düşünme payı var.
    const w = s.players.filter(q => !q.bot && needs(s, q.id)); if (!w.length) return 'Beklenen oyuncu yok, botlar karar veriyor.';
    if (w.some(q => q.online && !q.bot && q !== p) && Date.now() - (s.since || 0) < 45000) return `${w.find(q => q.online && !q.bot && q !== p).name} hâlâ düşünüyor. Biraz daha bekle.`;
    tellAll(s, `Masayı kuran, beklenen ${w.map(q => q.name).join(' ve ')} için sade seçim yaptırdı.`); log(s, `Beklenenler atlandı: ${w.map(q => q.name).join(', ')}.`); force(s); return null;
  }
  if (a.a === 'leave' && !host) { p.bot = true; p.online = false; log(s, `${p.name} masadan kalktı, yerine bot oynuyor.`); tellAll(s, `${p.name} masadan kalktı. Yerine bot oynuyor, aynı isimle dönebilir.`); return null; }
  if (host && a.a === 'tobot') { const q = P(s, a.id); if (!q || q === p || q.ai) return 'Olmaz.'; q.bot = !q.bot; log(s, `${q.name} yerine ${q.bot ? 'bot oynuyor' : 'kendisi oynuyor'}.`); return null; }
  { const d = debtors(s); if (d.length && a.a !== 'refuse') return p.debt && !p.dead ? payDebt(s, p, a) : `${d.map(q => q.name).join(' ve ')} borcu için mülk satıyor, biraz bekle.`; }
  if (['offer', 'accept', 'refuse'].includes(a.a)) return s.phase === 'goal' ? 'Oyun henüz başlamadı.' : deal(s, p, a);
  if (a.a === 'claim') { if (!goalDone(s, p)) return 'Ajandan henüz tamam değil.'; p.claimed = true; p.rep += R.goal; log(s, `${p.name} gizli ajandasını tamamladı: +${R.goal} itibar.`); s.flash = { id: uid(), k: 'claim', p: p.id }; return null; }
  if (a.a === 'spy') { // Oylamada, oyunu kilitlemiş birinin oyunu gör
    const q = P(s, a.to), v = s.sub[a.to]; if (s.phase !== 'vote' || !p.cards.includes('casus')) return 'Casus şimdi oynanamaz.'; if (!q || q === p) return 'Birini seç.'; if (!v) return `${q.name} henüz oy vermedi.`;
    spend(s, p, 'casus'); own(p, { k: 'casusoy', to: q.id, v: v.v, x: v.x }); tell(p, `${q.name}: ${v.v == null ? 'çekimser' : v.v ? 'Evet' : 'Hayır'} (${v.x} nüfuz).`, 1); secret(s, `${p.name}, ${q.name} oyuncusunun oyunu gördü.`); return null;
  }
  // Telefon gördüğü evreyi de yollar: geç kalan seçim yanlış evreye işlenmesin.
  if (a.ph && a.ph !== s.phase) return 'Geç kaldın, oyun ilerledi.';
  if (s.phase === 'goal') { if (a.a !== 'goal' || !int(a.i) || !p.goalOpts[a.i]) return 'Bir ajanda seç.'; p.goal = p.goalOpts[a.i]; return null; }
  if (s.phase === 'turn') return turn(s, p, a);
  if (s.phase === 'present') return doPresent(s, p, a);
  if (a.a === 'undo') { if (!s.sub[p.id] || !['elect', 'vote', 'night'].includes(s.phase)) return 'Geri alınacak seçim yok.'; delete s.sub[p.id]; return null; }
  if (p.dead) return 'Elendin, artık yalnızca izliyorsun.';
  if (s.sub[p.id]) return 'Seçimini yaptın, diğerleri bekleniyor.';
  const x = a.x || 0;
  // Nüfuz oy verirken alınır: turda 1.
  if (a.a === 'inf' && ['elect', 'vote'].includes(s.phase)) { if (p.dead) return 'Elenen nüfuz alamaz.'; if (s.sub[p.id]) return 'Oyunu verdin.'; if (p.infAt === s.round) return 'Bu tur zaten nüfuz aldın.'; if (p.cash < 150) return '150 altın gerekli.'; p.infAt = s.round; p.cash -= 150; gain(s, 150); p.inf++; log(s, `${p.name} Senato’da birileriyle fısıldaştı.`); return null; }
  if (s.phase === 'elect' && a.a === 'elect') { if (a.to && !candidates(s).some(c => c.id === a.to)) return 'Bu kişi aday olamaz.'; if (!int(x) || x > p.inf) return 'Nüfuzun yetmiyor.'; s.sub[p.id] = { to: a.to || null, x: a.to ? x : 0 }; return null; }
  if (s.phase === 'vote' && a.a === 'vote') { if (![true, false, null].includes(a.v)) return 'Evet ya da Hayır de.'; if (!int(x) || x > p.inf) return 'Nüfuzun yetmiyor.'; s.sub[p.id] = { v: a.v, x: a.v == null ? 0 : x }; return null; }
  if (s.phase === 'result' && a.a === 'ok') { if (a.veto && !s.out.veto) { if (!s.out.pass) return 'Yasa zaten geçmedi.'; if (!spend(s, p, 'veto')) return 'Veto kartın yok.'; s.out.veto = true; own(p, { z: s.out.id }); secret(s, `${p.name} yasayı veto etti.`); } s.sub[p.id] = {}; return null; }
  if (s.phase === 'night' && a.a === 'night' && !p.dead) {
    if (a.dagger) { const q = P(s, a.dagger); if (!q || q === p || q.dead) return 'Bir hedef seç.'; if (!p.cards.includes('hancer')) return 'Hançerin yok.'; if (barred(s)) return s.round < R.stab ? `Hançer ${R.stab}. turda serbest.` : 'Bu gece hançer yasak.'; }
    if (a.card) { if (a.dagger) return 'Gecede bir kart oynayabilirsin.'; const e = shadeBad(s, p, a.card); if (e) return e; }
    if (a.swap && (a.dagger || a.card || a.snitch)) return 'Gecede tek iş yapabilirsin.'; if (a.swap && !p.cards.includes(a.swap)) return 'Bu kart elinde yok.';
    if (a.steal && !pactOf(s, p.id)) return 'Ortağın yok.'; if (a.snitch && (!p.plot || a.dagger || a.card)) return 'Yalnızca bir suikast planın varsa ve kart oynamıyorsan ihbar edebilirsin.'; if (a.snitch && !p.inf) return 'İhbar için en az 1 nüfuzun olmalı.'; s.sub[p.id] = { dagger: a.dagger || null, steal: !!a.steal, snitch: !!a.snitch, swap: a.swap || null, card: a.card ? { k: a.card.k, to: a.card.to, i: a.card.i } : null }; return null;
  }
  return 'Geç kaldın, oyun ilerledi.';
}
// Süre bitince ya da masa sahibi atlayınca en sade seçim yapılır.
export function plain(s, p) {
  if (p.debt) return { a: 'sell', i: cheapest(s, p) };
  switch (s.phase) {
    case 'goal': return { a: 'goal', i: 0 }; case 'elect': return { a: 'elect', to: null }; case 'vote': return { a: 'vote', v: null }; case 'result': return { a: 'ok' }; case 'night': return { a: 'night' };
    case 'present': { const k = s.lawOpts.find(k => !LAWS[k].t) || s.lawOpts[0]; return { a: 'law', k, x: LAWS[k].t === 'prov' ? 'S' : LAWS[k].t ? alive(s).find(q => q !== p).id : null, t: 'keep' }; }
    case 'turn': return s.stage === 'roll' ? { a: 'roll' } : s.stage === 'pick' ? { a: 'go', n: s.dice[0] + s.dice[1] } : s.stage === 'land' ? { a: 'no' } : s.stage === 'will' ? { a: 'will', to: alive(s)[0].id } : { a: 'end' };
  }
}
export function force(s) {
  const ph = s.phase, r = s.round;
  if (debtors(s).length) { for (const p of debtors(s)) for (let i = 0; i < 40 && p.debt; i++) act(s, p.id, plain(s, p)); return; }
  if (ph === 'turn') { const c = s.cur; for (let i = 0; i < 6 && s.phase === 'turn' && s.cur === c && s.round === r; i++) act(s, c, plain(s, P(s, c))); return; }
  // Botlar atlanmaz: insanlar bitince kendileri karar verir.
  const w = s.players.filter(p => needs(s, p.id)), H = w.filter(p => !p.bot);
  for (const p of H.length ? H : w) if (s.phase === ph && s.round === r && needs(s, p.id)) act(s, p.id, plain(s, p));
}
/* ---------- bir oyuncunun görebileceği durum ---------- */
export function view(s, id) {
  const end = s.phase === 'end', openCash = end, me = P(s, id), con = s.consul === id, inn = con || (s.consul && !me?.dead && mate(s, id) === s.consul); // konsülün ortağı da içeriden bilir
  const { akan, deck, hist, shade, sub, players, offers, seen, hush, treasury, loot, prevLoot, lawOpts, deadline, election, stabbed, ...pub } = s;
  pub.pacts = s.pacts.map(x => end || x.m.includes(id) ? x : { ...x, pot: null }); // kasayı yalnızca ortaklar bilir
  return { ...pub, me: id, left: deadline ? Math.max(0, deadline - Date.now()) : null, offers: offers.filter(o => o.from === id || o.to === id), sub: sub[id] ? { [id]: sub[id] } : {}, voted: s.phase === 'result' ? [] : Object.keys(sub), acks: seen?.[id] || [], stabbed,
    treasury: inn ? treasury : null, sucum: end ? 0 : guilty(s, id), prevLoot: con && prevLoot?.n && prevLoot.p !== id && !P(s, prevLoot.p).dead ? prevLoot : null, lawOpts: inn && s.phase === 'present' ? lawOpts : [],
    players: players.map(p => {
      const { secret, mind, grudge, robbed, infAt, here, plot, vow, asked, used, held, lent, goal, goalOpts, priv, sh, cash, inf, cards, st, shown, ...q } = p, own = p.id === id;
      q.repNow = rep(s, p); q.ready = (s.phase === 'result' && !own) || !needs(s, p.id); if (own) q.hand = cards.length; /* el sayısı geceyi ele verirdi */ q.wealth = p.dead ? '' : level(cash);
      if (own) Object.assign(q, { here, plot, vow, asked, used, infAt, held, goal, goalOpts, priv, sh, st, cash, inf, cards }); if (openCash) q.cash = cash; if (end || (s.round > 0 && shown >= s.round)) q.cards = cards; if (end) q.goal = goal;
      return q;
    }) };
}
