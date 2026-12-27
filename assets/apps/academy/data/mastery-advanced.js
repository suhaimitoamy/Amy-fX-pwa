/* Amy FX Academy — Bab 22 & Bagian VI Penuh (Bab 31–36)
 * Feynman & Visual Whiteboard Edition
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AmyAcademyPart4 = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  const LEVELS = [
    {
      "id": 7,
      "code": "Fase 07",
      "title": "ICT Institusional Lanjutan & Mapping Mandiri",
      "tagline": "Materi ICT lanjutan yang melengkapi fondasi eksekusi, ditutup dengan protokol pemetaan mandiri dari chart kosong."
    }
  ];

  const LESSONS = [
    {
      id: "breaker-mitigation-unicorn",
      number: 22,
      levelId: 3,
      bookFormat: true,
      feynmanStyle: true,
      title: "Breaker Block (BB), Mitigation Block & ICT Unicorn Model",
      subtitle: "Memahami mutasi benteng yang gagal: bedanya Breaker Block (ada Sweep) vs Mitigation Block (tanpa Sweep), plus kombinasi tertinggi ICT Unicorn.",
      readMinutes: 6,
      diagramId: "breaker-mitigation-unicorn",
      diagramAfterSection: 1,
      summary: "Breaker Block adalah bekas Order Block gagal yang didahului Sweep sebelum ditembus balik kencang; Mitigation Block adalah mutasi tanpa Sweep; dan irisan Breaker + FVG melahirkan model ICT Unicorn.",
      bookSections: [
        {
          "number": "22.1",
          "heading": "Mengapa Benteng yang Jebol Justru Jadi Area Paling Kuat?",
          "calloutTop": {
            "tone": "info",
            "kicker": "Pegang Konsep Ini",
            "body": "**Order Block yang jebol keras ke sisi berlawanan** bukanlah gambar jelek yang harus dihapus — ia baru saja berubah menjadi **Breaker Block (`BB`)** yang menjebak trader lawan!"
          },
          "paragraphs": [
            "**Breaker Block (`BB`) adalah** bekas *Order Block* yang gagal menahan harga, didahului oleh aksi penyapuan puncak atau lembah sebelumnya (**Sweep**), lalu ditembus balik dengan dorongan cepat ber-`FVG` sehingga berubah peran menjadi pijakan pembalikan arah.",
            "Kenapa area bekas jebol ini punya tenaga sangat besar saat diuji ulang? Bayangkan ratusan trader yang tadi membeli di *Order Block* dan terjebak minus besar saat harga tiba-tiba menembus ke bawah — begitu harga memantul naik kembali menyentuh area masuk mereka (**Breaker**), mereka panik menutup posisi agar impas sambil beradu dengan order *Sell* baru institusi!"
          ],
          "media": [
            {
              "src": "images/sketches/bab-22.svg",
              "alt": "Sketsa perbandingan Bullish Breaker Block + Unicorn Setup vs Bearish Mitigation Block",
              "caption": "Kunci membedakan keduanya: Breaker Block wajib punya langkah sapuan High/Low dulu; Mitigation Block gagal membentuk puncak/dasar baru sebelum patah."
            }
          ]
        },
        {
          "number": "22.2",
          "heading": "Breaker Block vs Mitigation Block: Satu Detail Kritis Pembeda",
          "paragraphs": [
            "Keduanya sama-sama membalikkan arah struktur yang gagal, tapi ada satu pembeda yang wajib kamu kenali di grafik:"
          ],
          "bullets": [
            "**`Breaker Block` (Lebih Kuat — Wajib Ada Sweep):** Pada *Bullish Breaker*, harga mencetak `High`, turun menyapu `Low` lama (`SSL`), lalu meledak naik menembus `High` tadi. Area puncak gagal di antara keduanya berubah jadi lantai **`Bullish Breaker Block`**.",
            "**`Mitigation Block` (Tanpa Sweep Baru):** Harga gagal mencetak `High` yang lebih tinggi (cuma *Lower High*), lalu langsung patah turun menembus lembah. Karena tidak ada *Sweep* bensin dulu, kekuatan `Mitigation Block` berada satu tingkat di bawah `Breaker Block`."
          ]
        },
        {
          "number": "22.3",
          "heading": "ICT Unicorn Model: Saat Breaker Block Bertemu FVG",
          "paragraphs": [
            "Di antara semua pola zona harga ICT, kombinasi **Breaker Block yang beririsan tepat di titik harga yang sama dengan Fair Value Gap (`FVG`)** dijuluki **`ICT Unicorn`** karena sangat jarang muncul tetapi punya daya pantul luar biasa tinggi.",
            "Cara mencarinya mudah: ketika harga meledak menembus *Order Block* lama (`Breaker`) dan tepat di seberang garis body Breaker itu terbuka celah `FVG` (`BISI/SIBI`), tandai **kotak irisan kedua zona tersebut**. Pasang *Limit Order* hanya di kotak irisan ini saat retest!"
          ],
          "exampleBox": {
            "title": "Contoh Membaca Bullish Breaker & Unicorn di Gold (`XAU/USD` M15)",
            "rows": [
              {
                "label": "1. Sapuan Bensin",
                "detail": "Gold sempat naik ke `2.652`, lalu turun menyapu `SSL` di `2.642` (menghancurkan *Bullish OB* lama di `2.646–2.648`)."
              },
              {
                "label": "2. Ledakan & Irisan Unicorn",
                "detail": "Dari `2.642`, harga melesat naik menutup Body penuh jauh di atas `2.652` sambil meninggalkan `Bullish FVG` di `2.647–2.650`. Kotak `2.647–2.648` tempat bertemunya bekas OB `2.646–2.648` (**Breaker**) dengan **FVG** itulah titik **Unicorn BUY** paling presisi!"
              }
            ]
          }
        },
        {
          "number": "22.4",
          "heading": "Aturan Keamanan Sebelum Memilih Breaker & Unicorn",
          "paragraphs": [
            "Meskipun kuat, tidak setiap irisan Breaker dan FVG wajib diambil di sembarang tempat. Pastikan seluruh setup tetap selaras dengan **Daily Bias** dan muncul di jam **London (`15:00–18:00 WITA / 14:00–17:00 WIB`)** atau **NY AM (`20:00–23:00 WITA / 19:00–22:00 WIB`)**.",
            "Jika sebuah *Bullish Breaker* muncul tepat menabrak batas `PDH` atau jauh di zona mahal *Premium*, tahan tanganmu — prinsip beli murah dan jual mahal tetap menang di atas nama pola apa pun.",
            "Terakhir, selalu ingat penempatan **Stop Loss** yang aman: jangan letakkan SL tepat di tengah kotak Breaker karena ekor retracement *Gold* sering menguji batas bawah kotak terlebih dahulu; beri ruang di balik puncak/dasar **Sweep** pembentuknya."
          ]
        }
      ],
      keyTakeaways: [
        "**`Breaker Block`** lahir dari *Order Block* gagal yang didahului oleh **Sweep** likuiditas lalu ditembus balik ber-`FVG`.",
        "**`Mitigation Block`** berbalik arah dari kegagalan mencetak puncak/lembah baru (*tanpa Sweep* terlebih dahulu).",
        "Irisan **Breaker Block + FVG** di garis harga yang sama disebut **`ICT Unicorn Model`** — prioritas nomor satu dalam hierarki PD Array.",
        "Tetap saring memakai Bias HTF, Killzone, dan lokasi Discount/Premium sebelum menekan entry."
      ],
      bridgeNext: "Setelah menguasai semua jenis blok entry hingga Unicorn, sekarang kita cek dua pemicu pergantian arah yang paling sering bikin bingung saat di layar cepat: **CISD vs MSS** di **Bab 23**!",
      conceptBlocks: [
        {
          "heading": "Breaker Block, Mitigation Block & ICT Unicorn",
          "paragraphs": [
            "Breaker Block terbentuk saat OB gagal didahului Sweep lalu ditembus Displacement; Mitigation Block patah tanpa Sweep; kombinasi Breaker Block + FVG disebut ICT Unicorn Model."
          ]
        }
      ],
      mappingSteps: [
        "Amati setiap penyapuan High/Low yang diikuti ledakan balik menjebol struktur lawan ber-FVG.",
        "Tandai bekas candle OB yang tertembus sebagai zona Breaker Block.",
        "Cek apakah ada kotak FVG tepat bertindih di atas Breaker Block tersebut untuk menandai zona Unicorn."
      ],
      decisionTree: [
        {
          "condition": "Setelah menyapu SSL, harga melonjak menembus high dan membuka FVG tepat menimpa bekas Bearish OB sebelumnya.",
          "action": "Terbentuk **ICT Unicorn Bullish** — pasang Buy Limit pada area irisan Breaker + FVG di zona Discount."
        },
        {
          "condition": "Struktur berbalik naik tanpa didahului sapuan Low lama (hanya Higher Low).",
          "action": "Itu adalah **Mitigation Block**, bukan Breaker Block — pastikan konfirmasi MSS dan HTF lebih ketat."
        }
      ],
      failedCase: {
        "title": "Mengira Semua Support Tembus Adalah Breaker Block",
        "context": "Trader menandai sembarang candle di tengah konsolidasi sebagai Breaker tanpa ada Sweep High/Low atau ledakan FVG.",
        "whyFailed": "Tanpa adanya likuiditas yang disapu sebelumnya serta Displacement, harga terus menembus kotak tersebut bolak-balik."
      },
      validRules: [
        "Wajib ada Sweep + penembusan OB dengan Displacement ber-FVG untuk Breaker valid.",
        "Prioritaskan setup ketika Breaker Block beririsan dengan FVG (Unicorn)."
      ],
      invalidRules: [
        "Menyebut area yang belum menyapu likuiditas sama sekali sebagai Breaker Block.",
        "Entry di zona Unicorn yang berada persis menabrak HTF resistance atau di luar Killzone."
      ],
      xauScenario: {
        "context": "Gold menyapu SSL `2.642`, membalikkan Bearish OB `2.646–2.648`, dan membuka Bullish FVG `2.647–2.650`.",
        "steps": [
          "Tandai zona irisan `2.647–2.648` sebagai titik Unicorn BUY.",
          "Pasang limit di `2.647,50` dengan SL di bawah `2.641` dan target `PDH 2.665`."
        ]
      },
      goldenRules: [
        "Ketika perangkap Stop Hunt dan kekosongan FVG jatuh di kotak harga yang persis sama, di sanalah institusi paling suka menancapkan pijakan pembalikan."
      ],
      practiceCta: {
        "label": "Pantau Zona +BB / -BB Live di Chart Gold",
        "description": "Buka Chart Gold di Mapping Cockpit untuk melihat deteksi otomatis Breaker Block (+BB cyan / -BB oranye) beserta prioritasnya.",
        "href": "../mapping/index.html"
      },
      quiz: [
        {
          "question": "Apa syarat struktur mutlak yang membedakan **Bearish Breaker Block (`-BB`)** dari **Bearish Mitigation Block (`-MB`)**?",
          "options": [
            "**Breaker Block** wajib didahului **Sweep membentuk High baru (`HH` mengambil `BSL`)** sebelum menembus Swing Low, sedangkan **Mitigation Block** gagal membentuk High baru (*Lower High*)",
            "Breaker Block hanya muncul di timeframe Daily, sedangkan Mitigation Block hanya di M1",
            "Mitigation Block tidak memerlukan Displacement, sedangkan Breaker tidak perlu mematahkan struktur",
            "Keduanya sama persis, hanya berbeda warna kotak"
          ],
          "answerIndex": 0,
          "explanation": "Perbedaan inti ICT: Breaker selalu diawali Liquidity Sweep (HH atau LL baru) sebelum ditembus balik, sedangkan Mitigation gagal mencapai swing ekstrem sebelumnya."
        },
        {
          "question": "Dalam **ICT Unicorn Model**, dua elemen apa yang wajib tumpang tindih (*overlap*) pada rentang harga yang sama?",
          "options": [
            "Indikator osilator dan Moving Average 200",
            "**Breaker Block** dan **Fair Value Gap (`FVG`)** hasil dorongan Displacement yang sama",
            "Asia High dan Weekly Open saja",
            "Dua candlestick Doji yang bersebelahan"
          ],
          "answerIndex": 1,
          "explanation": "ICT Unicorn adalah irisan tumpang tindih antara kotak Breaker Block dengan kotak FVG dari dorongan Displacement yang mematahkan struktur."
        },
        {
          "question": "Harga membentuk Bullish Breaker di `2.640–2.642` (setelah sweep SSL `2.637` dan menembus Swing High `2.645`). Saat retracement, candle `M5` menutup **`Body Close` penuh di `2.638,50`**. Apa keputusan mekanis yang benar?",
          "options": [
            "Langsung Buy dua kali lipat karena harga makin murah",
            "Menunggu 5 candle lagi sambil menghapus Stop Loss",
            "**Setup Bullish Breaker batal sepenuhnya** karena `Body Close` sudah menembus keluar batas bawah Breaker — jangan entry Buy",
            "Pindah ke M1 untuk mencari alasan tetap Buy"
          ],
          "answerIndex": 2,
          "explanation": "Body Close yang menembus keluar seluruh rentang Breaker Block menandakan institusi tidak lagi mempertahankan zona tersebut."
        },
        {
          "question": "Anda menemukan Bearish **Mitigation Block** (tanpa sweep di puncak) pada `M5`, namun tidak ada `FVG` yang bertumpuk dan Bias `H1` sedang **Bullish** kuat. Tindakan terbaik?",
          "options": [
            "Tetap Sell karena Mitigation Block selalu akurat 90%",
            "**Lewati (*skip*) setup** — Mitigation Block tanpa sweep, tanpa FVG, dan melawan Bias H1 memiliki probabilitas rendah",
            "Entry Sell dengan lot 2× lebih besar",
            "Menggeser garis supaya terlihat seperti Breaker Block"
          ],
          "answerIndex": 1,
          "explanation": "Mitigation Block memiliki daya tolak lebih rendah daripada Breaker dan wajib didukung FVG serta searah Bias HTF."
        },
        {
          "question": "Di mana penempatan **Stop Loss** paling logis saat mengeksekusi **Bearish Unicorn** (Breaker `2.650–2.652,40` + FVG `2.649,20–2.651,80`, puncak sweep di `2.654,50`)?",
          "options": [
            "Tepat di `2.651,90` supaya jarak SL sangat tipis `$0,50`",
            "**Di atas puncak sweep** (misalnya `2.655,00` termasuk buffer spread) atau minimal di atas batas atas Breaker jika puncak terlalu jauh",
            "Tanpa SL karena Unicorn tidak mungkin gagal",
            "Di bawah harga entry saat ini"
          ],
          "answerIndex": 1,
          "explanation": "Puncak sweep adalah titik invalidasi struktural. Menempatkan SL di atas puncak sweep + buffer spread melindungi posisi dari retest wick XAU/USD."
        }
      ]
    },

    {
      id: "bpr-nwog-ndog-imbalance",
      number: 31,
      levelId: 5,
      bookFormat: true,
      feynmanStyle: true,
      title: "Balanced Price Range (BPR), Volume Imbalance & Gap Pembukaan (NWOG / NDOG)",
      subtitle: "Memahami tiga konsep ketidakseimbangan lanjutan: Balanced Price Range (BPR), Volume Imbalance (VI), serta magnet Gap Pembukaan Minggu & Hari (NWOG / NDOG).",
      readMinutes: 6,
      diagramId: "bpr-nwog-ndog",
      diagramAfterSection: 1,
      summary: "BPR adalah irisan dua FVG berlawanan dari pembalikan V-shape cepat; Volume Imbalance adalah celah antar Body candle; sedangkan NWOG dan NDOG bertindak sebagai garis magnet harga sepanjang minggu.",
      bookSections: [
        {
          "number": "31.1",
          "heading": "Balanced Price Range (`BPR`): Saat Dua Celah FVG Bertabrakan",
          "calloutTop": {
            "tone": "info",
            "kicker": "Masuk Wilayah Lanjutan",
            "body": "Jika satu `FVG` sudah kuat, bayangkan kekuatan **dua `FVG` berlawanan arah yang tumpang-tindih di angka harga yang persis sama** — itulah **`BPR`**!"
          },
          "paragraphs": [
            "**Balanced Price Range (`BPR`) adalah** zona irisan tempat bertemunya dua kotak `FVG` berlawanan arah (`SIBI` turun dan `BISI` naik) akibat pembalikan harga berbentuk huruf **V** yang sangat tajam.",
            "Mekanismenya sederhana: harga awalnya jatuh kencang meninggalkan **SIBI** (celah merah), lalu menyapu likuiditas bawah dan langsung melesat balik ke atas seketika meninggalkan **BISI** (celah hijau) melewati kotak SIBI tadi! Irisan tempat SIBI dan BISI tumpang-tindih itu secara otomatis menyeimbangkan harga ke dua sisi sekaligus — dan saat harga retest kembali ke sana, pantulannya sering kali super akurat."
          ],
          "media": [
            {
              "src": "images/sketches/bab-31.svg",
              "alt": "Sketsa BPR (irisan SIBI dan BISI), Volume Imbalance (celah antar Body), serta NWOG dan NDOG",
              "caption": "Empat alat institusional lanjutan: BPR untuk pantulan cepat V-shape, Volume Imbalance untuk celah mikro, dan NWOG/NDOG sebagai kompas magnet gap."
            }
          ]
        },
        {
          "number": "31.2",
          "heading": "Volume Imbalance (`VI`): Celah Tersembunyi Antar-Body Candle",
          "paragraphs": [
            "Di `XAU/USD`, kadang dua candle yang bersebelahan tampak seperti **tidak ada `FVG`** karena ekor (*wick*) keduanya masih saling bersentuhan, **tetapi antara harga `Close` candle ke-1 dan harga `Open` candle ke-2 terdapat lompatan celah kosong**. Itulah **`Volume Imbalance (VI)`**.",
            "Di grafik `H1` atau `H4` Gold, celah tipis antar-body tersebut sering berfungsi sebagai titik sentuh presisi atau **batas akhir SL/entry** ketika pasar tidak meninggalkan FVG 3-candle yang lebar."
          ]
        },
        {
          "number": "31.3",
          "heading": "NWOG & NDOG: Kompas Magnet Pembukaan Minggu & Hari",
          "paragraphs": [
            "Setiap awal minggu dan awal hari menurut jam bank New York (`17:00 NY`), pasar emas berhenti sejenak lalu membuka lagi dengan sedikit lompatan harga (*Gap*):"
          ],
          "bullets": [
            "**`NWOG` (`New Week Opening Gap`):** Jarak antara harga **Close Jumat `17:00 NY`** (`Sabtu ~05:00 WITA / 04:00 WIB` EDT) dan **Open Minggu `17:00 NY`** (`Senin ~06:00 WITA / 05:00 WIB`). Tarik kotak + garis tengah **`50% CE`** pada gap ini dan biarkan aktif di chart selama **2–4 minggu**!",
            "**`NDOG` (`New Day Opening Gap`):** Jarak antara harga **Close harian `17:00 NY`** dan pembukaan sesi hari baru. Gap harian ini sangat sering didatangi kembali (*filled*) atau bertindak sebagai *Support/Resistance* algoritmis di jam London/NY.",
            "**Cara Pakai Praktis:** Kalau Gold dibuka naik besar di Senin subuh meninggalkan `NWOG $12` di bawah, garis `NWOG` itu menjadi magnet **Draw on Liquidity (`DOL`)** ketika sesi London/NY mencari koreksi."
          ],
          "exampleBox": {
            "title": "Menggunakan `NWOG` sebagai Magnet & Filter di Gold Senin–Rabu",
            "rows": [
              {
                "label": "Penandaan Senin Pagi",
                "detail": "Close Jumat `2.642,00`, Open Senin pagi `2.650,00` → gambar kotak **`NWOG 2.642–2.650`** dengan garis tengah **`50% CE = 2.646,00`**."
              },
              {
                "label": "Fungsi Di Chart",
                "detail": "Saat Selasa London harga turun menyentuh `2.646,00` (`50% NWOG`) yang juga bertepatan dengan `Bullish FVG H1`, area ini menjadi titik pantul BUY institusional dengan `Target = PWH`."
              }
            ]
          }
        },
        {
          "number": "31.4",
          "heading": "Jangan Menjadikan NWOG/NDOG Sebagai Sinyal Entry Buta",
          "paragraphs": [
            "Sama seperti `NY Midnight Open`, garis `NWOG` dan `NDOG` adalah **peta kompas dan zona tunggu (*POI*)**, bukan tombol *Limit Order* otomatis tanpa konfirmasi.",
            "Jika gap Senin pagi sangat lebar (misal `$25` akibat berita akhir pekan), harga tidak wajib langsung menutup seluruhnya di hari Senin — ia bisa melaju dulu beberapa hari sebelum kembali ke `NWOG`. Selalu tunggu reaksi `M5/M15` (`Sweep` + `MSS/iFVG`) saat harga menyentuh kotak gap tersebut."
          ]
        }
      ],
      keyTakeaways: [
        "**`BPR`** adalah irisan dua FVG berlawanan (`SIBI + BISI`) akibat pembalikan V-shape cepat — bertindak sebagai tembok pantulan ganda.",
        "**`Volume Imbalance`** adalah celah kosong di antara *Close* dan *Open* dua *Body* candle berurutan meski ekornya masih bersentuhan.",
        "**`NWOG`** (`Close Jumat 17:00 NY ↔ Open Minggu 17:00 NY`) dan **`NDOG`** tetap aktif sebagai magnet serta zona pantulan (`50% CE`) sepanjang minggu.",
        "Selalu gabungkan kotak `BPR` atau `NWOG/NDOG` dengan konfirmasi `MSS/CISD` di jam aktif sebelum masuk posisi."
      ],
      bridgeNext: "Setelah menguasai peta ketidakseimbangan tingkat lanjut, sekarang kita pelajari alat deteksi kebohongan pasar yang paling disukai trader institusional: membandingkan grafik **Gold (`XAU/USD`) vs Silver (`XAG/USD`) & `DXY`**. Lanjut ke **Bab 32: SMT Divergence Gold**.",
      conceptBlocks: [
        {
          "heading": "BPR, Volume Imbalance & NWOG/NDOG",
          "paragraphs": [
            "BPR memadukan SIBI dan BISI yang bertindih akibat pembalikan V-shape; Volume Imbalance adalah gap antar Body; NWOG/NDOG adalah opening gap mingguan/harian berdasarkan patokan 17:00 NY."
          ]
        }
      ],
      mappingSteps: [
        "Setiap Senin pagi WITA/WIB, tandai kotak NWOG (Close Jumat 17:00 NY ke Open Minggu 17:00 NY) beserta 50% CE-nya.",
        "Pada pembalikan V-shape tajam pasca-sweep, periksa apakah SIBI dan BISI bertindih membentuk zona BPR.",
        "Gunakan BPR, Volume Imbalance, dan NWOG sebagai filter POI atau target DOL, tetap menunggu konfirmasi struktur LTF."
      ],
      decisionTree: [
        {
          "condition": "Harga turun memasuki area 50% NWOG yang sejajar dengan FVG H1 dan memicu MSS naik di M5 saat London Killzone.",
          "action": "**Konfluensi Tinggi** — siapkan skenario Buy menuju target DOL atas."
        },
        {
          "condition": "Senin subuh Gold gap naik $22 lalu langsung FOMO Sell hanya karena berpikir \"semua gap pasti langsung ditutup detik itu juga\".",
          "action": "**Berbahaya!** Gap lebar bisa menunggu berhari-hari sebelum diisi; jangan melawan Displacement tanpa konfirmasi."
        }
      ],
      failedCase: {
        "title": "Asal Klik Counter-Trend di Senin Pagi Hanya Demi Menutup NWOG",
        "context": "Gold membuka gap naik besar karena konflik geopolitik akhir pekan dan terus menanjak di sesi Asia/London, sementara trader nekat melawan arah menjual buta.",
        "whyFailed": "Menganggap NWOG sebagai kewajiban mekanis penutupan instan tanpa menunggu penolakan struktur maupun konfirmasi MSS."
      },
      validRules: [
        "Simpan garis NWOG beserta 50% CE selama 2–4 minggu sebagai referensi POI & DOL.",
        "Gabungkan BPR dan Volume Imbalance dengan bias HTF dan jam Killzone."
      ],
      invalidRules: [
        "Melawan tren kuat hanya karena ingin mengejar penutupan NWOG.",
        "Menggambar terlalu banyak NDOG lama hingga menutup seluruh layar grafik."
      ],
      xauScenario: {
        "context": "Jumat close `2.642`, Senin open `2.650` (`50% NWOG = 2.646`), sekaligus selaras dengan Bullish FVG H1.",
        "steps": [
          "Tandai `2.642–2.650` sebagai magnet/POI mingguan.",
          "Saat harga turun menguji `2.646` di sesi NY dengan MSS naik M5, ambil Buy menuju PWH."
        ]
      },
      goldenRules: [
        "BPR menunjukkan pertarungan cepat yang sudah selesai dimenangkan satu pihak, sedangkan NWOG/NDOG menjadi catatan memori institusi sepanjang pekan."
      ],
      practiceCta: {
        "label": "Amati BPR & Level Pembukaan di Chart Gold Mapping",
        "description": "Buka Chart Gold di Cockpit Mapping untuk menandai kotak NWOG/NDOG pembukaan dan memantau reaksi BPR saat Killzone aktif.",
        "href": "../mapping/index.html"
      },
      quiz: [
        {
          "question": "Mengapa **Balanced Price Range (BPR)** sering memantulkan harga lebih awal sebelum retracement sempat menjangkau Order Block di belakangnya?",
          "options": [
            "Karena BPR selalu berada tepat di garis pembukaan bulan",
            "Karena pita harga BPR telah mengalami **repricing dua arah (irisan BISI dan SIBI)** sehingga pihak terakhir memegang kendali penuh dan mempertahankan tepi zona itu secara agresif",
            "Karena Order Block tidak berfungsi di XAU/USD",
            "Karena spread pada BPR selalu nol"
          ],
          "answerIndex": 1,
          "explanation": "Irisan ganda antara BISI dan SIBI menandakan area keseimbangan baru dengan tekanan order flow dominan mengikuti impuls pembalikan terakhir."
        },
        {
          "question": "Harga turun cepat meninggalkan `SIBI` (`2.650,00–2.654,00`), lalu membalik tajam naik meninggalkan `BISI` (`2.651,00–2.655,00`). Di rentang harga berapa zona **Bullish BPR** terbentuk?",
          "options": [
            "Seluruh `2.650,00 – 2.655,00`",
            "**`2.651,00 – 2.654,00`** (pita irisan tumpang-tindih antara batas bawah tertinggi hingga batas atas terendah)",
            "Hanya di bawah `2.650,00`",
            "Hanya di atas `2.655,00`"
          ],
          "answerIndex": 1,
          "explanation": "Intersection dua rentang adalah [max(low1, low2), min(high1, high2)] yaitu 2.651,00 hingga 2.654,00."
        },
        {
          "question": "Bagaimana ciri objektif yang membedakan **Volume Imbalance (VI)** yang valid dengan **FVG standar** serta gap noise broker?",
          "options": [
            "VI adalah celah murni antar-body **Close candle 1 dan Open candle 2** (walau wick masih bersentuhan) yang terjadi di dalam kaki Displacement sesi aktif, berbeda dari FVG yang harus menyisakan jarak bebas antar-wick candle 1 dan 3",
            "VI harus memiliki jarak kosong minimal `$20` tanpa wick",
            "VI hanya boleh diukur di antara Jumat dan Senin",
            "VI dan FVG persis identik tanpa perbedaan"
          ],
          "answerIndex": 0,
          "explanation": "Volume Imbalance membaca diskontinuitas harga antara penutupan body candle pertama dan pembukaan body candle kedua selama ekspansi bervolume tinggi."
        },
        {
          "question": "Senin pagi pukul `06:10 WITA / 05:10 WIB`, Gold dibuka dengan gap naik `$12` di atas Close Jumat (`NWOG`). Apa sikap paling tepat?",
          "options": [
            "Langsung menekan Sell Market di `06:10 WITA` karena seluruh gap selalu tutup sebelum jam `08:00`",
            "Menandai kotak **NWOG + garis `50% CE`** sebagai target DOL potensial, menghindari trading saat spread pembukaan melebar `5–10×`, lalu menunggu Sweep + Bearish MSS M5 di **London atau NY AM Killzone**",
            "Menghapus seluruh garis historis NWOG dari pekan lalu",
            "Menganggap gap pembukaan sebagai tanda pasar tutup"
          ],
          "answerIndex": 1,
          "explanation": "NWOG berfungsi sebagai referensi mingguan dan target DOL dalam Killzone, bukan pemicu entry spekulatif pada jam pembukaan dengan Liquidity tipis."
        },
        {
          "question": "Setelah menyentuh satu kali di hari Senin siang, apakah garis batas dan **`50% CE` NWOG** langsung dihapus dari chart?",
          "options": [
            "Ya, langsung hapus agar chart bersih",
            "**Tidak** — pertahankan NWOG sepanjang pekan (bahkan 2–4 pekan ke depan) karena algoritma sering menggunakannya berulang kali sebagai titik reaksi atau target DOL",
            "Hanya dipakai di timeframe M1 saja",
            "Hapus setiap jam `12:00 WITA`"
          ],
          "answerIndex": 1,
          "explanation": "NWOG bertahan sebagai referensi keseimbangan institusional multi-minggu yang kerap memengaruhi pergerakan XAU/USD hingga akhir minggu bahkan bulan."
        }
      ]
    },

    {
      id: "smt-divergence-gold",
      number: 32,
      levelId: 5,
      bookFormat: true,
      feynmanStyle: true,
      title: "SMT Divergence: Membaca Jejak Manipulasi Gold vs Silver (XAG) & DXY",
      subtitle: "Mengungkap kebohongan pasar lewat alat pembanding saudara kembar Gold (`XAU/USD`) vs Silver (`XAG/USD`) dan Indeks Dolar (`DXY`) pada jam yang persis sama.",
      readMinutes: 6,
      diagramId: "smt-divergence-gold",
      diagramAfterSection: 1,
      summary: "SMT Divergence adalah \"detektor kebohongan\" antar-aset berkorelasi. Saat Gold mencetak puncak/lembah baru untuk menyapu SL sementara Silver gagal mencetaknya pada jam yang sama, itu jejak kuat manipulasi pembalikan.",
      bookSections: [
        {
          "number": "32.1",
          "heading": "Apa Itu SMT Divergence? Detektor Kebohongan Pasar",
          "calloutTop": {
            "tone": "info",
            "kicker": "Alat Rahasia Smart Money",
            "body": "Kalau satu saudara kembar lari melewati garis batas tetapi kembarannya **menolak ikut menembus pada jam yang persis sama**, hampir pasti salah satunya sedang **menipu**!"
          },
          "paragraphs": [
            "**SMT Divergence (`Smart Money Technique`) adalah** keretakan korelasi antara dua aset yang seharusnya bergerak sejalan (`XAU/USD` Gold vs `XAG/USD` Silver) atau berlawanan arah (`XAU/USD` vs Indeks Dolar `DXY`) tepat pada puncak atau lembah penting.",
            "Karena Gold dan Silver sama-sama logam mulia yang dipengaruhi Dolar AS, secara normal kalau Gold mencetak *Higher High* menembus puncak jam 15:00, Silver juga harus mencetak *Higher High*. Ketika pada waktu yang sama (`15:00` vs `15:00`) Gold menembus puncak **`PDH/BSL`** tetapi Silver malah berhenti mencetak **`Lower High`**, topengnya terbuka: **kenaikan Gold barusan cuma aksi Stop Hunt (`Liquidity Sweep`)!**"
          ],
          "media": [
            {
              "src": "images/sketches/bab-32.svg",
              "alt": "Sketsa SMT Divergence Bearish: XAU/USD mencetak Higher High menyapu BSL sementara XAG/USD gagal mencetak Lower High pada jam yang sama",
              "caption": "Bandingkan puncak/lembah di jam yang SAMA: jika XAU tembus tetapi XAG menolak tembus, peluang pembalikan (Sweep) melompat tajam!"
            }
          ]
        },
        {
          "number": "32.2",
          "heading": "Cara Membaca Bearish SMT & Bullish SMT dengan `XAG/USD` dan `DXY`",
          "paragraphs": [
            "Siapkan grafik **2 panel sejajar** (atau overlay cepat) berisi **`XAUUSD` vs `XAGUSD`** dan sesekali cek **`DXY`**:"
          ],
          "table": {
            "caption": "Panduan Cepat Membaca SMT Divergence pada `XAU/USD`",
            "headers": [
              "Jenis Sinyal",
              "Kondisi di Gold (`XAU/USD`)",
              "Kondisi Pembanding (`XAG/USD` & `DXY`)"
            ],
            "rows": [
              [
                "**Bearish SMT (Siap SELL)**",
                "Cetak **Higher High** menyapu `BSL/PDH`",
                "**`XAGUSD` gagal tembus** (cetak *Lower High*) atau **`DXY` cetak *Higher Low*** (gagal bikin *Lower Low*)"
              ],
              [
                "**Bullish SMT (Siap BUY)**",
                "Cetak **Lower Low** menyapu `SSL/PDL`",
                "**`XAGUSD` gagal jebol** (cetak *Higher Low*) atau **`DXY` cetak *Lower High*** (gagal bikin *Higher High*)"
              ],
              [
                "**Bukan SMT (Konfirmasi Run!)**",
                "Cetak *Higher High* kuat menembus `BSL`",
                "**`XAGUSD` ikut menembus *Higher High*** serempak (dan `DXY` jebol *Lower Low*) → **waspada Liquidity Run!**"
              ]
            ]
          },
          "paragraphsAfter": [
            "Poin terakhir pada tabel di atas sering menyelamatkan akun pemula dari jebakan *counter-trend*: kalau Gold, Silver, dan DXY kompak mendorong ke arah yang selaras saat rilis berita atau jam ekspansi, artinya tidak ada kebohongan antar-aset — biarkan harga melaju searah **Liquidity Run** sampai mencapai kolam likuiditas HTF berikutnya."
          ]
        },
        {
          "number": "32.3",
          "heading": "3 Syarat Mutlak agar Tidak Tertipu SMT Palsu",
          "paragraphs": [
            "Jangan menganggap setiap selisih tipis di candle `M1` sebagai SMT Divergence! Patuhi tiga aturan penyaring ini:"
          ],
          "numbered": [
            "**Wajib pada Jam yang Sama & Timeframe Bermakna (`H4`, `H1`, atau `M15`):** Selalu cocokkan puncak pukul `20:30` Gold dengan puncak pukul `20:30` Silver — jangan membandingkan puncak pagi dengan puncak malam!",
            "**Harus Terjadi di Level Kunci (`PDH/PDL`, `Asia H/L`, `HTF FVG/OB`):** SMT di tengah range kosong tanpa menyentuh kolam likuiditas tidak punya tenaga.",
            "**SMT Bukan Tombol Entry Sendirian:** Begitu melihat `SMT`, jangan langsung klik tanpa lihat struktur — tetap tunggu konfirmasi **`MSS`, `CISD`, atau `iFVG`** di `M5` agar kamu tahu pasti bahwa pembalikan sudah dimulai!"
          ],
          "exampleBox": {
            "title": "Studi Kasus SMT pada NY Open (`20:30 WITA / 19:30 WIB` EDT)",
            "rows": [
              {
                "label": "Detik Sapuan (`20:35`)",
                "detail": "Gold melesat ke `2.662,00` melewati `Asia High 2.658`. Kamu cek `XAGUSD` pada candle `M15` `20:30` yang sama: Silver tertahan di `$31,25`, masih di bawah puncaknya `$31,40` (**`Bearish SMT`**!)."
              },
              {
                "label": "Eksekusi Aman",
                "detail": "Karena tahu `2.662` ini berbau jebakan, kamu tidak FOMO Buy. Begitu `M5` mencetak *Bearish iFVG* / `MSS` ke bawah, eksekusi SELL membawa Gold jatuh ke `2.644` (`+180 pips`)."
              }
            ]
          }
        },
        {
          "number": "32.4",
          "heading": "Mana Lebih Kuat: SMT Terhadap Silver (`XAG`) atau `DXY`?",
          "paragraphs": [
            "Banyak trader bertanya apa yang harus dilakukan bila Gold dan Silver sama-sama menembus puncak (`Non-SMT`), sementara **Indeks Dolar (`DXY`)** pada jam yang persis sama menolak mencetak *Lower Low* baru. Jawabannya tegas: **sinyal SMT terhadap `DXY` tetap sah dan sangat berbobot** karena harga emas di dunia berdenominasi Dolar AS secara langsung.",
            "Biasakan mengecek dua layar pendamping itu hanya ketika Gold menyentuh level penting (`PDH/PDL`, `PWH/PWL`, atau batas `Asia High/Low`) di dalam **Killzone**. Dengan cara itu chart tetap bersih, pikiran tidak pusing oleh kebisingan `M1`, dan kamu langsung tahu kapan sapuan harga hanyalah pancingan."
          ]
        }
      ],
      keyTakeaways: [
        "**SMT Divergence** membongkar manipulasi saat `XAU/USD` dan `XAG/USD` (atau `DXY` terbalik) gagal bergerak sinkron di level ekstrem pada jam yang sama.",
        "**Bearish SMT:** Gold bikin *Higher High* (`sweep BSL`), Silver bikin *Lower High*; **Bullish SMT:** Gold bikin *Lower Low* (`sweep SSL`), Silver bikin *Higher Low*.",
        "Jika Gold dan Silver **serempak menembus** level bersamaan (dan `DXY` ikut kompak berlawanan), jangan counter-trend karena berpotensi besar **Liquidity Run**!",
        "`SMT` bekerja sebagai **penguat konfirmasi (`confluence`)**, selalu eksekusi setelah `MSS` atau `iFVG` terbentuk."
      ],
      bridgeNext: "Dengan menguasai `SMT Divergence`, matamu kini bisa mendeteksi titik putar balik paling tajam. Bagaimana jika kita menyatukan titik balik itu ke dalam **satu peta utuh perjalanan besar dari awal konsolidasi sampai akhir perjalanan**? Lanjut ke **Bab 33: Market Maker Buy & Sell Model (`MMXM`)**.",
      conceptBlocks: [
        {
          "heading": "SMT Divergence: XAU/USD vs XAG/USD & DXY",
          "paragraphs": [
            "SMT Divergence mendeteksi manipulasi saat aset berkorelasi gagal mengonfirmasi titik ekstrem pada jam yang sama di level kunci HTF/Killzone, membantu membedakan Liquidity Sweep dari Liquidity Run."
          ]
        }
      ],
      mappingSteps: [
        "Buka grafik pembanding XAGUSD (Silver) dan DXY di sebelah chart XAUUSD.",
        "Saat Gold menyapu PDH/PDL atau Asia H-L pada H1/M15, cek apakah Silver dan DXY bergerak kompak atau membentuk divergensi di jam yang sama.",
        "Gunakan SMT sebagai penguat konfirmasi, lalu eksekusi setelah MSS/CISD atau iFVG muncul di M5."
      ],
      decisionTree: [
        {
          "condition": "Gold menembus PDH saat NY Open sementara Silver gagal menembus High sebanding di jam yang sama, lalu M5 mencetak Bearish MSS.",
          "action": "**Sinyal Sweep tervalidasi kuat (`SMT` + `MSS`)** — eksekusi skenario Sell menuju IRL/SSL."
        },
        {
          "condition": "Gold menembus PDH sementara Silver ikut menembus High-nya kencang dan DXY menembus Low-nya di saat bersamaan.",
          "action": "Pasar bergerak kompak (**Non-SMT**) — hindari melawan arah karena berisiko tinggi terjadi **Liquidity Run**."
        }
      ],
      failedCase: {
        "title": "Langsung Klik Order Hanya Karena Melihat SMT Di M1 Tanpa Struktur",
        "context": "Trader melihat perbedaan puncak 1 menit antara XAU dan XAG di luar level kunci lalu langsung Sell tanpa menunggu CISD/MSS.",
        "whyFailed": "Gold masih dalam tren kuat H4 dan baru sekadar bernapas sebelum kedua aset kembali kompak melanjutkan ekspansi."
      },
      validRules: [
        "Selalu bandingkan candle pada waktu (timestamp) yang persis sama di H4/H1/M15.",
        "Gunakan SMT di level likuiditas kunci lalu tunggu pemicu MSS/iFVG di M5."
      ],
      invalidRules: [
        "Memakai SMT sendirian sebagai tombol entry tanpa konfirmasi struktur.",
        "Mengukur SMT di tengah konsolidasi sepi atau di chart M1 yang berisik."
      ],
      xauScenario: {
        "context": "Pukul `20:35 WITA / 19:35 WIB` (`EDT`), XAU/USD mencetak Higher High `2.662` menyapu Asia High, sementara XAG/USD terhenti di Lower High `$31,25`.",
        "steps": [
          "Tandai Bearish SMT Divergence di M15.",
          "Tunggu M5 menutup di bawah Swing Low internal ber-FVG (`MSS`), lalu masuk Sell menuju `2.644`."
        ]
      },
      goldenRules: [
        "Saat saudara kembarnya menolak ikut menyeberang ke puncak baru pada jam yang sama, gerakan Gold itu hampir pasti hanyalah umpan Stop Hunt."
      ],
      practiceCta: {
        "label": "Pantau Arah DXY & Kompas Fundamental Gold",
        "description": "Cek kekuatan Indeks Dolar AS (DXY) dan sentimen makro Gold di modul Market Intelligence sebagai pendamping konfirmasi SMT.",
        "href": "../market-intel/index.html"
      },
      quiz: [
        {
          "question": "Secara logika kekuatan relatif institusional, apa makna ketika `XAU/USD` mencetak **Lower Low** menyapu `PDL`, sementara pada **jam candle yang persis sama** `XAG/USD` menolak turun (*Higher Low*)?",
          "options": [
            "Pasar Silver sedang error server",
            "Silver menunjukkan **kekuatan relatif (*Bullish SMT*)** yang membocorkan bahwa dorongan turun Gold di bawah PDL adalah rekayasa **penyerapan Buy (*SSL Sweep*)**, bukan tren bearish serentak",
            "Gold wajib dijual lebih agresif karena paling lemah selamanya",
            "Korelasi logam mulia sudah berakhir permanen"
          ],
          "answerIndex": 1,
          "explanation": "Ketidakmampuan Silver untuk ikut mencetak Lower Low menandakan penolakan jual institusional, sehingga sweep pada Gold berpeluang besar berbalik naik."
        },
        {
          "question": "Manakah kondisi yang mengonfirmasi **Bearish SMT Divergence** antara `XAU/USD` dan **`DXY`**?",
          "options": [
            "`XAU/USD` mencetak **Higher High** menyapu `PDH`, sementara pada timestamp sama `DXY` **gagal mencetak Lower Low (membentuk Higher Low)**",
            "`XAU/USD` turun dan `DXY` juga turun bersamaan",
            "`XAU/USD` sideways di sesi Asia sementara `DXY` membentuk Doji",
            "`XAU/USD` mencetak Lower Low dan `DXY` mencetak Higher High"
          ],
          "answerIndex": 0,
          "explanation": "Karena korelasi XAU dan DXY terbalik, kegagalan DXY mencetak LL saat Gold mencetak HH menandakan pelemahan USD tertahan dan Gold berisiko turun."
        },
        {
          "question": "Saat pembukaan NY AM, `XAU/USD` dan `XAG/USD` sama-sama menembus `PDH`, namun **`DXY`** justru mencetak *Higher Low* pada timestamp yang sama. Bagaimana status SMT-nya?",
          "options": [
            "Batal total karena XAU dan XAG wajib tidak serempak",
            "**Tetap VALID sebagai Bearish SMT** karena konfirmasi terhadap **DXY** langsung merefleksikan kekuatan USD yang menjadi denominasi XAU/USD",
            "Berubah menjadi sinyal Buy paksa",
            "Harus menunggu konfirmasi GBP/JPY dulu"
          ],
          "answerIndex": 1,
          "explanation": "Salah satu instrumen korelasi valid (XAG atau DXY) sudah cukup mengonfirmasi SMT pada Key Level saat Killzone, terlebih DXY adalah jangkar makro utama Gold."
        },
        {
          "question": "Anda melihat **Bullish SMT** valid antara Gold dan Silver tepat di `PDL` pukul `20:45 WITA / 19:45 WIB`. Langkah eksekusi paling disiplin adalah...",
          "options": [
            "Langsung menekan Market Buy detik itu juga tanpa melihat penutupan M5",
            "Turun ke **`M5` XAU/USD** dan menunggu konfirmasi **`CISD`/`MSS` + `PD Array`** (`FVG/OB`) sebelum memasang order dan SL struktural",
            "Langsung Sell karena Gold baru mencetak Lower Low",
            "Membuka posisi Buy di `XAG` dan Sell di `XAU` bersamaan tanpa SL"
          ],
          "answerIndex": 1,
          "explanation": "SMT adalah konfirmasi konteks (filter), bukan pemicu entry instan; Anda tetap perlu CISD/MSS M5 untuk memastikan kendali sudah berpindah."
        },
        {
          "question": "Mengapa membandingkan Swing High Gold pukul `15:00 WITA` dengan Swing High Silver pukul `18:00 WITA` dinyatakan tidak valid sebagai SMT Divergence?",
          "options": [
            "Karena pukul `18:00 WITA` bursa London belum buka",
            "Karena SMT mengukur keretakan aliran order pada **timestamp (jam candle) yang sama persis**; membandingkan dua waktu berbeda merusak validitas korelasinya",
            "Karena Silver tidak punya sesi perdagangan siang",
            "Karena timeframe H1 tidak boleh dipakai untuk SMT"
          ],
          "answerIndex": 1,
          "explanation": "SMT hanya sah jika kedua titik ekstrem dibanding pada waktu dan timeframe yang identik tepat di Key Level dan jam Killzone."
        }
      ]
    },

    {
      id: "mmxm-market-maker-model",
      number: 33,
      levelId: 5,
      bookFormat: true,
      feynmanStyle: true,
      title: "Market Maker Buy & Sell Model (MMXM): Peta Besar Perjalanan Harga",
      subtitle: "Menyatukan seluruh potongan ICT menjadi peta utuh perjalanan besar harga (**MMBM** & **MMSM**): mulai dari Original Consolidation, kurva manipulasi, SMR, sampai Terminus.",
      readMinutes: 6,
      diagramId: "mmxm-market-maker-model",
      diagramAfterSection: 1,
      summary: "Market Maker Model (`MMXM`) adalah peta makro perjalanan harga berbentuk kurva utuh: dimulai dari Original Consolidation, turun/naik memancing ritel, berbalik di Smart Money Reversal (`SMR`), lalu pulang menyapu Original Consolidation (`Terminus`).",
      bookSections: [
        {
          "number": "33.1",
          "heading": "Apa Itu Market Maker Model (`MMXM`)? Mengubah Potongan Jadi Peta Utuh",
          "calloutTop": {
            "tone": "info",
            "kicker": "Peta Besar ICT",
            "body": "Kalau `ICT 2022` adalah teknik menangkap satu ayunan tajam, maka **`MMXM` adalah peta keseluruhan cerita** — tahu persis di babak mana kamu sedang berada!"
          },
          "paragraphs": [
            "**Market Maker Model (`MMXM`) adalah** kerangka perjalanan utuh algoritma pasar yang terdiri dari **`MMBM` (Market Maker Buy Model)** dan **`MMSM` (Market Maker Sell Model)** — menjelaskan bagaimana harga berjalan dari konsolidasi awal, memancing satu arah penuh jebakan, berbalik tajam di area HTF, hingga menyapu seluruh kolam SL ke titik akhir.",
            "Bayangkan sebuah bus pariwisata: ia berangkat dari terminal awal (**Original Consolidation**), berjalan turun pelan menaikkan penumpang yang salah jurusan (**Sell-Side of the Curve**), memutar balik tajam di perempatan utama (**Smart Money Reversal / SMR**), lalu ngebut lurus pulang menjemput target terakhir di atas terminal awal (**Buy-Side of the Curve → Terminus**)."
          ],
          "media": [
            {
              "src": "images/sketches/bab-33.svg",
              "alt": "Sketsa kurva lengkap Market Maker Buy Model (MMBM): Original Consolidation -> Sell-Side -> SMR -> Buy-Side menuju Terminus",
              "caption": "Amati bagaimana sisi kanan (Buy-Side) sering memantul rapi pada level-level FVG yang sejajar dengan sisi kiri (Sell-Side) yang barusan turun!"
            }
          ]
        },
        {
          "number": "33.2",
          "heading": "Empat Fase Wajib dalam `MMBM` (dan Kebalikannya pada `MMSM`)",
          "paragraphs": [
            "Agar tidak pernah bingung membaca grafik `H1/M15` harian maupun mingguan, kenali keempat fase berurutan pada **MMBM (Model Beli)** berikut (untuk **MMSM**, cukup balik atas-bawah):"
          ],
          "numbered": [
            "**Fase 1 — `Original Consolidation`:** Kotak seimbang awal di atas sebelum harga mulai turun. Catat puncak kotak ini karena ia akan menjadi **tujuan akhir (`Terminus`)**!",
            "**Fase 2 — `Sell-Side of the Curve` (Fase Turun Memancing SL):** Harga bergerak turun bertahap menciptakan tangga *Lower High* rapi yang mengundang jutaan trader ritel untuk SELL dan menaruh SL tepat di atas tangga itu (**`LRLR` umpan empuk saat balik nanti**).",
            "**Fase 3 — `Smart Money Reversal` (`SMR`):** Tepat saat harga turun menyentuh **FVG/OB HTF (`H4/Daily`) + menyapu `SSL` besar**, muncul **SMT Divergence**, dorongan balik **`Displacement` + `MSS`** — di sinilah kurva resmi berputar arah!",
            "**Fase 4 — `Buy-Side of the Curve` & `Terminus`:** Di sisi kanan ini, kamu mencari entry lanjutan (*Re-Accumulation FVG/OB*) untuk ikut menumpang hingga harga menyapu seluruh tangga *Lower High* di sisi kiri sampai menembus **Original Consolidation**."
          ]
        },
        {
          "number": "33.3",
          "heading": "Mengapa Sideways Kiri & Kanan Kurva Saling Sejajar (\"Time Symmetry\")?",
          "paragraphs": [
            "Satu rahasia keren dalam `MMXM` yang sering bikin trader kaget: **kotak-kotak konsolidasi / `FVG` di sisi kiri (*Sell-Side*) hampir selalu sejajar tingginya dengan area pijakan ulang (*Re-Accumulation FVG*) di sisi kanan (*Buy-Side*)**!",
            "Di grafik `XAU/USD`, kalau di sisi kiri terjadi penurunan bertangga di `2.655` lalu `2.648`, maka saat kurva memantul naik dari `SMR 2.635`, ia sering berhenti sebentar membangun `FVG` di angka `2.648` (**Stage 1 Re-Accumulation**), lalu meluncur lagi menyapu puncak `2.655` menuju `Original Consolidation 2.668`!"
          ],
          "exampleBox": {
            "title": "Contoh Lengkap Skenario `MMBM` Gold (`H1` → `M15`)",
            "rows": [
              {
                "label": "Sisi Kiri & SMR (`2.665 → 2.635`)",
                "detail": "Original Consolidation di `2.662–2.666`. Gold turun berhari-hari membikin 3 anak tangga `LH` hingga menyentuh `FVG Daily 2.635` + menyapu `PWL` disertai **Bullish SMT** dan `MSS` naik (`SMR`)."
              },
              {
                "label": "Sisi Kanan (`Re-Accumulation` → `Terminus`)",
                "detail": "Masuk **BUY** di `FVG M15 2.642` (Stage 1), tahan melewati rantai SL sisi kiri menuju **`Terminus = 2.666+`** (`Original Consolidation`) untuk `R:R 1:5`!"
              }
            ]
          }
        },
        {
          "number": "33.4",
          "heading": "Aturan Aman Agar Tidak Salah Menebak Titik `SMR`",
          "paragraphs": [
            "Jebakan paling sering saat mempelajari `MMXM` adalah **mengira setiap pantulan kecil di tengah perjalanan turun sudah merupakan `SMR`**. Padahal selama harga belum menyentuh pijakan **HTF (`FVG/OB H4/D1` atau `PWL/PDL`)**, seluruh pantulan kecil itu hanyalah jeda napas sebelum kaki *Sell-Side* melanjutkan penurunannya.",
            "Sebaliknya, begitu harga menyentuh `HTF POI`, menyapu likuiditas ekstrem, lalu mematahkan struktur ber-`FVG`, semua zona merah bekas sisi kiri tidak lagi berfungsi sebagai penghalang kuat — karena pasar sudah beralih menuju fase **Low Resistance Liquidity Run (`LRLR`)** mengejar **`Terminus`**!"
          ]
        }
      ],
      keyTakeaways: [
        "**`MMXM` (`MMBM / MMSM`)** adalah peta kurva lengkap pergerakan pasar: **Original Consolidation → Satu Sisi Umpan → `SMR` di HTF POI → Sisi Ekspansi Balik → `Terminus`**.",
        "Titik **SMR (Smart Money Reversal)** WAJIB lahir di area `HTF POI` (`FVG/OB H4/D1` atau `PWL/PDL`) dan tervalidasi oleh `MSS` + idealnya `SMT Divergence`.",
        "Kolam *Lower High* yang terbentuk di fase turun (*Sell-Side*) berubah menjadi jalur bersih (`LRLR`) bahan bakar saat harga meluncur naik di *Buy-Side*.",
        "Jadikan puncak/dasar **Original Consolidation** sebagai target akhir (**Terminus**) yang logis — dan berhenti mengejar begitu target tercapai!"
      ],
      bridgeNext: "Setelah melihat peta kurva utuh dalam satu perjalanan harga (`MMXM`), sekarang kita perluas kalendernya ke **siklus 1 minggu penuh (Senin sampai Jumat)** plus memori data **IPDA 20/40/60 Hari**. Lanjut ke **Bab 34: Weekly Profiles & IPDA 20/40/60**.",
      conceptBlocks: [
        {
          "heading": "Market Maker Buy & Sell Model (MMXM)",
          "paragraphs": [
            "MMXM memetakan siklus kurva harga lengkap: Original Consolidation → manipulasi satu sisi membangun LRLR → Smart Money Reversal di HTF POI → ekspansi sisi balik (Re-Accumulation) menuju Terminus."
          ]
        }
      ],
      mappingSteps: [
        "Identifikasi kotak Original Consolidation pada H1/H4 serta arah kaki penurunan/kenaikan yang membentuk tangga likuiditas.",
        "Tandai area HTF POI (`FVG/OB H4/Daily`) tempat Smart Money Reversal berpotensi terjadi lewat Sweep + SMT + MSS.",
        "Masuk pada Re-Accumulation FVG/OB di sisi ekspansi kurva dan pegang target bertahap sampai Original Consolidation (Terminus)."
      ],
      decisionTree: [
        {
          "condition": "Harga sudah menyentuh Original Consolidation dan menyapu High awalnya setelah menyelesaikan seluruh kurva MMBM.",
          "action": "**Terminus Tercapai — Take Profit Penuh!** Jangan serakah menahan Buy di ujung atas model."
        },
        {
          "condition": "Harga sedang meluncur di Sell-Side of the Curve sebelum menyentuh HTF FVG/OB bawah dan belum ada MSS naik.",
          "action": "Sabar jangan menangkap pisau jatuh — tunggu sampai menyentuh POI HTF dan muncul SMR sah."
        }
      ],
      failedCase: {
        "title": "Mencari Buy Terlalu Dini di Tengah Sell-Side Sebelum SMR Terjadi",
        "context": "Trader mencoba melawan arus dengan Buy setiap 50 pips di sisi turun tanpa menunggu sentuhan POI H4/Daily maupun MSS.",
        "whyFailed": "Kurva Sell-Side memang didesain menjebak pembeli dini sebelum benar-benar menyapu likuiditas tujuan akhir SMR."
      },
      validRules: [
        "Wajib pastikan SMR terjadi pada level kunci HTF disertai Sweep + MSS.",
        "Gunakan konsolidasi kiri sebagai target simetri dan Original Consolidation sebagai Terminus."
      ],
      invalidRules: [
        "Membayangkan MMXM setiap kali melihat ayunan acak di M1 tanpa struktur HTF.",
        "Terus mengejar searah kurva setelah Terminus resmi tersapu."
      ],
      xauScenario: {
        "context": "Original Consolidation Gold H1 di `2.662–2.666`, turun bertangga hingga menyapu `PWL 2.635` dan masuk `FVG Daily` dengan MSS naik.",
        "steps": [
          "Konfirmasi SMR di `2.635` (+ SMT XAGUSD).",
          "Eksekusi Buy di FVG Stage 1 (`2.642`) menuju target Terminus `2.666`."
        ]
      },
      goldenRules: [
        "Saat kamu melihat gambaran besar MMXM, kamu tidak lagi bingung melihat candle naik-turun harian — karena tahu persis babak mana yang sedang dimainkan pasar."
      ],
      practiceCta: {
        "label": "Lacak Kurva MMBM/MMSM Bar-by-Bar di Candle Replay",
        "description": "Gunakan Candle Replay M15/H1 XAU/USD untuk melatih mata mengenali Original Consolidation, SMR, Re-Accumulation, dan Terminus secara langsung.",
        "href": "trading-practice/candle-replay.html"
      },
      quiz: [
        {
          "question": "Dalam siklus **Market Maker Buy Model (MMBM)**, apa peran ganda **Original Consolidation (OC)** di awal dan akhir siklus?",
          "options": [
            "Sebagai area pemasangan Stop Loss wajib untuk semua transaksi",
            "Sebagai **titik asal pelepasan sisi kiri sekaligus Target Akhir (Terminus)** tempat kurva Buy-Side menyelesaikan pengirimannya",
            "Sebagai zona mati yang tidak boleh disentuh sampai akhir tahun",
            "Sebagai penanda waktu pembukaan sesi Asia saja"
          ],
          "answerIndex": 1,
          "explanation": "OC menampung Liquidity Pool awal yang menjadi tujuan akhir (Terminus) begitu Market Maker menyelesaikan SMR dan mengangkat harga di sisi kanan."
        },
        {
          "question": "Mengapa pada fase **Buy-Side of the Curve** (setelah Bullish SMR valid), Bearish FVG bekas sisi kiri kurva hampir selalu tertembus cepat tanpa memantulkan harga jauh ke bawah?",
          "options": [
            "Karena Bearish FVG tidak berlaku pada emas",
            "Karena memasuki fase **Low Resistance Liquidity Run (LRLR)** searah kendali Market Maker menuju Terminus — PD Array lawan sisi kiri justru berfungsi sebagai Liquidity Pool bertingkat yang disapu",
            "Karena spread mengecil menjadi nol",
            "Karena semua trader langsung menutup MT5"
          ],
          "answerIndex": 1,
          "explanation": "Hukum Side of the Curve menetapkan bahwa setelah SMR, arus institusional bergerak cepat (LRLR) melewati deretan swing dan FVG lama di sisi kiri."
        },
        {
          "question": "Anda melewatkan entry dasar **Smart Money Reversal (SMR)** pada sebuah MMBM. Di mana letak peluang entry sah **Tahap 2** sebelum harga mencapai Terminus?",
          "options": [
            "Mengejar Buy tepat setelah puncak Original Consolidation ditembus jauh",
            "Menunggu fase **Re-Accumulation** (jeda retracement pertama di sisi kanan kurva ke Bullish FVG/OB baru dengan risiko terukur)",
            "Langsung Sell melawan SMR tanpa konfirmasi",
            "Masuk acak saat spread rollover subuh"
          ],
          "answerIndex": 1,
          "explanation": "Tahap 2 (Re-Accumulation pada MMBM atau Redistribution pada MMSM) memberi titik masuk lanjutan yang aman sebelum Terminus tercapai."
        },
        {
          "question": "Mengapa sebuah pembalikan M5 di tengah ruang kosong (tidak menyentuh `HTF PD Array` maupun `PDH/PDL`) tidak boleh langsung dilabeli **Smart Money Reversal (SMR)**?",
          "options": [
            "Karena SMR wajib berpijak pada **HTF PD Array atau Liquidity Pool kunci** (`H1/H4 OB/FVG` atau `PDH/PDL`) sebagai titik pengisian institusional",
            "Karena SMR hanya ada pada hari Jumat",
            "Karena M5 bukan bagian dari MMXM",
            "Karena SMR butuh minimal 50 candle M15"
          ],
          "answerIndex": 0,
          "explanation": "Tanpa pijakan HTF PD Array atau level Liquidity besar, pantulan kecil di LTF hanyalah retracement internal sementara (HRLR)."
        },
        {
          "question": "Kapan siklus **Market Maker Sell Model (MMSM)** resmi dianggap selesai (*cycle complete*) sehingga Anda harus menghentikan seluruh niat membuka posisi Sell baru?",
          "options": [
            "Begitu candle merah pertama muncul di SMR",
            "Setelah harga **jatuh menembus dan menyapu batas bawah Original Consolidation (Terminus)**",
            "Setelah jeda Redistribution pertama baru saja dimulai",
            "Ketika indikator RSI menyentuh angka 70"
          ],
          "answerIndex": 1,
          "explanation": "Begitu batas seberang Original Consolidation (Terminus) tersapu, target Liquidity kurva MMSM sudah tuntas dan pasar siap memulai siklus baru."
        }
      ]
    },

    {
      id: "ict-macros-weekly-ipda",
      number: 34,
      levelId: 5,
      bookFormat: true,
      feynmanStyle: true,
      title: "Weekly Profile (Classic Expansion, Midweek Reversal, TGIF) & IPDA 20/40/60",
      subtitle: "Membaca profil mingguan (Classic Expansion, Midweek Reversal, TGIF) agar tahu kepribadian hari Senin s.d. Jumat, plus jendela data 20/40/60 hari IPDA.",
      readMinutes: 6,
      diagramId: "ict-macros-weekly-ipda",
      diagramAfterSection: 1,
      summary: "Setiap hari dalam seminggu punya peran berbeda di pasar Gold. Menggabungkan Weekly Profile dengan IPDA Lookback (20/40/60 hari terakhir) memberi peta arah mingguan tanpa menebak.",
      bookSections: [
        {
          "number": "34.1",
          "heading": "Mengapa Hari Senin, Selasa, Rabu, dan Jumat Punya Sifat Berbeda?",
          "calloutTop": {
            "tone": "info",
            "kicker": "Pegang Konsep Ini",
            "body": "Mayoritas titik terendah atau tertinggi minggu ini (**`High/Low of the Week`**) sering terbentuk di hari **Selasa** atau **Rabu** — bukan Senin pagi!"
          },
          "paragraphs": [
            "**Weekly Profile adalah** pola ritme pembentukan harga dari Senin hingga Jumat yang membantu kita menyesuaikan strategi apakah pasar sedang memasuki hari ekspansi tren, hari pembalikan tengah minggu, atau hari pengambilan profit Jumat.",
            "Kesalahan umum trader harian adalah memperlakukan hari Senin pagi sama persis dengan hari Rabu atau Jumat malam. Padahal algoritma **IPDA (`Interbank Price Delivery Algorithm`)** menggerakkan satu candle mingguan (**Weekly Candle**) menggunakan prinsip yang sama dengan Power of Three (`AMD`): buka di Senin, manipulasi di Selasa/Rabu, ekspansi di Rabu–Kamis, dan penutupan di Jumat!"
          ],
          "media": [
            {
              "src": "images/sketches/bab-34.svg",
              "alt": "Sketsa tiga tipe Weekly Profile (Classic Expansion, Midweek Reversal, TGIF) dan jendela data IPDA 20/40/60 hari",
              "caption": "Kenali tiga profil mingguan utama serta cara IPDA melihat ke kiri sejauh 20, 40, dan 60 hari perdagangan ke belakang."
            }
          ]
        },
        {
          "number": "34.2",
          "heading": "Tiga Tipe Weekly Profile Paling Sering Terjadi di Gold (`XAU/USD`)",
          "paragraphs": [
            "Setiap akhir pekan, siapkan skenario minggu depan berdasarkan tiga profil utama berikut:"
          ],
          "parts": [
            {
              "subHeading": "1. Classic Expansion (`Monday Consol → Tuesday Judas → Wed–Thu Run`)",
              "paragraphs": [
                "Senin bergerak sempit (*Consolidation*) membentuk batas awal **Monday Range**. Selasa (saat London atau NY Open) harga menipu turun menyapu low Senin (**`Tuesday Low of the Week`**) masuk ke `FVG/OB HTF`, lalu melesat naik kencang sepanjang Rabu dan Kamis! (Atau kebalikannya untuk minggu Bearish)."
              ]
            },
            {
              "subHeading": "2. Midweek Reversal (`Senin–Selasa Pancingan → Rabu Berbalik`)",
              "paragraphs": [
                "Jika hari Senin dan Selasa tidak turun memancing, melainkan malah **naik lurus menyentuh batas `Resistance/OB Weekly/Daily` besar** tanpa berita pendorong baru, bersiaplah di **hari Rabu**: sering terjadi pembalikan tajam (**Midweek Reversal**) yang menguasai sisa arah Kamis dan Jumat!"
              ]
            },
            {
              "subHeading": "3. `TGIF` (`Thank God It's Friday`) — Hati-Hati Jumat Malam!",
              "paragraphs": [
                "Jika sejak Selasa sampai Kamis Gold sudah melaju kencang (`$60–$90`) dan **sudah menyapu target utama mingguan (`PWH/PWL`)**, jangan mengejar tren lagi pada **Jumat malam (`21:00–02:00 WITA / 20:00–01:00 WIB` EDT)**! Institusi sering menutup posisi profit mereka sehingga harga mundur `20%–30%` kembali ke dalam rentang minggu tersebut (**Setup TGIF**)."
              ]
            }
          ]
        },
        {
          "number": "34.3",
          "heading": "Rahasia `IPDA Data Ranges`: Jendela Pandang 20 / 40 / 60 Hari",
          "paragraphs": [
            "Berapa jauh ke belakang kita harus menggeser grafik untuk mencari `PDH/Old High` atau `FVG` yang masih penting? Jangan menggeser acak sampai tahun 2019 — ikuti jendela pandang **`IPDA Data Ranges`**:"
          ],
          "bullets": [
            "**`20 Hari Perdagangan` (~1 Bulan Terakhir):** Target dan batas paling panas dan paling dekat yang sedang aktif dikejar harga minggu ini.",
            "**`40 Hari Perdagangan` (~2 Bulan Terakhir):** Batas menengah ketika rentang 20 hari sudah tembus semua.",
            "**`60 Hari Perdagangan` (~3 Bulan / 1 Kuartal Terakhir):** Referensi makro institusional (*Quarterly High/Low & FVG*). Titik ekstrem tertinggi dan terendah di 20/40/60 hari terakhir hampir selalu menjadi magnet utama algoritma!"
          ],
          "paragraphsAfter": [
            "Mengapa algoritma tidak melihat level tiga tahun silam? Karena buku pesanan institusional (*order book*), posisi lindung nilai, dan likuiditas aktif berputar dalam siklus kuartalan `20–60 hari` perdagangan; level di luar jendela 60 hari baru relevan kembali jika batas kuartalan sudah bersih tersapu."
          ]
        },
        {
          "number": "34.4",
          "heading": "Mengatur Ritme Kerja Mingguanmu Berdasarkan Hari",
          "paragraphs": [
            "Dengan mengetahui profil mingguan, kamu tidak perlu memaksakan jumlah transaksi yang sama setiap hari. Pada hari **Senin**, fokuslah mengamati pembentukan batas awal (*Monday Range*) dan tahan lot jika struktur masih sempit.",
            "Pada hari **Selasa hingga Kamis**, berikan porsi perhatian penuh pada jam **London & NY AM** ketika manipulasi awal pekan selesai dan kaki ekspansi utama sedang berlari kencang — lalu dinginkan mesin pada **Jumat malam** bila target mingguan sudah tuntas agar profit minggu ini tidak menguap terkena koreksi **`TGIF`**."
          ]
        }
      ],
      keyTakeaways: [
        "Amati **Monday Range** di hari Senin — jangan buru-buru mengejar arah sebelum Judas Swing hari **Selasa** atau **Rabu** menyapu salah satu sisi.",
        "Kenali **3 Weekly Profiles**: **Classic Expansion** (Selasa ekstrem → Rabu/Kamis lari), **Midweek Reversal** (balik tajam hari Rabu), dan **TGIF** (profit-taking Jumat setelah target mingguan kena).",
        "Saat target mingguan sudah penuh di Kamis/Jumat siang, hindari mengejar arah yang sama di **Jumat malam**.",
        "Gunakan **IPDA Lookback `20 / 40 / 60` hari perdagangan** ke belakang di chart Daily untuk memetakan level Old High/Low dan FVG terpenting."
      ],
      bridgeNext: "Kamu kini punya peta mingguan (`Weekly Profile`) dan jendela 20/40/60 hari. Satu keterampilan lanjutan terakhir sebelum Ujian Praktik Akhir: bagaimana **mengukur batas terjauh ekspansi harga saat grafik sudah menembus `All-Time High`** dan membaca candle lewat **CRT**? Lanjut ke **Bab 35: Standard Deviation Projections & Candle Range Theory (`CRT`)**.",
      conceptBlocks: [
        {
          "heading": "Weekly Profiles & IPDA 20/40/60 Data Ranges",
          "paragraphs": [
            "Weekly Profiles memetakan dinamika Senin–Jumat lewat pola Classic Expansion, Midweek Reversal, dan TGIF, dipadukan dengan jendela lookback IPDA 20/40/60 hari di Daily untuk memantau DOL kuartalan."
          ]
        }
      ],
      mappingSteps: [
        "Setiap akhir pekan, hitung mundur 20, 40, dan 60 hari bursa di Daily dan tandai High/Low serta FVG yang belum terisi.",
        "Pantau hari Senin sebagai batas konsolidasi awal (Monday Range), lalu nantikan manipulasi di hari Selasa/Rabu.",
        "Evaluasi pada Jumat siang: jika target mingguan sudah penuh dan ADR mingguan besar, waspadai retracement TGIF alih-alih mengejar breakout."
      ],
      decisionTree: [
        {
          "condition": "Senin dan Selasa Gold naik pelan menyentuh OB Daily 40-hari lalu Rabu London menyapu Selasa High dan berbalik MSS turun.",
          "action": "Pola **Midweek Reversal** aktif — fokus mencari peluang Sell mengikuti pergeseran mingguan."
        },
        {
          "condition": "Jumat pukul 22:00 WITA / 21:00 WIB (EDT), Gold baru saja menyapu target utama 20-day High setelah naik $80 sejak Selasa.",
          "action": "Waspadai **TGIF** — jangan FOMO Buy di puncak; amankan profit posisi mingguan dan tunggu penutupan pekan."
        }
      ],
      failedCase: {
        "title": "FOMO Mengejar Tren Mingguan Di Jumat Malam Setelah Target 20 Hari Tercapai",
        "context": "Trader masuk Buy besar di Jumat 22:30 WITA / 21:30 WIB setelah Gold naik +$75 sepanjang minggu dan sudah menyapu High 20-hari.",
        "whyFailed": "Institusi menutup posisi beli untuk profit-taking akhir pekan (TGIF), membuat harga koreksi cepat -$22 menyapu SL pembeli terlambat."
      },
      validRules: [
        "Selalu ukur High/Low & FVG terjauh di rentang IPDA 20, 40, dan 60 hari.",
        "Sesuaikan agresivitas entry dengan fase hari Senin (hati-hati) vs Selasa–Kamis (ekspansi) vs Jumat malam (TGIF)."
      ],
      invalidRules: [
        "Mengejar breakout di Jumat malam setelah target DOL mingguan tercapai.",
        "Menganalisis level lama bertahun-tahun yang tidak lagi relevan dengan siklus IPDA 20–60 hari."
      ],
      xauScenario: {
        "context": "Senin membentuk range sempit `2.640–2.652`. Selasa London turun menyapu `2.636` masuk ke Bullish FVG 20-hari lalu MSS naik di H1.",
        "steps": [
          "Tandai `2.636` sebagai potensi **Tuesday Low of the Week** (*Classic Expansion*).",
          "Fokus hanya mencari skenario Buy sepanjang Rabu–Kamis menuju High 20-hari di atas `2.685`."
        ]
      },
      goldenRules: [
        "Jangan menilai setiap hari dengan kacamata yang sama — tahu kapan pasar sedang memancing di awal pekan dan kapan ia sedang berlari di tengah pekan membuatmu selalu selangkah di depan."
      ],
      practiceCta: {
        "label": "Cek Jadwal Berita Mingguan untuk Deteksi Midweek Reversal",
        "description": "Buka Kalender Ekonomi di Market Intelligence setiap Minggu malam untuk menandai hari rilis CPI/FOMC pemicu Midweek Reversal.",
        "href": "../market-intel/index.html"
      },
      quiz: [
        {
          "question": "Pada pola **Classic Bullish Expansion Weekly Profile**, di hari apakah **Low of the Week** (titik manipulasi bawah sebelum reli utama mingguan) paling sering terbentuk?",
          "options": [
            "Jumat malam tepat sebelum pasar tutup akhir pekan",
            "**Selasa** (atau paling lambat **Rabu sesi London**), setelah Senin membangun konsolidasi *Opening Range*",
            "Sabtu siang",
            "Selalu pada menit pertama hari Senin pukul 06:00 WITA"
          ],
          "answerIndex": 1,
          "explanation": "Dalam pola klasik mingguan, Senin berkonsolidasi, Selasa atau Rabu pagi menyapu Liquidity bawah untuk Low of the Week, lalu Rabu–Kamis berekspansi."
        },
        {
          "question": "Apa mekanisme di balik fenomena **Friday TGIF (*Thank God It’s Friday*)** pada XAU/USD?",
          "options": [
            "Emas selalu naik tambahan `$100` lagi setiap Jumat malam",
            "**Retracement balik `20%–30%` dari rentang mingguan** pada hari Jumat akibat institusi merealisasikan keuntungan (*profit-taking*) setelah tren Senin–Kamis berjalan ekstrem (`+$80 s.d. +$120`)",
            "Larangan memasang Stop Loss di hari Jumat",
            "Pergeseran waktu sesi London menjadi jam 08:00 WITA"
          ],
          "answerIndex": 1,
          "explanation": "Setelah target mingguan tersentuh menjelang akhir pekan, pengurangan posisi oleh pemain besar memicu retracement TGIF sebesar 20%–30%."
        },
        {
          "question": "Saat menghitung jendela **IPDA Data Range Lookback (`20 / 40 / 60`)** di grafik Daily, apa yang dihitung mundur dari candle hari ini?",
          "options": [
            "Hari kalender penuh termasuk Sabtu dan Minggu",
            "**20, 40, dan 60 hari perdagangan aktif (`candle Daily` Senin–Jumat)** — merepresentasikan ≈ 1 bulan, 2 bulan, dan 1 kuartal transaksi riil",
            "Hanya jam sesi Asia",
            "Jumlah minggu dalam setahun"
          ],
          "answerIndex": 1,
          "explanation": "IPDA mengukur batas Liquidity historis berdasarkan jumlah candle hari perdagangan bursa pada chart Daily."
        },
        {
          "question": "Pada pekan yang berisi jadwal **CPI atau FOMC hari Rabu**, Senin–Selasa terus bergerak naik menyapu Liquidity ke dalam H4 Bearish Supply. Profil mingguan apa yang wajib Anda antisipasi?",
          "options": [
            "Harga mustahil berbalik arah sampai bulan depan",
            "**Midweek Reversal** — data Rabu berpotensi memicu pembalikan arah besar untuk menguasai perdagangan Kamis–Jumat",
            "Friday TGIF terjadi pada hari Selasa pagi",
            "Pasar langsung tutup sampai Jumat"
          ],
          "answerIndex": 1,
          "explanation": "Katalis makro pertengahan pekan sering menjadi pemicu Midweek Reversal setelah Liquidity awal minggu selesai diserap."
        },
        {
          "question": "Jumat pukul `21:50 WITA / 20:50 WIB` (bertepatan jendela **NY Macro**), Gold sudah mencatat reli naik **`+$90`** sejak Senin. Trader mempertimbangkan Buy breakout baru di puncak karena jam Macro baru dimulai. Keputusan paling bijak?",
          "options": [
            "Wajib Buy karena setiap NY Macro pasti mencetak tren baru",
            "**Lewati (*Skip* Buy breakout)** — konteks **Weekly Profile TGIF** lebih tinggi hierarkinya daripada sinyal timing mikro; area puncak Jumat sangat rawan profit-taking `20%–30%` (`-$18 s.d. -$27`)",
            "Masuk dengan lot `3×` lebih besar",
            "Hapus Stop Loss lalu biarkan terbuka melewati akhir pekan"
          ],
          "answerIndex": 1,
          "explanation": "Timing Macro hanya kuat bila selaras dengan konteks hari dan Weekly Profile; mengejar ujung tren di Jumat TGIF berisiko tinggi."
        }
      ]
    },

    {
      id: "stdev-crt-profiling",
      number: 35,
      levelId: 5,
      bookFormat: true,
      feynmanStyle: true,
      title: "Standard Deviation Projections (-1 / -2 / -2,5 / -4) & Candle Range Theory (CRT)",
      subtitle: "Alat ukur canggih saat harga menembus wilayah baru (tanpa resistensi lama di kiri): Fibonacci Standard Deviation (`-1 / -2 / -2,5 / -4`) & Candle Range Theory (`CRT`).",
      readMinutes: 6,
      diagramId: "stdev-crt-profiling",
      diagramAfterSection: 1,
      summary: "Standard Deviation (`StDev`) memproyeksikan target berhenti otomatis (`-2` sampai `-2,5`) dan batas kejenuhan ekstrem (`-4`) memakai ayunan manipulasi, sedangkan Candle Range Theory (`CRT`) membaca kotak 1 candle H4/D1 sebagai jebakan sweep.",
      bookSections: [
        {
          "number": "35.1",
          "heading": "Standard Deviation (`StDev`): Mengukur Target Ketika Chart Kiri Kosong",
          "calloutTop": {
            "tone": "info",
            "kicker": "Pegang Alat Ukur Ini",
            "body": "Saat Gold memecahkan **All-Time High** (*harga tertinggi sepanjang masa*) dan tidak ada `PDH` lagi di sebelah kiri, pakai **`Fibonacci StDev`** pada kaki manipulasi!"
          },
          "paragraphs": [
            "**Standard Deviation Projection (`StDev`) adalah** metode mengukur seberapa jauh harga akan meluncur pada fase ekspansi (`Distribution`) menggunakan proyeksi kelipatan dari panjang ayunan manipulasi (**Judas Swing**) sebelumnya.",
            "Untuk memakainya, modifikasi pengaturan alat *Fibonacci Retracement* di TradingView dengan menambahkan level proyeksi negatif: **`-1.0`, `-2.0`, `-2.5`, dan `-4.0`**. Tarik garis dari **titik awal kaki manipulasi (`level 1`)** menuju **ujung akhir kaki manipulasi tepat di titik Sweep (`level 0`)**!"
          ],
          "media": [
            {
              "src": "images/sketches/bab-35.svg",
              "alt": "Sketsa cara menarik proyeksi Fibonacci Standard Deviation (-2 / -2.5 / -4) dan pola Candle Range Theory (CRT)",
              "caption": "Kiri: gunakan level -2.0 s.d. -2.5 sebagai target TP utama dan -4.0 sebagai batas kejenuhan ekstrem. Kanan: kotak High-Low 1 candle HTF (CRT)."
            }
          ]
        },
        {
          "number": "35.2",
          "heading": "Arti Angka `-1`, `-2 / -2,5`, dan `-4` pada Proyeksi Gold (`XAU/USD`)",
          "paragraphs": [
            "Setelah garis Fibonacci `StDev` terpasang pada kaki manipulasi, perhatikan reaksi harga di tiap angka proyeksi ini:"
          ],
          "bullets": [
            "**Level `-1.0`:** Target realistis awal; di area ini harga sering berhenti sebentar untuk menguji ulang (`pullback` ringan).",
            "**Level `-2.0` sampai `-2.5` (Target Utama Institusi!):** Zona paling sering menjadi tempat berhentinya dorongan ekspansi utama atau bertepatan persis dengan kolam **`DOL / PDH / PWH`**. Sangat ideal sebagai **Take Profit utama (`TP2`)**!",
            "**Level `-4.0` (Batas Kejenuhan Ekstrem):** Kalau harga sudah melesat menyentuh `-4.0` tanpa koreksi dalam, mesin pasar sudah terlalu panas (*Overextended*). **Jangan lagi membuka posisi searah**, dan bersiaplah menghadapi pembalikan tajam!"
          ]
        },
        {
          "number": "35.3",
          "heading": "Candle Range Theory (`CRT`): Membaca Seluruh Siklus dalam 1 Kotak Candle",
          "paragraphs": [
            "**Candle Range Theory (`CRT`) adalah** cara sederhana memandang satu batang lilin `H4` atau `D1` (**Candle 1**) sebagai sebuah *Dealing Range* utuh (puncak ekor atas = `CRT High`, dasar ekor bawah = `CRT Low`).",
            "Aturan mainnya sangat bersih: begitu **Candle ke-2 (`H4` atau `D1` berikutnya)** turun menembus keluar batas `CRT Low`, tetapi kemudian berbalik **menutup `Body` di dalam rentang `CRT`** (menyapu sisi bawah saja), maka skenario berikutnya adalah harga sangat berpeluang berbalik meluncur ke sisi seberang yaitu **`CRT High`**! Untuk eksekusi lebih presisi, turunkan ke `M15/M5` setelah sapuan ujung `CRT` itu menutup balik dan cari `MSS + FVG` menuju sisi seberangnya."
          ],
          "exampleBox": {
            "title": "Contoh StDev + CRT Saat Gold Breakout Wilayah Baru",
            "rows": [
              {
                "label": "Ukur Manipulation Leg",
                "detail": "Judas Swing London turun dari `2.655` (`1`) ke ujung sweep `2.645` (`0`) — jarak kaki manipulasi **`$10`**. Proyeksi naik **`-2.0` jatuh di `2.675`** dan **`-2.5` di `2.680`**."
              },
              {
                "label": "Eksekusi & Exit Disiplin",
                "detail": "Pasang target **TP2 di `2.675–2.680`** (`StDev -2 / -2,5`). Saat Gold mencapai `2.680`, meski terlihat masih hijau kuat, tutup profit dan hindari mengejar hingga `-4.0` (`2.695`)."
              }
            ]
          }
        },
        {
          "number": "35.4",
          "heading": "Membaca Ritme Tubuh Candle `O-L-H-C` Agar Tidak Terlambat Entry",
          "paragraphs": [
            "Gabungkan pemahaman **`CRT`** dengan urutan pembentukan satu batang candle `H4` atau `Daily`: candle *Bullish* hampir selalu bergerak **Open → Low → High → Close (`O-L-H-C`)**, sedangkan candle *Bearish* membentuk **Open → High → Low → Close (`O-H-L-C`)**.",
            "Artinya, saat Daily Bias kamu *Bullish*, tugas utamamu di jam awal bukanlah mengejar harga yang sudah terbang jauh di atas harga pembukaan (*High*), melainkan bersabar menunggu **fase pembentuk ekor bawah (`Low` / Judas Swing)** menyapu likuiditas di dekat atau di bawah harga `Open` — di situlah rasio risiko-keuntungannya paling sehat!"
          ]
        }
      ],
      keyTakeaways: [
        "Tarik proyeksi **StDev** dari pangkal (`1`) ke ujung sapuan kaki **Manipulation / Judas Swing (`0`)**.",
        "Area **`-2.0` sampai `-2.5`** adalah zona **Take Profit** paling andal terutama saat `All-Time High` (di mana chart kiri kosong).",
        "Level **`-4.0`** menandai batas kejenuhan ekstrem (*Exhaustion*) — dilarang mengejar searah atau menaruh order telat di angka ini.",
        "**`CRT`** membaca High-Low 1 candle `H4/D1` sebagai kotak range; sapuan satu ujung yang tutup balik ke dalam membuka jalan ke ujung `CRT` seberang."
      ],
      bridgeNext: "Selamat! Kamu telah mempelajari seluruh konsep fondasi, struktur, bias, waktu, zona entry, manajemen risiko, hingga teknik lanjutan institusional. Kini tiba ujian akhir untuk menyatukan semuanya dari **layar grafik yang masih kosong sama sekali**. Lanjut ke **Bab 36: Ujian Praktik Akhir (`Capstone`) — Protokol Mapping Mandiri**!",
      conceptBlocks: [
        {
          "heading": "Standard Deviation Projections & CRT",
          "paragraphs": [
            "Proyeksi StDev dari kaki manipulasi menunjuk target institusional (-2 hingga -2,5) dan batas kejenuhan (-4), sementara CRT menggunakan High-Low 1 candle HTF untuk mendeteksi sweep satu sisi dan target ke sisi seberang."
          ]
        }
      ],
      mappingSteps: [
        "Saat pasar memecahkan All-Time High atau setelah Judas Swing jelas selesai, ukur Manipulation Leg memakai Fibo StDev (`-1`, `-2`, `-2.5`, `-4`).",
        "Gabungkan angka proyeksi `-2` / `-2,5` dengan level DOL atau FVG HTF sebagai konfluensi Take Profit.",
        "Pada H4/D1, tandai High & Low 1 candle range (CRT) dan pantau reaksi sapuan + penutupan kembali di dalam kotak pada candle berikutnya."
      ],
      decisionTree: [
        {
          "condition": "Harga sudah meluncur sangat kencang mencapai level StDev `-4.0` dari kaki manipulasi sesi tersebut.",
          "action": "**Stop Mengejar Tren!** Level `-4.0` adalah batas kejenuhan — amankan profit dan waspadai pembalikan tajam."
        },
        {
          "condition": "Candle H4 ke-2 menyapu ke bawah CRT Low candle H4 ke-1, lalu tutup kembali di dalam kotak CRT dan M15 mencetak MSS naik.",
          "action": "Peluang tinggi menuju **CRT High** seberang sebagai target utama."
        }
      ],
      failedCase: {
        "title": "Mengambil Entry Lanjutan Searah Saat Harga Sudah Di Level -4.0 StDev",
        "context": "Gold sudah terbang $40 mencapai proyeksi -4.0 dari Judas Swing pagi, namun trader tetap membuka Buy breakout di pucuk.",
        "whyFailed": "Energi ekspansi institusional sudah tercapai di batas ekstrem -4.0 sehingga harga langsung terjun koreksi dalam."
      },
      validRules: [
        "Selalu tarik StDev tepat pada ayunan manipulasi atau sweep sebelum ekspansi dimulai.",
        "Wajib konfirmasi reaksi LTF (MSS/iFVG) setelah sapuan CRT sebelum masuk ke sisi seberang."
      ],
      invalidRules: [
        "Menarik StDev pada sembarang koreksi kecil yang bukan kaki manipulasi.",
        "Mengejar Buy/Sell setelah proyeksi menyentuh -4.0."
      ],
      xauScenario: {
        "context": "Kaki manipulasi turun $10 (`2.655 → 2.645`), diikuti ekspansi kuat menembus `2.655` di area All-Time High.",
        "steps": [
          "Pasang Fibo StDev: `1` di `2.655`, `0` di `2.645`.",
          "Tempatkan TP1 di `-1.0` (`2.665`) dan TP2 utama di `-2.0` s.d. `-2.5` (`2.675–2.680`)."
        ]
      },
      goldenRules: [
        "Saat tidak ada lagi sejarah harga di sebelah kiri layar, matematika Standard Deviation menjadi kompas yang mencegahmu serakah terlalu jauh."
      ],
      practiceCta: {
        "label": "Uji Proyeksi Std Dev & CRT di Candle Replay",
        "description": "Latih penarikan Standard Deviation (-1/-2/-2,5) pada hari ekspansi Gold dan amati formasi OLHC/OHLC candle H4 di Replay Lab.",
        "href": "trading-practice/candle-replay.html"
      },
      quiz: [
        {
          "question": "Dari kaki pergerakan mana proyeksi **Fibonacci Standard Deviation** ICT wajib diukur untuk memetakan target Take Profit saat Gold di All-Time High?",
          "options": [
            "Dari puncak tertinggi tahun lalu ke dasar terendah bulan ini",
            "Dari **Manipulation Leg** (kaki Liquidity Sweep terakhir tepat sebelum terjadi **MSS/CISD** balik arah)",
            "Dari lebar Asia Range dikalikan lima",
            "Dari dua candle hijau acak di tengah sesi"
          ],
          "answerIndex": 1,
          "explanation": "Panjang Manipulation Leg mencerminkan skala rekayasa institusional yang menjadi pengali algoritma menuju level -1, -2, -2,5, hingga -4."
        },
        {
          "question": "Rentang **Standard Deviation** manakah yang menjadi **Zona Terminus Utama** (tempat ~`70%+` ekspansi harian XAU/USD berakhir atau berbalik koreksi)?",
          "options": [
            "`-0,25` hingga `-0,5`",
            "**`-2,0` hingga `-2,5` Standard Deviation** (terutama bila bersinggungan dengan angka bulat `.00`/`.50`)",
            "`-10,0` hingga `-12,0`",
            "`+0,5` saja"
          ],
          "answerIndex": 1,
          "explanation": "Zona -2,0 hingga -2,5 Std Dev merupakan titik realisasi mayoritas (70%–100% posisi) paling konsisten di XAU/USD."
        },
        {
          "question": "Pada struktur candle **`O – L – H – C`** (`H4/Daily Bullish`), mengapa trader sabar lebih memilih mencari Buy **di bawah atau dekat garis harga Open** dibanding mengejar saat candle H4 sudah terbang jauh di atas Open?",
          "options": [
            "Karena broker hanya mengeksekusi Buy di bawah garis Open",
            "Karena gerak turun di bawah Open adalah **fase manipulasi pembentukan wick bawah (*Low*)** sebelum ekspansi naik — memberi entry di sisi diskon dengan R:R jauh lebih tajam",
            "Karena candle Bullish tidak pernah punya *Upper Wick*",
            "Karena Open Daily selalu berubah setiap 5 menit"
          ],
          "answerIndex": 1,
          "explanation": "Membeli di fase wick manipulasi bawah (dekat/di bawah Open) menghindari keharusan mengejar harga mahal di puncak ekspansi."
        },
        {
          "question": "Pada **Candle Range Theory (CRT)** 3-candle di timeframe H4, apa syarat penutupan mutlak pada **Candle 2** agar skenario pembalikan Bullish CRT dinyatakan sah?",
          "options": [
            "Candle 2 menutup **body merah tebal jauh di bawah Low Candle 1**",
            "Candle 2 menyapu Low Candle 1 dengan *Wick*, lalu **wajib menutup body kembali di dalam rentang harga Candle 1**",
            "Candle 2 tidak boleh menyentuh High maupun Low Candle 1",
            "Candle 2 harus lebih pendek dari 5 candle M1"
          ],
          "answerIndex": 1,
          "explanation": "Penutupan body kembali di dalam range Candle 1 mengonfirmasi penolakan Liquidity (sweep), sedangkan Body Close di luar range berarti kelanjutan tren."
        },
        {
          "question": "XAU/USD menembus All-Time High. **Manipulation Leg** turun berukuran **`$6,00`** (`Origin 2.720,00 [0,0]` ke `Low 2.714,00 [1,0]`) lalu membalik MSS Bullish. Berapa harga proyeksi **`-2,0` Std Dev** dan **`-2,5` Std Dev**?",
          "options": [
            "`2.726,00` dan `2.729,00`",
            "**`2.732,00` (`-2,0`)** dan **`2.735,00` (`-2,5`)** — dihitung `2.720,00 + (2 × $6,00)` dan `2.720,00 + (2,5 × $6,00)`",
            "`2.714,00` dan `2.708,00`",
            "`2.744,00` dan `2.760,00`"
          ],
          "answerIndex": 1,
          "explanation": "Dengan leg $6,00 dihitung dari Origin 2.720,00: -1,0 = 2.726,00; -2,0 = 2.732,00; -2,5 = 2.735,00; dan -4,0 = 2.744,00."
        }
      ]
    },

    {
      id: "capstone-mapping-mandiri",
      number: 36,
      levelId: 5,
      bookFormat: true,
      feynmanStyle: true,
      title: "Ujian Praktik Akhir (Capstone): Protokol Mapping Mandiri dari Chart Kosong",
      subtitle: "Merangkum 35 bab sebelumnya ke dalam satu SOP rutin 10 menit dari chart kosong: dari cek D1/H4, Berita & Killzone, hingga eksekusi & evaluasi Jurnal.",
      readMinutes: 7,
      diagramId: "capstone-blank-chart-mapping",
      diagramAfterSection: 1,
      summary: "Capstone ini adalah buku pegangan harianmu sebelum menyentuh MT5: ikuti 5 langkah Mapping Top-Down dari chart kosong, cek 5 Bendera Merah, hitung Lot 1%, dan dokumentasikan hasilnya.",
      bookSections: [
        {
          "number": "36.1",
          "heading": "Dari Chart Kosong Sampai Eksekusi Tanpa Bingung Lagi",
          "calloutTop": {
            "tone": "info",
            "kicker": "Pegang SOP 10 Menit Ini",
            "body": "Trader hebat tidak mengarang rencana baru setiap kali menatap lilin. Mereka menjalankan **daftar periksa rutin yang sama persis setiap hari**!"
          },
          "paragraphs": [
            "**Protokol Mapping Mandiri adalah** urutan langkah kerja baku dari atas ke bawah untuk memetakan grafik `XAU/USD` kosong menjadi rencana perdagangan lengkap — lengkap dengan batas salah, target, dan ukuran Lot — dalam waktu kurang dari 10 menit sebelum sesi dibuka.",
            "Jika selama ini kamu membuka chart lalu langsung menatap `M5` sambil bertanya *\"Hari ini kira-kira naik atau turun ya?\"*, mulai hari ini buang kebiasaan itu selamanya. Ikuti urutan 5 langkah di bawah ini secara berurutan."
          ],
          "media": [
            {
              "src": "images/sketches/bab-36.svg",
              "alt": "Sketsa SOP lengkap Capstone 5 langkah mapping mandiri dari chart kosong sampai jurnal",
              "caption": "Checklist lengkap dari cek HTF & IPDA → Berita & Killzone → Tunggu Sweep + SMT → Pelatuk M5 → Hitung Lot 1% + Jurnal."
            }
          ]
        },
        {
          "number": "36.2",
          "heading": "SOP Lengkap 5 Langkah Mapping Harian Gold (`XAU/USD`)",
          "paragraphs": [
            "Jalankan 5 tahap ini secara berurutan sebelum menaruh satu order pun di aplikasi MT5:"
          ],
          "numbered": [
            "**Langkah 1 — Kompas Besar (`D1 / H4` + `IPDA` + `NWOG`):** Cek arah `Weekly Profile`, `NWOG` Senin, reaksi candle kemarin terhadap **`PDH/PDL`**, dan tentukan **Daily Bias** serta tujuan **`DOL 1 & DOL 2`**. Tentukan batas harga kapan Bias dianggap batal.",
            "**Langkah 2 — Waktu & Peta Sesi (`Time & News Lock`):** Cek kalender ekonomi untuk berita merah **USD (`CPI`, `NFP`, `FOMC`)**. Tandai kotak **`Asia Range`** (`07:00–14:00 WITA / 06:00–13:00 WIB`), garis **`NYMO`**, dan pastikan kamu hanya memantau di dalam **London/NY Killzone** atau **Silver Bullet**.",
            "**Langkah 3 — Tunggu Bahan Bakar (`M15` + `SMT`):** Duduk manis menunggu salah satu sisi likuiditas (`Asia H/L`, `PDH/PDL`, `HTF FVG/OB`) **disapu** (`Sweep`), sambil melirik **`XAG/USD` & `DXY`** untuk mengecek apakah ada **`SMT Divergence`**.",
            "**Langkah 4 — Pelatuk & Filter (`M5` + `5 Bendera Merah`):** Setelah Sweep terjadi, tunggu **`Displacement + MSS`** (atau **`iFVG`**) di `M5`, lalu cek letak `FVG/OB` terhadap garis **`50% Equilibrium`** (*Buy di Discount, Sell di Premium*). Pastikan **0 dari 5 Bendera Merah** menyala!",
            "**Langkah 5 — Eksekusi Terukur & Jurnal:** Taruh **SL Struktural + Napas Spread (`5–10 pips`)**, hitung **Lot eksak `0,5%–1%`**, set **`TP1` (`1:1,5+`) & `TP2` (`DOL`)**, biarkan berjalan tanpa *BE Trap*, lalu simpan **Screenshot Before–After** di Jurnal!"
          ]
        },
        {
          "number": "36.3",
          "heading": "Contoh Sesi Mapping Pagi hingga Eksekusi Malam (`XAU/USD`)",
          "paragraphs": [
            "Beginilah bunyi catatan 1 halaman milik trader yang disiplin sebelum sesi berjalan:"
          ],
          "exampleBox": {
            "title": "Rencana Kerja Harian Satu Halaman (`Selasa — NY Killzone`)",
            "rows": [
              {
                "label": "Peta HTF & Bias",
                "detail": "`H4` Bullish, kemarin sapu `PWL 2.630` dan tutup di atasnya. **`Daily Bias = Bullish`**, **`DOL 1 = 2.658 (PDH)`**, **`DOL 2 = 2.674 (FVG H4)`**. Batal jika `H1` tutup di bawah `2.630`."
              },
              {
                "label": "Jadwal & Pemicu",
                "detail": "Kalender bersih dari News Merah pukul `20:30`. `NYMO` di `2.646`. Pukul `15:20 WITA / 14:20 WIB`, London menyapu `Asia Low 2.641` hingga `2.638` (`XAG` tidak cetak LL = **SMT!**), lalu `M5` mencetak `MSS` + `Bullish FVG 2.642–2.644` (di bawah `NYMO`)."
              },
              {
                "label": "Eksekusi & Exit",
                "detail": "Buy Limit `2.643,00` · `SL = 2.637,00` (`$6` = 60 pips) · Modal `$1.000` (risiko `1%`) → `0.01 lot` (`$6` risiko). `TP1 = 2.655 (+2R, Partial 50% + BEP)` · `TP2 = 2.658+`."
              }
            ]
          }
        },
        {
          "number": "36.4",
          "heading": "Langkah Pertama Setelah Lulus: Mulai 100 Sample Pertamamu",
          "paragraphs": [
            "Membaca buku sampai habis tanpa praktik hanya memberi kepuasan teori. Tugas pertama kamu setelah menyelesaikan Uji Paham terakhir ini bukanlah langsung menyetor uang besar — melainkan **membuka Akun Demo atau Cent, mencetak Checklist 5 Langkah di atas, dan melatih 100 Sample pertamamu di Cockpit Mapping & Latihan 100 Kasus**.",
            "Setiap malam setelah sesi NY tutup, buka kembali catatan Jurnalmu lalu bandingkan peta pagi dengan apa yang benar-benar dicetak candle `XAU/USD`. Dalam 100 transaksi pertama yang terdokumentasi rapi, matamu akan mulai melihat pola pengulangan waktu, sweep, dan FVG secara otomatis tanpa ragu.",
            "Jika satu hal saja yang kamu bawa dari seluruh 36 bab Academy ini, biarlah itu menjadi kalimat ini: **Pasar selalu menghargai kesabaran menunggu bensin (`Liquidity`), kejelasan struktur (`MSS`), dan keberanian melindungi modal (`1% Risk & No-Trade Filter`).** Selamat mengeksekusi dengan tenang dan disiplin!"
          ]
        }
      ],
      keyTakeaways: [
        "Jalankan **SOP 5 Langkah Mapping** secara berurutan setiap hari mulai dari chart kosong (`HTF & DOL → Time & News → Sweep → Pelatuk M5 + Discount/Premium → Lot 1% + Jurnal`).",
        "Jangan pernah langsung membuka `M5` sebelum tahu ke mana kompas `Daily/H4` mengarah dan apakah ada **News Merah USD**.",
        "Setiap transaksi wajib lolos **5 Bendera Merah Auto-Skip**, memakai **SL Struktural + Napas Spread**, dan risiko `<= 1%` modal.",
        "Ukur progres sejatimu bukan lewat 1–2 trade hari ini, melainkan lewat kepatuhan penuh pada SOP selama **100 Sample di Jurnal**."
      ],
      bridgeNext: "Selamat! Kamu telah menyelesaikan seluruh **36 Bab Amy FX Academy** dari nol hingga tingkat institusional. Langkah selanjutnya: praktikkan langsung protokol mapping ini di **Cockpit Mapping Live** serta uji ketajaman matamu di **Latihan 100 Kasus**!",
      conceptBlocks: [
        {
          "heading": "Capstone Protokol Mapping Mandiri dari Chart Kosong",
          "paragraphs": [
            "Menggabungkan seluruh 36 bab ke dalam SOP 5 langkah berurutan: HTF Bias & DOL, Time & News Lock, Liquidity Sweep + SMT, konfirmasi M5 MSS/FVG pada zona tepat bebas Bendera Merah, serta Risk Management 1% + Jurnal."
          ]
        }
      ],
      mappingSteps: [
        "Mulai dari D1/H4 kosong: tandai IPDA 20/40/60, NWOG, PDH/PDL, Daily Bias, dan DOL 1 / DOL 2.",
        "Cek jadwal berita merah USD, garis Asia Range & NYMO, serta fokus hanya pada jam Killzone.",
        "Tunggu Sweep + SMT, konfirmasi M5 MSS + FVG di Discount/Premium bebas 5 Bendera Merah, hitung Lot 1%, lalu catat di Jurnal."
      ],
      decisionTree: [
        {
          "condition": "Semua 5 langkah terpenuhi lengkap (HTF Bias searah, dalam Killzone, Sweep + MSS FVG di Diskon, 0 Bendera Merah, R:R >= 1:2).",
          "action": "**Eksekusi tanpa ragu** dengan Lot hasil rumus 1% dan SL Struktural + napas spread."
        },
        {
          "condition": "Salah satu dari 5 syarat gagal (misal luar Killzone, atau R:R < 1:1,5, atau <30 menit menuju CPI/NFP).",
          "action": "**Auto-Skip (`No Trade`)** — menjaga disiplin jauh lebih berharga daripada memaksakan order."
        }
      ],
      failedCase: {
        "title": "Langsung Membuka M5 Saat Baru Duduk Tanpa Mapping Top-Down",
        "context": "Trader langsung mencari FVG di M5 pada jam 13:00 WITA / 12:00 WIB tanpa mengecek Daily Bias, PDH/PDL, maupun jadwal FOMC/CPI malam itu.",
        "whyFailed": "Masuk tanpa konteks makro di jam sepi dan tergilas pergeseran likuiditas sesi London/NY."
      },
      validRules: [
        "Selalu mulai mapping harian dari D1/H4 sebelum menyentuh M15/M5.",
        "Catat setiap trade dengan screenshot Before–After dalam protokol 100 sample."
      ],
      invalidRules: [
        "Membuka posisi di M5 tanpa kompas Daily Bias dan DOL yang jelas.",
        "Melanggar batas rugi harian setelah mengalami 2× Valid Loss."
      ],
      xauScenario: {
        "context": "Checklist Selasa NY Killzone: H4 Bullish ke PDH `2.658`, kalender bebas berita merah, London menyapu Asia Low `2.641` ke `2.638` (+ SMT XAG), M5 MSS + FVG `2.642–2.644`.",
        "steps": [
          "Buy Limit di `2.643`, SL `2.637` (60 pips, 0.01 lot di $1.000).",
          "Partial 50% + BEP di `TP1 2.655` (`+2R`), lanjutkan ke `TP2 2.658+`."
        ]
      },
      goldenRules: [
        "Konsistensi bukan datang dari strategi rahasia yang berubah tiap minggu — melainkan dari mengulang SOP 5 langkah yang sama dengan kepala dingin setiap hari."
      ],
      practiceCta: {
        "label": "Bandingkan Mapping Mandiri Anda di Cockpit Mapping",
        "description": "Uji hasil peta mandiri dari chart kosong Anda melawan pembacaan struktur, POI, dan verifikasi live di Cockpit Mapping Amy FX Pro.",
        "href": "../mapping/index.html"
      },
      quiz: [
        {
          "question": "Urutan baku **Top-Down Mapping Mandiri 10 Menit** dari chart XAU/USD kosong tanpa indikator adalah...",
          "options": [
            "`M1 → M5 → M15` → baru mengecek Daily setelah terkena SL",
            "**Data/Weekly Profile → Daily (`PDH/PDL`, `Origin → DOL`, `Invalidasi`) → H1 (`Dealing Range/MMXM` & `1–2 POI`) → M15 (`Asia Range & STH/STL`) → M5 (`Sweep + CISD/MSS` di Killzone) → Risiko `≤ 1%`**",
            "Memasang 6 indikator oscillator terlebih dahulu sebelum menggambar kotak FVG",
            "Menggambar 15 kotak FVG di M5 lalu memilih yang paling dekat harga berjalan"
          ],
          "answerIndex": 1,
          "explanation": "Alur Top-Down selalu mengunci konteks makro, waktu, Liquidity besar, dan batas invalidasi sebelum turun ke M15 dan pemicu M5."
        },
        {
          "question": "Pukul `08:30 WITA` saat melakukan mapping Daily & H1, pasar terkunci *inside bar* di tengah range tanpa dominasi bias yang jelas. Sikap paling profesional adalah...",
          "options": [
            "Menebak salah satu arah secara acak supaya tetap memiliki transaksi pagi itu",
            "Menetapkan **Bias Netral** secara tertulis dan menunggu pembukaan sesi London menyapu `Asia High` atau `Asia Low` terlebih dahulu untuk membuka arah",
            "Menaikkan ukuran lot supaya profit cepat meski struktur datar",
            "Membuka Buy dan Sell sekaligus pada harga yang sama"
          ],
          "answerIndex": 1,
          "explanation": "Mengakui kondisi netral mencegah pemaksaan setup berprobabilitas rendah saat konteks HTF belum berpihak."
        },
        {
          "question": "Anda melihat 4 Bullish FVG berbeda di H1/M15 dalam satu kaki naik. Kriteria saringan mana yang paling tepat untuk memilih **1 POI Utama** sebelum menghapus sisanya?",
          "options": [
            "Pilih FVG tertinggi yang berada di area `90%` Premium",
            "Pilih FVG yang **masih Fresh, di zona Discount (`< 50%`), punya Asia Low / SSL tepat di depannya sebagai bahan bakar sweep, serta didukung konfluensi** (`OTE` / `Unicorn` / `BPR`)",
            "Pasang Buy Limit serentak di keempat FVG tanpa filter",
            "Pilih FVG yang sudah tertembus body dua kali sebelumnya"
          ],
          "answerIndex": 1,
          "explanation": "Keempat saringan menyaring POI berprobabilitas tinggi: lokasi diskon benar, kesegaran zona, ada Liquidity di depannya untuk disapu, dan konfluensi ganda."
        },
        {
          "question": "Apa fungsi krusial menuliskan **1 Garis Invalidasi `H1`** secara eksplisit pada awal mapping pagi?",
          "options": [
            "Agar grafik tampak rumit seperti milik analis profesional",
            "Sebagai pagar objektif anti-bias subjektif — begitu `H1` menutup body menembus garis tersebut, skenario bias lama otomatis batal sehingga Anda tidak bertahan melawan pasar",
            "Sebagai titik untuk menggandakan ukuran lot (*martingale*) saat ditembus",
            "Hanya hiasan opsional untuk hari Jumat"
          ],
          "answerIndex": 1,
          "explanation": "Garis Invalidasi mencegah ego mempertahankan asumsi yang sudah dipatahkan oleh struktur harga aktual."
        },
        {
          "question": "Seluruh 5 langkah mapping (Bias, DOL, POI Discount, Sweep Asia Low, Killzone) sudah selaras sempurna, namun kalender menunjukkan **8 menit lagi rilis data US CPI (High Impact)**. Keputusan final yang tepat adalah...",
          "options": [
            "Segera menekan entry sekarang sebelum berita keluar agar mendapat posisi awal",
            "**Menahan entry sesuai aturan mutlak Protokol News Lock (`-15 menit` s.d. `+30 menit`)** lalu meninjau ulang setelah volatilitas dan spread kembali stabil",
            "Menghapus Stop Loss sementara lalu memasangnya kembali setelah CPI rilis",
            "Pindah ke grafik M1 untuk menebak arah detik rilis data"
          ],
          "answerIndex": 1,
          "explanation": "Pelebaran spread ekstrem dan slippage saat rilis CPI/NFP/FOMC melampaui struktur teknikal mana pun; News Lock selalu memegang prioritas tertinggi."
        }
      ]
    }
  ];

  return { LEVELS, LESSONS };
});
