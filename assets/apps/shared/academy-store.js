(function(root){
  'use strict';
  const book='amyfx.academy.liquidity.v1', study='amyfx.academy.study.v2', chart='amyfx.academy.chart.v1';
  const session='amyfx.academy.lab.v2', replay='amyfx.academy.replay.v1', backup='amyfx.academy.restore.v2';
  const keys=[book,study,chart,session,replay,'amyfx.academy.micro_progress','amyfx.academy.chart_drills.v1',
    'amy_academy_reading_history_v2','amy_academy_reading_positions_v2','amy-guided-v3-mastery'];
  const object=x=>x && typeof x==='object'&&!Array.isArray(x);
  const parse=s=>JSON.parse(s,(k,v)=>['__proto__','prototype','constructor'].includes(k)?undefined:v);
  const isScore=x=>Number.isInteger(x)&&x>=0&&x<=5;
  const answerSet=a=>object(a)&&Object.entries(a).every(([q,v])=>/^[1-5]$/.test(q)&&['A','B','C'].includes(v));
  const validPosition=p=>object(p)&&(p.open==null||Array.isArray(p.open));
  const isIndex=i=>Number.isInteger(i)&&i>=0&&i<50;
  const validVisual=v=>object(v)&&Array.isArray(v.pins)&&v.pins.length<=2&&v.pins.every(p=>Array.isArray(p)&&
    [0,1,2].includes(p[0])&&[1,2].includes(p[1]))&&Array.isArray(v.answers)&&v.answers.length<=3&&v.answers.every(a=>object(a)&&typeof a.ok==='boolean');
  function valid(x){
    return object(x)&&object(x.chapters)&&Object.entries(x.chapters).every(([k,c])=>/^[1-9]\d?$/.test(k)&&+k<=78&&object(c)
      &&(c.answers==null||answerSet(c.answers))&&(c.score==null||isScore(c.score))
      &&(c.best==null||c.best===-1||isScore(c.best))&&(c.grade==null||Number.isInteger(c.grade)&&c.grade>=0&&c.grade<=100)
      &&(c.history==null||Array.isArray(c.history)&&c.history.every(h=>object(h)&&isScore(h.score)&&(!h.answers||answerSet(h.answers))))
      &&[c.part,c.pendingReview].every(i=>i==null||isIndex(i))&&[c.marks,c.notes].every(o=>o==null||object(o))
      &&(c.seen==null||Array.isArray(c.seen))&&(c.attempts==null||Array.isArray(c.attempts))
      &&(c.positions==null||object(c.positions)&&Object.values(c.positions).every(validPosition))
      &&[c.reading,c.exercise].every(p=>p==null||validPosition(p))&&(c.visual==null||validVisual(c.visual))
      &&[c.note,c.draft].every(v=>v==null||typeof v==='string'));
  }
  function load(store){
    const raw=store.getItem(study)??store.getItem(book);
    const data=raw===null?{last:1,chapters:{}}:parse(raw);
    if(!valid(data))throw Error('Data Academy tidak lengkap.');
    if(!Number.isInteger(+data.last)||data.last<1||data.last>78)data.last=1;
    data.last=+data.last;
    for(const c of Object.values(data.chapters)){
      c.history ||= [];
      if(Number.isInteger(c.score)&&!c.history.length)c.history.push({score:c.score,answers:{...c.answers},at:0});
      c.best=c.history.reduce((n,h)=>Math.max(n,h.score),c.best??-1);
      c.answers ||= {};
      if(c.score==null&&Object.keys(c.answers).length)c.quizActive=true;
    }
    return data;
  }
  function collect(store){
    const data={};
    for(const k of keys){
      try{
        const value=parse(store.getItem(k)||'null');
        if(value && typeof value==='object')data[k]=value;
      }catch{}
    }
    return data;
  }
  function merge(a,b){
    const out={...(a.at>b.at?{...b,...a}:{...a,...b}),chapters:{...a.chapters}};
    for(const [n,y] of Object.entries(b.chapters)){
      const x=a.chapters[n]||{};
      const preferLocal=(x.at||0)>(y.at||0)||x.quizActive&&!y.quizActive&&!y.at;
      const older=preferLocal?y:x,newer=preferLocal?x:y;
      const c={...older,...newer};
      c.positions={...older.positions,...newer.positions};
      c.marks={...x.marks,...y.marks};
      for(const key of Object.keys(x.marks||{}))if(x.marks[key])c.marks[key]=true;
      c.seen=[...new Set([...(x.seen||[]),...(y.seen||[])])];
      const attempts=[...(x.attempts||[]),...(y.attempts||[])];
      if(older.draft&&newer.draft&&older.draft!==newer.draft)attempts.push({draft:older.draft,grade:older.grade,at:older.at||0});
      c.attempts=[...new Map(attempts.map(v=>[JSON.stringify(v),v])).values()];
      c.read=!!(x.read||y.read);
      c.mark=!!(x.mark||y.mark);
      c.practiced=!!(x.practiced||y.practiced);
      c.best=Math.max(x.best??-1,y.best??-1,x.score??-1,y.score??-1);
      const histories=[x,y].flatMap(x=>x.history?.length?x.history:Number.isInteger(x.score)?[{score:x.score,answers:x.answers||{},at:0}]:[]);
      c.history=[...new Map(histories.map(h=>[JSON.stringify(h),h])).values()].sort((a,b)=>a.at-b.at);
      c.note=[...new Set([x.note,y.note].filter(Boolean))].join('\n\n');
      c.notes={...x.notes,...y.notes};
      for(const [id,note] of Object.entries(x.notes||{}))if(note&&!(c.notes[id]||'').includes(note))c.notes[id]=[note,c.notes[id]].filter(Boolean).join('\n\n');
      if(newer.answers&&!Number.isInteger(newer.score))delete c.score;
      if(c.best>=4)delete c.pendingReview;
      out.chapters[n]=c;
    }
    return out;
  }
  function restore(raw,store){
    if(!object(raw))return;
    const incoming=parse(JSON.stringify(raw)), writes={}, old={};
    const local=collect(store);
    if(incoming[study]||incoming[book]){
      const next=incoming[study]||incoming[book];
      if(!valid(next))throw Error('Cadangan Academy tidak valid.');
      writes[study]=merge(load(store),next);
    }
    for(const k of keys){
      const value=incoming[k];
      if(!value||typeof value!=='object'||k===study)continue;
      if(!local[k])writes[k]=value;
      else if(k===chart){
        const stats={...local[k]};
        for(const [id,s] of Object.entries(value))if(s?.total>(stats[id]?.total??-1))stats[id]=s;
        writes[k]=stats;
      }else if(Array.isArray(value)&&Array.isArray(local[k]))writes[k]=[...new Map([...local[k],...value].map(v=>[JSON.stringify(v),v])).values()];
      else if(object(value)&&object(local[k])&&![book,session,replay].includes(k))writes[k]={...value,...local[k]};
    }
    const changed=Object.keys(writes).filter(k=>JSON.stringify(writes[k])!==JSON.stringify(local[k]));
    if(!changed.length)return;
    for(const k of changed)old[k]=store.getItem(k);
    store.setItem(backup,JSON.stringify(old));
    try{
      for(const k of changed)store.setItem(k,JSON.stringify(writes[k]));
    }catch(e){
      for(const [k,v] of Object.entries(old))if(v===null)store.removeItem(k);else store.setItem(k,v);
      throw e;
    }
  }
  root.AmyStudyData=Object.freeze({book,study,chart,session,replay,backup,keys,load,collect,restore});
})(globalThis);
