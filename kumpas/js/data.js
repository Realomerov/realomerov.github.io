// Oyunun sabit verileri: tahta, karakterler, gizli gündemler, gece işleri.
export const GROUPS = [
  { name: 'Liman', color: '#1f6fb5' },
  { name: 'Çarşı', color: '#d9711c' },
  { name: 'Sanayi', color: '#6d6a75' },
  { name: 'Eğlence', color: '#b5307c' },
  { name: 'Sahil', color: '#12877f' },
  { name: 'Finans', color: '#a3262a' },
];
const P = (name, icon, g, price) => ({ type: 'prop', name, icon, g, price });
const X = (type, name, icon, desc) => ({ type, name, icon, desc });
export const TILES = [
  X('meydan', 'Meydan', '⛲', 'Üstünden geçersen 100₺, tam üstünde durursan 100₺ daha alırsın.'),
  P('Balık Hali', '🐟', 0, 100), P('Eski Depo', '📦', 0, 110), P('Tersane', '⚓', 0, 120),
  X('gazete', 'Gazete', '📰', 'Manşet senin: +2 nüfuz.'),
  P('Kıraathane', '🍵', 1, 120), P('Pasaj', '🛍️', 1, 130), P('Kuyumcu', '💍', 1, 140),
  X('karaborsa', 'Karaborsa', '🕶️', '100₺ verip 2 nüfuz al ya da 2 nüfuz verip 150₺ al.'),
  P('Tamirhane', '🔧', 2, 140), P('Atölye', '🧵', 2, 150), P('Fabrika', '🏭', 2, 160),
  X('terminal', 'Terminal', '🚌', 'İstediğin kareye git ve orada durmuş say.'),
  P('Sinema', '🎬', 3, 170), P('Lunapark', '🎡', 3, 180), P('Gazino', '🎤', 3, 190),
  X('vergi', 'Vergi Dairesi', '🧾', 'Birini ihbar et: o 120₺ öder, 60₺ sana kalır.'),
  P('Çay Bahçesi', '🌳', 4, 200), P('Balıkçı', '🍽️', 4, 210), P('Yat Kulübü', '⛵', 4, 220),
  X('karakol', 'Karakol', '🚓', 'Bu gece bedava korunursun. Gece işini de ayrıca yaparsın.'),
  P('Sigorta Hanı', '🏢', 5, 230), P('Plaza', '🏙️', 5, 245), P('Borsa', '📈', 5, 260),
];
export const COLORS = ['#ffcf33', '#ff6b57', '#57c7ff', '#8ee06a', '#d59bff', '#ff9d3c', '#f7f3e8', '#ff8fc0'];
export const CHARS = {
  muteahhit: { name: 'Müteahhit', icon: '👷', desc: 'Binaları %30 ucuza yükseltir.' },
  avukat: { name: 'Avukat', icon: '⚖️', desc: 'Mecliste oyu 2 sayılır.' },
  kabadayi: { name: 'Kabadayı', icon: '🥊', desc: 'Soygunu bedavadır ve daha çok çalar.' },
  gazeteci: { name: 'Gazeteci', icon: '🗞️', desc: 'Her sabah gecenin bir failini öğrenir.' },
  emlakci: { name: 'Emlakçı', icon: '🔑', desc: 'Sahipsiz mülkleri %15 ucuza alır.' },
  diplomat: { name: 'Diplomat', icon: '🤝', desc: 'Ortak kasaları her tur 25₺ fazla büyür.' },
  tefeci: { name: 'Tefeci', icon: '💰', desc: 'Her sabah nakdine %8 faiz alır (en çok 60₺).' },
  lobici: { name: 'Lobici', icon: '🎩', desc: 'Meclise gelecek yasaları gündüzden görür.' },
};
export const NIGHT = {
  kulis: { name: 'Kulis yap', icon: '🤫', cost: 0, target: null, desc: '+1 nüfuz kazan.' },
  soygun: { name: 'Soygun', icon: '🔦', cost: 1, target: 'player', crime: true, desc: 'Bir oyuncunun nakdinin %15’ini çal (en çok 200₺).' },
  sabotaj: { name: 'Sabotaj', icon: '🧨', cost: 2, target: 'tile', crime: true, desc: 'Bir mülk bir seviye düşer ve bu sabah gelir getirmez.' },
  skandal: { name: 'Skandal', icon: '📸', cost: 1, target: 'player', crime: true, desc: 'Bir oyuncu 2 nüfuz kaybeder.' },
  casus: { name: 'Casus', icon: '🔍', cost: 1, target: 'player', desc: 'Parasını, nüfuzunu, gizli gündemini ve bu geceki işini öğren.' },
  nobet: { name: 'Nöbet tut', icon: '🛡️', cost: 1, target: null, desc: 'Sana saldıran yakalanır, adı çıkar ve sana 100₺ öder.' },
};
export const START_CASH = 600, START_INF = 3, MAX_PACTS = 2, MAX_PLAYERS = 8, MIN_PLAYERS = 3;
