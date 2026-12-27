/* Amy FX Academy — Bagian III Lanjutan & Bagian V Penutup (Bab 14–17 & Bab 28–30)
 * Feynman & Visual Whiteboard Edition
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.AmyAcademyPart3 = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  "use strict";
  const LEVELS = [
    {
      "id": 5,
      "code": "Level 05",
      "title": "Waktu, Killzone WITA & Playbook Harian",
      "tagline": "Dalam ICT, Time > Price. Kuasai siklus AMD, jam emas Killzone WITA, proteksi News Lock, Daily Bias, dan SOP harian."
    },
    {
      "id": 6,
      "code": "Level 06",
      "title": "Risiko, Psikologi & Konsistensi Profit",
      "tagline": "Kunci terakhir scalper profesional: sizing lot matematis, manajemen posisi anti-panik, psikologi baja, dan protokol 100 sample."
    }
  ];
  const LESSONS = [
    {
      id: "siklus-amd-judas-swing",
      number: 15,
      levelId: 2,
      bookFormat: true,
      feynmanStyle: true,
      title: "Siklus Harian ICT: Power of Three (AMD), NY Midnight Open & Judas Swing",
      subtitle: "Membongkar drama tiga babak harian Smart Money: kotak tidur Asia (A), tipuan Judas Swing London (M), hingga ekspansi asli (D) memakai patokan NYMO.",
      readMinutes: 6,
      diagramId: "amd-power-of-three",
      diagramAfterSection: 1,
      summary: "Hampir setiap hari pasar Gold memutar skrip Power of Three (`AMD`): menabung SL di Asia (Accumulation), menipu ritel di awal London/NY (Manipulation / Judas Swing), lalu berlari ke arah asli (Distribution).",
      bookSections: [
        {
          "number": "15.1",
          "heading": "Tiga Babak Harian: Accumulation, Manipulation & Distribution",
          "calloutTop": {
            "tone": "info",
            "kicker": "Pegang Konsep Ini",
            "body": "Gerakan kencang pertama tepat saat London buka (**`Judas Swing`**) sering kali adalah **TIPUAN** untuk mengambil bensin ke arah yang salah sebelum harga berbalik ke arah sebenarnya!"
          },
          "paragraphs": [
            "**Power of Three (`PO3` / `AMD`) adalah** siklus harian yang hampir selalu diputar oleh algoritma institusional di Gold (`XAU/USD`). Bayangkan sebuah pertunjukan teater tiga babak dari pagi hingga malam:",
            "1. **Babak I — `Accumulation` (Kumpul Tenaga di Sesi Asia):** Harga mondar-mandir pelan di dalam kotak sempit (`07:00–14:00 WITA / 06:00–13:00 WIB`). Trader mengantuk, padahal ribuan order dan Stop Loss sedang menumpuk di atap (**Asia High**) dan lantai (**Asia Low**) kotak ini.",
            "2. **Babak II — `Manipulation` (`Judas Swing` di Pembukaan London/NY):** Saat sesi London dibuka (`15:00 WITA / 14:00 WIB`), harga tiba-tiba menembak tajam ke satu sisi kotak — membuat ritel mengira tren besar sudah mulai dan buru-buru mengejar. Padahal gerakan palsu itulah **Judas Swing**: ia cuma memanen Stop Loss sisi tersebut!",
            "3. **Babak III — `Distribution` (Arah Sebenarnya):** Begitu Stop Loss kotak terambil dan menyentuh area `FVG/OB` timeframe besar, harga berbalik agresif melesat menuju target `DOL` seharian!"
          ],
          "media": [
            {
              "src": "images/sketches/bab-15.svg",
              "alt": "Sketsa siklus harian Power of Three AMD, garis NY Midnight Open (NYMO), dan Judas Swing",
              "caption": "Amati bagaimana harga Asia diam di sekitar NYMO, lalu Judas Swing menyelam ke bawah NYMO untuk memberi kita harga BUY diskon!"
            }
          ]
        },
        {
          "number": "15.2",
          "heading": "Rahasia NY Midnight Open (`NYMO` — 12:00 WITA / 11:00 WIB EDT)",
          "paragraphs": [
            "Trader ritel memakai garis pembukaan candle Daily MT5 jam `05:00/06:00 WITA`. Padahal algoritma bank-bank di Wall Street menyalakan titik nol harian mereka tepat tengah malam waktu New York (**`00:00 NY Time`**, yaitu **`12:00 WITA` / `11:00 WIB` saat musim panas EDT**, atau `13:00 WITA` / `12:00 WIB` saat EST). Garis horizontal dari detik jam itu disebut **`NY Midnight Open (NYMO)`**.",
            "Mengapa garis **NYMO** ini sangat berguna? **Karena ia berfungsi sebagai patokan harga adil hari ini!**",
            "Aturannya luar biasa sederhana: jika **Daily Bias kamu Bullish**, jangan pernah membeli jauh **di atas** garis `NYMO` (kemahalan!). Tunggu `Judas Swing` menjatuhkan harga **ke bawah garis `NYMO`** — di sanalah zona beli terbaik dengan risiko paling kecil. Sebaliknya jika Bias Bearish, tunggu harga naik **di atas `NYMO`** baru cari entry Sell! Ingat: `NYMO` adalah **filter area murah/mahal**, BUKAN tombol langsung entry tanpa konfirmasi struktur."
          ]
        },
        {
          "number": "15.3",
          "heading": "Contoh Skrip AMD Bullish di Chart Gold (`XAU/USD`)",
          "paragraphs": [
            "Lihat bagaimana skrip `AMD` + `NYMO` membantu kamu tenang menunggu daripada ikut terjebak FOMO pagi-sore:"
          ],
          "exampleBox": {
            "title": "Kronologi Harian Bullish AMD pada Gold (WITA / WIB)",
            "rows": [
              {
                "label": "07:00–14:00 WITA / 06:00–13:00 WIB (A)",
                "detail": "Asia Range terbentuk rapi antara **`2.648–2.654`**. Tepat pukul `12:00 WITA / 11:00 WIB`, catat garis **`NYMO`** di `2.651`."
              },
              {
                "label": "15:10 WITA / 14:10 WIB — Judas Swing (M)",
                "detail": "London dibuka, harga terjun cepat ke **`2.644`** menyapu `Asia Low 2.648` tepat **di bawah `NYMO 2.651`** (masuk `FVG H1`). Ritel panik klik SELL — padahal kita bersiap!"
              },
              {
                "label": "15:30–22:00 WITA / 14:30–21:00 WIB (D)",
                "detail": "`M5` mematahkan struktur ke atas (`MSS`) + meninggalkan `Bullish FVG`. Entry BUY di **`2.647`** (masih di bawah `NYMO`), lalu harga meledak ke `2.668` (`+210 pips`)!"
              }
            ]
          },
          "callout": {
            "tone": "warn",
            "title": "Jangan Entry Jika Sesi Asia Sudah Meledak Terlalu Lebar",
            "body": "Jika kotak Asia (`07:00–14:00 WITA / 06:00–13:00 WIB`) sudah membengkak di atas **`$20–$25`** (misal karena berita pagi), energi `AMD` sering sudah terkuras. Tunggu kotak konsolidasi baru di sesi New York."
          }
        }
      ],
      keyTakeaways: [
        "**Power of Three (`AMD`)** berjalan tiap hari: kotak **Accumulation** (Asia) → tipuan **Manipulation (`Judas Swing`)** → ekspansi **Distribution** (London/NY).",
        "Tarik garis horizontal tepat di **`00:00 NY` (`NY Midnight Open` = `12:00 WITA` / `11:00 WIB` EDT; `13:00 WITA` / `12:00 WIB` EST)**.",
        "Patokan filter anti-pucuk: jika Bias Bullish **tunggu harga turun di bawah `NYMO`**; jika Bearish tunggu naik di atas `NYMO`.",
        "`NYMO` adalah **filter murah/mahal**, tetap tunggu **Sweep + MSS/FVG** di `M5` sebelum masuk."
      ],
      bridgeNext: "Kamu kini mengenal drama tiga babak harian dan lokasi manis di atas/bawah garis `NYMO`. Sekarang kita kunci **jadwal jam menit yang paling akurat** agar kamu tahu persis kapan harus buka layar dan kapan tutup laptop. Lanjut ke **Bab 16: Waktu Institusional — Killzone, Silver Bullet & Macro 20 Menit**.",
      conceptBlocks: [
        {
          "heading": "Power of Three (AMD), NY Midnight Open & Judas Swing",
          "paragraphs": [
            "AMD membagi siklus harian menjadi Accumulation (Asia), Manipulation/Judas Swing (sweep awal London/NY), dan Distribution. NYMO (00:00 NY) bertindak sebagai filter zona diskon/premium harian."
          ]
        }
      ],
      mappingSteps: [
        "Tandai garis Asia High & Asia Low sebelum jam 15:00 WITA / 14:00 WIB.",
        "Tarik garis horizontal NY Midnight Open (`12:00 WITA / 11:00 WIB` saat EDT atau +1 jam saat EST).",
        "Saat Bias Bullish, tunggu Judas Swing menyapu Asia Low di bawah NYMO dan konfirmasi MSS M5 sebelum Buy."
      ],
      decisionTree: [
        {
          "condition": "Daily Bias Bullish, London baru buka lalu harga jatuh tajam di bawah Asia Low dan di bawah garis NYMO.",
          "action": "Pantau potensi **Judas Swing** — jangan ikut panik Sell; cari MSS/CISD naik di M5 untuk Buy."
        },
        {
          "condition": "Daily Bias Bullish, tapi harga pagi ini sudah terbang jauh $18 di atas garis NYMO tanpa menyapu bawah.",
          "action": "Harga sudah kemahalan (Premium) — tahan tangan jangan mengejar Buy di pucuk."
        }
      ],
      failedCase: {
        "title": "Tertipu Gerakan Pertama Pembukaan London (Judas Swing)",
        "context": "Daily Bias Bullish, namun saat 15:05 WITA / 14:05 WIB harga menembus Asia Low 20 pips dan trader langsung ikut SELL.",
        "whyFailed": "Gerakan turun 20 pips tersebut hanyalah Manipulation (Judas Swing) untuk mengisi order beli besar sebelum distribusi naik 200 pips."
      },
      validRules: [
        "Selalu cocokkan posisi entry terhadap garis NYMO (Buy di bawah NYMO, Sell di atas NYMO).",
        "Pastikan Judas Swing disertai konfirmasi MSS/FVG sebelum counter-gerakan awal sesi."
      ],
      invalidRules: [
        "Menjadikan garis NYMO sebagai level limit order buta tanpa konfirmasi struktur.",
        "FOMO mengejar breakout awal sesi London di sisi yang searah tanpa menimbang Asia High/Low."
      ],
      xauScenario: {
        "context": "Asia Range 2.648–2.654, NYMO 2.651, Bias H4 Bullish.",
        "steps": [
          "Biarkan Judas Swing London turun ke 2.644 (di bawah NYMO).",
          "Eksekusi Buy di M5 FVG sekitar 2.647 dengan SL di bawah 2.644 dan target ke 2.668+."
        ]
      },
      goldenRules: [
        "Di pembukaan sesi London, jangan ikut lari bersama kerumunan pertama — cek dulu apakah mereka sedang digiring masuk perangkap Judas Swing."
      ],
      practiceCta: {
        "label": "Latih Deteksi Judas Swing di 100 Kasus ICT",
        "description": "Uji ketepatan membaca perbedaan gerakan tipuan Judas Swing dari kelanjutan tren pada skenario chart Gold.",
        "href": "trading-practice/index.html"
      },
      quiz: [
        {
          "question": "Pada hari **Daily Bullish**, mengapa candle harian pada `XAU/USD` hampir selalu membentuk *Lower Wick* lebih dulu melalui **Judas Swing** sebelum melesat naik?",
          "options": [
            "Karena server broker selalu mengalami error di pembukaan London",
            "Untuk mengeksekusi fase **Manipulation**: mendorong harga turun di bawah `NY Midnight Open` guna memicu *Sell Stop* ritel di bawah `Asia Low` dan mengisi order **Buy** institusi pada harga diskon",
            "Karena semua bank di Eropa tutup di jam pembukaan London",
            "Agar indikator Moving Average bisa bersilangan ke bawah"
          ],
          "answerIndex": 1,
          "explanation": "Judas Swing memicu Sell Stop di bawah Asia Low sebagai counterparty bagi order Buy institusi pada harga murah (di bawah NY Midnight Open) sebelum fase Distribution naik."
        },
        {
          "question": "Pukul berapakah garis **NY Midnight Open (`00:00 NY`)** terbentuk dalam standar waktu **WITA (`UTC+8`)**?",
          "options": [
            "00:00 WITA sepanjang tahun",
            "**`12:00 WITA`** saat Musim Panas AS (`EDT`, +12 jam) dan **`13:00 WITA`** saat Musim Dingin AS (`EST`, +13 jam)",
            "06:00 WITA saat EDT dan 07:00 WITA saat EST",
            "20:00 WITA setiap hari"
          ],
          "answerIndex": 1,
          "explanation": "00:00 NY ditambah 12 jam (EDT) = 12:00 WITA (11:00 WIB); ditambah 13 jam (EST) = 13:00 WITA (12:00 WIB)."
        },
        {
          "question": "Daily Bias XAU/USD hari ini **BEARISH**. Menurut aturan `NY Midnight Open`, di mana lokasi paling ideal untuk mencari entry **SELL** dan apa syarat konfirmasinya?",
          "options": [
            "Jauh di bawah NY Midnight Open setelah harga sudah turun -$25",
            "Di **atas** garis `NY Midnight Open` setelah **Judas Swing** naik menyapu `Asia High`/`BSL`, lalu terkonfirmasi **`MSS`/`CISD` + `FVG`** turun di `M5`",
            "Tepat di titik terendah pekan lalu",
            "Di jam rollover ketika spread melebar"
          ],
          "answerIndex": 1,
          "explanation": "Pada hari Bearish, menjual di atas NY Midnight Open menempatkan posisi di area Premium harian setelah Judas Swing terbentuk dan dikonfirmasi MSS/CISD."
        },
        {
          "question": "Bagaimana cara membedakan penurunan awal sesi London sebagai **Judas Swing** (akan berbalik naik) vs **Distribusi Bearish sejati**?",
          "options": [
            "Judas Swing hanya terjadi pada hari Jumat",
            "**Judas Swing** berlawanan dengan Daily Bias `D1`/`H4`, menyapu `Asia Low`/`SSL` atau menyentuh POI HTF dengan penolakan, lalu mencetak **`MSS`/`CISD` balik ke atas**; sedangkan distribusi sejati searah tren HTF dan melanjutkan `BOS` turun",
            "Keduanya bisa dibedakan cukup dari warna latar belakang TradingView",
            "Jika candle M1 berwarna merah maka pasti tren turun 1 minggu"
          ],
          "answerIndex": 1,
          "explanation": "Konteks HTF, lokasi sweep/POI HTF, serta konfirmasi MSS/CISD balik di M5 menjadi pembeda objektif antara manipulasi Judas Swing dan kelanjutan tren."
        },
        {
          "question": "Pada hari menjelang rilis berita makro besar seperti **FOMC** atau **NFP**, mengapa pola `AMD` tidak boleh dipaksakan selesai di Sesi London?",
          "options": [
            "Karena pasar tutup total di hari berita besar",
            "Karena harga sering tertahan datar (*double accumulation*) hingga rilis malam, sehingga fase manipulasi dan distribusi baru terjadi saat **Sesi New York**",
            "Karena NY Midnight Open tidak berlaku di bulan genap",
            "Karena Gold berhenti mengikuti USD saat berita besar"
          ],
          "answerIndex": 1,
          "explanation": "Pada hari katalis makro besar, pasar kerap tertahan konsolidasi panjang hingga rilis berita memicu manipulasi dan distribusi di Sesi NY."
        }
      ]
    },

    {
      id: "jadwal-killzone-wita-silver-bullet",
      number: 16,
      levelId: 2,
      bookFormat: true,
      feynmanStyle: true,
      title: "Waktu Institusional: Killzone, Silver Bullet & Macro 20 Menit (Panduan WITA)",
      subtitle: "Daftar jam kerja algoritma pasar paling efektif (London Killzone, NY AM, Silver Bullet 60 Menit & Macro xx:50–xx:10) lengkap dalam WITA / WIB.",
      readMinutes: 6,
      diagramId: "killzones-wita-timeline",
      diagramAfterSection: 1,
      summary: "Strategi Time & Price menuntut dua hal sekaligus: setup bagus di tempat yang tepat, DAN muncul pada jam kerja Killzone/Silver Bullet/Macro di zona waktu WITA / WIB.",
      bookSections: [
        {
          "number": "16.1",
          "heading": "Time and Price: Setup Rapi di Jam Salah Tetap Rentan Gagal",
          "calloutTop": {
            "tone": "info",
            "kicker": "Aturan Emas Waktu",
            "body": "**Time (Waktu) datang LEBIH DULU dari Price (Harga)!** Tidak perlu menatap chart 12 jam sehari — cukup hadir di 2–3 jam jendela aktif."
          },
          "paragraphs": [
            "**Killzone dan Silver Bullet adalah** jendela jam kerja spesifik di mana bank institusional dan algoritma pasar menyuntikkan volume terbesar ke grafik `XAU/USD`.",
            "Dalam metodologi ICT, konsep **`Time and Price`** artinya sinyal teknikal (`FVG`, `OB`, `Sweep`) hanya punya tenaga besar bila muncul di dalam jendela waktu khusus bernama **`Killzone`**, **`Silver Bullet`**, dan **`ICT Macro 20 Menit`**. Di luar jam itu, pergerakan Gold sering cuma seret dan rawan tipuan *spread*."
          ],
          "media": [
            {
              "src": "images/sketches/bab-16.svg",
              "alt": "Sketsa jam Killzone, jendela 60 menit Silver Bullet, dan siklus Macro 20 menit dalam WITA dan WIB",
              "caption": "Fokuskan tenagamu hanya pada 3 blok waktu inti ini — dan ingat pergeseran +1 jam saat AS memasuki musim dingin (EST, Nov–Mar)."
            }
          ]
        },
        {
          "number": "16.2",
          "heading": "Peta Lengkap Jam Kerja: Killzone & Silver Bullet (`WITA` / `WIB`)",
          "paragraphs": [
            "Simpan jadwal di bawah ini di sebelah monitormu (patokan utama menggunakan **musim panas AS `EDT`**, Maret–November; saat **musim dingin `EST`**, November–Maret, semua jam NY mundur **+1 jam lebih lambat**):"
          ],
          "table": {
            "caption": "Jadwal Jendela Aktif Gold (`EDT` · Tambah +1 Jam Saat `EST`)",
            "headers": [
              "Jendela Waktu",
              "Jam `WITA` / `WIB` (`EDT`)",
              "Karakter Khas & Cara Pakai"
            ],
            "rows": [
              [
                "**London Killzone**",
                "`15:00–18:00 WITA` / `14:00–17:00 WIB`",
                "Pembuka hari Eropa; paling sering menciptakan *High/Low of the Day* lewat *Judas Swing* menyapu Asia"
              ],
              [
                "**NY AM Killzone**",
                "`20:00–23:00 WITA` / `19:00–22:00 WIB`",
                "Puncak volume harian & rilis berita USD (`20:30 WITA` / `19:30 WIB`); kelanjutan atau pembalikan besar"
              ],
              [
                "**NY Silver Bullet AM**",
                "`23:00–00:00 WITA` / `22:00–23:00 WIB` (`10:00–11:00 NY`)",
                "Jendela 60 menit paling terkenal! Cukup tunggu 1 sapuan likuiditas terdekat lalu 1 entry `FVG` menuju target `DOL` terdekat"
              ],
              [
                "**London SB & NY PM SB**",
                "London: `16:00–17:00 WITA` (`15:00–16:00 WIB`) · NY PM: `03:00–04:00 WITA` (`02:00–03:00 WIB`)",
                "Jendela Silver Bullet alternatif jika tidak sempat hadir di jam AM"
              ]
            ]
          }
        },
        {
          "number": "16.3",
          "heading": "ICT Macro 20 Menit (`xx:50` s.d. `xx:10`): Jam Meledaknya Harga",
          "paragraphs": [
            "Pernah sadar kenapa di menit `22:48` Gold terlihat tidur diam, lalu tiba-tiba di `22:52` hingga `23:08` langsung lari kencang `$12` menyapu puncak atau mengisi `FVG`? Itu karena **ICT Macro 20 Menit**!",
            "Algoritma pengiriman harga menyalakan pergantian mesin setiap **10 menit sebelum hingga 10 menit sesudah pergantian jam kunci** (`xx:50` sampai `xx:10`), terutama pada:"
          ],
          "bullets": [
            "**London Open Macro:** `14:50–15:10 WITA` / `13:50–14:10 WIB` dan `16:03–16:20 WITA` / `15:03–15:20 WIB`.",
            "**NY Open & Cash Open Macro:** `20:50–21:10 WITA` / `19:50–20:10 WIB` (`08:50–09:10 NY`) & **`21:50–22:10 WITA` / `20:50–21:10 WIB`** (pembukaan bursa saham NY `09:30 NY` sangat eksplosif di Gold!).",
            "**NY Silver Bullet Start Macro:** `22:50–23:10 WITA` / `21:50–22:10 WIB` (`09:50–10:10 NY`).",
            "**Aturan Pakai:** Gunakan 20 menit ini sebagai **pemicu konfirmasi**, bukan menebak sebelum menit ke-`50`. Tunggu sapuan likuiditas di dalam jendela Macro → lalu ikut `FVG` baru yang tercetak saat Macro aktif!"
          ]
        },
        {
          "number": "16.4",
          "heading": "Contoh Eksekusi Model Silver Bullet NY AM (`23:00–00:00 WITA` / `22:00–23:00 WIB` EDT)",
          "paragraphs": [
            "Untuk kamu yang baru pulang kerja malam hari, jendela 60 menit **Silver Bullet NY AM (`23:00–00:00 WITA` / `22:00–23:00 WIB` saat EDT)** adalah salah satu sesi terbersih yang bisa dilatih tanpa mengorbankan jam tidur.",
            "Cara kerjanya cuma 3 langkah: pukul `22:45 WITA / 21:45 WIB`, tandai puncak dan lembah terdekat yang belum tersentuh; saat pukul `23:00` lewat, tunggu salah satu sisi disapu dan muncul dorongan balik cepat meninggalkan `FVG` di `M5`; masuk `Limit Order` di `FVG` tersebut menuju kolam `DOL` seberang dengan target `1:2`!"
          ]
        }
      ],
      keyTakeaways: [
        "Trading hanya di dalam **London Killzone** (`15:00–18:00 WITA` / `14:00–17:00 WIB`), **NY AM** (`20:00–23:00 WITA` / `19:00–22:00 WIB`), atau **Silver Bullet** (`23:00–00:00 WITA` / `22:00–23:00 WIB`).",
        "Model **Silver Bullet** sangat cocok untuk pekerja sibuk: cukup hadir 60 menit penuh, cari 1 *Sweep* + `FVG` menuju target `1:2` atau `DOL` terdekat.",
        "Manfaatkan **Macro 20 Menit (`xx:50–xx:10`)** untuk melihat ledakan arah sesungguhnya setelah pasar diam.",
        "Selalu sesuaikan +1 jam saat AS berpindah dari **`EDT`** (musim panas) ke **`EST`** (musim dingin, November–Maret)."
      ],
      bridgeNext: "Sekarang kamu pegang peta waktu normal harian. Masalahnya, beberapa kali dalam sebulan ada jadwal bom waktu ekonomi seperti **CPI, NFP, dan FOMC** yang bisa melompati Stop Loss dalam sepersekian detik. Lanjut ke **Bab 17: Berita Ekonomi USD & Protokol News Lock**.",
      conceptBlocks: [
        {
          "heading": "Killzones, Silver Bullet & ICT 20-Minute Macros",
          "paragraphs": [
            "Time & Price menuntut setup muncul dalam jendela aktif London/NY Killzone, jendela 60 menit Silver Bullet, atau dorongan algoritma pada Macro xx:50–xx:10 (menyesuaikan EDT/EST dalam WITA & WIB)."
          ]
        }
      ],
      mappingSteps: [
        "Set alarm HP untuk awal London Killzone (`15:00 WITA / 14:00 WIB`) dan NY AM (`20:00 WITA / 19:00 WIB`).",
        "Siapkan peta `BSL/SSL` 15 menit sebelum jendela Silver Bullet (`23:00–00:00 WITA / 22:00–23:00 WIB` EDT) dimulai.",
        "Amati ledakan `Displacement` & `FVG` di rentang Macro `xx:50–xx:10` searah Daily Bias."
      ],
      decisionTree: [
        {
          "condition": "Terlihat FVG bagus jam 11:30 WITA / 10:30 WIB saat sesi Asia sepi.",
          "action": "Jangan terburu-buru masuk — tunggu sampai jendela **London Killzone** (`15:00 WITA / 14:00 WIB`) terbuka."
        },
        {
          "condition": "Kalender berganti ke bulan Desember (musim dingin AS / `EST`).",
          "action": "Geser jam NY AM, pembukaan bursa `09:30 NY`, dan Silver Bullet **mundur +1 jam lebih malam** di jam WITA/WIB."
        }
      ],
      failedCase: {
        "title": "Overtrading Sepanjang Siang Di Luar Killzone",
        "context": "Trader menatap layar dari jam 09:00 sampai 14:00 WITA / 08:00–13:00 WIB dan mengeksekusi 4 posisi kecil di tengah kotak Asia.",
        "whyFailed": "Semua order mati kena spread dan bolak-balik sideways sebelum arah asli baru dimulai pukul 15:00 WITA / 14:00 WIB."
      },
      validRules: [
        "Hanya buka eksekusi di dalam Killzone, Silver Bullet, atau Macro 20 menit.",
        "Koreksi jam lokal otomatis saat perpindahan EDT ↔ EST."
      ],
      invalidRules: [
        "Trading impulsif di jam mati antara sesi Asia dan London.",
        "Lupa menandai Asia Range sebelum Killzone London dimulai."
      ],
      xauScenario: {
        "context": "Pukul `22:45 WITA / 21:45 WIB` (musim panas EDT) harga diam tipis di bawah High sesi sore `2.660`.",
        "steps": [
          "Saat masuk Macro `22:50–23:10 WITA / 21:50–22:10 WIB` (awal Silver Bullet NY AM), harga menyapu `2.660` lalu berbalik cepat mencetak MSS + Bearish FVG.",
          "Masuk SELL menargetkan SSL sesi NY pembukaan."
        ]
      },
      goldenRules: [
        "Trader profesional bukan yang paling lama duduk di depan layar — melainkan yang hadir tepat di jam bank-bank raksasa bekerja."
      ],
      practiceCta: {
        "label": "Pantau Status Killzone Live di Cockpit Mapping",
        "description": "Cek otomatis apakah jam sekarang sedang berada di Asia, London KZ, NY AM KZ, atau Dead Zone langsung di header Mapping.",
        "href": "../mapping/index.html"
      },
      quiz: [
        {
          "question": "Jam berapakah jendela **NY AM Silver Bullet (`10:00–11:00 NY`)** jika dikonversi secara eksak ke waktu **WITA (`UTC+8`)**?",
          "options": [
            "10:00–11:00 WITA sepanjang tahun",
            "**`22:00–23:00 WITA`** saat Musim Panas (`EDT`, +12 jam) dan **`23:00–00:00 WITA`** saat Musim Dingin (`EST`, +13 jam)",
            "14:00–15:00 WITA saat EDT",
            "08:00–09:00 WITA setiap pagi"
          ],
          "answerIndex": 1,
          "explanation": "10:00–11:00 NY + 12 jam (EDT) = 22:00–23:00 WITA (21:00–22:00 WIB); + 13 jam (EST) = 23:00–00:00 WITA (22:00–23:00 WIB)."
        },
        {
          "question": "Selain jam masuk yang tepat, apa **3 syarat wajib** agar setup **Silver Bullet** (`60 menit`) layak dieksekusi pada `XAU/USD`?",
          "options": [
            "Cukup melihat warna candle M1 hijau dua kali berturut-turut",
            "Masih ada **ruang gerak minimal `$10–$15`** menuju `DOL`, didahului **Sweep Liquidity / Inducement**, dan masuk di **FVG pertama pasca-`MSS`/`CISD`** di dalam jendela 60 menit",
            "Harus terjadi saat jam Daily Rollover `17:00 NY`",
            "Spread wajib di atas `$2,00` agar pergerakan cepat"
          ],
          "answerIndex": 1,
          "explanation": "Tanpa ruang gerak ≥ $10–$15 menuju DOL, harga berisiko mentok sebelum mencapai R:R sehat; pemicu sweep + FVG pertama pasca-MSS menjadi kunci presisi Silver Bullet."
        },
        {
          "question": "Mengapa momen **`09:30 NY` (`21:30 WITA` EDT / `22:30 WITA` EST)** sering memicu lonjakan sesaat sebelum **NY AM Silver Bullet** dimulai?",
          "options": [
            "Karena pasar tutup pada jam tersebut",
            "Karena merupakan jam **pembukaan bursa saham AS (*Equities Open*)** yang menyuntikkan lonjakan Liquidity dadakan dan sering menyapu *stop* singkat sebelum Macro `09:50–10:10 NY`",
            "Karena jam tersebut adalah penutupan sesi Asia",
            "Karena broker melakukan reset saldo mingguan setiap pukul 09:30 NY"
          ],
          "answerIndex": 1,
          "explanation": "Pembukaan bursa saham AS pukul 09:30 NY kerap memicu volatilitas awal/stop hunt singkat sebelum arah ekspansi bersih muncul di Macro 09:50–10:10 NY."
        },
        {
          "question": "Bagaimana cara yang benar memanfaatkan **ICT Macro 20 Menit (`xx:50–xx:10 NY`)**?",
          "options": [
            "Langsung tekan BUY atau SELL setiap menit ke-50 tanpa melihat struktur",
            "Sebagai **filter penguat fokus waktu** ketika harga sedang menyapu Liquidity atau tiba di POI HTF searah `DOL`, tetap wajib menunggu konfirmasi `MSS`/`FVG`",
            "Untuk menggandakan risiko menjadi 5% per transaksi",
            "Hanya dipakai pada hari Sabtu dan Minggu"
          ],
          "answerIndex": 1,
          "explanation": "Macro adalah jendela penguat ketepatan waktu yang digabungkan dengan DOL dan struktur — bukan sinyal tekan tombol buta."
        },
        {
          "question": "Pada jam berapakah **Daily Rollover Gold** berlangsung di waktu New York, dan mengapa dilarang membuka posisi baru di sekitar jam tersebut?",
          "options": [
            "`09:00–10:00 NY`, karena volume terlalu besar",
            "**`17:00–18:00 NY`** (`05:00–06:00 WITA` EDT / `06:00–07:00 WITA` EST), karena pasar Gold tutup sementara 1 jam dan **spread melebar ekstrem (`$1,50–$4,00`)**",
            "`02:00–03:00 NY`, karena sesi London belum buka",
            "Tidak pernah ada jam rollover di XAU/USD"
          ],
          "answerIndex": 1,
          "explanation": "Jam 17:00–18:00 NY adalah jeda penutupan harian spot Gold dengan spread sangat lebar yang mudah menyambar SL atau memberi harga isi buruk."
        }
      ]
    },

    {
      id: "protokol-news-lock-usd",
      number: 17,
      levelId: 2,
      bookFormat: true,
      feynmanStyle: true,
      title: "Berita Ekonomi USD (CPI, NFP, FOMC) & Protokol News Lock",
      subtitle: "Menjinakkan volatilitas gila rilis berita merah USD (CPI, NFP, FOMC): kenapa News Lock wajib aktif, apa bahaya Slippage, dan kapan aman entry pasca-news.",
      readMinutes: 6,
      diagramId: "news-lock-shield",
      diagramAfterSection: 1,
      summary: "CPI, NFP, dan FOMC bukan kesempatan tebak koin cepat kaya — saat detik rilis, Spread dan Slippage bisa menghancurkan logika SL. Protokol News Lock melindungi modalmu sampai arah asli terbentuk.",
      bookSections: [
        {
          "number": "17.1",
          "heading": "Mengapa Data Ekonomi Amerika Serikat Mengguncang Gold?",
          "calloutTop": {
            "tone": "info",
            "kicker": "Aturan Emas Hari Berita Merah",
            "body": "Jangan pernah bertaruh arah sebelum angka berita keluar! **News Lock wajib aktif minimal `15–30 menit` sebelum rilis** sampai **15 menit setelah rilis**."
          },
          "paragraphs": [
            "**Protokol News Lock adalah** aturan berhenti eksekusi sebelum dan sesudah data ekonomi besar AS rilis agar modalmu selamat dari lonjakan Spread dan Slippage.",
            "Tiga berita \"bom atom\" paling berbahaya bagi akun Gold pemula adalah:",
            "Dengan cara ini, kamu tidak ikut-ikutan menebak koin pada detik paling kacau sepanjang bulan."
          ],
          "bullets": [
            "**`CPI` (Consumer Price Index — Data Inflasi):** Rilis tiap pertengahan bulan sekitar `20:30 WITA / 19:30 WIB` (`EDT`). Jika inflasi lebih panas dari perkiraan, USD sering melonjak dan Gold terbanting tajam.",
            "**`NFP` (Non-Farm Payrolls — Data Tenaga Kerja):** Rilis setiap **Jumat minggu pertama** awal bulan (`20:30 WITA / 19:30 WIB` `EDT`). Paling terkenal dengan **Whip-saw** (menyambar ke atas dan ke bawah sekaligus dalam 2 menit!).",
            "**`FOMC Statement & Rate Decision`:** Pertemuan suku bunga The Fed sekitar 8 kali setahun pukul **`02:00 WITA / 01:00 WIB`** dini hari (`EDT`, atau `03:00 WITA / 02:00 WIB` saat `EST`). Likuiditas luar biasa liar dan pidato ketuanya setengah jam kemudian bisa membalik arah 180 derajat."
          ]
        },
        {
          "number": "17.2",
          "heading": "Bahaya Nyata di Balik Detik Rilis: Spread Mekar & Slippage",
          "paragraphs": [
            "Banyak trader berpikir: *\"Tenang, saya sudah pasang Stop Loss $3 kok sebelum NFP!\"* Ini ilusi yang sangat mahal harganya di hari berita merah.",
            "Selain `Slippage` pada Stop Loss, order *Pending Limit* yang kamu pasang terlalu dekat juga bisa tereksekusi dengan harga jauh lebih buruk di detik pengumuman, membuat posisi langsung terbuka dengan `R:R` rusak sebelum sempat bernapas."
          ],
          "media": [
            {
              "src": "images/sketches/bab-17.svg",
              "alt": "Sketsa Protokol News Lock T-30 menit sampai T+15 menit dan jebakan whip-saw dua arah saat NFP/CPI",
              "caption": "Biarkan gelombang whip-saw pertama menghancurkan spekulan news — baru kamu masuk dengan rapi setelah struktur pasca-news terbentuk."
            }
          ],
          "parts": [
            {
              "subHeading": "Kenapa Stop Loss Kamu Tidak Menutup di Angka Pesanan?",
              "paragraphs": [
                "Saat detik rilis berita, tidak ada pembeli/penjual di harga perantara sehingga harga **melompat kosong** (**`Slippage`**) dan Spread mekar dari `2 pips` menjadi `15–30 pips`. Akibatnya SL kamu yang ditulis di `2.650` baru bisa dieksekusi di `2.642` — rugimu langsung membengkak **3–4 kali lipat** dari rencana `1%`!"
              ]
            }
          ]
        },
        {
          "number": "17.3",
          "heading": "SOP News Lock 3 Tahap & Cara Aman Memanen \"Post-News Continuation\"",
          "paragraphs": [
            "Kamu tidak perlu takut sama kalender ekonomi kalau disiplin menjalankan aturan **News Lock 3 Tahap** ini:",
            "Anggap jadwal berita merah USD sebagai lampu merah lalu lintas: berhenti sebentar selama 30–45 menit tidak membuatmu miskin, tapi menerobosnya bisa menghancurkan hasil kerja keras sebulan."
          ],
          "numbered": [
            "**Tahap T-30 Menit (Kunci Layar):** Minimal `15–30 menit` sebelum berita merah USD, tutup atau amankan (*Partial/BEP*) trade yang masih ragu, **hapus semua Pending Order terdekat**, dan **dilarang klik order baru**.",
            "**Tahap Detik Rilis (Tonton Tanpa Tangan):** Biarkan ledakan awal menyapu kedua sisi (khas *whip-saw* NFP). Perhatikan ke kolam likuiditas (`PDH/PDL` atau `Asia H/L`) mana candle besar pertama menembus.",
            "**Tahap T+15 hingga T+30 Menit (Post-News Entry):** Setelah 1–2 candle `M15` selesai dan Spread kembali normal (`< 35 points`), lihat apakah ada `Displacement` + `FVG` baru yang jelas arahnya — kalau rapi dan masih punya sisa ruang ke target, barulah ambil *retracement* ke FVG tersebut!"
          ]
        }
      ],
      keyTakeaways: [
        "Cek kalender **Forex Factory** (`Red Folder USD`) setiap pagi: catat jam **`CPI`, `NFP`, dan `FOMC`** dalam `WITA` / `WIB`.",
        "Aktifkan **News Lock** (`T-30 menit` hingga `T+15 menit`): tutup/hapus limit dekat dan jangan pernah berjudi tebak angka berita.",
        "Waspadai **Slippage & Spread mekar** yang membuat SL rugi jauh lebih besar dari rencana `1%`.",
        "Khusus **`FOMC` dini hari (`02:00 WITA / 01:00 WIB` EDT)**, pilihan terbaik bagi trader di Indonesia adalah **tidur dengan akun bersih**."
      ],
      bridgeNext: "Tuntas sudah seluruh **Bagian III: Kompas Bias & Jadwal Waktu Institusional (Bab 13–17)**. Kini kamu sudah tahu **ke mana** harga mau pergi dan **kapan** jam ia melaju. Di **Bagian IV (Bab 18)**, kita masuk ke mesin pembuat tiket entry paling tajam dalam ICT: **Displacement — Mengenali Jejak Dorongan Institusi yang Sah**.",
      conceptBlocks: [
        {
          "heading": "Berita USD (CPI, NFP, FOMC) & Protokol News Lock",
          "paragraphs": [
            "Data USD berdampak tinggi memicu whip-saw, pelebaran spread, dan slippage SL. Terapkan News Lock 15–30 menit sebelum hingga 15 menit setelah rilis, lalu hanya entry saat struktur pasca-news stabil."
          ]
        }
      ],
      mappingSteps: [
        "Buka kalender ekonomi tiap pagi dan tandai berita USD folder merah (CPI, NFP, FOMC, PPI, Retail Sales).",
        "Pasang alarm News Lock `T-30 menit`: hapus Pending Order dekat & kunci tangan sampai 15 menit pasca-rilis.",
        "Setelah T+15/30 menit & Spread normal, baru petakan FVG/OB baru untuk kelanjutan pasca-news."
      ],
      decisionTree: [
        {
          "condition": "10 menit lagi rilis NFP (`20:30 WITA / 19:30 WIB` EDT) dan terlihat FVG M5 sangat cantik.",
          "action": "**Auto-Skip & Hapus Order** — jalankan News Lock, jangan korbankan akun pada lotere slippage berita."
        },
        {
          "condition": "25 menit setelah CPI rilis, whip-saw mereda, spread normal, dan tercetak Displacement + Bullish FVG searah Bias Daily.",
          "action": "Boleh pantau retracement ke `FVG` pasca-news dengan risiko terukur dan batas maksimal `ADR` harian."
        }
      ],
      failedCase: {
        "title": "Memasang Sell Stop & Buy Stop Menjebak NFP (\"Straddle\")",
        "context": "Trader memasang Buy Stop 10 pips di atas dan Sell Stop 10 pips di bawah harga 5 menit sebelum NFP.",
        "whyFailed": "Lonjakan whip-saw menyambar kedua order sekaligus lewat slippage besar lalu menutup keduanya rugi bersamaan karena spread melompat."
      },
      validRules: [
        "Cek Red Folder USD setiap pagi sebelum menyusun rencana.",
        "Tunggu 15–30 menit setelah rilis dan spread kembali normal sebelum analisis lanjutan."
      ],
      invalidRules: [
        "Trading straddle / menebak detik rilis CPI, NFP, atau FOMC.",
        "Membiarkan Pending Order mepet aktif saat berita merah rilis."
      ],
      xauScenario: {
        "context": "Jumat minggu pertama pukul 20:00 WITA / 19:00 WIB (EDT), rilis NFP pukul 20:30 WITA / 19:30 WIB.",
        "steps": [
          "Kosongkan pending order pada pukul 20:00 WITA / 19:00 WIB.",
          "Tunggu lonjakan selesai hingga 20:50 WITA / 19:50 WIB (`T+20`), baru evaluasi arah struktur M15 yang bertahan."
        ]
      },
      goldenRules: [
        "Tidak ada satu pun setup 5 menit sebelum berita merah yang lebih berharga daripada ketenangan tidur dan keamanan saldo akunmu."
      ],
      practiceCta: {
        "label": "Buka Kalender Ekonomi & News Lock",
        "description": "Cek jadwal berita merah USD hari ini dan status News Lock otomatis pada modul Market Intel.",
        "href": "../market-intel/index.html"
      },
      quiz: [
        {
          "question": "Secara rantai transmisi makro, jika data inflasi **US CPI** atau **NFP** dirilis jauh **lebih kuat/panas** dari perkiraan pasar, apa efek teoretisnya terhadap **`US10Y`**, **`DXY`**, dan **`XAU/USD`**?",
          "options": [
            "The Fed langsung memangkas suku bunga ke 0% sehingga Gold terbang lurus tanpa pullback",
            "Ekspektasi suku bunga The Fed bertahan tinggi → **`US10Y` & `DXY` cenderung menguat** → **menekan `XAU/USD` turun** (tetap waspadai *sweep* dua arah di menit awal)",
            "DXY langsung jatuh bebas dan emas berhenti bergerak",
            "Tidak ada hubungan antara suku bunga The Fed dengan Dolar AS"
          ],
          "answerIndex": 1,
          "explanation": "Data ekonomi AS yang lebih panas mendorong ekspektasi suku bunga tinggi lebih lama, sehingga US10Y & DXY menguat dan menekan emas (non-yielding asset)."
        },
        {
          "question": "Berapa rentang waktu baku **Protokol News Lock** untuk berita **Red Folder USD** dan apa pengecualian pada hari **FOMC**?",
          "options": [
            "1 menit sebelum sampai 1 menit sesudah rilis",
            "**`-15 menit` sebelum hingga `+30 menit` sesudah rilis**; khusus **FOMC** wajib waspada dua gelombang (`14:00` rilis angka & `14:30 NY` konferensi pers) sehingga lebih bijak tunggu konferensi pers selesai atau `No-Trade Day`",
            "Hanya 5 detik tepat saat angka keluar",
            "Tidak perlu News Lock selama sudah memasang SL `$3`"
          ],
          "answerIndex": 1,
          "explanation": "Rentang -15m s.d. +30m melindungi dari spread spike pra-rilis dan whipsaw pasca-rilis; pada FOMC, pidato jam 14:30 NY kerap membalikkan reaksi jam 14:00 NY."
        },
        {
          "question": "Mengapa memasang SL `$4,00` **tidak menjamin** kerugian terbatas di `$4,00` jika menahan posisi melewati detik rilis **CPI** atau **NFP**?",
          "options": [
            "Karena MT5 menghapus tombol SL saat berita rilis",
            "Karena **Spread Spike (`$2–$5`)** dan **Liquidity Void / Slippage**: harga dapat melompat melewati level SL tanpa antrean Liquidity di antaranya, sehingga rugi nyata membengkak **2–3× lipat**",
            "Karena NFP hanya berlaku untuk mata uang Euro",
            "Karena SL otomatis berubah menjadi Take Profit"
          ],
          "answerIndex": 1,
          "explanation": "Ketika Liquidity ditarik saat detik rilis berita besar, SL tereksekusi di harga pasar tersedia berikutnya (slippage) sehingga kerugian jauh melampaui rencana."
        },
        {
          "question": "Anda sudah memegang posisi BUY profit `+$12` dari Sesi London, dan `20 menit` lagi **US CPI (`20:30 WITA` EDT)** akan rilis. Langkah paling disiplin adalah...",
          "options": [
            "Menambah lot 2× lipat tepat sebelum CPI keluar",
            "Mengamankan minimal **`70%–100%` profit** (atau tutup penuh sebelum jendela News Lock `-15m`) daripada mempertaruhkan profit pada volatilitas acak",
            "Menghapus Stop Loss agar tidak tersentuh whipsaw",
            "Memasang Buy Stop + Sell Stop berjarak `$1`"
          ],
          "answerIndex": 1,
          "explanation": "Melindungi keuntungan yang sudah diraih sebelum jendela News Lock menghindarkan akun dari pembalikan instan dan slippage."
        },
        {
          "question": "Bagaimana cara paling cerdas memanfaatkan berita **Red Folder USD** setelah badai `30 menit` pasca-rilis selesai dan spread kembali normal (`$0,25–$0,35`)?",
          "options": [
            "Menebak arah 10 detik sebelum berita bulan depan keluar",
            "Menggunakan *Wick* lonjakan berita yang menyapu **`PDH`/`PDL` atau `London H/L`** sebagai **Origin Sweep** yang sah, lalu menunggu konfirmasi **`MSS`/`CISD` + `FVG`** menuju `DOL`",
            "Langsung entry tanpa SL karena berita sudah selesai",
            "Berhenti trading selama 2 minggu penuh setelah setiap rilis CPI"
          ],
          "answerIndex": 1,
          "explanation": "Volatilitas berita sering mempercepat Sweep Liquidity penting; setelah spread normal dan MSS/CISD terkonfirmasi, arah pasca-berita jauh lebih bersih untuk dieksekusi."
        }
      ]
    },

    {
      id: "daily-bias-draw-on-liquidity",
      number: 14,
      levelId: 2,
      bookFormat: true,
      feynmanStyle: true,
      title: "Menentukan Daily Bias & Membaca Arah Candle Harian (Next-Day Expansion)",
      subtitle: "Cara menyusun kompas harian (Bullish, Bearish, atau Netral) lewat pembacaan lilin Daily OLHC/OHLC serta tujuan Draw on Liquidity.",
      readMinutes: 6,
      diagramId: "daily-bias-dol",
      diagramAfterSection: 1,
      summary: "Daily Bias bukan tebakan harga besok pagi, melainkan kompas praktis membaca ke mana candle harian (`PDH`, `PDL`, atau `FVG Daily`) paling logis ditarik sebelum sesi London dan NY dibuka.",
      bookSections: [
        {
          "number": "14.1",
          "heading": "Daily Bias Bukan Ramalan Ajaib",
          "calloutTop": {
            "tone": "info",
            "kicker": "Pegang Konsep Ini",
            "body": "Bias harian tidak bertugas meramal angka penutupan nanti malam — tugasnya cuma satu: memilih sisi mana (**BUY** atau **SELL**) yang paling masuk akal hari ini."
          },
          "paragraphs": [
            "**Daily Bias adalah** kompas arah harian yang kamu tetapkan dari `Daily (D1)` dan `H4` sebelum melihat detail kecil di `M15` atau `M5`. Kalau `Daily` lagi naik menuju batas atas yang masih segar (**`PDH`** atau **`PWH`**), kamu fokus mencari peluang **BUY** di harga diskon dan menghindari jebakan *Sell* lawan arus.",
            "Kesalahan paling umum pemula adalah menyamakan Bias dengan ramalan dukun: mengira kalau hari ini biasnya naik, berarti harga tidak boleh turun sama sekali dari pagi sampai malam. Padahal hampir semua candle harian **Bullish** selalu turun lebih dulu untuk mengambil bensin di bawah (**`O-L-H-C`**) sebelum terbang naik!"
          ],
          "media": [
            {
              "src": "images/sketches/bab-14.svg",
              "alt": "Sketsa anatomi Daily Candle Bullish OLHC vs Bearish OHLC dan Next-Day Expansion",
              "caption": "Hafalkan urutan ini: lilin Bullish mencetak Low dulu (diskon) sebelum ke High; lilin Bearish mencetak High dulu (premium) sebelum jatuh ke Low."
            }
          ]
        },
        {
          "number": "14.2",
          "heading": "3 Langkah Menentukan Bias Harian dalam 3 Menit",
          "paragraphs": [
            "Setiap pagi sebelum jam kerja Asia selesai (`sebelum 14:30 WITA / 13:30 WIB`), jalankan tiga pertanyaan berurutan ini di chart `D1` dan `H4`:"
          ],
          "numbered": [
            "**Cek Candle Kemarin (`PDH` vs `PDL`):** Bagaimana reaksi harga kemarin? Jika kemarin sempat menembus ke bawah **`PDL`** tetapi penutupannya memantul tebal kembali ke atas `PDL` (*Sweep + Reject*), peluang hari ini condong **Bullish** menuju `PDH`. Jika kemarin menembus dan **tutup Body penuh** di atas `PDH` (*Expansion*), kecenderungan tetap **Bullish** lanjut.",
            "**Tentukan Target `DOL` terdekat yang Masih FRESH:** Lihat di sebelah kiri — apakah `PDH`, `PDL`, `PWH/PWL`, atau `FVG Daily/H4` yang paling dekat dan masih segar untuk disambangi hari ini.",
            "**Tetapkan Batas Netral (`No Bias / Wait`):** Kalau harga pagi ini terjebak di tengah kotak konsolidasi `Daily` atau persis sehari menjelang rapat suku bunga **`FOMC`**, jangan memaksa bias — pilih status **Netral** dan tunggu konfirmasi sesi NY."
          ]
        },
        {
          "number": "14.3",
          "heading": "Skenario Harian: Next-Day Expansion vs Reversal Setelah Sweep",
          "paragraphs": [
            "Untuk Gold (`XAU/USD`), reaksi harga terhadap **`PDH`** (puncak kemarin) dan **`PDL`** (dasar kemarin) jauh lebih jujur daripada seratus indikator warna-warni. Perhatikan dua skenario kembar berikut:",
            "Jika pagi sampai siang harga turun memancing di sekitar `PDL`, lalu di pembukaan London (`15:00 WITA / 14:00 WIB`) muncul dorongan balik kuat disertai patah struktur (`MSS`), maka cerita hari ini adalah **Bullish OLHC** — bensin bawah sudah terambil dan tujuan utama berpindah mengejar `PDH` atau `FVG H4` di atas!"
          ],
          "exampleBox": {
            "title": "Contoh Membaca Bias Harian Gold (`XAU/USD`)",
            "rows": [
              {
                "label": "Data Kemarin (`D1`)",
                "detail": "Candle `D1` kemarin turun menyapu `PWL 2.630` sampai `2.626`, tapi berbalik tutup hijau kokoh di `2.646` (menyisakan ekor bawah `$20`). `PDH` ada di `2.652`, `FVG H4` di atas di `2.668`."
              },
              {
                "label": "Bias Hari Ini",
                "detail": "**Bullish Bias!** Karena `SSL` mingguan baru saja disapu dan candle harian menolak turun. Fokus cari BUY saat koreksi di sesi London/NY menargetkan **`DOL 1 = PDH 2.652`** lalu **`DOL 2 = 2.668`**."
              }
            ]
          }
        },
        {
          "number": "14.4",
          "heading": "Kenapa Tidak Masalah Kalau Kamu Keluar Bias Saat Pagi?",
          "paragraphs": [
            "Bias itu bukan sumpah seumur hidup. Kalau di pagi hari kamu punya bias **Bullish** dengan syarat `PDL 2.640` bertahan, eh pukul `16:00 WITA / 15:00 WIB` candle `H1` malah jebol tutup Body penuh jauh di bawah `2.640` disertai `FVG` turun — kamu tidak perlu keras kepala!",
            "Trader pro langsung mencoret bias lama (**Invalidasi Bias**), duduk tenang mengevaluasi peta baru, atau libur eksekusi hari itu. Ketegasan membatalkan skenario yang terbukti salah menyelamatkan jauh lebih banyak uang daripada memaksakan ego."
          ]
        }
      ],
      keyTakeaways: [
        "**Daily Bias** adalah kompas sisi eksekusi (`Buy`, `Sell`, atau `Netral/Wait`), bukan ramalan kaku harga penutupan.",
        "Pahami urutan lilin harian: Bullish bergerak **`O-L-H-C`** (ambil bensin bawah dulu), Bearish bergerak **`O-H-L-C`** (ambil bensin atas dulu).",
        "Gunakan reaksi `PDH/PDL` kemarin + target `DOL` `Daily/H4` yang masih Fresh untuk menyusun rencana pagi.",
        "Jika batas struktur kunci ditembus oleh *Body Close* berlawanan, **segera batalkan bias** tanpa gengsi."
      ],
      bridgeNext: "Setelah punya kompas arah harian (`Daily Bias`), sekarang kita bongkar **jam main** di balik bergeraknya candle harian tersebut: kenapa harga sering menipu lebih dulu di pagi/sore hari lewat **Power of Three (AMD)** & **Judas Swing**. Lanjut ke **Bab 15: Siklus Harian ICT (AMD), NY Midnight Open & Judas Swing**.",
      conceptBlocks: [
        {
          "heading": "Daily Bias, OLHC/OHLC & Next-Day Expansion",
          "paragraphs": [
            "Daily Bias menyelaraskan kompas arah harian berdasarkan reaksi PDH/PDL, struktur Daily/H4, dan target DOL. Candle Bullish mengikuti urutan O-L-H-C sementara Bearish mengikuti O-H-L-C."
          ]
        }
      ],
      mappingSteps: [
        "Buka chart D1 & H4: catat PDH, PDL, dan posisi FVG/OB yang masih Fresh.",
        "Nilai reaksi candle kemarin (Sweep + Reject atau Expansion Body Close) untuk menetapkan Bias Buy, Sell, atau Netral.",
        "Tentukan batas harga di mana Bias tersebut otomatis dianggap batal jika tertembus Body Close H1/H4."
      ],
      decisionTree: [
        {
          "condition": "Candle Daily kemarin menyapu PDL lalu berbalik tutup Body kokoh di atas PDL, sementara FVG H4 di atas masih kosong.",
          "action": "Tetapkan **Daily Bias Bullish** — siapkan skenario Buy setelah koreksi/Judas turun sesi London/NY."
        },
        {
          "condition": "Harga terjebak di tengah range Daily menjelang FOMC malam ini.",
          "action": "Pilih **Bias Netral (No Trade dulu)** dan tunggu kejelasan arah setelah rilis berita besar."
        }
      ],
      failedCase: {
        "title": "Kaku Mempertahankan Bias Padahal Struktur H1 Sudah Patah",
        "context": "Trader menetapkan Bias Bullish pagi hari, lalu tetap memaksakan Buy berulang-ulang meski PDL sudah ditembus Body Close H1 ke bawah.",
        "whyFailed": "Bias dijadikan dogma bukan kompas — gagal membaca sinyal invalidasi sehingga terus menangkap pisau jatuh."
      },
      validRules: [
        "Selalu pasangkan Daily Bias dengan batas invalidasi objektif.",
        "Gunakan logika O-L-H-C untuk sabar menunggu diskon di sesi aktif."
      ],
      invalidRules: [
        "Trading searah ekor penipuan awal hari tanpa menunggu struktur konfirmasi.",
        "Memaksakan bias pada hari konsolidasi jelang FOMC."
      ],
      xauScenario: {
        "context": "Kemarin Daily XAU/USD menyapu PWL 2.630 dan tutup di 2.646; hari ini PDH di 2.652.",
        "steps": [
          "Tetapkan Bias Bullish pagi hari.",
          "Tunggu sweep ke area diskon di bawah NYMO saat London Open sebelum masuk BUY ke 2.652+."
        ]
      },
      goldenRules: [
        "Bias yang bagus selalu dilengkapi jawaban jelas: \"Kalau harga menembus angka X, saya akui bias hari ini batal.\""
      ],
      practiceCta: {
        "label": "Cek Bias H1 & Peta Harian di Cockpit Mapping",
        "description": "Cocokkan bacaan Daily Bias pagimu dengan panel arah H1/M15 dan level PDH/PDL live di Cockpit Mapping.",
        "href": "../mapping/index.html"
      },
      quiz: [
        {
          "question": "Pada grafik Daily (`D1`) XAU/USD, candle kemarin sempat menembus puncak 2 hari lalu hanya dengan **wick panjang** lalu ditutup (**body close**) kembali di bawahnya. Menurut model *Next-Day Expansion*, ke arah mana Daily Bias hari ini lebih condong?",
          "options": [
            "Bullish sangat kuat karena sempat menyentuh harga tinggi",
            "**Bearish** (potensi berbalik turun menuju `PDL` / `IRL` bawah), karena Liquidity atas baru saja disapu (*Origin* atas) dan pembeli gagal menutup body di luar range",
            "Pasti sideways selama 1 bulan penuh",
            "Tidak bisa dibaca di grafik Daily"
          ],
          "answerIndex": 1,
          "explanation": "Wick Sweep pada puncak harian sebelumnya menandakan pengambilan Liquidity atas (Origin atas) dan memberi kecenderungan Bearish menuju Liquidity bawah (SSL)."
        },
        {
          "question": "Jika candle Daily kemarin membentuk **Inside Bar** (titik High dan Low-nya terjepit penuh di dalam rentang candle 2 hari lalu), sikap Daily Bias paling tepat adalah...",
          "options": [
            "Memaksa mencari posisi BUY dengan lot 2 kali lebih besar",
            "Menetapkan **Bias NETRAL (`WAIT`)** dan membiarkan Sesi London/NY menyapu salah satu sisi lebih dulu",
            "Langsung membuka posisi SELL di pembukaan Sesi Asia",
            "Menghapus seluruh level PDH dan PDL"
          ],
          "answerIndex": 1,
          "explanation": "Inside Bar mencerminkan kompresi/konsolidasi harian; menetapkan Bias Netral melindungi Anda dari whipsaw menebak arah di pagi hari."
        },
        {
          "question": "Bagaimana hubungan korelasi umum antara indeks Dolar AS (**`DXY`**) dengan **`XAU/USD`**, serta pengecualian apa yang perlu diwaspadai?",
          "options": [
            "Selalu bergerak searah 100% setiap detik tanpa pengecualian",
            "Umumnya **berkorelasi terbalik** (pelemahan `DXY` mendukung kenaikan `XAU/USD`), tetapi dipakai sebatas filter pendukung — pada krisis geopolitik keduanya bisa menguat bersamaan (*Safe-Haven Dual Rally*) sehingga struktur `XAU/USD` tetap nomor satu",
            "Tidak pernah berhubungan sama sekali",
            "Hanya berlaku pada hari Minggu"
          ],
          "answerIndex": 1,
          "explanation": "DXY umumnya berkorelasi negatif dengan emas, namun pada kepanikan geopolitik/perbankan keduanya bisa diborong bersamaan sebagai aset lindung nilai."
        },
        {
          "question": "Apa fungsi utama menuliskan **1 Garis Invalidasi (`H1`)** pada setiap kalimat Daily Bias pagi, dan kapan skenario pagi resmi gugur?",
          "options": [
            "Untuk hiasan catatan jurnal agar terlihat panjang",
            "Mencegah **Bias Subjektif**: menjadi rem objektif untuk menghentikan skenario pagi seketika apabila candle **`H1` menutup body** melewati level batal tersebut",
            "Untuk menggantikan Stop Loss di MT5",
            "Agar bisa membuka posisi tanpa batas setiap hari"
          ],
          "answerIndex": 1,
          "explanation": "Garis invalidasi objektif memutus keterikatan emosional pada opini pagi (Bias Subjektif) begitu fakta penutupan body H1 membuktikan arah pasar berbalik."
        },
        {
          "question": "Daily Bias pagi hari **Bullish** dengan garis invalidasi `H1` di `2.640,00`. Pada pukul `15:00 WITA`, `M5` mencetak dua candle merah turun ke `2.646,00` (di atas `2.640,00`). Apakah Daily Bias sudah gugur?",
          "options": [
            "Ya, langsung ubah Daily Bias menjadi Bearish setiap kali ada 2 candle merah di M5",
            "Belum — selama garis invalidasi `H1` (`2.640,00`) belum ditembus *body close*, penurunan `M5` tersebut bisa jadi hanya koreksi *Discount* atau *Judas Swing*",
            "Ya, segera buka Sell dengan lot 5× lipat",
            "Wajib langsung tutup akun trading"
          ],
          "answerIndex": 1,
          "explanation": "Jangan mencampuradukkan fluktuasi M5 dengan invalidasi Daily Bias di H1; penurunan selama masih di atas Strong Low H1 kerap menjadi area diskon untuk setup Buy."
        }
      ]
    },

    {
      id: "sop-playbook-harian-xauusd",
      number: 25,
      levelId: 5,
      title: "SOP Playbook Harian XAU/USD (Dari Bangun Sampai Tutup)",
      readMinutes: 5,
      diagramId: "daily-playbook-flow",
      summary: "Scalper profesional itu membosankan — mereka mengulang SOP 4 langkah yang sama persis setiap hari sehingga tidak ada ruang bagi kepanikan atau keputusan impulsif.",
      conceptBlocks: [
        {
          "heading": "Ritual 4 Fase Harian Terintegrasi di Amy FX Pro",
          "paragraphs": [
            "Berikut alur eksekusi harian yang menghubungkan seluruh modul di aplikasimu:",
            "• **Fase 1 — Peta Pagi (08:00–08:30 WITA, 10 menit):** Buka modul *Market Intel* cek berita merah USD. Buka modul *Mapping* tandai Daily Bias, Dealing Range H1, PDH/PDL, dan PWH/PWL. Tutup chart — jalani aktivitas normalmu.\n• **Fase 2 — London Killzone (15:00/16:00–18:30 WITA):** Tandai kotak Asia High/Low. Tunggu apakah muncul Judas Swing sweep satu sisi Asia + konfirmasi Model Utama di M5. Jika tidak rapi, SKIP tanpa penyesalan.\n• **Fase 3 — New York AM & Silver Bullet (20:00–23:30 WITA):** Patuhi News Lock (-15m/+30m). Tandai London High/Low, lalu buru 1 setup A+ bersih searah dorongan pasca-berita.\n• **Fase 4 — Tutup Hari & Jurnal (5 menit):** Maksimal 1–2 trade per hari (atau berhenti segera jika target harian tercapai / terkena 2x SL). Catat hasilnya di modul *Jurnal Trading* lengkap dengan sesi WITA, setup, dan catatan emosi."
          ]
        }
      ],
      validRules: [
        "Batas maksimal 2 trade per hari (atau berhenti otomatis setelah 2x Loss beruntun).",
        "Setiap trade wajib lolos 4 gerbang: Waktu Killzone → Tidak News Lock → Arah/POI H1 → Konfirmasi Model M5.",
        "Wajib catat setiap eksekusi ke Jurnal di hari yang sama saat ingatan emosi masih segar."
      ],
      invalidRules: [
        "Terus duduk memelototi chart setelah target harian sudah tercapai (rawan mengembalikan profit ke pasar).",
        "Masuk trade ke-4 dan ke-5 di malam hari untuk \"balas dendam\" kekalahan sesi London.",
        "Tidak mencatat trade yang rugi ke dalam Jurnal."
      ],
      xauScenario: {
        "context": "Checklist 30 Detik Sebelum Klik Entry (Wajib 5x YA).",
        "steps": [
          "1. Apakah sekarang di dalam Killzone WITA dan bebas News Lock? (YA)",
          "2. Apakah arah entry selaras dengan Bias H1 / tidak menabrak POI H1 lawan? (YA)",
          "3. Apakah sudah ada Sweep Liquidity nyata + konfirmasi Model Utama (MSS/CISD/FVG/IFVG)? (YA)",
          "4. Apakah Stop Loss berada di luar struktur + napas spread dan R:R ≥ 1:2? (YA)",
          "5. Apakah ukuran lot pas dengan batas risiko 0,5%–1% modal? (YA → Eksekusi!)"
        ]
      },
      goldenRules: [
        "Profesional dibayar karena mematuhi SOP yang membosankan, bukan karena sensasi adrenalin.",
        "Batas maksimal 2x SL per hari melindungi akunmu dari hari-hari pasar yang tidak ramah."
      ],
      quiz: [
        {
          "question": "Apa tindakan paling disiplin jika kamu sudah mengalami 2 kali Stop Loss di hari yang sama?",
          "options": [
            "Gunakan lot 2x lipat di trade ke-3 agar langsung impas",
            "Berhenti trading hari ini, catat di Jurnal, dan kembali besok dengan pikiran jernih",
            "Pindah ke strategi baru di YouTube malam itu juga",
            "Tunggu jam 03:00 subuh untuk balas dendam"
          ],
          "answerIndex": 1,
          "explanation": "Batas harian (max 2 SL) memutus siklus revenge trading dan menjaga drawdown tetap dangkal."
        },
        {
          "question": "Jika pada Checklist 30 Detik sebelum entry ada 4 jawaban YA dan 1 jawaban TIDAK (karena 10 menit lagi rilis NFP), apa keputusannya?",
          "options": [
            "Tetap entry karena sudah 80% terpenuhi",
            "TIDAK ENTRY — semua syarat inti harus terpenuhi tanpa kompromi",
            "Entry setengah lot tanpa Stop Loss",
            "Geser jam HP agar tidak terlihat dekat NFP"
          ],
          "answerIndex": 1,
          "explanation": "Satu pelanggaran besar (seperti News Lock) cukup untuk merusak seluruh keunggulan statistik setup."
        },
        {
          "question": "Kapan waktu terbaik mencatat detail eksekusi dan kondisi emosi ke dalam Jurnal Trading?",
          "options": [
            "Akhir tahun sebelum liburan",
            "Segera setelah trade selesai di hari yang sama saat alasan dan emosi masih segar",
            "Hanya mencatat trade yang Win saja agar grafik terlihat cantik",
            "Tidak perlu jurnal jika sudah hafal di kepala"
          ],
          "answerIndex": 1,
          "explanation": "Mencatat segera memastikan data kesalahan dan emosi jujur serta akurat untuk Analitik Jurnal Pro."
        }
      ]
    },

    {
      id: "sizing-lot-xauusd-risiko",
      number: 26,
      levelId: 6,
      title: "Sizing Lot XAU/USD & Aturan Risiko 0,5%–1%",
      readMinutes: 5,
      diagramId: "lot-sizing-math",
      summary: "Strategi sehebat apa pun akan bangkrut jika ukuran lot-nya ngawur. Pelajari rumus matematis penentuan lot XAU/USD agar setiap SL selalu bernilai sama persis.",
      conceptBlocks: [
        {
          "heading": "Rumus Wajib Lot XAU/USD (100% Objektif)",
          "paragraphs": [
            "Jangan pernah memakai lot tetap (misal selalu 0,10 lot) untuk semua trade! Jika Trade A punya jarak SL $3 dan Trade B punya jarak SL $9, memakai lot sama berarti Trade B punya risiko 3 kali lipat lebih besar.",
            "Gunakan rumus standar XAU/USD (kontrak 100 oz per 1,00 lot, di mana gerak $1 = $100 untuk 1 lot, atau $1 untuk 0,01 lot):\n**Lot = Risiko Uang ($) ÷ (Jarak SL dalam Dolar × 100)**.\nContoh: Saldo $1.000, Risiko 1% = $10. Jarak SL struktural = $5 (50 pips). Maka Lot = $10 ÷ ($5 × 100) = **0,02 lot**. (Kamu juga bisa langsung menghitungnya di Kalkulator Lot modul Jurnal atau bertanya langsung ke Amy Live!)."
          ]
        },
        {
          "heading": "Matematika Drawdown: Kenapa Maksimal 0,5%–1%?",
          "paragraphs": [
            "Jika kamu merisikokan 10% per trade dan mengalami 5 loss beruntun (hal yang wajar secara statistik), akunmu langsung anjlok -50% dan butuh profit +100% cuma untuk kembali modal! Dengan risiko **0,5%–1% per trade**, 5 loss beruntun hanya menyentuh drawdown -2,5% hingga -5% — emosi tetap tenang dan pemulihan sangat ringan."
          ]
        }
      ],
      validRules: [
        "Risiko tetap 0,5% (akun prop firm / pemula) hingga maksimal 1% (akun pribadi) per trade.",
        "Hitung ulang lot setiap trade berdasarkan jarak SL struktural aktual — bukan lot tebak-tebakan.",
        "Jika modal kecil (misal <$200) sehingga 0,01 lot melebihi 2% risiko, gunakan akun Cent (XAUUSDc) agar persentase risiko tetap terjaga."
      ],
      invalidRules: [
        "Memakai lot tetap (misal selalu 0,05 lot) tanpa peduli lebar jarak SL.",
        "Memperkecil jarak SL secara paksa hanya supaya bisa memakai lot besar.",
        "Merisikokan 5%–20% modal dalam satu kali klik (\"all-in\")."
      ],
      xauScenario: {
        "context": "Perbandingan 2 setup pada akun $500 dengan batas risiko disiplin 1% ($5).",
        "steps": [
          "Setup 1 (M5 Sniper): Jarak SL = $2,50 → Lot = $5 ÷ ($2,50 × 100) = 0,02 lot. Jika SL kena = -$5; jika TP 1:2,5 = +$12,50.",
          "Setup 2 (M15 Normal): Jarak SL = $5,00 → Lot = $5 ÷ ($5,00 × 100) = 0,01 lot. Jika SL kena = tetap -$5!",
          "Hasil: Keduanya memiliki tekanan psikologis identik karena risiko nominal selalu terkunci di $5."
        ]
      },
      goldenRules: [
        "Lebar SL ditentukan oleh struktur chart; ukuran Lot ditentukan oleh rumus risiko.",
        "Akun yang aman dari drawdown besar adalah akun yang pasti punya kesempatan untuk bertumbuh."
      ],
      quiz: [
        {
          "question": "Saldo akun $1.000 dengan risiko 1% ($10). Jarak SL struktural XAU/USD adalah $4,00 (40 pips). Berapa ukuran lot standar yang benar?",
          "options": [
            "0,25 lot",
            "0,025 lot (dibulatkan aman ke 0,02 lot)",
            "0,10 lot",
            "1,00 lot"
          ],
          "answerIndex": 1,
          "explanation": "Lot = $10 ÷ ($4 × 100) = $10 ÷ 400 = 0,025 lot. Selalu bulatkan ke bawah (0,02 lot) agar risiko tidak melampaui 1%."
        },
        {
          "question": "Jika sebuah akun kehilangan 50% modalnya akibat over-leverage, berapa persen keuntungan yang dibutuhkan hanya untuk kembali ke modal awal (BEP)?",
          "options": [
            "50%",
            "75%",
            "100%",
            "25%"
          ],
          "answerIndex": 2,
          "explanation": "Dari $500 kembali ke $1.000 membutuhkan kenaikan +$500, yaitu +100% dari saldo tersisa. Inilah mengapa mencegah drawdown dalam adalah kunci."
        },
        {
          "question": "Bagaimana solusi paling bijak jika modal tradingmu masih $50–$100 tetapi ingin belajar XAU/USD dengan risiko ≤1%?",
          "options": [
            "Tetap pakai 0,10 lot di akun standar",
            "Gunakan akun Demo atau akun Cent (XAUUSDc) agar ukuran lot tetap proporsional dengan batas risiko 1%",
            "Pasang SL 2 pips saja",
            "Hilangkan Stop Loss"
          ],
          "answerIndex": 1,
          "explanation": "Akun Cent mengecilkan nilai per lot 100x sehingga modal kecil tetap bisa menerapkan manajemen risiko profesional."
        }
      ]
    },

    {
      id: "sl-struktural-napas-spread-tp",
      number: 28,
      levelId: 4,
      bookFormat: true,
      feynmanStyle: true,
      title: "Stop Loss Struktural, Buffer Spread & Target Liquidity Bertingkat (TP1/TP2)",
      subtitle: "Mengapa menaruh Stop Loss harus di titik logika batal ditambah napas spread Gold — bukan di angka dolar sempit — serta cara mengunci target TP1/TP2.",
      readMinutes: 6,
      diagramId: "sl-tp-engineering",
      diagramAfterSection: 1,
      summary: "Stop Loss yang baik bukan yang paling kecil angkanya, melainkan yang diletakkan tepat di balik struktur invalidasi ditambah buffer spread 5–10 pips Gold, dengan target TP1/TP2 ke kolam likuiditas logis.",
      bookSections: [
        {
          "number": "28.1",
          "heading": "Kesalahan Klasik: Naruh Stop Loss Berdasarkan Keinginan Lot",
          "calloutTop": {
            "tone": "info",
            "kicker": "Aturan Emas Proteksi",
            "body": "Stop Loss bukan \"biaya murah biar bisa pasang lot gede\". **Stop Loss adalah titik bukti di mana analisa kamu resmi SALAH!**"
          },
          "paragraphs": [
            "**Stop Loss Struktural adalah** penempatan batas rugi tepat di luar titik ekstrem pembentuk setup (ujung ekor *Sweep*, ujung *Order Block*, atau titik *Swing High/Low*) sehingga harga tidak mungkin menyentuhnya kecuali skenariomu memang batal total.",
            "Pemula sering terbalik: *\"Saya mau pakai 0.05 lot, maksimal rugi $10, jadi SL saya cuma boleh $2 (20 pips).\"* Di pasar Gold yang bernapas `$2–$4` per ayunan normal `M5`, menaruh SL `$2` di udara kosong sama saja menyetor uang sukarela. Ukur dulu **di mana batas salah yang jujur di grafik**, beri napas spread, **baru turunkan ukuran Lot**-nya!"
          ],
          "media": [
            {
              "src": "images/sketches/bab-28.svg",
              "alt": "Sketsa arsitektur Stop Loss Struktural + Napas Spread 5-10 pips Gold dan target bertingkat TP1 / TP2",
              "caption": "Kunci SL di luar titik invalidasi asli ditambah buffer spread Gold — lalu bagi target menjadi TP1 (aman) dan TP2 (DOL utama)."
            }
          ]
        },
        {
          "number": "28.2",
          "heading": "Napas Spread Gold (`+5 s.d. +10 Pips` / `$0,50–$1,00` Ekstra)",
          "paragraphs": [
            "Ingat kembali pelajaran garis **Bid** dan **Ask** di Bab 02: pada posisi **SELL**, eksekusi penutupan SL memakai garis **Ask** yang berada di atas garis harga chart! Dan pada Gold, satu hentakan kecil sering menyentuh persis 2–3 pips di atas ujung ekor.",
            "Karena itu, selalu tambahkan **Napas Spread (`$0,50–$1,00` atau `5–10 pips`)** di luar titik struktur:",
            "Pada akun yang punya *Spread* rata-rata `25–30 points` (`2,5–3 pips`), memberi tambahan **`$0,50–$1,00` (`5–10 pips`)** di luar titik struktur sudah cukup untuk melindungi posisi dari sabetan ekor kecil tanpa membuat jarak SL jadi boros."
          ],
          "bullets": [
            "**Untuk posisi BUY:** taruh SL `5–10 pips` di **bawah** titik *Low* paling ujung pembentuk *Sweep* atau *OB*.",
            "**Untuk posisi SELL:** taruh SL `5–10 pips` (ditambah lebar spread saat itu) di **atas** titik *High* paling ujung pembentuk *Sweep* atau *OB*."
          ]
        },
        {
          "number": "28.3",
          "heading": "Merancang Target Bertingkat (`TP1` vs `TP2`) & Syarat R:R Layak",
          "paragraphs": [
            "Jangan menaruh target TP di angka bulat khayalan (`\"pokoknya mau +$20\"`). Taruh Take Profit di tempat di mana harga memang punya alasan berhenti atau berbalik (**kolam `DOL` yang masih `FRESH`**):",
            "1. **`TP1` (`DOL 1` — Target Aman Terdekat):** Kolam likuiditas atau ayunan swing terdekat (biasanya `R:R 1:1,5` hingga `1:2`). Tugas `TP1` adalah mengamankan kemenangan psikologis + modal awal.",
            "2. **`TP2` (`DOL 2` — Target Ekspansi Utama):** `PDH/PDL` yang masih Fresh, `Asia High/Low`, atau `FVG H1/H4` seberang (biasanya `R:R 1:3` ke atas).",
            "3. **Filter Anti-R:R Palsu:** Kalau jarak SL struktural setup ini `$6` tapi jarak ke halangan `TP1` cuma `$5` (`R:R < 1:1,5`), **LEWATKAN TRADE INI** — bayaran risikonya tidak sebanding!",
            "Dan selalu ingat rumus dasar Bab 03: jika SL struktural ditambah napas spread jaraknya `60 pips` (`$6`), jangan memaksa memakai lot `50 pips` — turunkan sedikit ukuran Lot-nya agar total rugi bila tersentuh tetap pas **`1%`** modal."
          ],
          "exampleBox": {
            "title": "Contoh Paket Eksekusi Lengkap BUY `XAU/USD`",
            "rows": [
              {
                "label": "Entry & SL Struktural",
                "detail": "`Buy Limit` di FVG `2.648,00`. Ujung ekor Sweep di `2.644,00`. Tambah napas `10 pips` (`$1`) → **`SL = 2.643,00`** (`$5` / `50 pips`)."
              },
              {
                "label": "Lot & Target TP1 / TP2",
                "detail": "Modal `$1.000`, risiko `1%` (`$10`) → **`0.02 Lot`**. **`TP1 = 2.656,00`** (Swing terdekat, `+80 pips` / `1:1,6`) · **`TP2 = 2.668,00`** (`PDH Fresh`, `+200 pips` / `1:4`)."
              }
            ]
          }
        }
      ],
      keyTakeaways: [
        "Taruh **Stop Loss Struktural** di titik logika setup batal, bukan di angka pendek sembarangan demi memperbesar lot.",
        "Tambahkan **Napas Spread Gold (`5–10 pips` / `$0,50–$1,00`)** di luar ujung *wick* (terutama posisi **SELL** karena kena garis *Ask*).",
        "Bagi target menjadi **`TP1`** (likuiditas terdekat `1:1,5–1:2`) dan **`TP2`** (`PDH/PDL` Fresh `1:3+`).",
        "Jika jarak ke **`TP1`** memberi R:R kurang dari `1:1,5` dibanding SL struktural, wajib **Auto-Skip**."
      ],
      bridgeNext: "Setelah pesanan entry, SL struktural, dan TP1/TP2 terpasang rapi — ujian mental sebenarnya baru dimulai saat grafik bergerak naik-turun di depan mata. Kapan boleh geser ke **BEP** tanpa kena *BE Trap*? Lanjut ke **Bab 29: Manajemen Posisi Aktif (Partial, BEP & Batas Berhenti)**.",
      conceptBlocks: [
        {
          "heading": "SL Struktural, Buffer Spread & TP Bertingkat",
          "paragraphs": [
            "Stop Loss diletakkan di titik invalidasi struktur ditambah buffer spread Gold 5–10 pips, sementara target TP1 dan TP2 mengacu pada kolam DOL Fresh dengan syarat minimal R:R 1:1,5 ke TP1."
          ]
        }
      ],
      mappingSteps: [
        "Temukan titik batal struktur paling masuk akal (ujung ekor Sweep atau ujung OB) sebelum menentukan angka SL.",
        "Tambahkan buffer spread 5–10 pips ($0,50–$1,00) di luar titik struktur, lalu hitung ulang ukuran Lot 1%.",
        "Pasang TP1 di kolam terdekat Fresh (min R:R 1:1,5) dan TP2 di DOL H1/Daily utama."
      ],
      decisionTree: [
        {
          "condition": "Setup FVG M5 rapi, tetapi SL struktural membutuhkan $6 sementara jarak ke halangan PDH/OB terdekat cuma $6 (R:R 1:1).",
          "action": "**Skip Setup** — R:R di bawah 1:1,5 membuat probabilitas jangka panjang tidak menguntungkan."
        },
        {
          "condition": "Kamu sedang menaruh SL SELL persis 1 pip di atas ekor Sweep H1.",
          "action": "**Mundurkan 5–10 pips lagi** agar tidak disambar pelebaran garis Ask di Gold."
        }
      ],
      failedCase: {
        "title": "Mempersempit SL ke Tengah FVG Supaya Bisa Masuk Lot Besar",
        "context": "Trader punya setup dengan ujung wick di 2.644, tapi menaruh SL di 2.646 (tengah zona) agar tetap bisa entry 0.05 lot.",
        "whyFailed": "Harga cuma retest ujung FVG ke 2.645 lalu terbang ke target TP2; SL trader tersapu karena ditaruh sebelum titik batal aslinya."
      },
      validRules: [
        "Selalu tambah napas spread 5–10 pips di luar titik struktur.",
        "Pastikan R:R minimal 1:1,5 sampai TP1 sebelum menekan tombol entry."
      ],
      invalidRules: [
        "Menaruh SL di dalam zona struktur hanya demi menjaga ukuran Lot tetap besar.",
        "Memindahkan SL lebih lebar saat harga bergerak berlawanan."
      ],
      xauScenario: {
        "context": "Entry Buy Limit di 2.648,00, ujung wick sweep di 2.644,00, Swing terdekat di 2.656,00, PDH di 2.668,00.",
        "steps": [
          "Tempatkan SL di 2.643,00 ($5 = 50 pips) → hitung 0.02 lot untuk akun $1.000.",
          "Set TP1 di 2.656 (+1,6R) dan TP2 di 2.668 (+4R)."
        ]
      },
      goldenRules: [
        "Kalau SL strukturalnya terasa terlalu lebar untuk saldomu, kecilkan Lot-nya — bukan mencuri ruang napas SL-nya."
      ],
      practiceCta: {
        "label": "Lihat Rencana SL/TP1/TP2 Live di Mapping",
        "description": "Amati perhitungan otomatis SL struktural + buffer spread Gold, TP1, dan TP2 DOL pada Kartu Rencana Eksekusi Mapping Cockpit.",
        "href": "../mapping/index.html"
      },
      quiz: [
        {
          "question": "Mengapa prinsip manajemen risiko ICT melarang kebiasaan menentukan lot besar dulu lalu memaksakan **SL jarak tetap `$2,00`** pada setiap transaksi XAU/USD?",
          "options": [
            "Karena MT5 menolak jarak SL di bawah `$5,00`",
            "Karena volatilitas dan panjang *wick* Gold berubah per sesi; memotong SL di bawah titik invalidasi struktural menyebabkan posisi mudah tersapu fluktuasi wajar, seharusnya **struktur menentukan jarak SL lalu Lot menyesuaikan agar risiko tetap `0,5%–1%`**",
            "Karena `$2,00` selalu menghasilkan R:R `1 : 10`",
            "Karena ukuran Lot di Gold tidak memengaruhi nilai dolar"
          ],
          "answerIndex": 1,
          "explanation": "Struktur grafik menentukan di mana analisis Anda batal; menyesuaikan ukuran Lot memastikan kerugian tetap konstan meski jarak SL berbeda-beda."
        },
        {
          "question": "Anda membuka **SELL XAU/USD** dengan spread akun riil `3,4 pips` (`$0,34`) membidik dasar **`PDL 2.646,00`**. Harga Bid sempat menyentuh `2.646,10` lalu langsung memantul naik dan order Anda gagal Take Profit (*ghost missed TP*). Mengapa hal ini terjadi dan apa solusinya?",
          "options": [
            "Broker sengaja mencuri TP sehingga lebih baik tidak memakai TP",
            "Karena **TP posisi SELL dieksekusi oleh harga Ask (`Bid + Spread ≈ 2.646,44`)**; solusinya **naikkan garis TP SELL `+$0,40–$0,60`** di atas PDL (misal ke `2.646,50`) agar Ask menyentuhnya mulus",
            "Karena posisi SELL selalu membutuhkan timeframe Bulanan",
            "Karena spread tidak memengaruhi harga Take Profit"
          ],
          "answerIndex": 1,
          "explanation": "Menutup posisi Sell berarti membeli kembali pada harga Ask, sehingga garis TP Sell harus dipasang sedikit di atas level teknikal dasar SSL/PDL."
        },
        {
          "question": "Pada setup **BUY Limit** pasca-sweep Asia Low dengan tepi lantai support di `2.645,00` dan ujung wick sweep di `2.642,00`, di mana penempatan **Entry** dan **SL** yang sudah terkalibrasi spread Gold?",
          "options": [
            "Buy Limit tepat `2.645,00` dan SL tepat `2.642,00` tanpa buffer",
            "**Buy Limit dinaikkan ke `2.645,50`** (agar harga Ask mudah menjemput) dan **SL di `2.641,00`** (`-$1,00` buffer di bawah wick `2.642,00`)",
            "Buy Limit di `2.642,00` dan SL di `2.645,00`",
            "Buy Limit di `2.655,00` tanpa Stop Loss"
          ],
          "answerIndex": 1,
          "explanation": "Buy Limit dieksekusi oleh harga Ask sehingga butuh sedikit napas ke atas, sementara SL Buy dieksekusi oleh Bid dan dilindungi buffer di bawah ujung wick sweep."
        },
        {
          "question": "Pada sesi NY AM, XAU/USD sudah menempuh gerak harian `$43` padahal rata-rata **ADR 5 Hari** hanya `$45`. Anda membidik **TP2** sejauh `+$22` lagi searah tren. Keputusan penentuan target mana yang paling realistis?",
          "options": [
            "Tetap memaksa menahan penuh demi TP2 `+$22` melampaui batas ADR",
            "**Mengutamakan pengamanan besar atau keluar penuh di TP1 Liquidity Pool terdekat** karena energi gerak harian hampir jenuh mendekati ADR 5 Hari",
            "Menambah lot 3× lipat supaya profit lebih cepat",
            "Menggeser SL lebih jauh `$20` ke belakang"
          ],
          "answerIndex": 1,
          "explanation": "Memperhatikan ADR 5 Hari mencegah kita berharap ekspansi berlebih di penghujung hari ketika ruang gerak rata-rata emas sudah hampir habis."
        },
        {
          "question": "Harga mulai bergerak mendekati Stop Loss struktural Anda pada posisi aktif. Tindakan mana yang **wajib dilarang mutlak**?",
          "options": [
            "Membiarkan SL menutup posisi tepat di titik invalidasi `-1R`",
            "**Menarik SL menjauh** ke belakang atau menghapusnya sambil berharap harga segera memantul",
            "Mencatat hasil transaksi di Jurnal Trading setelah tertutup",
            "Mengambil jeda pendinginan 30 menit sesuai aturan disiplin"
          ],
          "answerIndex": 1,
          "explanation": "Menarik SL menjauh menghilangkan batas risiko matematis Anda dan sering berujung pada drawdown ekstrem atau Margin Call."
        }
      ]
    },

    {
      id: "manajemen-trade-partial-bep-notrade",
      number: 29,
      levelId: 4,
      bookFormat: true,
      feynmanStyle: true,
      title: "Manajemen Posisi Aktif: Partial Close, Breakeven (BEP) & Batas Berhenti Harian",
      subtitle: "Cara mengelola trade yang sudah profit: kapan melakukan Partial Close, menghindari jebakan BE Trap (geser BEP terlalu dini), serta aturan rem tangan harian.",
      readMinutes: 6,
      diagramId: "trade-management-scale",
      diagramAfterSection: 1,
      summary: "Mengelola trade aktif butuh aturan objektif: biarkan posisi bernapas sebelum 1R, amankan separuh via Partial Close di TP1 lalu geser BEP, dan patuhi rem tangan harian agar profit tidak menguap karena serakah.",
      bookSections: [
        {
          "number": "29.1",
          "heading": "Penyakit \"BE Trap\": Kenapa Trade Kamu Sering Kena BEP Dulu Baru Terbang?",
          "calloutTop": {
            "tone": "info",
            "kicker": "Pegang Aturan Ini",
            "body": "Memindahkan SL ke titik impas (**`BEP`**) sebelum harga memberi napas (`< 1R`) adalah cara tercepat mengubah setup profit besar menjadi `+$0` berulang kali!"
          },
          "paragraphs": [
            "**Manajemen Posisi Aktif adalah** seni mengawal transaksi setelah order tereksekusi sampai menyentuh target akhir tanpa intervensi panik. Di Gold (`XAU/USD`), sangat wajar harga melesat `+$4` lalu turun menguji ulang area entry sebelum benar-benar terbang `$20` menuju target `DOL`.",
            "Trader yang terlalu takut rugi sering panik menggeser Stop Loss ke harga masuk (**Breakeven / `BEP`**) tepat saat baru untung `+$3`. Hasilnya bisa ditebak (**`BE Trap`**): ekor retracement normal menyentuh garis masuk, mengeluarkanmu dengan hasil nol, lalu dua menit kemudian Gold meluncur ke `TP2` sendirian!"
          ],
          "media": [
            {
              "src": "images/sketches/bab-29.svg",
              "alt": "Sketsa fase manajemen trade aktif, jebakan BE Trap, Partial Close TP1, dan Circuit Breaker harian",
              "caption": "Biarkan trade bernapas pada fase awal; baru lakukan Partial + BEP setelah TP1 tercapai atau struktur internal baru terbentuk."
            }
          ]
        },
        {
          "number": "29.2",
          "heading": "Protokol 3 Fase Mengelola Trade dari Detik Masuk Sampai TP2",
          "paragraphs": [
            "Agar keputusanmu 100% objektif — bukan berdasarkan detak jantung saat melihat angka profit berkedip — ikuti tiga fase ini:",
            "Jika di `M5` harga sudah mencetak **BOS searah** kedua kali atau jarak profit sudah menyentuh `TP1`, itulah lampu hijau objektif yang memberi izin kamu menggeser Stop Loss — bukan karena rasa cemas melihat profit naik turun."
          ],
          "numbered": [
            "**Fase 1 (Baru Masuk hingga `1R`):** **JANGAN SENTUH SL!** Biarkan trade bernapas menempuh pengujian normal. Sebelum `TP1` atau struktur baru `M5` terpecah, tugasmu cuma duduk diam.",
            "**Fase 2 (Saat Menyentuh `TP1` / Minimal `1,5R`):** Tutup separuh ukuran posisi (**`Partial Close 50%`**) untuk mengantongi profit riil di Balance! Setelah itu, barulah geser SL untuk sisa `50%` posisi ke **`BEP` (+1–2 pips penutup komisi)**.",
            "**Fase 3 (Sisa Lot Menuju `TP2`):** Sekarang transaksi ini resmi **Bebas Risiko (`Risk-Free Runner`)** — mau harga balik sekalipun kamu sudah pasti untung, sehingga mentalmu tenang menahan perjalanan sampai **`TP2` (`DOL 2`)**!"
          ]
        },
        {
          "number": "29.3",
          "heading": "Exit Objektif vs Emosional + Rem Tangan Harian (`Circuit Breaker`)",
          "paragraphs": [
            "Satu kebiasaan merusak trader berpengalaman sekalipun adalah **Exit Emosional**: cepat-cepat menutup posisi yang baru biru kecil karena takut berubah merah, tapi malah membiarkan posisi rugi ditahan dengan harapan \"pasti balik lagi\".",
            "Terapkan **Circuit Breaker (Rem Tangan Harian)** tanpa kompromi: maksimal **2 kali Stop Loss** (`-2%` modal) dalam sehari, atau setelah mendapat **1 trade `TP` besar (`+2R/+3R`) yang memenuhi target harian**, langsung tutup chart. Menjaga profit tetap aman di rekening sama pentingnya dengan mencarinya!",
            "Ingat selalu: menjaga hasil profit yang sudah masuk jauh lebih menentukan nasib akhir akunmu daripada memburu satu trade bonus di akhir sesi saat kepala sudah lelah."
          ],
          "exampleBox": {
            "title": "Contoh Partial Close `0.04 Lot` BUY di MT5",
            "rows": [
              {
                "label": "Posisi Awal",
                "detail": "`BUY 0.04 Lot` di `2.648,00`, SL `2.643,00` (Risiko `$20`)."
              },
              {
                "label": "Harga Sentuh TP1 (`2.656,00` / +$32)",
                "detail": "Tahan posisi → *Close Position* → ubah volume menjadi **`0.02`** → *Close* (mengamankan **`+$16`**). Lalu modifikasi SL sisa `0.02 lot` ke **`2.648,20` (`BEP+`)** untuk mengejar `TP2 2.668` (`+$40` lagi)!"
              }
            ]
          }
        }
      ],
      keyTakeaways: [
        "Hindari **`BE Trap`**: jangan geser SL ke `BEP` sebelum harga melewati struktur penting baru atau mencapai `TP1` (`1,5R`).",
        "Saat `TP1` tercapai, lakukan **Partial Close `50%` Lot** lalu baru geser SL sisa lot ke **`BEP+`**.",
        "Keluar hanya karena **alasan objektif chart** (struktur patah balik / berita merah mendadak), bukan karena takut melihat angka berkedip.",
        "Patuhi **Circuit Breaker harian** (`max 2× SL` atau tutup setelah menang besar) agar tidak mengembalikan profit ke pasar."
      ],
      bridgeNext: "Kamu kini punya model entry, filter kegagalan, SL struktural, dan cara kawal trade aktif. Terakhir sebelum masuk ke konsep institusional lanjutan: bagaimana menguji semua itu lewat data **100 Sample** tanpa hancur oleh emosi `FOMO` atau `Revenge`? Lanjut ke **Bab 30: Psikologi Eksekusi & Protokol Jurnal 100 Sample**.",
      conceptBlocks: [
        {
          "heading": "Manajemen Trade: Anti-BE Trap, Partial Close & Circuit Breaker",
          "paragraphs": [
            "Membiarkan trade bernapas hingga TP1/struktur baru terpecah mencegah BE Trap. Partial Close 50% + geser BEP+ menciptakan Risk-Free Runner menuju TP2 dengan disiplin Daily Loss Limit."
          ]
        }
      ],
      mappingSteps: [
        "Tentukan dari awal sebelum entry di mana titik TP1 untuk Partial Close 50% dan syarat geser SL ke BEP.",
        "Tahan tangan saat trade masih di fase < 1R agar tidak terpancing menutup manual atau memindah BEP terlalu cepat.",
        "Hentikan seluruh aktivitas trading hari itu begitu menyentuh batas maksimal 2× SL harian."
      ],
      decisionTree: [
        {
          "condition": "Trade baru untung +0,6R dan harga mulai koreksi ringan 3 pips tanpa menembus struktur validasi.",
          "action": "**Tahan tetap tenang** — jangan geser BEP maupun panic close di tengah napas normal."
        },
        {
          "condition": "Harga menyentuh TP1 (+1,6R) tepat menjelang halangan FVG berlawanan.",
          "action": "Ambil **Partial Close 50%** dan geser SL sisa posisi ke **BEP+**, biarkan sisanya berjalan ke TP2."
        }
      ],
      failedCase: {
        "title": "Kena BE Trap Tiga Kali Berturut-Turut di Setup Bagus",
        "context": "Trader langsung memindah SL ke entry setiap kali profit menyentuh $3 (+0,6R) karena takut balik rugi.",
        "whyFailed": "Semua retracement normal M5 menyentuh BEP ($0) sebelum harga akhirnya terbang $25 ke target — hasil akhirnya hanya capek tanpa untung."
      },
      validRules: [
        "Tunggu struktur internal terpecah atau TP1 tercapai sebelum geser BEP.",
        "Patuhi batas maksimal 2 kali rugi per hari (Circuit Breaker)."
      ],
      invalidRules: [
        "Geser BEP terlalu dini karena cemas melihat floating profit berkedip.",
        "Membalas kekalahan ke-2 di hari yang sama dengan entry ke-3 yang emosional."
      ],
      xauScenario: {
        "context": "Buy 0.04 lot di 2.648 (SL 2.643), harga menembus struktur naik M5 dan menyentuh TP1 2.656.",
        "steps": [
          "Tutup 0.02 lot di 2.656 (+$16 di Balance).",
          "Geser SL sisa 0.02 lot ke 2.648,20 untuk mengawal menuju TP2 2.668 tanpa risiko rugi."
        ]
      },
      goldenRules: [
        "Trade terbaik pun butuh ruang bernapas — jika ingin profit besar, jangan mencekik posisimu dengan BEP terlalu dini."
      ],
      practiceCta: {
        "label": "Atur Daily Loss Guard di Jurnal & Profil",
        "description": "Aktifkan batas Maks SL & Maks Rugi Harian otomatis di Jurnal Trading dan praktikkan tombol Partial 50%/75% + Set BE di Replay Lab.",
        "href": "../journal/index.html"
      },
      quiz: [
        {
          "question": "Mengapa memindahkan Stop Loss ke titik impas (**BEP**) terlalu dini saat posisi baru floating **`+0,4R`** justru merusak performa jangka panjang XAU/USD?",
          "options": [
            "Karena broker memberi denda komisi dua kali lipat",
            "Karena **retracement wajar M5** di emas sering menguji kembali batas FVG/entry sebelum melanjutkan tren; BEP terlalu dini mengubah calon pemenang `+2R/+4R` menjadi `$0` sementara trade rugi tetap `-1R`",
            "Karena BEP wajib dilakukan sebelum order terbuka",
            "Karena harga tidak pernah kembali ke titik entry"
          ],
          "answerIndex": 1,
          "explanation": "Menggeser SL sebelum struktur baru terbentuk atau sebelum TP1 memotong sisi probabilitas profit tanpa mengurangi ukuran posisi kalah."
        },
        {
          "question": "Mengapa **Trailing Stop robot jarak ketat (`10–15 pips` / `$1,00–$1,50`)** tidak cocok digunakan pada posisi *runner* XAU/USD?",
          "options": [
            "Karena fitur MT5 hanya bekerja di forex mayor",
            "Karena **fluktuasi dan wick retracement normal Gold** dalam satu ayunan sehat lebih lebar dari `$1,50`, sehingga sebaiknya memakai **Step-Trailing manual di balik Swing M5/M15 baru** setelah melewati `+2,5R`",
            "Karena trailing stop menambah ukuran lot otomatis",
            "Karena `$1,50` sudah mencakup pergerakan 1 minggu"
          ],
          "answerIndex": 1,
          "explanation": "Trailing berbasis struktur memberi ruang bagi fluktuasi normal emas sambil tetap mengunci profit di balik swing terbaru."
        },
        {
          "question": "Dalam simulasi **Buy `0,04 lot` di `2.645,00`** (`SL 2.641,00`, `TP1 2.653,00`), Anda menutup **Partial `0,03 lot`** di TP1 (`+$24,00`) lalu memindahkan sisa `0,01 lot` ke **`BEP+ 2.645,50`**. Jika harga berbalik menyentuh `2.645,50`, berapa hasil akhirnya?",
          "options": [
            "Rugi `-$16,00`",
            "Impas `$0,00`",
            "**Profit bersih `+$24,50` (`+1,53R`)** — aman dari kerugian meski harga berbalik penuh",
            "Rugi `-$4,00`"
          ],
          "answerIndex": 2,
          "explanation": "Partial 75% di TP1 sudah merealisasikan +$24,00 ke saldo, dan buffer +$0,50 di BEP+ menjaga sisa lot tetap bersih."
        },
        {
          "question": "Jika saldo akun Anda sesuai rumus `1%` risiko hanya cukup untuk membuka **`0,01 Standard Lot`** (tidak bisa dipecah saat TP1), solusi manajemen yang paling tepat adalah...",
          "options": [
            "Memaksakan buka `0,02 Standard Lot` sehingga risiko naik menjadi `2%`",
            "**Keluar penuh `100%` di `TP1 (2R)` secara konsisten**, atau berlatih di **Akun Cent (`XAUUSDc`)** dengan lot cent terukur agar tetap bisa mempraktikkan Partial Close sesuai aturan `1%`",
            "Tidak usah memakai Stop Loss",
            "Menahan terus sampai TP5 tanpa pengamanan"
          ],
          "answerIndex": 1,
          "explanation": "Jangan pernah melanggar batas risiko 1% hanya demi memperbesar lot agar bisa melakukan Partial."
        },
        {
          "question": "Manakah kondisi pasar yang masuk kategori **No-Trade Day (\"Seek & Destroy\")** sehingga wajib menutup grafik?",
          "options": [
            "Tren searah yang bersih pada sesi London dengan Displacement tegas",
            "Setelah hari ekspansi besar `> $60`, harga **menyapu High lalu langsung berbalik menyapu Low berulang kali** tanpa kelanjutan arah jelas (sering muncul pula pra-FOMC)",
            "Pembukaan NY Silver Bullet setelah Sweep Asia Low rapi",
            "Kondisi hari Selasa normal dengan ADR `$30`"
          ],
          "answerIndex": 1,
          "explanation": "Seek & Destroy memangsa trader tren maupun trader pembalikan di kedua sisi; tidak bertransaksi adalah pelindung modal terbaik."
        }
      ]
    },

    {
      id: "psikologi-scalper-anti-fomo",
      number: 29,
      levelId: 6,
      title: "Psikologi Scalper: Anti-FOMO, Revenge & Analysis Freeze",
      readMinutes: 5,
      diagramId: "psychology-discipline-loop",
      summary: "80% kebocoran profit di Analitik Jurnal bukan berasal dari teknik yang salah — melainkan dari 4 kesalahan emosi: FOMO, Revenge Trading, Overtrading, dan Analysis Freeze.",
      conceptBlocks: [
        {
          "heading": "4 Kesalahan Emosi Terbesar & Penawarnya",
          "paragraphs": [
            "1. **FOMO (Takut Ketinggalan):** Muncul saat melihat candle besar melesat tanpa kamu. Penawar: ingat hukum bus — setiap minggu ada puluhan sesi London & NY; ketinggalan 1 trade saldo tetap 100% utuh, mengejar trade jelek saldo berkurang.\n2. **Revenge Trading (Balas Dendam):** Muncul tepat 5 menit setelah kena SL karena ego terluka. Penawar: aturan jeda paksa 30 menit pasca-SL + batas mutlak maks 2 SL/hari.\n3. **Analysis Freeze (Kebanyakan Mikir):** Setup A+ sudah jelas tapi takut klik karena mencari \"1 konfirmasi tambahan lagi\". Penawar: batasi checklist hanya 5 poin utama; jika 5 poin terpenuhi dan risiko 0,5%–1% aman, tekan tombol dan serahkan hasil ke probabilitas.\n4. **Euphoria (Terlalu Percaya Diri):** Setelah 3x Win beruntun lalu mendadak menaikkan lot 3x lipat. Penawar: risiko persentase selalu tetap sama baik saat habis menang maupun habis kalah."
          ]
        }
      ],
      validRules: [
        "Gunakan kolom \"Kesalahan\" & \"Emosi\" di modul Jurnal Trading agar Detektor Kebocoran menghitung berapa dolar biaya riil FOMO/Revenge kamu.",
        "Terapkan jeda pendinginan 30 menit (jauhkan layar) setiap kali terkena Stop Loss.",
        "Lakukan review mingguan setiap akhir pekan untuk melihat pola emosi mana yang paling mahal."
      ],
      invalidRules: [
        "Trading saat sedang marah, kurang tidur, dikejar tagihan mendesak, atau multitasking berat.",
        "Menaikkan ukuran lot setelah menang besar karena merasa \"tak terkalahkan\".",
        "Menyalahkan \"bandar/broker\" saat kena SL padahal diri sendiri melanggar checklist."
      ],
      xauScenario: {
        "context": "Membaca kebocoran psikologi di Analitik Jurnal Pro Amy FX.",
        "steps": [
          "Dari 20 trade bulan ini: 14 trade sesuai SOP menghasilkan +$180 (Win Rate 64%).",
          "Namun 6 trade berlabel kesalahan \"FOMO\" & \"Revenge\" menghabiskan -$135!",
          "Kesimpulan nyata: strategimu SUDAH profitabel; cukup hapus 2 kebiasaan FOMO & Revenge, maka profit bersihmu langsung melesat 4 kali lipat tanpa perlu belajar indikator baru!"
        ]
      },
      goldenRules: [
        "Satu kesalahan psikologi (FOMO/Revenge) bisa menghapus kerja keras 3 trade disiplin.",
        "Ukur keberhasilan harian dari skor disiplin SOP, bukan semata warna hijau/merah saldo hari itu."
      ],
      quiz: [
        {
          "question": "Kamu baru saja terkena Stop Loss dan muncul dorongan kuat untuk langsung masuk posisi baru agar saldo hari ini kembali hijau. Kesalahan emosi apakah ini?",
          "options": [
            "Analysis Freeze",
            "Revenge Trading (Balas Dendam)",
            "Backtest Bias",
            "Disiplin SOP"
          ],
          "answerIndex": 1,
          "explanation": "Keinginan impulsif segera membalikkan kerugian dalam sesi yang sama adalah ciri khas Revenge Trading."
        },
        {
          "question": "Apa obat paling praktis untuk mengatasi Analysis Freeze (ragu klik meski setup sudah memenuhi seluruh syarat)?",
          "options": [
            "Tambahkan 8 indikator lagi supaya lebih yakin",
            "Ringkas checklist ke 5 syarat inti, kecilkan risiko ke 0,5% agar tidak takut rugi, lalu eksekusi mekanis saat 5 syarat terpenuhi",
            "Tunggu sampai harga hampir menyentuh TP baru masuk",
            "Minta orang lain yang klik"
          ],
          "answerIndex": 1,
          "explanation": "Analysis Freeze lahir dari terlalu banyak filter dan rasa takut rugi; checklist ringkas + risiko kecil meluruhkan keraguan."
        },
        {
          "question": "Bagaimana sikap yang benar setelah mencatat 4 kali Win beruntun?",
          "options": [
            "Langsung lipatgandakan lot menjadi 5% risiko karena sedang hoki",
            "Pertahankan persentase risiko 0,5%–1% dan standar checklist A+ yang persis sama — waspadai overconfidence",
            "Mulai entry di luar jam Killzone",
            "Berhenti menggunakan Stop Loss"
          ],
          "answerIndex": 1,
          "explanation": "Euphoria pasca-win streak sering memicu over-leverage yang menghapus seluruh profit beruntun dalam 1 trade."
        }
      ]
    },

    {
      id: "protokol-100-sample-mandiri",
      number: 30,
      levelId: 4,
      bookFormat: true,
      feynmanStyle: true,
      title: "Psikologi Eksekusi (Anti-FOMO/Revenge) & Protokol Jurnal 100 Sample",
      subtitle: "Menghilangkan penyakit FOMO, Revenge Trading & System Hopping dengan kekuatan data objektif: mengumpulkan 100 sample backtest + forward test di Jurnal.",
      readMinutes: 6,
      diagramId: "graduation-100-samples",
      diagramAfterSection: 1,
      summary: "Satu dua kekalahan sering bikin pemula ganti strategi lagi (System Hopping). Protokol 100 Sample mengajarkan cara mengukur Valid Win vs Invalid Win berbasis data nyata sebelum menaikkan modal.",
      bookSections: [
        {
          "number": "30.1",
          "heading": "Kenapa Trader Pintar Teori Tetap Gagal Saat Tekan Tombol?",
          "calloutTop": {
            "tone": "info",
            "kicker": "Pegang Konsep Ini",
            "body": "Musuh terbesarmu bukanlah bank sentral atau broker — melainkan **ketidaksabaran dan perubahan strategi setiap 3 kali loss (`System Hopping`)**!"
          },
          "paragraphs": [
            "**Protokol 100 Sample adalah** metode pembuktian strategi berbasis data nyata yang menyingkirkan penyakit **FOMO**, **Revenge Trading**, dan **System Hopping** dari kebiasaan tradingmu.",
            "Obat paling mujarab untuk menghentikan ketiga virus itu bukan motivasi kosong — melainkan **data nyata dari 100 Sample**! Saat kamu tahu dari catatanmu sendiri bahwa modelmu punya Win Rate `52%` di `R:R 1:2,5` selama 100 kali percobaan, kalah 2 kali berturut-turut tidak akan lagi bikin panik.",
            "Hampir semua trader yang gagal di tengah jalan sebenarnya bukan kurang teori — mereka hanya berhenti percaya pada aturan sendiri sebelum mengumpulkan data yang cukup."
          ],
          "media": [
            {
              "src": "images/sketches/bab-30.svg",
              "alt": "Sketsa jalur 100 Sample Backtest & Jurnal serta pembeda Valid Win vs Invalid Win",
              "caption": "Bangun keyakinan dari 100 data uji — bukan dari emosi menang atau kalah satu dua transaksi."
            }
          ]
        },
        {
          "number": "30.2",
          "heading": "Valid Win vs Invalid Win: Ukuran Keberhasilan yang Benar",
          "paragraphs": [
            "Berhenti menilai dirimu cuma dari warna biru atau merah di tab *History* MT5! Gunakan empat kategori ini saat mengisi **Jurnal Trading**:",
            "Memisahkan hasil berdasarkan **Valid vs Invalid** akan mengubah cara pandangmu secara total: kamu akan berhenti membenci kerugian yang wajar (**Valid Loss**) dan mulai waspada bila mendapat keuntungan dari kecerobohan (**Invalid Win**)."
          ],
          "table": {
            "caption": "Matriks Penilaian Disiplin di Jurnal Trading",
            "headers": [
              "Hasil & Proses",
              "Status di Jurnal",
              "Arti bagi Masa Depan Akunmu"
            ],
            "rows": [
              [
                "**Patuh 100% SOP + Profit**",
                "**Valid Win**",
                "Kebiasaan emas yang wajib diulang terus"
              ],
              [
                "**Patuh 100% SOP + Kena SL**",
                "**Valid Loss**",
                "**Kerja yang BAIK!** Biaya bisnis wajar dari probabilitas"
              ],
              [
                "**Melanggar SOP (FOMO) + Profit**",
                "**Invalid Win (Bahaya!)**",
                "Bom waktu — bikin otak ketagihan melanggar aturan!"
              ],
              [
                "**Melanggar SOP + Kena SL**",
                "**Invalid Loss**",
                "Kesalahan murni yang harus segera ditandai di *Anti-Playbook*"
              ]
            ]
          }
        },
        {
          "number": "30.3",
          "heading": "Langkah Praktis Menyelesaikan Protokol 100 Sample",
          "paragraphs": [
            "Jangan merasa 100 data itu berat. Kamu bisa mengisinya bertahap lewat **Backtest (`Bar Replay`)** di TradingView dan **Forward Test** di Demo/Cent dengan mengikuti aturan simpel ini:",
            "Kamu bisa memulai 20–30 sample pertama di akhir pekan lewat fitur Bar Replay agar mata dan refleksmu terlatih tanpa tekanan uang sungguhan."
          ],
          "numbered": [
            "**Kunci 1 Model & 1 Jam Killzone Saja:** Misal hanya model *Sweep → MSS → FVG* di Gold `M15/M5` pada London/NY (`15:00–23:30 WITA / 14:00–22:30 WIB`). Jangan mencampur 5 model ke dalam 1 buku catatan.",
            "**Catat 5 Kolom Wajib + Screenshot Before–After:** Tanggal/Jam, Arah & Model, Jarak SL vs R:R, Hasil (`+R` atau `-1R`), dan **Apakah patuh SOP (`Valid/Invalid`)**.",
            "**Review Tiap 25–30 Sample (Anti-Playbook):** Lihat pola kesalahannya — misal *\"Ternyata 80% SL saya terjadi kalau saya masuk di jam Asia!\"*. Cukup hapus jam itu, performa akumu langsung melompat naik tanpa belajar teknik baru!"
          ],
          "callout": {
            "tone": "tip",
            "title": "Syarat Naik ke Modal Lebih Besar",
            "body": "Baru boleh naikkan nominal modal jika dalam **minimal 30–100 sample terakhir**, nilai **`Expectancy`** kamu positif, **tingkat kepatuhan SOP >= 90%**, dan tidak pernah sekalipun melanggar aturan batas rugi harian."
          }
        }
      ],
      keyTakeaways: [
        "Jangan menilai keampuhan strategi dari hasil 1–5 transaksi terakhir — kumpulkan data minimal **100 Sample** untuk 1 model fokus.",
        "Pisahkan **Valid Loss** (rugi patuh aturan — hal normal!) vs **Invalid Win** (untung karena FOMO — bom waktu psikologi).",
        "Sertakan **Screenshot Before–After** di Jurnal agar setiap minggu kamu bisa memangkas pola kesalahan terbesarmu.",
        "Obat paling manjur melawan **FOMO, Revenge, & System Hopping** adalah kepercayaan diri berbasis data nyata milik sendiri."
      ],
      bridgeNext: "Dengan selesainya **Bagian V (Bab 25–30)**, perlengkapan tempur harianmu — dari membaca struktur, menunggu bias & waktu, memilih setup entry, sampai manajemen trade & 100 sample — sudah lengkap 100%. Kini di **Bagian VI (Bab 31–36)** kita masuk ke konsep **ICT Institusional Lanjutan** yang benar-benar baru tanpa mengulang dasar: mulai dari **Bab 31: BPR, Volume Imbalance & Gap Pembukaan (NWOG / NDOG)**.",
      conceptBlocks: [
        {
          "heading": "Psikologi Eksekusi & Protokol Jurnal 100 Sample",
          "paragraphs": [
            "Data 100 sample untuk 1 model fokus menghilangkan FOMO, Revenge, dan System Hopping. Evaluasi menggunakan kategori Valid Win, Valid Loss, Invalid Win, dan Invalid Loss beserta screenshot Before-After."
          ]
        }
      ],
      mappingSteps: [
        "Pilih 1 model entry & 1–2 Killzone saja untuk seluruh 100 sample di Jurnal Trading.",
        "Simpan screenshot Before (alasan masuk) dan After (hasil akhir) untuk setiap eksekusi.",
        "Kelompokkan setiap trade sebagai Valid atau Invalid setiap akhir minggu untuk membangun Anti-Playbook pribadi."
      ],
      decisionTree: [
        {
          "condition": "Baru saja kalah 2 kali berturut-turut dan merasa kesal ingin langsung buka order dengan lot 2× lipat.",
          "action": "**Berhenti total (Circuit Breaker)** — ini gejala Revenge Trading; tutup platform sampai besok."
        },
        {
          "condition": "Mendapat profit besar dari posisi FOMO tanpa memakai Stop Loss.",
          "action": "Tandai di Jurnal sebagai **Invalid Win** — jangan dirayakan; tulis sebagai pelanggaran yang harus diperbaiki."
        }
      ],
      failedCase: {
        "title": "System Hopping Setiap Minggu Saat Mengalami 3× Valid Loss",
        "context": "Trader menguji ICT 2022 baru 4 hari, kena 3× SL karena kebetulan masuk fase rugi beruntun statistik, lalu langsung buang model dan cari indikator baru.",
        "whyFailed": "Tidak pernah memberi kesempatan hukum probabilitas bekerja pada sampel data yang cukup (30–100 sample)."
      },
      validRules: [
        "Jaga konsistensi pada 1 model & 1–2 Killzone sampai terkumpul minimal 100 data.",
        "Bedakan Valid Loss (wajar) dari Invalid Win (berbahaya)."
      ],
      invalidRules: [
        "Mengubah seluruh teknik setelah hanya mengalami 2–3 kali SL.",
        "Mengabaikan pencatatan screenshot & emosi dalam Jurnal."
      ],
      xauScenario: {
        "context": "Selama 30 sample pertama di jurnal M5 NY Killzone, trader menemukan 7 dari 10 SL-nya terjadi saat mencoba entry melawan arah H4.",
        "steps": [
          "Cukup tambahkan aturan filter searah H4 ke dalam SOP tanpa ganti teknik.",
          "Ulangi 30 sample berikutnya untuk melihat lonjakan bersih Expectancy."
        ]
      },
      goldenRules: [
        "Hasil satu trade ditentukan oleh keberuntungan jangka pendek; hasil 100 trade ditentukan sepenuhnya oleh kedisiplinanmu pada SOP."
      ],
      practiceCta: {
        "label": "Mulai 50 Sample Backtest & Audit Jurnal Pro",
        "description": "Buka Backtest Replay Lab untuk mengumpulkan 50 sample bar-by-bar, lalu evaluasi Profit Factor & Kebocoran Emosi di Jurnal Trading.",
        "href": "trading-practice/candle-replay.html"
      },
      quiz: [
        {
          "question": "Bagaimana urutan resmi **Protokol 100 Sample** sebelum melakukan scaling modal penuh di akun riil?",
          "options": [
            "Langsung 100 transaksi di akun riil pada bulan pertama",
            "**50 Sample Backtest Replay (bar-by-bar) → 30 Sample Forward Test (Demo/Cent) → 20 Sample Live Terukur**",
            "100 kali ganti model setelah tiap SL",
            "5 kali profit besar lalu menaikkan risiko ke 10%"
          ],
          "answerIndex": 1,
          "explanation": "Tahapan 50–30–20 memvalidasi keunggulan strategi secara historis sekaligus membuktikan ketahanan disiplin psikologis di kondisi spread live."
        },
        {
          "question": "Lima menit setelah terkena SL `-1R`, Anda merasakan dorongan kuat segera membuka posisi baru dengan **lot 2× lipat** untuk membalas kerugian hari ini. Bias apa ini dan apa rem mekanisnya?",
          "options": [
            "Analysis Freeze — tambah 4 indikator tambahan",
            "**Revenge Trading** — aktifkan **Jeda Pendinginan Wajib 30 Menit** menjauh dari layar dan patuhi **Daily Loss Guard Maks 2× SL/hari**",
            "Hindsight Bias — langsung ganti timeframe ke M1",
            "Euphoria — langsung ubah target jadi TP10"
          ],
          "answerIndex": 1,
          "explanation": "Revenge Trading dipicu lonjakan emosi sesudah rugi; memutus akses layar selama 30 menit dan batas harian 2× SL mencegah kerusakan akun lebih dalam."
        },
        {
          "question": "Apa obat paling tepat untuk **Analysis Freeze** ketika seluruh 5 syarat Checklist sudah terpenuhi tetapi tangan tetap ragu mengeklik order?",
          "options": [
            "Menambah 8 indikator konfirmasi baru agar makin yakin",
            "Memakai **Checklist 5× Ya maksimal 30 detik** dan menurunkan risiko sementara ke **`0,5%`** hingga eksekusi kembali ringan dan objektif",
            "Menunggu sampai harga tinggal `$1` dari target baru masuk",
            "Menyuruh teman mengeklik order tanpa tahu rencananya"
          ],
          "answerIndex": 1,
          "explanation": "Analysis Freeze dipicu oleh kelebihan syarat dan rasa takut akan `-1R`; meringkas ke 5 gerbang serta mengecilkan nominal risiko meredakan beban mental."
        },
        {
          "question": "Mengapa menaikkan persentase risiko dari `1%` menjadi `4%` setelah **4 kali Win beruntun** sangat berbahaya secara statistik?",
          "options": [
            "Karena broker melarang menang 5 kali berturut-turut",
            "Karena termasuk **Win-Streak Euphoria**: secara probabilitas varians loss bisa datang tepat setelah win streak, sehingga 1 kali SL di risiko `4%` langsung menghapus seluruh hasil 4 transaksi disiplin sebelumnya",
            "Karena 4% membuat spread melebar 10 kali",
            "Karena lot lebih besar memperlambat eksekusi candle"
          ],
          "answerIndex": 1,
          "explanation": "Kestabilan kurva ekuitas menuntut ukuran risiko persentase tetap baik setelah kemenangan beruntun maupun setelah kekalahan."
        },
        {
          "question": "Dalam rapor **30 Sample Forward Test** berikut: `15 Win` rata-rata `+2,10R` (`+31,50R`) dan `12 Loss` (`-12,00R`), Max DD `4%`, serta pelanggaran SOP `6,7%`. Berapakah **Profit Factor** dan apakah memenuhi syarat kelulusan Analitik Jurnal Pro?",
          "options": [
            "`Profit Factor = 0,95` — Belum lulus",
            "**`Profit Factor = 2,62` (`31,50 ÷ 12,00`)** — **LULUS semua 4 metrik kelulusan** (`PF ≥ 1,40`, Expectancy `+0,65R > +0,25R`, Max DD `< 8%`, Pelanggaran `< 10%`)",
            "`Profit Factor = 1,10` — Perlu mengulang backtest",
            "`Profit Factor = 5,00` — Tetapi Max DD melewati 20%"
          ],
          "answerIndex": 1,
          "explanation": "Profit Factor 2,62 melampaui batas minimal 1,40 dengan Expectancy +0,65R/trade, drawdown terkendali, dan kepatuhan SOP di atas 90%."
        }
      ]
    }
  ];
  return { LEVELS, LESSONS };
});
