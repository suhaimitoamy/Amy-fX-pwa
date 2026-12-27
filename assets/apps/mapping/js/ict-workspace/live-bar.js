// Preserve OHLC inside one bucket. Missed ticks never create synthetic history.
export function nextLiveBar(previous, price, stamp, period, closedTime, seed = null, now = Date.now()) {
  const time = Math.floor(stamp / 1000 / period)*period;
  if (!Number.isFinite(time) || !Number.isFinite(price) || price <= 0 ||
      stamp > now + 5000 || now-stamp > 90000 || time <= closedTime ||
      time !== Math.floor(now/1000/period)*period || previous?.time > time) return null;
  const same = previous?.time === time ? previous : null;
  const valid = seed?.time === time && [seed.open,seed.high,seed.low,seed.close].every(Number.isFinite)
    && seed.low > 0 && seed.low <= Math.min(seed.open,seed.close) && seed.high >= Math.max(seed.open,seed.close);
  return {time,open:valid ? seed.open : (same?.open ?? price),
    high:Math.max(same?.high ?? price,valid ? seed.high : price,price),
    low:Math.min(same?.low ?? price,valid ? seed.low : price,price),close:price};
}
