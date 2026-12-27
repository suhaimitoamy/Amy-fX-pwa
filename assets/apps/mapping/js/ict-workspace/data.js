export function getOfflineCache(cacheKey){
  try{
    if(typeof localStorage!=='undefined'){
      const cached=localStorage.getItem(cacheKey);
      if(cached){
        const parsed=JSON.parse(cached);
        if(Array.isArray(parsed.values)&&parsed.values.length>0){
          const MAX_OFFLINE_CACHE_MS=48*3600*1000;
          const age=Date.now()-(parsed.time||0);
          const isExpired=age>MAX_OFFLINE_CACHE_MS;
          return {
            candles:parsed.values,
            degraded:true,
            staleAgeMs:age,
            isExpired,
            outdated:isExpired,
            cachedTime:parsed.time||0
          };
        }
      }
    }
  }catch(_){}
  return null;
}

export const PROXY='https://amy-fx.vercel.app/api/twelvedata';
export async function loadCandles(tf, signal, fetcher=fetch) {
  const interval={M1:'1min',M5:'5min',M15:'15min',H1:'1h'}[tf];
  if (!interval) throw new Error('Timeframe tidak didukung');
  const query=new URLSearchParams({symbol:'XAU/USD',interval,outputsize:'300'});
  const cacheKey=`amyfx.mapping.candles.${tf}`;

  if(fetcher!==fetch){
    let response;
    try{
      response=await fetcher(`${PROXY}?${query}`,{signal,cache:'no-store'});
    }catch(e){
      if(e.name==='AbortError')throw e;
      response={ok:false,status:500};
    }
    if (!response.ok) {
      const offline=getOfflineCache(cacheKey);
      if(offline)return offline;
      throw new Error(`Sumber candle ${tf}: HTTP ${response.status}`);
    }
    const data=await response.json();
    if(data.status==='error'||!Array.isArray(data.values)||!data.values.length) throw new Error(`Candle ${tf} tidak tersedia`);
    return {candles:data.values,activeCandle:data.activeCandle,degraded:/stale|degraded/i.test(`${data.source||''} ${data.amyfxCacheState||''}`)};
  }

  const endpoints=[];
  // The same-origin proxy only exists in the local preview server (tools/serve-local.mjs).
  // Inside the APK the origin is appassets.androidplatform.net, which has no /api route.
  const host=typeof location!=='undefined'?String(location.hostname||''):'';
  if(/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)){
    endpoints.push(`/api/twelvedata?${query}`);
  }
  endpoints.push(`${PROXY}?${query}`);

  let lastError=null;
  for(const url of endpoints){
    try{
      const response=await fetcher(url,{signal,cache:'no-store'});
      if(!response.ok)continue;
      const data=await response.json();
      if(data.status==='error'||!Array.isArray(data.values)||!data.values.length)continue;
      try{
        if(typeof localStorage!=='undefined'){
          localStorage.setItem(cacheKey,JSON.stringify({time:Date.now(),values:data.values}));
        }
      }catch(_){}
      return {candles:data.values,activeCandle:data.activeCandle,degraded:/stale|degraded/i.test(`${data.source||''} ${data.amyfxCacheState||''}`)};
    }catch(e){
      if(e.name==='AbortError')throw e;
      lastError=e;
    }
  }

  const offline=getOfflineCache(cacheKey);
  if(offline)return offline;

  try{
    if(typeof window!=='undefined'&&window.AmyMarketContext?.amy?.chartCandles?.[tf]){
      const sc=window.AmyMarketContext.amy.chartCandles[tf];
      if(sc&&sc.length>0){
        const converted=sc.map(c=>({
          datetime:new Date(c.open_time*1000).toISOString(),
          open:c.open,high:c.high,low:c.low,close:c.close
        }));
        return {candles:converted,degraded:true};
      }
    }
  }catch(_){}

  throw lastError||new Error(`Candle ${tf} tidak tersedia`);
}

