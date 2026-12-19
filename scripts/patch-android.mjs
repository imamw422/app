// Dijalankan setelah "npx cap add android": ganti ikon aplikasi dengan logo IMP.
import fs from 'node:fs';
import path from 'node:path';

const res = 'android/app/src/main/res';
// Hapus ikon adaptif bawaan agar ikon PNG kita dipakai di semua versi Android
fs.rmSync(path.join(res, 'mipmap-anydpi-v26'), { recursive: true, force: true });

for (const dir of fs.readdirSync('resources/android')) {
  const dest = path.join(res, dir);
  fs.mkdirSync(dest, { recursive: true });
  for (const f of fs.readdirSync(path.join('resources/android', dir))) {
    fs.copyFileSync(path.join('resources/android', dir, f), path.join(dest, f));
  }
}
console.log('ikon diganti');
