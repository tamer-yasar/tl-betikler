return await (async () => {
  const COIN = String(window.SPOT_COIN || 'INJ').toUpperCase(), SYM = COIN + 'USDT';
  const B = 'https://api.binance.com/api/v3/';
  const info = await fetch(B + 'exchangeInfo?symbol=' + SYM).then(r => r.json()).catch(() => ({}));
  if (!info.symbols || !info.symbols.length) return `${SYM} Binance spotta YOK → CALISMA_BICIMI 4: OKX/Bybit sayfasından ya da grafikten.`;
  const now = Date.now();
  async function k(sym, iv, start) {
    let out = [], s = start;
    while (true) {
      const r = await fetch(`${B}klines?symbol=${sym}&interval=${iv}&limit=1000&startTime=${s}`).then(r => r.json());
      out = out.concat(r.map(x => [x[0], +x[1], +x[2], +x[3], +x[4], +x[7], x[6]])); // [açılış, O, H, L, C, hacim $, kapanış]
      if (r.length < 1000) break;
      s = r[r.length - 1][0] + 1;
    }
    return out;
  }
  const SV = window.SV = { coin: COIN, cekim: new Date(now).toISOString() };
  SV.M = await k(SYM, '1M', 0); SV.w = await k(SYM, '1w', 0); SV.d3 = await k(SYM, '3d', 0); SV.d = await k(SYM, '1d', 0);
  SV.h4 = await k(SYM, '4h', now - 120 * 864e5); SV.h1 = await k(SYM, '1h', now - 21 * 864e5); SV.m15 = await k(SYM, '15m', now - 3 * 864e5);
  SV.B = await k('BTCUSDT', '1d', now - 400 * 864e5);
  const son = SV.d[SV.d.length - 1][4], ond = son < 1 ? 4 : son < 10 ? 3 : son < 1000 ? 2 : 0;
  const t = SV.t = ms => new Date(ms).toISOString().slice(0, 16).replace('T', ' ');
  const f = SV.f = v => v.toFixed(ond);
  const seri = tf => typeof tf === 'string' ? SV[tf] : tf;
  SV.zz = (tf, th, from) => {
    const a = seri(tf).filter(x => !from || x[0] >= Date.parse(from)); const p = [];
    let dir = 0, hi = { v: a[0][2], t: a[0][0] }, lo = { v: a[0][3], t: a[0][0] };
    for (const x of a) {
      if (dir >= 0) { if (x[2] > hi.v) hi = { v: x[2], t: x[0] }; if (x[3] < hi.v * (1 - th)) { if (dir === 1 || !p.length) p.push(['T', hi]); dir = -1; lo = { v: x[3], t: x[0] }; continue; } }
      if (dir <= 0) { if (x[3] < lo.v) lo = { v: x[3], t: x[0] }; if (x[2] > lo.v * (1 + th)) { p.push(['D', lo]); dir = 1; hi = { v: x[2], t: x[0] }; } }
    }
    p.push([dir > 0 ? 'T*' : 'D*', dir > 0 ? hi : lo]);
    return p.map(([k, o]) => `${k} ${t(o.t)} ${f(o.v)}`).join(' | ');
  };
  SV.liste = (tf, from, n) => seri(tf).filter(x => !from || x[0] >= Date.parse(from)).slice(-(n || 9999))
    .map(x => `${t(x[0])} ${[1, 2, 3, 4].map(i => f(x[i])).join('/')} $${(x[5] / 1e6).toFixed(2)}M`).join('\n');
  SV.rsi = (tf, n = 14) => { const c = seri(tf).map(x => x[4]); let g = 0, l = 0;
    for (let i = 1; i <= n; i++) { const d = c[i] - c[i - 1]; d > 0 ? g += d : l -= d; } g /= n; l /= n; const o = [];
    for (let i = n + 1; i < c.length; i++) { const d = c[i] - c[i - 1]; g = (g * (n - 1) + Math.max(d, 0)) / n; l = (l * (n - 1) + Math.max(-d, 0)) / n; o.push(100 - 100 / (1 + g / (l || 1e-9))); }
    return o; };
  SV.sma = (tf, n) => seri(tf).slice(-n).reduce((s, x) => s + x[4], 0) / n;
  SV.vp = (tf, from, step) => { const m = {}; let T = 0;
    for (const x of seri(tf).filter(x => x[0] >= Date.parse(from))) { const lo = Math.floor(x[3] / step), hi = Math.floor(x[2] / step), n = hi - lo + 1;
      for (let b = lo; b <= hi; b++) m[b] = (m[b] || 0) + x[5] / n; T += x[5]; }
    return Object.entries(m).map(([b, v]) => [b * step, v / T * 100]).sort((a, b) => a[0] - b[0]).map(([p, v]) => `${f(p)}:${v.toFixed(1)}`).join(' '); };
  SV.avwap = from => { let p = 0, q = 0; for (const x of SV.d.filter(x => x[0] >= Date.parse(from))) { const tp = (x[2] + x[3] + x[4]) / 3; p += x[5]; q += x[5] / tp; } return f(p / q); };
  SV.beta = n => { const mB = new Map(SV.B.map(x => [x[0], x[4]])); const a = SV.d.slice(-n - 1), X = [], Y = [];
    for (let i = 1; i < a.length; i++) { const b0 = mB.get(a[i - 1][0]), b1 = mB.get(a[i][0]); if (!b0 || !b1) continue; Y.push(Math.log(a[i][4] / a[i - 1][4])); X.push(Math.log(b1 / b0)); }
    const N = X.length, mx = X.reduce((s, v) => s + v, 0) / N, my = Y.reduce((s, v) => s + v, 0) / N; let c = 0, vx = 0, vy = 0;
    for (let i = 0; i < N; i++) { c += (X[i] - mx) * (Y[i] - my); vx += (X[i] - mx) ** 2; vy += (Y[i] - my) ** 2; }
    return `beta ${(c / vx).toFixed(2)} · korelasyon ${(c / Math.sqrt(vx * vy)).toFixed(2)} (${N} gün)`; };
  const dp = await fetch(B + 'depth?symbol=' + SYM + '&limit=5000').then(r => r.json());
  const adim = son * 0.01, kume = a => { const o = {}; for (const [x, q] of a) { const k = (Math.floor(+x / adim) * adim); o[k] = (o[k] || 0) + x * q; } return o; };
  const kb = kume(dp.bids), ka = kume(dp.asks);
  const enb = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${f(+k)}:${Math.round(v / 1e3)}K$`).join(' ');
  const tk = await fetch(B + 'ticker/24hr?symbol=' + SYM).then(r => r.json());
  const w = SV.w[SV.w.length - 1], d = SV.d[SV.d.length - 1], ath = SV.M.reduce((m, x) => x[2] > m[2] ? x : m), atl = SV.M.reduce((m, x) => x[3] < m[3] ? x : m);
  const r1 = a => a.slice(-4).map(v => v.toFixed(0)).join(' ');
  let s = `ÇEKİM ${SV.cekim} · ${SYM} Binance SPOT · ilk gün ${t(SV.d[0][0]).slice(0, 10)} · saatler UTC\n`;
  s += `fiyat ${f(+tk.lastPrice)} · 24s H ${f(+tk.highPrice)} L ${f(+tk.lowPrice)} · 24s hacim ${(tk.quoteVolume / 1e6).toFixed(2)}M$\n`;
  s += `tüm zamanlar: tepe ${f(ath[2])} (${t(ath[0]).slice(0, 7)}) · dip ${f(atl[3])} (${t(atl[0]).slice(0, 7)}) · fiyat tepenin %${(son / ath[2] * 100).toFixed(1)}'i\n`;
  s += `hafta (${t(w[0]).slice(0, 10)}): O ${f(w[1])} H ${f(w[2])} L ${f(w[3])} · gün: O ${f(d[1])} H ${f(d[2])} L ${f(d[3])}\n`;
  s += `RSI14 · ay ${r1(SV.rsi('M'))} · hafta ${r1(SV.rsi('w'))} · gün ${r1(SV.rsi('d'))} · 4h ${r1(SV.rsi('h4'))} · 1h ${r1(SV.rsi('h1'))}\n`;
  s += `ortalama (gün) 20 ${f(SV.sma('d', 20))} · 50 ${f(SV.sma('d', 50))} · 200 ${f(SV.sma('d', Math.min(200, SV.d.length)))} · hafta 50 ${f(SV.sma('w', Math.min(50, SV.w.length)))}\n`;
  s += `BTC ilişkisi · 90 gün ${SV.beta(90)} · 180 gün ${SV.beta(180)}\n`;
  s += `defter (spot, %1 kümeler) · en büyük alış: ${enb(kb, 6)} · en büyük satış: ${enb(ka, 6)}\n`;
  s += `AYLIK zigzag %35: ${SV.zz('M', .35)}\n`;
  s += `HAFTALIK zigzag %25 (son 3 yıl): ${SV.zz('w', .25, new Date(now - 3 * 365 * 864e5).toISOString())}\n`;
  s += `GÜNLÜK zigzag %15 (son 1 yıl): ${SV.zz('d', .15, new Date(now - 365 * 864e5).toISOString())}\n`;
  s += `4h zigzag %7 (son 45 gün · daha eskisi SV.zz('h4',0.07,'tarih')): ${SV.zz('h4', .07, new Date(now - 45 * 864e5).toISOString())}\n`;
  s += `1h zigzag %3 (son 10 gün): ${SV.zz('h1', .03, new Date(now - 10 * 864e5).toISOString())}\n`;
  s += `15m zigzag %1,5 (son 2 gün): ${SV.zz('m15', .015, new Date(now - 2 * 864e5).toISOString())}\n`;
  s += `son 6 haftalık mum:\n${SV.liste('w', 0, 6)}\nson 4 günlük mum:\n${SV.liste('d', 0, 4)}\nson 6 4h mum:\n${SV.liste('h4', 0, 6)}\n`;
  return s;
})()
