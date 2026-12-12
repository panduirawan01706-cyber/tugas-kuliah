import type { CapacitorConfig } from '@capacitor/cli';
 
const config: CapacitorConfig = {
  appId: 'id.ac.kampus.tugaskuliah.nim24010019', // ganti nim123 dengan NIM Anda
  appName: 'Tugas Kuliah',
  webDir: 'dist',
  // server.cleartext dan android.allowMixedContent DIHAPUS untuk produksi
};
 
export default config;
