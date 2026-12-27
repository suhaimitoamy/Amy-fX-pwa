/* Amy FX Academy — Bagian I: Fondasi Pemula & Cara Kerja Pasar Gold (Bab 01–06)
 * Feynman & Visual Whiteboard Edition
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.AmyAcademyPart0 = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  "use strict";
  const LEVELS = [
    {
      "id": 0,
      "code": "Bagian I",
      "title": "Fondasi Pemula & Cara Kerja Pasar Gold",
      "tagline": "Mulai dari nol mutlak seperti membaca buku: apa itu trading Gold, pips, bid/ask, spread, rumus lot 1%, cara pakai MT5, candlestick, hingga ritme sesi pasar dunia."
    }
  ];
  const LESSONS = [
    {
      id: "kenal-trading-broker-akun",
      number: 1,
      code: "01",
      levelId: 0,
      bookFormat: true,
      feynmanStyle: true,
      title: "Apa Itu Trading Gold, Mekanisme Broker & Memilih Jenis Akun (Demo, Cent, Standard)",
      subtitle: "Mengerti cara kerja kontrak XAU/USD dua arah, tugas broker, serta urutan aman Demo → Cent → Standard.",
      readMinutes: 6,
      diagramId: "zero-account-types",
      diagramAfterSection: 2,
      summary: "Trading Gold adalah jual beli kontrak selisih harga dua arah (BUY & SELL), memilih broker legal ber-Segregated Account, dan naik kelas dari Demo ke Cent sebelum Akun Standard.",
      bookSections: [
        {
          "number": "1.1",
          "heading": "Trading Itu Sebenarnya Apa Sih?",
          "calloutTop": {
            "tone": "info",
            "kicker": "Pegang Konsep Ini Dulu",
            "body": "Trading bukan mesin ATM harian atau tebak-tebakan koin. Trading adalah **bisnis probabilitas** mengambil keuntungan dari selisih perubahan harga."
          },
          "paragraphs": [
            "Trading adalah aktivitas jual beli aset keuangan (seperti emas `XAU/USD`) dalam jangka pendek sampai menengah untuk mengambil untung dari perubahan harga. Bedanya dengan **investasi emas fisik**: kalau nabung emas di rumah, kamu hanya untung saat harga naik; di trading CFD (`Contract for Difference`), kamu cukup memperdagangkan **kontrak selisih harga** tanpa mengirim batangan emas ke rumah.",
            "Karena berbasis kontrak selisih, peluangnya **dua arah**: saat Gold diprediksi naik kamu klik **BUY** (`2.650 → 2.660 = +$10`), dan saat Gold diprediksi turun kamu tetap bisa profit dengan klik **SELL** lebih dulu (`2.660 → 2.650 = +$10`). Satu lot penuh pada `XAUUSD` umumnya mewakili **`Contract Size = 100` troy ounce**, yang wajib kamu cek di menu *Properties / Specification* MT5 sebelum eksekusi."
          ],
          "bullets": [
            "**`XAU`:** kode internasional 1 troy ounce emas murni (~31,1 gram).",
            "**`USD`:** harga kontraknya diukur dalam Dolar AS — angka `2.650,00` artinya 1 troy ounce senilai $2.650.",
            "**Cek Kontrak MT5:** pastikan `Contract Size = 100`, cek angka `Digits`, dan catat biaya `Swap`."
          ]
        },
        {
          "number": "1.2",
          "heading": "Apa Tugas Broker dan Dari Mana Mereka Untung?",
          "paragraphs": [
            "Pedagang kecil seperti kita tidak bisa mengetuk pintu bank sentral langsung. **Broker** adalah toko resmi yang menyambungkan aplikasi HP/laptop kamu (**MetaTrader 5 / MT5**) ke pasar global lewat dua jalur eksekusi:",
            "Di jalur **A-Book (`STP/ECN`)**, order kamu diteruskan langsung ke penyedia likuiditas bank besar — broker untung murni dari *Spread* atau *Komisi*. Di jalur **B-Book (*Market Maker*)**, order dicocokkan di meja internal broker. Mana pun jalurnya, hal terpenting adalah **regulasi resmi (`Bappebti / OJK` atau regulator tier-1), `Segregated Account` (uang nasabah dipisah dari uang kantor broker)**, serta penarikan dana (*withdrawal*) wajib ke rekening atas nama sendiri.",
            "Waspadai iming-iming \"titip dana pasti cuan 1% per hari\" atau transfer ke rekening pribadi seseorang — pasar keuangan asli selalu punya risiko rugi, dan akun MT5 wajib kamu pegang sendiri."
          ]
        },
        {
          "number": "1.3",
          "heading": "Urutan Aman Naik Kelas: Demo → Cent → Standard",
          "paragraphs": [
            "Kesalahan klasik pemula adalah menyetor `$50` langsung ke **Akun Standard**. Pada Akun Standard `XAU/USD`, ukuran terkecil `0.01 lot` bernilai **`$1` setiap Gold bergerak `$1`**. Gold gerak `$10` saja (yang sangat biasa dalam 15 menit!), modal `$50` langsung habis separuh."
          ],
          "media": [
            {
              "src": "images/sketches/bab-01.svg",
              "alt": "Sketsa tiga tahap naik kelas akun Gold: Demo, Cent USC, dan Standard",
              "caption": "Ikuti urutan tangga akun agar modal latihanmu tidak langsung meledak sebelum mengerti cara baca chart."
            }
          ],
          "table": {
            "caption": "Pilih Akun Sesuai Tahap Latihanmu",
            "headers": [
              "Akun",
              "Uang yang Dipakai",
              "Nilai `0.01 Lot` / `$1` Gold",
              "Syarat Lulus"
            ],
            "rows": [
              [
                "**1. Demo**",
                "Saldo virtual gratis",
                "$1 virtual",
                "Minimal **20 trade** lancar pakai MT5 tanpa salah klik Lot/SL"
              ],
              [
                "**2. Cent (USC)**",
                "Uang asli ditampilkan jadi sen (`$50 = 5.000 USC`)",
                "**$0,01 (`1 USC`)** — 100× lebih ringan",
                "Minimal **30–50 trade** tercatat dengan **Max Drawdown < 6%**"
              ],
              [
                "**3. Standard**",
                "Uang dingin penuh (`$500+`)",
                "**$1,00** per $1 gerak",
                "Siap skalabilitas disiplin SOP"
              ]
            ]
          }
        },
        {
          "number": "1.4",
          "heading": "Trading Itu Bisnis Probabilitas (Matematika Expectancy)",
          "paragraphs": [
            "Tidak ada satu pun trader di dunia yang menang 100% setiap hari. Kena **Stop Loss (`SL`)** kecil adalah biaya operasional normal — sama seperti toko kopi bayar listrik dan biji kopi. Yang membuat akun bertumbuh adalah **Risk-to-Reward (`R:R`)**: berapa banyak kamu untung saat benar dibanding rugi saat salah.",
            "Dengan **`R:R 1:2`** (risiko `$10`, target `$20`), secara matematika **Win Rate `33,3%`** saja sudah impas (**Break-Even Win Rate**). Dengan rumus **`Expectancy = (Win Rate × Rata Profit) − (Loss Rate × Rata Rugi)`**, akurasi `40%–50%` saja sudah bikin saldo tumbuh sehat."
          ],
          "exampleBox": {
            "title": "Contoh 10 Trade Pakai R:R 1:2 (Risiko $10 per Trade)",
            "rows": [
              {
                "label": "5 Trade Kena SL (-1R)",
                "detail": "`5 × (-$10)` = **-$50**"
              },
              {
                "label": "5 Trade Kena TP (+2R)",
                "detail": "`5 × (+$20)` = **+$100**"
              },
              {
                "label": "Hasil Akhir Saldo",
                "detail": "Menang cuma 50%, saldo tetap naik bersih **+$50**!"
              }
            ]
          },
          "callout": {
            "tone": "tip",
            "title": "Pakai Uang Dingin Saja",
            "body": "Jangan pernah memakai uang sewa rumah, cicilan, atau pinjaman untuk deposit. Uang panas membuat tangan gemetar dan gampang membatalkan Stop Loss."
          }
        }
      ],
      keyTakeaways: [
        "Trading `XAU/USD` memperdagangkan kontrak selisih harga emas secara **dua arah** (`BUY` saat naik, `SELL` saat turun).",
        "Wajib cek regulasi broker, **Segregated Account**, tes *withdrawal* awal, dan hindari segala janji profit tetap.",
        "Jika modal di bawah `$300`, **mulailah dari Demo lalu Akun Cent (USC)** — jangan langsung Akun Standard.",
        "Dengan `R:R 1:2`, kamu tidak perlu sering benar; Win Rate `50%` saja sudah menghasilkan profit bersih."
      ],
      bridgeNext: "Setelah tahu jenis akun yang tepat, kamu perlu paham cara membaca angka harga di layar MT5 — berapa nilai satu pip di Gold dan kenapa posisi baru klik langsung minus. Lanjut ke **Bab 02: Pips, Point, Bid, Ask & Spread di Gold**.",
      conceptBlocks: [
        {
          "heading": "Kontrak XAU/USD, Broker, Akun & Probabilitas",
          "paragraphs": [
            "XAU/USD adalah CFD dua arah (BUY/SELL) dengan Contract Size 100 oz. Ikuti tangga Demo → Cent → Standard dan gunakan Expectancy R:R minimal 1:2."
          ]
        }
      ],
      mappingSteps: [
        "Cek Specification XAUUSD di MT5 (`Contract Size = 100`, `Digits`, dan `Swap`).",
        "Buka Akun Demo dulu minimal 20 trade sampai hafal order & SL/TP.",
        "Lanjut ke Akun Cent (USC) minimal 30–50 trade dengan Max Drawdown < 6% sebelum menyentuh Akun Standard."
      ],
      decisionTree: [
        {
          "condition": "Modal latihan masih $25–$100.",
          "action": "Gunakan **Akun Cent (USC)** agar `0.01 lot` hanya $0,01 per $1 gerak emas."
        },
        {
          "condition": "Ada pihak menjanjikan titip dana profit pasti 10% per minggu.",
          "action": "**Tolak langsung** — kelola akun MT5 atas nama dan rekening sendiri."
        }
      ],
      failedCase: {
        "title": "Modal $50 Langsung Masuk Akun Standard",
        "context": "Pemula deposit $50 ke Akun Standard lalu buka BUY 0.01 lot di Gold tanpa belajar Demo/Cent.",
        "whyFailed": "Sekali harga bergerak berlawanan $10, rugi $10 per posisi langsung memangkas 20% modal sehingga panik dan cepat Margin Call."
      },
      validRules: [
        "Selalu mulai bertahap: Demo → Cent → Standard.",
        "Jaga R:R minimal 1:2 agar akurasi 40–50% tetap profit bersih."
      ],
      invalidRules: [
        "Deposit uang panas atau ikut program titip dana.",
        "Memaksakan Akun Standard dengan modal di bawah $300."
      ],
      xauScenario: {
        "context": "Seorang pemula menyiapkan modal dingin $50 dan ingin belajar XAU/USD dengan risiko terkendali.",
        "steps": [
          "Selesaikan 20 trade uji tombol di Akun Demo dulu.",
          "Deposit $50 ke Akun Cent (tampil sebagai 5.000 USC) agar risiko 1% = 50 USC tetap bisa dijalankan presisi."
        ]
      },
      goldenRules: [
        "Jangan kejar cepat kaya di bulan pertama — lindungi modal latihanmu dengan tangga Demo → Cent → Standard."
      ],
      practiceCta: {
        "label": "Buka Lab Latihan Chart Pemula",
        "description": "Uji pemahaman dasar arah harga dan skenario chart tanpa risiko kehilangan uang asli di simulator latihan.",
        "href": "trading-practice/index.html"
      },
      quiz: [
        {
          "question": "Saat harga Gold (`XAU/USD`) diprediksi turun dari `2.660,00` ke `2.650,00`, jenis posisi apa yang dibuka untuk meraih profit dari penurunan tersebut?",
          "options": [
            "Posisi BUY, karena trading hanya menghasilkan profit saat harga naik",
            "**Posisi SELL**, karena kontrak XAU/USD memungkinkan eksekusi dua arah dan mencetak profit saat harga turun",
            "Tidak bisa bertransaksi sebelum menyimpan emas fisik di rumah",
            "Menunggu pasar tutup di akhir pekan lebih dulu"
          ],
          "answerIndex": 1,
          "explanation": "XAU/USD diperdagangkan dua arah: posisi BUY profit saat harga naik, posisi SELL profit saat harga turun."
        },
        {
          "question": "Seorang trader mengeksekusi 10 transaksi dengan **`R:R 1 : 2`** (rugi `-$10` saat SL, profit `+$20` saat TP). Jika hasilnya `5 Win` dan `5 Loss` (`Win Rate 50%`), bagaimana hasil akhir akunnya?",
          "options": [
            "Impas `$0` karena jumlah Win dan Loss sama",
            "Rugi `-$50` karena 5 kali terkena Stop Loss",
            "**Profit bersih `+$50`** karena total Win (`+$100`) lebih besar dari total Loss (`-$50`)",
            "Akun otomatis terkena Stop Out"
          ],
          "answerIndex": 2,
          "explanation": "(5 × +$20) − (5 × $10) = +$50 bersih, membuktikan kekuatan R:R positif dalam sistem probabilitas."
        },
        {
          "question": "Dengan modal latihan **`$25`**, mengapa pemula sangat disarankan memilih **Akun Cent (`USC`)** daripada langsung membuka Akun Standard `XAU/USD`?",
          "options": [
            "Karena Akun Cent bebas dari pergerakan harga pasar",
            "Karena `$25` berubah menjadi **`2.500 USC`** sehingga `0.01 Cent Lot` hanya bernilai **`$0,01` per gerak `$1`** — jauh lebih aman daripada `$1,00` di Akun Standard",
            "Karena Akun Cent tidak memerlukan Stop Loss",
            "Karena di Akun Cent spread selalu nol"
          ],
          "answerIndex": 1,
          "explanation": "Akun Cent memperkecil nilai kontrak 100× sehingga modal $25 bisa menerapkan manajemen risiko ≤1% per transaksi dengan leluasa."
        },
        {
          "question": "Manakah ciri utama skema investasi ilegal berkedok trading yang wajib ditolak?",
          "options": [
            "Broker menyediakan Akun Demo gratis",
            "Deposit dan withdrawal wajib memakai rekening atas nama pemilik akun",
            "Skema **titip dana yang menjanjikan profit tetap harian** tanpa risiko rugi",
            "Broker menayangkan harga Bid dan Ask secara real-time di MT5"
          ],
          "answerIndex": 2,
          "explanation": "Pergerakan pasar finansial bersifat probabilistik; tidak ada pihak mana pun yang bisa menjanjikan profit pasti setiap hari tanpa risiko."
        },
        {
          "question": "Apa syarat utama sumber dana ketika mulai trading menggunakan Akun Standard uang asli?",
          "options": [
            "Dana pinjaman berbunga agar cepat balik modal",
            "**Uang dingin** di luar kebutuhan pokok yang kerugiannya tidak mengganggu kehidupan harian, serta tetap dibatasi **Stop Loss** di setiap posisi",
            "Seluruh tabungan darurat keluarga digabung dalam 1 transaksi",
            "Modal kartu kredit dengan target profit harian tetap"
          ],
          "answerIndex": 1,
          "explanation": "Menggunakan uang dingin menjaga kejernihan mental eksekusi sehingga kamu tetap disiplin mematuhi Stop Loss tanpa panik."
        }
      ]
    },

    {
      id: "bid-ask-spread-pips-gold",
      number: 2,
      code: "02",
      levelId: 0,
      bookFormat: true,
      feynmanStyle: true,
      title: "Pips, Point, Bid, Ask & Spread di Gold (XAU/USD)",
      subtitle: "Cara menghitung Pips vs Points di Gold (2 desimal), memahami garis Bid/Ask, serta menghindari jebakan Spread & Triple Swap.",
      readMinutes: 6,
      diagramId: "zero-bid-ask-spread",
      diagramAfterSection: 2,
      summary: "Satu pip di XAU/USD bernilai $0,10 (10 points). Memahami garis Bid (Jual) dan Ask (Beli) mencegah kamu heran kenapa posisi baru klik langsung minus atau kenapa SELL kena SL duluan.",
      bookSections: [
        {
          "number": "2.1",
          "heading": "Pips vs Points: Penggaris Pengukur Jarak Harga Gold",
          "calloutTop": {
            "tone": "info",
            "kicker": "Aturan Hafal Mati",
            "body": "Di `XAU/USD`: harga bergerak **`$1,00`** = **`10 Pips`** = **`100 Points`**. Jadi **`1 Pip = $0,10`**."
          },
          "paragraphs": [
            "Jika mobil diukur dengan kilometer, maka pergerakan harga di MT5 diukur dengan **Pip** dan **Point**. Pada layar `XAU/USD` berformat dua angka di belakang koma (misalnya `2.650,40`), angka pertama setelah koma (`4`) adalah **Pip**, sedangkan angka paling ujung (`0`) adalah **Point** (`0,1` pip).",
            "Jadi kalau Gold naik dari `2.650,00` ke `2.654,50` (naik `$4,50`), artinya harga bergerak naik **`45 Pips`** (atau `450 Points`). Hafalkan ini di luar kepala karena semua hitungan Lot dan Stop Loss memakai patokan ini."
          ],
          "exampleBox": {
            "title": "Contoh Cepat Mengubah Dolar Gold Menjadi Pips",
            "rows": [
              {
                "label": "Gerak $1,00 (`2.650,00 → 2.651,00`)",
                "detail": "**10 Pips** (`100 Points`)"
              },
              {
                "label": "Gerak $4,50 (`2.650,00 → 2.654,50`)",
                "detail": "**45 Pips** (`450 Points`)"
              },
              {
                "label": "Jarak SL $5,00 (`2.650,00 → 2.645,00`)",
                "detail": "**50 Pips** (`500 Points`)"
              }
            ]
          }
        },
        {
          "number": "2.2",
          "heading": "Bid, Ask, dan Kenapa Order Baru Klik Langsung Minus",
          "paragraphs": [
            "Pernah bingung kenapa baru saja klik BUY atau SELL di detik pertama langsung muncul warna merah minus `-$0,30`? Itu bukan error aplikasi — itu adalah **Spread**.",
            "Di pasar mana pun (seperti di *money changer* bandara), selalu ada dua harga sekaligus: harga **ASK** (harga lebih tinggi tempat broker menjual kepadamu saat kamu klik **BUY**) dan harga **BID** (harga lebih rendah tempat broker membeli darimu saat kamu klik **SELL**). Selisih di antara `Ask − Bid` itulah **Spread**, biaya resmi broker."
          ],
          "media": [
            {
              "src": "images/sketches/bab-02.svg",
              "alt": "Sketsa anatomi Pips, Point, Bid vs Ask, dan jebakan Spread di XAU/USD",
              "caption": "Garis putih di chart default MT5 adalah garis BID — sedangkan Ask berada sedikit di atasnya sebesar jarak Spread."
            }
          ],
          "parts": [
            {
              "subHeading": "Jebakan Garis Ask Saat Kamu Punya Posisi SELL",
              "paragraphs": [
                "Chart MT5 standar hanya menggambar garis **BID**. Ini sering mengecoh pemula yang sedang membuka posisi **SELL**:"
              ],
              "bullets": [
                "**Posisi BUY:** dibuka pada garis **Ask**, ditutup pada garis **Bid**.",
                "**Posisi SELL:** dibuka pada garis **Bid**, tetapi **ditutup (kena SL atau TP) pada garis Ask**!",
                "**Efeknya:** saat Spread melebar (misal `5 pips`), harga Bid di chart belum menyentuh garis merah SL SELL kamu — tapi garis **Ask** di atasnya sudah menyambar SL itu hingga posisi tertutup rugi. Solusinya: beri **napas ekstra 5–10 pips** di atas SL SELL dan kurangi tipis target TP SELL agar mudah terjemput!"
              ]
            }
          ]
        },
        {
          "number": "2.3",
          "heading": "Spread Melebar, Swap & Triple Swap Rabu Malam",
          "paragraphs": [
            "Di jam ramai (London atau New York), Spread Gold rata-rata wajar di angka `15–30 points` (`1,5–3 pips`). Namun tepat pukul **`05:00–06:00 WITA` (`04:00–05:00 WIB`)** saat pergantian hari bank (**Rollover**), atau tepat detik rilis berita besar USD, likuiditas sepi dan Spread bisa mekar mendadak sampai `60–150 points`. Jangan eksekusi di menit-menit itu.",
            "Selain Spread, kalau posisimu dibiarkan menginap melewati jam **`05:00 WITA` (`04:00 WIB`)**, dikenakan biaya inap harian bernama **Swap** (atau pakai akun *Swap-Free / Islamic*). Catatan penting: setiap hari **Rabu malam menuju Kamis pukul `05:00 WITA` (`04:00 WIB`)**, broker menagih **Triple Swap (`3×` lipat biaya inap)** untuk menggantikan beban akhir pekan Sabtu–Minggu."
          ],
          "callout": {
            "tone": "tip",
            "title": "Aktifkan Garis Ask Line di MT5 Sekarang!",
            "body": "Masuk ke **Settings → Charts → Ask Price Line (Centang ON)** di MT5 agar dua garis harga tampak jelas dan kamu tidak pernah tertipu Spread saat taruh SL SELL."
          }
        },
        {
          "number": "2.4",
          "heading": "Checklist Sebelum Eksekusi Soal Spread",
          "paragraphs": [
            "Sebelum menekan BUY atau SELL, biasakan melirik angka Spread di jendela *Market Watch* atau pojok kiri chart MT5. Untuk sesi normal London/NY, angka sehat Gold ada di kisaran `15–35 points` (`1,5–3,5 pips`).",
            "Kalau Spread mendadak melonjak di atas `60 points`, jangan paksakan masuk — itu tanda likuiditas sedang tipis atau berita besar baru saja rilis."
          ]
        }
      ],
      keyTakeaways: [
        "Di `XAU/USD`: **`1 Pip = $0,10`**, **`$1,00 = 10 Pips`**, dan **`10 Points = 1 Pip`**.",
        "Minus di detik pertama adalah **Spread (`Ask − Bid`)** — biaya masuk transaksi.",
        "Order **SELL ditutup pakai garis Ask** (yang tidak terlihat jika *Ask Line* belum diaktifkan), jadi wajib beri *buffer* SL + ekstra margin saat TP.",
        "Hindari jam rollover (`05:00–06:00 WITA` / `04:00–05:00 WIB`) dan perhatikan biaya **Triple Swap** di Rabu malam."
      ],
      bridgeNext: "Setelah bisa mengukur jarak Stop Loss dalam satuan pips dengan tepat, langkah terpenting berikutnya adalah mengubah jarak pips itu menjadi ukuran **Lot** yang aman. Lanjut ke **Bab 03: Lot, Leverage, Margin & Rumus Risiko 1%**.",
      conceptBlocks: [
        {
          "heading": "Pips, Bid, Ask & Spread XAU/USD",
          "paragraphs": [
            "1 Pip Gold = $0,10 ($1 = 10 Pips = 100 Points). BUY dieksekusi di Ask dan ditutup di Bid; SELL dieksekusi di Bid dan ditutup di Ask."
          ]
        }
      ],
      mappingSteps: [
        "Nyalakan fitur Ask Price Line di pengaturan MT5 agar lebar spread terlihat langsung.",
        "Ubah setiap jarak SL dolar menjadi Pips (kali 10) sebelum menghitung Lot.",
        "Berikan buffer ekstra 5–10 pips untuk posisi SELL dan hindari eksekusi di jam rollover 05:00–06:00 WITA / 04:00–05:00 WIB."
      ],
      decisionTree: [
        {
          "condition": "Spread XAU/USD di layar tiba-tiba melebar di atas 50–80 points.",
          "action": "**Tunda entry** — tunggu pasar kembali normal di luar jam rollover atau pasca-berita."
        },
        {
          "condition": "Punya posisi SELL menginap pada Rabu malam melewati 05:00 WITA / 04:00 WIB.",
          "action": "Cek apakah akun mendukung *Swap-Free* atau tutup lebih dulu agar terhindar dari **Triple Swap 3×**."
        }
      ],
      failedCase: {
        "title": "Kena SL SELL Padahal Chart Belum Menyentuh Garis SL",
        "context": "Trader menaruh SL SELL persis 1 pip di atas pucuk wick tanpa menyalakan Ask Line saat jam rollover subuh.",
        "whyFailed": "Spread melebar menjadi 8 pips; garis Ask melonjak menyentuh SL SELL meski garis Bid di layar belum sampai ke garis merah."
      },
      validRules: [
        "Aktifkan Ask Price Line di MT5.",
        "Hitung jarak SL selalu memakai patokan $1 = 10 Pips."
      ],
      invalidRules: [
        "Eksekusi order di jam rollover 05:00–06:00 WITA / 04:00–05:00 WIB.",
        "Menaruh SL SELL persis menempel di puncak tanpa buffer spread."
      ],
      xauScenario: {
        "context": "Harga Bid 2.650,00 dan Ask 2.650,30 (Spread 30 points / 3 pips). Kamu memasang SELL dengan SL struktur di 2.652,00.",
        "steps": [
          "Tambah buffer spread 5 pips agar SL menjadi 2.652,50.",
          "Turunkan sedikit garis TP SELL dari area target agar mudah tersentuh garis Ask lebih dulu."
        ]
      },
      goldenRules: [
        "BUY kena Bid, SELL kena Ask — jangan pernah lupa menyisakan napas spread pada SL posisi SELL."
      ],
      practiceCta: {
        "label": "Amati Pergerakan Bid/Ask Live di Cockpit Mapping",
        "description": "Perhatikan perubahan angka harga Gold secara langsung sebelum melatih perhitungan Lot dan risiko di Bab 03.",
        "href": "../mapping/index.html"
      },
      quiz: [
        {
          "question": "Harga `XAU/USD` bergerak dari `2.650,00` menuju `2.654,50`. Berapakah jarak pergerakan tersebut dalam satuan **Pips** dan **Point**?",
          "options": [
            "`4,5 Pips` (45 Point)",
            "**`45 Pips` (`450 Point`)** — karena `$4,50 × 10 = 45 Pips`",
            "`450 Pips` (`4.500 Point`)",
            "`0,45 Pips` (`4,5 Point`)"
          ],
          "answerIndex": 1,
          "explanation": "Setiap $1,00 pada Gold setara 10 Pips (100 Point). Jadi $4,50 × 10 = 45 Pips = 450 Point."
        },
        {
          "question": "Kutipan MT5 menunjukkan `Bid = 2.650,00` dan `Ask = 2.650,34`. Jika kamu klik **BUY**, di harga mana order masuk dan berapa besar spread-nya?",
          "options": [
            "Masuk di `2.650,00` dengan spread `34 Pips`",
            "**Masuk di `2.650,34` (`Ask`)** dengan **spread `3,4 Pips` (`$0,34`)**",
            "Masuk di `2.650,17` tanpa spread",
            "Masuk di `2.650,00` dengan spread `$0`"
          ],
          "answerIndex": 1,
          "explanation": "Order BUY dieksekusi pada harga Ask (2.650,34). Selisih Ask - Bid sebesar $0,34 = 3,4 Pips."
        },
        {
          "question": "Kamu memiliki posisi **SELL** dengan **SL di `2.652,00`**. Jika spread sedang **`$0,34` (`3,4 Pips`)**, pada harga **Bid** berapa SL tersebut langsung aktif tertutup?",
          "options": [
            "Saat Bid menembus `2.652,34`",
            "Saat Bid mencapai `2.652,00` persis",
            "**Saat Bid menyentuh `2.651,66`** karena pada saat itu harga **Ask (`2.651,66 + 0,34`) sudah mencapai `2.652,00`**",
            "SL posisi SELL tidak terpengaruh oleh garis Ask"
          ],
          "answerIndex": 2,
          "explanation": "Posisi SELL ditutup memakai harga Ask, sehingga Ask mencapai 2.652,00 lebih dulu ketika Bid baru di 2.651,66."
        },
        {
          "question": "Mengapa disarankan menaikkan garis **Take Profit SELL** sekitar `+$0,40–$0,50` di atas dasar target teknikal (misal pasang TP di `2.640,45` saat target di `2.640,00`)?",
          "options": [
            "Karena broker melarang angka `.00`",
            "Karena TP SELL dieksekusi oleh harga **Ask (`Bid + Spread`)**; tanpa buffer ke atas, harga Bid bisa menyentuh `2.640,10` lalu memantul tanpa sempat menjemput Ask",
            "Supaya jarak profit berkurang tanpa alasan",
            "Karena MT5 menutup BUY dan SELL di harga yang sama"
          ],
          "answerIndex": 1,
          "explanation": "Memberi buffer spread pada TP SELL memastikan harga Ask ikut menyentuh garis TP meskipun Bid berhenti sedikit di atas dasar target."
        },
        {
          "question": "Kapan beban biaya **Triple Swap** (`3×` biaya inap harian) umumnya dikenakan bila posisi dibiarkan terbuka melewati jam Rollover?",
          "options": [
            "Setiap Senin pagi jam `08:00 WITA`",
            "**Malam Rabu ke Kamis** saat melewati jam Rollover (`17:00 NY`) untuk menghitung periode libur akhir pekan",
            "Setiap Jumat pukul `12:00 WITA`",
            "Hanya terjadi jika memakai Akun Demo"
          ],
          "answerIndex": 1,
          "explanation": "Secara standar kliring pasar spot, malam Rabu ke Kamis menghitung penyelesaian T+2 melewati Sabtu–Minggu sehingga Swap dikenakan 3× lipat."
        }
      ]
    },

    {
      id: "lot-leverage-margin-equity",
      number: 3,
      code: "03",
      levelId: 0,
      bookFormat: true,
      feynmanStyle: true,
      title: "Lot, Leverage, Margin, Balance vs Equity & Rumus Risiko 1%",
      subtitle: "Berhenti menebak ukuran Lot: pakai rumus terukur Risiko $1% ÷ (SL Pips × $1) plus pahami Balance, Equity, dan Margin.",
      readMinutes: 6,
      diagramId: "zero-lot-margin-meter",
      diagramAfterSection: 1,
      summary: "Lot menentukan nyawa akunmu. Selalu tentukan Stop Loss struktural terlebih dahulu lalu hitung mundur Lot agar maksimal rugi tetap 1% modal.",
      bookSections: [
        {
          "number": "3.1",
          "heading": "Rumus Wajib Sebelum Buka Posisi: SL Dulu, Baru Lot",
          "calloutTop": {
            "tone": "info",
            "kicker": "Rumus Emas Risk Management",
            "body": "**`Lot Standard = Risiko ($) ÷ (Jarak SL Pips × $1)`**. Jangan pernah pilih Lot gede lalu memaksa Stop Loss sempit!"
          },
          "paragraphs": [
            "Banyak pemula terbalik urutan kerjanya: pasang `0.10 lot` dulu biar untungnya cepat besar, lalu panik saat harga baru koreksi `$3`. Trader profesional selalu bekerja **mundur dari Stop Loss**: ukur dulu jarak aman SL di chart, baru hitung berapa Lot yang bikin maksimal rugi tetap **`1%`** modal.",
            "Di Akun Standard `XAU/USD`, nilai **`0.01 lot`** adalah **`$0,10` per pip** (`$1` per `$1` gerak harga), **`0.10 lot`** adalah **`$1` per pip** (`$10` per `$1` gerak harga), dan **`1.00 lot`** adalah **`$10` per pip**. Di Akun Cent (`USC`), angka itu dibagi `100`."
          ],
          "media": [
            {
              "src": "images/sketches/bab-03.svg",
              "alt": "Sketsa rumus anti-MC menghitung Lot dari risiko 1% dan perbandingan 5x SL beruntun",
              "caption": "Dengan risiko 1%, 5 kali rugi beruntun hanya menyentuh 5% modal — emosi tetap stabil dan masih punya 95% amunisi."
            }
          ]
        },
        {
          "number": "3.2",
          "heading": "Balance, Equity, Free Margin & Mitos Leverage Tinggi",
          "paragraphs": [
            "Keempat istilah di tab *Trade* MT5 ini sering bikin bingung, padahal artinya simpel:",
            "**`Balance`** adalah saldo tetap sebelum posisi yang terbuka ditutup. **`Equity`** adalah nyawa sesungguhnya saat ini (`Balance +/- posisi mengambang`). **`Margin`** adalah uang jaminan sementara selama transaksi terbuka, dan **`Free Margin`** adalah sisa modal bebas sebelum terkena *Stop Out* (`Margin Level` jebol)."
          ],
          "bullets": [
            "**Apa fungsi `Leverage` (`1:100` vs `1:2000`)?** Leverage tinggi BUKAN tenaga pengganda profit! Nilai `$0,10/pip` pada `0.01 lot` tetap sama persis mau pakai `1:100` atau `1:2000`.",
            "**Fungsi aslinya:** Leverage cuma memperkecil uang jaminan **Margin** yang ditahan sementara. Bahayanya bagi pemula: Leverage tinggi bikin *Free Margin* terlihat lega sehingga menggoda tangan untuk menumpuk posisi (*over-lot*)."
          ]
        },
        {
          "number": "3.3",
          "heading": "Simulasi Angka Nyata: Standard vs Cent",
          "paragraphs": [
            "Lihat bagaimana rumus bekerja di dua akun berbeda saat kamu dapat setup bagus tapi jarak SL-nya melebar:"
          ],
          "exampleBox": {
            "title": "Dua Skenario Perhitungan Lot (Maksimal Rugi 1%)",
            "rows": [
              {
                "label": "Akun Standard $1.000 (SL $5 = 50 pips)",
                "detail": "Risiko 1% = `$10`. **`Lot = $10 ÷ (50 × $1) = 0.02 Lot`**. Jika SL melebar ke `$10` (`100 pips`), otomatis turunkan menjadi **`0.01 Lot`**."
              },
              {
                "label": "Akun Cent $50 = 5.000 USC (SL $5 = 50 pips)",
                "detail": "Risiko 1% = `$0,50` (`50 USC`). **`Lot Cent = 50 USC ÷ (50 × $0,10 per 0.01) → 0.10 Lot Cent`** (setara $0,01/pip)."
              }
            ]
          },
          "callout": {
            "tone": "warn",
            "title": "Jika Lot Hitungan Kurang Dari 0.01 Standard",
            "body": "Kalau SL setup sedang lebar dan hasil rumus keluar `0.004` di Akun Standard, **JANGAN dibulatkan naik ke `0.01`!** Lewatkan setup (*No Trade*) karena risikomu akan membengkak melebihi batas 1%."
          }
        },
        {
          "number": "3.4",
          "heading": "Kenapa Akun Kena Margin Call & Aturan Batas Rugi Harian",
          "paragraphs": [
            "Margin Call (`MC`) dan *Stop Out* terjadi ketika **Equity** anjlok sampai persentase tertentu dari Margin jaminan karena membiarkan posisi rugi berlarut-larut tanpa Stop Loss. Di aplikasi MT5, layar bawah akan berubah merah lalu posisi paling rugi ditutup paksa otomatis oleh sistem.",
            "Cara paling ampuh agar tidak pernah menyentuh mimpi buruk itu adalah mematok **dua batas pengaman**: pertama, risiko per transaksi maksimal **`0,5%–1%`** dari Balance; kedua, batas rugi harian maksimal **`2%–3%`** (misal maksimal 2 kali SL dalam sehari). Jika hari ini sudah dua kali kena SL berturut-turut, langsung tutup laptop — besok pasar masih buka dan peluang baru selalu datang."
          ]
        }
      ],
      keyTakeaways: [
        "Rumus tetap: **`Lot Standard = Risiko ($) ÷ (SL Pips × $1)`**.",
        "Jika Stop Loss melebar, **kecilkan Lot** — jangan memindahkan SL jadi sempit demi Lot besar.",
        "Leverage hanya memengaruhi uang jaminan **Margin**, bukan nilai untung/rugi per pip.",
        "Jaga risiko maksimal `0,5%–1%` per trade (di bawah 2%) agar kekalahan beruntun tidak merusak akun."
      ],
      bridgeNext: "Hitungan risiko dan Lot sudah beres. Sekarang saatnya mengenal 5 tombol order di MetaTrader 5 agar tanganmu tidak salah klik antara `Buy Limit` dan `Buy Stop` di jam genting. Lanjut ke **Bab 04: Panduan Teknis MT5 & 5 Jenis Order**.",
      conceptBlocks: [
        {
          "heading": "Lot, Leverage, Margin & Rumus Risiko 1%",
          "paragraphs": [
            "Selalu hitung Lot dari jarak SL struktural agar maksimal rugi tetap 1% Balance. Leverage hanya mengatur jaminan Margin, bukan nilai per pip."
          ]
        }
      ],
      mappingSteps: [
        "Tentukan batas risiko maksimal (`0,5%–1%` Balance) untuk setiap setup.",
        "Ukur jarak SL struktural dalam Pips (`Dolar × 10`).",
        "Hitung Lot pakai kalkulator: `Risiko $ ÷ (SL Pips × $1)` (atau pakai Kalkulator Risiko di Akademi)."
      ],
      decisionTree: [
        {
          "condition": "Jarak SL melebar dari $5 menjadi $10 dengan modal $1.000 & batas 1%.",
          "action": "Potong Lot menjadi setengahnya (`0.02 → 0.01`) supaya risiko tetap $10."
        },
        {
          "condition": "Hasil hitungan Lot pada modal kecil menghasilkan angka di bawah 0.01 Standard.",
          "action": "Jangan paksa bulatkan ke 0.01 — tunggu setup bersyarat SL lebih kecil atau gunakan Akun Cent."
        }
      ],
      failedCase: {
        "title": "Mengira Leverage 1:2000 Membuat Akun Kebal Rugi",
        "context": "Trader memakai Leverage 1:2000 lalu membuka 0.20 lot di modal $500 karena Free Margin masih terlihat longgar.",
        "whyFailed": "Nilai gerak tetap $20 per $1 emas. Saat Gold turun $12, rugi -$240 langsung memangkas hampir setengah Equity."
      },
      validRules: [
        "Ukur SL dulu, baru hitung Lot.",
        "Jaga batas rugi per trade maksimal 1%."
      ],
      invalidRules: [
        "Membulatkan Lot kecil ke atas melebihi batas 1%.",
        "Menambah Lot saat posisi sedang rugi (Martingale)."
      ],
      xauScenario: {
        "context": "Modal Standard $1.000, batas risiko 1% ($10). Setup FVG M5 menuntut jarak SL $4,00 (40 pips).",
        "steps": [
          "Hitung `$10 ÷ (40 × $1) = 0,25` → jadi **0.025 lot** (bulatkan turun ke **0.02 lot**, risiko riil $8 atau 0,8%)."
        ]
      },
      goldenRules: [
        "Pertahankan nyawa akun dulu — trader yang bertahan melewati 10 kali loss adalah trader yang bakal panen saat setup besar tiba."
      ],
      practiceCta: {
        "label": "Catat Aturan Risiko 1% di Jurnal Trading",
        "description": "Catat modal, ukuran lot, dan batas risiko harian sebelum mengeksekusi transaksi.",
        "href": "../journal/index.html"
      },
      quiz: [
        {
          "question": "Pada Akun Standard `XAU/USD`, kamu membuka `0.01 lot` BUY dan harga naik `$6,00` (`60 Pips`). Berapa keuntungan kotor posisi tersebut?",
          "options": [
            "`$0,60`",
            "**`$6,00`** (`0.01 lot = $1 per gerak $1 Gold`)",
            "`$60,00`",
            "`$600,00`"
          ],
          "answerIndex": 1,
          "explanation": "Di Akun Standard XAU/USD, 0.01 lot setara 1 troy ounce ($1 per perubahan $1). Pergerakan $6,00 = $6,00."
        },
        {
          "question": "Modal Akun Standard = **`$1.000`**, batas risiko = **`1%` (`$10`)**, dan jarak Stop Loss = **`$4,50` (`45 Pips`)**. Berapa ukuran Lot yang benar setelah pembulatan aman?",
          "options": [
            "`0.22 lot`",
            "**`0.02 lot`** (`$10 ÷ [$4,50 × 100] = 0.022`, dibulatkan ke bawah agar risiko `$9,00 ≤ $10`)",
            "`0.03 lot` (risiko menjadi `$13,50`)",
            "`0.10 lot`"
          ],
          "answerIndex": 1,
          "explanation": "Membulatkan ke bawah (0.02 lot) menjaga risiko riil $9,00 tetap aman di bawah batas maksimal $10."
        },
        {
          "question": "Balance akun tertulis `$1.000,00`, sementara ada posisi aktif sedang floating rugi `-$45,00` dengan Margin terpakai `$15,00`. Berapakah **Equity** dan **Free Margin** saat ini?",
          "options": [
            "Equity `$1.000`, Free Margin `$985`",
            "**Equity `$955,00`** (`$1.000 − $45`) dan **Free Margin `$940,00`** (`$955 − $15`)",
            "Equity `$1.045`, Free Margin `$1.030`",
            "Equity `$45`, Free Margin `$15`"
          ],
          "answerIndex": 1,
          "explanation": "Equity = Balance + Floating P/L ($955), dan Free Margin = Equity − Margin terpakai ($940)."
        },
        {
          "question": "Apa perbedaan nyata antara memilih **Leverage `1:2000`** dibanding **`1:200`** jika ukuran Lot yang dibuka sama-sama `0.01 Standard Lot`?",
          "options": [
            "Leverage `1:2000` membuat rugi per Pip 10× lebih kecil",
            "**Leverage `1:2000` hanya mengecilkan dana Margin yang ditahan sebagai jaminan**, sedangkan nilai untung/rugi per Pip (`$1 per $1 Gold`) tetap persis sama",
            "Leverage `1:2000` mencegah terjadinya Margin Call walau tanpa SL",
            "Leverage `1:200` otomatis menggandakan Spread"
          ],
          "answerIndex": 1,
          "explanation": "Nilai untung dan rugi per Pip ditentukan sepenuhnya oleh Lot, bukan rasio Leverage."
        },
        {
          "question": "Ketika jarak Stop Loss struktural pada satu setup melebar dari `$4,00` menjadi **`$8,00`**, apa penyesuaian wajib sesuai aturan *Dynamic Lot Scaling*?",
          "options": [
            "Memotong SL tetap ke `$4,00` agar Lot bisa tetap sama",
            "**Menurunkan ukuran Lot menjadi setengahnya** lewat rumus Position Sizing sehingga total risiko dolar tetap terkunci `1%`",
            "Menambah Lot menjadi 2× lipat",
            "Menghapus Stop Loss"
          ],
          "answerIndex": 1,
          "explanation": "Jarak SL mengikuti struktur market, sedangkan ukuran Lot disesuaikan agar nominal risiko tidak membengkak."
        }
      ]
    },

    {
      id: "panduan-mt5-lima-jenis-order",
      number: 4,
      code: "04",
      levelId: 0,
      bookFormat: true,
      feynmanStyle: true,
      title: "Panduan Teknis MetaTrader 5 (MT5) & 5 Jenis Order (Market, Limit, Stop)",
      subtitle: "Bedakan Market Execution vs 4 Pending Order (Buy Limit, Sell Limit, Buy Stop, Sell Stop) agar tidak terbalik di layar MT5.",
      readMinutes: 6,
      diagramId: "zero-mt5-order-types",
      diagramAfterSection: 1,
      summary: "Dalam metode ICT/SMC, hampir semua entry rapi memakai Pending Order (`Buy Limit` dan `Sell Limit`) di area murah/mahal, lengkap dengan SL dan TP sebelum tombol ditekan.",
      bookSections: [
        {
          "number": "4.1",
          "heading": "Lima Jenis Order di MT5: Jangan Sampai Ketukar!",
          "calloutTop": {
            "tone": "info",
            "kicker": "Peta Sederhana",
            "body": "**`LIMIT` = Menjemput harga pantulan** (beli di bawah / jual di atas). **`STOP` = Mengejar penembusan** (beli di atas / jual di bawah)."
          },
          "paragraphs": [
            "Di menu *New Order* MetaTrader 5, ada 5 pilihan eksekusi. Satu dieksekusi seketika (**`Market Execution`**), dan empat lainnya adalah pesan otomatis (**`Pending Order`**) yang baru aktif kalau harga datang menyentuh angka pesananmu.",
            "Cara membedakan `Buy Limit` dan `Buy Stop` itu gampang: ingat saja kata **\"Limit = Diskon\"** (nunggu harga turun dulu baru beli lebih murah) dan **\"Stop = Lanjut Terobos\"** (ikut beli setelah harga menembus atas)."
          ],
          "media": [
            {
              "src": "images/sketches/bab-04.svg",
              "alt": "Sketsa peta letak 5 jenis order MT5 relatif terhadap harga sekarang",
              "caption": "Hafalkan letaknya terhadap harga sekarang: LIMIT untuk menunggu koreksi pantulan, STOP untuk menerobos breakout."
            }
          ],
          "table": {
            "caption": "Posisi 5 Jenis Order MT5 (Contoh Harga Sekarang = 2.650,00)",
            "headers": [
              "Jenis Order",
              "Letak Harga Pesanan",
              "Tujuan Pakai"
            ],
            "rows": [
              [
                "**Market Execution**",
                "Detik ini (`2.650`)",
                "Masuk seketika saat konfirmasi M5/M1 baru saja selesai"
              ],
              [
                "**Buy Limit**",
                "Di **BAWAH** (`2.642`)",
                "Menunggu harga **turun** ke FVG Discount lalu memantul **NAIK** (paling sering dipakai ICT!)"
              ],
              [
                "**Sell Limit**",
                "Di **ATAS** (`2.658`)",
                "Menunggu harga **naik** ke FVG Premium lalu memantul **TURUN** (paling sering dipakai ICT!)"
              ],
              [
                "**Buy Stop**",
                "Di **ATAS** (`2.658`)",
                "Ikut **NAIK** kalau harga menembus batas atas"
              ],
              [
                "**Sell Stop**",
                "Di **BAWAH** (`2.642`)",
                "Ikut **TURUN** kalau harga menjebol batas bawah"
              ]
            ]
          }
        },
        {
          "number": "4.2",
          "heading": "Kenapa Tombol \"Place\" di MT5 Sering Mati Abu-Abu?",
          "paragraphs": [
            "Hampir setiap pemula pernah panik melihat tombol **`Place`** tidak bisa diklik. Padahal penyebabnya cuma salah satu dari 3 hal teknis sepele ini:"
          ],
          "numbered": [
            "**Posisi angka terbalik:** kamu pasang `Buy Limit` tapi harganya di ATAS harga sekarang (MT5 langsung menolak karena seharusnya di bawah).",
            "**SL dan TP kebalik sisi:** untuk **BUY**, `SL` harus di BAWAH harga masuk dan `TP` di ATAS. Untuk **SELL**, kebalikannya (`SL` di ATAS, `TP` di BAWAH).",
            "**Terlalu mepet (`Stops Level`):** beberapa broker melarang menaruh Pending Order/SL lebih dekat dari batas minimal (misal `20 points` / `2 pips`) dari harga jalan."
          ]
        },
        {
          "number": "4.3",
          "heading": "Protokol Menutup Sebagian (Partial Close) & Keamanan HP Mati",
          "paragraphs": [
            "Apakah `SL`, `TP`, dan `Buy Limit` tetap aktif kalau aplikasi MT5 di HP ditutup atau baterai habis? **YA, 100% AKTIF.** Semua pesanan yang sudah tersimpan berjalan di server broker, bukan di HP-mu.",
            "Jika posisi sudah profit dan ingin mengamankan separuh keuntungan (**Partial Close**): tahan posisi di tab *Trade* → pilih **Close Position** → **ubah angka Lot di bagian atas menjadi separuhnya** (misal dari `0.04` ketik `0.02`) → lalu klik tombol *Close* di bawah. Sisa `0.02` lot akan tetap berjalan memburu TP2!"
          ],
          "callout": {
            "tone": "warn",
            "title": "Wajib Isi SL Sebelum Klik Order",
            "body": "Jangan pernah membiasakan klik order kosongan lalu berpikir \"nanti saja pasang Stop Loss-nya\". Kalau tiba-tiba berita USD muncul atau internet putus, akun tanpa SL tidak punya rem."
          }
        },
        {
          "number": "4.4",
          "heading": "Checklist Teknis MT5 Sebelum Mengirim Order Pertama",
          "paragraphs": [
            "Supaya tidak pernah salah pasang order saat pasar bergerak cepat di sesi London atau New York, biasakan melakukan cek kilat 10 detik ini di layar *New Order* MT5:",
            "Pertama, cek simbol sudah **`XAUUSD`** dengan angka Lot sesuai hasil rumus risiko `1%`. Kedua, isi kotak **`Stop Loss`** dan **`Take Profit`** terlebih dahulu. Ketiga, pastikan warna garis pratinjau Pending Order di chart muncul di sisi yang benar sebelum menekan *Place*."
          ]
        }
      ],
      keyTakeaways: [
        "Strategi ICT paling sering memakai **`Buy Limit`** (tunggu turun ke zona Discount) dan **`Sell Limit`** (tunggu naik ke zona Premium).",
        "Jika tombol **`Place`** mati abu-abu, periksa posisi `Limit` vs `Stop`, sisi `SL`/`TP`, serta jarak `Stops Level` broker.",
        "Pending order, SL, dan TP tetap bekerja otomatis di server broker meski HP dimatikan.",
        "Untuk **Partial Close**, ketik setengah angka Lot di menu *Close Position* sebelum menekan tombol tutup."
      ],
      bridgeNext: "Alat eksekusi MT5 sudah di tangan. Sekarang saatnya belajar membaca bahasa gambar chart: memahami isi setiap batang **Candlestick** dan hubungan **Timeframe**. Lanjut ke **Bab 05: Membaca Chart, Candlestick & Konsep Timeframe**.",
      conceptBlocks: [
        {
          "heading": "5 Jenis Order MT5 & Mekanisme Server",
          "paragraphs": [
            "Market Execution masuk seketika; Buy/Sell Limit menunggu pantulan di harga lebih bagus; Buy/Sell Stop menunggu penembusan searah. SL/TP/Limit berjalan langsung di server broker."
          ]
        }
      ],
      mappingSteps: [
        "Pilih `Buy Limit` di zona Discount bawah atau `Sell Limit` di zona Premium atas.",
        "Isi angka SL dan TP dengan sisi benar sebelum tombol `Place` ditekan.",
        "Jika setup batal sebelum tersentuh atau ganti sesi, hapus Pending Order agar tidak jadi jebakan lupa."
      ],
      decisionTree: [
        {
          "condition": "Harga sekarang 2.650, kamu ingin BUY saat harga turun menyentuh FVG di 2.642.",
          "action": "Pasang **Buy Limit** di `2.642` dengan SL di bawah `2.637` dan TP di atas `2.658`."
        },
        {
          "condition": "Tombol `Place` di MT5 terkunci abu-abu.",
          "action": "Cek kembali letak harga masuk, sisi SL/TP, dan jarak minimal `Stops Level` broker."
        }
      ],
      failedCase: {
        "title": "Lupa Menghapus Buy Limit Semalam",
        "context": "Trader menaruh Buy Limit di 2.642 tapi harga langsung terbang melewati target TP tanpa menjemput area itu, lalu limitnya dibiarkan aktif semalaman.",
        "whyFailed": "Keesokan harinya struktur sudah berubah menjadi Bearish kuat; Buy Limit yang terlupakan tersambar pas saat harga anjlok tajam."
      },
      validRules: [
        "Isi kotak SL & TP sebelum mengeksekusi order apa pun.",
        "Hapus Pending Order jika struktur asal sudah tercapai atau batal."
      ],
      invalidRules: [
        "Klik Market Execution kosongan tanpa SL.",
        "Membiarkan Pending Order kadaluarsa aktif lintas hari tanpa review."
      ],
      xauScenario: {
        "context": "Gold di 2.650, ada Bullish FVG di 2.642, SL aman di 2.637, target TP di 2.658.",
        "steps": [
          "Pilih `Buy Limit` di `2.642` dengan SL `2.637` ($5 / 50 pips) dan TP `2.658` (+160 pips, R:R 1:3,2)."
        ]
      },
      goldenRules: [
        "Pending Order melatih kesabaran — biar harga datang menjemput rencanamu, bukan kamu mengejar harga yang sudah lari."
      ],
      practiceCta: {
        "label": "Amati Level Harga di Cockpit Mapping",
        "description": "Perhatikan level harga aktif pada chart Gold untuk mempraktikkan penentuan titik Buy Limit dan Sell Limit.",
        "href": "../mapping/index.html"
      },
      quiz: [
        {
          "question": "Harga `XAU/USD` saat ini di `2.650,00`. Kamu ingin menunggu harga turun dulu ke `2.642,00` lalu otomatis terbuka posisi **BUY**. Jenis order MT5 mana yang dipilih?",
          "options": [
            "`Buy Stop`",
            "**`Buy Limit`** (dipasang di bawah harga berjalan menunggu pantulan naik)",
            "`Sell Limit`",
            "`Sell Stop`"
          ],
          "answerIndex": 1,
          "explanation": "Buy Limit dipasang di bawah harga saat ini untuk otomatis membuka BUY saat harga turun menyentuh level target."
        },
        {
          "question": "Harga `XAU/USD` sekarang `2.650,00`. Kamu ingin menunggu harga naik dulu menyentuh Resistance `2.658,00` baru otomatis membuka posisi **SELL**. Jenis order mana yang tepat?",
          "options": [
            "**`Sell Limit`** (dipasang di atas harga berjalan menunggu penolakan turun)",
            "`Sell Stop`",
            "`Buy Limit`",
            "`Market Execution`"
          ],
          "answerIndex": 0,
          "explanation": "Sell Limit dipasang di atas harga berjalan agar order SELL baru aktif setelah harga menjemput zona atas."
        },
        {
          "question": "Kamu menaruh `Buy Limit` di `2.642,00` dengan risiko `$5` dan target `1:2`. Di mana posisi **Stop Loss (SL)** dan **Take Profit (TP)** yang sah?",
          "options": [
            "SL di `2.652,00` (atas) dan TP di `2.637,00` (bawah)",
            "**SL di `2.637,00` (bawah entry)** dan **TP di `2.652,00` (atas entry)**",
            "SL dan TP keduanya di `2.642,00`",
            "Tidak perlu mengisi SL selama ada TP"
          ],
          "answerIndex": 1,
          "explanation": "Posisi BUY membutuhkan SL di bawah entry untuk membatasi rugi saat turun, dan TP di atas entry untuk mengunci profit saat naik."
        },
        {
          "question": "Saat menyetel Pending Order di MT5, tombol **`Place`** berubah menjadi **abu-abu (nonaktif)**. Apa dua penyebab teknis paling umum?",
          "options": [
            "HP kehabisan memori internal",
            "**Tertukar antara tipe Limit vs Stop terhadap harga berjalan, atau letak SL/TP terbalik / terlalu dekat melanggar Stop Level broker**",
            "Akun Demo melarang memasang Pending Order",
            "Jarak Take Profit terlalu menguntungkan"
          ],
          "answerIndex": 1,
          "explanation": "MT5 menonaktifkan tombol Place ketika harga order salah sisi terhadap tipe Limit/Stop atau posisi SL/TP melanggar aturan arah & Stop Level."
        },
        {
          "question": "Jika HP milikmu tiba-tiba mati kehabisan baterai saat sedang memiliki posisi BUY aktif lengkap dengan **SL dan TP**, apakah SL dan TP tetap bisa tertutup otomatis?",
          "options": [
            "Tidak, posisi akan mengambang tanpa batas sampai HP hidup lagi",
            "**Ya, tetap berjalan normal** karena **SL dan TP tersimpan langsung di server broker**, bukan bergantung pada aplikasi HP yang terbuka",
            "Hanya SL yang aktif, TP otomatis terhapus",
            "Semua order langsung dibatalkan otomatis saat aplikasi tertutup"
          ],
          "answerIndex": 1,
          "explanation": "SL dan TP bertindak sebagai order proteksi di sisi server broker, sehingga tetap dieksekusi meskipun terminal MT5 di HP dimatikan."
        }
      ]
    },

    {
      id: "membaca-chart-candlestick-nol",
      number: 5,
      code: "05",
      levelId: 0,
      bookFormat: true,
      feynmanStyle: true,
      title: "Membaca Chart, Struktur Candlestick (Body vs Wick) & Konsep Timeframe",
      subtitle: "Memahami arti Body vs Wick pada setiap candlestick serta rahasia mengapa 1 ekor di H1 sebenarnya adalah 1 setup utuh di M15/M5.",
      readMinutes: 6,
      diagramId: "candlestick-anatomy",
      diagramAfterSection: 1,
      summary: "Setiap candlestick merekam hasil perang 4 angka (OHLC). Body tebal menunjukkan penerimaan arah (Acceptance), Wick panjang menandakan penolakan (Rejection), dan setiap timeframe besar tersusun oleh candle-candle kecil di dalamnya.",
      bookSections: [
        {
          "number": "5.1",
          "heading": "Body vs Wick: Cerita Perang Pembeli dan Penjual",
          "calloutTop": {
            "tone": "info",
            "kicker": "Aturan Emas Pembacaan",
            "body": "Candle yang belum **Close** masih bohong! Jangan pernah mengambil keputusan entry di menit-menit awal sebelum lilinnya resmi tertutup."
          },
          "paragraphs": [
            "**Candlestick adalah** catatan perang antara pembeli dan penjual dalam satu kotak waktu lewat 4 angka (`OHLC`): **Open** (harga buka), **High** (puncak tertinggi), **Low** (dasar terendah), dan **Close** (harga tutup).",
            "Bagian tebal di tengah disebut **Body** — ini menunjukkan pihak mana yang benar-benar menang sampai bel berbunyi. Garis tipis di atas atau bawah disebut **Wick** (ekor) — ini menunjukkan area yang **ditolak** (harga sempat mampir ke sana, tapi langsung dipukul mundur sebelum waktu habis)."
          ],
          "media": [
            {
              "src": "images/sketches/bab-05.svg",
              "alt": "Sketsa anatomi candlestick OHLC Bullish vs Bearish dan hubungan fraktal H1-M15-M5",
              "caption": "Body menunjukkan siapa yang menguasai penutupan; Wick menunjukkan area penolakan — dan jangan lupa `50%` tengah Wick sering diuji ulang."
            }
          ],
          "parts": [
            {
              "subHeading": "Konteks Lokasi: Healthy Expansion vs Climax Exhaustion",
              "paragraphs": [
                "Jangan cuma melihat bentuk 1 candle sendirian — selalu tanyakan **di mana ia muncul**:"
              ],
              "bullets": [
                "**Healthy Expansion:** candle Body tebal (`$4–$10`) yang meledak keluar setelah harga menyapu batas bawah/atas. Ini tanda institusi baru mulai tancap gas.",
                "**Climax Exhaustion:** candle Body hijau sangat besar muncul setelah harga sudah lari `$40` lurus menabrak batas `PDH`. Ini sering jadi napas FOMO terakhir sebelum dibanting.",
                "**`50% Wick CE` (`Consequent Encroachment`):** pada *wick* panjang di `H1/D1`, garis tengah `50%` ekor itu bertindak seperti magnet ketidakseimbangan yang sering disentuh ulang sebelum lanjut."
              ]
            }
          ]
        },
        {
          "number": "5.2",
          "heading": "Fraktal Timeframe: Kenapa Wick di H1 Terlihat Seperti Tren di M5?",
          "paragraphs": [
            "Pilihan `M1, M5, M15, H1, H4, D1` di atas chart bukanlah pasar yang berbeda — semuanya memotret harga Gold yang sama persis, hanya tingkat **zoom**-nya yang diubah. Rumus matematika waktunya sederhana: **`1 candle H1 = 4 candle M15 = 12 candle M5 = 60 candle M1`**.",
            "Karena itu, sebuah **\"ekor bawah tipis\"** di `H1` (`15:00–16:00 WITA`) sebenarnya di dalam `M15` adalah: 15 menit pertama turun menyapu Support, 15 menit kedua berbalik naik kencang mematahkan struktur kecil, lalu 30 menit sisanya melesat naik menutup hijau tebal! Artinya **ekor `H1` itu sendiri adalah satu setup lengkap di `M15/M5`**.",
            "Penting juga memilih server broker yang memakai penutupan harian **New York Close (`17:00 NY`)** agar bentuk candle `H4` dan `D1` di layar kamu sama persis dengan yang dibaca oleh trader dan institusi di seluruh dunia."
          ],
          "table": {
            "caption": "Tugas Masing-Masing Timeframe di Meja Analisis",
            "headers": [
              "Timeframe",
              "Peran Utama",
              "Yang Kamu Cari"
            ],
            "rows": [
              [
                "**`D1 / H4`**",
                "Kompas Besar",
                "Daily Bias, batas `PDH/PDL`, & POI HTF (pakai broker *NY Close* `17:00 NY`)"
              ],
              [
                "**`H1`**",
                "Peta Kerja",
                "Dealing Range & area tunggu utama"
              ],
              [
                "**`M15`**",
                "Layar Eksekusi Struktur",
                "Sweep sesi London/NY & zona tunggu entry"
              ],
              [
                "**`M5`**",
                "Pelatuk Sniper",
                "Konfirmasi pembalikan (`MSS/CISD`) dengan SL hemat (`$3–$5`)"
              ]
            ]
          }
        },
        {
          "number": "5.3",
          "heading": "Kenapa Pemula Sebaiknya Tidak Tinggal di Timeframe M1?",
          "paragraphs": [
            "Banyak pemula betah menatap `M1` karena lilinnya gerak cepat setiap menit. Padahal di `XAU/USD`, Spread saja bisa selebar setengah tinggi candle `M1`. Sinyalnya penuh tipuan (*noise*), bikin jantung deg-degan, dan sangat gampang overtrade.",
            "Biasakan pakai alur **Top-Down**: baca cerita besar di `H4/H1`, tandai kotak pertempuran di `M15`, lalu baru turun ke `M5` untuk menarik pelatuk.",
            "Cukup pakai H4 dan H1 untuk melihat arah besar pasar, tandai zona penting di M15, lalu baru tunggu konfirmasi akhir di M5 sebelum menekan BUY atau SELL."
          ]
        }
      ],
      keyTakeaways: [
        "**Body Close** membuktikan penerimaan arah; **Wick panjang** membuktikan penolakan (*Rejection*) — selalu tunggu **Candle Close** resmi.",
        "Titik `50%` tengah *wick* panjang `H1/D1` (**CE**) sering menjadi area *retest* penting sebelum harga lanjut.",
        "Semua timeframe bersifat **fraktal** (`1 H1 = 4 M15 = 12 M5`); satu *wick* di `H1` bisa jadi satu setup balik arah lengkap di `M15/M5`.",
        "Gunakan `M15` dan `M5` sebagai layar eksekusi — hindari mengandalkan `M1` sendirian di Gold."
      ],
      bridgeNext: "Setelah bisa membaca bahasa lilin dan zoom timeframe, kamu wajib tahu **kapan pasar Gold bergerak kencang vs kapan ia tidur** dalam satuan jam **WITA / WIB**. Lanjut ke **Bab 06: Karakter Gold (XAU/USD), Sesi Dunia & Aturan Akhir Pekan**.",
      conceptBlocks: [
        {
          "heading": "Anatomi Candlestick OHLC & Fraktal Timeframe",
          "paragraphs": [
            "Body mengukur kekuatan penutupan (Acceptance) sementara Wick mengukur penolakan (Rejection). 1 candle H1 = 4 M15 = 12 M5."
          ]
        }
      ],
      mappingSteps: [
        "Cek Open, High, Low, Close candle H1 yang baru tutup sebelum menilai arah.",
        "Tandai titik `50% Wick CE` jika ada ekor penolakan panjang di H1/D1.",
        "Gunakan `D1/H4/H1` untuk peta besar dan `M15/M5` untuk konfirmasi entry."
      ],
      decisionTree: [
        {
          "condition": "Harga tampak menembus garis batas di M15 pada menit ke-6 berjalan.",
          "action": "Tahan tangan dan tunggu sampai menit ke-15 tutup (`Candle Close`) sebelum menilai sah."
        },
        {
          "condition": "Muncul candle Body hijau `$10` tepat setelah reli `$45` menyentuh PDH.",
          "action": "Waspadai **`Climax Exhaustion`** — hindari FOMO mengejar BUY di pucuk."
        }
      ],
      failedCase: {
        "title": "Entry Breakout Sebelum Candle M15 Selesai Tutup",
        "context": "Trader langsung klik BUY di menit ke-5 karena candle tampak hijau menembus puncak.",
        "whyFailed": "Di menit ke-12 harga dibanting turun hingga saat penutupan hanya tersisa Wick atas panjang (penolakan)."
      },
      validRules: [
        "Selalu tunggu Candle Close selesai.",
        "Gunakan H4/H1 sebagai peta arah dan M15/M5 untuk eksekusi."
      ],
      invalidRules: [
        "Klik entry hanya karena melihat candle sedang bergerak di tengah menit.",
        "Jadikan M1 sebagai kompas tren utama Gold."
      ],
      xauScenario: {
        "context": "Candle H1 (15:00–16:00 WITA / 14:00–15:00 WIB) dibuka di 2.650, turun mencetak wick bawah ke 2.647, lalu tutup di 2.660.",
        "steps": [
          "Buka M15: terlihat M15 pertama menyapu low 2.647, M15 kedua berbalik kuat mematahkan struktur, M15 ketiga-keempat mendorong ke 2.660."
        ]
      },
      goldenRules: [
        "Candle yang belum tutup bisa menipu siapa saja — tunggu penutupan resmi sebelum bertindak."
      ],
      practiceCta: {
        "label": "Amati Candlestick Live M15 & M5 di Beranda",
        "description": "Bandingkan langsung bentuk Body dan Wick candle Gold pada tombol pergantian M15 dan M5.",
        "href": "../../index.html"
      },
      quiz: [
        {
          "question": "Candle M15 `XAU/USD` mencatat `Open 2.650,00`, `Low 2.648,50`, `High 2.655,00`, dan `Close 2.654,20`. Berapa panjang **Body Bullish** dan **Wick bawah** candle tersebut?",
          "options": [
            "Body `$1,50` dan Wick bawah `$4,20`",
            "**Body `$4,20`** (`2.654,20 − 2.650,00`) dan **Wick bawah `$1,50`** (`2.650,00 − 2.648,50`)",
            "Body `$6,50` dan Wick bawah `$0,80`",
            "Body `$0,80` dan Wick bawah `$5,00`"
          ],
          "answerIndex": 1,
          "explanation": "Body diukur dari Open ke Close ($4,20), sedangkan Wick bawah diukur dari Open (untuk candle Bullish) ke Low ($1,50)."
        },
        {
          "question": "Mengapa aturan teknis mewajibkan menunggu **Candle Close** sebelum menyimpulkan sebuah Resistance tertembus valid?",
          "options": [
            "Karena MT5 melarang eksekusi di menit ganjil",
            "Karena sebelum waktu candle selesai, harga masih dapat berbalik tajam hingga pada saat penutupan hanya tersisa **Wick Rejection**",
            "Karena harga Bid hanya muncul setelah candle tutup",
            "Karena warna candle selalu berubah di detik terakhir"
          ],
          "answerIndex": 1,
          "explanation": "Pergerakan di tengah durasi candle belum mengonfirmasi penerimaan harga; hanya Candle Close resmi yang sah dijadikan bukti."
        },
        {
          "question": "Secara matematis, berapa jumlah batang candle `M15` dan `M5` yang berada di dalam **1 candle `H1`**?",
          "options": [
            "`2` M15 atau `6` M5",
            "**`4` candle M15 atau `12` candle M5** (`60 menit ÷ 15` dan `60 menit ÷ 5`)",
            "`6` M15 atau `15` M5",
            "`15` M15 atau `60` M5"
          ],
          "answerIndex": 1,
          "explanation": "Satu jam terdiri dari 4 blok 15 menit (M15) dan 12 blok 5 menit (M5)."
        },
        {
          "question": "Dalam pembacaan candlestick ICT, apa arti perbedaan utama antara **`Body Close`** melewati level dengan **`Long Wick`**?",
          "options": [
            "**`Body Close`** menunjukkan penerimaan & kendali harga di wilayah baru (*Acceptance*), sedangkan **`Long Wick`** menunjukkan penolakan atau sapuan order sesaat (*Rejection*)",
            "`Wick` lebih sah daripada `Body Close` sebagai bukti kelanjutan tren",
            "`Body` hanya berguna untuk Akun Demo",
            "Keduanya memiliki makna yang sama persis"
          ],
          "answerIndex": 0,
          "explanation": "Body yang ditutup melampaui level menunjukkan dominasi nyata pihak pembeli/penjual; Wick panjang menunjukkan harga ditolak kembali."
        },
        {
          "question": "Mengapa trader `XAU/USD` disarankan memilih **`M5`** sebagai timeframe konfirmasi entry terendah dan menghindari ketergantungan pada `M1`?",
          "options": [
            "Karena chart `M1` tidak menampilkan warna candle",
            "Karena `M1` pada emas sangat mudah memicu *noise* mikro dan efek fluktuasi spread, sedangkan **`M5`** menjaga kejernihan struktur sekaligus tetap memberi jarak SL presisi",
            "Karena `M1` hanya buka di akhir pekan",
            "Karena `M5` bergerak lebih lambat dari `D1`"
          ],
          "answerIndex": 1,
          "explanation": "Timeframe M5 menyeimbangkan kecepatan sinyal harian dengan keandalan struktur, terhindar dari sinyal palsu berlebihan di M1."
        }
      ]
    },

    {
      id: "karakter-xauusd-spread-wita",
      number: 6,
      code: "06",
      levelId: 0,
      bookFormat: true,
      feynmanStyle: true,
      title: "Karakter Gold (XAU/USD), Sesi Pasar Dunia (WITA/WIB) & Aturan Akhir Pekan",
      subtitle: "Memahami napas harian Gold ($30–$50/hari), korelasinya dengan Dolar (DXY), jam aktif WITA/WIB (DST), hingga aturan tutup akhir pekan.",
      readMinutes: 6,
      diagramId: "xau-volatility-sessions",
      diagramAfterSection: 1,
      summary: "Gold bukan bergerak acak 24 jam — ia punya jam tidur (Asia), jam sapu pembuka (London), dan jam badai utama (New York), plus tutup resmi di akhir pekan.",
      bookSections: [
        {
          "number": "6.1",
          "heading": "Kepribadian Khas Gold (`XAU/USD`) vs Pasangan Forex Biasa",
          "calloutTop": {
            "tone": "info",
            "kicker": "Aturan Emas Target Realistis",
            "body": "Rata-rata jarak gerak harian Gold (**`ADR`**) adalah **`$30–$50`**. Jika hari ini Gold sudah lari **`$45`**, jangan nekat kejar sisa tren!"
          },
          "paragraphs": [
            "**XAU/USD adalah** kontrak emas dunia terhadap Dolar AS yang sifatnya seperti mobil balap turbo dibanding pasangan mata uang biasa seperti `EUR/USD`. Dalam sehari normal, Gold bisa melaju `$30–$50` (`300–500 pips`), dan saat rilis berita besar USD ia sanggup melompat `$20` dalam beberapa menit.",
            "Karena harganya dihitung terhadap Dolar AS, Gold sering bergerak **berlawanan arah** dengan **Indeks Dolar AS (`DXY`)**: saat `DXY` melemah tajam, `XAU/USD` cenderung didorong naik (kecuali saat krisis geopolitik global di mana emas diburu sebagai *safe haven* bersama Dolar).",
            "Bayangkan Gold punya \"jatah bensin harian\" sekitar `$35–$45`. Kalau sebelum jam makan malam saja sudah lari `$40`, sisa tenaga untuk lanjut sering habis — jangan paksa masuk searah mengejar sisa napas."
          ]
        },
        {
          "number": "6.2",
          "heading": "Jadwal Sesi Dunia dalam Jam WITA & WIB (Plus Perubahan DST)",
          "paragraphs": [
            "Kapan waktu terbaik membuka layar? Hindari menatap chart jam 10 pagi lalu berharap profit besar — Gold bergerak paling bersih saat institusi Eropa dan Amerika duduk di meja kerja mereka. Perhatikan juga bahwa saat AS masuk musim panas (**`EDT`**, Maret–November) jam buka New York maju 1 jam lebih cepat dibanding musim dingin (**`EST`**, November–Maret).",
            "Selalu cocokkan jam lokal `WITA` atau `WIB` di jam HP-mu dengan pergantian jadwal musim panas (**`EDT`**) dan musim dingin (**`EST`**) Amerika Serikat agar kamu tidak kecewa masuk 1 jam kepagian atau telat."
          ],
          "media": [
            {
              "src": "images/sketches/bab-06.svg",
              "alt": "Sketsa jam kerja sesi Asia, London Open, New York Overlap dalam WITA dan WIB serta jadwal libur akhir pekan",
              "caption": "Sesi Asia menabung kotak likuiditas; London dan New York Overlap yang memanen arah sesungguhnya."
            }
          ],
          "table": {
            "caption": "Jam Kerja Aktif Gold (`XAU/USD`) — Format WITA & WIB",
            "headers": [
              "Sesi Pasar",
              "Jam WITA (WIB − 1 Jam)",
              "Sifat Pergerakan Gold"
            ],
            "rows": [
              [
                "**Asia (Tokyo)**",
                "`07:00–14:00 WITA` / `06:00–13:00 WIB`",
                "Bergerak pelan dalam kotak sempit — menabung *Liquidity* atas & bawah"
              ],
              [
                "**London Open**",
                "`15:00–18:00 WITA` / `14:00–17:00 WIB`",
                "Volume naik; sering menyapu *Asia High/Low* lebih dulu sebelum bergerak"
              ],
              [
                "**NY Overlap (Utama)**",
                "`20:00–00:00 WITA` / `19:00–23:00 WIB` (`EDT` maju 1 jam saat *EST* Nov–Mar lebih lambat 1 jam)",
                "Puncak transaksi bank AS + rilis data USD; tren harian paling besar terjadi di sini"
              ],
              [
                "**Rollover Subuh**",
                "`05:00–06:00 WITA` / `04:00–05:00 WIB`",
                "Likuiditas kosong, Spread melebar drastis (**DILARANG ENTRY**)"
              ]
            ]
          }
        },
        {
          "number": "6.3",
          "heading": "Aturan Tutup Pasar Akhir Pekan (Weekend Closure)",
          "paragraphs": [
            "Pasar Gold global tutup penuh sejak **Jumat pukul `17:00 New York` (Sabtu subuh `05:00 WITA` / `04:00 WIB` saat EDT)** hingga dibuka kembali **Minggu `17:00 New York` (Senin subuh `06:00 WITA` / `05:00 WIB`)**.",
            "Saat akhir pekan, candle berhenti total — jangan tergiur menganggap grafik datar hari Sabtu–Minggu sebagai area *sideways* untuk dianalisis. Bersihkan chart di hari Jumat malam dan hindari menahan posisi kecil di akhir pekan supaya tidak terkena lompatan harga (**Opening Gap**) Senin subuh!"
          ],
          "callout": {
            "tone": "warn",
            "title": "Tutup Laptop di Luar Jam Kerja",
            "body": "Kalau tidak ada setup di jam London atau New York, tutup chart. Masuk di jam sepi (`11:00–13:00 WITA` / `10:00–12:00 WIB`) sering cuma bikin bosan dan terseret *spread* melebar."
          },
          "paragraphsAfter": [
            "Latih kebiasaan mengecek poin ini langsung di chart Demo sebelum menyentuh akun uang sungguhan."
          ]
        }
      ],
      keyTakeaways: [
        "Cek **`ADR` harian Gold (`$30–$50`)** sebelum masuk — hindari mengejar posisi yang sudah kehabisan tenaga harian.",
        "Gunakan **`DXY`** sebagai cermin konfirmasi arah berlawanan (`XAU` vs `USD`).",
        "Fokus eksekusi hanya di jam efektif **London Open** (`15:00–18:00 WITA` / `14:00–17:00 WIB`) & **New York Overlap** (`20:00–00:00 WITA` / `19:00–23:00 WIB`), plus sesuaikan 1 jam saat **`EDT` / `EST`**.",
        "Pasar tutup resmi akhir pekan (`Sabtu 05:00 WITA` / `04:00 WIB` s.d. `Senin pagi`) — istirahat dan hindari risiko *Gap* pembukaan."
      ],
      bridgeNext: "Selamat! Enam bab fondasi pemula di **Bagian I** sudah tuntas: akun, pips, spread, rumus lot 1%, MT5, candlestick, hingga jam pasar Gold. Di **Bagian II (Bab 07)** kita masuk ke keterampilan paling penting membaca grafik tanpa indikator: **Struktur Pasar Murni**.",
      conceptBlocks: [
        {
          "heading": "Karakter Gold, Sesi WITA/WIB (EDT/EST) & Weekend Lock",
          "paragraphs": [
            "Gold memiliki ADR $30–$50, berkorelasi negatif dengan DXY, meledak di London/NY (perhatikan pergeseran DST EDT/EST), serta tutup penuh saat akhir pekan."
          ]
        }
      ],
      mappingSteps: [
        "Tandai kotak batas Asia Session sebelum pukul 15:00 WITA / 14:00 WIB.",
        "Sesuaikan jadwal pembukaan New York dengan musim panas (`EDT`) atau musim dingin (`EST`).",
        "Cek sisa ruang ADR harian sebelum membidik target jauh."
      ],
      decisionTree: [
        {
          "condition": "Hari ini XAU/USD sudah bergerak lurus $46 tanpa koreksi dan masuk sesi malam.",
          "action": "Tahan diri — `ADR` harian sudah habis; hindari FOMO mengejar tren lanjutan."
        },
        {
          "condition": "Waktu menunjukkan pukul 05:15 WITA / 04:15 WIB (jam Rollover) atau akhir pekan.",
          "action": "**Auto-Skip**: dilarang membuka order baru karena spread melebar dan pasar tutup."
        }
      ],
      failedCase: {
        "title": "Trading Siang Bolong Sambil Mengejar Pergerakan Sisa",
        "context": "Trader masuk BUY pukul 12:30 WITA / 11:30 WIB saat Gold diam di tengah kotak Asia hanya karena bosan menunggu sore.",
        "whyFailed": "Tidak ada volume bank Eropa maupun AS; harga bolak-balik lambat hingga disapu di jam buka London 15:00 WITA / 14:00 WIB."
      },
      validRules: [
        "Fokus hanya pada jam London & NY dalam WITA/WIB.",
        "Periksa arah DXY dan sisa ADR sebelum entry."
      ],
      invalidRules: [
        "Entry di jam Rollover 05:00–06:00 WITA / 04:00–05:00 WIB.",
        "Menahan lot terlalu besar melewati penutupan Jumat akhir pekan."
      ],
      xauScenario: {
        "context": "Bulan Juli (AS masuk EDT): Gold di sesi Asia membentuk kotak sempit 2.648–2.654 hingga 14:30 WITA / 13:30 WIB.",
        "steps": [
          "Tandai kotak Asia High/Low sebagai jebakan awal.",
          "Tunggu London Open 15:00 WITA / 14:00 WIB atau NY Open 20:30 WITA / 19:30 WIB (`EDT`) untuk mencari sweep valid searah DXY berlawanan."
        ]
      },
      goldenRules: [
        "Tradinglah saat uang institusi benar-benar masuk ke pasar (London & New York) — bukan saat jam sepi."
      ],
      practiceCta: {
        "label": "Pantau Jam Sesi Aktif di Cockpit Mapping",
        "description": "Amati pembagian sesi Asia, London, dan New York secara langsung pada chart XAU/USD.",
        "href": "../mapping/index.html"
      },
      quiz: [
        {
          "question": "Saat Amerika Serikat berada di musim panas (**`EDT`**, Maret–November), pukul `02:00 NY` setara dengan jam berapa di **WITA (`UTC+8`)** dan **WIB (`UTC+7`)**?",
          "options": [
            "`12:00 WITA / 11:00 WIB`",
            "**`14:00 WITA` (`NY + 12 jam`) / `13:00 WIB` (`NY + 11 jam`)**",
            "`15:00 WITA / 14:00 WIB`",
            "`19:00 WITA / 18:00 WIB`"
          ],
          "answerIndex": 1,
          "explanation": "Pada musim panas AS (EDT, UTC−4), WITA (UTC+8) lebih cepat +12 jam dan WIB (UTC+7) lebih cepat +11 jam."
        },
        {
          "question": "Ketika Amerika Serikat masuk ke musim dingin (**`EST`**, November–Maret), bagaimana pergeseran jadwal seluruh sesi di WITA dibandingkan saat EDT?",
          "options": [
            "Maju 1 jam lebih cepat di WITA (`NY + 11`)",
            "**Bergeser 1 jam lebih lambat di WITA (`NY + 13 jam`)**, misalnya pembukaan London bergeser dari `14:00` ke `15:00 WITA`",
            "Tidak pernah bergeser sepanjang tahun",
            "Bergeser 5 jam lebih awal"
          ],
          "answerIndex": 1,
          "explanation": "Saat EST (UTC−5), selisih ke WITA (UTC+8) bertambah menjadi +13 jam sehingga seluruh jadwal jam sesi ikut bergeser 1 jam lebih malam."
        },
        {
          "question": "Mengapa hubungan antara **Indeks Dolar AS (`DXY`)** dan **`XAU/USD`** pada kondisi normal cenderung bergerak **berlawanan arah**?",
          "options": [
            "Karena Gold hanya diperdagangkan di Eropa",
            "Karena harga emas dunia diukur dalam **USD (`XAU/USD`)**; saat USD (`DXY`) menguat dan suku bunga The Fed tinggi, daya tarik aset tanpa bunga seperti emas tertekan",
            "Karena broker membalik grafiknya",
            "Karena emas tidak dipengaruhi oleh Dolar AS"
          ],
          "answerIndex": 1,
          "explanation": "Gold berdenominasi USD dan bersifat non-yielding asset, sehingga penguatan DXY atau kenaikan imbal hasil US10Y umumnya menekan XAU/USD."
        },
        {
          "question": "Mengapa scalper Gold dilarang membuka posisi baru atau menahan SL ketat di jam **Rollover harian (`17:00–18:00 NY`)**?",
          "options": [
            "Karena harga Gold pasti naik `$50` tiap pagi",
            "Karena pada jam kliring harian **Liquidity** menipis sehingga **Spread melebar `5–10×` lipat** dan rentan menjilat SL ketat secara tidak wajar",
            "Karena Akun Demo dihapus tiap jam 5 pagi",
            "Karena timeframe M15 tidak tersedia"
          ],
          "answerIndex": 1,
          "explanation": "Jam Rollover menyebabkan Liquidity interbank menipis sesaat dan spread melonjak tajam."
        },
        {
          "question": "Kapankah jadwal tutup resmi akhir pekan (**Weekend Closure**) pasar `XAU/USD` dunia berlangsung?",
          "options": [
            "Sabtu `12:00 NY` hingga Minggu `12:00 NY`",
            "**Jumat `17:00 NY` hingga Minggu `17:00 NY`** (`Sabtu subuh hingga Senin subuh WITA/WIB`)",
            "Jumat `08:00 WITA` hingga Senin `14:00 WITA`",
            "Pasar emas tetap buka penuh hari Sabtu"
          ],
          "answerIndex": 1,
          "explanation": "Pasar Gold spot tutup setiap akhir pekan dari Jumat 17:00 NY sampai Minggu 17:00 NY."
        }
      ]
    }
  ];
  return { LEVELS, LESSONS };
});
