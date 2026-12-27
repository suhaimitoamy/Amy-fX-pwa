/* Amy FX Academy — Bagian IV & Bagian V Pembuka (Bab 18–21 & Bab 23–27)
 * Feynman & Visual Whiteboard Edition
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.AmyAcademyPart2 = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  "use strict";
  const LEVELS = [
    {
      "id": 3,
      "code": "Level 03",
      "title": "Mesin Pengiriman Harga ICT (PD Array)",
      "tagline": "Kuasai jejak algoritma sejati: Displacement, FVG + 50% CE, Order Block + Mean Threshold, CISD vs MSS, dan Premium/Discount."
    },
    {
      "id": 4,
      "code": "Level 04",
      "title": "4 Model Entry Scalper A+",
      "tagline": "Ubah teori jadi eksekusi presisi dengan 4 playbook utama: Sweep-FVG, Order Block Sniper, Inversion FVG, dan Turtle Soup."
    }
  ];
  const LESSONS = [
    {
      id: "displacement-jejak-institusi",
      number: 18,
      levelId: 3,
      bookFormat: true,
      feynmanStyle: true,
      title: "Displacement: Mengenali Jejak Dorongan Institusi yang Sah",
      subtitle: "Membedakan dorongan uang institusi yang bertenaga (Body tebal + FVG) vs kenaikan/penurunan lembek ritel yang gampang dibanting.",
      readMinutes: 6,
      diagramId: "displacement-signature",
      diagramAfterSection: 1,
      summary: "Displacement adalah bukti fisik bahwa institusi benar-benar menekan tombol agresif: 1–3 candle Body penuh dengan sumbu tipis yang menjebol struktur sekaligus meninggalkan FVG.",
      bookSections: [
        {
          "number": "18.1",
          "heading": "Apa Itu Displacement? Analogi Jejak Kaki Gajah",
          "calloutTop": {
            "tone": "info",
            "kicker": "Pegang Konsep Ini",
            "body": "Jika harga naik merayap pelan penuh ekor (*drift*), itu langkah semut ritel. **Displacement** adalah lompatan gajah institusi — cepat, tebal, dan menyisakan jejak **`FVG`**!"
          },
          "paragraphs": [
            "**Displacement adalah** dorongan harga cepat dan agresif oleh institusi besar melalui 1 hingga 3 batang candle ber-Body tebal dengan sumbu (*wick*) minimal yang sekaligus menjebol struktur dan meninggalkan celah **Fair Value Gap (`FVG`)**.",
            "Kenapa harus menunggu Displacement? Bayangkan sebuah tim sepak bola mau menyerang: kalau pemainnya cuma jalan santai di lapangan tengah, bola mudah direbut. Tetapi begitu ada umpan terobosan super kencang menembus barisan belakang, barulah terlihat niat serangan sesungguhnya.",
            "Dengan sabar menunggu dorongan cepat ini setelah terjadi sapuan likuiditas, kamu langsung terhindar dari separuh lebih breakout palsu yang sering memakan Stop Loss ritel."
          ],
          "media": [
            {
              "src": "images/sketches/bab-18.svg",
              "alt": "Sketsa perbandingan Displacement sah (body penuh + FVG) vs gerakan merayap lemah penuh sumbu",
              "caption": "Institusi tidak pernah sembunyi-sembunyi saat mendorong arah — kecepatannya meninggalkan ketidakseimbangan harga (FVG)."
            }
          ]
        },
        {
          "number": "18.2",
          "heading": "3 Syarat Mutlak Displacement Sah vs Jebakan Drift",
          "paragraphs": [
            "Agar kamu tidak tertipu menyebut setiap candle besar sebagai Displacement, wajib penuhi ketiga syarat ini sekaligus:",
            "Pada grafik `M5` dan `M15` Gold, dua candle beruntun dengan body besar dan hampir tanpa ekor lawan sudah lebih dari cukup untuk menandai dimulainya fase dorongan institusional baru."
          ],
          "numbered": [
            "**Body Tebal & Sumbu Tipis (`>= 65%` Body):** Sebagian besar ukuran candle diisi oleh *Body* penuh (`Bullish` hijau atau `Bearish` merah), bukan ekor panjang yang menandakan keraguan.",
            "**Menembus Struktur atau FVG Lawan:** Dorongan tersebut harus benar-benar mematahkan ayunan sebelumnya (**`MSS` / `BOS`**) atau menjebol area penahan lawan (**`iFVG`**).",
            "**Membuka Celah `FVG` (`Imbalance`):** Karena melaju terlalu cepat, ujung ekor candle ke-1 dan candle ke-3 terpisah oleh kekosongan. Tanpa `FVG`, kekuatan dorongannya patut dicurigai!"
          ]
        },
        {
          "number": "18.3",
          "heading": "Hati-Hati Bedakan: Healthy Displacement vs Exhaustion Spike",
          "paragraphs": [
            "Tidak semua candle raksasa berarti aman diikuti! Lokasi kemunculannya menentukan nasib posisimu nanti:"
          ],
          "parts": [
            {
              "subHeading": "Konteks Sehat vs Lelah di Gold (`XAU/USD`)",
              "paragraphs": [
                "Kalau candle tebal `$8` muncul **tepat setelah menyapu `Asia Low` atau `PDL`** di awal sesi London/NY, itu **Healthy Displacement** — bahan bakar baru terisi dan perjalanan baru dimulai!",
                "Sebaliknya, kalau muncul satu candle raksasa `$14` setelah Gold sudah terbang lurus `$42` hari itu dan langsung **menabrak `PDH / Resistance H4`**, itu **Exhaustion / Climax Spike** (pembelian panik ritel terakhir sebelum harga berbalik tajam). Jangan FOMO ikut Buy di pucuk ledakan akhir!"
              ]
            }
          ],
          "exampleBox": {
            "title": "Membaca Displacement `M5` Gold di Sesi New York (`21:00 WITA / 20:00 WIB`)",
            "rows": [
              {
                "label": "Pemicu Awal",
                "detail": "Gold menyapu `Asia Low 2.642,00` sampai `2.639,50` lalu cepat ditutup di `2.643,00`."
              },
              {
                "label": "Jejak Displacement",
                "detail": "Muncul 2 candle `M5` hijau penuh melesat dari `2.643` ke `2.651` (membuka `Bullish FVG` di `2.645–2.648` dan menembus `Swing High 2.647`). Ini sinyal sah untuk menunggu retest ke `2.646,50`!"
              }
            ]
          }
        },
        {
          "number": "18.4",
          "heading": "Kapan Boleh Masuk Setelah Melihat Displacement?",
          "paragraphs": [
            "Aturan emasnya sederhana: **jangan mengejar lilin Displacement saat masih menyala kencang di ujungnya!** Ketika candle hijau atau merah tebal baru saja melesat `$8`, spread sedang bergerak cepat dan jarak ke Stop Loss menjadi sangat boros.",
            "Sabar tunggu harga mundur masuk kembali ke kotak `FVG` atau `Order Block` yang baru lahir dari Displacement tersebut. Semakin bersih dorongan awal yang menembus struktur (`MSS`/`BOS`), semakin tinggi peluang pantulan sehat terjadi di zona retest."
          ]
        }
      ],
      keyTakeaways: [
        "**Displacement** = 1–3 candle *Body* tebal dengan sumbu tipis yang menjebol struktur sekaligus menciptakan **`FVG`**.",
        "Dorongan tanpa `FVG` atau yang bergerak merayap penuh sumbu tumpang-tindih (*Drift*) sangat rawan gagal.",
        "Selalu cek **lokasi**: Displacement pasca-Sweep di awal sesi sangat sehat; candle raksasa setelah reli `$40+` di batas `PDH/PWH` sering menjadi *Climax Exhaustion*.",
        "Saat melihat Displacement, jangan kejar ujung candle — tunggu harga turun/naik kembali menyentuh `FVG` yang baru terbuka."
      ],
      bridgeNext: "Kamu sekarang tahu cara mengenali jejak kaki gajah (**Displacement**). Jejak paling berharga yang ditinggalkannya di belakang adalah celah ketidakseimbangan bernama **Fair Value Gap (`FVG`)**. Lanjut ke **Bab 19: Fair Value Gap (`BISI`/`SIBI`), `50% CE` & Memilih Multi-FVG**.",
      conceptBlocks: [
        {
          "heading": "Displacement & Signature Institusi",
          "paragraphs": [
            "Displacement terdiri dari 1–3 candle ber-Body tebal bertenaga tinggi yang menjebol struktur dan membuka FVG. Bedakan awal ekspansi pasca-sweep dari exhaustion spike di akhir ADR."
          ]
        }
      ],
      mappingSteps: [
        "Amati reaksi setelah harga menyapu level BSL/SSL: cari 1–3 candle Body tebal (>= 65% Body).",
        "Pastikan dorongan tersebut mematahkan Swing High/Low internal dan meninggalkan celah FVG.",
        "Verifikasi sisa ruang ADR agar tidak terjebak membeli/menjual pada candle Climax Exhaustion."
      ],
      decisionTree: [
        {
          "condition": "Harga menyapu Asia Low lalu memantul naik pelan dengan 7 candle kecil penuh sumbu tanpa FVG.",
          "action": "**Bukan Displacement** — tunggu atau lewati karena rentan berbalik menembus low."
        },
        {
          "condition": "Muncul candle raksasa $12 setelah harga sudah naik $42 hari ini tepat menyentuh PWH.",
          "action": "Waspadai **Climax Exhaustion** — jangan kejar Buy dan pantau potensi reversal."
        }
      ],
      failedCase: {
        "title": "Menganggap Candle News Whip-Saw Tanpa Penutupan sebagai Displacement",
        "context": "Trader masuk mengikuti lonjakan 1 candle M5 tepat saat rilis data, padahal tidak mematahkan struktur utama dan langsung dibalas wick panjang.",
        "whyFailed": "Dorongan sesaat tanpa penutupan body struktural dan di luar aturan News Lock mudah berbalik dua arah."
      },
      validRules: [
        "Wajib disertai Body penuh, tembus struktur, dan terciptanya FVG.",
        "Tunggu retracement ke area FVG/OB yang lahir dari Displacement."
      ],
      invalidRules: [
        "Masuk pada gerakan merayap (Drift) tanpa ketidakseimbangan harga.",
        "FOMO mengejar candle Exhaustion di penghujung jatah ADR harian."
      ],
      xauScenario: {
        "context": "Pasca-sweep `2.642` di sesi NY, dua candle M5 hijau menutup dari `2.643` ke `2.651` membuka FVG `2.645–2.648`.",
        "steps": [
          "Konfirmasi Displacement sah karena menembus Swing 2.647 dan membuka FVG.",
          "Pasang Buy Limit saat retracement masuk ke `2.646,50` (Discount + FVG)."
        ]
      },
      goldenRules: [
        "Tidak ada Displacement, tidak ada keyakinan — biarkan gajah menunjukkan jejak kakinya dulu sebelum kamu menumpang punggungnya."
      ],
      practiceCta: {
        "label": "Amati Displacement Live di Chart Gold",
        "description": "Buka Chart Gold M5/M15 di Mapping Cockpit dan bedakan candle dorongan dominan yang mencetak FVG dari deretan candle merayap.",
        "href": "../mapping/index.html"
      },
      quiz: [
        {
          "question": "Manakah **empat bukti objektif** yang membedakan **Displacement sah** dari pergerakan merayap pada grafik `XAU/USD`?",
          "options": [
            "Deretan 6 candle doji kecil + banyak wick + muncul di luar Killzone",
            "Candle berbadan dominan (`≥ 65%` body, `1,5×–2×` rata-rata) + meninggalkan celah **FVG** + mematahkan struktur (`BOS`/`MSS`/`CISD`) + konteks **Sweep/POI HTF di Killzone**",
            "Satu candle hijau di sesi Asia meskipun tidak meninggalkan FVG",
            "Indikator osilator menyentuh area jenuh beli"
          ],
          "answerIndex": 1,
          "explanation": "Displacement yang sah selalu menggabungkan body candle dominan (≥ 65%), celah Imbalance (FVG), pematahan struktur, serta konteks Sweep/POI HTF di jam Killzone."
        },
        {
          "question": "Harga `XAU/USD` menembus Swing High `M5` dengan 7 candle kecil merayap yang saling bertumpuk tanpa meninggalkan `FVG`. Apa keputusan yang tepat?",
          "options": [
            "Langsung membuka Market Buy karena level sudah tertembus",
            "**Lewati (*Skip*)** karena pergerakan merayap tanpa Displacement menunjukkan komitmen institusi yang lemah dan rawan gagal",
            "Menggandakan ukuran lot agar cepat mencapai target",
            "Menghapus Stop Loss agar tidak mudah tersentuh"
          ],
          "answerIndex": 1,
          "explanation": "Tanpa Displacement dan FVG, penembusan merayap menandakan dorongan lemah yang sangat rentan berbalik arah."
        },
        {
          "question": "Setelah sweep `Asia Low 2.642,00`, `XAU/USD` melonjak dengan Displacement ke `2.649,00` (`FVG` di `2.644,00–2.646,50`, target `Asia High 2.656,00`). Mengapa kita menunggu pullback ke `FVG` alih-alih mengejar Market Buy di `2.649,00`?",
          "options": [
            "Karena MT5 tidak mendukung Market Buy saat sesi London",
            "Karena mengejar ujung candle memperlebar SL menjadi `$7,50` dan merusak `R:R` (`1 : 0,93`), sedangkan menunggu pullback ke `FVG` (`2.645,50`) menekan risiko menjadi `$4,00` dengan `R:R 1 : 2,62`",
            "Karena harga tidak pernah melanjutkan tren setelah Displacement",
            "Karena FVG hanya berlaku menjelang penutupan hari Jumat"
          ],
          "answerIndex": 1,
          "explanation": "Displacement mengonfirmasi arah, sementara retracement ke FVG/OB memberikan titik entry berisiko sempit dengan rasio R:R jauh lebih sehat."
        },
        {
          "question": "Manakah candle besar berikut yang **TIDAK** boleh langsung diperlakukan sebagai sinyal entry Displacement normal?",
          "options": [
            "Dorongan M5 dominan pasca-sweep Asia Low di sesi London yang mencetak MSS + FVG",
            "Lonjakan `$15` tepat pada menit rilis berita **US CPI / NFP** (*News Lock*), candle acak di sesi Asia tanpa sweep, atau **Exhaustion Move** yang langsung menabrak target `PDH`/`PWH`",
            "Dorongan M15 bersih setelah harga menyentuh H1 Order Block di NY AM Killzone",
            "Dorongan 2 candle dominan pasca-sweep PDL pada jendela Silver Bullet"
          ],
          "answerIndex": 1,
          "explanation": "Lonjakan detik rilis berita High Impact USD berada dalam jendela News Lock, sedangkan dorongan akhir yang menabrak target DOL sering berupa exhaustion move."
        },
        {
          "question": "Muncul satu candle bullish panjang `$6,00` di `M5`, namun **`55%` dari total tingginya berupa Upper Wick** karena ditolak Supply. Apakah candle tersebut memenuhi syarat *Displacement*?",
          "options": [
            "Ya, selama panjang totalnya besar tidak peduli ukuran wick-nya",
            "**Tidak** — karena porsi *body*-nya di bawah `65%` dan *Upper Wick* panjang menunjukkan adanya **penolakan (rejection)**, bukan dorongan dominan satu arah",
            "Ya, dan langsung pasang lot 3× lipat",
            "Hanya berlaku jika spread di atas `$1,00`"
          ],
          "answerIndex": 1,
          "explanation": "Displacement menuntut proporsi body dominan (≥ 65%); candle dengan *Wick* penolakan >50% justru menunjukkan perlawanan keras di area ujung."
        }
      ]
    },

    {
      id: "fvg-bisi-sibi-ce-50",
      number: 19,
      levelId: 3,
      bookFormat: true,
      feynmanStyle: true,
      title: "Fair Value Gap (BISI/SIBI), 50% Consequent Encroachment & Memilih Multi-FVG",
      subtitle: "Memahami celah 3-candle BISI & SIBI sebagai area entry favorit ICT, cara memakai titik tengah 50% CE, dan memilih saat muncul beberapa FVG bertumpuk.",
      readMinutes: 6,
      diagramId: "fvg-ce-anatomy",
      diagramAfterSection: 1,
      summary: "Fair Value Gap (`FVG`) adalah celah ketidakseimbangan harga pada formasi 3 candle akibat Displacement. Titik `50% Consequent Encroachment (CE)` menjaga presisi entry saat celah melebar.",
      bookSections: [
        {
          "number": "19.1",
          "heading": "Apa Itu Fair Value Gap (FVG)? Celah Kosong yang Memanggil Harga Pulang",
          "calloutTop": {
            "tone": "info",
            "kicker": "Pegang Konsep Ini",
            "body": "Bayangkan kamu ngecat tembok dengan kuas sangat cepat: pasti ada bagian yang kelewat tipis catnya. Market pun kembali untuk **\"mengecat ulang\"** celah kosong (`FVG`) itu!"
          },
          "paragraphs": [
            "**Fair Value Gap (`FVG`) adalah** zona celah ketidakseimbangan harga dalam formasi **3 candle berurutan**, di mana sumbu (*wick*) Candle ke-1 dan sumbu Candle ke-3 tidak saling bersentuhan karena Candle ke-2 melesat terlalu kencang.",
            "Karena pasar suka harga yang adil antara pembeli dan penjual, setelah melesat cepat membentuk `FVG`, harga sangat sering mundur sebentar masuk ke kotak `FVG` tersebut untuk menyeimbangkan order yang tertinggal (*Rebalance*), lalu memantul melanjutkan perjalanan!"
          ],
          "media": [
            {
              "src": "images/sketches/bab-19.svg",
              "alt": "Sketsa anatomi BISI (Bullish FVG), titik 50% Consequent Encroachment (CE), dan cara memilih saat muncul Multi-FVG",
              "caption": "Gambar kiri: ukur kotak dari High C1 ke Low C3 (Bullish). Gambar kanan: jika ada dua FVG, pilih yang masuk ke zona diskon!"
            }
          ]
        },
        {
          "number": "19.2",
          "heading": "BISI vs SIBI & Cara Menarik Titik 50% Consequent Encroachment (`CE`)",
          "paragraphs": [
            "Dalam kamus ICT resmi, dua arah FVG diberi nama spesifik sesuai ketimpangan order-nya:",
            "Selalu ingat bahwa `FVG` terkuat adalah `FVG` yang baru dibuat untuk pertama kali setelah `Sweep` likuiditas (**Unmitigated FVG**). Jika kotak tersebut sudah pernah disentuh dan memantul 2–3 kali, dayanya makin menipis."
          ],
          "bullets": [
            "**`BISI` (`Buyside Imbalance, Sellside Inefficiency` — Bullish FVG):** Terbentuk saat harga melonjak naik kencang. Ukur kotaknya dari **High Candle 1 sampai Low Candle 3**. Dipakai untuk menunggu **BUY** saat harga turun menyentuh kotak ini.",
            "**`SIBI` (`Sellside Imbalance, Buyside Inefficiency` — Bearish FVG):** Terbentuk saat harga terjun turun kencang. Ukur dari **Low Candle 1 sampai High Candle 3**. Dipakai untuk menunggu **SELL** saat harga naik menguji kotak ini.",
            "**`50% CE` (`Consequent Encroachment`):** Tarik Fibonacci `0 – 0.5 – 1` pada kotak FVG! Jika kotak FVG terlalu lebar (`>$4` di Gold), pasang *Limit Order* di titik tengah **`50% CE`** agar Stop Loss tetap hemat dan risiko tidak membengkak. Selama **Body Candle tidak menutup tembus** melewati ujung kotak FVG tersebut, FVG itu masih dihormati (**Respect**)."
          ]
        },
        {
          "number": "19.3",
          "heading": "Punya 2 atau 3 FVG Sekaligus? Ini Cara Memilih yang Terbaik!",
          "paragraphs": [
            "Di grafik `M5` atau `M15` Gold, sering kali satu dorongan kencang meninggalkan **dua kotak FVG bertumpuk** (satu di atas, satu di bawah). Jangan menembak dua-duanya membabi buta!"
          ],
          "numbered": [
            "**Cek Garis `50%` Dealing Range:** Untuk mencari BUY, coret FVG yang berada di bagian atas (*Premium*) — harga sering menembusnya dan baru memantul dari **FVG paling bawah di zona *Discount***.",
            "**Cari Pertemuan (`Confluence`) dengan Order Block / Breaker:** Jika kotak FVG ke-2 beririsan dengan `Order Block` atau `50% CE`, probabilitas pantulannya jauh lebih tinggi.",
            "**Waspadai Jenis `Breakaway Gap`:** Jika FVG yang paling dekat justru tidak dijemput dalam 1–2 jam dan harga langsung melesat jauh menembus `DOL`, jangan mengejar — biarkan itu menjadi *Breakaway Gap* dan cari kotak FVG baru."
          ],
          "exampleBox": {
            "title": "Menghitung BISI & `50% CE` di Gold (`XAU/USD`)",
            "rows": [
              {
                "label": "Batas 3-Candle",
                "detail": "High Candle 1 = `2.644,00` · Candle 2 melesat naik · Low Candle 3 = `2.650,00` (lebar FVG = `$6,00`)."
              },
              {
                "label": "Penempatan Limit",
                "detail": "Tepi atas `2.650` terlalu dini; titik **`50% CE = 2.647,00`** menjadi entry presisi dengan SL di bawah `2.643,00` (`$4` / 40 pips)."
              }
            ]
          }
        },
        {
          "number": "19.4",
          "heading": "Beda Reaksi FVG: Touch & Go vs Full Fill vs CE Rejection",
          "paragraphs": [
            "Di Gold, ada tiga cara harga berinteraksi dengan kotak `FVG`: **Touch & Go** (hanya menyenggol bibir kotak lalu langsung melesat), **50% CE Bounce** (masuk pas ke tengah kotak lalu memantul), dan **Full Fill** (mengisi penuh dari bibir atas ke bawah sebelum lanjut).",
            "Jangan menebak mana yang akan terjadi — cukup pantau penutupan candle `M5/M1`: selama body candle tidak jebol keluar ujung seberang kotak, struktur ketidakseimbangan masih sah untuk diikuti."
          ]
        }
      ],
      keyTakeaways: [
        "**`FVG`** (`BISI` untuk Buy, `SIBI` untuk Sell) adalah celah ketidakseimbangan 3-candle tempat harga sering mampir sebelum lanjut.",
        "Pakai garis tengah **`50% Consequent Encroachment (CE)`** untuk mendapat entry presisi terutama pada kotak FVG yang lebar.",
        "Aturan validasi: selama candle menguji FVG **tidak menutup Body penuh melewati ujung seberang**, FVG masih hidup (*Respect*).",
        "Saat muncul **Multi-FVG**, prioritaskan FVG yang terletak di zona **Discount** (Buy) atau **Premium** (Sell)."
      ],
      bridgeNext: "Kamu sekarang pegang cara kerja FVG sebagai landasan pantulan. Tapi bagaimana jika FVG yang sudah kamu tunggu ternyata malah **ditembus jebol oleh Body Candle penuh**? Jangan buang kotak itu — justru di sanalah lahir sinyal balik arah favorit para scalper modern: **Inversion FVG (`iFVG`)**. Lanjut ke **Bab 20: Inversion Fair Value Gap (`iFVG`)**.",
      conceptBlocks: [
        {
          "heading": "Fair Value Gap (BISI/SIBI) & 50% CE",
          "paragraphs": [
            "BISI/SIBI terbentuk dari celah wick C1 dan C3 saat Displacement. Gunakan 50% CE untuk presisi limit entry serta filter zona Discount/Premium saat terdapat Multi-FVG."
          ]
        }
      ],
      mappingSteps: [
        "Identifikasi 3-candle Displacement dan tandai celah antara High C1–Low C3 (BISI) atau Low C1–High C3 (SIBI).",
        "Tarik garis tengah 50% CE di dalam kotak FVG.",
        "Jika ada Multi-FVG, saring mana yang sejajar dengan zona Discount/Premium Dealing Range atau menyatu dengan OB."
      ],
      decisionTree: [
        {
          "condition": "Muncul dua Bullish FVG dalam satu dorongan naik M15: FVG-1 di 70% range (Premium) dan FVG-2 di 30% range (Discount).",
          "action": "Abaikan FVG-1; fokuskan eksekusi pada **FVG-2 di zona Discount**."
        },
        {
          "condition": "Harga kembali menyentuh kotak BISI lalu candle M5 menutup Body penuh di bawah batas bawah BISI tersebut.",
          "action": "BISI sudah gagal (*Disrespect*) — batalkan rencana Buy dan bersiap mengevaluasi terbentuknya **Bearish iFVG**."
        }
      ],
      failedCase: {
        "title": "Entry Buy di FVG Paling Atas Zona Premium Saat Ada FVG Bersih di Bawah",
        "context": "Trader langsung pasang Buy Limit di BISI pertama tepat di bawah pucuk 80% Dealing Range.",
        "whyFailed": "Harga menembus BISI atas tersebut untuk mengambil diskon di bawah 50% Equilibrium sebelum akhirnya memantul naik dari BISI bawah."
      },
      validRules: [
        "Hanya pilih FVG yang lahir dari Displacement yang mematahkan struktur atau menyapu likuiditas.",
        "Gunakan 50% CE saat kotak FVG terlalu lebar (> $4 di Gold)."
      ],
      invalidRules: [
        "Menandai semua celah kecil di tengah konsolidasi sideways sebagai FVG entry.",
        "Tetap memaksa Buy meski Body candle sudah tutup menembus dasar FVG."
      ],
      xauScenario: {
        "context": "Gold mencetak BISI dengan High C1 `2.644` dan Low C3 `2.650` setelah menyapu Asia Low.",
        "steps": [
          "Tandai titik `50% CE` di `2.647,00`.",
          "Pasang Buy Limit di `2.647,00` dengan SL `2.643,00` dan target kembali ke High sebelumnya `2.660+`."
        ]
      },
      goldenRules: [
        "FVG adalah ruang tunggu yang sangat presisi, selama ia berada di pihak diskon dan didukung arah HTF yang sama."
      ],
      practiceCta: {
        "label": "Latih Deteksi FVG & 50% CE di Backtest",
        "description": "Uji ketepatan membedakan BISI/SIBI valid, 50% CE, dan saringan Multi-FVG di 100 Studi Kasus ICT.",
        "href": "trading-practice/index.html"
      },
      quiz: [
        {
          "question": "Pada pola 3 candle **Bullish FVG (`BISI`)**, celah ketidakseimbangan harga diukur dari titik mana ke titik mana?",
          "options": [
            "Dari Low Candle 1 ke High Candle 3",
            "Dari **High (ujung wick atas) Candle 1** ke **Low (ujung wick bawah) Candle 3**",
            "Dari Open Candle 2 ke Close Candle 2 saja",
            "Dari High hari kemarin ke Low hari ini"
          ],
          "answerIndex": 1,
          "explanation": "Pada BISI (dorongan naik), ruang Imbalance berada di antara puncak (High) Candle 1 dan dasar (Low) Candle 3."
        },
        {
          "question": "Sebuah Bullish FVG `XAU/USD` memiliki batas bawah `2.644,00` dan batas atas `2.648,00`. Di harga berapa garis **`50% Consequent Encroachment (CE)`** berada, dan bagaimana syarat sehatnya?",
          "options": [
            "Di `2.646,00` — wick boleh menyentuh `CE`, tetapi **`Body Close`** harus tetap menghormatinya dan tidak tutup menembus keluar sisi belakang kotak",
            "Di `2.642,00` — body wajib menutup di bawah `2.640,00`",
            "Di `2.648,00` — wick tidak boleh menyentuh kotak sama sekali",
            "Di `2.650,00` — semakin sering ditembus bolak-balik semakin bagus"
          ],
          "answerIndex": 0,
          "explanation": "CE = `(2.644 + 2.648) ÷ 2 = 2.646,00`. FVG yang sehat mempertahankan penutupan body tetap menghormati garis 50% CE."
        },
        {
          "question": "Dalam satu kaki dorongan naik `XAU/USD` dari `2.640` ke `2.652`, muncul 2 Bullish FVG: FVG #1 di `2.648,50–2.650,00` (Premium 75%) dan FVG #2 di `2.643,00–2.645,00` (Discount 33%). Mana prioritas utama trader ICT?",
          "options": [
            "FVG #1 karena paling dekat dengan harga sekarang",
            "Membuka Buy di keduanya dengan lot penuh sekaligus",
            "**FVG #2 (`Discount 33%`)** — karena FVG #1 di area mahal (`Premium`) rawan ditembus sebagai *Inducement* saat harga retracement ke `Discount`",
            "Menunggu sampai kedua FVG ditembus turun lalu baru Buy"
          ],
          "answerIndex": 2,
          "explanation": "Saat Multi-FVG muncul, prioritaskan FVG Fresh di area Discount (untuk Buy) atau Premium (untuk Sell) agar R:R lebih sehat dan terhindar dari jebakan Inducement."
        },
        {
          "question": "Apa risiko terbesar dari **Exhaustion Gap** yang baru terbentuk ketika harga tinggal `$2` lagi menyentuh target akhir `DOL` (`PDH`/`PWH`)?",
          "options": [
            "Spread otomatis berubah menjadi nol",
            "Ruang ekspansi menuju target hampir habis sehingga FVG tersebut sangat rawan langsung ditembus balik akibat profit-taking institusional",
            "FVG tersebut akan bertahan selama 3 minggu",
            "Broker tidak mengizinkan pemasangan Take Profit"
          ],
          "answerIndex": 1,
          "explanation": "Begitu harga mendekati atau menyentuh target DOL akhir, institusi cenderung merealisasikan profit dan membalik arah — bukan memulai ekspansi baru."
        },
        {
          "question": "Mengapa FVG berstatus **FRESH** (belum pernah diuji) jauh lebih diutamakan daripada FVG yang sudah disentuh `2–3` kali di `XAU/USD`?",
          "options": [
            "Karena FVG yang sudah disentuh tidak terlihat di layar HP",
            "Karena pada setiap kunjungan ulang, cadangan order penahan di dalam celah semakin habis termitigasi sehingga probabilitas jebol pada sentuhan berikutnya jauh lebih besar",
            "Karena FVG Fresh otomatis memberi spread $0,00",
            "Karena FVG hanya boleh disentuh pada hari Senin"
          ],
          "answerIndex": 1,
          "explanation": "Order institusi tersisa pada ketidakseimbangan FVG paling padat pada pengujian pertama (Fresh), dan terus menipis setiap kali disentuh ulang."
        }
      ]
    },

    {
      id: "order-block-valid-mean-threshold",
      number: 21,
      levelId: 3,
      bookFormat: true,
      feynmanStyle: true,
      title: "Order Block (OB) Bermutu Tinggi vs Trap OB & 50% Mean Threshold",
      subtitle: "Menyaring mana Order Block asli berprobabilitas tinggi dan mana Trap OB pancingan ritel, lengkap dengan aturan 50% Mean Threshold (MT).",
      readMinutes: 6,
      diagramId: "order-block-mt",
      diagramAfterSection: 1,
      summary: "Tidak semua candle berlawanan warna sebelum harga melesat adalah Order Block yang aman. OB bermutu wajib menyapu likuiditas, diikuti Displacement ber-FVG, dan menjaga titik 50% Mean Threshold-nya.",
      bookSections: [
        {
          "number": "21.1",
          "heading": "Apa Itu Order Block (OB)? Bukan Sembarang Lilin Terakhir!",
          "calloutTop": {
            "tone": "info",
            "kicker": "Pegang Konsep Ini",
            "body": "Banyak orang menandai 5 kotak `OB` di satu chart dan kaget 4 di antaranya jebol! Kenapa? Karena **Order Block sah cuma yang punya `Sweep` + `FVG Displacement`!**"
          },
          "paragraphs": [
            "**Order Block (`OB`) adalah** candle berlawanan arah terakhir (atau serangkaian candle berurutan yang sama warnanya) tempat institusi besar menanam posisi sebelum mendorong harga melesat kencang mematahkan struktur.",
            "Secara gampangnya: saat bank besar mau mendorong `XAU/USD` terbang naik `+$25`, mereka menekan harga turun sebentar (tercetak **candle merah terakhir** = **`Bullish OB`**) untuk menyerap likuiditas penjual, lalu langsung melepas ribuan order beli hingga terbentuk **Displacement + FVG**. Ketika harga nanti turun mengunjungi kembali candle merah terakhir itu, di sanalah mereka menutup sisa order rugi (*mitigasi*) dan kembali melambung!"
          ],
          "media": [
            {
              "src": "images/sketches/bab-21.svg",
              "alt": "Sketsa perbandingan High Probability Order Block (ada Sweep + FVG + 50% MT) vs Trap OB yang langsung dijebol",
              "caption": "Lihat syarat mutlak di sebelah kiri: OB bermutu harus punya bahan bakar Sweep sebelumnya dan meninggalkan FVG setelahnya."
            }
          ]
        },
        {
          "number": "21.2",
          "heading": "3 Filter Wajib Menyaring \"High Probability OB\" vs \"Trap OB\"",
          "paragraphs": [
            "Jangan pernah pasang *Limit Order* di sebuah `OB` sebelum mencentang tiga syarat berikut:",
            "Gabungkan blok `OB` dengan celah `FVG` di depannya agar kamu tidak tertipu memilih candle biasa yang sekadar menjadi umpan ritel (*Trap OB*)."
          ],
          "numbered": [
            "**1. Harus Mengambil Likuiditas (`Sweep`):** Candle pembentuk OB tersebut (atau ekornya) wajib menyapu *Low/High* sebelumnya atau menyentuh area penting `HTF`. OB yang mengambang di udara tanpa menyentuh apa-apa sering menjadi umpan (*Inducement / Trap OB*)!",
            "**2. Wajib Melahirkan `Displacement` & `FVG`:** Persis setelah candle OB itu selesai, candle berikutnya harus meledak kencang meninggalkan celah `FVG` dan mematahkan struktur (`BOS`/`MSS`).",
            "**3. Berada di Zona Tepat (`Discount` / `Premium`):** `Bullish OB` harus terletak di bawah `50%` *Equilibrium* (Discount), dan `Bearish OB` di atas `50%` (Premium)."
          ]
        },
        {
          "number": "21.3",
          "heading": "Body OB vs Wick OB & Aturan `50% Mean Threshold` (`MT`)",
          "paragraphs": [
            "Sering muncul pertanyaan: kalau menggambar kotak `OB` di chart, yang diblok **seluruh candle (termasuk ekor)** atau **Body-nya saja**? Pada `XAU/USD` di `M15/H1`, blok **Body (Open ke Close)** sering lebih akurat apabila ekornya tidak terlalu panjang; jika ekornya pendek, ambil dari `Open` hingga ujung *wick* (atau ukur satu kesatuan).",
            "Nah, titik terpenting di dalam kotak `OB` adalah garis tengah **`50%` Body candle OB** yang disebut **`Mean Threshold (MT)`**. Aturan mainnya tegas: **harga boleh menyentuh bibir `OB` dan masuk sampai `50% MT` lalu memantul** — tetapi jika candle timeframe kerja malah **menutup Body penuh melewati garis `50% MT`** ke dalam, artinya `OB` itu lemah dan berpeluang besar jebol!"
          ],
          "exampleBox": {
            "title": "Contoh Penggunaan Order Block + `50% MT` di `XAU/USD`",
            "rows": [
              {
                "label": "Bentuk Bullish OB H1",
                "detail": "Candle merah terakhir sebelum reli besar menyapu `SSL 2.640`: Body-nya dari Open `2.645,00` ke Close `2.641,00` (titik **`50% MT = 2.643,00`**), diikuti 2 candle hijau besar ber-`FVG`."
              },
              {
                "label": "Rencana Entry Aman",
                "detail": "Pasang Buy Limit di bibir atas **`2.645,00`** atau di **`50% MT 2.643,00`**, dengan SL struktural di bawah ujung ekor `2.639,00` (plus napas `5–10 pips`). Jika H1 tutup Body di bawah `2.643`, siapkan keluar lebih cepat."
              }
            ]
          }
        },
        {
          "number": "21.4",
          "heading": "Jangan Lupa: Satu Order Block Cuma Dipakai Sekali",
          "paragraphs": [
            "Prinsip penting lainnya adalah **Freshness (`Unmitigated OB`)**: pesanan institusi yang tertinggal di `Order Block` umumnya sudah selesai dipenuhi pada kunjungan **pertama** (*first touch*).",
            "Kalau sebuah kotak `OB` sudah disentuh dan memantul dua atau tiga kali sebelumnya, sisa bahan bakarnya sudah jauh berkurang. Lebih aman membidik `OB` segar yang belum pernah disentuh kembali setelah lahir."
          ]
        }
      ],
      keyTakeaways: [
        "Tandai **`OB` yang hanya memiliki 3 syarat lengkap**: baru menyapu likuiditas, diikuti **`Displacement + FVG`**, dan berada di zona **Discount/Premium** yang benar.",
        "OB tanpa FVG atau tanpa sweep sebelumnya adalah **Trap OB (Inducement)** yang sering sengaja ditembus harga.",
        "Tarik garis tengah Body OB (**`50% Mean Threshold / MT`**): reaksi pantulan sehat tidak menutup *Body* melewati batas `50% MT`.",
        "Kombinasi terbaik dalam ICT: **`OB + FVG`** yang tumpang-tindih tepat di zona Discount/Premium."
      ],
      bridgeNext: "Setelah tahu syarat `OB` yang sah, apa yang terjadi kalau ada satu `Order Block` rapi yang **ternyata gagal dan ditembus keras ke arah sebaliknya**? Dalam ICT, OB gagal itu bermutasi menjadi senjata yang lebih kuat lagi: **Breaker Block**, dan jika bertemu `FVG` ia melahirkan setup **ICT Unicorn**. Lanjut ke **Bab 22: Breaker Block, Mitigation Block & ICT Unicorn Model**.",
      conceptBlocks: [
        {
          "heading": "High Probability OB vs Trap OB & Mean Threshold",
          "paragraphs": [
            "OB valid adalah candle berlawanan terakhir sebelum Displacement + FVG setelah menyapu likuiditas atau menyentuh HTF POI. 50% Mean Threshold pada body OB menjadi filter kekuatan dan R:R entry."
          ]
        }
      ],
      mappingSteps: [
        "Cari candle berlawanan warna terakhir yang tepat menyapu High/Low sebelumnya sebelum ledakan Displacement.",
        "Pastikan candle setelah OB tersebut menciptakan FVG bersih dan menembus struktur (BOS/MSS).",
        "Tandai garis 50% Mean Threshold di tengah body OB sebagai titik limit presisi dan filter kekuatan reaksi."
      ],
      decisionTree: [
        {
          "condition": "Ada candle merah kecil di tengah reli yang tidak menyapu low mana pun dan tidak meninggalkan FVG.",
          "action": "**Trap OB (Abaikan)** — kemungkinan besar hanya Inducement yang akan ditembus sebelum OB bawahnya disentuh."
        },
        {
          "condition": "Harga turun menguji Bullish OB lalu H1 menutup Body melewati garis 50% Mean Threshold ke bawah.",
          "action": "Tanda **OB melemah** — hindari menahan posisi BUY melawan arus tersebut."
        }
      ],
      failedCase: {
        "title": "Memasang Buy Limit di Setiap Candle Merah Sebelum Naik",
        "context": "Trader menggambar 4 kotak OB sekaligus dalam satu pergerakan naik tanpa memeriksa keberadaan Sweep atau FVG.",
        "whyFailed": "Tiga kotak pertama hanyalah umpan internal (Trap OB) yang langsung diterobos harga menuju OB paling bawah dekat asal Sweep."
      },
      validRules: [
        "Wajib ada kombinasi Sweep + Displacement FVG untuk mengesahkan OB.",
        "Pantau reaksi Body Close terhadap garis 50% Mean Threshold."
      ],
      invalidRules: [
        "Entry di OB yang masih berada di zona Premium (untuk Buy) atau tanpa FVG.",
        "Menggambar terlalu banyak OB di satu layar hingga bingung sendiri."
      ],
      xauScenario: {
        "context": "Bullish OB H1 di `2.641–2.645` (50% MT `2.643`) lahir tepat setelah menyapu `2.640` dan memicu Displacement naik ke `2.660`.",
        "steps": [
          "Pasang limit order presisi di `2.643–2.645` dengan SL di bawah `2.639` + buffer spread Gold.",
          "Jika H1 close di bawah `2.643`, evaluasi keluar sebelum menyentuh SL penuh."
        ]
      },
      goldenRules: [
        "Order Block tanpa FVG di sebelahnya hanyalah lilin biasa yang sering menjadi pijakan sementara sebelum ditembus ke bawah."
      ],
      practiceCta: {
        "label": "Pantau OB & 50% MT di Chart Gold",
        "description": "Aktifkan layer Order Block di Chart Gold Mapping Cockpit untuk melihat zona OB aktif, garis 50% MT, dan jejak sentuhannya secara langsung.",
        "href": "../mapping/index.html"
      },
      quiz: [
        {
          "question": "Kombinasi syarat manakah yang membedakan **High-Probability Order Block** dari **Trap OB**?",
          "options": [
            "Candle kecil di tengah sesi Asia tanpa FVG dan tanpa pematahan struktur",
            "**Sweep Liquidity / menyentuh POI HTF** + langsung diikuti **Displacement yang mencetak FVG** + **mematahkan struktur (`BOS`/`MSS`)** + masih **FRESH**",
            "Sudah diuji harga sebanyak 4 kali pada hari yang sama",
            "Memiliki tinggi body lebih dari $15 pada timeframe M5"
          ],
          "answerIndex": 1,
          "explanation": "Empat bukti institusional (Sweep/POI + Displacement/FVG + Structural Break + Fresh) menyaring mayoritas Order Block lemah/Inducement."
        },
        {
          "question": "Sebuah candle Bullish Order Block `M15` XAU/USD memiliki `Open = 2.650,00`, `Close = 2.646,00`, dan ujung wick bawah (`Low`) = `2.643,00`. Di harga berapakah garis **`50% Mean Threshold (MT)`** berada?",
          "options": [
            "`2.646,50` (tengah dari Open ke Wick Low)",
            "**`2.648,00`** — yaitu titik tengah `50%` dari **body (`Open` ke `Close`)**: `(2.650 + 2.646) ÷ 2`",
            "`2.644,50` (tengah dari Close ke Wick Low)",
            "`2.652,00` (di atas Open)"
          ],
          "answerIndex": 1,
          "explanation": "Mean Threshold diukur tepat di 50% body (Open ke Close) candle Order Block, bukan termasuk ujung wick."
        },
        {
          "question": "Jika tepat sebelum Displacement naik terdapat **3 candle bearish berurutan** tanpa diselingi candle bullish, bagaimana cara menandai Bullish Order Block yang benar dalam ICT?",
          "options": [
            "Hanya candle bearish paling kecil yang dipakai",
            "Dianggap tidak ada Order Block sama sekali",
            "Keseluruhan **rangkaian 3 candle bearish berurutan** itu dihitung sebagai **satu blok Order Block** dengan batas atas dari `Open` candle bearish pertama",
            "Dibagi menjadi 3 transaksi terpisah secara acak"
          ],
          "answerIndex": 2,
          "explanation": "Dalam ICT, rangkaian candle berlawanan berurutan sebelum Displacement diperlakukan sebagai satu kesatuan blok akumulasi institusi."
        },
        {
          "question": "Apa perbedaan paling mendasar antara **`50% CE`** dan **`50% Mean Threshold (MT)`** dalam metodologi ICT?",
          "options": [
            "Tidak ada perbedaan sama sekali",
            "**`50% CE`** mengukur titik tengah **kotak FVG** (antar-wick), sedangkan **`50% Mean Threshold`** mengukur titik tengah **body (`Open–Close`) Order Block**",
            "`50% MT` hanya dipakai di pasar kripto, sedangkan `50% CE` hanya di saham",
            "`50% MT` dihitung dari High harian ke Low harian"
          ],
          "answerIndex": 1,
          "explanation": "Consequent Encroachment (CE) adalah 50% dari FVG/Wick/Gap, sedangkan Mean Threshold (MT) adalah 50% dari Body Order Block."
        },
        {
          "question": "Apa konsekuensi paling langsung jika sebuah Bullish Order Block ditembus penuh oleh **Body Close** candle bearish jauh melewati `50% Mean Threshold` dan sisi bawahnya?",
          "options": [
            "Bullish OB menjadi dua kali lebih kuat untuk Buy",
            "Bullish OB tersebut **resmi gagal (*Failed OB*)** dan berpotensi berubah kutub menjadi **Bearish Breaker Block (`-BB`)**",
            "Otomatis mengaktifkan Take Profit",
            "Menandakan pasar libur akhir pekan"
          ],
          "answerIndex": 1,
          "explanation": "Penutupan body yang menembus penuh OB menandakan arus order telah berbalik dan membuka skenario Breaker Block."
        }
      ]
    },

    {
      id: "cisd-vs-mss-sinyal-awal",
      number: 23,
      levelId: 3,
      bookFormat: true,
      feynmanStyle: true,
      title: "CISD vs Market Structure Shift (MSS): Dua Tingkat Konfirmasi Pembalikan Arah",
      subtitle: "Membedah perbedaan praktis dua sinyal balik arah ICT: CISD (peringatan dini super cepat di level Open candle) vs MSS (konfirmasi resmi tembus Swing).",
      readMinutes: 6,
      diagramId: "cisd-vs-mss",
      diagramAfterSection: 1,
      summary: "CISD memberi sinyal perubahan niat algoritma lebih cepat lewat penutupan di atas/bawah Open rangkaian candle terakhir, sedangkan MSS mengunci pembalikan arah dengan menjebol Swing signifikan ber-FVG.",
      bookSections: [
        {
          "number": "23.1",
          "heading": "Mengapa Ada Dua Sinyal Balik Arah (`CISD` & `MSS`)?",
          "calloutTop": {
            "tone": "info",
            "kicker": "Pegang Konsep Ini",
            "body": "**`CISD`** = bel tanda mobil baru saja **pindah gigi mundur**. **`MSS`** = mobil sudah benar-benar **berputar balik** melewati garis batas!"
          },
          "paragraphs": [
            "**CISD dan MSS adalah** dua tingkatan sinyal perubahan arah di ICT: **`CISD`** memberi peringatan cepat saat penutupan candle melewati Open deretan candle terakhir, sedangkan **`MSS`** mengonfirmasi patahnya ayunan *Swing* resmi dengan FVG.",
            "Karena itulah trader ICT memakai dua tingkat pembacaan pembalikan arah: **CISD (`Change in State of Delivery`)** sebagai sinyal **awal/agresif** di titik pembukaan deretan candle, dan **MSS (`Market Structure Shift`)** sebagai konfirmasi **resmi/aman** setelah ayunan swing patah ber-`FVG`."
          ],
          "media": [
            {
              "src": "images/sketches/bab-23.svg",
              "alt": "Sketsa perbandingan posisi pemicu CISD (menutup melewati Open deretan candle dorong) vs MSS (menjebol Swing High/Low)",
              "caption": "Amati letaknya: CISD terjadi tepat di pangkal candle pembuat puncak/lembah setelah sweep, sedangkan MSS terjadi lebih jauh saat Swing terakhir ditembus."
            }
          ]
        },
        {
          "number": "23.2",
          "heading": "Cara Membaca CISD dengan Benar di Chart (`M5` / `M15`)",
          "paragraphs": [
            "Banyak orang mengira `CISD` itu rumit — padahal cara menggambarnya cuma satu garis horizontal sederhana:",
            "Pastikan selalu menunggu candle menutup di atas atau di bawah harga pembukaan rangkaian lilin pendorong — jangan pernah membaca `CISD` sebelum candle selesai tutup."
          ],
          "bullets": [
            "**Bearish CISD (Sinyal Awal Turun):** Setelah harga menyapu `BSL/PDH`, tarik garis di harga **OPEN candle hijau pertama** dari deretan candle naik terakhir pembentuk puncak. Begitu ada candle merah yang **menutup Body di bawah garis Open itu**, lahirlah **`Bearish CISD`**!",
            "**Bullish CISD (Sinyal Awal Naik):** Setelah menyapu `SSL/PDL`, tarik garis di harga **OPEN candle merah pertama** dari rangkaian candle turun terakhir pembentuk lembah. Begitu candle hijau **menutup Body di atas garis Open itu**, lahirlah **`Bullish CISD`**!",
            "**Catatan Penting Anti-Tipuan:** Jangan pakai `CISD` di tengah udara kosong! `CISD` **HANYA** berlaku tepat setelah harga menyentuh zona penting (`PDH/PDL`, `HTF FVG/OB`) atau menyapu likuiditas di jam Killzone!"
          ]
        },
        {
          "number": "23.3",
          "heading": "Membandingkan CISD vs MSS — Mana yang Harus Kamu Pilih?",
          "paragraphs": [
            "Pilih salah satu sesuai tingkat pengalamanmu sekarang:"
          ],
          "table": {
            "caption": "Perbandingan Kecepatan vs Keamanan: CISD vs MSS",
            "headers": [
              "Aspek",
              "CISD (Sinyal Awal)",
              "MSS (Konfirmasi Standar)"
            ],
            "rows": [
              [
                "**Letak Pemicu**",
                "Body Close melewati **Open rangkaian candle** pembentuk ekstrem",
                "Body Close melewati **Swing High/Low** signifikan + ada **`FVG`**"
              ],
              [
                "**Kelebihan**",
                "Entry lebih cepat dengan Stop Loss sangat hemat (`$3–$4`)",
                "Akurasi jauh lebih tinggi & tersaring dari riak tipuan kecil"
              ],
              [
                "**Risiko Utama**",
                "Rawan *false trigger* jika dilakukan melawan bias HTF",
                "Kadang harga sudah bergerak cepat tanpa memberi retrace jauh"
              ],
              [
                "**Rekomendasi**",
                "Untuk lanjutan yang sudah kuat membaca konteks HTF & SMT",
                "**Wajib untuk pemula** & pengguna model ICT 2022"
              ]
            ]
          },
          "exampleBox": {
            "title": "Urutan Ideal Menggabungkan Keduanya di Gold",
            "rows": [
              {
                "label": "1. Sweep + CISD",
                "detail": "Jam `15:15 WITA / 14:15 WIB` Gold menyapu `Asia High 2.656`, lalu 2 candle turun menutup di bawah Open hijau `2.653` → **`CISD` menyala** (siaga!)."
              },
              {
                "label": "2. MSS + FVG Entry",
                "detail": "Tekanan turun berlanjut menjebol `Swing Low 2.650` dan meninggalkan `Bearish FVG 2.651–2.653` → **`MSS` sah!** Pasang Sell Limit di `2.652` menuju `Asia Low 2.640`."
              }
            ]
          }
        },
        {
          "number": "23.4",
          "heading": "Kapan Tetap Tunggu MSS Meski CISD Sudah Muncul?",
          "paragraphs": [
            "Jika kamu baru masuk di pasar yang baru saja menyapu level internal kecil tanpa adanya `SMT Divergence` atau tanpa dukungan arah `H4`, menahan tangan sampai **`MSS + FVG`** benar-benar tercetak adalah langkah paling bijak.",
            "Sebaliknya, saat `Daily Bias` mendukung penuh, harga baru menyapu `PDH/PDL` di jam **NY Open (`20:30 WITA / 19:30 WIB`)**, lalu muncul **`CISD`** tajam disertai `iFVG`, konfirmasi dini itu sudah sangat layak disiapkan."
          ]
        }
      ],
      keyTakeaways: [
        "**`CISD`** terjadi saat candle menutup melewati harga **OPEN** rangkaian candle pendorong terakhir pasca-sweep (sinyal dini cepat).",
        "**`MSS`** terjadi saat candle ber-Displacement menjebol **Swing High/Low** yang valid sekaligus membuka **`FVG`** (konfirmasi kokoh).",
        "**Aturan Mutlak:** baik `CISD` maupun `MSS` wajib didahului oleh **Sweep likuiditas atau sentuhan HTF POI** — bukan di tengah ruang hampa.",
        "Untuk konsistensi 100 sample awal, gunakan **`MSS + FVG`**; gunakan `CISD` sebagai alarm siaga lebih awal."
      ],
      bridgeNext: "Kamu sekarang pegang dua pelatuk konfirmasi balik arah. Masalah terakhir sebelum merakit semuanya jadi satu strategi entry adalah: **di harga mana letak entry yang terlalu mahal dan mana yang diskon?** Jawabannya ada di **Bab 24: Premium, Discount, Equilibrium (50%), OTE & Hierarki PD Array**.",
      conceptBlocks: [
        {
          "heading": "CISD vs Market Structure Shift (MSS)",
          "paragraphs": [
            "CISD mengonfirmasi pergeseran algoritma lebih cepat saat Body Close melewati Open deretan candle terakhir pasca-sweep, sedangkan MSS mengonfirmasi pembalikan struktur dengan menembus Swing signifikan disertai FVG."
          ]
        }
      ],
      mappingSteps: [
        "Tunggu harga menyapu BSL/SSL kunci atau menyentuh HTF POI lebih dulu.",
        "Tandailah harga Open deretan candle terakhir untuk membaca potensi CISD dini.",
        "Konfirmasi penuh lewat MSS (penembusan Swing High/Low internal disertai FVG) sebagai tempat menaruh limit order."
      ],
      decisionTree: [
        {
          "condition": "Muncul penutupan melewati Open candle di M5 tapi harga sama sekali belum menyapu High/Low maupun menyentuh POI HTF.",
          "action": "**Bukan CISD valid** — abaikan sinyal tersebut untuk menghindari overtrade."
        },
        {
          "condition": "Setelah menyapu Asia Low di NY Open, muncul Bullish CISD diikuti tembusnya Swing High M5 ber-FVG (MSS).",
          "action": "**Sinyal selaras sempurna** — pasang Buy Limit pada FVG tersebut di zona Discount."
        }
      ],
      failedCase: {
        "title": "Mengambil Setiap Pergantian Warna Candle di M1/M5 Sebagai CISD",
        "context": "Trader masuk counter-trend setiap kali satu candle merah menutup di bawah Open candle hijau sebelumnya di tengah tren naik kuat.",
        "whyFailed": "CISD di luar lokasi sweep likuiditas atau melawan bias H4 hanyalah pullback kecil sebelum tren utama melibas balik."
      },
      validRules: [
        "Wajib didahului Sweep atau sentuhan POI HTF pada sesi Killzone.",
        "Gunakan MSS + FVG sebagai filter standar sebelum entry jika masih membangun 100 sample."
      ],
      invalidRules: [
        "Memakai CISD di tengah range tanpa konteks likuiditas.",
        "Melawan H4 kuat hanya berbekal satu CISD kecil di M1."
      ],
      xauScenario: {
        "context": "Sweep BSL Asia High di `2.656`, rangkaian hijau dimulai dari Open `2.653`, Swing Low internal di `2.650`.",
        "steps": [
          "Pantau `2.653` sebagai alarm `CISD` dini.",
          "Konfirmasi `MSS` begitu candle menutup di bawah `2.650` ber-FVG, lalu pasang Sell Limit di retest FVG `2.652`."
        ]
      },
      goldenRules: [
        "CISD adalah alarm bersiap; MSS disertai FVG adalah izin resmi untuk menarik pelatuk."
      ],
      practiceCta: {
        "label": "Latih Bedakan CISD vs MSS di 100 Kasus",
        "description": "Buka Latihan 100 Kasus pilar Market Structure untuk melatih ketepatan membaca CISD dan MSS pada chart Gold.",
        "href": "trading-practice/index.html"
      },
      quiz: [
        {
          "question": "Secara mekanis, titik harga manakah yang harus ditembus oleh **`Body Close`** agar **`Bullish CISD`** sah terkonfirmasi setelah harga menyapu `PDL`?",
          "options": [
            "Ujung wick bawah candle paling rendah",
            "**Harga `Open`** dari candle turun (*down-close*) **pertama** pada rangkaian candle bearish terakhir yang mendorong sweep `PDL`",
            "Harga penutupan pekan lalu",
            "Titik tertinggi sesi Asia 3 hari yang lalu"
          ],
          "answerIndex": 1,
          "explanation": "Bullish CISD sah ketika Body Close candle bullish ditutup di atas harga Open candle pertama dari rangkaian candle bearish terakhir yang melakukan sweep."
        },
        {
          "question": "Apa perbedaan kecepatan dan tingkat validasi utama antara **`CISD`** dan **`MSS`**?",
          "options": [
            "MSS selalu muncul lebih dulu daripada CISD",
            "**`CISD`** muncul lebih awal karena mengukur penutupan melewati `Open` rangkaian candle (bagus saat Swing jauh `$8–$12`), sedangkan **`MSS`** lebih lambat namun validasinya lebih ketat karena mematahkan `Swing` dengan `Displacement + FVG`",
            "CISD cukup memakai wick sedangkan MSS tidak perlu candle close",
            "Keduanya hanya berlaku pada timeframe Bulanan"
          ],
          "answerIndex": 1,
          "explanation": "CISD mendeteksi perubahan kendali pengiriman pada level candle lebih awal; MSS mengonfirmasi pematahan struktur pada level swing."
        },
        {
          "question": "Harga menyapu `PDL 2.638,00` dengan 2 candle bearish (`Open` awal `2.641,50`), lalu candle bullish `M5` sempat menyentuh `2.643,00` tetapi **ditutup (`Close`) di `2.640,80`**. Apakah `Bullish CISD` sudah valid?",
          "options": [
            "Sudah valid karena wick-nya sempat naik ke `2.643,00`",
            "**Belum valid** — karena `CISD` mensyaratkan **`Body Close`** di atas `2.641,50`, bukan sekadar tusukan wick",
            "Sudah valid dan langsung pasang lot 2× lipat",
            "Otomatis berubah menjadi Bearish MSS"
          ],
          "answerIndex": 1,
          "explanation": "Sama seperti BOS dan MSS, CISD mewajibkan Body Close melewati garis Open, bukan sekadar ekor candle."
        },
        {
          "question": "Untuk trader yang sedang membangun konsistensi pada `30–50` transaksi pertamanya (atau saat setup *counter-trend*), standar konfirmasi pembalikan mana yang paling aman digunakan?",
          "options": [
            "Masuk sebelum candle selesai tutup",
            "Menjadikan **`Sweep + MSS + Displacement + FVG`** penuh sebagai standar wajib sebelum memakai `CISD` dini secara mandiri",
            "Menggunakan `CISD` di tengah konsolidasi Asia tanpa melihat HTF",
            "Mengabaikan struktur dan menebak puncak atau dasar"
          ],
          "answerIndex": 1,
          "explanation": "MSS disertai Displacement dan FVG pasca-sweep memberikan validasi struktur paling jelas dan menekan risiko sinyal palsu."
        },
        {
          "question": "Mengapa kemunculan **`Bullish CISD`** di dasar sweep `PDL` juga berguna bagi pemetaan **Order Block**?",
          "options": [
            "Karena CISD menghapus semua Order Block di grafik",
            "Karena rangkaian candle turun yang `Open`-nya baru ditembus oleh `Bullish CISD` itulah yang otomatis tervalidasi menjadi **kandidat `Bullish Order Block`** di dasar sweep",
            "Karena Order Block hanya boleh digambar pada hari Minggu",
            "Karena CISD otomatis mengganti spread menjadi nol"
          ],
          "answerIndex": 1,
          "explanation": "Rangkaian candle lawan terakhir yang mengantar sweep sebelum ditembus oleh CISD merupakan blok akumulasi asal (Order Block) bila diikuti Displacement."
        }
      ]
    },

    {
      id: "premium-discount-equilibrium",
      number: 24,
      levelId: 3,
      bookFormat: true,
      feynmanStyle: true,
      title: "Premium, Discount, Equilibrium (50%), OTE (62%–79%) & Hierarki PD Array",
      subtitle: "Mengerti hukum harga mahal vs murah (garis 50% Equilibrium), zona emas OTE (Fibonacci 62%–79%), dan cara mengurutkan prioritas PD Array.",
      readMinutes: 6,
      diagramId: "premium-discount-ote",
      diagramAfterSection: 1,
      summary: "Aturan dasar perdagangan: beli di harga murah (Discount < 50% dan OTE 62%–79%) dan jual di harga mahal (Premium > 50%). Mengikuti hierarki PD Array mencegahmu terjebak memilih zona lemah.",
      bookSections: [
        {
          "number": "24.1",
          "heading": "Hukum Pedagang Cerdas: Jangan Beli Di Atas Garis 50%!",
          "calloutTop": {
            "tone": "info",
            "kicker": "Aturan Emas Harga Adil",
            "body": "Tidak ada pedagang emas waras yang membeli saat harga lagi paling mahal! Di chart, batas mahal vs murah dipisahkan persis oleh garis **`50% Equilibrium`**."
          },
          "paragraphs": [
            "**Premium dan Discount adalah** pembagian satu rentang ayunan harga (**Dealing Range**, dari Swing Low ke Swing High terbaru) menggunakan garis tengah **`50%` (`Equilibrium`)** untuk menentukan apakah harga sekarang lagi kemahalan atau sudah diskon.",
            "Caranya mudah: tarik alat **Fibonacci Retracement** (setting level `0`, `0.5`, `0.62`, `0.705`, `0.79`, `1`) dari pangkal ayunan ke ujung ayunan. Jika tren naik (`Bullish`), area **di bawah garis `50%`** disebut **`Discount Zone`** (Area Diskon — **HANYA cari `BUY` di sini!**). Sebaliknya jika tren turun (`Bearish`), area **di atas garis `50%`** disebut **`Premium Zone`** (Area Mahal — **HANYA cari `SELL` di sini!**)."
          ],
          "media": [
            {
              "src": "images/sketches/bab-24.svg",
              "alt": "Sketsa pembagian kotak Premium (>50%), Equilibrium (50%), Discount (<50%), zona emas OTE 62%-79%, dan hierarki PD Array",
              "caption": "Tarik Fibonacci dari Low ke High (Bullish): tunggu harga turun menembus garis 50% masuk ke kotak hijau sebelum membeli!"
            }
          ]
        },
        {
          "number": "24.2",
          "heading": "Zona Emas `OTE` (`62% – 79%`) — Di Mana R:R Terbaik Bersembunyi",
          "paragraphs": [
            "Di dalam area *Discount* (atau *Premium*), ada satu kantong favorit trader ICT yang disebut **`OTE` (`Optimal Trade Entry`)**, yakni rentang Fibonacci **`62%` sampai `79%`** dengan titik tengah manis di **`70,5%` (`0.705`)**.",
            "Mengapa angka `62%–79%` sangat kuat di Gold (`XAU/USD`)? Karena di kisaran koreksi itulah sebagian besar pembeli FOMO yang masuk di atas `50%` tersapu rasa paniknya, sementara Stop Loss strukturalmu di titik `100%` (*Swing Low*) sudah **sangat dekat** sehingga potensi `R:R` langsung melompat menjadi `1:3` hingga `1:5`!",
            "Titik `70,5%` di tengah OTE tidak wajib selalu disentuh persis; anggap rentang `62%–79%` sebagai sabuk pengaman untuk menampung kotak `FVG` atau `OB` terbaikmu."
          ]
        },
        {
          "number": "24.3",
          "heading": "Hierarki PD Array: Kalau Ada Banyak Kotak, Mana yang Dipilih Duluan?",
          "paragraphs": [
            "Istilah **`PD Array` (`Premium/Discount Array`)** adalah nama kumpulan semua alat zona entry yang sudah kita pelajari (`FVG`, `iFVG`, `Order Block`, `Breaker Block`, `Mitigation`). Jika di dalam zona *Discount/OTE* terdapat beberapa kotak sekaligus, ikuti **urutan kekuatan** berikut dari yang terkuat:"
          ],
          "numbered": [
            "**Prioritas 1 — `Breaker Block + FVG` (`Unicorn`) & `Old High/Low` di `OTE`:** Pertemuan dua pijakan sekaligus di zona `62%–79%` punya tingkat pantulan paling tinggi.",
            "**Prioritas 2 — `Clean FVG` (`BISI/SIBI`) / `iFVG` di bawah/atas `50%`:** Celah ketidakseimbangan bersih yang lahir dari *Displacement*.",
            "**Prioritas 3 — `Order Block` (`50% Mean Threshold`) / `Mitigation Block`:** Pijakan candle institusi terakhir yang sebelumnya menyapu likuiditas."
          ],
          "exampleBox": {
            "title": "Contoh Aplikasi `Fibonacci OTE` pada Reli Gold `2.630 → 2.660`",
            "rows": [
              {
                "label": "Penarikan Fibo",
                "detail": "Tarik dari Swing Low `2.630` ke Swing High `2.660` (rentang `$30`). Garis **`50% Equilibrium = 2.645,00`**."
              },
              {
                "label": "Zona Tunggu BUY",
                "detail": "Zona **OTE (`62%–79%`)** jatuh pada **`2.636,30 – 2.641,40`** (`70,5% = 2.638,85`). Jika ada `Bullish FVG` atau `OB` tepat di angka `2.638–2.641`, itulah titik BUY dengan R:R jauh lebih baik ketimbang membeli di `2.652`!"
              }
            ]
          }
        },
        {
          "number": "24.4",
          "heading": "Menyamakan Skala Premium/Discount HTF dan LTF",
          "paragraphs": [
            "Selalu perhatikan skala Dealing Range-nya: bisa saja di `M5` harga terlihat berada di zona *Discount* `30%`, padahal kalau kamu zoom out ke `H4`, posisinya masih berada di atas `80%` (*Premium* H4) tepat di bawah puncak `PDH`!",
            "Biasakan menarik kotak **Premium/Discount** di `H1/H4` terlebih dahulu sebagai patokan utama, baru kemudian memperhalusnya memakai Fibonacci **`OTE 62%–79%`** saat mencari titik masuk presisi di `M15/M5`."
          ]
        }
      ],
      keyTakeaways: [
        "Gunakan garis **`50% Equilibrium`** untuk menyaring entry: **BUY hanya di zona Discount (`< 50%`)**, **SELL hanya di zona Premium (`> 50%`)**.",
        "Kantong terbaik untuk R:R tinggi adalah **OTE (`62%–79%` dengan sweet spot `70,5%`)** ketika bertemu `FVG` atau `OB`.",
        "FVG/OB yang paling rapi sekalipun di sisi salah (misal *Bullish FVG* yang berada di zona mahal *Premium*) wajib dilewati atau jadi pijakan terakhir.",
        "Susun prioritas berdasarkan **Hierarki PD Array**: pilih area di mana `Breaker/OB` bertemu `FVG` tepat di dalam zona OTE."
      ],
      bridgeNext: "Seluruh mesin komponen **Bagian IV (Bab 18–24)** sudah di tangan: `Displacement`, `FVG + 50% CE`, `iFVG`, `Order Block + MT`, `Breaker & Unicorn`, `CISD vs MSS`, dan `Discount/OTE`. Di **Bagian V (Bab 25)** kita mulai merakit semuanya ke dalam satu meja eksekusi paling terkenal di dunia: **Model Entry Utama (ICT 2022 Model)**!",
      conceptBlocks: [
        {
          "heading": "Premium, Discount, OTE & Hierarki PD Array",
          "paragraphs": [
            "Dealing Range dibagi oleh 50% Equilibrium menjadi zona Discount (<50% untuk Buy) dan Premium (>50% untuk Sell). Zona OTE (62%–79%, sweet spot 70,5%) dan pertemuan PD Array memberikan presisi R:R tertinggi."
          ]
        }
      ],
      mappingSteps: [
        "Tarik Fibonacci (0 – 0.5 – 0.62 – 0.705 – 0.79 – 1) pada Dealing Range aktif H1/M15.",
        "Tandai garis 50% Equilibrium sebagai batas penyaring anti-beli mahal dan anti-jual murah.",
        "Cari PD Array terbaik (FVG/OB/Breaker) yang berada tepat di zona Discount/OTE (Buy) atau Premium/OTE (Sell)."
      ],
      decisionTree: [
        {
          "condition": "Ada Bullish FVG M5 rapi, tetapi setelah ditarik Fibonacci letaknya masih di posisi 30% atas (zona Premium).",
          "action": "**Tahan dan Lewatkan** — tunggu koreksi menembus ke bawah 50% Equilibrium untuk mendapat harga diskon aman."
        },
        {
          "condition": "Di dalam zona OTE 70,5% terdapat kombinasi Bullish FVG yang beririsan dengan Order Block H1.",
          "action": "**Setup A+ (`Confluence`)** — siapkan eksekusi begitu LTF menunjukkan konfirmasi balik arah."
        }
      ],
      failedCase: {
        "title": "Membeli FVG Bullish di Zona Premium (Di Atas 50%)",
        "context": "Pada reli 2.630 → 2.660, trader langsung Buy di FVG kecil 2.654 hanya karena takut harga langsung lari.",
        "whyFailed": "Harga turun menembus 2.654 menuju OTE Discount di 2.639, membuat SL trader di 2.649 tersapu sebelum harga benar-benar naik."
      },
      validRules: [
        "Selalu tarik 50% Equilibrium sebelum memutuskan lokasi Limit Order.",
        "Prioritaskan pertemuan PD Array di dalam rentang OTE 62%–79%."
      ],
      invalidRules: [
        "Buy di zona Premium (> 50%) atau Sell di zona Discount (< 50%).",
        "Menganggap angka Fibonacci OTE bekerja tanpa adanya FVG/OB/Sweep yang mendukung."
      ],
      xauScenario: {
        "context": "Kaki kenaikan H1 dari 2.630 ke 2.660 (`50%` di `2.645`), dengan `Bullish FVG` di `2.638–2.642`.",
        "steps": [
          "Konfirmasi FVG berada di dalam zona OTE Discount (`2.636–2.641`).",
          "Tunggu harga masuk ke `2.639–2.641` lalu cari MSS M5 untuk Buy menuju `2.660+`."
        ]
      },
      goldenRules: [
        "Jangan pernah membeli barang di atas harga rata-ratanya (50%) — bersabarlah menunggu pasar menawarkan diskonnya kepadamu."
      ],
      practiceCta: {
        "label": "Cek Posisi Premium/Discount Live di Mapping",
        "description": "Lihat persentase Dealing Range live dan prioritas zona BB/iFVG/OB/FVG di Mapping Cockpit Amy FX Pro.",
        "href": "../mapping/index.html"
      },
      quiz: [
        {
          "question": "XAU/USD mencetak gelombang Displacement naik dari `2.600,00` ke `2.640,00`. Di area harga berapakah Anda boleh mencari PD Array (`FVG`/`OB`) untuk **BUY**, dan mengapa area `2.620,00` (`50%`) sebaiknya dihindari?",
          "options": [
            "Di atas `2.630,00` (Premium) agar dekat dengan puncak",
            "**Di bawah `2.620,00` (`Zona Discount < 50%`)** — area `2.620,00` adalah *Equilibrium* di mana jarak SL ke `2.600` sama dengan jarak TP ke `2.640` sehingga `R:R` mentok di **`1 : 1`**",
            "Tepat di puncak `2.640,00`",
            "Di mana saja asalkan muncul candle bullish"
          ],
          "answerIndex": 1,
          "explanation": "Titik 50% Equilibrium berada di 2.620,00; seluruh area di bawah 2.620,00 adalah Discount yang memberi R:R jauh lebih sehat daripada entry di tengah Equilibrium."
        },
        {
          "question": "Berapakah rentang persentase resmi **Sabuk Optimal Trade Entry (`OTE`)** beserta titik *sweet spot*-nya dalam metodologi ICT?",
          "options": [
            "`10% – 25%` (titik tengah `15%`)",
            "**`61,8% – 78,6%`** dengan titik tengah **`70,5%`**",
            "`45% – 55%` saja",
            "`90% – 100%`"
          ],
          "answerIndex": 1,
          "explanation": "Sabuk OTE terletak pada koreksi mendalam 61,8% hingga 78,6% dengan titik tengah 70,5%."
        },
        {
          "question": "Menurut **Hierarki PD Array (`PD Array Matrix`)** yang juga digunakan di Mapping Cockpit Amy FX Pro, manakah urutan kekuatan yang benar dari terkuat ke standar?",
          "options": [
            "Mitigation Block > FVG Tunggal > ICT Unicorn",
            "**`ICT Unicorn (BB + FVG) > Breaker Block > iFVG > Order Block + FVG > FVG Fresh > Mitigation Block`**",
            "Semua PD Array kekuatannya sama persis sehingga bisa dipilih acak",
            "Indikator osilator > Breaker Block > Order Block"
          ],
          "answerIndex": 1,
          "explanation": "Konfluensi ganda Unicorn (BB+FVG) dan zona balik kutub (Breaker & iFVG) menempati peringkat hierarki teratas dibanding zona tunggal maupun Mitigation Block tanpa sweep."
        },
        {
          "question": "Harga `XAU/USD` menyentuh tepat garis `70,5%` OTE, tetapi di sekitar titik tersebut **tidak ada `FVG`, `Order Block`, ataupun `Breaker Block`**. Apa tindakan yang benar?",
          "options": [
            "Langsung Market Order karena `70,5%` pasti memantul 100%",
            "**Tidak langsung entry** — karena `OTE` hanyalah filter lokasi Discount/Premium; tetap wajib ada **PD Array valid** dan konfirmasi struktur",
            "Menggandakan ukuran lot agar cepat balik modal",
            "Memindahkan Fibonacci ke candle acak agar cocok"
          ],
          "answerIndex": 1,
          "explanation": "Fibonacci OTE adalah alat ukur lokasi, bukan pemicu entry tunggal tanpa kehadiran PD Array institusional."
        },
        {
          "question": "Pada Dealing Range naik dari `2.640,00` (`1`) ke `2.660,00` (`0`), di harga berapakah titik tengah **`70,5%` OTE** berada?",
          "options": [
            "`2.650,00`",
            "**`2.645,90`** (`2.660,00 - (70,5% × $20,00) = 2.660,00 - $14,10`)",
            "`2.654,10`",
            "`2.641,00`"
          ],
          "answerIndex": 1,
          "explanation": "Rentang $20,00 × 0,705 = $14,10 retracement dari puncak 2.660,00, menghasilkan level tepat di 2.645,90."
        }
      ]
    },

    {
      id: "model-sweep-mss-fvg",
      number: 25,
      levelId: 4,
      bookFormat: true,
      feynmanStyle: true,
      title: "Model Entry Utama (ICT 2022): Merakit Sweep → MSS/CISD → FVG/OB dari Nol",
      subtitle: "Merakit satu alur utuh langkah demi langkah: Bias & Killzone → Sweep Likuiditas → Displacement MSS → Entry Retest FVG/OB menuju DOL.",
      readMinutes: 6,
      diagramId: "model-sweep-fvg",
      diagramAfterSection: 1,
      summary: "ICT 2022 Model menyatukan waktu, likuiditas, struktur, dan FVG menjadi satu urutan logis 4 langkah: Sweep level kunci → Displacement & MSS di M5 → Retest FVG di Discount/Premium → Target DOL.",
      bookSections: [
        {
          "number": "25.1",
          "heading": "Empat Langkah Cetak Biru Model ICT 2022",
          "calloutTop": {
            "tone": "info",
            "kicker": "Pegang Konsep Ini",
            "body": "Berhenti mencari potongan terpisah! **ICT 2022 Model** hanyalah urutan 4 tahap yang tidak boleh dibolak-balik: **`Bias/Waktu → Sweep → MSS + FVG → Retest Entry`**."
          },
          "paragraphs": [
            "**ICT 2022 Entry Model adalah** kerangka eksekusi standar paling populer yang menggabungkan konteks likuiditas timeframe besar dengan pemicu struktur presisi di `M5/M1` dalam satu skrip yang bisa diulang setiap hari.",
            "Jika keempat bahan ini tidak muncul berurutan di depan matamu, kamu tidak punya transaksi hari itu — cukup tutup laptop dan simpan modalmu untuk esok hari!"
          ],
          "media": [
            {
              "src": "images/sketches/bab-25.svg",
              "alt": "Sketsa alur 4 langkah ICT 2022 Model: Prasyarat HTF/Killzone -> Sweep -> MSS + Displacement FVG -> Entry Retest ke Target DOL",
              "caption": "Jangan pernah melompati urutan: tanpa Sweep di langkah 1, MSS dan FVG di langkah 2–3 kehilangan bahan bakarnya."
            }
          ]
        },
        {
          "number": "25.2",
          "heading": "Checklist Lengkap Langkah 1 s.d. Langkah 4 (Anti Terbalik)",
          "paragraphs": [
            "Ikuti urutannya persis seperti koki mengikuti resep masakan:",
            "Selalu cek kalender ekonomi 30 menit sebelumnya agar `Sweep` dan `MSS` yang kamu lihat bukan berasal dari gejolak whip-saw berita merah USD."
          ],
          "numbered": [
            "**Prasyarat — Peta HTF & Jam Killzone:** Pastikan `Daily/H4` Bias dan target `DOL` sudah jelas di chart, serta kamu sedang duduk di dalam jam **London (`15:00–18:00 WITA / 14:00–17:00 WIB`)** atau **NY AM (`20:00–23:00 WITA / 19:00–22:00 WIB`)**.",
            "**Langkah 1 — `Liquidity Sweep`:** Harga harus menyentuh dan menyapu level kunci (`PDH/PDL`, `Asia High/Low`, atau `FVG H1/H4` utama) terlebih dahulu.",
            "**Langkah 2 — `Displacement + MSS`:** Turun ke `M5/M1`, lalu tunggu dorongan cepat balik arah dengan *Body* tebal yang menembus ayunan *Swing High/Low* internal sekaligus membuka celah **`FVG`** bersih.",
            "**Langkah 3 & 4 — `Entry di Retest FVG/OB (< 50%)` + SL/TP:** Tarik Fibonacci dari titik ekstrem sweep ke puncak/dasar baru — pasang *Limit Order* hanya di `FVG/OB` yang berada di zona **Discount** (Buy) atau **Premium** (Sell), dengan **SL di luar ekstrem sweep + napas `5–10 pips`** dan targetkan likuiditas seberang (`R:R >= 1:2`)."
          ]
        },
        {
          "number": "25.3",
          "heading": "Studi Kasus Lengkap `XAU/USD` di Sesi New York (`20:40 WITA / 19:40 WIB`)",
          "paragraphs": [
            "Lihat bagaimana keempat langkah ini menyatu mulus dalam satu perdagangan nyata:"
          ],
          "exampleBox": {
            "title": "Eksekusi Model ICT 2022 — Skenario BUY Gold",
            "rows": [
              {
                "label": "Prasyarat & Sweep",
                "detail": "Bias H4 **Bullish** menuju `PDH 2.670`. Pukul `20:40 WITA / 19:40 WIB` (`NY AM Killzone`), Gold turun menyapu `Asia Low 2.646` sampai `2.643,50`."
              },
              {
                "label": "MSS + FVG (M5)",
                "detail": "Harga memantul cepat menembus `Swing High M5 2.649,00` dengan Body hijau tebal dan meninggalkan `Bullish FVG` di **`2.646,50–2.648,50`** (berada di zona Discount di bawah `50%`)."
              },
              {
                "label": "Order & Manajemen",
                "detail": "`Buy Limit` di **`2.647,50`**, **`SL = 2.642,50`** (`$5` / `50 pips`, sudah termasuk buffer `10 pips` di bawah `2.643,50`). **`TP1 = 2.656,00`** (`+1,7R`), **`TP2 = 2.670,00`** (`+4,5R`)."
              }
            ]
          },
          "callout": {
            "tone": "warn",
            "title": "Kapan Pending Limit Wajib Dibatalkan?",
            "body": "Kalau harga terlanjur langsung terbang menembus target `TP1 / High` utama sebelum menjemput `Buy Limit` kamu di `FVG`, **HAPUS LIMIT ORDER-NYA!** Setup sudah selesai tanpa kita — jangan biarkan limit basi tersambar saat harga balik turun nanti."
          }
        },
        {
          "number": "25.4",
          "heading": "Apa yang Dilakukan Kalau Sweep Tidak Kunjung Muncul?",
          "paragraphs": [
            "Kadang kamu sudah duduk manis di sesi London atau NY selama dua jam, tapi harga cuma diam di tengah kotak tanpa menyapu `Asia High` ataupun `Asia Low`. Jangan merasa rugi waktu lalu memaksa mencari pola kecil yang tidak jelas!",
            "Dalam `ICT 2022 Model`, **tidak munculnya Sweep** berarti **tidak ada bahan bakar** — dan tidak ada entry yang boleh ditekan. Simpan kesabaranmu untuk sesi berikutnya."
          ]
        }
      ],
      keyTakeaways: [
        "Rangkaian wajib **ICT 2022 Model**: `Killzone + HTF Bias` → **`Sweep`** → **`Displacement + MSS`** → **Retest `FVG/OB` di Discount/Premium**.",
        "Jangan pernah melangkah ke `MSS` atau `FVG` jika di awalnya belum ada **Sweep likuiditas** atau sentuhan `HTF POI`.",
        "Selalu pastikan lokasi `FVG` berada di sisi **Discount/OTE** (untuk Buy) atau **Premium/OTE** (untuk Sell).",
        "Jika target `TP1` sudah tersentuh duluan sebelum limit kamu terjemput, **batalkan pending order segera**."
      ],
      bridgeNext: "ICT 2022 Model adalah senjata utama yang paling stabil untuk dibangun menjadi 100 sample. Namun bagaimana bila pasar bergerak terlalu cepat dan tidak mau memberi retracement ke `FVG` klasik? Kenali 3 senjata cadangan presisi di **Bab 26: Model Alternatif (`iFVG`, `Unicorn` & `Turtle Soup`)**.",
      conceptBlocks: [
        {
          "heading": "ICT 2022 Entry Model (Sweep → MSS → FVG)",
          "paragraphs": [
            "ICT 2022 mensyaratkan urutan: Bias HTF & Killzone → Liquidity Sweep → Displacement MSS + FVG di LTF → Entry Limit pada FVG di zona Discount/Premium menuju DOL seberang."
          ]
        }
      ],
      mappingSteps: [
        "Cek HTF Bias, DOL target, dan pastikan sudah berada dalam jendela London/NY Killzone.",
        "Tunggu harga menyapu pool kunci (PDH/PDL/Asia H-L) lalu turun ke M5 menunggu Displacement + MSS ber-FVG.",
        "Pasang Limit Order di FVG zona Discount/Premium dengan SL di luar ujung Sweep (+5–10 pips) dan hapus order bila TP1 tercapai duluan."
      ],
      decisionTree: [
        {
          "condition": "M5 sudah mencetak tembus Swing High + FVG, tapi sebelumnya harga sama sekali belum menyapu Low maupun menyentuh HTF POI.",
          "action": "**Bukan ICT 2022 Model sah** — rawan Inducement; tunggu sweep sungguhan terjadi dulu."
        },
        {
          "condition": "Harga langsung terbang menembus TP1 setelah MSS tanpa turun menjemput Buy Limit di FVG.",
          "action": "**Cancel Limit Order segera** — jangan biarkan order tertinggal di chart."
        }
      ],
      failedCase: {
        "title": "Membiarkan Pending Limit Tetap Aktif Setelah Target Tercapai",
        "context": "Gold gagal retrace ke FVG `2.647,50` dan langsung terbang menyentuh TP `2.660`, lalu trader lupa menghapus limitnya.",
        "whyFailed": "Dua jam kemudian pasar berbalik arah setelah menyapu PDH; limit yang terlupakan tereksekusi saat dorongan turun besar dimulai."
      },
      validRules: [
        "Wajib urut: Killzone → Sweep → Displacement MSS + FVG → Retest Diskon.",
        "Hapus pending order segera bila DOL terdekat sudah tersentuh duluan."
      ],
      invalidRules: [
        "Mengambil MSS di LTF yang tidak didahului Sweep maupun POI HTF.",
        "FOMO mengejar candle MSS tanpa menunggu retest ke zona FVG Discount/Premium."
      ],
      xauScenario: {
        "context": "NY AM Killzone, H4 Bullish ke PDH `2.670`. Gold menyapu `Asia Low 2.646` ke `2.643,50`, lalu M5 mematahkan `2.649` ber-FVG `2.646,50–2.648,50`.",
        "steps": [
          "Pasang Buy Limit di `2.647,50`, SL `2.642,50`.",
          "Kelola menuju `TP1 2.656` dan `TP2 2.670` (hapus limit jika `2.656` disentuh sebelum limit terisi)."
        ]
      },
      goldenRules: [
        "Keindahan ICT 2022 bukan pada kerumitannya, melainkan pada disiplin menunggu 4 potongan puzzle itu hadir berurutan sebelum menekan tombol."
      ],
      practiceCta: {
        "label": "Latih Model ICT 2022 di Replay Lab",
        "description": "Praktikkan alur Sweep → MSS → FVG → Cancel Rule bar-by-bar di Backtest Replay Lab XAU/USD pada sesi London dan NY.",
        "href": "trading-practice/candle-replay.html"
      },
      quiz: [
        {
          "question": "Secara mekanisme institusional, mengapa **Model ICT 2022** mewajibkan **Liquidity Sweep** sebelum MSS/FVG dan tidak langsung masuk hanya karena melihat FVG?",
          "options": [
            "Karena broker hanya membuka order setelah ada tiga *Wick* panjang",
            "Karena **Liquidity Sweep** menyediakan bahan bakar order *counterparty* bagi institusi untuk mengisi posisi besar sebelum melakukan *Displacement* ke arah tujuan DOL",
            "Karena FVG hanya sah bila terbentuk di atas garis SMA 200",
            "Supaya trader harus menunggu hingga akhir pekan"
          ],
          "answerIndex": 1,
          "explanation": "Tanpa Sweep Liquidity atau sentuhan POI HTF, dorongan mikro sering kali sekadar fluktuasi acak yang tidak memiliki bahan bakar order institusional."
        },
        {
          "question": "Setelah Bearish MSS M5 dari `2.654,00` ke `2.646,00` (Equilibrium `2.650,00`), terbentuk dua SIBI: SIBI A (`2.647,00–2.648,50`) dan SIBI B (`2.650,50–2.652,20`). Di mana **Sell Limit** seharusnya dipasang?",
          "options": [
            "Di SIBI A karena paling dekat dengan harga berjalan agar pasti cepat terjemput",
            "Di **SIBI B (`2.650,50–2.652,20`)** karena berada utuh di zona **Premium (`> 50%`)**, sementara SIBI A masih di area Discount yang rawan tertembus pullback",
            "Memasang Buy Stop di SIBI A sekaligus Sell Stop di SIBI B",
            "Langsung Market Sell di `2.646,00`"
          ],
          "answerIndex": 1,
          "explanation": "Dalam kondisi Multi-FVG, selalu prioritaskan kotak yang berada di sisi nilai wajar benar (Premium untuk Sell, Discount untuk Buy)."
        },
        {
          "question": "Pada setup **Sell** XAU/USD dengan target teknikal **`PDL 2.632,00`** dan spread normal `$0,35–$0,45`, bagaimana penempatan **SL** dan **TP** yang benar terhadap mekanisme Bid/Ask?",
          "options": [
            "SL tepat di ujung wick dan TP di `2.631,50` di bawah PDL",
            "Tambahkan **buffer spread** di luar ujung wick atas untuk SL (karena SL Sell dieksekusi harga **Ask**), serta naikkan TP sedikit di atas PDL (`2.632,45–2.632,50`) agar Bid tidak terhalang spread sebelum menutup order",
            "Hilangkan SL dan TP supaya tidak pernah tersentuh spread",
            "Kurangi target TP menjadi `$0,50` saja"
          ],
          "answerIndex": 1,
          "explanation": "Posisi Sell dibuka di Bid dan ditutup (baik SL maupun TP) oleh harga Ask, sehingga sisi atas SL dan tepi target TP wajib memperhitungkan napas spread Ask."
        },
        {
          "question": "Anda memasang `Sell Limit` di SIBI Premium, tetapi sebelum menjemput order Anda harga sudah meluncur turun hingga menyapu **100% target PDL**. Apa tindakan wajib sesuai **Cancel Rule**?",
          "options": [
            "Membiarkan Sell Limit aktif sampai malam karena masih di dalam Killzone",
            "**Segera menghapus (`Cancel`) Sell Limit tersebut** — karena target DOL sudah selesai tercapai dan order yang baru terjemput belakangan rawan menjadi umpan pembalikan arah",
            "Mengganti lot menjadi 3× lebih besar pada Sell Limit yang sama",
            "Mengubahnya menjadi Buy Limit tanpa konfirmasi MSS"
          ],
          "answerIndex": 1,
          "explanation": "Setelah tujuan Liquidity tuntas diraih, alasan dasar di balik setup lama berakhir dan pullback berikutnya sering menjadi awal tren balik."
        },
        {
          "question": "Mengapa pada XAU/USD kerangka eksekusi **Model ICT 2022** lebih mengutamakan struktur **M5** (dengan konteks H1/M15) dibanding langsung mengejar setiap MSS di M1?",
          "options": [
            "Karena grafik M1 dilarang di pasar komoditas",
            "Karena pada emas, timeframe **M1 terlalu sering memicu false MSS dan fluktuasi spread**, sedangkan M5 menyaring noise sekaligus tetap menjaga rasio R:R tajam minimal `1 : 2`",
            "Karena M5 selalu menghasilkan 20 sinyal per jam",
            "Karena Moving Average tidak bekerja di M1"
          ],
          "answerIndex": 1,
          "explanation": "M5 menyeimbangkan kecepatan sinyal harian dengan ketahanan struktur yang jauh lebih andal terhadap noise dan pelebaran spread emas."
        }
      ]
    },

    {
      id: "model-order-block-sniper",
      number: 17,
      levelId: 4,
      title: "Model 2: Order Block + Mean Threshold Sniper",
      readMinutes: 5,
      diagramId: "model-ob-sniper",
      summary: "Saat Displacement begitu cepat sehingga FVG sangat tipis atau harga menembus FVG lebih dalam, Order Block + 50% Mean Threshold adalah benteng masuk presisi tinggi.",
      conceptBlocks: [
        {
          "heading": "Kapan Memakai Model Order Block Dibanding FVG?",
          "paragraphs": [
            "Sering kali pada XAU/USD, harga sweep Liquidity lalu melesat dengan FVG kecil yang berada di atas OB, atau harga melakukan koreksi sedikit lebih dalam menembus FVG untuk menjemput Order Block di pangkal dorongan.",
            "Model 2 membidik reaksi di Open Order Block atau tepat di garis 50% Mean Threshold (MT) dari body OB. Karena posisinya lebih dalam ke arah ekstrem, jarak Stop Loss jauh lebih ketat — menghasilkan R:R 1:3 hingga 1:5."
          ]
        },
        {
          "heading": "Filter Wajib: OB Harus Punya FVG & Sweep",
          "paragraphs": [
            "Order Block yang berdiri sendirian tanpa FVG tepat di atas/bawahnya adalah OB lemah. Pada Model 2, kita mencari keselarasan \"OB + FVG berdempetan\": FVG membuktikan kecepatan, sedangkan OB di pangkalnya menjadi lantai pijakan terakhir institusi."
          ]
        }
      ],
      validRules: [
        "OB adalah candle berlawanan terakhir yang langsung sweep Liquidity sebelum Displacement.",
        "Terdapat FVG yang terbentuk persis keluar dari OB tersebut.",
        "Entry di Open OB (konservatif) atau 50% Mean Threshold (sniper) dengan SL di luar wick OB."
      ],
      invalidRules: [
        "Memakai OB di tengah-tengah jalan (continuation OB) yang sudah pernah disentuh.",
        "Memaksa entry di Mean Threshold jika harga sudah memantul kuat dari Open OB dan mencetak struktur baru.",
        "Ukuran candle OB terlalu raksasa (misal >$10 di M5) sehingga risiko terlalu besar."
      ],
      xauScenario: {
        "context": "Sesi London (16:15 WITA), XAU/USD sweep PDL 2.635 dengan 1 candle bearish M5 (Open 2.638,50, Close 2.636,00, Wick Low 2.634,50) lalu meledak naik mencetak MSS + FVG.",
        "steps": [
          "Tandai Bullish OB: Open 2.638,50, Mean Threshold (50% body) = 2.637,25.",
          "Saat harga turun mengisi FVG dan menusuk masuk ke 2.637,50 (dekat MT) dengan ekor penolakan, Buy Limit terjemput.",
          "SL di 2.633,80 ($3,70 risiko). Target Asia High 2.651,00 (+$13,50) menghasilkan R:R 1:3,6."
        ]
      },
      goldenRules: [
        "OB terbaik selalu menjadi \"pelaku\" yang sweep Liquidity dan melahirkan FVG.",
        "Gunakan Open OB jika ingin peluang terjemput lebih tinggi; gunakan 50% MT jika ingin R:R lebih tajam."
      ],
      quiz: [
        {
          "question": "Apa keuntungan utama menaruh entry di 50% Mean Threshold dibanding Open Order Block?",
          "options": [
            "Pasti terjemput 100% di setiap trade",
            "Jarak ke Stop Loss lebih sempit sehingga rasio Risk:Reward (R:R) jauh lebih besar",
            "Tidak perlu memasang Stop Loss",
            "Bisa melawan tren H1 dengan aman"
          ],
          "answerIndex": 1,
          "explanation": "Masuk lebih dalam di 50% MT memperkecil jarak SL dan memperlebar jarak TP, dengan kompromi sesekali tertinggal jika harga hanya menyentuh Open OB."
        },
        {
          "question": "Ciri apa yang wajib menyertai sebuah Order Block pada Model 2 agar tidak terjebak OB palsu?",
          "options": [
            "OB tersebut sweep Liquidity dan langsung melahirkan Displacement + FVG",
            "OB berada di atas 80% Premium untuk posisi Buy",
            "OB sudah pernah diuji 3 kali sebelumnya",
            "OB terbentuk saat spread rollover subuh"
          ],
          "answerIndex": 0,
          "explanation": "Sweep + FVG membuktikan adanya injeksi order institusional nyata di candle OB tersebut."
        },
        {
          "question": "Jika candle M5 pada Bullish OB memiliki Open 2.650 dan Close 2.646, di harga berapa garis 50% Mean Threshold-nya?",
          "options": [
            "2.649",
            "2.648",
            "2.644",
            "2.652"
          ],
          "answerIndex": 1,
          "explanation": "Titik tengah antara Open 2.650 dan Close 2.646 adalah (2.650 + 2.646) / 2 = 2.648."
        }
      ]
    },

    {
      id: "model-ifvg-inversion",
      number: 20,
      levelId: 3,
      bookFormat: true,
      feynmanStyle: true,
      title: "Inversion Fair Value Gap (iFVG): Saat FVG Gagal Berubah Jadi Peluang",
      subtitle: "Memahami konsep Inversion FVG (`iFVG`): ketika lantai Support FVG jebol oleh Body Close penuh, ia langsung berubah menjadi atap pembalikan arah paling cepat.",
      readMinutes: 6,
      diagramId: "model-ifvg-flip",
      diagramAfterSection: 1,
      summary: "Inversion FVG (`iFVG`) terjadi saat sebuah FVG gagal menahan harga dan ditembus penuh oleh Body candle berlawanan — secara instan membalik perannya dari area lanjut tren menjadi pijakan pembalikan.",
      bookSections: [
        {
          "number": "20.1",
          "heading": "Apa Itu Inversion FVG (`iFVG`)? Lantai Jebol Jadi Atap",
          "calloutTop": {
            "tone": "info",
            "kicker": "Pegang Konsep Ini",
            "body": "Dalam analisis klasik, *Support* yang jebol berubah menjadi *Resistance*. Di ICT modern, **`FVG` yang dijebol penuh berubah menjadi `iFVG`!**"
          },
          "paragraphs": [
            "**Inversion Fair Value Gap (`iFVG`) adalah** bekas kotak `FVG` yang gagal mempertahankan harga dan ditembus secara utuh oleh **penutupan Body candle** berlawanan — sehingga kotak tersebut berubah peran 180 derajat menjadi area entry pembalikan arah.",
            "Analogi paling mudahnya: bayangkan lantai kaca lantai 2 (`Bullish FVG`) yang seharusnya memantulkan bola naik ke lantai 3. Tiba-tiba bola jatuh keras menghancurkan lantai kaca itu sampai tembus ke lantai 1 (**`Body Close`** di bawah kotak). Ketika bola memantul naik lagi, bekas lantai kaca tadi kini bertindak sebagai **atap penghalang** yang menekan harga makin dalam ke bawah!"
          ],
          "media": [
            {
              "src": "images/sketches/bab-20.svg",
              "alt": "Sketsa perubahan Bullish FVG yang ditembus Body Close penuh menjadi Bearish iFVG untuk Sell entry",
              "caption": "Kunci sah iFVG: wajib ada sweep level kunci lebih dulu, lalu FVG searah dijebol oleh Body Close penuh — bukan sekadar ekor!"
            }
          ]
        },
        {
          "number": "20.2",
          "heading": "Kenapa iFVG Sangat Disukai di Gold (`XAU/USD`)? Sinyal Lebih Cepat!",
          "paragraphs": [
            "Kadang di Gold (`XAU/USD`), saat harga menyapu puncak `PDH` atau `Asia High`, ia memantul turun sangat kencang sehingga `MSS` tradisional di ayunan bawah baru terjadi setelah harga jatuh `$8–$10` — terlalu jauh untuk dikejar!",
            "`iFVG` hadir memberi **konfirmasi dini lebih awal**: begitu dorongan merah menghancurkan `Bullish FVG` terakhir tepat di bawah puncak sweep dengan penutupan *Body* yang tegas, kamu tidak perlu menunggu ayunan lama jauh di bawah ditembus untuk mengonfirmasi pembalikan."
          ],
          "bullets": [
            "**Syarat 1 (Ada Bahan Bakar Sweep):** iFVG paling valid SELALU muncul tepat setelah harga menyapu batas likuiditas penting (`PDH/PDL`, `Asia H/L`, atau `EQH/EQL`).",
            "**Syarat 2 (Penutupan Body Penuh):** Lilin lawan HARUS menutup **Body penuh** melewati batas ujung FVG lama. Jika cuma menyentuh atau menjulurkan ekor (*wick*) lalu kembali ke dalam, itu **BELUM** menjadi iFVG!",
            "**Syarat 3 (Entry di Retest Kotak iFVG):** Pasang *Limit Order* di batas kotak bekas FVG tersebut (atau `50%` tengahnya) saat harga naik menguji kembali — dengan SL di atas ujung ekor sweep."
          ]
        },
        {
          "number": "20.3",
          "heading": "Contoh Nyata Bearish iFVG di Pembukaan New York (`20:45 WITA / 19:45 WIB`)",
          "paragraphs": [
            "Perhatikan betapa rapi sinyal balik arah ini bekerja saat terjadi *Sweep* di sesi New York:",
            "Letakkan Stop Loss di luar titik ekstrem ekor Sweep agar jika harga memantul menguji penuh bekas kotak `iFVG`, posisimu tetap aman dari guncangan kecil."
          ],
          "exampleBox": {
            "title": "Kronologi `Bullish FVG` Berubah Jadi `Bearish iFVG` (XAU/USD M5)",
            "rows": [
              {
                "label": "1. Sweep di Puncak",
                "detail": "Gold melonjak naik ke `2.662` menyapu `BSL Asia High`, sambil mencetak satu `Bullish FVG` kecil terakhir di **`2.657–2.659`**."
              },
              {
                "label": "2. Penembusan Body (Inversion)",
                "detail": "Satu menit kemudian muncul candle merah bertenaga yang **menutup Body penuh di `2.655,50`** (jauh di bawah lantai `2.657`). Kotak `2.657–2.659` resmi berubah menjadi **`Bearish iFVG`**!"
              },
              {
                "label": "3. Eksekusi & Target",
                "detail": "Harga memantul ringan ke `2.657,80` (menguji atap `iFVG`). Entry **SELL** di `2.657,80` dengan SL di atas puncak sweep `2.663` (`52 pips`) dan target jatuh menuju `SSL Asia Low 2.642` (`+158 pips`, `R:R 1:3`)."
              }
            ]
          }
        },
        {
          "number": "20.4",
          "heading": "Menggabungkan iFVG dengan Jam Killzone agar Tidak Terkecoh",
          "paragraphs": [
            "Meskipun sinyal `iFVG` sangat cepat dan disukai scalper `XAU/USD`, sinyal ini bisa menipu jika dipakai di luar jam aktif. Pada sesi Asia siang yang sempit, bolak-balik tembusnya `FVG` kecil sering terjadi berkali-kali tanpa arah.",
            "Jadikan kombinasi **`Sweep di Killzone (London/NY) + Body Close Menembus FVG`** sebagai syarat mutlak. Dengan menyaringnya lewat jam kerja institusi dan arah `H4`, kamu memangkas lebih dari separuh sinyal palsu."
          ]
        }
      ],
      keyTakeaways: [
        "**`iFVG`** lahir ketika sebuah `FVG` yang baru terbentuk gagal memantulkan harga dan langsung ditembus oleh **Body Close penuh**.",
        "Wajib didahului oleh **Sweep likuiditas kunci** (`PDH/PDL`, `Asia H/L`, atau `EQH/EQL`) — jangan pakai iFVG acak di tengah konsolidasi.",
        "Penembusan sekadar ekor (*wick*) **tidak sah** menjadi `iFVG` — wajib **Body Close** menembus sisi luar FVG.",
        "Keunggulan utamanya adalah memberi titik masuk pembalikan **jauh lebih awal** sebelum harga jatuh terlalu dalam ke titik `MSS` klasik."
      ],
      bridgeNext: "Selain FVG dan iFVG, ada satu zona pijakan legendaris tempat institusi menanam pesanan besarnya sebelum harga meledak: **Order Block (`OB`)**. Bagaimana membedakan OB asli dengan jebakan *Trap OB*? Lanjut ke **Bab 21: Order Block Bermutu Tinggi vs Trap OB & `50% Mean Threshold`**.",
      conceptBlocks: [
        {
          "heading": "Inversion Fair Value Gap (iFVG)",
          "paragraphs": [
            "iFVG adalah bekas FVG yang ditembus Body Close penuh ke arah berlawanan setelah menyapu likuiditas kunci, membalik peran area tersebut dari kelanjutan menjadi landasan pembalikan cepat."
          ]
        }
      ],
      mappingSteps: [
        "Pantau setiap harga baru menyapu BSL/SSL utama (PDH/PDL/Asia H-L) pada LTF M5/M1.",
        "Tandai FVG terakhir yang tercipta searah dorongan sebelum sweep berhenti.",
        "Jika candle lawan menutup Body penuh melewati ujung FVG tersebut, tandai sebagai iFVG dan tunggu retest untuk entry."
      ],
      decisionTree: [
        {
          "condition": "Setelah menyapu PDH, candle M5 merah menutup Body penuh menembus ke bawah lantai Bullish FVG terakhir.",
          "action": "Konfirmasi lahirnya **Bearish iFVG** — siap-siap entry Sell saat harga retest naik menyentuh kotak tersebut."
        },
        {
          "condition": "Di tengah sesi Asia yang datar tanpa sweep, FVG kecil M5 ditembus naik-turun berulang kali.",
          "action": "**Abaikan** — tanpa konteks sweep level kunci dan jam Killzone, itu hanya noise konsolidasi."
        }
      ],
      failedCase: {
        "title": "Menganggap Wick Penusuk ke Bawah FVG Sebagai iFVG",
        "context": "Trader terburu-buru SELL karena ekor candle sempat turun menembus bawah Bullish FVG meski Body candle akhirnya menutup kembali di dalam/atas FVG.",
        "whyFailed": "Secara mekanis FVG masih dihormati (Respect); pembeli langsung mendorong harga melanjutkan reli ke atas."
      },
      validRules: [
        "Wajib didahului Sweep level likuiditas kunci di jam aktif.",
        "Wajib Body Close penuh melewati sisi seberang kotak FVG sebelum dianggap iFVG."
      ],
      invalidRules: [
        "Menggunakan ekor (wick) sebagai konfirmasi iFVG.",
        "Memakai iFVG di luar konteks Bias/Killzone saat pasar sedang sideways sempit."
      ],
      xauScenario: {
        "context": "Gold menyapu `BSL 2.662` lalu candle M5 merah menutup penuh di `2.655,50` menembus Bullish FVG `2.657–2.659`.",
        "steps": [
          "Tandai `2.657–2.659` sebagai Bearish iFVG.",
          "Pasang Sell Limit di `2.657,80` dengan SL di atas wick `2.663` menuju SSL `2.642`."
        ]
      },
      goldenRules: [
        "Saat benteng terakhir tren lama hancur oleh satu dorongan Body penuh tepat setelah menyapu bensin, kotak bekas benteng itu langsung menjadi tempat masuk paling cepat bagi arah baru."
      ],
      practiceCta: {
        "label": "Pantau Zona +iFVG / -iFVG di Chart Gold",
        "description": "Buka Chart Gold di Mapping Cockpit untuk melihat zona +iFVG (ungu) dan -iFVG (amber) beserta garis 50% CE secara otomatis.",
        "href": "../mapping/index.html"
      },
      quiz: [
        {
          "question": "Bagaimana syarat mutlak agar sebuah **Bearish FVG (`SIBI`)** sah berubah kutub menjadi **Bullish Inversion FVG (`+iFVG`)**?",
          "options": [
            "Harga naik menyentuh kotak SIBI lalu turun kembali",
            "Setelah **Sweep `SSL` atau sentuhan POI HTF**, candle bullish menutup **`Body Close`** menembus penuh di atas seluruh kotak `SIBI`",
            "Hanya ujung wick atas yang menyentuh garis 50% CE",
            "Terbentuk 3 candle bearish baru di bawahnya"
          ],
          "answerIndex": 1,
          "explanation": "Perubahan kutub iFVG mewajibkan Body Close menembus penuh sisi belakang kotak FVG lawan setelah Sweep Liquidity atau sentuhan POI HTF."
        },
        {
          "question": "Mengapa **`iFVG`** sering diandalkan trader `XAU/USD` pada sesi **NY AM / Silver Bullet** dibanding menunggu retracement ke Order Block pangkal?",
          "options": [
            "Karena tidak membutuhkan Stop Loss",
            "Karena memberikan konfirmasi perubahan arus order lebih cepat saat emas bergerak kencang tanpa sempat melakukan retracement dalam ke OB awal",
            "Karena bisa dipakai saat pasar tutup akhir pekan",
            "Karena akurasinya selalu 100% tanpa pernah menyentuh SL"
          ],
          "answerIndex": 1,
          "explanation": "Pada momentum cepat XAU/USD, iFVG menangkap perpindahan arus order pasca-sweep lebih awal ketika koreksi dangkal saja."
        },
        {
          "question": "Kapan sebuah FVG yang tertembus penuh **TIDAK BOLEH** dieksekusi sebagai sinyal `iFVG`?",
          "options": [
            "Saat muncul tepat setelah sweep Asia Low di NY AM Killzone",
            "Saat muncul di tengah pasar *sideways*/konsolidasi tanpa latar belakang **Sweep Liquidity** maupun **POI HTF**",
            "Saat searah dengan Daily Bias dan R:R di atas 1:2",
            "Saat terjadi retest bersih di tepi luar kotak iFVG"
          ],
          "answerIndex": 1,
          "explanation": "Tanpa Sweep Liquidity atau POI HTF, FVG di area konsolidasi sering ditembus bolak-balik tanpa arah institusional yang jelas."
        },
        {
          "question": "Jika pada kaki *sweep* SSL terdapat **2 kotak `SIBI`** berdekatan yang langsung ditembus penuh oleh *Displacement* bullish, kotak `+iFVG` mana yang lebih tepat diprioritaskan?",
          "options": [
            "Selalu yang paling jauh hingga tidak terjemput",
            "**`+iFVG` pertama yang paling dekat dengan titik sweep** selama jarak ke SL di balik ujung sweep masih menjaga **`R:R ≥ 1 : 2`**",
            "Membuka entry di keduanya sekaligus tanpa menghitung lot",
            "Menunggu sampai akhir bulan baru entry"
          ],
          "answerIndex": 1,
          "explanation": "Memprioritaskan iFVG pertama yang paling dekat titik sweep menjaga SL lebih ringkas dan memastikan order lebih mudah terjemput saat retest singkat."
        },
        {
          "question": "Dalam studi kasus `XAU/USD` (`+iFVG` di `2.646,50–2.648,00` pasca-sweep `Asia Low 2.643,80`), di mana penempatan **Stop Loss struktural** paling logis saat entry Buy di retest `2.648,00`?",
          "options": [
            "Di `2.647,90` (jarak `$0,10`)",
            "**Di bawah ujung ekstrem wick sweep** (misalnya `2.643,40`, memberi napas di bawah `2.643,80`)",
            "Di atas target NY High `2.658,50`",
            "Tidak perlu memasang Stop Loss"
          ],
          "answerIndex": 1,
          "explanation": "Ujung ekstrem sweep adalah batas invalidasi struktural — jika harga kembali menembusnya, skenario pembalikan resmi batal."
        }
      ]
    },

    {
      id: "model-turtle-soup-smr",
      number: 26,
      levelId: 4,
      bookFormat: true,
      feynmanStyle: true,
      title: "Model Entry Alternatif: iFVG Entry, Unicorn Setup & Turtle Soup (SMR)",
      subtitle: "Mengenal 3 model entry alternatif kelas lanjut: iFVG Entry, Unicorn Setup (Breaker + FVG) & Turtle Soup (SMR) agar tahu kapan memakainya tanpa mencampur aduk SOP.",
      readMinutes: 6,
      diagramId: "model-turtle-soup",
      diagramAfterSection: 1,
      summary: "Jika ICT 2022 terasa lambat memberi retrace, tersedia tiga variasi presisi: iFVG Entry (FVG jebol berbalik), Unicorn Setup (irisan Breaker + FVG), dan Turtle Soup (entry dini pasca-sweep + CISD).",
      bookSections: [
        {
          "number": "26.1",
          "heading": "Kapan Kamu Membutuhkan Model Alternatif?",
          "calloutTop": {
            "tone": "info",
            "kicker": "Peringatan Penting",
            "body": "Pelajari model di bab ini untuk **mengenal bentuknya**, BUKAN untuk dipakai bersamaan di satu akun saat kamu baru belajar!"
          },
          "paragraphs": [
            "**Model Entry Alternatif adalah** variasi pemicu eksekusi selain ICT 2022 standar yang lahir ketika algoritma bergerak sangat cepat pasca-Sweep sehingga tidak memberi kesempatan retracement dalam ke area `OB/FVG` klasik.",
            "Di grafik `XAU/USD` yang agresif, ada **3 model alternatif utama** yang wajib kamu pahami perbedaannya: **`iFVG Entry`**, **`ICT Unicorn Setup`**, dan **`Turtle Soup (Smart Money Reversal / SMR)`**.",
            "Seluruh variasi model ini tetap membutuhkan bahan bakar yang sama di awalnya: sapuan likuiditas pada level yang masih segar dan dukungan arah timeframe besar."
          ],
          "media": [
            {
              "src": "images/sketches/bab-26.svg",
              "alt": "Sketsa 3 model alternatif: iFVG Entry, ICT Unicorn (Breaker Block + FVG tumpang tindih), dan Turtle Soup (SMR)",
              "caption": "Setiap model punya syarat pemicunya sendiri: Unicorn mencari pertemuan dua zona kuat, Turtle Soup mengejar kecepatan tepat di ujung sapuan."
            }
          ]
        },
        {
          "number": "26.2",
          "heading": "Bedah Singkat 3 Senjata Alternatif di Chart Gold",
          "paragraphs": [
            "Kenali karakter, keunggulan, dan risiko masing-masing model berikut:"
          ],
          "parts": [
            {
              "subHeading": "1. Model `iFVG Entry` (Cepat saat Reversal Mendadak)",
              "paragraphs": [
                "Ketika Gold menyapu `PDH/PDL` lalu langsung membalik arah mematahkan `FVG` terakhir dengan **Body Close penuh** (**`iFVG`**), kamu tidak perlu menunggu `MSS` jauh di bawah — langsung pasang *Limit Order* saat harga retest ke kotak **`iFVG`** tersebut menuju likuiditas seberang. Sangat cocok dipakai pada sesi **NY Open / Silver Bullet**!"
              ]
            },
            {
              "subHeading": "2. Model `ICT Unicorn` (`Breaker Block` + `FVG` di 1 Titik)",
              "paragraphs": [
                "Sinyal ini sangat langka namun paling kuat probabilitasnya: harga menyapu Low/High, memantul kencang menembus ayunan sebelumnya sehingga mengubah pijakan lama menjadi **Breaker Block**, dan tepat di atas tubuh Breaker Block itu terdapat celah **`FVG` yang beririsan**. Saat harga pulang ke titik irisan dua magnet itulah entry paling bersih tercipta."
              ]
            },
            {
              "subHeading": "3. Model `Turtle Soup` (`SMR` — Paling Agresif)",
              "paragraphs": [
                "**Turtle Soup** adalah eksekusi masuk **hampir seketika tepat di balik ujung sweep** (`PDH/PDL` atau `Asia H/L`) setelah ada penutupan balik `M1/M5` (`CISD`) — sebelum `MSS` terjadi! Risikonya paling tinggi jika melawan arus `H4`, tetapi potensi `R:R`-nya paling fantastis (`1:4` sampai `1:8`) bila konteks `HTF` + **`SMT Divergence`** mendukung."
              ]
            }
          ]
        },
        {
          "number": "26.3",
          "heading": "Aturan Keamanan Agar Tidak Jadi \"Trader Palugada\"",
          "paragraphs": [
            "Bahaya terbesar setelah membaca bab ini adalah mencoba memakai keempat model (ICT 2022 + iFVG + Unicorn + Turtle Soup) secara bergantian di hari yang sama. Otakmu bakal bingung setiap kali rugi, dan data jurnalmu jadi tidak valid!",
            "Jika kamu suka kecepatan, pilih **salah satu** (misal `ICT 2022` untuk harian, atau `iFVG` khusus sesi New York) dan jalankan konsisten sampai 100 sample sebelum menguji variasi lainnya.",
            "Kedisiplinan tetap menjadi penentu utama: variasi mana pun yang dipilih, tanpa kehadiran Bias HTF dan jam Killzone, tingkat kegagalannya tetap tinggi."
          ]
        },
        {
          "number": "26.4",
          "heading": "Memilih Satu Variasi Cadangan Setelah Menguasai ICT 2022",
          "paragraphs": [
            "Setelah kamu mengumpulkan minimal 50–100 sample sukses dengan `ICT 2022 Model`, barulah kamu akan cepat mengenali momen langka ketika `Breaker Block` menyatu pas di atas `FVG` (**Unicorn**) atau saat `iFVG` langsung membalik arah.",
            "Catat setiap variasi ini dengan tag terpisah di Jurnal (`ICT-2022`, `Unicorn`, `iFVG`) supaya kamu tahu persis model mana yang mencetak *Expectancy* tertinggi untuk kepribadianmu."
          ]
        }
      ],
      keyTakeaways: [
        "**`iFVG Entry`**: masuk saat harga retest ke bekas FVG yang baru dijebol Body Close penuh pasca-Sweep.",
        "**`ICT Unicorn`**: pertemuan langka **Breaker Block + FVG** di garis harga yang tumpang-tindih.",
        "**`Turtle Soup (SMR)`**: entry agresif paling awal tepat setelah sweep + `CISD` LTF (wajib selaras HTF & SMT!).",
        "Jadikan model alternatif sebagai cadangan terukur setelah kamu lulus 100 sample dengan 1 model utama."
      ],
      bridgeNext: "Setelah punya daftar lengkap model entry, tantangan paling menentukan bukanlah mencari peluang lebih banyak — melainkan tahu **kapan harus menahan tangan dan membiarkan setup lewat**. Lanjut ke **Bab 27: Filter Setup Gagal (5 Bendera Merah Auto-Skip) & Memilih 1 Model Fokus**.",
      conceptBlocks: [
        {
          "heading": "Model Alternatif: iFVG, Unicorn & Turtle Soup (SMR)",
          "paragraphs": [
            "iFVG memanfaatkan FVG yang ditembus Body Close pasca-sweep; Unicorn memadukan Breaker Block yang beririsan dengan FVG; Turtle Soup mengeksekusi reversal agresif di ujung sweep berbekal konfirmasi CISD dan HTF context."
          ]
        }
      ],
      mappingSteps: [
        "Jangan pakai 3 model sekaligus di masa belajar — pahami polanya sebagai konteks visual.",
        "Pada pola Unicorn, cari di mana sebuah Breaker Block persis tumpang-tindih dengan FVG pasca-sweep.",
        "Khusus Turtle Soup, wajib verifikasi Bias HTF + penolakan kuat/CISD agar tidak terlindas Liquidity Run."
      ],
      decisionTree: [
        {
          "condition": "Setelah sweep SSL kuat + SMT dengan XAGUSD, harga naik menembus Breaker dan meninggalkan FVG tepat di atas level Breaker itu.",
          "action": "Terbentuk **Unicorn Setup** berprobabilitas sangat tinggi — pantau retest ke area irisan BB + FVG."
        },
        {
          "condition": "Harga baru menyapu Asia High tetapi tren H4 sedang Bullish sangat kencang menuju PWH tanpa CISD.",
          "action": "**Dilarang Turtle Soup Sell** — potensi tinggi itu adalah Liquidity Run, bukan pembalikan."
        }
      ],
      failedCase: {
        "title": "Neophyte Mencoba Turtle Soup Sell Di Tengah Tren Bullish Kuat Tanpa CISD",
        "context": "Pemula menaruh Sell Limit buta tepat di atas PDH hanya karena mendengar istilah Turtle Soup.",
        "whyFailed": "Tanpa melihat H4/Daily dan tanpa menunggu reaksi CISD/IFVG, harga melanjutkan Liquidity Run menabrak SL."
      },
      validRules: [
        "Selalu syaratkan Sweep + konteks HTF/Killzone untuk iFVG, Unicorn, maupun Turtle Soup.",
        "Khusus pemula, kuasai ICT 2022 dulu sebelum mengambil Turtle Soup yang agresif."
      ],
      invalidRules: [
        "Memasang limit Turtle Soup buta di depan level tanpa konfirmasi reaksi/CISD.",
        "Menggonta-ganti model entry tiap hari saat mengalami satu kali loss."
      ],
      xauScenario: {
        "context": "Gold menyapu `Asia Low 2.642` (sementara Silver mencetak Higher Low / SMT) lalu melonjak menembus `Breaker 2.646` dan membuka `FVG 2.645–2.647` tepat di tubuh Breaker tersebut.",
        "steps": [
          "Identifikasi area `2.645–2.647` sebagai titik irisan **ICT Unicorn**.",
          "Masuk Buy Limit di `2.646` dengan SL di bawah `2.641` menargetkan `PDH 2.665`."
        ]
      },
      goldenRules: [
        "Senjata yang paling canggih tetap kalah oleh satu senjata sederhana yang kamu latih seribu kali sampai hafal di luar kepala."
      ],
      practiceCta: {
        "label": "Latih Pola iFVG, Unicorn & Turtle Soup di Practice Arena",
        "description": "Uji ketepatan membedakan pembalikan SMR valid melawan breakout kuat pada skenario XAU/USD interaktif.",
        "href": "trading-practice/index.html"
      },
      quiz: [
        {
          "question": "Secara mekanisme order flow, mengapa **ICT Unicorn Setup** (irisan **Breaker Block + FVG**) sering memberikan reaksi pantulan tajam tepat pada sentuhan pertama?",
          "options": [
            "Karena warnanya di grafik selalu hijau terang",
            "Karena pada pita harga yang sama terjadi konvergensi ganda: **trader terjebak dari Breaker Block** yang menutup breakeven searah dengan **algoritma yang mengisi ulang ketidakseimbangan FVG**",
            "Karena tidak membutuhkan Sweep Liquidity sebelumnya",
            "Karena selalu muncul setiap pukul 06:00 WITA"
          ],
          "answerIndex": 1,
          "explanation": "Pertemuan antara pelepasan posisi terjebak (Breaker) dan repricing algoritmik (FVG) di pita harga sempit memicu tekanan order flow searah yang sangat kuat."
        },
        {
          "question": "Kapankah **iFVG Momentum Entry** paling tepat menggantikan menunggu retracement standar Model ICT 2022?",
          "options": [
            "Saat pasar sideways sempit di awal sesi Asia sebelum London buka",
            "Saat pasca-Sweep/POI di Killzone harga bergerak begitu agresif hingga langsung **menghancurkan FVG lawan dengan Body Close penuh**, sehingga tidak memberi koreksi dalam ke FVG baru",
            "Setiap kali ada berita NFP keluar",
            "Ketika Stop Loss sebelumnya baru saja tersentuh"
          ],
          "answerIndex": 1,
          "explanation": "Penembusan penuh Body Close atas FVG lawan menunjukkan urgensi institusional tinggi, sehingga iFVG dipakai ketika harga menolak menarik mundur terlalu dalam."
        },
        {
          "question": "Apa fungsi utama **One-Attempt Rule** pada penerapan **Turtle Soup (SMR)** di XAU/USD?",
          "options": [
            "Membatasi trader agar maksimal hanya boleh profit 1 kali seminggu",
            "Mencegah kerugian beruntun akibat melawan tren (*revenge re-entry*) bila ternyata penembusan PWH/PWL tersebut benar-benar merupakan ekspansi tren lanjutan, bukan sekadar sweep",
            "Mengharuskan pemasangan lot 10× lebih besar pada satu posisi",
            "Menghapus kebutuhan akan Stop Loss"
          ],
          "answerIndex": 1,
          "explanation": "Jika level ekstrem gagal membalik dan justru menyentuh SL pertama, artinya pasar sedang melakukan ekspansi breakout sungguhan sehingga percobaan pembalikan harus berhenti."
        },
        {
          "question": "Harga XAU/USD menembus `PDH` lalu menutup **body candle M15 penuh dan tebal** jauh di atas `PDH` tanpa ekor penolakan atas. Apa status skenario **Turtle Soup Sell**?",
          "options": [
            "Aktif penuh — langsung Sell karena harga sudah terlihat mahal",
            "**Batal mutlak** — penutupan body M15 penuh di luar level tanpa Absorption Wick membuktikan dorongan ekspansi lanjutan, bukan jebakan sweep",
            "Tetap Sell dengan menggeser SL `$30` ke atas",
            "Masuk Buy dan Sell bersamaan di angka tersebut"
          ],
          "answerIndex": 1,
          "explanation": "Turtle Soup mensyaratkan bukti kegagalan bertahan di luar level; Body Close M15 yang kokoh menandakan penerimaan harga baru."
        },
        {
          "question": "Dalam studi kasus Turtle Soup di `PWL 2.618,00` (Buy `2.619,50`, SL struktural + buffer di `2.615,20` = risiko `$4,30`), berapakah R:R saat mencapai **TP1 Asia High `2.630,00`** dan **TP2 PDH `2.642,00`**?",
          "options": [
            "`TP1 +1,0R` dan `TP2 +2,0R`",
            "**`TP1 +2,44R` (`+$10,50`)** dan **`TP2 +5,23R` (`+$22,50`)**",
            "`TP1 +0,8R` dan `TP2 +1,5R`",
            "`TP1 +10R` dan `TP2 +15R`"
          ],
          "answerIndex": 1,
          "explanation": "$10,50 ÷ $4,30 = +2,44R pada TP1 Asia High, dan $22,50 ÷ $4,30 = +5,23R pada TP2 PDH."
        }
      ]
    },

    {
      id: "memilih-1-model-dan-filter-gagal",
      number: 27,
      levelId: 4,
      bookFormat: true,
      feynmanStyle: true,
      title: "Filter Setup Gagal (5 Bendera Merah Auto-Skip) & Memilih 1 Model Fokus",
      subtitle: "Menyelamatkan ribuan dolar dari setup menjebak lewat checklist \"5 Bendera Merah Auto-Skip\" serta komitmen memilih 1 model trading fokus.",
      readMinutes: 6,
      diagramId: "model-selection-matrix",
      diagramAfterSection: 1,
      summary: "Rahasia konsistensi bukan menambah jumlah entry, melainkan memangkas entry sampah. Terapkan 5 Bendera Merah Auto-Skip sebelum menekan tombol order dan fokus hanya pada 1 model untuk 100 sample.",
      bookSections: [
        {
          "number": "27.1",
          "heading": "Uang Terbesar Datang Dari Trade yang TIDAK Kamu Ambil",
          "calloutTop": {
            "tone": "info",
            "kicker": "Pegang Prinsip Ini",
            "body": "Kalau satu dari **5 Bendera Merah** muncul di layar, aturannya bukan \"pakai lot kecil saja\", melainkan **AUTO-SKIP (`NO TRADE`)!**"
          },
          "paragraphs": [
            "**Filter Setup Gagal adalah** daftar pemeriksaan akhir 10 detik sebelum menekan tombol order untuk membuang kondisi pasar yang secara statistik merusak rasio kemenangan.",
            "Banyak trader punya mata tajam melihat `FVG` dan `OB` — tetapi akun mereka tetap jalan di tempat! Penyebabnya sederhana: 3 trade bagus (`+6R`) habis tergerus oleh 6 trade setengah matang (`-6R`) yang sebenarnya sudah kelihatan cacat sejak awal."
          ],
          "media": [
            {
              "src": "images/sketches/bab-27.svg",
              "alt": "Sketsa 5 Bendera Merah Auto-Skip dan aturan komitmen memilih 1 model fokus untuk 100 sample",
              "caption": "Setiap kali melihat 1 saja dari 5 Bendera Merah di atas, tutup tab order dan jaga saldo tetap utuh."
            }
          ]
        },
        {
          "number": "27.2",
          "heading": "Checklist 5 Bendera Merah Auto-Skip Sebelum Entry Gold",
          "paragraphs": [
            "Biasakan menempel 5 pertanyaan pengaman ini di samping layar chart kamu:",
            "Tulis secara fisik 5 Bendera Merah tersebut di catatan tempel dekat layar agar otakmu tidak bernegosiasi ketika muncul dorongan FOMO."
          ],
          "numbered": [
            "**Bendera Merah 1 — Lawan Arus `H4/Daily`:** Setup `M5` kelihatan cantik, tetapi persis berlawanan dengan `Daily Bias` dan tanpa adanya `Sweep` besar di `HTF`.",
            "**Bendera Merah 2 — Di Luar Jam `Killzone`:** Sinyal muncul pukul `12:00 WITA` (`11:00 WIB`) saat sesi Asia tidur atau jam rollover subuh — sangat rawan sideways dan spread lebar.",
            "**Bendera Merah 3 — Masuk Di Zona Salah (`> 50%` untuk Buy / `< 50%` untuk Sell):** Harga `FVG` masih terlalu mahal (*Premium*) saat mau Buy.",
            "**Bendera Merah 4 — Menabrak Dinding `HTF` & `R:R < 1:1,5`:** Tepat `40 pips` di depan titik masukmu ada `Order Block H4` berlawanan atau `PDH` raksasa sehingga target masuk akal tidak sampai `1:1,5`.",
            "**Bendera Merah 5 — Jatah `ADR` Habis atau `< 30 Menit` Menuju News Merah USD:** Emas hari ini sudah terbang `$42+`, atau `15 menit` lagi ada pengumuman `NFP / CPI / FOMC`!"
          ]
        },
        {
          "number": "27.3",
          "heading": "Komitmen 1 Model Fokus: Mengapa Tidak Boleh Mencampur 4 Strategi?",
          "paragraphs": [
            "Dalam dunia olahraga, atlet memanah tidak melatih tinju, renang, dan balap motor di minggu yang sama menjelang olimpiade. Sama halnya di trading: setiap model punya ritme dan probabilitas unik.",
            "Pilih **1 Model Utama** dari daftar di bawah ini sesuai jadwal harianmu, dan berjanjilah hanya mengeksekusi model itu selama minimal **100 sample**:"
          ],
          "table": {
            "caption": "Panduan Memilih 1 Model Fokus Sesuai Jam Luangmu",
            "headers": [
              "Profil Waktu Kamu",
              "Model Pilihan Terbaik",
              "Jam Kerja Utama (WITA / WIB)"
            ],
            "rows": [
              [
                "**Pemula / Bisa Pantau Sore–Malam**",
                "**ICT 2022 (`Sweep + MSS + FVG`)**",
                "London (`15:00–18:00 WITA / 14:00–17:00 WIB`) atau NY AM (`20:00–23:00 WITA / 19:00–22:00 WIB`)"
              ],
              [
                "**Pekerja Sibuk (Hanya Ada 1 Jam Malam)**",
                "**NY Silver Bullet (`Sweep + FVG 60m`)**",
                "`23:00–00:00 WITA / 22:00–23:00 WIB` (saat `EDT`)"
              ],
              [
                "**Lanjutan yang Suka Reversal Cepat**",
                "**Sweep + `iFVG`**",
                "Pembukaan London (`15:00 WITA / 14:00 WIB`) atau NY Open (`20:30 WITA / 19:30 WIB` EDT)"
              ]
            ]
          }
        },
        {
          "number": "27.4",
          "heading": "Kekuatan Kata \"Skip\": Menghemat Modal Adalah Profit",
          "paragraphs": [
            "Setiap kali kamu mencentang salah satu dari **5 Bendera Merah** dan memutuskan **tidak entry**, lalu 1 jam kemudian harga ternyata menabrak ke arah berlawanan — catat keberhasilan itu! Kamu baru saja menyelamatkan `1%` modal tanpa perlu bertarung.",
            "Dalam jangka panjang, membuang 30% setup paling lemah sering kali langsung mendongkrak *Win Rate* bersih dari `42%` ke `58%` hanya lewat disiplin menyaring."
          ]
        }
      ],
      keyTakeaways: [
        "Cek **5 Bendera Merah** sebelum klik order: Lawan HTF, Luar Killzone, Salah Zona 50%, Nabrak HTF OB / R:R < 1:1,5, dan ADR habis/News Merah.",
        "Jika ada **satu saja** Bendera Merah, wajib **`NO TRADE` (*Auto-Skip*)** — jangan ditawar pakai lot kecil.",
        "Tetapkan **1 Model Fokus** saja (sangat disarankan **ICT 2022** atau **Silver Bullet**) sampai minimal 100 sample di jurnal.",
        "Kemampuan berkata **\"hari ini tidak ada setup\"** adalah ciri khas trader yang saldonya bertahan jangka panjang."
      ],
      bridgeNext: "Setelah memilih satu model dan menyaring setup sampah, langkah krusial berikutnya adalah menentukan di mana **Stop Loss** diletakkan agar tidak mudah disapu napas Gold dan bagaimana membagi **TP1/TP2**. Lanjut ke **Bab 28: Stop Loss Struktural, Buffer Spread & Target Liquidity Bertingkat**.",
      conceptBlocks: [
        {
          "heading": "Filter 5 Bendera Merah Auto-Skip & Komitmen 1 Model",
          "paragraphs": [
            "Memangkas entry bermutu rendah lewat 5 Bendera Merah (Lawan HTF, Luar Killzone, Salah 50%, Nabrak Dinding HTF, ADR/News Lock) serta fokus pada 1 model terukur adalah kunci profitabilitas bersih."
          ]
        }
      ],
      mappingSteps: [
        "Tempel checklist 5 Bendera Merah di sebelah layar sebelum membuka menu New Order MT5.",
        "Jika ada satu bendera merah menyala, batalkan setup hari itu tanpa penyesalan.",
        "Pilih 1 model tunggal sesuai jam kerja WITA/WIB milikmu dan kunci minimal untuk 100 eksekusi."
      ],
      decisionTree: [
        {
          "condition": "Setup M5 terlihat memenuhi Sweep + MSS + FVG, tetapi jarak ke H4 OB lawan di depan hanya memberi R:R 1:1.",
          "action": "**Bendera Merah #4 menyala — Auto-Skip!** Jangan paksa entry dengan R:R tidak sehat."
        },
        {
          "condition": "Dua hari berturut-turut tidak ada setup yang lolos 5 Bendera Merah.",
          "action": "Rayakan disiplinmu — menjaga saldo 0% drawdown adalah hasil trading yang profesional."
        }
      ],
      failedCase: {
        "title": "Mengambil Setup \"Lumayan\" Dengan Lot Kecil Karena Bosan Menunggu",
        "context": "Di luar Killzone pada hari dengan ADR sudah terpakai $43, trader tetap memaksa masuk 0.01 lot agar tangannya terasa bekerja.",
        "whyFailed": "Akumulasi kerugian kecil dari setup di luar aturan menyedot seluruh profit bersih yang susah payah dikumpulkan dari setup A+."
      },
      validRules: [
        "Wajib lolos 0 dari 5 Bendera Merah sebelum menaruh order.",
        "Komitmen hanya pada 1 model entry selama 100 sample berjalan."
      ],
      invalidRules: [
        "Menawar setup Bendera Merah memakai alasan \"pakai lot paling kecil saja\".",
        "Berpindah-pindah antara 3–4 model entry dalam satu minggu."
      ],
      xauScenario: {
        "context": "Pukul 23:10 WITA / 22:10 WIB (EDT), Gold sudah bergerak naik $44 hari ini tepat menyentuh PWH, lalu muncul setup Buy M5 kecil.",
        "steps": [
          "Deteksi Bendera Merah #4 (nabrak PWH) dan #5 (ADR harian $44 sudah habis).",
          "Tutup chart dan putuskan No Trade — selamatkan modal untuk sesi besok."
        ]
      },
      goldenRules: [
        "Kamu dibayar di pasar bukan karena seberapa sering kamu mengklik tombol, melainkan karena kesabaranmu hanya menekan tombol pada peluang terbaik."
      ],
      practiceCta: {
        "label": "Uji Filter 5 Bendera Merah di Cockpit Mapping",
        "description": "Gunakan Cockpit Mapping untuk menyaring kondisi sesi, News Lock, dan POI HTF secara otomatis sebelum mengambil keputusan entry.",
        "href": "../mapping/index.html"
      },
      quiz: [
        {
          "question": "Diketahui sebuah model memiliki **Win Rate `45%`** dan rata-rata **R:R `1 : 2,5`**. Secara matematis, mengapa trader yang melakukan *System Hopping* setelah terkena **3 SL beruntun** hampir selalu gagal jangka panjang?",
          "options": [
            "Karena broker membekukan akun jika strategi diganti",
            "Karena rantai 3–5 loss beruntun adalah **varians statistik wajar** di dalam 30–50 transaksi sistem bermuatan positif (`+0,575R/trade`); berpindah model membuatnya hanya memanen fase rugi tanpa pernah memanen fase profit model tersebut",
            "Karena model dengan Win Rate 45% mustahil menghasilkan profit",
            "Karena setiap indikator hanya bekerja pada bulan genap"
          ],
          "answerIndex": 1,
          "explanation": "Expectancy positif hanya terealisasi melampaui rentang varians acak pada sampel yang konsisten (minimal 30–50 transaksi)."
        },
        {
          "question": "Manakah skenario yang wajib langsung ditolak oleh **Bendera Merah (Auto-Skip)** meskipun struktur FVG M5 tampak simetris?",
          "options": [
            "London Killzone, Sweep Asia Low searah H1 Bullish, BISI di Discount OTE, R:R `1 : 2,7`",
            "Muncul di **tengah range (`52%`) tanpa Sweep**, **10 menit sebelum rilis CPI USD**, dan R:R menuju POI lawan hanya **`1 : 1,2`**",
            "NY AM Killzone, Sweep London High searah Daily Bearish, SIBI di 70% Premium, R:R `1 : 2,4`",
            "NY Silver Bullet, iFVG terbentuk setelah Sweep PDH dengan ruang R:R `1 : 2,2`"
          ],
          "answerIndex": 1,
          "explanation": "Tengah range tanpa sweep, berada dalam jendela News Lock, dan R:R < 1:1,8 merupakan pelanggaran tiga Bendera Merah sekaligus."
        },
        {
          "question": "Pada **Checklist 30 Detik (`5× Ya`)**, Anda mendapat 4 jawaban \"Ya\", tetapi poin ke-2 (\"Apakah ruang gerak bebas dari POI H1/H4 lawan terdekat?\") terjawab **\"Tidak\"** karena entry Buy berhadapan tepat dengan H4 Bearish Order Block. Apa keputusan yang sah?",
          "options": [
            "Tetap masuk menggunakan setengah lot sebagai uji coba",
            "**Lewati / Batalkan (`Skip`)** — seluruh gerbang bersifat wajib; satu jawaban \"Tidak\" menggugurkan setup tanpa kompromi",
            "Tetap Buy sambil menghapus Stop Loss agar punya ruang napas",
            "Langsung balik menjadi Sell tanpa menunggu Sweep atau MSS"
          ],
          "answerIndex": 1,
          "explanation": "Checklist bekerja sebagai gerbang AND (semua harus terpenuhi); berhadapan langsung dengan tembok POI HTF lawan menghambat ruang menuju target."
        },
        {
          "question": "Jika akun Anda sudah terkena batas **Circuit Breaker Harian (`2× SL` atau `-2%`)** pada sesi London pukul `16:30 WITA`, lalu pukul `21:00 WITA` terlihat setup Model ICT 2022 yang tampak bagus, apa tindakan benar sesuai Bendera Merah ke-5?",
          "options": [
            "Masuk dengan lot 2× lebih besar supaya impas hari itu juga",
            "**Tidak masuk posisi (`Stop Trading Hari Ini`)** dan biarkan sesi berakhir demi menjaga disiplin serta mencegah keputusan emosional",
            "Masuk menggunakan akun lain tanpa Stop Loss",
            "Meminta sinyal langsung ke grup media sosial"
          ],
          "answerIndex": 1,
          "explanation": "Batas rugi harian adalah pagar pelindung modal dan psikologis yang tidak boleh dilanggar dengan alasan setup \"terlihat bagus\"."
        },
        {
          "question": "Bagi trader XAU/USD yang ingin membangun konsistensi pertama dengan jadwal aktif sore hingga malam (**London & NY AM WITA/WIB**) serta struktur aturan paling jernih, model mana yang paling tepat dikunci sebagai **1 Model Utama**?",
          "options": [
            "Menggabungkan 4 model sekaligus setiap hari supaya sering entry",
            "**Model ICT 2022 (`Sweep → Displacement + MSS/CISD → Retracement FVG/OB`)** selama 30–50 sampel pertama",
            "Langsung fokus Turtle Soup tanpa filter POI H4",
            "Scalping random di timeframe M1 saat sesi rollover"
          ],
          "answerIndex": 1,
          "explanation": "Model ICT 2022 memiliki urutan sebab-akibat paling terstruktur, mudah dievaluasi di jurnal, dan ideal bagi sebagian besar jadwal sesi WITA/WIB."
        }
      ]
    }
  ];
  return { LEVELS, LESSONS };
});
