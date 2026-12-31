# Senato
3-7 kişilik (boş yerlere bot oturabilir), aynı odada telefonlardan oynanan Roma temalı mülk ve entrika oyunu. Derleme adımı yoktur, statik dosyalardır.

- `js/data.js`: tahta, kartlar, yasalar, ajandalar ve ayarlar (`R`). Dengeyi buradan değiştir.
- `js/engine.js`: kurallar. `js/bots.js`: botlar. `js/net.js`: telefonlar arası şifreli iletişim (MQTT). `js/game.js`: oturum ve masa sahibi. `js/ui.js`: ekranlar.
- Test: `node senato/tests/rules.mjs` bilinen kural açıklarını, `node senato/tests/sim.mjs 1000` botlarla bütün oyunu ve dengeyi sınar.
- `js/vendor`: mqtt.js 5.18.1 (MIT), qrcode-generator 2.0.4 (MIT). `fonts`: Cinzel ve Alegreya Sans (OFL).
