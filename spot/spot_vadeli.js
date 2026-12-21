return await (async () => {
  const COIN = String(window.SPOT_COIN || 'INJ').toUpperCase(), SYM = COIN + 'USDT', F = 'https://fapi.binance.com';
  const g = u => fetch(F + u).then(r => r.json()).catch(e => ({ hata: String(e) }));
  const pi = await g('/fapi/v1/premiumIndex?symbol=' + SYM);
  if (!pi.markPrice) return `${SYM} Binance vadelide YOK (${JSON.stringify(pi).slice(0, 80)})`;
  const t = x => new Date(+x).toISOString().slice(0, 16).replace('T', ' ');
  const fr = await g('/fapi/v1/fundingRate?symbol=' + SYM + '&limit=300');
  const ort = d => { const z = fr.filter(x => x.fundingTime > Date.now() - d * 864e5); return z.length ? (z.reduce((a, x) => a + x.fundingRate * 100, 0) / z.length).toFixed(4) : '—'; };
  const oi = await g('/futures/data/openInterestHist?symbol=' + SYM + '&period=1d&limit=30');
  const oih = await g('/futures/data/openInterestHist?symbol=' + SYM + '&period=1h&limit=24');
  const top = await g('/futures/data/topLongShortPositionRatio?symbol=' + SYM + '&period=1d&limit=7');
  const gen = await g('/futures/data/globalLongShortAccountRatio?symbol=' + SYM + '&period=1d&limit=7');
  const tak = await g('/futures/data/takerlongshortRatio?symbol=' + SYM + '&period=1d&limit=7');
  const L = (a, f) => Array.isArray(a) ? a.map(f).join(' · ') : JSON.stringify(a).slice(0, 80);
  let s = `ÇEKİM ${new Date().toISOString()} · ${SYM} Binance vadeli\n`;
  s += `işaret fiyatı ${pi.markPrice} · endeks ${pi.indexPrice} · sıradaki fonlama %${(pi.lastFundingRate * 100).toFixed(4)}\n`;
  s += `fonlama ort. (8 saatlik, %) · 7 gün ${ort(7)} · 30 gün ${ort(30)} · 90 gün ${ort(90)} · son 6: ${fr.slice(-6).map(x => (x.fundingRate * 100).toFixed(4)).join(' ')}\n`;
  s += `açık pozisyon (gün sonu, coin · $): ${L(oi, x => t(x.timestamp).slice(5, 10) + ' ' + Math.round(x.sumOpenInterest / 1e3) + 'K ' + (x.sumOpenInterestValue / 1e6).toFixed(1) + 'M')}\n`;
  s += `açık pozisyon son 24 saat (saatlik): ${L(oih, x => t(x.timestamp).slice(11) + ' ' + Math.round(x.sumOpenInterest / 1e3) + 'K')}\n`;
  s += `büyük hesaplar long/short (pozisyon): ${L(top, x => t(x.timestamp).slice(5, 10) + ' ' + (+x.longShortRatio).toFixed(2))}\n`;
  s += `tüm hesaplar long/short (hesap): ${L(gen, x => t(x.timestamp).slice(5, 10) + ' ' + (+x.longShortRatio).toFixed(2))}\n`;
  s += `alıcı/satıcı (taker) oranı: ${L(tak, x => t(x.timestamp).slice(5, 10) + ' ' + (+x.buySellRatio).toFixed(2))}\n`;
  return s;
})()
