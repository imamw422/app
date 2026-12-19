# IMP AUDIO DLMS – Build APK Android lewat GitHub

Proyek ini membangun file **APK** secara otomatis di server GitHub (gratis). Anda tidak perlu memasang Android Studio.
Aplikasinya memuat `web/index.html` di dalam APK dan memakai plugin Bluetooth Low Energy bawaan Android,
jadi Bluetooth bekerja tanpa Chrome dan tanpa internet.

## Langkah membuat APK
1. Buat akun di https://github.com, lalu **New repository** (nama bebas, mis. `imp-audio-apk`, boleh Private).
2. Unggah **seluruh isi folder ini** ke repository (tombol *Add file → Upload files*, seret semua file dan folder,
   termasuk folder `.github`). Jika folder `.github` tidak ikut terseret, buat manual lewat *Add file → Create new file*
   dengan nama `.github/workflows/build-apk.yml` dan salin isinya.
3. Buka tab **Actions** → pilih **Build APK** → **Run workflow**. Tunggu sekitar 5–10 menit sampai centang hijau.
4. Buka hasil build tadi → bagian **Artifacts** → unduh **IMP-Audio-DLMS-apk** (zip berisi `IMP-Audio-DLMS.apk`).

Ingin APK muncul di halaman *Releases*? Buat tag, mis. `v1.0` (Releases → Draft a new release → Create new tag).
Workflow akan melampirkan APK otomatis.

## Memasang di HP
1. Kirim `IMP-Audio-DLMS.apk` ke HP, buka file tersebut.
2. Jika diminta, izinkan **Instal aplikasi dari sumber ini** (APK ini ditandatangani kunci debug, bukan dari Play Store).
3. Buka aplikasi → tekan **CONNECT** → izinkan *Perangkat sekitar* (Android 12+) atau *Lokasi* (Android 11 ke bawah)
   → pilih alat "IMP AUDIO DLMS 204".

## Memperbarui tampilan
Edit `web/index.html` (atau ganti dengan versi terbaru), commit, lalu jalankan workflow lagi. APK baru otomatis dibuat.

## Catatan jujur
- Proyek ini disusun dan diuji bagian kodenya (jembatan Bluetooth, halaman web, skrip, workflow) secara terpisah,
  tetapi **build APK sesungguhnya dan pengujian di HP belum dilakukan** karena butuh Android SDK dan koneksi internet.
  Jika build gagal, buka log langkah yang merah di tab Actions dan kirimkan pesan error-nya; biasanya perbaikannya kecil.
- Ikon dibuat dari logo 46×36 piksel sehingga agak buram. Ganti file di `resources/android/mipmap-*` dengan logo
  beresolusi tinggi bila ada (nama dan ukuran sama).
- iPhone/iPad tidak didukung oleh proyek ini.
- Untuk PC, gunakan paket PWA (`imp-app`) lewat Chrome/Edge.
