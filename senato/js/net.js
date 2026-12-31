// Telefonlar arası iletişim: ücretsiz herkese açık MQTT aktarıcıları. İçerik masa koduyla şifrelenir.
// Aynı mesaj birden çok aktarıcıya gider; biri çökse de oyun sürer. Sıra numaraları tekrarları eler.
const RELAYS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
const q = new URLSearchParams(location.search).get('relay'); // yalnızca yerel test
const urls = q && /^ws:\/\/(localhost|127\.0\.0\.1):\d+$/.test(q) ? [q] : RELAYS;
const te = new TextEncoder(), td = new TextDecoder();
export class Net {
  constructor(code, onMsg, onStatus) { this.code = code; this.onMsg = onMsg; this.onStatus = onStatus; this.subs = new Set(); this.seen = new Set(); this.cs = []; this.dead = false; }
  async start() {
    const base = await crypto.subtle.importKey('raw', te.encode(this.code), 'PBKDF2', false, ['deriveBits']);
    const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('senato-oyun-2'), iterations: 150000 }, base, 384));
    this.key = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
    this.root = 'senato2/' + [...bits.slice(32)].map(b => b.toString(16).padStart(2, '0')).join('') + '/';
    if (this.dead) return;
    this.cs = urls.map(u => {
      const c = window.mqtt.connect(u, { clientId: 'sn' + Math.random().toString(36).slice(2, 12), reconnectPeriod: 2500, connectTimeout: 9000, keepalive: 20, queueQoSZero: false });
      c.on('connect', () => { for (const t of this.subs) c.subscribe(this.root + t); this.status(true); });
      c.on('close', () => this.status()); c.on('error', () => {});
      c.on('message', (t, m, p) => this.recv(t.slice(this.root.length), m, p.retain)); return c;
    });
  }
  get up() { return this.cs.some(c => c.connected); }
  status(fresh) { this.onStatus(this.up, !!fresh); }
  sub(t) { this.subs.add(t); for (const c of this.cs) if (c.connected) c.subscribe(this.root + t); }
  unsub(t) { this.subs.delete(t); for (const c of this.cs) if (c.connected) c.unsubscribe(this.root + t); }
  async pub(t, obj, retain) {
    if (!this.key) return;
    const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.key, te.encode(JSON.stringify(obj))));
    const m = new Uint8Array(12 + ct.length); m.set(iv); m.set(ct, 12);
    for (const c of this.cs) if (c.connected) c.publish(this.root + t, m, { qos: 0, retain: !!retain });
  }
  async recv(t, m, retained) {
    const id = t + [...m.slice(0, 12)].join('.'); if (this.seen.has(id)) return; this.seen.add(id); if (this.seen.size > 400) this.seen.delete(this.seen.values().next().value);
    try { const o = JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: m.slice(0, 12) }, this.key, m.slice(12)))); if (!this.dead) this.onMsg(t, o, retained); } catch { /* başka masadan ya da bozuk mesaj */ }
  }
  wake() { for (const c of this.cs) if (!c.connected) c.reconnect(); }
  stop() { this.dead = true; for (const c of this.cs) c.end(true); }
}
