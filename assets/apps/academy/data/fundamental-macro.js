/* Amy FX Academy — Bagian VII: Fundamental Makro & Intermarket XAU/USD (Bab 37–43)
 * Sintesis lengkap dari 7 Level Vault "Belajar fundamental" (76 catatan) dalam gaya Academy yang runtut, mendalam & aplikatif.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AmyAcademyPart5 = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  const LEVELS = [
    {
      id: 8,
      code: 'Fase 08',
      title: 'Fundamental Makro & Intermarket XAU/USD',
      tagline: 'Menghubungkan arah angin ekonomi AS, The Fed, DXY, Real Yield, dan geopolitik langsung ke peta ICT XAU/USD.'
    }
  ];

  const LESSONS = [
    {
      id: 'fund-ekonomi-makro-emas',
      number: 37,
      levelId: 6,
      bookFormat: true,
      feynmanStyle: true,
      title: 'Dasar Ekonomi Makro: Inflasi, Pertumbuhan (GDP) & Siklus Ekonomi pada Gold',
      subtitle: 'Memahami bagaimana mesin ekonomi AS (inflasi, tenaga kerja, GDP, dan resesi) menggerakkan minat investor terhadap Dolar AS vs Emas.',
      readMinutes: 6,
      diagramId: 'xau-volatility-sessions',
      diagramAfterSection: 1,
      summary: 'Ekonomi makro adalah bahan bakar jangka menengah XAU/USD: inflasi tinggi memicu pengetatan suku bunga, sedangkan pelemahan pertumbuhan & resesi mendorong pelonggaran kebijakan moneter.',
      bookSections: [
        {
          number: '37.1',
          heading: 'Mengapa Emas Tidak Pernah Bergerak Tanpa Alasan Makro?',
          calloutTop: {
            tone: 'info',
            kicker: 'Pegang Konsep Ini',
            body: '**Chart ICT memberi tahu DI MANA dan KAPAN entry**, sedangkan **Fundamental Makro memberi tahu KE MANA arah angin uang besar berhembus**.'
          },
          paragraphs: [
            '**Ekonomi Makro adalah** ilmu yang membaca mesin besar penggerak uang triliunan dolar di balik setiap candlestick `H4` dan `H1` Gold (`XAU/USD`), yang berasal dari bank sentral, dana pensiun, dan manajer aset global. Mereka tidak sekadar menggambar garis di layar, melainkan membaca tiga mesin utama ekonomi: **Pertumbuhan Ekonomi (`GDP`)**, **Inflasi (`CPI/PCE`)**, dan **Pasar Tenaga Kerja (`NFP/Unemployment`)**.',
            'Sederhananya, bayangkan ekonomi seperti mobil yang sedang melaju di jalan tol. Kalau mobil melaju terlalu kencang (*overheating*), mesin menjadi panas—dalam ekonomi, panas itu disebut **inflasi** (harga barang dan jasa naik terlalu cepat sehingga daya beli uang menurun).',
            'Untuk mendinginkan mesin yang kepanasan, bank sentral harus menginjak rem dengan menaikkan suku bunga. Kenaikan suku bunga membuat memegang Dolar AS terasa menguntungkan karena memberi imbal hasil bunga, sementara emas tidak membayar bunga. Akibatnya, dalam jangka pendek emas sering tertekan ketika pasar memperkirakan suku bunga akan naik atau bertahan tinggi.',
            'Sebaliknya, ketika ekonomi mulai kehilangan tenaga dan pengangguran naik, bank sentral harus menginjak pedal gas dengan memangkas suku bunga atau memompa likuiditas. Di saat itulah daya tarik Dolar AS melemah dan modal besar mulai mengalir kembali ke emas.'
          ],
          media: [
            {
              src: 'images/sketches/bab-06.svg',
              alt: 'Sketsa dinamika penggerak makro dan volatilitas sesi XAU/USD',
              caption: 'Arah angin makro menentukan tren besar H4/H1, sementara sesi likuiditas menentukan waktu eksekusi terbaik.'
            }
          ]
        },
        {
          number: '37.2',
          heading: 'Hukum Supply-Demand Makro & 4 Fase Siklus Ekonomi pada Gold',
          paragraphs: [
            'Dalam ekonomi makro, harga barang apa pun ditentukan oleh **Supply (Penawaran)** dan **Demand (Permintaan)**. Pada emas fisik maupun kontrak `XAU/USD`, pasokan tambang emas dunia tumbuh sangat lambat tiap tahunnya, sehingga penggerak harga utama hampir selalu datang dari sisi **permintaan modal (investor, ETF, dan bank sentral)**.',
            'Permintaan modal ini berubah mengikuti empat musim **Siklus Ekonomi (`Economic Cycle`)** yang terus berputar:'
          ],
          bullets: [
            '**1. Ekspansi Sehat:** Pertumbuhan ekonomi (`GDP`) naik stabil, lapangan kerja kuat, dan inflasi terkendali. Investor berani mengambil risiko (*Risk-On*), sehingga modal mengalir ke saham dan aset produktif.',
            '**2. Puncak / Overheating:** Permintaan barang membludak hingga memicu inflasi tinggi. Bank sentral bersikap ketat (*Hawkish*), suku bunga naik, USD menguat, dan emas sering mengalami koreksi atau tertahan di area *Premium*.',
            '**3. Perlambatan / Stagflasi:** Pertumbuhan ekonomi mulai melambat namun inflasi masih membandel tinggi. Ini adalah kondisi favorit emas karena investor kesulitan mencari aset produktif yang aman dan memilih emas sebagai pelindung daya beli.',
            '**4. Resesi / Kontraksi:** Ekonomi melemah tajam, belanja masyarakat turun, pengangguran naik, dan bank sentral bersiap memangkas suku bunga (*Rate Cut*). Begitu pasar mencium aroma pemangkasan suku bunga, emas cenderung reli kuat.'
          ]
        },
        {
          number: '37.3',
          heading: 'Hubungan Pertumbuhan Ekonomi dengan Kekuatan Mata Uang & Cara Pakainya di Meja Trading',
          callout: {
            tone: 'tip',
            kicker: 'Aturan Praktis',
            body: 'Selalu cek apakah tema pasar minggu ini sedang takut **inflasi panas** (USD kuat) atau takut **perlambatan ekonomi** (Gold didukung), lalu cari eksekusi tetap di **Discount/Premium POI**.'
          },
          paragraphs: [
            'Secara umum, negara dengan pertumbuhan ekonomi kuat dan inflasi terkendali menarik modal asing masuk karena suku bunganya kompetitif—hal ini membuat mata uangnya (terutama USD) menguat. Sebaliknya, **Deflasi** (harga turun terus-menerus karena ekonomi lesu) atau ancaman resesi memaksa bank sentral melonggarkan kebijakan.',
            'Di meja trading Gold harian (`M15/M5`), kamu tidak perlu menjadi ekonom. Cukup pahami satu hal: saat data ekonomi membuat pasar yakin pertumbuhan AS melemah dan suku bunga akan turun, prioritaskan skenario **BUY di area Discount**. Sebaliknya, saat data membuat pasar yakin ekonomi AS terlalu panas dan bunga akan ditahan tinggi, waspadai tekanan **SELL dari area Premium**.',
            'Sebagai contoh praktis: ketika laporan inflasi AS berbulan-bulan tetap tinggi di atas 3%, bank sentral tidak punya ruang untuk memangkas suku bunga secara agresif. Pada periode seperti ini, setiap lonjakan emas di M15 yang tidak disertai pergeseran ekspektasi suku bunga cenderung tertahan di area Premium.',
            'Sebaliknya, begitu data pertumbuhan ekonomi mulai melambat dan pasar berjangka mulai mematok pemangkasan suku bunga dalam 1–2 kuartal berikutnya, koreksi turun ke area Discount M15/H1 menjadi peluang akumulasi beli yang jauh lebih sehat.'
          ],
          exampleBox: {
            title: 'Contoh Kasus XAU/USD: Siklus Overheating vs Perlambatan',
            body: 'Misalkan GDP AS tumbuh kuat sementara inflasi naik dari 2,8% ke 3,4%. Pasar segera menaikkan perkiraan suku bunga bertahan tinggi → USD menguat → XAU/USD yang sedang berada di Premium 80% lebih aman dicari konfirmasi SELL menuju Discount.'
          }
        }
      ],
      keyTakeaways: [
        'Tiga mesin utama penggerak ekonomi makro adalah Pertumbuhan (GDP), Inflasi (CPI/PCE), dan Tenaga Kerja (NFP).',
        'Inflasi panas memaksa sikap Hawkish (suku bunga tinggi) yang menguatkan USD dan menekan emas jangka pendek.',
        'Perlambatan ekonomi atau stagflasi mendorong ekspektasi Rate Cut sehingga mendukung penguatan emas.'
      ],
      bridgeNext: 'Setelah memahami bagaimana siklus ekonomi, inflasi, dan pertumbuhan menggerakkan arus modal antara USD dan emas, di bab berikutnya kita akan membedah siapa pengendali utama keran likuiditas Dolar AS: Federal Reserve (The Fed) beserta kebijakan suku bunga, QE/QT, dan rapat FOMC.',
      quiz: [
        {
          question: 'Dalam siklus ekonomi, kondisi apa yang paling sering memicu bank sentral bersikap Hawkish (menaikkan suku bunga) sehingga menekan emas jangka pendek?',
          options: [
            'Ekonomi mengalami overheating dengan inflasi yang melonjak tinggi',
            'Tingkat pengangguran melonjak tajam saat resesi dalam',
            'Pertumbuhan GDP turun drastis di bawah nol persen',
            'Bank sentral melakukan Quantitative Easing (QE) besar-besaran'
          ],
          answerIndex: 0,
          explanation: 'Inflasi yang melonjak saat ekonomi overheating memaksa bank sentral menaikkan suku bunga (Hawkish), yang menguatkan USD dan menekan emas (aset tanpa imbal hasil bunga).'
        },
        {
          question: 'Apa peran utama Fundamental Makro saat digabungkan dengan analisa teknikal ICT?',
          options: [
            'Menggantikan kebutuhan Stop Loss di MT5',
            'Menentukan arah angin makro/bias besar, sementara ICT menentukan level presisi entry',
            'Menentukan ukuran lot tanpa memperhitungkan saldo akun',
            'Menghapus semua sinyal di timeframe M5 dan M15'
          ],
          answerIndex: 1,
          explanation: 'Fundamental bekerja sebagai kompas arah angin besar, sedangkan ICT tetap menjadi peta eksekusi presisi (Liquidity, FVG, Order Block, MSS).'
        },
        {
          question: 'Mengapa kondisi perlambatan ekonomi yang disertai inflasi tinggi (stagflasi) cenderung mendukung kenaikan harga emas?',
          options: [
            'Karena bunga deposito bank langsung naik 20%',
            'Karena investor mencari aset pelindung nilai daya beli di tengah risiko ekonomi',
            'Karena pasar Gold tutup selama akhir pekan',
            'Karena spread broker otomatis menjadi nol'
          ],
          answerIndex: 1,
          explanation: 'Saat pertumbuhan melemah namun inflasi tetap tinggi, daya beli uang kertas tergerus sehingga emas diburu sebagai pelindung nilai.'
        },
        {
          question: 'Ketika ekonomi masuk fase resesi dan bank sentral bersiap memangkas suku bunga (Rate Cut), bagaimana kecenderungan XAU/USD?',
          options: [
            'Cenderung mendapat dukungan naik karena imbal hasil Dolar AS menurun',
            'Pasti bergerak datar selamanya di area Equilibrium',
            'Otomatis dilarang ditradingkan di seluruh sesi',
            'Selalu turun karena emas membayar bunga tahunan'
          ],
          answerIndex: 0,
          explanation: 'Penurunan suku bunga membuat imbal hasil obligasi/USD turun, sehingga biaya peluang memegang emas ikut mengecil dan emas cenderung menguat.'
        }
      ]
    },
    {
      id: 'fund-kebijakan-moneter-the-fed',
      number: 38,
      levelId: 6,
      bookFormat: true,
      feynmanStyle: true,
      title: 'Kebijakan Moneter The Fed: Suku Bunga, Hawkish vs Dovish, QE/QT & FOMC',
      subtitle: 'Membedah pengendali utama Dolar AS (Federal Reserve): Federal Funds Rate, perbedaan nada Hawkish vs Dovish, serta jadwal FOMC.',
      readMinutes: 6,
      diagramId: 'news-lock-shield',
      diagramAfterSection: 1,
      summary: 'The Fed mengendalikan pasokan dan harga Dolar AS lewat Federal Funds Rate, QE/QT, serta pernyataan FOMC; nada Hawkish menguatkan USD, sedangkan Dovish mendukung reli emas.',
      bookSections: [
        {
          number: '38.1',
          heading: 'The Fed sebagai "Pengatur Keran Likuiditas" Dolar AS',
          calloutTop: {
            tone: 'warning',
            kicker: 'Aturan Emas XAU/USD',
            body: '**Emas tidak membayar bunga.** Semakin tinggi suku bunga Dolar AS (`Federal Funds Rate`), semakin mahal biaya peluang memegang emas—dan sebaliknya.'
          },
          paragraphs: [
            '**Federal Reserve (`The Fed`)** adalah bank sentral Amerika Serikat—lembaga keuangan paling berpengaruh di dunia terhadap pergerakan `XAU/USD`. The Fed memiliki mandat ganda (*dual mandate*) dari Kongres AS: menjaga kestabilan harga (menekan inflasi di kisaran target 2%) dan menjaga tingkat lapangan kerja maksimal.',
            'Untuk menjalankan tugasnya, The Fed menggunakan beberapa tuas kebijakan moneter utama. Tuas pertama adalah **Federal Funds Rate** (suku bunga acuan antarbank). Ketika inflasi terlalu tinggi, The Fed menaikkan suku bunga (**Rate Hike / Monetary Tightening**). Kenaikan bunga membuat Dolar AS lebih mahal dan menarik modal global, sehingga emas cenderung tertekan.',
            'Tuas kedua adalah pengendalian jumlah uang beredar melalui neraca bank sentral: **Quantitative Tightening (`QT`)** yaitu menarik kembali likuiditas Dolar dari pasar keuangan, dan **Quantitative Easing (`QE`)** yaitu membeli obligasi untuk memompa likuiditas baru saat ekonomi terancam krisis. Saat `QE` berjalan masif, suplai Dolar melimpah dan emas biasanya memasuki tren naik jangka panjang.'
          ],
          media: [
            {
              src: 'images/sketches/bab-17.svg',
              alt: 'Sketsa dampak pengumuman FOMC dan News Lock pada likuiditas XAU/USD',
              caption: 'Pengumuman FOMC sering menyapu dua sisi likuiditas (BSL & SSL) sebelum membentuk arah tren baru.'
            }
          ]
        },
        {
          number: '38.2',
          heading: 'Membaca Nada FOMC Statement & Press Conference: Hawkish vs Dovish',
          paragraphs: [
            'Delapan kali dalam setahun, komite pembuat keputusan The Fed yang disebut **FOMC (`Federal Open Market Committee`)** berkumpul untuk mengumumkan suku bunga, merilis *FOMC Statement*, lalu diikuti konferensi pers Ketua The Fed 30 menit kemudian.',
            'Hal terpenting bagi trader Gold bukan hanya angka suku bunga hari itu, melainkan **nada bahasa** yang dipakai:'
          ],
          bullets: [
            '**`Hawkish` (Galak terhadap Inflasi):** The Fed menegaskan inflasi masih membandel dan suku bunga perlu dinaikkan lagi atau ditahan tinggi lebih lama (*higher for longer*). **Dampak:** USD dan *Yield* obligasi menguat, `XAU/USD` cenderung turun atau tertahan.',
            '**`Dovish` (Lunak / Pro-Pertumbuhan):** The Fed menilai inflasi sudah mulai jinak dan lebih mengkhawatirkan pelemahan tenaga kerja, sehingga membuka pintu **Rate Cut** (pemangkasan suku bunga). **Dampak:** USD melemah, `XAU/USD` cenderung reli kuat.',
            '**Peringatan Eksekusi FOMC:** 15–30 menit pertama saat rilis *FOMC Statement* sering memicu *Judas Swing* dua arah yang menyapu `BSL` dan `SSL` sekaligus. Tunggu struktur M15/M5 stabil sebelum masuk.'
          ]
        },
        {
          number: '38.3',
          heading: 'Checklist Sebelum & Sesudah Rilis FOMC',
          callout: {
            tone: 'info',
            kicker: 'SOP FOMC',
            body: 'Catat level **BSL & SSL H1** sebelum rapat FOMC. Biarkan lonjakan awal menyapu salah satu sisi dulu, lalu baru cari **MSS M5 + FVG** sesuai nada Hawkish/Dovish yang terbentuk.'
          },
          paragraphs: [
            'Trader profesional tidak menebak isi pidato Ketua The Fed sebelum acara dimulai—mereka menandai area likuiditas di kiri chart, mengaktifkan **News Lock** saat rilis berlangsung, dan baru masuk ketika struktur pasar membuktikan siapa yang menang setelah debu volatilitas mereda.',
            'Selain Federal Funds Rate, perhatikan pula perbedaan efek jangka pendek dan menengah antara Rate Hike, Rate Cut, QE, dan QT. Saat siklus Rate Hike berakhir dan The Fed mulai memberi sinyal jeda (*pause*) sebelum Rate Cut, emas sering kali sudah mulai membentuk struktur Bullish H1/H4 lebih awal.',
            'Penting juga membedakan antara **Keputusan Suku Bunga** dengan **Dot Plot** (peta proyeksi suku bunga masing-masing gubernur The Fed) yang dirilis setiap kuartal pada bulan Maret, Juni, September, dan Desember. Jika median Dot Plot bergeser naik—misalnya dari tiga kali pemangkasan bunga tahun ini menjadi hanya satu kali—Dolar AS dapat langsung menguat berhari-hari meskipun suku bunga hari itu tidak berubah.',
            'Bagi scalper XAU/USD di zona waktu WITA, pengumuman FOMC umumnya jatuh pada pukul **02:00 WITA** (Winter/EST) atau **01:00 WITA** (Summer/EDT) dini hari, diikuti konferensi pers 30 menit kemudian. Jika kamu tidak berjaga di jam tersebut, cukup amati keesokan paginya di sesi Asia/London bagaimana struktur H1 baru terbentuk pasca-FOMC dan ikuti arah Dealing Range terbarunya.',
            'Selalu ingat bahwa pasar sering bereaksi lebih keras terhadap perubahan nada pernyataan FOMC dibanding angka suku bunga itu sendiri—terutama ketika pasar sudah memperkirakan keputusan hari itu sebelumnya. Karena itu, membaca kalimat pembuka pernyataan FOMC serta jawaban Ketua The Fed pada sesi tanya jawab wartawan sangat menentukan apakah tren Dolar berlanjut atau justru berbalik arah tajam.'
          ],
          exampleBox: {
            title: 'Contoh Reaksi FOMC: Suku Bunga Tetap, Nada Berubah',
            body: 'Sering kali The Fed menahan suku bunga tetap di 4,50%, tetapi kalimat di FOMC Statement diubah menjadi lebih Dovish (khawatir tenaga kerja melemah). Seketika itu juga USD melemah dan XAU/USD memantul naik dari Discount POI.'
          }
        }
      ],
      keyTakeaways: [
        'The Fed memiliki mandat ganda: menjaga kestabilan harga (inflasi ~2%) dan lapangan kerja maksimal.',
        'Kebijakan ketat (Rate Hike & QT) menguatkan USD; kebijakan longgar (Rate Cut & QE) mendukung reli emas.',
        'Nada Hawkish vs Dovish pada FOMC Statement & konferensi pers jauh lebih menggerakkan market dibanding angka bunga saja.'
      ],
      bridgeNext: 'The Fed tidak mengambil keputusan suku bunga secara acak—mereka bergantung pada laporan inflasi dan tenaga kerja AS. Di bab berikutnya kita akan membedah indikator ekonomi AS paling berpengaruh: CPI, Core PCE, NFP, JOLTS, dan PMI.',
      quiz: [
        {
          question: 'Apa arti sikap "Hawkish" dari pejabat The Fed dalam pernyataan FOMC?',
          options: [
            'The Fed bersiap memangkas suku bunga secepatnya',
            'The Fed cenderung menjaga suku bunga tetap tinggi atau menaikkannya demi menekan inflasi',
            'The Fed mencetak uang baru melalui Quantitative Easing (QE)',
            'The Fed menutup perdagangan emas di sesi New York'
          ],
          answerIndex: 1,
          explanation: 'Hawkish berarti fokus memerangi inflasi lewat suku bunga tinggi/ketat, yang umumnya memperkuat USD dan menekan emas.'
        },
        {
          question: 'Kebijakan apa yang menarik likuiditas Dolar AS dari sistem keuangan?',
          options: [
            'Quantitative Easing (QE)',
            'Rate Cut darurat',
            'Quantitative Tightening (QT)',
            'Stimulus fiskal tanpa batas'
          ],
          answerIndex: 2,
          explanation: 'Quantitative Tightening (QT) mengurangi neraca bank sentral dan menarik likuiditas dari pasar, berbeda dengan QE yang memompa uang beredar.'
        },
        {
          question: 'Mengapa rilis FOMC Statement sering memicu lonjakan ekor panjang dua arah di XAU/USD?',
          options: [
            'Karena algoritma dan likuiditas tipis menyapu BSL dan SSL sekaligus sebelum arah asli terbentuk',
            'Karena pasar Gold tutup tepat saat FOMC dirilis',
            'Karena spread di semua akun berubah menjadi negatif',
            'Karena candle H1 berubah menjadi candle bulanan'
          ],
          answerIndex: 0,
          explanation: 'Saat rilis berita besar FOMC, spread melebar dan stop order di kedua sisi (BSL & SSL) sering disapu lebih dulu sebelum pergerakan terarah muncul.'
        },
        {
          question: 'Sikap The Fed yang membuka peluang pemangkasan suku bunga (Rate Cut) karena khawatir ekonomi melambat disebut:',
          options: [
            'Hawkish',
            'Tightening',
            'Dovish',
            'Consolidation'
          ],
          answerIndex: 2,
          explanation: 'Dovish adalah nada kebijakan moneter yang lunak dan cenderung mendukung pelonggaran/penurunan suku bunga.'
        }
      ]
    },
    {
      id: 'fund-indikator-ekonomi-as',
      number: 39,
      levelId: 6,
      bookFormat: true,
      feynmanStyle: true,
      title: 'Indikator Ekonomi AS Penggerak Emas: CPI, Core PCE, NFP, JOLTS & PMI',
      subtitle: 'Mengenal data ekonomi kelas berat yang paling ditunggu The Fed dan langsung mengguncang grafik XAU/USD di sesi New York.',
      readMinutes: 6,
      diagramId: 'news-lock-shield',
      diagramAfterSection: 1,
      summary: 'Data inflasi (CPI/Core PCE) dan tenaga kerja (NFP/Unemployment/JOLTS) menentukan langkah The Fed berikutnya: data lebih panas dari perkiraan cenderung menguatkan USD dan menekan Gold.',
      bookSections: [
        {
          number: '39.1',
          heading: 'Tiga Kelompok Data Wajib Pantau di Kalender Ekonomi',
          paragraphs: [
            '**Indikator Ekonomi AS adalah** laporan statistik resmi yang paling ditunggu The Fed karena menentukan langkah suku bunga berikutnya. Setiap minggu ada puluhan rilis berita di kalender ekonomi, tapi hanya segelintir yang benar-benar menggerakkan `XAU/USD` 100–250 pips dalam hitungan menit.',
            'Semua data kelas berat tersebut berasal dari Amerika Serikat karena mereka adalah petunjuk langsung bagi keputusan FOMC. Fokuslah pada tiga kelompok data AS berlabel merah (*High Impact*) berikut ini:'
          ],
          bullets: [
            '**1. Data Inflasi (`CPI`, `Core CPI`, `PCE`, `Core PCE`, `PPI`):** `Core PCE` adalah ukuran inflasi favorit resmi The Fed (mengeluarkan komponen pangan dan energi yang bergejolak), sedangkan `CPI` adalah pemicu lonjakan harga tercepat di chart. Jika inflasi aktual **lebih tinggi dari forecast**, pasar menduga The Fed makin sulit memangkas bunga → USD naik, Gold rawan turun.',
            '**2. Data Tenaga Kerja (`NFP`, `Unemployment Rate`, `Average Hourly Earnings`, `JOLTS`):** `NFP` (*Non-Farm Payrolls*) dirilis di Jumat pertama setiap bulan bersama tingkat pengangguran dan pertumbuhan upah. Jika lapangan kerja kuat dan upah naik, ekonomi AS dianggap masih panas (USD kuat). Jika pengangguran naik & NFP meleset jauh di bawah ekspektasi, USD rawan melemah dan Gold terdorong naik.',
            '**3. Data Aktivitas Ekonomi (`ISM Manufacturing/Services PMI`, `Retail Sales`, `GDP`):** `ISM Services PMI` sangat krusial karena sektor jasa adalah tulang punggung terbesar ekonomi AS. Angka PMI di atas `50` menandakan ekspansi, di bawah `50` menandakan kontraksi.'
          ],
          media: [
            {
              src: 'images/sketches/bab-17.svg',
              alt: 'Sketsa reaksi volatilitas berita merah USD dan protokol tunggu 15 menit',
              caption: 'Kejutan angka Actual vs Forecast pada CPI, PCE, dan NFP langsung memicu repricing USD dan Gold.'
            }
          ]
        },
        {
          number: '39.2',
          heading: 'Cara Membaca Angka Rilis Tanpa Bingung: Actual vs Forecast vs Revision',
          paragraphs: [
            'Kesalahan paling umum pemula adalah mengira angka `NFP` positif berarti USD pasti naik. Padahal pasar menilai **kejutan (`Economic Surprise`)**, yaitu selisih antara angka **Actual** yang baru keluar dengan **Forecast (Konsensus)** yang sudah diperkirakan analis.',
            'Selain itu, perhatikan **Revision (Revisi)** bulan sebelumnya dan komponen pendampingnya. Sering kali angka `NFP` bulan ini terlihat lebih tinggi dari perkiraan, tetapi angka bulan lalu direvisi turun drastis dan tingkat pengangguran naik—itulah sebabnya candle M5 sering berbalik arah secara tiba-tiba setelah menyapu likuiditas di detik pertama.'
          ]
        },
        {
          number: '39.3',
          heading: 'Aturan Emas Scalper Saat Data Merah AS Rilis',
          callout: {
            tone: 'warning',
            kicker: 'Anti-Slippage',
            body: 'Tunggu minimal **15 menit** setelah rilis `CPI` atau `NFP` agar spread kembali normal sebelum masuk posisi di XAU/USD.'
          },
          paragraphs: [
            'Jangan pernah menaruh *Pending Order* terlalu mepet beberapa menit sebelum `CPI`, `PCE`, atau `NFP` dirilis. Spread broker bisa melebar drastis dan memicu *slippage* yang merusak rasio risiko. Biarkan candle M15 pertama selesai membentuk jejak arah yang jujur, baru eksekusi retest di `FVG` atau `Order Block` M5.',
            'Perhatikan juga data **JOLTS Job Openings** dan **PPI** (*Producer Price Index*) yang sering dirilis beberapa hari sebelum NFP dan CPI. Karena PPI mengukur inflasi di tingkat produsen, lonjakan PPI sering menjadi peringatan dini bahwa angka CPI berpotensi ikut panas.',
            'Dalam kalender mingguan, data inflasi (`CPI` dan `Core PCE`) serta `NFP` umumnya dirilis pukul **20:30 WITA** (Summer/EDT) atau **21:30 WITA** (Winter/EST), tepat saat sesi New York mulai ramai. Sementara itu, data `ISM Manufacturing/Services PMI` serta `JOLTS` menyusul pukul **22:00 WITA** atau **23:00 WITA**—sering kali memicu gelombang ekspansi kedua di tengah sesi New York.',
            'Cara terbaik menyikapinya bukanlah menebak angka sebelum keluar, melainkan memastikan tidak ada posisi terbuka yang rentan tersapu di 15 menit menjelang rilis, lalu menunggu konfirmasi `BOS/MSS` M5 setelah data selesai dicerna pasar.',
            'Sebagai pengingat tambahan, data `Retail Sales` (penjualan ritel AS) dan `GDP` kuartalan juga kerap memicu pergeseran arah jangka pendek jika angkanya meleset jauh dari ekspektasi konsensus, karena keduanya mencerminkan kekuatan belanja konsumen yang menyumbang lebih dari dua pertiga ekonomi AS. Catat jadwal rilis berita merah setiap Senin pagi agar tidak pernah kaget melihat lonjakan candle tiba-tiba di MT5, dan pastikan margin akun cukup aman menghadapi pelebaran spread sesaat. Dengan disiplin membaca kalender ekonomi dan menunggu struktur pasar stabil setelah rilis berita, kamu mengubah berita besar dari sumber kepanikan menjadi peta likuiditas yang sangat jernih.'
          ],
          exampleBox: {
            title: 'Contoh Membaca Paket Data NFP Hari Jumat',
            body: 'NFP keluar 180K (sedikit di atas forecast 170K), tetapi Unemployment Rate naik dari 3,9% ke 4,2% dan NFP bulan lalu direvisi turun 40K. Hasilnya: USD awalnya melonjak 3 menit lalu berbalik anjlok karena paket tenaga kerja sebenarnya melemah.'
          }
        }
      ],
      keyTakeaways: [
        'Core PCE adalah acuan inflasi favorit The Fed, sedangkan CPI dan NFP memicu lonjakan volatilitas tercepat di chart Gold.',
        'Selalu nilai selisih kejutan Actual vs Forecast beserta revisi data bulan sebelumnya—jangan hanya melihat angka headline.',
        'Tunggu minimal 15 menit pasca-rilis agar spread normal dan struktur M15/M5 terbaca bersih sebelum masuk posisi.'
      ],
      bridgeNext: 'Data ekonomi AS menggerakkan Dolar dan imbal hasil obligasi lebih dulu sebelum efeknya terasa penuh di emas. Di bab berikutnya kita akan belajar membaca cermin Intermarket: DXY, US10Y Treasury Yield, Real Yield, dan sentimen Risk-On/Risk-Off.',
      quiz: [
        {
          question: 'Indikator inflasi mana yang menjadi tolok ukur utama favorit The Fed?',
          options: [
            'Core PCE (Personal Consumption Expenditures)',
            'ISM Manufacturing PMI',
            'Retail Sales mingguan',
            'Harga minyak mentah harian'
          ],
          answerIndex: 0,
          explanation: 'Core PCE adalah ukuran inflasi acuan utama The Fed, sementara CPI biasanya menjadi pemicu volatilitas paling cepat di pasar.'
        },
        {
          question: 'Jika rilis CPI AS keluar JAUH LEBIH TINGGI dari Forecast, bagaimana reaksi awal yang paling sering terjadi pada XAU/USD?',
          options: [
            'USD menguat karena ekspektasi suku bunga tetap tinggi, sehingga XAU/USD cenderung tertekan turun',
            'USD langsung runtuh dan XAU/USD pasti naik 500 pips tanpa koreksi',
            'Tidak ada pengaruh sama sekali terhadap Dolar AS',
            'Semua order Buy Limit otomatis berubah menjadi Sell Stop'
          ],
          answerIndex: 0,
          explanation: 'Inflasi yang lebih panas dari perkiraan membuat pasar menunda ekspektasi pemangkasan suku bunga, menguatkan USD dan menekan emas.'
        },
        {
          question: 'Mengapa rilis NFP sering memicu pergerakan berbalik arah setelah detik pertama?',
          options: [
            'Karena pasar juga membaca komponen lain seperti Unemployment Rate, Average Hourly Earnings, dan revisi bulan sebelumnya',
            'Karena chart M15 direset setiap 5 detik',
            'Karena NFP hanya berlaku untuk pasar Asia',
            'Karena spread emas selalu nol saat NFP'
          ],
          answerIndex: 0,
          explanation: 'Reaksi NFP tidak hanya ditentukan satu angka headline, melainkan paket lengkap termasuk tingkat pengangguran, pertumbuhan upah, dan revisi bulan lalu.'
        },
        {
          question: 'Apa yang paling menggerakkan pasar saat berita ekonomi AS dirilis?',
          options: [
            'Warna latar belakang kalender ekonomi',
            'Selisih kejutan antara angka Actual dengan Forecast (ekspektasi pasar)',
            'Nama hari saat berita dirilis saja',
            'Jumlah karakter pada judul berita'
          ],
          answerIndex: 1,
          explanation: 'Ekspektasi yang sudah diperkirakan pasar biasanya sudah Priced In; kejutan (selisih Actual vs Forecast) lah yang memicu repricing tajam.'
        }
      ]
    },
    {
      id: 'fund-intermarket-dxy-yield',
      number: 40,
      levelId: 6,
      bookFormat: true,
      feynmanStyle: true,
      title: 'Intermarket Analysis: DXY, US10Y Treasury Yield, Real Yield & Risk-On/Off',
      subtitle: 'Membaca cermin penggerak di balik layar XAU/USD: indeks Dolar AS (DXY), imbal hasil obligasi AS, serta arus modal Risk-On vs Risk-Off.',
      readMinutes: 6,
      diagramId: 'smt-divergence-gold',
      diagramAfterSection: 1,
      summary: 'XAU/USD berkorelasi terbalik dengan DXY dan US Real Yield; memahami pergerakan obligasi dan sentimen Risk-On/Risk-Off membantu mendeteksi apakah reli emas punya dukungan kuat atau rapuh.',
      bookSections: [
        {
          number: '40.1',
          heading: 'Dua Cermin Utama Emas: DXY dan US Real Yield',
          calloutTop: {
            tone: 'info',
            kicker: 'Rumus Cepat Intermarket',
            body: '**Real Yield = Nominal Yield (misal US10Y) − Ekspektasi Inflasi.** Ketika **Real Yield naik tajam**, emas cenderung tertekan; saat **Real Yield turun**, emas mendapat tenaga naik.'
          },
          paragraphs: [
            '**Intermarket Analysis adalah** metode membaca cermin penggerak di balik layar karena tidak ada pasar yang bergerak sendirian di ruang hampa. Karena emas diperdagangkan dalam Dolar AS (`XAU/USD`), cermin pertama yang paling mudah dipantau adalah **Indeks Dolar AS (`DXY`)**. Secara umum, `DXY` dan `XAU/USD` bergerak berlawanan arah: jika `DXY` naik menembus *BSL*, emas sering turun menyapu *SSL*—dan perbedaan gerak sesaat di antara keduanya bisa dibaca sebagai *SMT Divergence*.',
            'Namun cermin kedua yang jauh lebih disegani oleh manajer dana institusional adalah **US10Y Treasury Yield** (imbal hasil surat utang pemerintah AS 10 tahun) dan **Real Yield**. Obligasi pemerintah AS dianggap aset bebas risiko yang membayar bunga tetap, sedangkan emas tidak membayar bunga.',
            'Ketika *Real Yield* naik tajam, biaya peluang (*opportunity cost*) memegang emas menjadi mahal—sehingga institusi memindahkan dana ke obligasi dan menekan harga emas. Sebaliknya, ketika *Real Yield* melandai atau turun, emas menjadi jauh lebih menarik untuk dikoleksi.'
          ],
          media: [
            {
              src: 'images/sketches/bab-32.svg',
              alt: 'Sketsa korelasi terbalik XAU/USD terhadap DXY dan US10Y Yield',
              caption: 'Memantau DXY dan Yield obligasi membantu membedakan breakout emas yang asli vs dorongan sementara.'
            }
          ]
        },
        {
          number: '40.2',
          heading: 'Risk-On vs Risk-Off serta Korelasi Perak & Minyak Mentah',
          paragraphs: [
            'Selain `DXY` dan `Yield`, perhatikan arus perpindahan modal (*capital flows*) lintas pasar berikut:'
          ],
          bullets: [
            '**`Risk-On`:** Pasar optimis, indeks saham AS (`S&P 500`, `Nasdaq`) menguat. Pada fase ini, emas bergerak mengikuti dinamika suku bunga & Dolar secara normal.',
            '**`Risk-Off`:** Terjadi kepanikan atau krisis kepercayaan (misalnya krisis perbankan atau guncangan geopolitik). Investor berbondong-bondong keluar dari aset berisiko menuju *Safe Haven* (USD, US Treasury, Gold, CHF).',
            '**Korelasi Gold vs Silver (`XAG/USD`):** Perak adalah saudara dekat emas yang sering dipakai untuk konfirmasi *SMT Divergence* di area likuiditas M15/H1.',
            '**Korelasi Gold vs Minyak Mentah:** Kenaikan tajam minyak mentah menaikkan risiko inflasi energi. Jika lonjakan minyak memaksa pasar menaikkan ekspektasi suku bunga The Fed (*Yield* naik), emas justru bisa berbalik turun!'
          ]
        },
        {
          number: '40.3',
          heading: 'Konfirmasi Silang DXY + US10Y Sebelum Entry Gold',
          callout: {
            tone: 'tip',
            kicker: 'Cek 10 Detik',
            body: 'Sebelum menekan **BUY Gold**, pastikan **DXY** tidak sedang mencetak *BOS Bullish* kuat dan **US10Y Yield** tidak sedang melonjak vertikal.'
          },
          paragraphs: [
            'Biasakan melirik grafik `DXY` dan `US10Y` selama 10 detik sebelum menekan order di MT5. Jika `XAU/USD` terlihat siap *Buy* di Discount tapi `DXY` dan `US10Y` justru sedang menembus resistance dengan momentum penuh, lebih baik tunggu konfirmasi `MSS M5` yang benar-benar solid agar tidak menjadi korban *fake bounce*.',
            'Ingat pula perbedaan **Nominal Yield** dan **Real Yield**. Nominal Yield adalah angka bunga obligasi yang terlihat di layar (misal US10Y = 4,2%), sedangkan Real Yield sudah dikurangi ekspektasi inflasi. Emas paling sensitif terhadap pergerakan Real Yield.',
            'Sebagai contoh sederhana: jika `US10Y Nominal Yield` berada di 4,5% sementara ekspektasi inflasi 2,5%, maka *Real Yield* berada di +2,0%. Apabila ekspektasi inflasi tiba-tiba melonjak ke 3,2% sedangkan US10Y tetap di 4,5%, maka *Real Yield* turun ke +1,3%—penurunan Real Yield inilah yang sering diam-diam memicu reli kuat pada `XAU/USD`.',
            'Sebaliknya, saat pasar memasuki fase *Risk-Off* ekstrem akibat krisis perbankan atau kepanikan geopolitik, terkadang emas dan Dolar AS bisa sama-sama menguat untuk sementara waktu karena investor memburu aset likuid aman secara bersamaan. Di momen langka seperti itu, tetap ikuti struktur M15/H1 di chart XAU/USD.',
            'Untuk mempermudah praktik harian, cukup taruh tiga tab di daftar pantauanmu: `XAU/USD`, `DXY`, dan `US10Y`. Ketika ketiganya bergerak harmonis—misalnya `DXY` melemah, `US10Y` turun dari area resistance, dan `XAU/USD` mencetak `MSS Bullish` di Discount—probabilitas setup tersebut meningkat drastis dibanding setup yang melawan arus obligasi. Kebiasaan mengecek tiga pasar ini hanya butuh sepuluh detik namun sangat ampuh menyaring sinyal palsu dan menjaga posisi akun tetap berada di sisi arus modal institusi besar. Selain itu, perhatikan korelasi USD terhadap mata uang utama lain seperti `EUR/USD` dan `USD/JPY` untuk melihat apakah kekuatan Dolar memang merata secara global atau hanya pantulan sesaat sebelum sesi New York berakhir.'
          ],
          exampleBox: {
            title: 'Contoh Konfirmasi Silang DXY & US10Y pada Sesi New York',
            body: 'XAU/USD menyapu SSL M15 di Discount sambil membentuk Absorption Wick. Pada saat yang sama, DXY gagal menembus High-nya dan US10Y Yield mulai turun. Konfluensi tiga pasar ini memberi keyakinan tinggi untuk eksekusi BUY.'
          }
        }
      ],
      keyTakeaways: [
        'XAU/USD umumnya berkorelasi terbalik dengan Indeks Dolar (DXY) dan US10Y Real Yield.',
        'Rumus Real Yield = Nominal Yield dikurangi Ekspektasi Inflasi; kenaikan Real Yield menekan emas.',
        'Selalu cek DXY, US10Y, dan kondisi Risk-On/Risk-Off sebelum mengeksekusi setup di M15/M5.'
      ],
      bridgeNext: 'Selain suku bunga dan obligasi, emas juga sangat sensitif terhadap gejolak geopolitik dan pembelian bank sentral. Di bab berikutnya kita akan membongkar fenomena "War News Dump" agar tidak terjebak FOMO saat berita perang muncul.',
      quiz: [
        {
          question: 'Bagaimana hubungan umum antara Real Yield obligasi AS dengan harga XAU/USD?',
          options: [
            'Berkorelasi terbalik: saat Real Yield naik tajam, emas cenderung tertekan',
            'Selalu naik dan turun bersamaan 100%',
            'Tidak ada hubungan sama sekali dalam ekonomi makro',
            'Real Yield hanya memengaruhi mata uang Asia'
          ],
          answerIndex: 0,
          explanation: 'Real Yield mengukur imbal hasil riil obligasi di atas inflasi. Saat Real Yield naik, memegang emas (tanpa bunga) menjadi kurang menarik.'
        },
        {
          question: 'Bagaimana rumus dasar menghitung Real Yield?',
          options: [
            'Spread Broker + Commission',
            'Nominal Yield dikurangi Ekspektasi Inflasi',
            'High H1 dikurangi Low M15',
            'Harga Emas dibagi Harga Perak'
          ],
          answerIndex: 1,
          explanation: 'Real Yield adalah imbal hasil nominal (misalnya US10Y) setelah dikurangi ekspektasi inflasi.'
        },
        {
          question: 'Mengapa lonjakan harga minyak mentah secara ekstrem tidak selalu membuat emas naik terus?',
          options: [
            'Karena lonjakan minyak bisa menaikkan ekspektasi inflasi energi sehingga The Fed bersikap lebih Hawkish dan Yield naik',
            'Karena minyak mentah dan emas ditradingkan di hari yang berbeda',
            'Karena minyak mentah langsung menurunkan suku bunga The Fed ke 0%',
            'Karena investor berhenti melihat DXY saat minyak naik'
          ],
          answerIndex: 0,
          explanation: 'Inflasi energi mendorong kekhawatiran suku bunga tinggi lebih lama (Hawkish), yang dapat mengangkat USD/Yield dan menekan emas.'
        },
        {
          question: 'Dalam kondisi pasar "Risk-Off" akibat krisis perbankan, ke mana arus modal institusi cenderung berlindung?',
          options: [
            'Masuk ke saham teknologi berisiko tinggi',
            'Mencari aset Safe Haven seperti US Treasury, USD, atau Gold',
            'Membeli aset kripto berkapitalisasi kecil',
            'Membiarkan uang mengendap tanpa likuiditas'
          ],
          answerIndex: 1,
          explanation: 'Risk-Off mendorong pergeseran modal dari aset berisiko ke instrumen Safe Haven.'
        }
      ]
    },
    {
      id: 'fund-geopolitik-war-news-dump',
      number: 41,
      levelId: 6,
      bookFormat: true,
      feynmanStyle: true,
      title: 'Geopolitik, Safe Haven & Fenomena "War News Dump" pada XAU/USD',
      subtitle: 'Memahami permintaan emas bank sentral, risiko konflik global, dan jebakan klasik mengapa berita perang sering memicu lonjakan palsu lalu dump.',
      readMinutes: 6,
      diagramId: 'news-lock-shield',
      diagramAfterSection: 1,
      summary: 'Konflik geopolitik dan pembelian bank sentral menopang emas jangka panjang, tetapi headline perang mendadak sering dimanfaatkan Smart Money sebagai liquidity sweep (Buy the Rumor, Sell the News) sebelum emas dump.',
      bookSections: [
        {
          number: '41.1',
          heading: 'Permintaan Bank Sentral vs Reaksi Headline Geopolitik Sesaat',
          paragraphs: [
            '**Safe Haven & Risiko Geopolitik adalah** dua faktor pelindung nilai yang secara struktural menopang harga emas dalam jangka panjang melalui **pembelian emas fisik oleh bank sentral** berbagai negara (untuk mengurangi ketergantungan pada Dolar AS), krisis perbankan, serta ketidakpastian utang global.',
            'Namun, ada perbedaan sangat besar antara **pembelian jangka panjang bank sentral** dengan **reaksi harga M5/M15 saat headline perang meletus**. Trader ritel sering mengira setiap berita konflik atau serangan militer otomatis membuat emas terbang tanpa rem. Kenyataan di chart Gold sering justru sebaliknya!'
          ],
          media: [
            {
              src: 'images/sketches/bab-12.svg',
              alt: 'Sketsa jebakan likuiditas lonjakan berita perang dan pembalikan arah',
              caption: 'Lonjakan panik awal saat breaking news perang sering bertindak sebagai BSL Sweep sebelum harga berbalik dump.'
            }
          ]
        },
        {
          number: '41.2',
          heading: 'Logika "War News Dump" (Fade the War Spike)',
          calloutTop: {
            tone: 'warning',
            kicker: 'Peringatan Anti-FOMO Perang',
            body: '**Jangan FOMO Buy saat breaking news perang meletus!** Tunggu lonjakan awal menyapu **ERL/BSL** lalu cari konfirmasi **MSS Bearish M5** jika rantai inflasi & USD menguat.'
          },
          paragraphs: [
            'Mengapa emas sering melonjak cepat saat berita perang muncul lalu justru anjlok tajam (*dump*) setelahnya? Ada tiga mekanisme nyata di balik layar yang wajib kamu pahami:'
          ],
          bullets: [
            '**1. Rantai Inflasi Energi & Penguatan USD:** Konflik geopolitik (terutama di Timur Tengah) memicu lonjakan harga minyak → ekspektasi inflasi energi naik → pasar memperkirakan The Fed harus menahan suku bunga tinggi lebih lama (*Hawkish*) → Dolar AS diburu sebagai alat likuiditas paling aman → emas (*non-yielding asset*) dilepas dan turun.',
            '**2. Jebakan Likuiditas (*Buy the Rumor, Sell the News*):** Smart Money memanfaatkan kepanikan ritel yang beramai-ramai menekan *Buy* saat headline perang muncul sebagai bensin likuiditas (`BSL Sweep`) untuk melepas posisi jual berukuran besar.',
            '**3. Likuidasi Margin Call:** Ketika bursa saham dunia jatuh keras akibat kepanikan perang, dana besar terpaksa menjual simpanan emas yang masih likuid/untung demi menutup *margin call* di portofolio saham mereka.'
          ]
        },
        {
          number: '41.3',
          heading: 'SOP Fade the War Spike untuk Scalper XAU/USD',
          callout: {
            tone: 'info',
            kicker: 'Target 100 Pips',
            body: 'Manfaatkan lonjakan panik awal (*BSL Sweep*) di area **Premium H1/M15** untuk membidik **SELL** begitu M5 mengonfirmasi *Absorption Wick* dan *MSS Bearish*.'
          },
          paragraphs: [
            'Selalu prioritaskan berita instan (*wire news*) dibanding artikel editorial yang sering terlambat merangkum kejadian kemarin. Saat headline perang memicu lonjakan cepat menembus puncak sebelumnya tanpa kelanjutan body kuat, bersiaplah memantau penolakan di area **Premium POI**.',
            'Sebaliknya, dalam horizon mingguan atau bulanan, akumulasi emas fisik oleh bank sentral negara berkembang tetap menjaga lantai jangka panjang emas agar tidak jatuh bebas selamanya. Karena itu, pisahkan antara **reaksi panik intraday** dengan **tren akumulasi jangka panjang**.',
            'Selain konflik bersenjata, perhatikan juga berita krisis perbankan global (seperti kebangkrutan bank regional AS atau Eropa). Pada krisis perbankan, bank sentral cenderung terpaksa menyuntikkan likuiditas darurat atau menahan kenaikan suku bunga—kombinasi inilah yang biasanya mendorong permintaan *Safe Haven* emas bertahan lebih lama dibanding sekadar lonjakan perang satu hari.',
            'Intinya: bedakan mana **katalis likuiditas jangka panjang** (pembelian bank sentral & pemangkasan suku bunga akibat krisis perbankan) dan mana **katalis headline sesaat** yang hanya dipakai untuk menyapu likuiditas ritel di chart M15/M5.',
            'Dalam praktiknya, banyak trader pemula mengalami kerugian besar bukan karena tidak tahu arah tren H1, melainkan karena terlalu emosional menekan *Market Buy* tepat di puncak candle berita perang. Dengan memahami mekanisme *Buy the Rumor, Sell the News* dan rantai inflasi energi, kamu justru bisa berdiri tenang di pihak institusi dan menunggu konfirmasi penolakan di area **Premium** sebelum mengambil keputusan masuk yang terukur, aman, dan berpeluang tinggi mencapai target scalping harianmu. Ingat selalu bahwa pasar menghargai kesabaran menunggu likuiditas tersapu, bukan kecepatan menekan tombol saat panik di tengah lonjakan volatilitas yang belum terstruktur rapi di timeframe eksekusi M5 maupun M15. Selain itu, perhatikan reaksi minyak mentah (`WTI/Brent`) dan `DXY` selama 30 menit pertama setelah berita konflik muncul; jika minyak melonjak dan DXY menguat bersamaan, peluang terjadinya *War News Dump* pada `XAU/USD` menjadi jauh lebih tinggi daripada reli lanjutan, sehingga posisi Sell di area Premium jauh lebih rasional.'
          ],
          exampleBox: {
            title: 'Contoh Skenario War News Dump di M15',
            body: 'Headline konflik muncul di sesi London → minyak melonjak → XAU/USD loncat cepat $18 menyapu BSL H1 → 15 menit kemudian US10Y & DXY menguat karena takut inflasi energi → M5 mencetak MSS Bearish dan emas dump kembali -$25.'
          }
        }
      ],
      keyTakeaways: [
        'Pembelian emas oleh bank sentral menopang struktur jangka panjang, tetapi headline perang intraday sering menjadi jebakan likuiditas.',
        'Rantai inflasi energi -> The Fed Hawkish -> USD menguat dan aksi margin call sering memicu War News Dump setelah lonjakan awal.',
        'Haram FOMO Buy saat breaking news perang; tunggu BSL Sweep di area Premium + konfirmasi MSS Bearish M5.'
      ],
      bridgeNext: 'Sekarang kamu tahu mengapa berita besar bisa berbalik arah. Di bab berikutnya kita akan mendalami psikologi ekspektasi pasar: konsep Priced In, Forward Guidance, dan cara membaca probabilitas suku bunga di CME FedWatch.',
      quiz: [
        {
          question: 'Mengapa breaking news perang sering diikuti penurunan tajam (War News Dump) setelah lonjakan awal di XAU/USD?',
          options: [
            'Lonjakan minyak memicu kekhawatiran inflasi & The Fed Hawkish (USD diburu), ditambah aksi profit-taking / BSL sweep di pucuk',
            'Karena pasar emas libur setiap kali ada berita geopolitik',
            'Karena bank sentral menjual seluruh cadangan emas dalam 5 menit',
            'Karena spread emas menjadi 0 pips'
          ],
          answerIndex: 0,
          explanation: 'Rantai inflasi energi -> The Fed Hawkish -> USD menguat, serta jebakan likuiditas BSL Sweep membuat lonjakan awal perang sering berbalik dump.'
        },
        {
          question: 'Apa sikap eksekusi paling aman saat headline perang mendadak memicu candle hijau raksasa?',
          options: [
            'Langsung Market Buy sekuatnya di pucuk candle',
            'Tahan diri (Anti-FOMO Buy), pantau reaksi di Premium/BSL atau tunggu struktur MSS M5 terbentuk',
            'Mematikan Stop Loss agar tidak tersentuh volatilitas',
            'Menambah lot 10x lipat di tengah Equilibrium'
          ],
          answerIndex: 1,
          explanation: 'Mengejar candle berita sangat berisiko menjadi likuiditas BSL Sweep; tunggu harga di area ekstrem dan konfirmasi struktur M5.'
        },
        {
          question: 'Siapa pembeli emas jangka panjang yang secara struktural menopang permintaan global di luar spekulasi harian?',
          options: [
            'Bank sentral berbagai negara untuk diversifikasi cadangan devisa',
            'Hanya trader scalper M1',
            'Platform media sosial',
            'Broker akun cent saja'
          ],
          answerIndex: 0,
          explanation: 'Bank sentral membeli emas fisik sebagai diversifikasi cadangan devisa jangka panjang.'
        },
        {
          question: 'Bagaimana dampak kejatuhan bursa saham mendadak akibat krisis terhadap emas pada hari pertama kepanikan?',
          options: [
            'Emas terkadang ikut terjual sementara karena institusi butuh uang tunai cepat untuk menutup margin call',
            'Emas tidak bisa bergerak sama sekali',
            'Emas langsung naik tepat $500 dalam 1 menit secara pasti',
            'Spread emas hilang seluruhnya'
          ],
          answerIndex: 0,
          explanation: 'Saat kepanikan likuidasi, institusi sering menjual aset yang masih likuid/untung (termasuk emas) guna menutup margin call di saham.'
        }
      ]
    },
    {
      id: 'fund-ekspektasi-pasar-fedwatch',
      number: 42,
      levelId: 6,
      bookFormat: true,
      feynmanStyle: true,
      title: 'Membaca Ekspektasi Pasar: Priced In, Forward Guidance & CME FedWatch',
      subtitle: 'Memahami kenapa harga sering sudah bergerak sebelum berita keluar dan bagaimana institusi memantau probabilitas suku bunga lewat CME FedWatch.',
      readMinutes: 6,
      diagramId: 'daily-bias-dol',
      diagramAfterSection: 1,
      summary: 'Pasar memperdagangkan masa depan (Priced In), bukan masa lalu; perubahan probabilitas di CME FedWatch dan Forward Guidance memicu repricing besar sebelum rapat FOMC berlangsung.',
      bookSections: [
        {
          number: '42.1',
          heading: 'Konsep "Priced In" & Mengapa Berita Bagus Bisa Bikin Harga Turun',
          paragraphs: [
            '**Priced In adalah** kondisi ketika pasar sudah bergerak mencerminkan suatu berita jauh sebelum pengumuman resmi dirilis. Salah satu misteri terbesar bagi trader pemula adalah melihat pengumuman suku bunga dipangkas (yang secara teori bagus bagi emas), tetapi `XAU/USD` justru turun tajam beberapa menit setelahnya.',
            'Pasar keuangan selalu bersifat *forward-looking* (melihat ke depan). Jauh sebelum rapat FOMC digelar, para bankir dan manajer dana sudah menebak hasilnya berdasarkan data `CPI` dan `NFP` sebelumnya, lalu memborong emas lebih dulu selama berminggu-minggu.',
            'Ketika hari pengumuman tiba dan hasilnya persis seperti yang sudah diperkirakan oleh 95% pelaku pasar, tidak ada lagi gelombang pembeli baru. Yang terjadi justru **Sell the Fact**—institusi merealisasikan keuntungan dengan menjual ke trader ritel yang baru masuk karena membaca berita.'
          ],
          media: [
            {
              src: 'images/sketches/bab-14.svg',
              alt: 'Sketsa ekspektasi pasar Priced In dan pergeseran probabilitas FedWatch terhadap Bias',
              caption: 'Pergeseran ekspektasi pasar menggerakkan bias harian sebelum pengumuman resmi FOMC terjadi.'
            }
          ]
        },
        {
          number: '42.2',
          heading: 'CME FedWatch, Bond Market & Forward Guidance',
          paragraphs: [
            'Untuk membaca ekspektasi pasar secara objektif (tidak menebak-nebak), institusi memantau tiga indikator ekspektasi berikut:'
          ],
          bullets: [
            '**`Consensus Forecast` vs `Economic Surprise`:** Semakin lebar jarak antara angka aktual dan ekspektasi konsensus, semakin keras *repricing* yang terjadi pada `DXY` dan `XAU/USD`.',
            '**`CME FedWatch Tool`:** Alat publik yang menghitung probabilitas pasar berjangka (*Fed Funds Futures*) terhadap langkah The Fed pada rapat FOMC mendatang (misalnya peluang *Rate Cut* naik dari 45% menjadi 80% setelah rilis `CPI` lemah). Pergeseran persentase inilah yang menggerakkan *Yield* dan emas sebelum FOMC.',
            '**`Forward Guidance` & `Bond Market Expectations`:** Pasar obligasi (*US Treasury 2-Year & 10-Year*) dan petunjuk lisan pejabat The Fed mengenai arah suku bunga 3–6 bulan ke depan jauh lebih menentukan tren daripada keputusan hari ini.'
          ]
        },
        {
          number: '42.3',
          heading: 'Cara Membaca Pergeseran CME FedWatch dalam Rutinitas Harian',
          callout: {
            tone: 'tip',
            kicker: 'Deteksi Dini',
            body: 'Perhatikan perubahan probabilitas **CME FedWatch** setelah rilis `CPI` atau `NFP`—lonjakan peluang *Rate Cut* sering mendahului reli emas beberapa hari sebelumnya.'
          },
          paragraphs: [
            'Jika probabilitas pemangkasan suku bunga di *CME FedWatch* melonjak tajam setelah suatu data ekonomi meleset, berarti pasar sedang melakukan **Dovish Repricing**—dan itulah bahan bakar paling bersih untuk mencari setup **BUY** di area *Discount* pada chart ICT.',
            'Sebaliknya, jika pasar sudah terlalu yakin 95% akan terjadi Rate Cut namun pernyataan pejabat The Fed mendadak bernada hati-hati, bersiaplah menghadapi **Hawkish Repricing** yang memicu koreksi tajam pada emas.',
            'Perhatikan juga bagaimana **pasar obligasi (*Bond Market Expectations*)** sering bergerak lebih jujur daripada komentar analis di media. Imbal hasil obligasi AS bertenor 2 tahun (*US02Y*) sangat sensitif terhadap ekspektasi suku bunga The Fed dalam 6–12 bulan ke depan; jika *US02Y* mulai membentuk struktur *Lower High dan Lower Low*, itu petunjuk kuat pasar mulai yakin siklus pemangkasan bunga semakin dekat.',
            'Oleh karena itu, jangan pernah merasa terlambat hanya karena melihat berita utama terlihat sudah jelas. Selalu tanyakan: *"Apakah berita ini sudah Priced In selama dua minggu terakhir, atau benar-benar kejutan baru bagi CME FedWatch?"*',
            'Memahami perbedaan antara **konsensus yang sudah Priced In** dengan **Economic Surprise (kejutan baru)** akan menyelamatkanmu dari kebiasaan masuk posisi tepat saat tren besar hendak mengambil napas koreksi. Jika kejutan baru searah dengan struktur H1/M15, itulah momentum terbaik mengikuti *repricing* institusional menuju *Draw on Liquidity* berikutnya di Dealing Range tanpa perlu menebak-nebak isi pidato, sekaligus menghindari jebakan masuk di ujung gerakan yang sudah habis tenaganya. Gabungkan selalu pembacaan *CME FedWatch* dengan struktur harga aktual di chart M15 agar keputusan tetap objektif dan terukur pada setiap sesi trading aktif. Dengan begitu, kamu tidak pernah menjadi pihak terakhir yang membeli di puncak hanya karena berita terlihat bagus secara permukaan, melainkan selalu menunggu konfirmasi struktur dan likuiditas yang jelas. Ingat pula bahwa perbedaan kecil antara ekspektasi pasar dengan realisasi data (*Consensus vs Actual*) sering kali jauh lebih menentukan arah XAU/USD dalam 24 jam berikutnya dibandingkan angka absolut berita itu sendiri, karena algoritma pasar bekerja menilai kejutan terhadap ekspektasi yang telah terbentuk sebelumnya. Oleh sebab itu, selalu catat pergeseran probabilitas FedWatch setiap akhir pekan untuk membaca ke mana arus ekspektasi dana institusi bergerak sebelum sesi London dan New York dimulai.'
          ],
          exampleBox: {
            title: 'Contoh Priced In Menjelang Rapat FOMC',
            body: 'Dua minggu sebelum FOMC, CME FedWatch menunjukkan peluang Rate Cut 25 bps sudah 94% dan Gold sudah reli +$120. Saat pengumuman resmi benar-benar memotong 25 bps tanpa sinyal pemotongan lanjutan yang lebih agresif, Gold justru terkoreksi turun karena sudah Priced In.'
          }
        }
      ],
      keyTakeaways: [
        'Pasar bergerak mendahului pengumuman resmi (Priced In); kejutan selisih Actual vs Forecast adalah pemicu gerak utama.',
        'CME FedWatch Tool menunjukkan probabilitas pasar atas keputusan suku bunga The Fed berikutnya.',
        'Forward Guidance (arah kebijakan 3–6 bulan ke depan) lebih berpengaruh terhadap tren daripada keputusan suku bunga hari ini.'
      ],
      bridgeNext: 'Semua komponen fundamental sudah lengkap di tanganmu. Di bab penutup Bagian VII ini, kita akan menyatukan Bias Fundamental dengan peta eksekusi ICT XAU/USD langkah demi langkah.',
      quiz: [
        {
          question: 'Apa arti istilah "Priced In" dalam analisa fundamental pasar?',
          options: [
            'Harga sudah bergerak mencerminkan ekspektasi pasar jauh sebelum berita resmi dirilis',
            'Harga belum bisa bergerak karena broker offline',
            'Data ekonomi disembunyikan dari publik selamanya',
            'Harga emas dikunci tetap pada satu angka'
          ],
          answerIndex: 0,
          explanation: 'Pasar bersifat forward-looking sehingga ekspektasi konsensus sering sudah tercermin dalam harga sebelum pengumuman resmi.'
        },
        {
          question: 'Untuk memantau perubahan probabilitas pasar terhadap keputusan suku bunga The Fed berikutnya, alat apa yang digunakan trader makro?',
          options: [
            'CME FedWatch Tool',
            'Kalkulator Spread Cent',
            'Moving Average 5 di M1',
            'Jadwal libur akhir pekan'
          ],
          answerIndex: 0,
          explanation: 'CME FedWatch mengukur probabilitas tersirat pasar berjangka (Fed Funds Futures) atas kenaikan, tahan, atau pemangkasan suku bunga The Fed.'
        },
        {
          question: 'Mengapa ketika The Fed memangkas suku bunga sesuai perkiraan 95% pasar, XAU/USD kadang justru terkoreksi turun?',
          options: [
            'Karena pemangkasan itu sudah Priced In sehingga muncul aksi ambil untung (Sell the Fact) jika Forward Guidance tidak lebih Dovish',
            'Karena Rate Cut selalu berarti Dolar AS menguat selamanya',
            'Karena emas dilarang naik saat suku bunga turun',
            'Karena FOMC tidak memengaruhi obligasi'
          ],
          answerIndex: 0,
          explanation: 'Jika keputusan sesuai konsensus tanpa kejutan Dovish baru pada Forward Guidance, pelaku pasar sering merealisasikan profit.'
        },
        {
          question: 'Apa fokus utama pasar dalam "Forward Guidance" The Fed?',
          options: [
            'Petunjuk arah kebijakan suku bunga untuk beberapa bulan ke depan',
            'Warna dasi pembicara saat konferensi pers',
            'Data inflasi 10 tahun yang lalu',
            'Jam buka sesi Asia di Tokyo'
          ],
          answerIndex: 0,
          explanation: 'Forward Guidance memberi sinyal proyeksi arah kebijakan moneter ke depan yang menentukan pergeseran ekspektasi pasar.'
        }
      ]
    },
    {
      id: 'fund-integrasi-ict-xauusd',
      number: 43,
      levelId: 6,
      bookFormat: true,
      feynmanStyle: true,
      title: 'Praktik Terpadu: Menggabungkan Bias Fundamental dengan Peta ICT XAU/USD',
      subtitle: 'SOP lengkap menyusun Weekly Outlook, membaca reaksi DXY/Yield sebelum-saat-sesudah berita, dan mengeksekusinya di level presisi ICT.',
      readMinutes: 6,
      diagramId: 'daily-playbook-flow',
      diagramAfterSection: 1,
      summary: 'Fundamental menentukan bias USD dan Gold (apakah repricing Hawkish atau Dovish), sementara ICT menentukan titik eksekusi paling aman di Premium/Discount POI setelah volatilitas berita mereda.',
      bookSections: [
        {
          number: '43.1',
          heading: 'Workflow Mingguan: Dari Kalender Makro ke Chart ICT',
          calloutTop: {
            tone: 'info',
            kicker: 'Aturan Emas Eksekusi',
            body: '**Fundamental = Arah Angin (`Bias`).** **ICT = Pintu Masuk (`Timing & Level`).** Jangan pernah menabrak level Discount/Premium hanya karena emosi berita.'
          },
          paragraphs: [
            '**Weekly Fundamental Outlook adalah** kompas mingguan yang disusun di akhir pekan atau Senin pagi sebelum sesi London dibuka untuk memetakan arah angin makro. Cek tiga hal: berita merah AS apa saja yang jadwalnya rilis minggu ini (`CPI`, `PCE`, `NFP`, `FOMC`), bagaimana tren `DXY` serta `US10Y Yield`, dan bagaimana nada terbaru pejabat The Fed.',
            'Dari situ kamu langsung mendapatkan **Fundamental Bias USD & Gold**: apakah pasar sedang masuk fase *Hawkish Repricing* (USD cenderung kuat, waspadai tekanan turun Gold dari area Premium) atau *Dovish Repricing* (USD cenderung melemah, fokus cari peluang Buy Gold di area Discount).',
            'Ingat selalu aturan disiplin: **Fundamental tidak pernah menjadi alasan untuk entry di tengah Dealing Range (Equilibrium)**. Jika Fundamental bilang Bullish tapi harga sudah berada di puncak *Premium*, tetap sabar menunggu harga kembali turun menyapu *SSL* atau masuk *Discount POI*.'
          ],
          media: [
            {
              src: 'images/sketches/bab-36.svg',
              alt: 'Sketsa alur kerja terpadu Weekly Fundamental Outlook dan eksekusi ICT XAU/USD',
              caption: 'Menggabungkan kompas makro dengan level presisi ICT menghasilkan setup probabilitas tinggi.'
            }
          ]
        },
        {
          number: '43.2',
          heading: 'Protokol 3 Fase Saat Hari Rilis Berita Besar',
          paragraphs: [
            'Pada hari rilis berita berdampak tinggi, jalankan protokol tiga fase ini agar modal aman sekaligus siap menangkap pergerakan 100 pips:'
          ],
          bullets: [
            '**1. Sebelum Berita Rilis:** Aktifkan **News Lock** (hentikan entry baru 15–30 menit sebelum berita keluar). Tandai level `BSL` dan `SSL` terdekat di M15/H1 karena area tersebut paling sering disapu sebagai umpan.',
            '**2. Ketika Berita Dirilis:** Jangan buru-buru menekan tombol di detik ke-1. Amati angka **Actual vs Forecast** bersamaan dengan reaksi **DXY** dan **US10Y Yield**. Pastikan keduanya bergerak seragam dan bukan sekadar *spike* spread tipis.',
            '**3. Setelah Berita Dirilis (15–45 Menit Kemudian):** Bedakan mana **reaksi sesaat (*Judas Sweep*)** dan mana **perubahan tren nyata (`BOS/MSS` disertai Displacement)**. Setelah arah makro dan struktur M15 (`HH/HL` atau `LH/LL`) selaras, baru jemput retracement di **Discount/Premium POI (`FVG/OB`)** dengan SL struktural + napas spread `+$0.40–$0.50`.'
          ]
        },
        {
          number: '43.3',
          heading: 'Ringkasan Alur Kerja Harian Trader Mandiri',
          callout: {
            tone: 'info',
            kicker: 'Kombinasi Final',
            body: '**1. Cek Fundamental (SM News / Kalender / DXY)** → **2. Peta Dealing Range (`ERL ↔ IRL`) & Struktur (`HH/HL` vs `LH/LL`)** → **3. Eksekusi Presisi M5**.'
          },
          paragraphs: [
            'Dengan menyatukan Fundamental sebagai kompas arah dan ICT sebagai peta eksekusi, kamu tidak lagi trading secara buta berita maupun mengejar candle emosional. Setiap transaksi memiliki alasan logis yang terukur dari sisi ekonomi makro sekaligus presisi dari sisi likuiditas chart.',
            'Terakhir, catat setiap transaksi berita ke jurnal trading: apakah bias makro sesuai dengan hasil DXY/Yield, apakah News Lock dipatuhi, dan apakah SL sudah memperhitungkan napas spread akun cent (`+$0.40–$0.50`). Konsistensi disiplin inilah yang membedakan trader pro dari spekulan berita.',
            'Ingat pula hukum *Dealing Range* (`ERL ↔ IRL`): berita besar hanyalah bahan bakar yang mempercepat harga menyapu *External Range Liquidity* (`PDH/PDL`, `Asia High/Low`) atau mengisi *Internal Range Liquidity* (`FVG/OB`). Begitu berita mereda, algoritma tetap kembali tunduk pada hukum *Premium vs Discount* dan keseimbangan 50% *Equilibrium*.',
            'Dengan menggabungkan **kompas Fundamental Makro** (Bab 37–42) dan **peta presisi ICT** (Bab 07–36), kamu sekarang memiliki sistem analisis utuh yang tidak buta berita maupun serampangan mengejar candle berjalan.',
            'Jadikan kebiasaan sebelum membuka chart di sesi London pukul 15:00/16:00 WITA atau sesi New York pukul 20:00/21:00 WITA: periksa ringkasan berita makro hari ini, pastikan arah `DXY` dan `US10Y`, lalu buka peta **Dealing Range (`ERL ↔ IRL`)** dan tunggu harga menjemput zona ekstrem dengan konfirmasi M5. Disiplin kecil yang diulang setiap hari inilah kunci konsistensi jangka panjang di akun riil serta pembeda utama antara trader terencana dengan spekulan harian. Jangan pernah melanggar batas risiko harian maupun menggeser Stop Loss menjauh dari invalidasi struktural hanya karena berharap berita berbalik arah. Ketika fundamental dan teknikal ICT selaras, kamu cukup mengeksekusi rencana dengan tenang, memasang TP1/TP2 terukur, dan membiarkan probabilitas bekerja sesuai SOP yang sudah teruji di akun demo maupun cent secara konsisten dari minggu ke minggu tanpa tergoda FOMO.'
          ],
          exampleBox: {
            title: 'Contoh Eksekusi Terpadu CPI AS Pukul 21:30 WITA',
            body: 'Sebelum 21:30 WITA: News Lock aktif, BSL & SSL H1 ditandai. Pukul 21:30 WITA: Core CPI keluar lebih dingin dari forecast, DXY & US10Y anjlok. Pukul 21:45 WITA: Harga emas membentuk MSS Bullish M5 dan retest FVG Discount → Entry BUY dengan target 100 pips menuju BSL H1.'
          }
        }
      ],
      keyTakeaways: [
        'Susun Weekly Fundamental Outlook di awal minggu untuk menentukan apakah pasar berada di mode Hawkish atau Dovish Repricing.',
        'Patuhi protokol 3 fase (News Lock sebelum rilis -> pantau DXY/Yield saat rilis -> eksekusi struktur M15/M5 setelah stabil).',
        'Fundamental memberi kompas arah angin, tetapi eksekusi tetap wajib di Discount/Premium POI dengan SL terukur.'
      ],
      bridgeNext: 'Selamat! Kamu telah menuntaskan seluruh kurikulum Teknikal ICT sekaligus Fundamental Makro XAU/USD. Terapkan disiplin ini di Akun Demo/Cent dan catat setiap evaluasi di Jurnal Trading.',
      quiz: [
        {
          question: 'Bagaimana urutan kerja paling sehat dalam menggabungkan Fundamental dengan ICT Mapping?',
          options: [
            'Susun bias makro (USD/Yield/Berita) sebagai kompas arah, lalu tunggu level presisi ICT (Sweep -> MSS -> FVG/OB) untuk entry',
            'Entry tepat 1 detik sebelum berita CPI keluar tanpa Stop Loss',
            'Abaikan struktur M15/H1 sepenuhnya jika sudah baca berita',
            'Gunakan Fundamental hanya di akhir pekan saat pasar tutup'
          ],
          answerIndex: 0,
          explanation: 'Fundamental memberi konteks arah makro, sedangkan ICT menjaga disiplin lokasi entry (Premium/Discount) dan invalidasi SL.'
        },
        {
          question: 'Apa yang harus dilakukan 15–30 menit sebelum berita High-Impact AS (CPI/NFP/FOMC) dirilis?',
          options: [
            'Aktifkan News Lock, hindari entry baru, dan tandai BSL/SSL yang rawan disapu',
            'Buka posisi Buy dan Sell bersamaan dengan lot maksimal',
            'Hapus semua garis Dealing Range',
            'Pindah ke timeframe M1 untuk scalping cepat'
          ],
          answerIndex: 0,
          explanation: 'News Lock melindungi modal dari pelebaran spread, slippage, dan sapuan likuiditas dua arah saat detik-detik rilis berita.'
        },
        {
          question: 'Saat memverifikasi apakah reaksi pasca-berita benar-benar valid (bukan sekadar spike sesaat), dua instrumen apa yang paling membantu dicek bersama XAU/USD?',
          options: [
            'DXY (Indeks Dolar AS) dan US10Y Treasury Yield',
            'Saham properti lokal dan harga beras',
            'Jumlah komentar di media sosial',
            'Indikator warna candle saja di M1'
          ],
          answerIndex: 0,
          explanation: 'Konfirmasi sejalan dari DXY dan US10Y Yield menunjukkan bahwa pergerakan emas didukung repricing suku bunga/dolar yang nyata.'
        },
        {
          question: 'Jika hasil berita memicu Hawkish Repricing (USD & Yield menguat tajam) dan struktur M15 mencetak MSS Bearish, di mana area paling sehat mencari posisi Sell?',
          options: [
            'Di dasar Low setelah harga turun jauh 150 pips',
            'Menunggu harga retracement naik ke area Premium POI (FVG/OB) sesuai siklus ERL -> IRL',
            'Buy melawan arah di tengah Equilibrium',
            'Entry acak tanpa menghitung spread'
          ],
          answerIndex: 1,
          explanation: 'Mengikuti arah repricing makro dengan menunggu retracement ke Premium POI menjaga RR tetap sehat dan menghindari kejar harga di dasar.'
        }
      ]
    }
  ];

  return { LEVELS, LESSONS };
});
