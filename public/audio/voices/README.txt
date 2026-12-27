# Voice Pack Suara Asli — Kebun Ajaib Salma & Fatimah

Anda dapat menaruh file rekaman suara asli (.mp3 atau .wav) langsung di folder ini!
Game akan otomatis mendeteksi file saat `npm run dev` atau `npm run build`.

Daftar nama file yang didukung (6 slot):
1. mulai.mp3 / mulai.wav               -> saat memulai level ("Ayo main!")
2. hujan_pelangi.mp3 / hujan_pelangi.wav -> saat menekan Hujan Pelangi / Hujan Bintang ("Hujan Pelangi!")
3. menang.mp3 / menang.wav             -> saat menang level / selesai Mini-Game ("Yeay, menang!")
4. tanam.mp3 / tanam.wav               -> saat Salma menanam tanaman ("Semangat!")
5. bintang.mp3 / bintang.wav           -> saat mengetuk bintang / kunang-kunang (tawa/seruan singkat)
6. kucing.mp3 / kucing.wav             -> saat mengelus kucing di Taman Santai ("Meong!" / tawa)

Catatan:
- Jika Anda merekam suara langsung melalui halaman "🎙️ Studio Suara" di dalam game,
  rekaman tersebut tersimpan di IndexedDB browser dan diprioritaskan di atas file statis.
- Jika belum ada rekaman maupun file statis, game akan memutar SFX sintetis bawaan secara normal.
