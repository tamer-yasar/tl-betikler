return (() => {
  const t = document.body.innerText;
  const i = t.indexOf('Range'), j = t.indexOf('Related tools');
  const p = t.slice(i > 0 ? i : 0, j > 0 ? j : t.length);
  if (/Prime members/.test(p)) return 'Bu aralık ücretli üyelik istiyor, okunmadı.';
  if (/Sign in to view|Log in to unlock/.test(t)) return 'CoinGlass giriş istiyor: Tamer yerleşik tarayıcıda bir kez giriş yapmalı.';
  const ar = (p.match(/Range\s+([^\n]+)/) || [])[1];
  const sat = re => { const m = p.match(re); return m ? m[1] : ''; };
  const blok = (a, b) => { const x = p.indexOf(a), y = b ? p.indexOf(b, x) : -1; return x < 0 ? '' : p.slice(x + a.length, y > 0 ? y : undefined); };
  const sev = s => (s.match(/(\d+(?:\.\d+)?)\s+([\d.]+[KMB]?)\s+([+-][\d.]+%)/g) || []).map(z => z.replace(/\s+/g, ' ')).join(' · ');
  return `ARALIK ${ar} · ${new Date().toISOString()}\n` +
    `yukarı (short): ${sev(blok('short liquidations', 'Below'))}\n` +
    `aşağı (long): ${sev(blok('long liquidations', 'Market overview'))}\n` +
    `toplam ${sat(/\(total\)\s+([\d.]+[KMB]?)/)} · long ${sat(/Longs \(below price\)\s+([^\n]+)/)} · short ${sat(/Shorts \(above price\)\s+([^\n]+)/)} · en büyük tek seviye ${sat(/Largest single level\s+([^\n]+)/)} · 24s tasfiye ${sat(/Liquidated in 24h\s+([^\n]+)/)}`;
})()
