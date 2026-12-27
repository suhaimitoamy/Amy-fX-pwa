# Amy FX Pro PWA

PWA instalabel untuk Safari/iPhone/iPad, Android dan browser desktop. Web assets bersumber dari `suhaimitoamy/Amy-fx-pro` branch `main`, dengan overlay PWA terpisah; repository Android tidak diubah.

## Instalasi

Buka https://suhaimitoamy.github.io/Amy-fX-pwa/ dari Safari, tekan Bagikan → Tambahkan ke Layar Utama. Akses member tetap menggunakan login PWA yang sudah ada. Versi web diperbarui melalui service worker, bukan download APK.

## Sumber dan sinkronisasi

`assets/amyfx-source.json` mencatat commit, versi dan version code Android yang diselaraskan. Baseline sinkronisasi ini adalah Pro 520: market context dan Pine Script di Mapping/Replay, Chart, 78 bab Academy, Market Intel, Jurnal dan indikator.

```sh
git clone --depth 1 --branch main https://github.com/suhaimitoamy/Amy-fx-pro.git ../amyfx-source
npm run sync:amyfx-main
npm test
npm run test:sync
npm run test:engine-parity
npm run test:http
```

Workflow sinkronisasi mengambil Pro `main` (bukan lagi Preview/personal branch). Pemeriksaan PR tidak melakukan push; workflow dispatch manual yang berhasil dapat memublikasikan hasil ke branch target. Semua modul Android disalin persis kecuali overlay HTML dan adapter platform yang terdokumentasi. Paket Academy dibuat dari naskah 01–78 dengan pemisahan catatan editorial yang sama seperti Gradle Pro.

Overlay mempertahankan member auth, storage per origin, manifest, instalasi Safari, service worker, Web Push dan update web. Journal tidak menghapus service worker PWA; editor Pine memakai sandbox iframe/Worker, bukan Android bridge. Stream harga menggunakan endpoint Pro `/api/live-price` dan data SSE standar; kredensial provider tetap di server. Versi PWA tidak memiliki APK updater.

### Batas platform
- Live market dan data histori tetap berasal dari server Amy FX, sehingga backend perlu berada pada revisi yang kompatibel. Tidak ada perubahan server Android pada sinkronisasi ini.
- PWA dapat menampilkan alarm harga dan pengingat saat aktif. Pengiriman ketika aplikasi ditutup memerlukan backend Web Push yang terkonfigurasi dan diuji di iPhone; pengingat lokal bukan padanan Android AlarmManager.
- Data lokal iOS/browser tetap berada pada origin PWA; sinkronisasi source tidak memindahkan data pribadi antarperangkat.
- Dukungan Pine mengikuti Pro 520 yang bersifat parsial, bukan jaminan kompatibilitas seluruh Pine Script TradingView.
