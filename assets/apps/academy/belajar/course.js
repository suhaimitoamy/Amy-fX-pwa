(function(root){
  "use strict";
  const pad = n => String(n).padStart(2, '0');
  const levels = ['Fondasi trading','Market structure','Liquidity','Dealing range dan OTE','Point of Interest','Konfirmasi entry M5','Risiko dan pengelolaan posisi','Full trading model','Psikologi dan evaluasi','Pendalaman dan sistem profesional'];
  const ends = [6,14,23,29,37,46,55,63,70,78];
  const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  function formula(text){
    if(!text.startsWith('$$'))return text;
    return text.slice(2,-2).replace(/(?:\\text|\text)\{([^{}]*)\}/g,'$1')
      .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g,'($1) / ($2)').replace(/_\{M5\}/g,' M5')
      .replace(/\\times/g,'×').replace(/\\le/g,'≤').replace(/\\ge/g,'≥').replace(/\\quad/g,' ')
      .replace(/\\min/g,'min').replace(/\\%/g,'%').replace(/\\ /g,' ');
  }
  const inline = text => esc(formula(text))
    .replace(/\*\*\*([^*\n]+)\*\*\*/g,'<strong><em>$1</em></strong>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_,label,href) => {
      const id = href.match(/^(?:\.\/)?(\d\d)-/);
      return id && +id[1]<=book.length ? '<a href="#bab/'+Number(id[1])+'">'+label+'</a>' : label;
    })
    .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<em>$2</em>').replace(/`([^`]+)`/g,'<code>$1</code>');
  function renderText(text) {
    const lines=text.trim().split('\n');
    const out=[];
    for(let i=0;i<lines.length;i++){
      const line=lines[i].trim();
      if(!line || line==='---') continue;
      if(['<details>','</details>'].includes(line)){out.push(line);continue}
      if(line.startsWith('<summary>')){out.push('<summary>'+inline(line.slice(9,-10))+'</summary>');continue}
      if(line.startsWith('|')){
        const cells=row=>row.trim().slice(1,-1).split('|').map(v=>inline(v.trim()));
        out.push('<div class="scroll" tabindex="0"><table><thead><tr><th>'+cells(line).join('</th><th>')+'</th></tr></thead><tbody>');
        if(/^\|\s*:?-/.test(lines[i+1]))i++;
        while(lines[i+1]?.startsWith('|'))out.push('<tr><td>'+cells(lines[++i]).join('</td><td>')+'</td></tr>');
        out.push('</tbody></table></div>');continue;
      }
      const list=line.match(/^(-|\d+\.) /);
      if(list){
        const tag=list[1]==='-'?'ul':'ol', re=tag==='ul'?/^- /:/^\d+\. /;
        out.push(tag==='ul'?'<ul>':'<ol start="'+parseInt(line)+'">');
        do{out.push('<li>'+inline(lines[i].replace(re,''))+'</li>')}while(re.test(lines[i+1])&&++i);
        out.push('</'+tag+'>');continue;
      }
      const tag=line.startsWith('### ')?'h3':line.startsWith('## ')?'h2':line.startsWith('>')?'blockquote':'p';
      out.push('<'+tag+'>'+inline(line.replace(/^(#{2,3} |>\s?)/,''))+'</'+tag+'>');
    }
    return out.join('');
  }
  const goals=[
    'Kita mulai dari dua harga di layar. Coba lihat apa yang berubah saat kamu memilih BUY atau SELL.',
    'Periksa harga pembukaan dan penutupan pada sisi Bid dan Ask.',
    'Pertahankan lot, lalu ubah leverage. Kolom mana yang ikut berubah?',
    'Tentukan jenis order dari arah dan posisi harga pemicu.',
    'Tunjukkan OHLC dan bedakan candle berjalan dari candle tertutup.',
    'Cocokkan jam WITA dan susun satu M15 dari tiga M5.',
    'Bandingkan candle tengah dengan kedua tetangganya.',
    'Kapan swing minor di sebelah kanan sudah bisa kita pastikan?',
    'Hubungkan dua high, lalu dua low. Apa label untuk masing-masing?',
    'Pisahkan tren yang jelas dari struktur yang masih bercampur.',
    'Cari close yang melewati batas searah struktur.',
    'Temukan swing yang menghasilkan ekstrem baru sebelum MSS.',
    'Bandingkan wick, close dan bukti setelah break.',
    'Hentikan keempat timeframe pada waktu yang sama dan baca perannya.',
    'Bedakan harga yang terlihat dari dugaan tentang order.',
    'Tandai BSL di atas high dan SSL di bawah low.',
    'Periksa apakah dua ekstrem setara pada presisi harga yang sama.',
    'Tandai PDH, PDL serta batas Asia yang sudah diketahui.',
    'Pilih level yang berada di dalam range acuan.',
    'Periksa kedua batas luar range. Mana yang masih utuh?',
    'Amati reaksi dan kelanjutan setelah harga melewati level.',
    'Coret liquidity yang sudah terambil sebelum memilih tujuan.',
    'Ceritakan perjalanan dari IRL ke ERL dan alasan perubahan tujuan.',
    'Pilih pasangan batas mayor M15 yang sudah diketahui.',
    'Geser harga melewati EQ. Kapan lokasinya berubah?',
    'Hubungkan impuls dengan break struktur yang tepat.',
    'Tentukan arah pengukuran dan baca pita OTE.',
    'Temukan asal dan ujung impuls yang mematahkan struktur.',
    'Pisahkan pembatalan impuls dari patahnya range.',
    'Coba bandingkan low candle pertama dengan high candle ketiga. Masih ada celah?',
    'Telusuri dorongan kembali ke candle berlawanan yang relevan.',
    'Hitung kunjungan sebelum menetapkan status zona.',
    'Tandai bagian OB dan FVG yang benar-benar beririsan.',
    'Nyalakan OTE setelah menentukan batas kandidat.',
    'Periksa arah dan lokasi setiap kandidat terhadap bias.',
    'Apakah pullback ini cukup untuk mengubah arah utama?',
    'Pilih satu POI M15 dan jelaskan kapan area itu batal.',
    'Bedakan lokasi harga sekarang dari konfirmasi M5.',
    'Tentukan sentuhan pertama setelah zona dan range diketahui.',
    'Bandingkan reaksi di dalam POI dengan dan tanpa sweep.',
    'Temukan LH atau HL yang menjadi pemicu MSS minor.',
    'Ukur body, proporsi dan wick pada candle penembus.',
    'Susun waktu sentuhan dan close M5 sebelum menyimpulkan.',
    'Uji jarak dan RR pada harga yang tersedia di tiket contoh.',
    'Periksa kapan setiap kandidat retracement tersedia.',
    'Jelaskan mengapa skenario batal, terlewat atau belum ada.',
    'Tandai ekstrem yang membatalkan alasan entry.',
    'Hitung buffer SL dengan ATR sebelum break.',
    'Urutkan liquidity yang masih tersedia untuk TP1 dan TP2.',
    'Hitung kembali risiko dan hasil net setelah biaya.',
    'Uji dampak jarak SL terhadap ukuran posisi simulasi.',
    'Periksa sisa volume setelah partial di TP1.',
    'Di mana BE setelah memasukkan biaya?',
    'Periksa swing dan close BOS sebelum memindahkan SL.',
    'Periksa batas risiko dari riwayat sesi simulasi.',
    'Sinkronkan H4 dan H1 sebelum menentukan bias.',
    'Tandai batas range, lokasi dan tujuan yang masih tersedia.',
    'Pilih satu POI M15 sebelum membuka pembanding.',
    'Kunci urutan sentuhan, MSS dan Displacement M5.',
    'Lengkapi tiket simulasi beserta syarat pembatalannya.',
    'Kenali penghalang pertama dari berita, data dan batas risiko.',
    'Mulai dengan chart kosong dan simpan alasan setiap tanda.',
    'Kunci keputusan K, L dan M sebelum membuka hasilnya.',
    'Nilai kualitas keputusan sebelum melihat hasil transaksi.',
    'Bandingkan rencana awal dengan perubahan akibat FOMO.',
    'Urutkan waktu dan ukuran transaksi setelah rugi.',
    'Tunjukkan bukti yang tersedia saat rencana diubah.',
    'Hubungkan catatan entry dan setiap partial dengan satu posisi.',
    'Bandingkan distribusi hasil dan drawdown pada win rate yang sama.',
    'Pisahkan transaksi, keputusan menunggu dan data tidak lengkap.',
    'Telusuri fase AMD dalam satu rentang waktu.',
    'Sesuaikan Killzone dengan tanggal dan waktu WITA.',
    'Bandingkan dua aset pada waktu dan level yang sama.',
    'Baca liquidity di balik bentuk pola chart.',
    'Bedakan dana hidup dan modal dalam studi kasus scaling.',
    'Periksa syarat evaluasi dan batas drawdown contoh akun.',
    'Susun rutinitas sebelum, selama dan sesudah sesi.',
    'Hubungkan kedua timeframe dan jelaskan kapan skenario batal.'
  ];
  const targets=[goals[5],goals[13],goals[22],goals[28],goals[36],goals[45],goals[54],goals[62],goals[69],goals[77]];
  const labs={7:'tap',8:'tap',9:'structure',10:'structure',11:'structure',12:'structure',14:'structure',
    15:'hunt',16:'hunt',17:'hunt',18:'hunt',19:'hunt',20:'hunt',21:'hunt',22:'hunt',23:'hunt',
    24:'fib',25:'fib',26:'fib',27:'fib',28:'fib',29:'fib',30:'zone',32:'zone',33:'zone',34:'fib',
    38:'replay',39:'replay',40:'replay',41:'replay',42:'replay',43:'replay',45:'replay',46:'replay',
    47:'manage',49:'manage',52:'manage',53:'manage',54:'manage',56:'blind',57:'hunt',58:'zone',59:'replay',60:'blind',62:'blind',63:'blind'};
  const skills={tap:'Menentukan swing',structure:'Menghubungkan struktur',zone:'Menandai FVG',hunt:'Menentukan Liquidity',
    fib:'Menarik Fibonacci dan OTE',replay:'Keputusan M5',manage:'Kelola posisi',blind:'Bias H4 dan H1'};
  const references={tap:7,structure:9,zone:30,hunt:22,fib:28,replay:59,manage:52,blind:56};
  const subjects=['Harga dan akun','Struktur','Liquidity','Range dan OTE','POI','Konfirmasi M5','Manajemen posisi','Full model','Disiplin','Pendalaman'];
  const clean=t=>t.replace(/[*`]/g,'').replace(/^\d+\.\s*/,'');
  const book=[];
  function parse(text,n){
    const title=text.split('\n')[0].split(' · ').slice(1).join(' · ');
    const body=text.slice(text.indexOf('\n',text.indexOf('[Belajar]'))).trim();
    const ix=body.indexOf('## Uji paham');
    const chapters=body.slice(0,ix).trim().split(/(?=^## )/m);
    const practice=[38,40,41,43].includes(n)?'':chapters.pop();
    const parts=chapters.map((text,i)=>({text,label:clean(text.split('\n')[0].replace(/^## /,''))||'Pengantar',i}));
    const quiz=body.slice(ix);
    const pattern=/^\*\*([1-5])\.\*\* ([^\n]+)\s+(- \*\*A\.[\s\S]*?)<details>\s*<summary>.*?<\/summary>\s*(\*\*([ABC])\.\*\*[\s\S]*?)<\/details>/gm;
    const questions=[];let pos=0;
    for(const match of quiz.matchAll(pattern)){
      const [,id,prompt,choices,reason,answer]=match;
      const options=[...choices.matchAll(/^- \*\*([ABC])\.\*\* (.*)$/gm)].map(([,key,v])=>({key,v}));
      const words=s=>new Set(clean(s).toLowerCase().match(/[a-z]{3,}/g)?.filter(w=>!['yang','dan','itu','dari','pada','ada','atau','untuk','dengan'].includes(w)));
      const terms=words(prompt+' '+reason);
      const score=p=>[...words(p.label+' '+p.text)].filter(t=>terms.has(t)).length;
      const part=n===30?[0,2,2,4,0][id-1]:[...parts].sort((a,b)=>score(b)-score(a))[0].i;
      questions.push({id:+id,prompt,options,reason,answer,part,before:quiz.slice(pos,match.index).replace(/^## Uji paham.*$/m,'').trim()});
      pos=match.index+match[0].length;
    }
    if(!title||ix<0||!parts.length||questions.length!==5||questions.some((q,i)=>q.id!==i+1||q.options.map(o=>o.key).join('')!=='ABC'))throw Error('Periksa paket Bab '+pad(n));
    return {n,title,level:ends.findIndex(end=>n<=end),parts,practice,questions,closing:quiz.slice(pos).trim(),goal:goals[n-1],lab:labs[n]};
  }
  function open(raw){
    if(!Array.isArray(raw)||raw.length!==78)throw Error('Materi belum lengkap.');
    const decode=new TextDecoder();
    book.length=0;
    raw.forEach((v,i)=>book.push(parse(decode.decode(Uint8Array.from(atob(v),c=>c.charCodeAt(0))),i+1)));
    return book;
  }
  const passed=t=>Math.max(t.best??-1,t.score??-1)>=4;
  const complete=t=>!!(t.read&&t.practiced&&passed(t));
  function next(c,t){
    if(t.pendingReview!=null)return ['bab/'+c.n+'/'+t.pendingReview,'Ulangi bagian '+(t.pendingReview+1)];
    if(t.quizActive)return ['kuis/'+c.n,'Lanjutkan kuis'];
    if(t.redo||!t.practiced&&(t.draft||t.revealed||t.visual))return ['latihan/'+c.n,'Lanjutkan praktik'];
    if(!t.read)return ['bab/'+c.n,t.visited?'Lanjutkan membaca':'Mulai belajar'];
    if(!t.practiced)return ['latihan/'+c.n,'Mulai praktik'];
    if(t.score!=null&&!passed(t))return ['selesai/'+c.n,'Tinjau kuis'];
    if(!passed(t))return ['kuis/'+c.n,'Mulai kuis'];
    return ['selesai/'+c.n,'Lihat hasil bab'];
  }
  root.AmyCourse={goals,open,parse,book,levels,ends,targets,skills,subjects,references,passed,complete,next,esc,pad,inline,clean,renderText};
})(globalThis);
