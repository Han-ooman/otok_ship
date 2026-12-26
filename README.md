# Kapal Otok-Otok

Game 3D jelajah bebas di Sungai Bening, terinspirasi mainan kapal seng bertenaga uap. Phase 6 menambahkan wisata sungai dan pilihan tampilan kapal.

## Cara bermain

Buka `index.html` di browser dengan WebGL aktif. Semua aset dan pustaka tersedia lokal. Untuk menjalankan server lokal, gunakan `python -m http.server 8080` dari folder proyek lalu buka http://localhost:8080.

1. Tekan **Isi air**, lalu **Nyalakan sumbu**. Kapal mulai melaju otomatis setelah dua detik.
2. Arahkan kapal dengan joystick layar, analog kiri gamepad yang didukung browser, atau WASD. W mengarah ke atas layar, A ke kiri, S ke bawah dan D ke kanan.
3. Lepaskan kemudi untuk berlayar otomatis. Arus mengarah ke kanan. Hindari batu besar dan tepi sungai.
4. Pantau minyak, suhu ketel, dan tekanan. Tombol **Isi minyak** muncul saat tersisa 25% atau kurang. Jika minyak habis, kapal hanyut. Isi kembali untuk memanaskan ketel di posisi saat ini.

Tidak ada garis finis. Gunakan **Mulai ulang** untuk kembali ke titik awal. Suhu dan tekanan disederhanakan untuk permainan.

## Kode dan aset

- `index.html` memuat tampilan, indikator mesin, dan joystick.
- `game.js` membangun kapal, sungai prosedural, shader air, simulasi gerak, serta suara Web Audio.
- `three.min.js` adalah Three.js r160 dengan lisensi MIT di [THREE-LICENSE.txt](THREE-LICENSE.txt).

## Sketsa awal

![Tampak atas dan potongan samping kapal](Blueprint.svg)

## Dermaga Sabbok

Biarkan kapal melaju ke kanan melewati Jembatan Sabbok. Lintasan pertama membuka dermaga tingkat 1 dan memberi 25 koin satu kali. Tekan saldo di kiri atas untuk membuka toko. Kapal berhenti sementara selama toko terbuka.

- Dermaga menghasilkan 1 koin tiap 10 detik per tingkat, maksimal tingkat 10.
- Sumbu hemat mengurangi konsumsi minyak 10% per tingkat, maksimal 50%.
- Pompa otomatis mengisi minyak saat habis tanpa biaya tambahan.

Koin dan peningkatan tersimpan di localStorage browser pada alamat game yang sama. Saat kembali, pendapatan dihitung otomatis hingga 8 jam per periode pergi. Mulai ulang hanya mengatur ulang pelayaran. Menghapus data situs juga menghapus progres. Model jembatan dan logika ekonomi ada di sabbok.js.

## Phase 5 • Kampung dan armada

- Buka panel koin untuk mengambil 20 koin setiap hari WIB. Beli hingga empat kapal niaga untuk tambahan 18 koin per menit per kapal.
- Saat berlayar, tekan **Pancing**. Setelah tombol berubah menjadi **Tarik!**, tekan dalam 2,4 detik. Ikan dijual di panel koin seharga nilai sesuai spesies.
- Ambil peti setelah membuka dermaga. Lewati dermaga kedua ke kanan untuk mendapat 18 koin. Titik tujuan dihitung ulang saat pelayaran dimulai ulang.
- Rumah panggung, dermaga bertingkat, ikan, armada dan siklus 8 menit dibuat dalam tycoon.js. Pencapaian terbuka dari dermaga, tangkapan, pengiriman, dan kapal niaga pertama.
- Simpan dan muat cloud secara manual dari panel koin pada situs privat. Catatan ekonomi dan pencapaian mengikuti akun. Posisi kapal dan kondisi ketel dimulai ulang ketika halaman dibuka. Versi HTML lokal tetap bisa dimainkan dengan simpanan browser saja.
- Untuk hosting yang menyediakan identitas ChatGPT tepercaya dan penyimpanan R2, atur binding BUCKET di manifest hosting lokal lalu jalankan `node build.mjs`. Worker hanya boleh berjalan di belakang layanan yang memasok dan mengamankan header identitas. Data progres berasal dari klien dan ditujukan untuk permainan pribadi.

## Phase 6 • Jelajah Sambas

- Susuri sungai ke kanan dari Sabbok untuk menemukan Keraton dan Masjid Jami. Keduanya merupakan interpretasi low-poly dengan posisi fiktif. Ketuk peta untuk meringkasnya.
- Tekan saldo lalu pilih Pasar, Armada, Kapal, atau Akun. Tab Kapal menyediakan empat warna, tiga motif dan tiga proporsi kapal. Perubahan bersifat kosmetik. Musik dan suara sungai sintetis dapat diaktifkan di tab yang sama.
- Hasil pancingan terdiri dari seluang (70%, 8 koin), baung (24%, 18 koin) dan arwana (6%, 45 koin). Ikan dari versi lama tetap bernilai 8 koin.
- sungai.js menangani landmark, pendayung, peta, suara, dan tampilan kapal. Shader air memakai pantulan dari render kedua beresolusi rendah.
