# Changelog — Kebun Ajaib Salma & Fatimah

Semua pembaruan penting pada proyek **Kebun Ajaib Salma & Fatimah** dicatat di dokumen ini.

## v1.5.1 — 2026-12-27
### Diperbaiki & Ditambahkan
- **Posisi Boss HP Bar Bebas Grid:** Memindahkan **Boss HP Bar** (Level 6 Raja Monster Kue, Level 10 Raja Monster Piyama, dan Level 14 Raja Alien Kue Bulan) ke bagian bawah tengah di luar area grid kebun `4×7` dengan `pointer-events: none` (mode 1 baris ultra-ringkas di layar HP landscape), sehingga baris kebun paling atas tetap 100% terlihat dan bisa di-tap.
- **Catatan Pembaruan (`CHANGELOG.md`):** Menambahkan file `CHANGELOG.md` serta label versi **`v1.5.1`** di sudut kiri bawah Layar Judul yang membuka popup ringkas **Catatan Pembaruan**.
- **Service Worker:** Memperbarui cache menjadi `kebun-ajaib-v6`.

## v1.5.0 — 2026-12-27
### Diperbaiki & Dioptimalkan
- **Single-Tap Instan (Tablet & HP):** Memperbaiki bug double-fire (`touchstart` + `pointerdown`) pada kartu tanaman, tombol Sekop, tombol HUD, dan kanvas kebun menjadi single `pointerdown` listener (multi-touch tetap penuh) + membungkus efek `:hover` di `@media (hover: hover) and (pointer: fine)`.
- **Responsif Layar HP Landscape (`844×390` / `667×375`):** Menyesuaikan ukuran HUD atas, kartu tanaman (ikon + harga ⭐ saja pada layar sangat kecil), tombol Hujan Pelangi / Hujan Bintang, dan seluruh popup modal agar muat rapi tanpa overflow.
- **GitHub Actions Node.js 24:** Memperbarui `.github/workflows/deploy.yml` ke `actions/checkout@v6`, `actions/setup-node@v6` (`node-version: 24`), `actions/configure-pages@v6`, `actions/upload-pages-artifact@v5`, dan `actions/deploy-pages@v5`.
- **Service Worker:** Memperbarui cache menjadi `kebun-ajaib-v5`.

## v1.4.0 — 2026-12-27
### Ditambahkan
- **Voice Pack Suara Asli (Hybrid):** 6 slot suara (`mulai`, `hujan_pelangi`, `menang`, `tanam`, `bintang`, `kucing`) dengan prioritas **IndexedDB (rekaman langsung) → file statis `public/audio/voices/` → SFX Web Audio API bawaan** dan cooldown anti-tumpuk.
- **Halaman 🎙️ Studio Suara:** Rekam langsung maksimal 3 detik via `MediaRecorder` API dengan animasi gelombang, tombol Tes, Hapus, serta toggle Aktif/Nonaktif Suara Asli.
- **Deploy Otomatis GitHub Pages:** Menambahkan `.github/workflows/deploy.yml`, `.gitignore`, dan auto-scanner `voiceManifestPlugin()` di `vite.config.js`.
- **Service Worker:** Memperbarui cache menjadi `kebun-ajaib-v4`.

## v1.3.0 — 2026-12-27
### Ditambahkan
- **Tabungan Bintang:** Sistem tabungan energi bintang permanen di `localStorage` dari menang level (`+100 ⭐`), Taman Santai, dan Mini-Game.
- **Mode 🌸 Taman Santai (Zen Garden):** Kebun damai tanpa monster dengan 8 pot tanaman, Alat Penyiram, dan Kucing Kampung yang bisa dielus untuk hati & bintang bonus.
- **🏠 Hias Rumah (Rumah Kue & Roket Kue):** Pilihan warna atap/bodi (*Stroberi Pink*, *Cokelat Karamel*, *Mint Pastel*, *Pelangi*) dan 4 hiasan tambahan (*Lampu Kelap-Kelip*, *Balon Ulang Tahun*, *Bendera Bintang*, *Papan Nama "Salma & Fatimah"*) dengan pratinjau kanvas live.
- **Mini-Game 🧁 Pesta Kue Cepat! (30 Detik):** Mode multi-touch Whack-a-Mole ramah anak dengan 9 semak dan monster lapar.
- **Layar Judul Grid 2 Kolom:** Menata 6 tombol utama secara proporsional.
- **Service Worker:** Memperbarui cache menjadi `kebun-ajaib-v3`.

## v1.2.0 — 2026-12-27
### Ditambahkan
- **2 Dunia Baru (Total 14 Level) & World Tabs:**
  - **🌙 Kebun Malam (Lv. 7–10):** Langit malam, bulan sabit tersenyum, jendela Rumah Kue menyala, kostum piyama + lentera, kunang-kunang bonus, **Jamur Lentera (25 ⭐)**, *Monster Bantal Tidur*, dan Boss Malam **Raja Monster Piyama Raksasa**.
  - **🚀 Petualangan Bulan (Lv. 11–14):** Permukaan bulan berkawah, planet Bumi mungil, **Roket Kue**, kostum helm astronot melayang, gravitasi rendah, tombol **☄️ Hujan Bintang Jatuh**, **Bunga Roket**, **Kubah Kaca**, *Alien Jeli Mengantuk*, *Monster UFO Mini*, dan Boss Bulan **Raja Alien Kue Bulan Raksasa**.
- **Hadiah Topi Baru:** *Topi Piyama* (Lv. 10) dan *Helm Astronot* (Lv. 14).
- **Service Worker:** Memperbarui cache menjadi `kebun-ajaib-v2`.

## v1.1.0 — 2026-12-27
### Ditambahkan
- **Karakter Salma & Fatimah di Kebun & Layar Judul:** Salma (7 th, rambut keriting mengembang) melompat menyemangati saat menanam; Fatimah (2 th, rambut lurus berponi) melompat & melambai saat Hujan Pelangi; keduanya mengenakan topi koleksi.
- **Level 6 (Boss Stage) — Istana Raja Kue:** **Raja Monster Kue Raksasa** (2,5× besar) dengan hentak tanah pemanggil minion & bintang bonus, ikut joget saat Hujan Pelangi, kalah kekenyangan lalu tertidur pulas dengan kembang api, dan hadiah *Mahkota Raja Kue*.

## v1.0.0 — 2026-12-27
### Rilis Awal
- Game web 2D touchscreen-first bergaya hand-drawn cozy (`#3E2723`) menggunakan Vite + TypeScript + HTML5 Canvas 60 FPS dan dukungan PWA offline (`kebun-ajaib-v1`).
- 5 Level Kebun Siang, 5 tanaman unik + alat Sekop, 3 monster ramah anak (nol kekerasan), kontrol full-tap multi-touch, tombol raksasa **🌈 Hujan Pelangi**, koleksi stiker/topi di `localStorage`, dan audio sintetis Web Audio API.
