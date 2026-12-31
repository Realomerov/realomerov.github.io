// Sabit oyun verileri: tahta, eyaletler, kartlar, yasalar, ajandalar.
export const PROV = {
  S: { n: 'Sicilya', c: '#c2571a', p: 120, pow: 'Her tur +100 altın' },
  G: { n: 'Galya', c: '#3d7a3a', p: 160, pow: 'Şehirlerine sabotaj yapılamaz' },
  A: { n: 'Afrika', c: '#8a6410', p: 200, pow: 'Zarı bir kez yeniden atabilirsin' },
  H: { n: 'Hispania', c: '#a32250', p: 240, pow: 'Geliştirme yarı fiyatına' },
  Y: { n: 'Yunanistan', c: '#0f7c80', p: 280, pow: 'Senato’da +1 bedava oy' },
  N: { n: 'Anadolu', c: '#6b46a3', p: 320, pow: 'Her tur 2 kart çekersin' },
  M: { n: 'Mısır', c: '#1c5d9f', p: 360, pow: 'Her tur +1 itibar' },
};
const C = (g, n, ab) => ({ k: 'city', g, n, ab, p: PROV[g].p });
const L = (n, ab) => ({ k: 'port', n, ab, p: 200 });
const E = { k: 'E', n: 'Entrika', d: 'Entrika kartı çek ve gizle.' }, O = { k: 'O', n: 'Olay', d: 'Olay kartı çek, hemen uygulanır.' };
export const T = [
  { k: 'forum', n: 'Forum', d: 'Üstünden geçince +200 altın ve +1 nüfuz.' },
  C('S', 'Messina', 'MES'), E, C('S', 'Palermo', 'PAL'), C('S', 'Siraküza', 'SİR'), L('Ostia Limanı', 'OST'), C('G', 'Massilia', 'MAS'), O, C('G', 'Lugdunum', 'LUG'), C('G', 'Lutetia', 'LUT'),
  { k: 'surgun', n: 'Sürgün', d: 'Bu sıranda ek hamle yapamazsın.' },
  C('A', 'Utica', 'UTİ'), E, C('A', 'Leptis Magna', 'LEP'), C('A', 'Kartaca', 'KAR'), L('Kartaca Limanı', 'KRT'), C('H', 'Gades', 'GAD'), O, C('H', 'Corduba', 'COR'), C('H', 'Tarraco', 'TAR'),
  { k: 'tapinak', n: 'Tapınak', d: '200 altın bağışla, 2 itibar kazan.' },
  C('Y', 'Sparta', 'SPA'), E, C('Y', 'Korint', 'KOR'), C('Y', 'Atina', 'ATİ'), L('Pire Limanı', 'PİR'), C('N', 'Ankyra', 'ANK'), E, C('N', 'Bergama', 'BER'), C('N', 'Efes', 'EFE'),
  { k: 'arena', n: 'Arena', d: '100 altın harca, 2 nüfuz kazan.' },
  O, E, C('M', 'Memphis', 'MEM'), E, L('Faros Limanı', 'FAR'), C('M', 'Teb', 'TEB'), O, E, C('M', 'İskenderiye', 'İSK'),
];
export const CARDS = {
  hancer: { n: 'Hançer', q: 6, d: 'Gece birine at. Aynı kişiye 2 hançer gelirse suikast başarılı olur.' },
  casus: { n: 'Casus', q: 4, d: 'Sıranda birinin parasını ve kartlarını, oylamada birinin oyunu gör.' },
  iftira: { n: 'İftira', q: 3, d: 'Bir rakip 2 nüfuz kaybeder. Kimin yaptığı bilinmez.' },
  sabotaj: { n: 'Sabotaj', q: 3, d: 'Bir şehir gelecek turun sonuna kadar gelir ve vergi getirmez.' },
  veto: { n: 'Veto', q: 2, d: 'Geçen yasayı iptal et.' },
  cifte: { n: 'Çifte Oy', q: 2, d: 'Bu oylamada harcadığın nüfuz iki kat sayılır.' },
  kalkan: { n: 'Kalkan', q: 2, d: 'Suikasta uğrarsan bir hançeri kendiliğinden durdurur.' },
  hirsiz: { n: 'Hırsız', q: 2, d: 'Bir rakipten rastgele bir kart çal.' },
};
export const LAWS = {
  zengin: { n: 'Zenginden Al', d: 'En zengin oyuncu, en fakir oyuncuya 200 altın öder.' },
  evergi: { n: 'Eyalet Vergisi', t: 'prov', d: 'Seçilen eyaletteki her şehir için sahibi hazineye 75 altın öder.' },
  tesvik: { n: 'Eyalet Teşviki', t: 'prov', d: 'Seçilen eyalette vergiler 2 tur iki katına çıkar.' },
  kamu: { n: 'Kamulaştırma', d: 'En çok şehri olan, en ucuz şehrini değerine bankaya satar.' },
  surgun: { n: 'Sürgün Fermanı', t: 'player', d: 'Seçilen oyuncu gelecek tur zar atamaz.' },
  sorgu: { n: 'Soruşturma', t: 'player', d: 'Seçilen oyuncunun kartları gelecek turun sonuna kadar herkese açık.' },
  barista: { n: 'Hançer Yasağı', d: 'Bu gece suikast yapılamaz.' },
  denetim: { n: 'Kasa Denetimi', d: 'Bütün ortak kasaların yarısı hazineye gider.' },
  af: { n: 'Vergi Affı', d: 'Gelecek tur kimse şehir vergisi ödemez.' },
  seffaf: { n: 'Şeffaflık', d: 'Gelecek turun sonuna kadar herkesin parası açık.' },
  acikoy: { n: 'Açık Oylama', d: 'Gelecek turun oylamasında kimin ne dediği açıklanır.' },
  senlik: { n: 'Halk Şenliği', d: 'Herkes hazineye 50 altın öder. Konsül 1 ek itibar kazanır.' },
};
export const GOALS = {
  dort: { n: 'Gezgin Tüccar', d: '4 farklı eyalette şehrin olsun.' },
  tam: { n: 'Eyalet Valisi', d: 'Bir eyaletin bütün şehirleri sende olsun.' },
  liman: { n: 'Deniz Kurdu', d: '2 limanın olsun.' },
  yasa: { n: 'Kanun Koyucu', d: 'Konsülken sunduğun 2 yasa geçsin.' },
  hancer: { n: 'Brutus', d: 'Başarılı bir suikastta hançer at.' },
  kasa: { n: 'Kasa Hırsızı', d: 'Bir ortak kasayı kaçır.' },
  nufuz: { n: 'Kulis Ustası', d: 'Elinde 6 nüfuz biriktir.' },
  dusman: { n: 'Kan Davası', d: 'Şu oyuncu başarılı bir suikasta uğrasın: ' },
};
export const COLORS = ['#e0482f', '#2c8fe0', '#e5a51a', '#8a4fbf'];
export const R = { cash: 1000, inf: 3, win: 15, safe: 4, crisis: 7, trib: 60, rent: 0.4, hand: 4, goal: 5, max: 4, min: 3 };
