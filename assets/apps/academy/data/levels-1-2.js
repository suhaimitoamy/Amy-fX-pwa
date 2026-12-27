/* Amy FX Academy — Bagian II & III Pembuka: Struktur Pasar, Liquidity & DOL (Bab 07–13)
 * Feynman & Visual Whiteboard Edition
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AmyAcademyPart1 = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  const LEVELS = [
    {
      "id": 1,
      "code": "Bagian II",
      "title": "Struktur Pasar & Peta Liquidity",
      "tagline": "Membaca struktur harga murni tanpa indikator, menyatukan H4/H1/M15/M5, membedakan BOS valid vs sweep palsu, Dealing Range, peta BSL/SSL, hingga Liquidity Sweep vs Liquidity Run."
    }
  ];

  const LESSONS = [
    {
      id: "struktur-pasar-dasar",
      number: 7,
      levelId: 1,
      bookFormat: true,
      feynmanStyle: true,
      title: "Market Structure Murni: Swing High/Low, Bullish, Bearish & Sideways",
      subtitle: "Mengubah grafik acak menjadi peta jelas: Swing High/Low 3-candle, Uptrend (HH-HL), Downtrend (LH-LL), dan Sideways.",
      readMinutes: 6,
      diagramId: "market-structure-basic",
      diagramAfterSection: 1,
      summary: "Market Structure adalah bahasa dasar pergerakan harga. Dengan aturan 3-candle Swing High/Low, kamu langsung tahu apakah pasar sedang mendaki, menukik, atau istirahat.",
      bookSections: [
        {
          "number": "7.1",
          "heading": "Mengapa Tren Itu Seperti Tangga, Bukan Garis Lurus?",
          "calloutTop": {
            "tone": "info",
            "kicker": "Aturan 3-Candle Fractal",
            "body": "Sebuah **Swing High** sah jika punya 1 lilin tengah paling tinggi diapit 1 lilin lebih rendah di kiri **dan** kanannya. **Swing Low** kebalikannya."
          },
          "paragraphs": [
            "**Market Structure (`Struktur Pasar`) adalah** bahasa asli pergerakan harga di grafik tanpa indikator. Harga tidak pernah naik atau turun membentuk garis lurus — ia selalu bergerak berirama maju dua langkah lalu istirahat satu langkah seperti orang menaiki tangga. Titik puncak dan lembah tangga itulah yang disebut **Swing High** dan **Swing Low**.",
            "Dengan memakai patokan objektif **3-Candle Fractal**, kamu berhenti menebak-nebak mana puncak penting dan mana riak kecil. Sebelum candle sebelah kanan selesai ditutup, Swing tersebut belum resmi terbentuk."
          ],
          "media": [
            {
              "src": "images/sketches/bab-07.svg",
              "alt": "Sketsa struktur pasar murni Bullish (HH-HL), Bearish (LH-LL), dan Konsolidasi",
              "caption": "Arah tren ditentukan oleh apakah puncak dan lembah baru mampu terus naik (Bullish) atau turun (Bearish)."
            }
          ]
        },
        {
          "number": "7.2",
          "heading": "Tiga Kondisi Pasar: Naik (Bullish), Turun (Bearish) & Tidur (Sideways)",
          "paragraphs": [
            "Setiap kali membuka grafik Gold di `H4`, `H1`, atau `M15`, pasar selalu berada di salah satu dari tiga kondisi ini:",
            "Selalu ingat analogi tangga: selama anak tangga bawah tidak dijebol turun saat koreksi, jalur paling aman adalah mencari peluang **BUY** mengikuti langkah naik berikutnya."
          ],
          "bullets": [
            "**Tren Naik (`Bullish` / `HH–HL`):** harga mencetak puncak lebih tinggi (**Higher High**) lalu koreksi tanpa menembus lembah sebelumnya (**Higher Low**). Cari **BUY** saja setelah koreksi!",
            "**Tren Turun (`Bearish` / `LH–LL`):** harga mencetak lembah lebih dalam (**Lower Low**) lalu memantul naik tanpa sanggup melewati puncak sebelumnya (**Lower High**). Cari **SELL** saja!",
            "**Konsolidasi (`Sideways`):** harga mondar-mandir datar di dalam kotak sempit (puncak sejajar, dasar sejajar). Jangan asal tebak arah di tengah kotak — tunggu salah satu dinding kotak ditembus atau disapu lebih dulu."
          ]
        },
        {
          "number": "7.3",
          "heading": "Strong Low vs Weak High: Mana yang Wajib Dijaga?",
          "paragraphs": [
            "Di dalam tren naik (`Bullish`), tidak semua titik punya kekuatan sama. Lembah (`HL`) yang berhasil melahirkan puncak baru (`HH`) disebut **`Strong Low`** — selama lantai `Strong Low` ini tidak dijebol oleh *Body Close*, tren naik masih sehat dan hidup.",
            "Sebaliknya, puncak di depan (`HH`) disebut **`Weak High`** karena tugasnya dalam tren naik memang untuk ditembus naik lagi. Begitu lantai `Strong Low` dijebol oleh candle bertenaga turun, di situlah tanda pertama arah tren mulai berubah."
          ],
          "exampleBox": {
            "title": "Contoh Membaca Tangga Gold (`XAU/USD` H1)",
            "rows": [
              {
                "label": "1. Kaki Awal",
                "detail": "Harga naik dari `2.640` ke `2.655`, lalu turun koreksi berhenti di **`2.648`** (`HL` / `Strong Low`)."
              },
              {
                "label": "2. Puncak Baru & Batas Salah",
                "detail": "Harga melesat menembus `2.655` menuju `2.665` (`HH`). Selama harga tidak menutup Body di bawah **`2.648`**, tren tetap **Bullish**."
              }
            ]
          }
        },
        {
          "number": "7.4",
          "heading": "Hierarki Kekuatan Swing Asli ICT: STH, ITH & LTH",
          "paragraphs": [
            "Supaya tidak semua puncak kecil kamu anggap sama pentingnya, ICT membagi kekuatan ayunan menjadi tiga tingkat: **Short-Term High/Low (`STH/STL`)** untuk ayunan 3-candle biasa, **Intermediate-Term High/Low (`ITH/ITL`)** untuk ayunan yang lahir setelah harga menyapu likuiditas atau memantul dari `FVG/OB`, dan **Long-Term High/Low (`LTH/LTL`)** untuk titik ekstrem utama di `H4/Daily`.",
            "Di dalam tren naik yang sehat, titik **`ITL`** (*Higher Low* utama yang barusan menyapu likuiditas bawah lalu mencetak puncak baru) adalah benteng pertahanan terkuat (**Strong Low**). Selama lantai `ITL` itu belum dijebol *Body Close*, tren besar belum berakhir."
          ]
        }
      ],
      keyTakeaways: [
        "Gunakan aturan objektif **3-Candle Fractal** (kiri-tengah-kanan) untuk menandai Swing High dan Swing Low.",
        "**Bullish** = `HH + HL` (cari Buy di koreksi); **Bearish** = `LH + LL` (cari Sell di pantulan).",
        "Pantau **Strong Low** di tren naik (dan **Strong High** di tren turun) sebagai batas apakah tren masih sehat atau mulai patah.",
        "Saat pasar **Sideways**, tahan tangan sampai ujung kotak disapu atau ditembus."
      ],
      bridgeNext: "Kamu sekarang bisa membaca struktur satu timeframe dengan rapi. Masalahnya, di layar nyata sering muncul kejadian membingungkan: **di H1 kelihatan naik, tapi pas buka M5 malah turun!** Bagaimana menyatukannya? Lanjut ke **Bab 08: Multi-Timeframe (Top-Down) Tanpa Bingung**.",
      conceptBlocks: [
        {
          "heading": "Market Structure Murni & 3-Candle Fractal",
          "paragraphs": [
            "Swing High/Low tervalidasi oleh 3 candle berurutan. Tren Bullish dijaga Strong Low (HH/HL); Bearish dijaga Strong High (LH/LL)."
          ]
        }
      ],
      mappingSteps: [
        "Tandai semua 3-Candle Swing High dan Swing Low terbaru di H1/M15.",
        "Identifikasi apakah rangkaian membentuk HH/HL (Bullish), LH/LL (Bearish), atau kotak datar (Sideways).",
        "Garis bawahi `Strong Low` terakhir pada tren naik sebagai batas invalidasi tren."
      ],
      decisionTree: [
        {
          "condition": "Tren Bullish H1 (2.640 → 2.655 → HL 2.648 → HH 2.665), harga sekarang turun ke 2.652.",
          "action": "Penurunan ini baru koreksi sehat di atas Strong Low `2.648` — jangan panik Sell, bersiap cari Buy."
        },
        {
          "condition": "Candle H1 menutup Body penuh di bawah Strong Low 2.648.",
          "action": "Struktur naik mulai patah; hentikan rencana Buy dulu dan tunggu struktur baru terbentuk."
        }
      ],
      failedCase: {
        "title": "Mengira Koreksi Di Tengah Tren Naik Sudah Berubah Jadi Tren Turun",
        "context": "Di tren naik 2.640 → 2.655 (Strong Low di 2.648), trader langsung SELL saat harga turun tipis ke 2.651.",
        "whyFailed": "Strong Low 2.648 belum ditembus sama sekali; harga memantul kuat dari 2.650 menuju 2.665 dan menabrak SL penjual."
      },
      validRules: [
        "Selalu tunggu candle kanan selesai untuk memvalidasi Swing High/Low.",
        "Ikuti arah Strong Low/High di timeframe utama."
      ],
      invalidRules: [
        "Melawan tren utama saat koreksi belum menembus batas Strong Low/High.",
        "Memaksakan garis miring tren tanpa melihat HH/HL atau LH/LL."
      ],
      xauScenario: {
        "context": "Gold naik dari 2.640 ke 2.655, koreksi ke 2.648, lalu menembus 2.655.",
        "steps": [
          "Tandai 2.648 sebagai Strong Low (HL).",
          "Cari setup BUY saat koreksi lanjutan tetap bertahan di atas 2.648 menuju target di atas 2.655."
        ]
      },
      goldenRules: [
        "Jangan tebak kapan tren habis — ikuti terus arah tangga sampai Strong Low atau Strong High benar-benar dijebol Body Close."
      ],
      practiceCta: {
        "label": "Latih Baca Struktur di Simulator 100 Kasus",
        "description": "Uji ketepatan membedakan tren naik, tren turun, dan konsolidasi pada chart latihan XAU/USD.",
        "href": "trading-practice/index.html"
      },
      quiz: [
        {
          "question": "Menurut aturan objektif **3-Candle Fractal**, kapan sebuah **Swing High** dinyatakan sah?",
          "options": [
            "Saat candle tengah baru naik panjang meski candle ke-3 belum tutup",
            "**Saat candle tengah memiliki High lebih tinggi daripada candle kiri & kanannya, dan candle ke-3 sudah selesai Close**",
            "Saat harga menembus garis EMA 50",
            "Setiap ada 1 candle merah kecil di timeframe M1"
          ],
          "answerIndex": 1,
          "explanation": "Konfirmasi 3-Candle Fractal mewajibkan candle tengah mencetak puncak tertinggi dan candle ke-3 telah selesai ditutup."
        },
        {
          "question": "Pada struktur tren naik Gold (`2.640 → 2.655 → pullback 2.646 → Body Close 2.662`), titik harga **`2.646`** berfungsi sebagai apa?",
          "options": [
            "Weak Low yang pasti segera ditembus turun",
            "**Strong Low** — titik lembah asal dorongan yang menembus puncak `2.655` dan menjadi **batas invalidasi tren Bullish**",
            "Area Consolidation akhir pekan",
            "Batas Spread Rollover"
          ],
          "answerIndex": 1,
          "explanation": "Karena dorongan beli dari 2.646 berhasil menembus High 2.655, titik 2.646 menjadi Strong Low pelindung tren naik."
        },
        {
          "question": "Dalam struktur **Bullish (`HH–HL`)**, mengapa puncak tertinggi terbaru (`HH`) justru disebut **Weak High**?",
          "options": [
            "Karena harganya akan jatuh ke nol",
            "Karena dalam arus Bullish yang masih menjaga Strong Low-nya, puncak `HH` tersebut **berprobabilitas tinggi untuk ditembus lagi ke atas** setelah fase pullback selesai",
            "Karena candle puncaknya selalu kecil",
            "Karena tidak boleh dipakai sebagai target Take Profit"
          ],
          "answerIndex": 1,
          "explanation": "Weak High menunjukkan titik puncak yang tidak menahan kelanjutan tren utama dan menjadi target gelombang dorong berikutnya."
        },
        {
          "question": "Kapan sebuah tren Bullish mulai menunjukkan sinyal perubahan arah nyata (**Market Structure Shift / MSS**)?",
          "options": [
            "Saat baru muncul 1 candle merah kecil di tengah range",
            "Saat harga **gagal menembus Weak High** lalu mendorong turun **menembus `Strong Low` dengan `Body Close` tegas**",
            "Saat Asia Range bergerak mendatar `$5`",
            "Saat timeframe M1 membuat Wick pendek"
          ],
          "answerIndex": 1,
          "explanation": "Selama Strong Low bertahan, penurunan hanyalah pullback; perubahan arah terjadi ketika Strong Low tertembus tegas oleh Body Close."
        },
        {
          "question": "Jika harga XAU/USD bergerak bolak-balik datar di antara `2.646` dan `2.654` tanpa mencetak `HH` maupun `LL` baru, keputusan disiplin apa yang harus diambil?",
          "options": [
            "Buka posisi BUY dan SELL bergantian tepat di tengah range `2.650`",
            "Klasifikasikan sebagai **Consolidation (Sideways)** — **hindari entry di tengah range** sampai terjadi Sweep ekstrem atau breakout Body Close keluar range",
            "Gunakan Lot `3×` lebih besar agar cepat profit",
            "Turun ke M1 untuk menebak puncak dan dasar setiap 3 menit"
          ],
          "answerIndex": 1,
          "explanation": "Tengah range Consolidation berisi pergerakan dua arah tak menentu dengan rasio R:R buruk; tunggu Sweep batas luar atau tembusan jelas."
        }
      ]
    },

    {
      id: "multi-timeframe-h1-m15-m5",
      number: 8,
      levelId: 1,
      bookFormat: true,
      feynmanStyle: true,
      title: "Multi-Timeframe (Top-Down): Menyatukan H4/H1, M15, dan M5 Tanpa Konflik",
      subtitle: "Cara menyatukan H4/H1, M15, dan M5 memakai logika Hutan → Kebun → Pohon agar tidak pernah bingung saat timeframe kecil berlawanan.",
      readMinutes: 6,
      diagramId: "mtf-alignment",
      diagramAfterSection: 1,
      summary: "Timeframe besar (H4/H1) menentukan arah kompas; M15 menandai zona tunggu; M5 menjadi pelatuk sniper. Jangan gunakan timeframe kecil untuk melawan arah timeframe besar.",
      bookSections: [
        {
          "number": "8.1",
          "heading": "Analogi Hutan dan Pohon: Kenapa H1 Naik tapi M5 Turun?",
          "calloutTop": {
            "tone": "info",
            "kicker": "Aturan Mutlak Top-Down",
            "body": "Timeframe **kecil (`M5`)** cuma bagian kecil di dalam **timeframe besar (`H1/H4`)**. Saat `H1` naik lalu `M5` kelihatan turun, itu artinya `H1` sedang istirahat koreksi!"
          },
          "paragraphs": [
            "**Analisis Multi-Timeframe (`Top-Down`) adalah** cara membaca grafik berurutan dari kerangka waktu besar (`H4/H1`) turun ke kecil (`M15/M5`) agar semua keputusan entry searah dengan arus utama pasar.",
            "Pemula yang cuma buka `M5` langsung panik klik SELL mengira dunia mau runtuh, lalu tergilas saat tren besar `H1` kembali melesat naik. **Hukum Corong**: arah ditetapkan dari atas (`H4/H1`), lokasi beli/jual disiapkan di tengah (`M15`), dan eksekusi dilakukan di bawah (`M5`)."
          ],
          "media": [
            {
              "src": "images/sketches/bab-08.svg",
              "alt": "Sketsa corong Top-Down Multi-Timeframe H4/H1 ke M15 lalu M5",
              "caption": "Pakai H4/H1 sebagai kompas, M15 sebagai zona tunggu murah, dan M5 sebagai tombol konfirmasi balik searah."
            }
          ]
        },
        {
          "number": "8.2",
          "heading": "Alur Praktis 3 Layar Setiap Pagi & Sesi Sore",
          "paragraphs": [
            "Agar kepala tidak pecah kebanyakan ganti-ganti timeframe, cukup gunakan **3 layar tetap** ini dengan pembagian tugas yang tegas:",
            "Dengan memisahkan peran ketiga layar tersebut, kamu tidak akan pernah lagi ketakutan melihat koreksi kecil `M5` atau FOMO mengejar harga yang sudah melesat terlalu jauh dari zona diskon."
          ],
          "numbered": [
            "**Layar 1 — `H4 / H1` (Kompas & Target):** Cek apakah struktur besar lagi naik atau turun, dan tandai ke `PDH/PDL` atau `FVG` mana harga sedang berjalan.",
            "**Layar 2 — `M15` (Peta Zona Tunggu):** Lihat di mana area murah (*Discount*) kalau `H1` naik, atau area mahal (*Premium*) kalau `H1` turun. Di sini kamu duduk menunggu dengan tenang.",
            "**Layar 3 — `M5` (Pelatuk Sniper):** Begitu harga masuk ke kotak tunggu `M15`, turunkan layar ke `M5`. Tunggu struktur `M5` yang tadinya turun koreksi berbalik mematahkan ke atas (**MSS**) — baru tekan BUY!"
          ]
        },
        {
          "number": "8.3",
          "heading": "Matriks Keputusan Saat Terjadi Konflik Timeframe",
          "paragraphs": [
            "Lihat panduan cepat saat `H1`, `M15`, dan `M5` tampak bertolak belakang:"
          ],
          "table": {
            "caption": "Cara Menyikapi Perbedaan Arah Antar-Layar",
            "headers": [
              "Kondisi Layar",
              "Artinya di Chart",
              "Tindakan Cerdas"
            ],
            "rows": [
              [
                "`H1` Naik · `M15` Naik · `M5` Naik",
                "Harga sudah kencang lari (**Overextended**)",
                "**Tunggu** — jangan FOMO kejar harga di pucuk, tunggu koreksi!"
              ],
              [
                "`H1` Naik · `M15` Turun · `M5` Turun",
                "`H1` lagi **mundur koreksi** menuju zona murah",
                "**Siap-siap!** Pantau `M15` sampai menyentuh FVG/OB lalu tunggu `M5` belok naik"
              ],
              [
                "`H1` Naik · `M15` Masuk Zone · `M5` Berbalik Naik",
                "**Selaras penuh (A+ Setup)**",
                "**Eksekusi BUY** dengan SL ketat di balik ekor M5/M15 menuju target `H1`"
              ]
            ]
          }
        },
        {
          "number": "8.4",
          "heading": "Contoh Nyata Top-Down di Sesi London Gold (`XAU/USD`)",
          "paragraphs": [
            "Bayangkan pukul `15:00 WITA` (`14:00 WIB`): di chart **`H4` dan `H1`**, struktur jelas menanjak (**Bullish**) menuju puncak `PDH 2.675`. Namun saat kamu klik tab **`M15`**, terlihat 4 candle merah berturut-turut turun dari `2.662` ke `2.652`.",
            "Apakah tren berubah jadi turun? **TIDAK!** Saat kamu cek `H1`, angka `2.652` itu ternyata persis berada di atas `Bullish FVG H1` (*zona diskon*). Kamu duduk tenang menunggu di `M15`, lalu saat harga menyentuh `2.652` dan `M5` mencetak dorongan naik mematahkan ayunan kecilnya (`MSS`), barulah kamu klik **BUY** dengan SL hemat `$4` untuk mengejar target `H1` di `2.675`!"
          ],
          "callout": {
            "tone": "tip",
            "title": "Rumus Anti-Bingung 5 Detik",
            "body": "Kapan pun layar `M5` terasa bising dan bikin ragu, langsung klik **`H1`** atau **`H4`**. Gambaran besarnya akan menenangkan keputusanmu."
          }
        }
      ],
      keyTakeaways: [
        "Gunakan urutan **H4/H1 (Kompas) → M15 (Zona Tunggu) → M5 (Pelatuk)** — jangan dibalik!",
        "Ketika `M5` berlawanan arah dengan `H1`, hampir selalu itu cuma **gelombang koreksi** dari `H1`, bukan pergantian tren dunia.",
        "Tunggu momen emas saat semua selaras: `H1` naik + harga di zona murah `M15` + `M5` baru saja belok naik.",
        "Kalau bingung melihat `M5` yang kacau, **zoom out ke `H1/H4`** — dalam 5 detik pikiranmu langsung jernih lagi."
      ],
      bridgeNext: "Sekarang kamu tahu cara menyelaraskan tiga layar. Namun di layar `M15/M5` nanti, jebakan paling sering adalah melihat garis puncak ditembus lalu langsung klik ikut — padahal itu cuma **Breakout Palsu**. Lanjut ke **Bab 09: BOS Valid vs Liquidity Sweep**.",
      conceptBlocks: [
        {
          "heading": "Top-Down Analysis H4/H1 → M15 → M5",
          "paragraphs": [
            "Timeframe besar memberi arah dan target, M15 memberi zona tunggu murah/mahal, M5 memberi konfirmasi pembalikan arah untuk SL ketat."
          ]
        }
      ],
      mappingSteps: [
        "Buka `H4/H1` dulu untuk menetapkan bias arah & target likuiditas utama.",
        "Turun ke `M15` untuk menandai area koreksi (`FVG/OB`) tempat kita duduk menunggu.",
        "Begitu harga menyentuh zona `M15`, buka `M5` untuk mencari pergeseran arah (`MSS`) searah `H1`."
      ],
      decisionTree: [
        {
          "condition": "H1 Bullish kuat, M15 dan M5 sedang bergerak turun mendekati FVG H1.",
          "action": "**JANGAN SELL melawan H1** — tunggu harga masuk FVG H1 lalu cari pembalikan naik di M5."
        },
        {
          "condition": "Kamu kebingungan karena chart M5 naik-turun cepat tak beraturan.",
          "action": "**Zoom out kembali ke H1/H4** untuk mengembalikan konteks besar dan hapus gangguan *noise*."
        }
      ],
      failedCase: {
        "title": "Counter-Trend Melawan H1 Hanya Karena M5 Merah",
        "context": "H1 sedang reli Bullish menembus resistance; trader melihat dua candle merah turun di M5 lalu nekat SELL di tengah jalan.",
        "whyFailed": "Turunnya M5 ternyata cuma koreksi $4 mengambil napas sebelum H1 melanjutkan ekspansi naik $20."
      },
      validRules: [
        "Selalu tarik arah dari H4/H1 sebelum melihat M5.",
        "Eksekusi saat M5 berbalik kembali searah dengan H1 dari zona M15."
      ],
      invalidRules: [
        "Membuka posisi counter-trend di M5 tanpa konfirmasi batas HTF.",
        "FOMO mengejar harga ketika H1/M15/M5 sudah naik jauh."
      ],
      xauScenario: {
        "context": "H1 Bullish menuju PDH 2.675. Harga koreksi di M15 turun ke area 2.652 (FVG H1), lalu M5 berbalik mematahkan struktur ke atas.",
        "steps": [
          "Kenali penurunan M15 sebagai diskon sehat.",
          "Eksekusi BUY dari konfirmasi M5 di 2.653 menuju target H1 2.675."
        ]
      },
      goldenRules: [
        "H4/H1 yang menentukan ke mana perahu berlayar — M5 cuma bertugas mencari titik loncat paling hemat risiko."
      ],
      practiceCta: {
        "label": "Bandingkan H1, M15 & M5 di Cockpit Mapping",
        "description": "Amati bagaimana panel 3-TF (H1, M15, M5) menyelaraskan arah Gold secara real-time.",
        "href": "../mapping/index.html"
      },
      quiz: [
        {
          "question": "Mengapa penurunan koreksi `$22` di chart `H1` yang masih Bullish sering menjebak trader pemula membuka **SELL**?",
          "options": [
            "Karena broker menonaktifkan chart H1 saat malam",
            "Karena **sifat fraktal market**: fase *pullback* 2 jam di H1 tampil sebagai **tren turun rapi (`LH–LL`) sepanjang 24 candle di layar M5**",
            "Karena M5 lebih menentukan arah harian daripada H1",
            "Karena Gold tidak pernah melakukan pullback"
          ],
          "answerIndex": 1,
          "explanation": "Satu kaki pullback pada timeframe besar selalu tersusun dari tren mini di timeframe kecil; tanpa cek HTF, trader M5 mudah menjual di dasar koreksi."
        },
        {
          "question": "Dalam protokol 3-layar Top-Down (`H4/H1 → M15 → M5`), apa tugas spesifik timeframe **`M5`**?",
          "options": [
            "Menentukan target bulanan dan kuartalan",
            "Memantau reaksi harga ketika sudah menyentuh **POI `M15/H1`** serta **konfirmasi MSS searah arus utama** agar jarak SL tetap ketat",
            "Menggantikan seluruh pembacaan D1/H4/H1",
            "Mengatur jadwal pergantian DST"
          ],
          "answerIndex": 1,
          "explanation": "H4/H1 menetapkan Bias & DOL, M15 membingkai Dealing Range & POI, sedangkan M5 mengeksekusi pemicu secara presisi."
        },
        {
          "question": "Layar menunjukkan **`H1` Bullish** dan **`M15` Bullish**, sementara **`M5` sedang turun** menuju kotak POI Discount `M15`. Apa keputusan tepat?",
          "options": [
            "Langsung tekan SELL agresif di M5 sebelum harga menyentuh POI",
            "**SIAGA / TUNGGU:** Biarkan M5 menuntaskan pullback hingga menyentuh POI M15, lalu **BUY** saat M5 kembali mencetak MSS Bullish (selaras `3/3`)",
            "Tutup aplikasi dan hapus akun",
            "Pasang Buy Stop dan Sell Stop di angka yang sama"
          ],
          "answerIndex": 1,
          "explanation": "Gerak turun M5 di dalam H1/M15 Bullish adalah diskon harga; menunggu M5 berbalik searah memberi peluang probabilitas tertinggi."
        },
        {
          "question": "Mengapa entry *counter-trend* di `M5` melawan arah `H1` memiliki tingkat bahaya tinggi di `XAU/USD`?",
          "options": [
            "Karena spread BUY dan SELL berbeda `100×` lipat",
            "Karena saat **Order Flow** utama `H1` kembali masuk dari zona Demand/Supply HTF, satu candle Gold M5 dapat melompat **`$8–$15` dalam menit** dan langsung menembus SL",
            "Karena MT5 menolak order melawan tren",
            "Karena posisi counter-trend bebas dari Stop Loss"
          ],
          "answerIndex": 1,
          "explanation": "Volatilitas XAU/USD membuat impuls HTF bergerak sangat cepat melindas order LTF yang melawan arus utama."
        },
        {
          "question": "Apa tindakan paling efektif saat kamu menatap layar `M5` lalu mendadak bingung menentukan apakah harga sedang naik atau turun?",
          "options": [
            "Turun lebih dalam ke grafik `15 detik`",
            "Lakukan **Reset Top-Down**: naik kembali ke `H1/D1`, cek posisi terhadap PDH/PDL dan Strong Point, lalu turun ke `M15` menandai POI jelas",
            "Tambahkan 4 indikator Stochastic dan Bollinger Bands",
            "Langsung klik Market BUY dengan lot minimal"
          ],
          "answerIndex": 1,
          "explanation": "Kebingungan selalu bersumber dari terlalu sempitnya sudut pandang LTF; naik kembali ke H1 langsung memulihkan kejelasan struktur."
        }
      ]
    },

    {
      id: "bos-valid-vs-sweep-palsu",
      number: 9,
      levelId: 1,
      bookFormat: true,
      feynmanStyle: true,
      title: "Break of Structure (BOS) Valid vs Liquidity Sweep (Breakout Palsu)",
      subtitle: "Mengerti perbedaan kritis antara penembusan struktur beneran (BOS Valid) dan aksi nyolek Stop Loss yang langsung berbalik (Liquidity Sweep).",
      readMinutes: 6,
      diagramId: "bos-vs-sweep",
      diagramAfterSection: 1,
      summary: "Sama-sama menembus garis puncak/lembah, tapi BOS Valid ditutup penuh oleh Body candle bertenaga untuk lanjut arah, sedangkan Liquidity Sweep cuma mencolek memakai Wick lalu berbalik keras.",
      bookSections: [
        {
          "number": "9.1",
          "heading": "Kenapa Sering Banget Kena Jebakan Breakout Palsu?",
          "calloutTop": {
            "tone": "info",
            "kicker": "Pembeda Kunci dalam Satu Kalimat",
            "body": "**BOS Valid** = candle **TUTUP BODY** kokoh di luar garis + dorongan kuat. **Liquidity Sweep** = hanya **EKOR (`Wick`)** yang menembus lalu ditarik pulang!"
          },
          "paragraphs": [
            "**BOS (`Break of Structure`) adalah** penembusan struktur yang menunjukkan tren siap berlanjut karena candle ditutup kokoh melewati batas lama, sedangkan **Liquidity Sweep adalah** penusukan singkat memakai ekor (*wick*) untuk menyedot Stop Loss sebelum berbalik arah.",
            "Pada **Bullish BOS**, pasar benar-benar punya niat melanjutkan perjalanan naik setelah mencetak *Higher High* (`HH`) yang sah. Pada **Liquidity Sweep**, algoritma pasar sengaja menyenggol sebentar puncak lama hanya untuk memanen tumpukan *Stop Loss* penjual dan *Buy Stop* pemula — lalu setelah bensin penuh, harga balik arah!"
          ],
          "media": [
            {
              "src": "images/sketches/bab-09.svg",
              "alt": "Sketsa perbandingan BOS Valid (Body Close penuh + lanjut arah) vs Liquidity Sweep (Wick penusuk + balik masuk)",
              "caption": "Kiri: candle tutup penuh melewati garis dengan tenaga kuat (BOS Valid). Kanan: cuma mencolek area BSL dengan wick lalu dibanting kembali ke bawah (Sweep)."
            }
          ]
        },
        {
          "number": "9.2",
          "heading": "3 Ciri Mutlak BOS Valid vs Tanda Bahaya Sweep",
          "paragraphs": [
            "Jangan menebak saat candle masih berjalan. Tunggu lilinnya tutup dan ukur memakai daftar banding ini:"
          ],
          "table": {
            "caption": "BOS Valid vs Liquidity Sweep dalam 5 Detik",
            "headers": [
              "Titik Cek",
              "BOS Valid (Lanjut Arah)",
              "Liquidity Sweep (Awas Berbalik!)"
            ],
            "rows": [
              [
                "**Bentuk Penutupan (`Close`)**",
                "**Body penuh** menutup tegas melewati garis struktur",
                "Cuma **Wick (`ekor`)** menembus atau body ditutup **kembali di dalam**"
              ],
              [
                "**Tenaga Dorongan**",
                "Candle besar bertenaga meninggalkan celah (`FVG` / *Displacement*)",
                "Sering muncul buntut panjang (*rejection*) tanpa penerus"
              ],
              [
                "**Lokasi Kejadian**",
                "Terjadi di tengah perjalanan tren searah `H4/H1`",
                "Terjadi persis menabrak **`PDH/PDL`**, `Asia High/Low`, atau `EQH/EQL`"
              ]
            ]
          }
        },
        {
          "number": "9.3",
          "heading": "Cara Aman Menggabungkan Keduanya di Chart Gold",
          "paragraphs": [
            "Setelah tahu perbedaannya, cara trading kamu berubah 180 derajat — **berhenti mengejar garis tembus di ujung lilin!**",
            "Kalau terkonfirmasi **BOS Valid** naik (Body tutup tebal di atas puncak + meninggalkan celah `FVG`), **tunggu harga mundur koreksi** ke `FVG` atau area diskon sebelum masuk BUY. Sebaliknya, kalau yang terlihat cuma **Sweep** (ekor menusuk `PDH` lalu dibanting tutup balik di dalam + struktur kecil `M5` patah turun), itulah peluang emas **Reversal SELL**!"
          ],
          "exampleBox": {
            "title": "Contoh Nyata di Swing High M15 `2.660,00`",
            "rows": [
              {
                "label": "Skenario A — BOS Valid",
                "detail": "Candle `15:15` dibuka di `2.656`, mendorong kencang dan **Close penuh di `2.664,50`** meninggalkan FVG di `2.659–2.661` → **Tunggu pullback ke `2.660`** untuk BUY!"
              },
              {
                "label": "Skenario B — Sweep Jebakan",
                "detail": "Candle `15:15` naik ke `2.663,20`, tapi sebelum tutup dibanting turun dan **Close di `2.658,40`** (menyisakan Wick atas `$4,80`) → **Jangan Buy**, pantau M5 untuk potensi reversal SELL!"
              }
            ]
          },
          "paragraphsAfter": [
            "Latih matamu membaca penutupan candle `H1` dan `M15` pada titik-titik penting `PDH/PDL` — dalam beberapa minggu kamu akan kaget betapa seringnya *breakout* yang dikejar orang lain sebenarnya adalah `Sweep`."
          ]
        },
        {
          "number": "9.4",
          "heading": "Jangan Tertukar: BOS vs Sweep vs MSS",
          "paragraphs": [
            "Banyak pemula menyamakan semua penembusan garis dengan kata `BOS`. Padahal dalam metode ICT, ada tiga istilah dengan arti yang sangat berbeda:",
            "**Sweep** adalah penusukan mengambil likuiditas tanpa penutupan body yang bertahan; **MSS (`Market Structure Shift`)** adalah penembusan pertama yang **membalikkan arah** struktur setelah terjadi Sweep; sedangkan **BOS** adalah penembusan lanjutan **searah tren** yang sedang berjalan. Urutan emasnya di chart selalu berjalan seperti ini: *Sweep dulu → baru muncul MSS → lalu konfirmasi FVG untuk entry!*."
          ]
        }
      ],
      keyTakeaways: [
        "**BOS Valid** menandai kelanjutan tren (wajib **Body Close penuh** + tenaga dorong); **Liquidity Sweep** menandai perburuan SL untuk berbalik.",
        "Jangan pernah menilai penembusan saat candle masih bergerak aktif — **tunggu Close resmi**.",
        "Waspadai penembusan tipis persis di area `PDH/PDL` atau *Resistance* besar karena sangat rawan *Sweep* (`Delayed Sweep` bila terjadi 2 candle M15 berturut-turut).",
        "Baik pasca-BOS maupun pasca-Sweep, **tunggu koreksi ke area FVG/OB** sebelum masuk posisi."
      ],
      bridgeNext: "Setelah bisa membedakan BOS Valid dan Sweep Palsu, sekarang saatnya memperbesar sudut pandang melihat \"lapangan main\" tempat semua transaksi ini berlangsung: batas luar (**ERL**) dan celah dalam (**IRL**). Lanjut ke **Bab 10: Dealing Range, IRL & ERL**.",
      conceptBlocks: [
        {
          "heading": "BOS Valid vs Liquidity Sweep",
          "paragraphs": [
            "BOS Valid menembus struktur dengan Body Close penuh + Displacement. Liquidity Sweep hanya menusuk memakai Wick lalu berbalik mengambil SL."
          ]
        }
      ],
      mappingSteps: [
        "Tandai garis Swing High/Low kunci dan cek apakah berada di level PDH/PDL/EQH.",
        "Tunggu Candle Close resmi: Body penuh di luar = potensi BOS; Wick menusuk lalu tutup balik ke dalam = Sweep.",
        "Jika BOS Valid, tunggu pullback ke area Discount/FVG; jika Sweep, turun ke LTF cari patah struktur (MSS) untuk reversal."
      ],
      decisionTree: [
        {
          "condition": "Candle M15 menembus Swing High `2.660` tetapi saat close menyisakan Wick atas `$4` dan Body di `2.658`.",
          "action": "Ini **Liquidity Sweep**, bukan BOS — batalkan niat Buy dan pantau sinyal reversal di M5."
        },
        {
          "condition": "Candle M15 tutup Body kokoh di atas `2.664` meninggalkan FVG, tetapi langsung di depan menabrak OB Daily.",
          "action": "Hati-hati risiko penolakan HTF — jangan asal kejar Buy sebelum reaksi di OB Daily jelas."
        }
      ],
      failedCase: {
        "title": "FOMO Buy Breakout di Atas Resistance",
        "context": "Candle sempat melonjak menembus garis `2.660` pada menit ke-8, trader langsung klik Buy tanpa menunggu penutupan candle.",
        "whyFailed": "Di akhir menit ke-15 candle dibanting turun tutup di `2.658` meninggalkan Wick panjang — Sweep menyapu semua Buy Stop di puncak."
      },
      validRules: [
        "Wajib Body Close penuh melewati struktur untuk BOS Valid.",
        "Tunggu pullback ke FVG setelah BOS alih-alih mengejar ujung candle."
      ],
      invalidRules: [
        "Menganggap Wick penusuk sebagai BOS yang sah.",
        "Buy breakout tepat di depan Resistance H4/Daily."
      ],
      xauScenario: {
        "context": "Swing High M15 di `2.660,00`.",
        "steps": [
          "Jika close penuh di `2.664,50` + FVG → tandai BOS Valid dan pasang Buy Limit saat retrace ke FVG `2.660`.",
          "Jika cuma menyapu ke `2.663` lalu tutup di `2.658,40` → baca sebagai Sweep BSL."
        ]
      },
      goldenRules: [
        "Candle yang cuma menjulurkan ekor melewati garis bukan menembus tembok — ia hanya sedang menyedot bensin Stop Loss."
      ],
      practiceCta: {
        "label": "Uji Mata: BOS Valid vs Sweep di Latihan Kasus",
        "description": "Latih ketepatan membedakan Body Close BOS dan Wick Sweep pada skenario chart Gold nyata.",
        "href": "trading-practice/index.html"
      },
      quiz: [
        {
          "question": "Apa syarat utama agar penembusan Swing High diakui secara objektif sebagai **Break of Structure (`BOS`) Valid**?",
          "options": [
            "Cukup ujung **Wick** menyentuh `$0,50` di atas Swing High",
            "**Body candle menutup penuh (`Body Close`)** melewati Swing High setelah candle selesai, didukung **Displacement**",
            "Harga bergerak cepat pada menit ke-3 meski candle belum tutup",
            "Indikator RSI menembus angka 70"
          ],
          "answerIndex": 1,
          "explanation": "BOS Valid mensyaratkan Body Close melewati level struktur dengan dorongan Displacement bertenaga setelah durasi candle resmi selesai."
        },
        {
          "question": "Swing High M15 XAU/USD ada di `2.660,00`. Candle M15 sempat naik ke `2.663,20`, namun saat menit ke-15 berakhir candle justru **Close di `2.658,70`**. Peristiwa apa ini?",
          "options": [
            "Bullish BOS Valid sangat kuat",
            "**Liquidity Sweep (Breakout Palsu)** karena hanya Wick yang menembus `2.660,00` untuk mengambil SL sementara Body ditutup balik ke dalam area lama",
            "Consolidation pasar tutup",
            "Sinyal wajib langsung BUY tanpa SL"
          ],
          "answerIndex": 1,
          "explanation": "Menusuk level dengan Wick lalu menutup Body kembali di dalam range adalah definisi klasik Liquidity Sweep."
        },
        {
          "question": "Jika penembusan terjadi tepat saat harga menabrak **Supply / Bearish OB timeframe `H1/H4`**, kemungkinan mana yang wajib lebih dicurigai?",
          "options": [
            "Pasti berlanjut naik `+500 pips` tanpa koreksi",
            "Kemungkinan besar merupakan **Liquidity Sweep** di zona HTF — tahan BUY breakout dan pantau konfirmasi **MSS Bearish** di `M5`",
            "Chart sedang error feed broker",
            "Timeframe `H1` tidak memengaruhi `M15`"
          ],
          "answerIndex": 1,
          "explanation": "Sweep level M15 tepat di dalam zona Supply/Demand H1/H4 sering menjadi pemicu pembalikan arah institusional."
        },
        {
          "question": "Candle M15 ke-1 hanya menyapu Swing High memakai Wick, lalu **Candle M15 ke-2 mendorong kuat dan menutup `Body Close` penuh di atas puncak Wick ke-1**. Bagaimana statusnya?",
          "options": [
            "Tetap Sweep palsu walaupun harga terus naik",
            "Penerimaan harga terkonfirmasi — statusnya **berubah resmi menjadi BOS Valid**",
            "Harus menunggu 1 minggu baru dihitung",
            "Pasar otomatis libur"
          ],
          "answerIndex": 1,
          "explanation": "Aturan Candle Kedua mengonfirmasi penerimaan harga ketika Body Close berikutnya mampu menembus penuh di atas ujung sweep sebelumnya."
        },
        {
          "question": "Setelah **Bullish BOS Valid** terkonfirmasi dengan candle tebal yang meninggalkan kotak FVG di bawahnya, apa langkah entry paling profesional?",
          "options": [
            "Langsung tekan Market BUY di puncak candle penembus dengan SL jauh",
            "Sabar menunggu **pullback masuk ke area `FVG` atau `Order Block`** di belakangnya untuk mendapat entry berisiko ketat & R:R sehat",
            "Langsung buka posisi SELL melawan BOS",
            "Menggunakan Lot `3×` lipat karena sudah pasti profit"
          ],
          "answerIndex": 1,
          "explanation": "Mengejar ujung candle Displacement memberi SL terlalu lebar dan R:R buruk; tunggu retracement ke FVG/OB."
        }
      ]
    },

    {
      id: "internal-external-dealing-range",
      number: 10,
      levelId: 1,
      bookFormat: true,
      feynmanStyle: true,
      title: "Dealing Range, IRL, dan ERL dalam Trading Gold (XAUUSD)",
      subtitle: "Memahami \"lapangan main\" harga antara batas luar (ERL) dan celah dalam (IRL) agar kamu tahu kapan harga mau keluar dan kapan mau pulang ke tengah.",
      readMinutes: 6,
      diagramId: "dealing-range-ie",
      diagramAfterSection: 1,
      summary: "Harga di market selalu berayun bolak-balik antara External Liquidity (batas luar Swing High/Low) dan Internal Liquidity (celah FVG/OB di dalam range).",
      bookSections: [
        {
          "number": "10.1",
          "heading": "Apa Itu Dealing Range? Analogi Lapangan Sepak Bola",
          "calloutTop": {
            "tone": "info",
            "kicker": "Hukum Abadi Market",
            "body": "Harga selalu bergerak dari **Luar ke Dalam (`ERL → IRL`)**, lalu dari **Dalam kembali ke Luar (`IRL → ERL`)**."
          },
          "paragraphs": [
            "**Dealing Range adalah** batas kotak pergerakan harga yang aktif saat ini — dimulai dari satu titik puncak/lembah (**External Liquidity / ERL**) ke batas seberangnya, dengan area koreksi **FVG/OB** (**Internal Liquidity / IRL**) dan titik tengah **`50%` Equilibrium** di dalamnya.",
            "Begitu satu gelombang besar selesai (ada titik `Low` bawah, dorongan kuat ke `High` atas, serta meninggalkan celah kosong `FVG` di tengahnya), terbentuklah satu **Dealing Range** aktif yang menjadi peta main harga untuk beberapa jam ke depan."
          ],
          "media": [
            {
              "src": "images/sketches/bab-10.svg",
              "alt": "Sketsa siklus abadi Dealing Range: External Liquidity (ERL) menuju Internal Liquidity (IRL) lalu kembali ke ERL",
              "caption": "Pahami posisi bola sekarang: kalau baru menyapu batas luar ERL, tujuan berikutnya adalah pulang ke IRL (FVG/OB) — bukan mengejar di pucuk!"
            }
          ]
        },
        {
          "number": "10.2",
          "heading": "Mengenal Dua Kutub: ERL (Batas Luar) vs IRL (Celah Dalam)",
          "paragraphs": [
            "Dalam konsep ICT, isi dari Dealing Range terbagi menjadi dua magnet yang saling bergantian menarik harga:"
          ],
          "parts": [
            {
              "subHeading": "1. External Range Liquidity (`ERL`) — Gerbang Luar",
              "paragraphs": [
                "Berada di **puncak tertinggi** dan **lembah terendah** pembentuk kotak Dealing Range. Di atas garis luar itulah tempat semua trader ritel menaruh Stop Loss (BSL di atas, SSL di bawah). Tujuannya saat didatangi: **Stop Hunt / penyapuan bensin**."
              ]
            },
            {
              "subHeading": "2. Internal Range Liquidity (`IRL`) — Pom Bensin Tengah",
              "paragraphs": [
                "Berada **di dalam** rentang antara puncak dan lembah tadi, terutama berupa **Fair Value Gap (`FVG`)**, **Order Block (`OB`)**, atau ayunan struktur kecil di dalam kotak. Saat harga habis berlari kencang menyapu batas luar, mesinnya terlalu panas — ia turun/naik kembali ke **IRL (`FVG`)** untuk isi ulang tenaga (*rebalance*) sebelum lari lagi menembus batas luar!"
              ]
            }
          ]
        },
        {
          "number": "10.3",
          "heading": "Cara Membaca Posisi Bola di Lapangan Gold (`XAU/USD`)",
          "paragraphs": [
            "Kapan kamu harus siap-siap BUY atau SELL memakai peta `IRL ↔ ERL` ini? Lihat contoh praktis sesi New York di `H1`:",
            "Dengan memakai kerangka `ERL ↔ IRL` ini, kamu berhenti menjadi trader yang membeli tepat di atap kotak dan mulai membeli saat harga pulang ke pom bensin diskon."
          ],
          "exampleBox": {
            "title": "Skenario Siklus Bullish Gold (`$2.620 → $2.650`)",
            "rows": [
              {
                "label": "1. Lapangan Terbentuk",
                "detail": "Gold melesat dari `$2.620` (`Range Low / SSL`) sampai `$2.650` (`Range High / BSL`), meninggalkan `Bullish FVG` bersih di `$2.632–$2.636` (**`IRL`**)."
              },
              {
                "label": "2. Saat di Pucuk (`$2.650` / `ERL`)",
                "detail": "Jangan nekat BUY tepat di pucuk `$2.650`! Harga baru saja menyentuh batas luar dan bersiap turun mencari **`IRL`**."
              },
              {
                "label": "3. Momen Entry Emas (`$2.634` / `IRL`)",
                "detail": "Harga turun memasuki kotak `FVG $2.632–$2.636` (di bawah `50%` *Equilibrium*) → konfirmasi naik di `M5` → **BUY** menargetkan tembus **`ERL` atas `$2.650+`**!"
              }
            ]
          },
          "callout": {
            "tone": "tip",
            "title": "Satu Pertanyaan Penghenti FOMO",
            "body": "Sebelum menekan tombol entry, tanya dirimu sendiri: **\"Harga barusan dari `ERL` atau dari `IRL`?\"** Kalau baru saja menyapu `ERL` atas, target logis berikutnya adalah `IRL` di tengah — jangan ikut-ikutan BUY di atas!"
          }
        },
        {
          "number": "10.4",
          "heading": "Tiga Syarat Sah Menentukan Dealing Range + Zona 50%",
          "paragraphs": [
            "Jangan asal menarik garis kotak pada sembarang ayunan kecil. Sebuah Dealing Range baru sah dijadikan lapangan kerja jika memenuhi tiga syarat: pertama, dimulai dari aksi sapuan atau pantulan besar (**Origin**); kedua, memiliki dorongan cepat bertenaga (**Displacement**) yang meninggalkan `FVG` di tengahnya; ketiga, berakhir di puncak atau lembah baru.",
            "Setelah kotak Dealing Range terbentuk, selalu tarik garis tengah **`50%` (`Equilibrium`)**. Jika tren besar sedang naik, kamu hanya boleh membidik entry BUY saat bola kembali masuk ke area **`IRL` (`FVG/OB`) di bawah garis `50%`** (*Discount*) — bukan saat masih mahal di bagian atas kotak."
          ]
        }
      ],
      keyTakeaways: [
        "**Dealing Range** adalah batas lapangan harga yang sah (memiliki Range Low, Range High, dan celah `FVG` di tengahnya).",
        "**`ERL`** (External) terletak di luar batas puncak/lembah tempat berkumpulnya Stop Loss (`BSL/SSL`).",
        "**`IRL`** (Internal) adalah celah ketidakseimbangan (`FVG/OB`) dan *minor swing* di dalam kotak.",
        "Pergerakan harga selalu berputar dalam siklus **ERL → IRL → ERL** — pakai ini sebagai kompas anti-FOMO."
      ],
      bridgeNext: "Kamu kini paham lapangan main `IRL ↔ ERL`. Sekarang kita bedah lebih tajam **isi kolam bensin** itu sendiri (`BSL`, `SSL`, `EQH/EQL`) agar matamu langsung melihat di mana posisi uang terkumpul di chart. Lanjut ke **Bab 11: Liquidity dalam Trading Gold (XAU/USD)**.",
      conceptBlocks: [
        {
          "heading": "Dealing Range, IRL & ERL",
          "paragraphs": [
            "Dealing Range memiliki Range High/Low (ERL) di luar dan area FVG/OB/minor swing (IRL) di dalam. Harga terus bersiklus ERL → IRL → ERL."
          ]
        }
      ],
      mappingSteps: [
        "Tentukan Dealing Range valid di H4/H1: tanda Range Low, Range High, dan garis tengah 50% (Equilibrium).",
        "Tandai FVG utama di dalam rentang sebagai `IRL` dan puncak/lembah luar sebagai `ERL`.",
        "Cek siklus terakhir: setelah sapuan ERL, tunggu retracement masuk ke IRL (zona Discount/Premium) baru cari entry menuju ERL seberang."
      ],
      decisionTree: [
        {
          "condition": "Gold baru menyapu ERL atas sebesar 35 pips lalu menutup Wick di atas Range High.",
          "action": "Jangan FOMO Buy di pucuk — antisipasi harga kembali ke dalam menuju **IRL (FVG terdekat)**."
        },
        {
          "condition": "Dalam tren naik H1, harga turun masuk mengisi FVG IRL di zona Discount (< 50%) dan M5 mencetak MSS naik.",
          "action": "Momen ideal BUY dari **IRL** menargetkan **ERL atas**."
        }
      ],
      failedCase: {
        "title": "BUY Tepat di Batas ERL Atas Tanpa Menunggu Pulang ke IRL",
        "context": "Harga baru menembus Range High $2.650 sejauh 25 pips, trader FOMO Buy karena mengira langsung lanjut.",
        "whyFailed": "Sesuai siklus ERL → IRL, harga turun dulu koreksi ke FVG $2.634 dan menyapu SL trader yang masuk di pucuk."
      },
      validRules: [
        "Selalu petakan Dealing Range di H1/H4 sebelum turun ke M15.",
        "Bidik entry dari IRL menuju ERL searah tren besar."
      ],
      invalidRules: [
        "Membuka entry di tengah udara tanpa menyentuh ERL maupun IRL.",
        "Mengira semua swing tanpa Displacement adalah Dealing Range valid."
      ],
      xauScenario: {
        "context": "Dealing Range H1 Bullish di `$2.620–$2.650`, dengan Bullish FVG (IRL) di `$2.632–$2.636` dan Equilibrium di `$2.635`.",
        "steps": [
          "Biarkan harga turun dari `$2.650` menuju kotak IRL `$2.632–$2.636`.",
          "Cari konfirmasi BUY di M5 dengan target kembali ke ERL atas `$2.650`+."
        ]
      },
      goldenRules: [
        "Kalau harga baru saja menyapu gerbang luar (ERL), sabar — ia biasanya pulang mengisi bensin ke pom dalam (IRL) dulu sebelum tancap gas lagi."
      ],
      practiceCta: {
        "label": "Lihat Dealing Range Live di Cockpit Mapping",
        "description": "Amati tampilan Dealing Range aktif dan posisi harga live secara langsung di Chart Gold.",
        "href": "../mapping/index.html"
      },
      quiz: [
        {
          "question": "Manakah **tiga syarat utama** agar sebuah **Dealing Range** dianggap valid pada XAUUSD?",
          "options": [
            "Indikator RSI overbought, persilangan Moving Average, dan candle Doji",
            "**Liquidity Sweep (BSL/SSL)**, **Displacement** berbadan besar yang meninggalkan FVG, serta **MSS / mencapai Liquidity berlawanan**",
            "Dua candle M1 berturut-turut dengan warna sama di sesi Asia",
            "Jarak harga tepat 10 pips tanpa perlu melihat struktur pasar"
          ],
          "answerIndex": 1,
          "explanation": "Tidak semua swing high dan swing low adalah Dealing Range. Dealing Range valid di XAUUSD diawali Liquidity Sweep, diikuti Displacement ber-FVG, lalu menembus struktur internal (MSS) atau mencapai Liquidity berlawanan."
        },
        {
          "question": "Bagaimana perbedaan **dua perspektif definisi IRL** (ICT Murni vs. SMC Modern) di dalam Dealing Range?",
          "options": [
            "ICT Murni hanya memakai indikator MACD, sedangkan SMC Modern memakai Bollinger Bands",
            "ICT Murni merujuk utamanya pada **Imbalance (`FVG/OB/Volume Imbalance`)**, sedangkan SMC Modern juga memasukkan **Internal Swing Points (Inducement / IDM)** yang sering disapu sebelum menyentuh FVG/OB terdalam",
            "Keduanya sama-sama berarti titik High dan Low di luar Dealing Range",
            "IRL hanya berlaku pada hari Jumat saja"
          ],
          "answerIndex": 1,
          "explanation": "Memahami kedua nuansa IRL (Imbalance FVG/OB dari perspektif ICT dan Internal Swing/Inducement dari perspektif SMC) membantu Anda tidak terburu-buru masuk sebelum Inducement disapu."
        },
        {
          "question": "Pada studi kasus bullish XAUUSD sesi New York (`$2620` = 0% hingga `$2645` = 100%, EQ `$2632.5`), jika harga masih berada di `$2640` dengan Bullish FVG di `$2626–$2629` dan Inducement di `$2630`, langkah paling tepat adalah:",
          "options": [
            "Langsung Buy di `$2640` agar tidak ketinggalan kereta",
            "Menunggu harga turun meninggalkan zona Premium, menyapu **Inducement (`$2630`)**, masuk ke **FVG Discount (`$2626–$2629`)**, lalu menunggu konfirmasi **MSS di M5/M1** menuju target ERL `$2645`",
            "Membuka Sell tanpa Stop Loss menuju `$2500`",
            "Menghapus Dealing Range dan pindah ke timeframe bulanan"
          ],
          "answerIndex": 1,
          "explanation": "Level $2640 masih berada di Zona Premium (>50%). Disiplin menunggu sweep Inducement ($2630) + mitigasi IRL Discount ($2626–$2629) + konfirmasi MSS M5/M1 memberi R:R optimal menuju ERL $2645."
        },
        {
          "question": "Gold menembus batas **ERL (Range High)** sejauh `35 pips` dengan *wick* panjang lalu **Body Close** kembali di dalam Dealing Range. Berdasarkan jebakan umum Gold, apa artinya?",
          "options": [
            "Konfirmasi breakout tren naik yang sangat aman untuk langsung Buy",
            "Sinyal **Turtle Soup (Fake Breakout / Stop Hunt)** yang menandakan pembalikan kuat kembali menuju IRL, bukan kelanjutan tren",
            "Tanda pasar tutup dan tidak akan bergerak lagi",
            "Sinyal untuk memperbesar lot menjadi 10× lipat searah wick"
          ],
          "answerIndex": 1,
          "explanation": "Pada XAUUSD, selalu perhatikan Body Close dan bukan sekadar wick. Penutupan body di dalam range setelah menyapu ERL 20–50 pips adalah karakteristik Turtle Soup yang memicu pembalikan arah."
        }
      ]
    },

    {
      id: "bsl-dan-ssl-liquidity",
      number: 11,
      levelId: 1,
      bookFormat: true,
      feynmanStyle: true,
      title: "Liquidity dalam Trading Gold (XAUUSD)",
      subtitle: "Memahami kenapa harga selalu mengejar area rapi seperti Double Top/Bottom dan bagaimana Stop Loss ritel jadi bahan bakar penggerak chart.",
      readMinutes: 6,
      diagramId: "bsl-ssl-pools",
      diagramAfterSection: 1,
      summary: "Liquidity di market bukan cuma kata keren — itu adalah kumpulan uang dari Stop Loss & pending order trader ritel (`BSL` di atas puncak, `SSL` di bawah lembah) yang dipakai institusi sebagai bahan bakar.",
      bookSections: [
        {
          "number": "11.1",
          "heading": "Mengapa Institusi Besar Butuh \"Bensin\" Liquidity?",
          "calloutTop": {
            "tone": "info",
            "kicker": "Rahasia Mekanisme Order",
            "body": "Kalau bank besar mau **BUY** 5.000 lot emas sekaligus tanpa bikin harga terbang duluan, mereka butuh ribuan orang lain yang **terpaksa SELL** di detik yang sama!"
          },
          "paragraphs": [
            "**Liquidity adalah** kumpulan uang dari *Stop Loss* dan *pending order* para pelaku pasar yang berkumpul di atas puncak (**`BSL`**) dan di bawah lembah (**`SSL`**) pada grafik `XAU/USD`.",
            "Saat trader ritel pasang posisi BUY lalu menaruh **Stop Loss** di bawah lembah rapi (`Support`), perintah tersembunyi di balik SL itu adalah **order SELL paksa**. Ketika bank besar ingin membeli dalam jumlah raksasa di harga murah, harga cukup didorong turun sebentar ke bawah lembah untuk menyambar ribuan order SELL paksa itu sebagai lawan transaksi (*counterparty*)!"
          ],
          "media": [
            {
              "src": "images/sketches/bab-11.svg",
              "alt": "Sketsa peta prasmanan liquidity: BSL di atas Equal Highs / PDH dan SSL di bawah Equal Lows / PDL",
              "caption": "Setiap garis Support-Resistance atau puncak kembar rapi di mata ritel adalah papan bertuliskan \"Stop Loss Ngumpul Di Sini\" bagi Smart Money."
            }
          ]
        },
        {
          "number": "11.2",
          "heading": "Dua Gudang Uang Utama: BSL vs SSL (Plus Equal Highs/Lows)",
          "paragraphs": [
            "Di atas grafik `XAU/USD`, tumpukan uang likuiditas selalu berkumpul di tempat-tempat paling mencolok mata:"
          ],
          "bullets": [
            "**`BSL` (Buy-Side Liquidity):** Berada di **atas** puncak harga (*Swing High*, `PDH`, `Asia High`). Isinya kumpulan **SL posisi SELL** (yang aslinya perintah BUY) + order *Buy Stop* penembusan.",
            "**`SSL` (Sell-Side Liquidity):** Berada di **bawah** lembah harga (*Swing Low*, `PDL`, `Asia Low`). Isinya kumpulan **SL posisi BUY** (yang aslinya perintah SELL) + order *Sell Stop*.",
            "**`EQH / EQL` (Equal Highs / Equal Lows):** Dua atau tiga puncak/dasar yang tingginya hampir sejajar (*Double Top / Double Bottom*). Buku teks ritel menyebutnya \"tembok baja\", padahal di mata Smart Money ini **prasmanan likuiditas paling gurih** karena ribuan orang menaruh SL tepat 2 milimeter di balik garis rapi itu!",
            "**`Trendline Liquidity`:** Garis miring menyentuh 3–4 titik pantulan rapi — di balik setiap pantulannya berbaris rapi SL yang siap disapu bersih satu kali hantaman."
          ]
        },
        {
          "number": "11.3",
          "heading": "Jalur Bersih (LRLR) vs Jalur Berbatu (HRLR)",
          "paragraphs": [
            "Setelah memahami posisi kolam `BSL` dan `SSL`, kamu juga perlu melihat **seberapa mudah jalan menuju ke sana**. Kalau jalan ke target `BSL` searah dengan tren `H4/H1` dan di tengahnya bersih dari rintangan (`OB/FVG` berlawanan), jalannya disebut **`LRLR` (`Low Resistance Liquidity Run`)** — harga cenderung meluncur mulus.",
            "Sebaliknya, kalau jalan ke target penuh tumpukan `Order Block` berlawanan atau melawan arus `H4`, jalannya disebut **`HRLR` (`High Resistance Liquidity Run`)** — harga akan tersendat-sendat dan lebih aman ambil profit cepat di target pertama."
          ]
        },
        {
          "number": "11.4",
          "heading": "Lima Lokasi Pool Liquidity Paling Rawan Disapu di Gold",
          "paragraphs": [
            "Setiap pagi sebelum sesi London dibuka (`15:00 WITA / 14:00 WIB`), biasakan memberi label 5 kolam uang ini di grafik Gold kamu karena hampir setiap hari algoritma pasar mendatangi minimal dua di antaranya:",
            "1. **`PDH & PDL`** (Puncak & Dasar Kemarin) · 2. **`PWH & PWL`** (Puncak & Dasar Minggu Lalu) · 3. **`Asia High & Asia Low`** (Batas kotak sesi Asia `07:00–14:00 WITA` / `06:00–13:00 WIB`) · 4. **`Equal Highs / Lows`** (dua pucuk atau dua dasar sejajar rapi) · 5. **`Trendline Liquidity`** (titik-titik di balik garis miring rapi)."
          ]
        }
      ],
      keyTakeaways: [
        "Institusi membutuhkan **Liquidity (`Stop Loss` ritel)** sebagai lawan transaksi (*counterparty*) sebelum menggerakkan harga jauh.",
        "**BSL** terletak di atas puncak (SL Seller); **SSL** terletak di bawah lembah (SL Buyer).",
        "**`EQH`, `EQL`, dan `Trendline` rapi** bukan tembok kuat — melainkan magnet paling besar karena SL menumpuk di sana.",
        "Pilih setup dengan jalur bersih searah HTF (**`LRLR`**) ketimbang memaksa menembus jalur berbatu (**`HRLR`**)."
      ],
      bridgeNext: "Sekarang kamu bisa menunjuk kolam `BSL` dan `SSL` di chart dalam hitungan detik. Namun saat harga menyentuh kolam itu, ada **dua kemungkinan besar**: ia hanya mencolek lalu balik (**Sweep**), atau langsung bablas menembus terus (**Run**). Mari kita bedah pembedanya di **Bab 12: Liquidity Sweep vs Liquidity Run**.",
      conceptBlocks: [
        {
          "heading": "BSL, SSL & Struktur Liquidity Pool",
          "paragraphs": [
            "BSL berada di atas Swing High (SL seller) dan SSL di bawah Swing Low (SL buyer). EQH/EQL/Trendline menjadi magnet Liquidity Pool karena konsentrasi order tinggi, dengan kelancaran ditentukan LRLR vs HRLR."
          ]
        }
      ],
      mappingSteps: [
        "Tandai BSL kunci (`PDH`, `PWH`, `Asia High`, `EQH`) dan SSL kunci (`PDL`, `PWL`, `Asia Low`, `EQL`).",
        "Identifikasi garis trendline atau puncak kembar rapi sebagai area umpan SL, bukan tembok pantulan buta.",
        "Nilai jalur antara posisi sekarang dan kolam likuiditas: apakah `LRLR` bersih searah H4 atau `HRLR` penuh halangan."
      ],
      decisionTree: [
        {
          "condition": "Muncul Double Top rapi (`EQH`) di bawah PDH sementara tren H4 masih Bullish kuat.",
          "action": "Jangan buru-buru Sell di Double Top — anggap `EQH` sebagai magnet **BSL** yang sangat mungkin ditembus naik."
        },
        {
          "condition": "Jalur menuju target penuh OB berlawanan dan berlawanan arah Daily (`HRLR`).",
          "action": "Jangan tahan posisi terlalu jauh; ambil profit realistis di target terdekat atau tunggu setup lebih bersih."
        }
      ],
      failedCase: {
        "title": "Memasang Stop Loss Tepat Di Belakang Double Bottom Rapi",
        "context": "Trader melihat dua dasar sejajar (`EQL`) sebagai support kuat lalu langsung Buy dengan SL persis 3 pips di bawahnya.",
        "whyFailed": "Harga turun menembus EQL 10 pips untuk menyapu seluruh SL ritel (`SSL`) sebagai bensin, baru kemudian naik kencang."
      },
      validRules: [
        "Perlakukan EQH/EQL sebagai kolam likuiditas yang menggoda untuk ditembus/disapu.",
        "Selalu prioritaskan jalur `LRLR` searah H4/H1."
      ],
      invalidRules: [
        "Menaruh SL terlalu mepet tepat di garis Swing yang sangat mencolok mata.",
        "Membeli atau menjual buta hanya karena melihat pantulan ke-3 pada Trendline."
      ],
      xauScenario: {
        "context": "Gold membentuk `Equal Highs` di `2.662` sementara `PDH` ada di `2.668` dan tren `H4` Bullish.",
        "steps": [
          "Kenali `2.662` sebagai kolam `BSL` (`EQH`).",
          "Alih-alih menjual di `2.662`, tunggu koreksi dari bawah untuk membidik penembusan `2.662` menuju `2.668`."
        ]
      },
      goldenRules: [
        "Di mana semua orang merasa paling aman menaruh garis Stop Loss, justru ke sanalah algoritma pasar suka mampir lebih dulu."
      ],
      practiceCta: {
        "label": "Amati PDH/PDL & Asia High/Low di Chart Gold",
        "description": "Lihat garis PWH/PWL, PDH/PDL, dan Asia Range yang terpetakan otomatis pada Cockpit Mapping.",
        "href": "../mapping/index.html"
      },
      quiz: [
        {
          "question": "Secara mekanis (*counterparty*), mengapa institusi mendorong harga naik menembus **Buy-Side Liquidity (BSL)** di atas *Old Highs* atau *Equal Highs* sebelum menjatuhkan harga?",
          "options": [
            "Untuk membantu trader ritel meraih profit breakout lebih cepat",
            "Untuk memicu gelombang **Buy Stop** (dari Stop Loss *short sellers* dan *breakout buyers*) sebagai *counterparty* guna mengisi posisi **Sell** raksasa institusi tanpa *slippage* merugikan",
            "Karena institusi hanya boleh bertransaksi di atas garis moving average",
            "Karena SSL tidak pernah ada di pasar Gold (XAUUSD)"
          ],
          "answerIndex": 1,
          "explanation": "Saat harga menembus BSL, jutaan order Buy Stop ritel tereksekusi bersamaan. Institusi memanfaatkan gelombang Buy tersebut sebagai pihak lawan (counterparty) untuk mengisi order Sell raksasa mereka lalu menjatuhkan harga."
        },
        {
          "question": "Dalam bentuk *Liquidity Pool* di chart Gold, apa fungsi utama dari **Inducement (IDM)** yang muncul tepat di depan *Extreme POI*?",
          "options": [
            "Sebagai tanda bahwa tren HTF sudah berakhir permanen",
            "Sebagai **umpan** (*minor liquidity*) untuk memancing *early buyers/sellers* masuk terlalu cepat agar *Stop Loss* mereka disapu terlebih dahulu sebelum harga benar-benar bereaksi di *Extreme POI*",
            "Sebagai indikator untuk menutup seluruh akun trading",
            "Sebagai pengganti level PWH dan PWL mingguan"
          ],
          "answerIndex": 1,
          "explanation": "Inducement (IDM) adalah minor liquidity atau Order Block pertama yang terlihat terlalu sempurna di depan Extreme POI untuk memancing trader masuk prematur sebelum SL mereka disapu."
        },
        {
          "question": "Apa perbedaan utama antara **Liquidity Sweep (Reversal)** dan **Liquidity Run (Continuation)** pada struktur candle HTF serta struktur LTF (`M5`/`M1`)?",
          "options": [
            "Keduanya selalu ditutup dengan candle doji tanpa perubahan struktur",
            "Sweep hanya menembus dengan *wick* lalu **body close di dalam range** disusul **MSS + FVG** berlawanan di LTF; sedangkan Run menembus dengan **body solid (*Displacement*) di luar range** dan struktur LTF melanjutkan **BOS** searah",
            "Sweep selalu terjadi saat berita NFP saja, sedangkan Run hanya saat sesi Asia",
            "Run selalu berbalik arah tajam, sedangkan Sweep selalu melanjutkan tren"
          ],
          "answerIndex": 1,
          "explanation": "Liquidity Sweep ditandai penembusan wick + body close kembali di dalam range dan MSS berlawanan di LTF, sedangkan Liquidity Run ditandai body solid (Displacement) di luar range dengan BOS searah berlanjut."
        },
        {
          "question": "Mengapa kondisi **LRLR (Low Resistance Liquidity Run)** lebih diutamakan daripada **HRLR**, dan berapa jauh Gold biasanya menembus **Psychological Round Numbers** (seperti `2650.00`) untuk mengambil *Liquidity*?",
          "options": [
            "LRLR bergerak sangat lambat dan choppy; Gold tidak pernah menembus angka bulat lebih dari 1 pip",
            "LRLR memberi jalur bersih dan cepat searah tren HTF menuju target (sementara HRLR penuh hambatan/*choppy*); Gold sering menembus angka bulat sekitar **`15–40 pips` (`$1.5–$4.0` poin)** untuk menyapu *Liquidity* sebelum berbalik arah",
            "HRLR adalah kondisi terbaik untuk entry agresif dengan SL 2 pips di ujung wick",
            "LRLR hanya berlaku pada pasangan EURUSD dan tidak berlaku pada XAUUSD"
          ],
          "answerIndex": 1,
          "explanation": "LRLR adalah kondisi terbaik untuk entry karena minim hambatan searah HTF, sedangkan HRLR choppy dan sebaiknya dihindari. Pada XAUUSD, angka bulat psikologis sering ditembus 15–40 pips ($1.5–$4.0) sebelum berbalik."
        }
      ]
    },

    {
      id: "inducement-idm-umpan-ritel",
      number: 12,
      levelId: 1,
      bookFormat: true,
      feynmanStyle: true,
      title: "Liquidity Sweep vs. Liquidity Run dalam Trading Gold (XAUUSD)",
      subtitle: "Membedakan saat harga cuma \"nyolek untuk putar balik\" (Sweep) vs \"bablas terus tancap gas\" (Run) — termasuk jebakan khas Gold: Delayed Sweep.",
      readMinutes: 6,
      diagramId: "inducement-trap",
      diagramAfterSection: 1,
      summary: "Sama-sama menembus BSL/SSL, namun Sweep hanya mengambil bensin lalu berbalik agresif (IFVG + MSS), sedangkan Liquidity Run menembus dengan Body solid + FVG searah target DOL jauh.",
      bookSections: [
        {
          "number": "12.1",
          "heading": "Mengapa Dua Penembusan BSL Punya Nasib Berbeda Total?",
          "calloutTop": {
            "tone": "info",
            "kicker": "Pembeda Niat Institusi",
            "body": "**Liquidity Sweep** = nyolek SL lalu **putar balik**. **Liquidity Run** = menembus level untuk **bablas lanjut** menuju target jauh!"
          },
          "paragraphs": [
            "**Liquidity Sweep adalah** kondisi ketika harga menembus `BSL/SSL` hanya untuk mengambil bahan bakar Stop Loss lalu segera berbalik arah, sedangkan **Liquidity Run adalah** penembusan `BSL/SSL` dengan kekuatan penuh untuk terus melanjutkan perjalanan ke target `DOL` yang lebih jauh.",
            "Kuncinya ada pada **siapa yang menang setelah garis itu ditembus**: jika di `H1` hanya tersisa ekor sementara di `M5` FVG searah langsung dijebol balik (**`IFVG`**) disertai patah struktur (**`MSS`**), itu **Sweep**. Kalau Body tebal menembus keluar dan FVG barunya justru dihormati untuk memantul lagi, itu **Liquidity Run**."
          ],
          "media": [
            {
              "src": "images/sketches/bab-12.svg",
              "alt": "Sketsa perbandingan Liquidity Sweep (balik arah + IFVG) vs Liquidity Run (body solid + FVG respect)",
              "caption": "Amati reaksi FVG persis setelah penembusan: apakah dihormati untuk lanjut (Run) atau malah ditembus balik menjadi IFVG (Sweep)."
            }
          ]
        },
        {
          "number": "12.2",
          "heading": "4 Tanda Awal Sebelum Harga Menyentuh Level (Sweep vs Run)",
          "paragraphs": [
            "Bahkan sebelum harga menyentuh garis `BSL/SSL`, kamu sudah bisa membaca kecenderungannya lewat 4 petunjuk ini:"
          ],
          "table": {
            "caption": "Sinyal Prediktif: Kemungkinan Sweep vs Liquidity Run",
            "headers": [
              "Petunjuk",
              "Cenderung Jadi SWEEP (Balik)",
              "Cenderung Jadi RUN (Lanjut)"
            ],
            "rows": [
              [
                "**1. Arah HTF (`H4/Daily`)**",
                "Penembusan **melawan** tren besar / di ujung target `DOL`",
                "Penembusan **searah** tren `H4` dan target `DOL` utama masih jauh"
              ],
              [
                "**2. `SMT` (`XAU` vs `XAG`)**",
                "Gold cetak puncak baru, tapi Silver (`XAGUSD`) gagal menembus puncak (*Divergence*)",
                "Gold dan Silver **serempak** menembus batas dengan dorongan kuat"
              ],
              [
                "**3. Jam Kejadian (WITA/WIB)**",
                "Awal sesi (`15:00–16:00` atau `20:00–21:30 WITA` / `14:00–15:00` atau `19:00–20:30 WIB`) rawan *Judas Swing*",
                "Puncak ekspansi NY (`22:00–23:30 WITA` / `21:00–22:30 WIB`) saat arah sah berjalan"
              ],
              [
                "**4. Tipe Kolam**",
                "Umpan internal kecil (*Inducement* / `IDM`) sebelum OB utama",
                "`EQH/EQL` atau Trendline sejajar yang searah dorongan `H4`"
              ]
            ]
          }
        },
        {
          "number": "12.3",
          "heading": "Jebakan Khas Gold (`XAU/USD`): \"Delayed Sweep\" & 2 Playbook SOP",
          "paragraphs": [
            "Hati-hati pada sifat nakal emas: sering kali di `M15`, lilin pertama menutup *Body* tipis di atas `BSL` sehingga trader mengira itu **Liquidity Run** dan buru-buru Buy — eh 15 menit berikutnya muncul candle merah *Engulfing* raksasa yang membanting harga kembali ke dalam kotak! Bila dilihat di `H1`, dua candle `M15` menipu tadi hanyalah **satu ekor panjang** (`Delayed Sweep`).",
            "Atasi jebakan itu dengan dua SOP terpisah di bawah ini:"
          ],
          "exampleBox": {
            "title": "SOP Skenario A (Sweep) vs Skenario B (Liquidity Run)",
            "rows": [
              {
                "label": "Skenario A — Cara Trading SWEEP (Reversal)",
                "detail": "Tunggu sapuan + konfirmasi balik di `M5/M1` (**`MSS`** atau **`IFVG`**). Pasang *Limit Order* di FVG/IFVG zona Premium/Discount dengan **SL di luar ujung ekor + napas ekstra `5–10 pips`** untuk volatilitas Gold, targetkan likuiditas seberang min **`R:R 1:2–1:3`**."
              },
              {
                "label": "Skenario B — Cara Trading RUN (Continuation)",
                "detail": "Pastikan HTF searah + target DOL masih jauh + tembusan punya **Body solid + FVG**. **Jangan FOMO di ujung candle!** Tunggu koreksi ringan memantul (*respect*) di FVG/Breaker area tembusan, pasang SL di balik ayunan `M5`, dan ikut melaju ke *Next ERL*."
              }
            ]
          }
        },
        {
          "number": "12.4",
          "heading": "Checklist 10 Detik: Sweep atau Run?",
          "paragraphs": [
            "Saat melihat level `PDH`, `PDL`, atau `Asia High/Low` baru saja ditembus di depan matamu, jangan panik menebak — tanyakan tiga hal ini sebelum bertindak:",
            "Pertama, apakah candle `H1` menutup *Body* di luar garis atau cuma *Wick* yang balik masuk? Kedua, apakah `XAUUSD` bergerak kompak dengan `XAGUSD` (`Silver`) atau malah beda sendiri (**`SMT Divergence`**)? Ketiga, apakah `FVG` terakhir langsung dihormati untuk memantul lanjut (**Run**) atau ditembus balik menjadi **`IFVG`** (**Sweep**)?"
          ]
        }
      ],
      keyTakeaways: [
        "**Liquidity Sweep** = nyolek SL lalu berbalik keras (**HTF Body Close di dalam range + MSS + IFVG**).",
        "**Liquidity Run** = menembus level untuk terus bablas (**Body solid di luar + FVG dihormati/respect**).",
        "Cek **SMT Divergence (`XAU` vs `XAG`)**, jam sesi **Killzone**, dan arah **H4/Daily** sebelum menebak.",
        "Waspadai **Delayed Sweep** di `M15` — cek penutupan **`H1/H4`** dan aturan **FVG Respect vs IFVG**; untuk Sweep di Gold selalu beri buffer **SL ekstra `5–10 pips`**."
      ],
      bridgeNext: "Seluruh peta struktur dan likuiditas di **Bagian II (Bab 07–12)** telah lengkap. Sekarang di **Bagian III**, kita hubungkan peta itu ke pertanyaan berikutnya: bagaimana menentukan target magnet tujuan harga sejak awal hari? Lanjut ke **Bab 13: Draw on Liquidity (DOL)**.",
      conceptBlocks: [
        {
          "heading": "Liquidity Sweep vs Liquidity Run & Delayed Sweep Gold",
          "paragraphs": [
            "Sweep memicu Stop Loss lalu berbalik lewat MSS + IFVG dan HTF Close di dalam range. Run menembus dengan Body solid + FVG respect searah DOL. Delayed Sweep di M15 disaring lewat H1 Close & IFVG."
          ]
        }
      ],
      mappingSteps: [
        "Cek arah H4, SMT Divergence XAU vs XAG/DXY, dan jam Killzone sebelum level tersentuh.",
        "Saat BSL/SSL ditembus, amati H1 Close & reaksi FVG (Disrespect jadi IFVG = Sweep; Respect memantul = Run).",
        "Eksekusi Skenario A (Sweep: Limit di FVG/IFVG + SL ekstra 5–10 pips) atau Skenario B (Run: tunggu retracement FVG tanpa FOMO)."
      ],
      decisionTree: [
        {
          "condition": "XAUUSD menembus BSL di NY Open `20:30 WITA / 19:30 WIB` sementara XAGUSD gagal mencetak High baru, lalu M5 menjebol Bullish FVG menjadi Bearish IFVG.",
          "action": "Konfirmasi kuat **Liquidity Sweep** — eksekusi SOP Skenario A (Sell Limit di IFVG/FVG Premium, SL 5–10 pips di atas wick)."
        },
        {
          "condition": "Bias Daily/H4 Bullish ke PWH; XAU & XAG serempak tembus Asian High dengan Body solid meninggalkan Bullish FVG, lalu harga retest FVG tersebut.",
          "action": "Konfirmasi **Liquidity Run** — hindari Counter-Trend; pakai SOP Skenario B Buy saat FVG respect menuju PWH."
        }
      ],
      failedCase: {
        "title": "Terjebak Delayed Sweep M15 Mengira Sudah Liquidity Run",
        "context": "Candle M15 pertama menutup body tipis di atas BSL, trader langsung FOMO BUY mengira terjadi breakout valid.",
        "whyFailed": "Candle M15 berikutnya mencetak Bearish Engulfing balik jauh di dalam range (di H1 keduanya hanyalah satu wick Sweep panjang)."
      },
      validRules: [
        "Cek HTF Body Close (H1/H4) dan reaksi FVG Respect vs IFVG untuk menyaring Delayed Sweep.",
        "Gunakan ekstra buffer SL 5–10 pips khusus Gold pada eksekusi Liquidity Sweep."
      ],
      invalidRules: [
        "Melawan arus Liquidity Run ketika XAU & XAG serempak menembus level dengan Displacement menuju DOL HTF.",
        "FOMO mengejar candle breakout tanpa menunggu retracement ke FVG/Breaker."
      ],
      xauScenario: {
        "context": "Bias Daily Bullish ke PWH. Saat NY Open `20:30 WITA / 19:30 WIB`, Gold menyapu SSL Asian Low sementara Silver gagal membuat Lower Low (SMT).",
        "steps": [
          "Eksekusi Skenario A di Bullish FVG pasca-MSS dengan SL ekstra 5–10 pips.",
          "Saat `22:15 WITA / 21:15 WIB` Gold & Silver serempak menembus Asian High ber-Displacement (Run), gunakan Skenario B ikut retrace FVG ke PWH."
        ]
      },
      goldenRules: [
        "Jangan menyamakan semua tembusan — lihat apakah FVG-nya dihormati untuk lanjut (Run) atau ditembus balik untuk berbalik arah (Sweep)."
      ],
      practiceCta: {
        "label": "Latih Deteksi Stop Hunt & Sweep di 100 Kasus",
        "description": "Uji ketepatan membedakan Liquidity Sweep (Reversal) valid dari jebakan Delayed Sweep dan Liquidity Run pada kasus XAU/USD.",
        "href": "trading-practice/index.html"
      },
      quiz: [
        {
          "question": "Pada struktur **Liquidity Sweep**, apa bukti *price action* yang mengonfirmasi bahwa penembusan di atas BSL bukanlah *Liquidity Run*, melainkan jebakan pembalikan?",
          "options": [
            "Harga terus bertahan di atas BSL dengan body solid dan memantul dari Bullish FVG",
            "HTF *candle* hanya menembus dengan *wick* lalu **Body Close di dalam range**, diikuti *Immediate Displacement* turun, **MSS** di LTF, dan **Disrespect** terhadap *Bullish FVG* terakhir menjadi **Bearish IFVG**",
            "Volume transaksi hilang total selama 24 jam",
            "Terbentuk dua candle bullish berturut-turut di atas BSL"
          ],
          "answerIndex": 1,
          "explanation": "Konfirmasi kuat Liquidity Sweep meliputi HTF Body Close kembali di dalam range, Immediate Displacement berlawanan, MSS di M5/M1, dan ditembusnya FVG searah menjadi Inverse FVG (IFVG)."
        },
        {
          "question": "Bagaimana **SMT Divergence** antara **Gold (`XAUUSD`)** dan **Silver (`XAGUSD`)** membantu memprediksi **Liquidity Sweep** vs. **Liquidity Run**?",
          "options": [
            "Jika `XAUUSD` menembus BSL (*Higher High*) tetapi `XAGUSD` **gagal** menembus BSL-nya (*Lower High*), itu sinyal kuat **Liquidity Sweep**; jika keduanya serempak menembus BSL dengan *Displacement* kuat (dan `DXY` menembus SSL), itu sinyal **Liquidity Run**",
            "SMT Divergence hanya berlaku jika harga Gold dan Silver berada di angka persis sama",
            "Kegagalan `XAGUSD` menembus BSL menandakan Liquidity Run yang sangat kuat di Gold",
            "SMT Divergence hanya digunakan untuk menentukan ukuran lot"
          ],
          "answerIndex": 0,
          "explanation": "Divergensi korelasi (XAUUSD Higher High sementara XAGUSD Lower High) adalah jejak manipulasi institusional (Liquidity Sweep), sedangkan penembusan serempak mengonfirmasi Liquidity Run."
        },
        {
          "question": "Apa yang dimaksud dengan jebakan **\"Delayed Sweep\"** pada Gold (`XAUUSD`), dan bagaimana cara paling efektif menghindarinya?",
          "options": [
            "Spread broker yang terlambat muncul di hari Minggu",
            "Candle `M15` pertama menutup *body* tipis di luar BSL (memancing *FOMO Buy*) lalu candle `M15` berikutnya langsung mencetak *Bearish Engulfing* jauh ke dalam range — hindari dengan mengecek **HTF Body Close (`H1`/`H4`)** dan aturan **FVG Respect vs. IFVG**",
            "Harga yang bergerak sangat lambat di sesi Asia tanpa pernah menyentuh BSL/SSL",
            "Keterlambatan eksekusi Limit Order lebih dari 5 detik"
          ],
          "answerIndex": 1,
          "explanation": "Dua candle M15 yang menipu pada Delayed Sweep sering kali hanyalah satu wick panjang di H1. Mengecek HTF Body Close serta menunggu apakah FVG dihormati (Respect) atau ditembus (IFVG) mencegah jebakan ini."
        },
        {
          "question": "Menurut **Playbook Eksekusi (SOP Trading)** Bab 12, bagaimana penempatan entry dan proteksi yang benar pada **Skenario A (Liquidity Sweep)** dan **Skenario B (Liquidity Run)**?",
          "options": [
            "Pada kedua skenario langsung klik Market Order di ujung candle penembusan tanpa Stop Loss",
            "**Skenario A (Sweep):** Limit Order di FVG/IFVG pasca-MSS, SL di luar ekstrem *wick* sweep + jarak ekstra **`5–10 pips`** untuk Gold, target *Opposing Liquidity* min R:R **`1:2`–`1:3`**; **Skenario B (Run):** jangan FOMO di ujung candle, tunggu *retracement* & *respect* pada FVG/Breaker area *breakout* menuju *Next ERL*",
            "**Skenario A:** SL cukup 1 pip di ujung wick; **Skenario B:** langsung Counter-Trend Sell di setiap FVG",
            "Keduanya hanya boleh dieksekusi di timeframe Monthly tanpa melihat M5/M1"
          ],
          "answerIndex": 1,
          "explanation": "SOP Skenario A mensyaratkan konfirmasi MSS/IFVG + buffer SL 5–10 pips khas Gold (R:R min 1:2–1:3), sementara SOP Skenario B melarang FOMO di ujung candle dan menunggu retracement + respect di FVG/Breaker searah tren."
        }
      ]
    },

    {
      id: "level-likuiditas-kunci-xauusd",
      number: 13,
      levelId: 2,
      bookFormat: true,
      feynmanStyle: true,
      title: "Draw on Liquidity (DOL): Cara Menentukan Tujuan Utama Pergerakan Harga",
      subtitle: "Memahami ke mana arah magnet harga Gold (XAU/USD) bergerak agar tidak asal nebak sinyal di tengah jalan.",
      readMinutes: 6,
      diagramId: "key-liquidity-levels",
      diagramAfterSection: 2,
      summary: "Draw on Liquidity (DOL) adalah magnet tujuan utama harga—baik berburu Stop Loss di luar (ERL) maupun mengisi kekosongan FVG di dalam (IRL).",
      bookSections: [
        {
          "number": "13.1",
          "heading": "Apa Itu Draw on Liquidity (DOL)?",
          "calloutTop": {
            "tone": "info",
            "kicker": "Ikhtisar",
            "body": "Bias memberimu **kompas** (naik atau turun). **`DOL`** memberimu **koordinat GPS** (harga mau berhenti dan Take Profit di angka berapa)."
          },
          "paragraphs": [
            "**Draw on Liquidity (`DOL`)** adalah magnet tujuan utama ke mana harga di chart akan ditarik berikutnya. Harga pasar tidak bergerak acak — ia bergerak seperti misil pencari panas, tetapi yang dicari adalah **uang (`Liquidity`)**.",
            "**Analogi gampangnya:** bayangkan market seperti mobil, `Liquidity` adalah bensinnya, dan `DOL` adalah **SPBU terdekat yang paling menggoda** untuk didatangi supaya mobil bisa terus melaju."
          ],
          "media": [
            {
              "src": "images/sketches/bab-13-bensin.svg",
              "alt": "Sketsa analogi Liquidity sebagai bahan bakar market dan Origin menuju DOL Fresh",
              "caption": "Tanpa bahan bakar likuiditas, harga tidak punya tenaga untuk bergerak jauh."
            }
          ],
          "callout": {
            "tone": "warn",
            "kicker": "Pesan Penting",
            "body": "*\"Jika kamu membuka chart dan tidak tahu di mana letak likuiditasnya, bersiaplah — karena uang KAMULAH yang akan menjadi likuiditasnya.\"*"
          }
        },
        {
          "number": "13.2",
          "heading": "Dua Jenis Target Magnet: Stop Hunt vs Rebalance",
          "paragraphs": [
            "Bukan cuma soal \"target di atas\" atau \"target di bawah\". Magnet `DOL` selalu mengarah ke salah satu dari dua tujuan berikut:"
          ],
          "media": [
            {
              "src": "images/bab13/dua-jenis-magnet.png",
              "alt": "Diagram dua jenis target magnet DOL: Stop Hunt menuju External Liquidity vs Rebalance menuju Internal Liquidity",
              "caption": "Ringkasan dua logika DOL: berburu Stop Loss di luar (Stop Hunt) atau mengisi celah kosong di dalam (Rebalance)."
            }
          ],
          "parts": [
            {
              "subHeading": "a) Stop Hunt — Menuju External Liquidity (ERL)",
              "paragraphs": [
                "Harga ditarik ke batas luar untuk menyapu tumpukan *Stop Loss* dan *pending order* di titik yang terlihat jelas semua orang:"
              ],
              "bullets": [
                "**Old Highs / Old Lows:** Puncak atau dasar beberapa hari sampai minggu lalu.",
                "**PDH / PDL:** Puncak dan dasar hari kemarin — **magnet harian nomor satu** di Gold (`XAU/USD`).",
                "**Asia / London High–Low:** Batas kotak sesi yang paling sering disapu saat jam sesi berganti.",
                "**Equal Highs / Equal Lows (`EQH`/`EQL`):** Dua pucuk atau dua dasar yang sejajar. Ritel mengira ini tembok kuat (*Double Top/Bottom*), padahal bagi Smart Money ini **prasmanan likuiditas**."
              ],
              "media": [
                {
                  "src": "images/sketches/bab-13-erl-irl.svg",
                  "alt": "Sketsa perbandingan External Liquidity (ERL) vs Internal Liquidity (IRL)",
                  "caption": "Peta utuh perbedaan target Stop Hunt (ERL di batas luar) vs Rebalance (IRL di dalam range)."
                }
              ]
            },
            {
              "subHeading": "b) Rebalance — Menuju Internal Liquidity (IRL)",
              "paragraphs": [
                "Harga ditarik masuk kembali ke **dalam range** untuk menyeimbangkan pergerakan yang terlalu cepat dan tergesa-gesa:"
              ],
              "bullets": [
                "**Fair Value Gap (`FVG`):** Celah kosong bekas dorongan candle cepat (*Displacement*) yang belum terisi.",
                "**Order Block (`OB`):** Bekas pijakan order besar institusi sebelum harga melesat."
              ]
            }
          ],
          "callout": {
            "tone": "tip",
            "title": "Aturan Emas: Hanya Targetkan Level yang Masih FRESH!",
            "body": "Begitu level `PDH`, `PDL`, atau `Asia High/Low` sudah ditembus dan disapu, statusnya berubah dari **FRESH** menjadi **TAKEN** (bensinnya sudah habis). Jangan dijadikan target utama lagi — pindah ke pool **FRESH** berikutnya."
          }
        },
        {
          "number": "13.3",
          "heading": "Hierarki DOL — Tidak Semua Likuiditas Setara",
          "paragraphs": [
            "Likuiditas di chart Weekly/Daily punya gaya gravitasi jauh lebih besar daripada likuiditas di M15 atau M5. Cara bacanya wajib urut dari atas ke bawah:"
          ],
          "table": {
            "caption": "Urutan Kekuatan Magnet Liquidity (Top-Down)",
            "headers": [
              "Level",
              "Contoh Target",
              "Fungsi Utama"
            ],
            "rows": [
              [
                "**Makro** (`Monthly / Weekly`)",
                "`PWH / PWL`, Old High & Low mingguan",
                "Menentukan arah besar minggu ini"
              ],
              [
                "**Menengah** (`Daily / H4`)",
                "`PDH / PDL`, `FVG H4/Daily`",
                "Menentukan arah harian & target utama (`DOL 2`)"
              ],
              [
                "**Mikro** (`H1 / M15 / M5`)",
                "`Asia / London H-L`, Intraday swing",
                "Target cepat / Take Profit awal (`DOL 1`)"
              ]
            ]
          },
          "callout": {
            "tone": "info",
            "kicker": "Aturan Emas Siklus",
            "body": "**\"Dari Eksternal ke Internal, dari Internal ke Eksternal.\"** Begitu harga baru menyapu `External Liquidity` (misalnya `PDH`), magnet berikutnya sering berbalik mengisi `Internal Liquidity` (`FVG` terdekat) — lalu berangkat lagi keluar."
          }
        },
        {
          "number": "13.4",
          "heading": "Cara Menentukan DOL Harian Secara Praktis",
          "paragraphs": [
            "Jangan menebak arah dari tengah kotak. Selalu cari **Origin** (titik asal di mana harga baru saja mengambil bensin) lebih dulu:"
          ],
          "numbered": [
            "**Look Left (Geser Chart ke Kiri):** Lihat area paling menggoda yang masih **FRESH** (belum tersentuh) — `Asia High/Low`, `PDH/PDL`, atau `FVG H1/H4`.",
            "**Tunggu Sweep Pertama (Wait for First Sweep):** Kalau harga pukul `12:00–14:00 WITA` (`11:00–13:00 WIB`) masih diam di tengah (`±50%`) antara `PDH` dan `PDL`, **Origin belum lahir**. Tahan tangan sampai London membuka dan menyapu salah satu sisi dulu.",
            "**Pisahkan Target Menjadi `DOL 1` & `DOL 2` + Cek Jalur (`LRLR` vs `HRLR`):** Kalau jalur searah `H4/H1` dan bersih tanpa halangan (**`LRLR`**), bidik `DOL 1` (`Asia High/Low`) sebagai TP1 lalu tahan ke `DOL 2` (`PDH/PDL`). Kalau jalurnya penuh halangan `OB/FVG` lawan (**`HRLR`**), amankan profit di `DOL 1`.",
            "**Kunci Batas Salah (Invalidasi):** Tandai ujung ekor *Origin*. Jika candle `M15/H1` menutup *body* melewati ujung ekor itu, rencana `DOL` otomatis batal."
          ],
          "exampleBox": {
            "title": "Contoh Sederhana di Chart Gold (XAU/USD — Sesi London)",
            "rows": [
              {
                "label": "1. Kondisi Awal (14:45 WITA / 13:45 WIB)",
                "detail": "Tren `H1` lagi naik (**Bullish**). `Asia Low` di `2.646`, `Asia High` di `2.654`, dan `PDH` kemarin di `2.672` masih **Fresh**. Harga di `2.650` (tengah kotak) → belum boleh nebak, tunggu sweep dulu."
              },
              {
                "label": "2. Origin Lahir (15:15 WITA / 14:15 WIB)",
                "detail": "London buka, harga turun cepat menusuk `Asia Low 2.646` sampai `2.643,50`, lalu candle `M15` naik lagi dan tutup *body* di `2.647,80`. Bensin bawah sudah terisi → **Origin bawah sah di `2.643,50`**."
              },
              {
                "label": "3. Target Magnet & Batas Salah",
                "detail": "Jalur ke atas bersih (**`LRLR`**). Target **`DOL 1` (`TP1`)** = `Asia High 2.654` (`+62 pips`). Target **`DOL 2` (`TP2`)** = `PDH 2.672` (`+242 pips`). Skenario batal kalau candle `M15/H1` tutup *body* di bawah `2.643,50`."
              }
            ]
          }
        },
        {
          "number": "13.5",
          "heading": "5 Pertanyaan Latihan & Kesalahan yang Sering Bikin Kena SL",
          "paragraphs": [
            "Setiap kali baru membuka chart `XAU/USD`, biasakan jawab 5 pertanyaan singkat ini secara berurutan:"
          ],
          "numbered": [
            "High penting terdekat ada di mana?",
            "Low penting terdekat ada di mana?",
            "Mana yang **sudah diambil (`TAKEN`)**?",
            "Mana yang **masih segar (`FRESH`)**?",
            "Dari reaksi terbaru, mana yang paling masuk akal jadi target berikutnya?"
          ],
          "parts": [
            {
              "subHeading": "3 Kesalahan Pemula yang Wajib Dihindari",
              "bullets": [
                "**Mengira Equal Highs/Lows (`EQH`/`EQL`) itu tembok kuat:** Padahal dua puncak sejajar justru seperti tulisan *\"Stop Loss ngumpul di sini!\"* — sangat sering ditembus lebih dulu.",
                "**Membidik level yang sudah `TAKEN`:** Kalau `PDH` sudah tersapu tadi pagi, jangan jadikan target utama lagi nanti malam.",
                "**Memaksa target terlalu jauh (`Overreaching`):** Rata-rata gerak harian Gold (`ADR`) sekitar `$40–$50`. Kalau hari ini sudah jalan `$40`, jangan paksa target masih `$35` lagi — ambil `DOL 1` yang realistis."
              ]
            }
          ],
          "paragraphsAfter": [
            "Ingat satu aturan sederhana dari bab ini: **Daily Bias memberi kompas (Utara atau Selatan), sedangkan DOL memberi koordinat GPS (sampai angka berapa harga dijemput).** Jika keduanya sudah jelas di chart sebelum sesi dibuka, mencari peluang entry akan terasa jauh lebih tenang."
          ]
        }
      ],
      keyTakeaways: [
        "**`DOL` = Koordinat GPS harga**: bukan menebak pola kecil, melainkan membaca ke `ERL` (**Stop Hunt**) atau `IRL` (**Rebalance FVG/OB**) mana harga ditarik.",
        "Hanya targetkan kolam likuiditas yang masih **FRESH**; begitu tersapu (`TAKEN`), pindahkan target ke level Fresh berikutnya.",
        "Mulai dari **Origin** terbaru (`Sweep` ujung range atau pantulan `FVG H1`), pisahkan target **`DOL 1` (`TP1`)** & **`DOL 2` (`TP2`)**, dan cek jalur **`LRLR` vs `HRLR`**.",
        "Saat harga masih di tengah range (`±50%`) tanpa sweep di kedua sisi, pakai aturan **Wait for First Sweep** sampai sesi London/NY membuka arah."
      ],
      bridgeNext: "Setelah punya **koordinat GPS (`DOL 1` & `DOL 2`)**, langkah selanjutnya adalah menyusun **kompas harian (`Daily Bias`)** setiap pagi sebelum sesi aktif dibuka. Kita lanjut ke **Bab 14: Menentukan Daily Bias & Membaca Arah Candle Harian**.",
      conceptBlocks: [
        {
          "heading": "Draw on Liquidity (DOL): Magnet ERL vs IRL & Mekanisme Origin → DOL",
          "paragraphs": [
            "Draw on Liquidity adalah magnet tujuan utama harga: External Range Liquidity (ERL Fresh: PWH/PWL, PDH/PDL, Asia/London H-L, EQH/EQL) saat Stop Hunt, atau Internal Range Liquidity (IRL: FVG/OB HTF) saat Rebalance.",
            "Selalu berangkat dari Origin terbaru, nilai kebersihan jalur (LRLR vs HRLR), pisahkan DOL 1 (TP1) & DOL 2 (TP2), dan tetapkan batas invalidasi di ujung Origin."
          ]
        }
      ],
      mappingSteps: [
        "Tandai level yang masih FRESH (PWH/PWL, PDH/PDL, Asia/London High-Low, dan FVG H1/H4).",
        "Cek Origin terbaru: sisi mana yang baru disapu (wick sweep + body close kembali masuk) atau FVG mana yang baru memantul searah H4/H1.",
        "Cek jalan menuju target (`LRLR` bersih vs `HRLR` berbatu), pasang `DOL 1` (`TP1`) + `DOL 2` (`TP2`), lalu kunci batas salah di ujung Origin."
      ],
      decisionTree: [
        {
          "condition": "Harga masih diam di tengah (`50%`) antara `PDH` dan `PDL`, belum menyapu `Asia High` maupun `Asia Low`.",
          "action": "Jangan nebak arah dulu (**Wait for First Sweep**). Tunggu sesi London/NY menyapu salah satu ujung untuk melahirkan **Origin**."
        },
        {
          "condition": "Harga baru menyapu `Asia Low` dengan wick lalu tutup kembali di dalam, struktur `H1` naik, dan `PDH` masih Fresh (`LRLR`).",
          "action": "Targetkan **`DOL 1` ke `Asia High`** dan **`DOL 2` ke `PDH` Fresh**; batas batal jika candle menutup *body* di bawah ujung ekor sweep."
        },
        {
          "condition": "Di tengah jalan menuju `PDH` ada `Bearish Order Block H4` dan gerak harian Gold sudah mendekati `85%` ADR.",
          "action": "Jalur termasuk **`HRLR`** — amankan profit lebih cepat di **`DOL 1`** sebelum menyentuh area `OB H4` tersebut."
        }
      ],
      failedCase: {
        "title": "Terjebak Membidik Level yang Sudah TAKEN",
        "context": "Trader tetap memasang target Buy di `PDH` padahal 30 menit sebelumnya harga sudah menyapu `PDH` dengan ekor panjang dan tutup kembali di bawahnya.",
        "whyFailed": "`PDH` sudah berubah status menjadi **TAKEN** dan justru jadi titik **Origin** berbalik turun menuju `FVG` dalam atau `SSL` di bawah."
      },
      validRules: [
        "Selalu hubungkan Origin terbaru (sisi yang baru disapu atau memantul) menuju `DOL Fresh` searah `H4`/`H1`.",
        "Pisahkan `DOL 1` (`TP1`) dan `DOL 2` (`TP2`), serta sesuaikan dengan sisa ruang gerak harian Gold (`ADR`)."
      ],
      invalidRules: [
        "Menebak target `DOL` saat harga masih di tengah range tanpa sweep Origin.",
        "Memaksakan target ke level likuiditas yang sudah berstatus `TAKEN`."
      ],
      xauScenario: {
        "context": "Pukul 15:15 WITA (14:15 WIB), tren H1 naik, Gold menyapu `Asia Low 2.646,00` hingga `2.643,50` lalu menutup body kembali di `2.647,80`.",
        "steps": [
          "Origin bawah sah = Sweep `Asia Low` di `2.643,50` dengan jalur bersih (`LRLR`) ke atas.",
          "Target **`DOL 1`** di `Asia High 2.654,00` (`+62 pips`) dan **`DOL 2`** di `PDH Fresh 2.672,00` (`+242 pips`), batal jika `M15/H1` body close di bawah `2.643,50`."
        ]
      },
      goldenRules: [
        "Jangan menebak di tengah kotak — baca dari **Origin** (bensin yang baru diambil) ke **DOL Fresh** berikutnya."
      ],
      practiceCta: {
        "label": "Lihat Target DOL Live di Cockpit Mapping",
        "description": "Bandingkan langsung target DOL aktif, kolam likuiditas BSL/SSL Fresh, dan Dealing Range Gold di Cockpit Mapping.",
        "href": "../mapping/index.html"
      },
      quiz: [
        {
          "question": "Mengapa level `PDH` atau `Asia High` yang baru saja ditembus dan disapu bersih tidak boleh lagi dijadikan target `DOL` utama berikutnya?",
          "options": [
            "Karena statusnya sudah berubah dari **FRESH** menjadi **TAKEN**, sehingga tumpukan *Stop Loss* dan order di level tersebut sudah terkuras",
            "Karena MT5 otomatis menghapus garis horizontal setelah disentuh",
            "Karena `PDH` hanya berlaku pada hari Senin pagi saja",
            "Karena setelah disentuh harga pasti diam di tempat sepanjang minggu"
          ],
          "answerIndex": 0,
          "explanation": "Begitu kolam likuiditas tersapu, statusnya berubah menjadi TAKEN. Harga akan mencari kolam likuiditas FRESH berikutnya atau kembali mengisi FVG (IRL)."
        },
        {
          "question": "Tren `H1` Gold sedang **Bullish**, `PDH 2.672` masih Fresh, dan saat London buka harga turun menyapu **Asia Low `2.646`** dengan *wick* hingga `2.643,50` lalu tutup kembali di atasnya. Bagaimana susunan `Origin → DOL 1 → DOL 2` yang tepat?",
          "options": [
            "Origin di `2.672`, target turun ke `2.600`",
            "Origin bawah di `2.643,50` (sweep SSL) → **`DOL 1` ke `Asia High` (`2.654`)** → **`DOL 2` ke `PDH` Fresh (`2.672`)**",
            "Tidak ada DOL karena Asia Low sudah hilang",
            "Langsung targetkan PWL 3 bulan lalu sejauh -$120"
          ],
          "answerIndex": 1,
          "explanation": "Setelah Origin sweep bawah (Asia Low) terbentuk searah tren H1 Bullish, target magnet naik bertahap ke Asia High (DOL 1) lalu PDH (DOL 2)."
        },
        {
          "question": "Apa beda kondisi jalur **`LRLR`** vs **`HRLR`** saat membidik target `DOL 2` di `XAU/USD`?",
          "options": [
            "`LRLR` hanya muncul saat pasar tutup akhir pekan",
            "**`LRLR`** adalah jalur bersih minim hambatan searah HTF (cocok tahan sampai `DOL 2`), sedangkan **`HRLR`** penuh `OB/FVG` lawan atau melawan tren H4 sehingga lebih aman ambil profit di `DOL 1`",
            "`HRLR` selalu melesat 200 pips dalam 2 menit tanpa koreksi",
            "Keduanya tidak memengaruhi penentuan TP1 dan TP2"
          ],
          "answerIndex": 1,
          "explanation": "Menilai kebersihan jalur (LRLR vs HRLR) mencegah kamu nekat menahan TP2 tepat di depan area OB/FVG besar berlawanan."
        },
        {
          "question": "Pukul `13:30 WITA` (`12:30 WIB`), harga Gold berada tepat di tengah (`50%`) antara `PDH` dan `PDL`, belum menyapu `Asia High` maupun `Asia Low`. Apa sikap paling disiplin?",
          "options": [
            "Langsung buka BUY dan SELL bersamaan supaya pasti kena salah satu",
            "Pakai aturan **Wait for First Sweep** — jangan nebak arah sampai salah satu ujung kotak disapu lebih dulu untuk membentuk **Origin**",
            "Menebak turun karena merasa harga sudah mahal",
            "Memperbesar lot 3 kali lipat di tengah kotak"
          ],
          "answerIndex": 1,
          "explanation": "Di tengah kotak tanpa Origin, arah magnet belum jelas. Menunggu sweep pertama memberi bukti ke sisi mana harga akan bergerak."
        },
        {
          "question": "Kapan skenario `DOL` naik pasca-sweep `Asia Low 2.643,50` dinyatakan **resmi BATAL**?",
          "options": [
            "Saat muncul 1 candle merah kecil di M1",
            "Saat candle timeframe kerja (`M15`/`H1`) berbalik dan **menutup body** menembus ke bawah titik ekor Origin `2.643,50`",
            "Saat harga baru naik $2 menuju Asia High",
            "Saat spread berada di angka normal $0,25"
          ],
          "answerIndex": 1,
          "explanation": "Kalau titik ekor Origin ditembus oleh penutupan body candle, penolakan awal dinyatakan gagal dan arah magnet berpindah ke likuiditas bawah berikutnya."
        }
      ]
    }
  ];

  return { LEVELS, LESSONS };
});
