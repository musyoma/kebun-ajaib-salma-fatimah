export const APP_VERSION = 'v1.5.1';

export interface ChangelogEntry {
  version: string;
  date: string;
  title: string;
  items: string[];
}

export const CHANGELOG_ENTRIES: ChangelogEntry[] = [
  {
    version: 'v1.5.1',
    date: '27 Des 2026',
    title: 'Boss HP Bar Bebas Grid & Catatan Pembaruan',
    items: [
      'Memindahkan Boss HP Bar ke bawah tengah di luar grid 4×7 agar baris tanaman paling atas selalu terlihat penuh & bisa di-tap.',
      'Menambahkan CHANGELOG.md dan tombol versi v1.5.1 di Layar Judul.',
      'Cache Service Worker diperbarui ke kebun-ajaib-v6.',
    ],
  },
  {
    version: 'v1.5.0',
    date: '27 Des 2026',
    title: 'Perbaikan Single-Tap & Optimasi HP Landscape',
    items: [
      'Menghilangkan bug double-tap pada kartu tanaman & kanvas dengan single pointerdown.',
      'Tata letak kompak khusus layar HP landscape (844×390 / 667×375).',
      'Upgrade workflow GitHub Actions ke Node.js 24 & cache SW v5.',
    ],
  },
  {
    version: 'v1.4.0',
    date: '27 Des 2026',
    title: 'Voice Pack Suara Asli & Studio Suara',
    items: [
      '6 slot suara hybrid (rekaman IndexedDB → file statis → SFX bawaan).',
      'Halaman 🎙️ Studio Suara untuk rekam langsung hingga 3 detik + tombol Tes & Hapus.',
      'Siap deploy otomatis ke GitHub Pages & cache SW v4.',
    ],
  },
  {
    version: 'v1.3.0',
    date: '27 Des 2026',
    title: 'Taman Santai, Hias Rumah & Mini-Game',
    items: [
      'Mode 🌸 Taman Santai tanpa monster (8 pot, Alat Penyiram, Kucing Kampung).',
      '🏠 Hias Rumah Kue & Roket Kue memakai Tabungan Bintang.',
      'Mini-Game 🧁 Pesta Kue Cepat! (30 detik) & grid Layar Judul 2 kolom.',
    ],
  },
  {
    version: 'v1.2.0',
    date: '27 Des 2026',
    title: '2 Dunia Baru: Kebun Malam & Petualangan Bulan',
    items: [
      'Total 14 level dalam 3 tab dunia (Siang, Malam, Bulan).',
      'Kostum piyama + lentera di Malam, helm astronot melayang + Roket Kue di Bulan.',
      '3 tanaman baru, 2 Boss baru, dan 2 topi koleksi baru.',
    ],
  },
  {
    version: 'v1.1.0',
    date: '27 Des 2026',
    title: 'Karakter Salma & Fatimah + Boss Kue',
    items: [
      'Salma (rambut keriting) & Fatimah (rambut lurus berponi) hadir langsung di kebun.',
      'Level 6 Boss Stage: Raja Monster Kue Raksasa (2,5× besar) dengan kembang api.',
    ],
  },
  {
    version: 'v1.0.0',
    date: '27 Des 2026',
    title: 'Rilis Awal Kebun Ajaib',
    items: [
      '5 Level Kebun Siang, 5 tanaman, 3 monster ramah anak, multi-touch, Hujan Pelangi.',
      'Audio sintetis Web Audio API, progres localStorage, dan PWA offline.',
    ],
  },
];
