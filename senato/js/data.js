// Sabit oyun verileri: tahta, eyaletler, kartlar, yasalar, ajandalar.
export const PROV = {
  S: { n: 'Sicilya', c: '#cf8a5b', p: 120, pow: 'Her tur +100 altın' },
  G: { n: 'Galya', c: '#86a86b', p: 160, pow: 'Şehirlerine sabotaj yapılamaz' },
  A: { n: 'Afrika', c: '#c9ab5c', p: 200, pow: 'Zarı bir kez yeniden atabilirsin' },
  H: { n: 'Hispania', c: '#c9748c', p: 240, pow: 'Geliştirme yarı fiyatına' },
  Y: { n: 'Yunanistan', c: '#66aaa6', p: 280, pow: 'Senato’da +1 bedava oy' },
  N: { n: 'Anadolu', c: '#9d86c4', p: 320, pow: 'Her tur 2 kart çekersin' },
  M: { n: 'Mısır', c: '#6f9bc9', p: 360, pow: 'Her tur +1 itibar' },
};
const C = (g, n, ab) => ({ k: 'city', g, n, ab, p: PROV[g].p });
const L = (n, ab) => ({ k: 'port', n, ab, p: 200 });
const E = { k: 'E', n: 'Entrika', d: 'Buraya gelen kendiliğinden bir Entrika kartı çeker. Kartı yalnızca o görür. Sonra her zamanki ek hamlesini yapar.' }, O = { k: 'O', n: 'Olay', d: 'Buraya gelince rastgele bir olay hemen uygulanır.' };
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
  hancer: { n: 'Hançer', q: 8, d: 'Gece birine at. Aynı kişiye 2 hançer gelirse 1 kalbi ve 4 itibarı gider. 3 hançer 2 kalp götürür.', s: 'Küçük, sessiz ve çok ikna edici.' },
  casus: { n: 'Casus', q: 4, d: 'Sıranda birinin parasını ve kartlarını, oylamada birinin oyunu gör.', s: 'Duvarların kulağı var, maaşını sen ödüyorsun.' },
  iftira: { n: 'İftira', q: 3, d: 'Gece bir rakip 2 nüfuz kaybeder. Kimin yaptığı bilinmez.', s: 'Doğru olması gerekmez, hızlı olması yeter.' },
  sabotaj: { n: 'Sabotaj', q: 3, d: 'Gece bir şehri vur: gelecek tur gelir ve vergi getirmez. Kimin yaptığı bilinmez.', s: 'Lamba devrilmiş. Yine.' },
  veto: { n: 'Veto', q: 2, d: 'Geçen yasayı iptal et.', s: 'Latincesi kısa: istemiyorum.' },
  kalkan: { n: 'Kalkan', q: 1, d: 'Sana gelen hançerlerden birini kendiliğinden durdurur. İki hançerlik suikast boşa çıkar.', s: 'Dostluk güzel, bronz daha güzel.' },
  mimar: { n: 'Mimar', q: 3, d: 'Sıranda, üstünde olmadığın bir şehrini geliştir. Bedelini yine ödersin.', s: 'Teslim tarihi: Jüpiter izin verirse.' },
  hatip: { n: 'Hatip', q: 2, d: 'Sıranda 2 nüfuz kazan.', s: 'Üç saat konuştu. Kimse ne dediğini hatırlamıyor, herkes alkışladı.' },
  santaj: { n: 'Şantaj', q: 2, d: 'Sıranda bir rakipten 150 altın al. Kimin yaptığını herkes görür.', s: 'Güzel villa. Yanarsa yazık olur.' },
  hekim: { n: 'Hekim', q: 1, d: 'Gece 1 kalbini geri kazan. O gece ölürsen işe yaramaz.', s: 'Yunan, pahalı ve şaşırtıcı biçimde ayık.' },
  fitne: { n: 'Fitne', q: 2, d: 'Gece başkalarının ortaklığını 1 tur askıya al: o tur kasaları büyümez, birbirlerine vergi öderler. Kimin yaptığı bilinmez.', s: 'Bir fısıltı yeter, gerisini onlar halleder.' },
  hirsiz: { n: 'Hırsız', q: 2, d: 'Gece bir rakipten rastgele bir kart çal. Kimin yaptığı bilinmez.', s: 'Kalabalıkta çarpışan o kibar adam.' },
};
export const LAWS = {
  zengin: { n: 'Zenginden Al', q: 'En zengin, en fakire 200 altın ödesin mi?', d: 'En zengin oyuncu, en fakir oyuncuya 200 altın öder.', s: 'Adalet, en çok fakirken güzel görünür.' },
  evergi: { n: 'Eyalet Vergisi', q: '{x}: her şehir için hazineye 75 altın ödensin mi?', t: 'prov', d: 'Seçilen eyaletteki her şehir için sahibi hazineye 75 altın öder.', s: 'Eyaletler Roma için vardır. Roma da kasa için.' },
  tesvik: { n: 'Eyalet Teşviki', q: '{x}: vergiler 2 tur iki katına çıksın mı?', t: 'prov', d: 'Seçilen eyalette vergiler 2 tur iki katına çıkar.', s: 'Bu yasadan çıkarım yok, diyen herkesin orada bir şehri var.' },
  kamu: { n: 'Kamulaştırma', q: 'En çok şehri olan, en ucuz şehrini bankaya satsın mı?', d: 'En çok şehri olan, en ucuz şehrini değerine bankaya satar.', s: 'Kamu yararına. Hangi kamu, sorma.' },
  surgun: { n: 'Sürgün Fermanı', q: '{x} gelecek tur zar atamasın mı?', t: 'player', d: 'Seçilen oyuncu gelecek tur zar atamaz.', s: 'Deniz havası iyi gelir.' },
  sorgu: { n: 'Soruşturma', q: '{x} kartlarını gelecek turun sonuna kadar açsın mı?', t: 'player', d: 'Seçilen oyuncunun kartları gelecek turun sonuna kadar herkese açık.', s: 'Saklayacak bir şeyin yoksa niye terliyorsun?' },
  barista: { n: 'Hançer Yasağı', q: 'Bu gece hançer yasaklansın mı?', d: 'Bu gece suikast yapılamaz.', s: 'Togaların altı aranacak.' },
  denetim: { n: 'Kasa Denetimi', q: 'Ortak kasaların yarısı hazineye gitsin mi?', d: 'Bütün ortak kasaların yarısı hazineye gider.', s: 'Dostların hesabı olmaz, demişlerdi.' },
  af: { n: 'Vergi Affı', q: 'Gelecek tur vergiler kalksın mı?', d: 'Gelecek tur kimse şehir ya da liman vergisi ödemez.', s: 'Halk sever. Hazine ağlar.' },
  seffaf: { n: 'Şeffaflık', q: 'Herkesin parası gelecek turun sonuna kadar görünsün mü?', d: 'Gelecek turun sonuna kadar herkesin parası açık.', s: 'Herkes keseleri masaya koysun.' },
  acikoy: { n: 'Açık Oylama', q: 'Gelecek oylamada kimin ne dediği açıklansın mı?', d: 'Gelecek turun oylamasında kimin ne dediği açıklanır.', s: 'Dostunu bu gece tanırsın.' },
  senlik: { n: 'Halk Şenliği', q: 'Herkes şenlik için hazineye 50 altın ödesin mi?', d: 'Herkes hazineye 50 altın öder. Konsül 1 ek itibar kazanır.', s: 'Ekmek, sirk ve faturası.' },
};
export const GOALS = {
  dort: { n: 'Gezgin Tüccar', d: '4 farklı eyalette şehrin olsun.' },
  tam: { n: 'Eyalet Valisi', d: 'Bir eyaletin bütün şehirleri sende olsun.' },
  liman: { n: 'Deniz Kurdu', d: '2 limanın olsun.' },
  yasa: { n: 'Kanun Koyucu', d: 'Konsülken sunduğun 2 yasa geçsin.' },
  hancer: { n: 'Brutus', d: 'Başarılı bir suikastta hançer at.' },
  kasa: { n: 'Kasa Hırsızı', d: 'En az 100 altınlık bir ortak kasayı kaçır.' },
  nufuz: { n: 'Kulis Ustası', d: 'Elinde 5 nüfuz biriktir.' },
  dusman: { n: 'Kan Davası', d: 'Şu oyuncu başarılı bir suikasta uğrasın: ' },
};
// Botların gizli kişilikleri. Oyun sonunda açıklanır.
// soz: sözünü tutma, kasa: ortak kasayı kaçırma katsayısı, cal: hazineden çalma, ihbar, plan: suikast teklif etme, oy: oyunun fiyatı, kin: kendisine kötülük edeni hedef alma, hirs: konsüllük
export const MINDS = {
  sadik: { n: 'Sadık', d: 'Sözünü tutar, ortağını satmaz.', soz: 1, kasa: 0, cal: 0.1, ihbar: 0, plan: 0.7, oy: 1, kin: 10, hirs: 0.8, ret: 'Söz verirsem tutarım. O yüzden vermiyorum.' },
  yilan: { n: 'Yılan', d: 'Her teklife gülümser, sonra satar.', soz: 0.45, kasa: 3, cal: 0.6, ihbar: 1.8, plan: 1.2, oy: 0.5, kin: 0, hirs: 1, ret: 'Dostum, inan ki çok isterdim.' },
  kindar: { n: 'Kindar', d: 'Kendisine kötülük edeni unutmaz.', soz: 0.9, kasa: 0.7, cal: 0.35, ihbar: 0.6, plan: 1.3, oy: 1.2, kin: 60, hirs: 0.8, ret: 'Ben unutmam.' },
  tuccar: { n: 'Tüccar', d: 'Her şeyin bir fiyatı var.', soz: 0.9, kasa: 1.5, cal: 0.75, ihbar: 1.4, plan: 0.5, oy: 0.6, kin: 0, hirs: 0.8, ret: 'Bu fiyata olmaz.' },
  hirsli: { n: 'Hırslı', d: 'Kürsüyü ister, öndekini indirir.', soz: 0.85, kasa: 1, cal: 0.45, ihbar: 1, plan: 1.5, oy: 1.6, kin: 10, hirs: 1.25, ret: 'Bana ne faydası var?' },
  temkinli: { n: 'Temkinli', d: 'Kavgadan uzak durur, geç ortaya çıkar.', soz: 0.95, kasa: 0.4, cal: 0.2, ihbar: 0.4, plan: 0.3, oy: 1, kin: 15, hirs: 0.5, ret: 'Adımı bu işe karıştırma.' },
};
export const COLORS = ['#f0604f', '#45bff0', '#cfe05a', '#f1ebe2', '#ff8fc7', '#b592ff', '#ffa53a'];
export const R = { cash: 1000, inf: 3, win: 12, winBig: 10, safe: 4, crisis: 7, trib: 40, hp: 3, stab: 2, rent: 0.4, hand: 4, goal: 3, max: 7, min: 3 };
// Gece haberlerinin ağzı
export const SAY = {
  calm: ['Roma bu gece sessizdi. Bu hiç iyiye işaret değil.', 'Bekçiler hiçbir şey görmedi. Bekçilere de kimse inanmadı.', 'Herkes evindeydi. Herkes bunu üst üste iki kez söyledi.', 'Bu gece yalnızca kediler kavga etti.'],
  stab: ['Sen de mi?', 'Togalar yıkamada, senatörler yasta.', 'Cenazede en çok ağlayan, en yakınında durandı.'],
  snitch: ['Duvarların kulağı, kulağın da fiyatı var.', 'Pusuya giden, pusuya düştü.', 'Sır iki kişilikti. Biri fazla geldi.'],
  shield: ['Bronz, bu gece altından değerliydi.', 'İki hançer, bir kalkan, sıfır tanık.', 'Hedef sabah kahvaltısını iştahla etti.'],
  fail: ['Tek başına gelen, tek başına anlatır.', 'Plan iki kişilikti. Gelen bir kişi.', 'Bıçak düştü, sesi bütün Forum duydu.'],
  snake: ['Tokalaştıktan sonra parmaklarını say.', 'Kasada yalnızca bir not vardı: “Kişisel algılama.”', 'Dostluk bitti, faizi kaldı.'],
  burn: ['İki tilki, bir kümes, sıfır tavuk.', 'Birbirlerini kapıda kasayla yakaladılar.'],
  cand: ['Heykeltıraş çağrıldı. Bıçakçı da.', 'Herkes tebrik ediyor. Kimse gülmüyor.'],
  fall: ['Taç denendi, büyük geldi.', 'Heykelin yalnızca ayakları bitmişti.'],
};
