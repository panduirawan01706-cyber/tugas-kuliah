<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start">
          <ion-back-button default-href="/home"></ion-back-button>
        </ion-buttons>
        <ion-title>Detail Tugas</ion-title>
      </ion-toolbar>
    </ion-header>
 
    <ion-content class="ion-padding">
      <div v-if="loading" class="tengah">
        <ion-spinner name="crescent"></ion-spinner>
      </div>
 
      <template v-else-if="tugas">
        <h2 class="judul">{{ tugas.judul }}</h2>
        <ion-badge :color="tugas.selesai ? 'success' : 'warning'">
          {{ tugas.selesai ? 'Selesai' : 'Belum selesai' }}
        </ion-badge>
 
        <!-- ===== FOTO (Pertemuan 13) ===== -->
        <ion-card>
          <ion-card-header>
            <ion-card-subtitle>Foto Bukti / Catatan</ion-card-subtitle>
          </ion-card-header>
          <img v-if="tugas.foto" :src="tugas.foto" alt="Foto tugas" class="foto" />
          <ion-card-content>
            <p v-if="!tugas.foto">
              Belum ada foto. Ambil foto papan tulis, catatan, atau bukti tugas.
            </p>
            <ion-button expand="block" :disabled="menyimpan" @click="ambilDariKamera">
              <ion-icon slot="start" :icon="camera"></ion-icon>
              Ambil Foto
            </ion-button>
            <ion-button
              expand="block"
              fill="outline"
              :disabled="menyimpan"
              @click="ambilDariGaleri"
            >
              <ion-icon slot="start" :icon="images"></ion-icon>
              Pilih dari Galeri
            </ion-button>
            <ion-button
              v-if="tugas.foto"
              expand="block"
              fill="clear"
              color="danger"
              :disabled="menyimpan"
              @click="hapusFoto"
            >
              Hapus Foto
            </ion-button>
          </ion-card-content>
        </ion-card>
 
        <!-- ===== LOKASI (Pertemuan 14) ===== -->
        <ion-card>
          <ion-card-header>
            <ion-card-subtitle>Lokasi Pengerjaan</ion-card-subtitle>
          </ion-card-header>
          <ion-card-content>
            <div v-if="tugas.lokasi">
              <p>
                Lat: {{ tugas.lokasi.lat.toFixed(6) }}, Lng:
                {{ tugas.lokasi.lng.toFixed(6) }}
              </p>
              <p>Akurasi &plusmn; {{ Math.round(tugas.lokasi.akurasi) }} meter</p>
              <ion-button fill="clear" size="small" @click="bukaPeta">
                Buka di Google Maps
              </ion-button>
            </div>
            <p v-else>Lokasi belum ditandai.</p>
            <ion-button
              expand="block"
              :disabled="mencariLokasi || menyimpan"
              @click="tandaiLokasi"
            >
              <ion-icon slot="start" :icon="locate"></ion-icon>
              {{ mencariLokasi ? 'Mencari lokasi...' : 'Tandai Lokasi Saat Ini' }}
            </ion-button>
          </ion-card-content>
        </ion-card>
 
        <!-- ===== DEADLINE & PENGINGAT (Pertemuan 14) ===== -->
        <ion-card>
          <ion-card-header>
            <ion-card-subtitle>Deadline &amp; Pengingat</ion-card-subtitle>
          </ion-card-header>
          <ion-card-content>
            <ion-item lines="none">
              <ion-input
                v-model="deadlineInput"
                type="datetime-local"
                label="Deadline"
                label-placement="stacked"
              ></ion-input>
            </ion-item>
            <p v-if="tugas.deadline" class="info">
              Pengingat aktif untuk deadline {{ formatTanggal(tugas.deadline) }}
            </p>
            <ion-button expand="block" :disabled="menyimpan" @click="aturPengingat">
              <ion-icon slot="start" :icon="notifications"></ion-icon>
              Simpan &amp; Ingatkan 1 Jam Sebelumnya
            </ion-button>
            <ion-button expand="block" fill="outline" @click="tesNotifikasi">
              Tes Notifikasi (10 detik)
            </ion-button>
            <ion-button
              v-if="tugas.deadline"
              expand="block"
              fill="clear"
              color="medium"
              @click="batalPengingat"
            >
              Batalkan Pengingat
            </ion-button>
          </ion-card-content>
        </ion-card>
      </template>
 
      <p v-else class="tengah">Tugas tidak ditemukan.</p>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
  IonContent, IonSpinner, IonBadge, IonCard, IonCardHeader, IonCardSubtitle,
  IonCardContent, IonButton, IonIcon, IonItem, IonInput, onIonViewWillEnter,
} from '@ionic/vue';
import { camera, images, locate, notifications } from 'ionicons/icons';
import { Capacitor } from '@capacitor/core';
import { Camera, MediaTypeSelection } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { LocalNotifications } from '@capacitor/local-notifications';
import * as tugasApi from '../services/tugasServices';
import { pesanError } from '../services/api';
import { tampilkanToast } from '../utils/toast';
import { kompresGambar } from '../utils/gambar';
import type { Tugas } from '../types/tugas';
 
const route = useRoute();
const tugas = ref<Tugas | null>(null);
const loading = ref(true);
const menyimpan = ref(false);
const mencariLokasi = ref(false); // P14
const deadlineInput = ref(''); // P14
 
// 1. Ambil data tugas berdasarkan id di URL (/tugas/:id)
async function muat() {
  loading.value = true;
  try {
    tugas.value = await tugasApi.ambilSatu(Number(route.params.id));
    deadlineInput.value = tugas.value.deadline ?? ''; // P14
  } catch (err) {
    tugas.value = null;
    await tampilkanToast(pesanError(err), 'danger');
  } finally {
    loading.value = false;
  }
}
onIonViewWillEnter(muat);
 
// 2. Simpan perubahan sebagian (PUT data lengkap ke server)
async function simpan(perubahan: Partial<Tugas>, pesanSukses: string) {
  if (!tugas.value) return;
  menyimpan.value = true;
  try {
    tugas.value = await tugasApi.ubah({ ...tugas.value, ...perubahan });
    await tampilkanToast(pesanSukses, 'success');
  } catch (err) {
    await tampilkanToast(pesanError(err), 'danger');
  } finally {
    menyimpan.value = false;
  }
}
 
// 3. Cek dan minta izin kamera (runtime permission)
async function izinKamera(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return true; // di browser, izin diurus browser
 
  let status = await Camera.checkPermissions();
  if (status.camera !== 'granted') {
    status = await Camera.requestPermissions({ permissions: ['camera'] });
  }
  if (status.camera === 'granted') return true;
 
  await tampilkanToast(
    'Izin kamera ditolak. Aktifkan lewat Pengaturan > Aplikasi > Tugas Kuliah > Izin.',
    'warning'
  );
  return false;
}
 
// 4. Proses hasil foto: kompres lalu simpan ke server
async function prosesFoto(webPath?: string) {
  if (!webPath) return;
  const dataUrl = await kompresGambar(webPath);
  await simpan({ foto: dataUrl }, 'Foto tersimpan.');
}
 
function dibatalkan(err: unknown): boolean {
  const pesan = err instanceof Error ? err.message : String(err);
  return pesan.toLowerCase().includes('cancel');
}
 
// 5. Ambil foto langsung dari kamera
async function ambilDariKamera() {
  if (!(await izinKamera())) return;
  try {
    const hasil = await Camera.takePhoto({ quality: 80, correctOrientation: true });
    await prosesFoto(hasil.webPath);
  } catch (err) {
    if (dibatalkan(err)) return; // pengguna menekan tombol kembali
    await tampilkanToast('Gagal mengambil foto: ' + pesanError(err), 'danger');
  }
}
 
// 6. Pilih foto dari galeri (Android Photo Picker, tanpa izin storage)
async function ambilDariGaleri() {
  try {
    const hasil = await Camera.chooseFromGallery({
      mediaType: MediaTypeSelection.Photo,
      allowMultipleSelection: false,
      quality: 80,
    });
    await prosesFoto(hasil.results[0]?.webPath);
  } catch (err) {
    if (dibatalkan(err)) return;
    await tampilkanToast('Gagal memilih foto: ' + pesanError(err), 'danger');
  }
}
 
async function hapusFoto() {
  await simpan({ foto: undefined }, 'Foto dihapus.');
}
 
/* ================= PERTEMUAN 14: GEOLOCATION ================= */
 
// 7. Baca koordinat GPS lalu simpan ke data tugas
async function tandaiLokasi() {
  mencariLokasi.value = true;
  try {
    if (Capacitor.isNativePlatform()) {
      let izin = await Geolocation.checkPermissions();
      if (izin.location !== 'granted') {
        izin = await Geolocation.requestPermissions({ permissions: ['location'] });
      }
      if (izin.location !== 'granted') {
        await tampilkanToast('Izin lokasi ditolak.', 'warning');
        return;
      }
    }
 
    const posisi = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true, // pakai GPS (lebih akurat, lebih boros baterai)
      timeout: 15000, // maksimal menunggu 15 detik
      maximumAge: 0, // jangan pakai posisi lama dari cache
    });
 
    await simpan(
      {
        lokasi: {
          lat: posisi.coords.latitude,
          lng: posisi.coords.longitude,
          akurasi: posisi.coords.accuracy,
        },
      },
      'Lokasi tersimpan.'
    );
  } catch (err) {
    await tampilkanToast(
      'Gagal membaca lokasi: ' + pesanError(err) + ' Pastikan GPS/Lokasi aktif.',
      'danger'
    );
  } finally {
    mencariLokasi.value = false;
  }
}
 
function bukaPeta() {
  if (!tugas.value?.lokasi) return;
  const { lat, lng } = tugas.value.lokasi;
  window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');
}
 
/* ============== PERTEMUAN 14: LOCAL NOTIFICATIONS ============== */
 
function formatTanggal(nilai: string) {
  return new Date(nilai).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}
 
// 8. Pastikan izin notifikasi (wajib di Android 13 ke atas)
async function izinNotifikasi(): Promise<boolean> {
  let izin = await LocalNotifications.checkPermissions();
  if (izin.display !== 'granted') {
    izin = await LocalNotifications.requestPermissions();
  }
  if (izin.display !== 'granted') {
    await tampilkanToast('Izin notifikasi ditolak.', 'warning');
    return false;
  }
  return true;
}
 
async function jadwalkan(id: number, waktu: Date, judul: string, isi: string) {
  await LocalNotifications.schedule({
    notifications: [
      {
        id, // harus bilangan bulat 32-bit
        title: judul,
        body: isi,
        schedule: { at: waktu, allowWhileIdle: true },
        extra: { tugasId: tugas.value?.id }, // dibaca saat notifikasi diketuk
      },
    ],
  });
}
 
// 9. Simpan deadline + jadwalkan notifikasi 1 jam sebelumnya
async function aturPengingat() {
  if (!tugas.value) return;
  if (!deadlineInput.value) {
    await tampilkanToast('Isi tanggal dan jam deadline terlebih dahulu.', 'warning');
    return;
  }
 
  const deadline = new Date(deadlineInput.value);
  if (deadline.getTime() <= Date.now()) {
    await tampilkanToast('Deadline harus di masa depan.', 'warning');
    return;
  }
 
  let waktuIngat = new Date(deadline.getTime() - 60 * 60 * 1000);
  if (waktuIngat.getTime() <= Date.now()) {
    waktuIngat = new Date(Date.now() + 5000); // deadline < 1 jam lagi
  }
 
  if (!(await izinNotifikasi())) return;
 
  try {
    // id notifikasi = id tugas, jadi pengingat lama otomatis diganti
    await LocalNotifications.cancel({ notifications: [{ id: tugas.value.id }] });
    await jadwalkan(
      tugas.value.id,
      waktuIngat,
      'Deadline tugas sebentar lagi!',
      `"${tugas.value.judul}" deadline ${formatTanggal(deadlineInput.value)}`
    );
    await simpan(
      { deadline: deadlineInput.value },
      `Pengingat dijadwalkan: ${waktuIngat.toLocaleString('id-ID')}`
    );
  } catch (err) {
    await tampilkanToast('Gagal menjadwalkan: ' + pesanError(err), 'danger');
  }
}
 
// 10. Notifikasi uji: muncul 10 detik lagi
async function tesNotifikasi() {
  if (!tugas.value) return;
  if (!(await izinNotifikasi())) return;
  await jadwalkan(
    tugas.value.id + 100000, // id berbeda agar tidak menimpa pengingat asli
    new Date(Date.now() + 10000),
    'Tes Notifikasi',
    `Ini notifikasi uji untuk "${tugas.value.judul}"`
  );
  await tampilkanToast('Notifikasi muncul 10 detik lagi. Coba keluar dari aplikasi.', 'success');
}
 
async function batalPengingat() {
  if (!tugas.value) return;
  await LocalNotifications.cancel({ notifications: [{ id: tugas.value.id }] });
  deadlineInput.value = '';
  await simpan({ deadline: undefined }, 'Pengingat dibatalkan.');
}
</script>

<style scoped>
.judul {
  margin: 4px 0 8px;
}
.foto {
  width: 100%;
  max-height: 320px;
  object-fit: cover;
}
.info {
  color: var(--ion-color-primary);
  font-size: 13px;
}
.tengah {
  text-align: center;
  color: var(--ion-color-medium);
  margin-top: 24px;
}
</style>
