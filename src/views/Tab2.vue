
<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Tugas Kuliah</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding halaman-tugas">

      <!-- KARTU RINGKASAN -->
      <ion-card class="kartu-ringkasan">
        <ion-card-header>
          <ion-card-subtitle>Ringkasan</ion-card-subtitle>
          <ion-card-title>
            {{ jumlahBelum }} tugas belum selesai
          </ion-card-title>
        </ion-card-header>
        <ion-card-content>
          Total tugas: {{ tugas.length }}
        </ion-card-content>
      </ion-card>

      <!-- FORM TAMBAH TUGAS -->
      <ion-item class="form-tugas">
        <ion-input
          v-model="judulBaru"
          label="Tugas baru"
          label-placement="floating"
          placeholder="Contoh: Laporan Praktikum"
          @keyup.enter="tambahTugas"
        ></ion-input>

        <ion-button slot="end" @click="tambahTugas">
          Tambah
        </ion-button>
      </ion-item>

      <!-- FILTER TUGAS -->
      <ion-segment v-model="filter" class="filter-tugas">
        <ion-segment-button value="semua">
          <ion-label>Semua</ion-label>
        </ion-segment-button>

        <ion-segment-button value="belum">
          <ion-label>Belum</ion-label>
        </ion-segment-button>

        <ion-segment-button value="selesai">
          <ion-label>Selesai</ion-label>
        </ion-segment-button>
      </ion-segment>

      <!-- DAFTAR CEKLIS TUGAS -->
      <div class="judul-bagian">
        <h2>Daftar Ceklis Tugas</h2>
        <p>Centang tugas jika sudah selesai dikerjakan.</p>
      </div>

      <ion-list class="daftar-tugas">
        <ion-item-sliding
          v-for="t in tugasTampil"
          :key="t.id"
        >
          <ion-item class="item-tugas">
            <ion-checkbox
              v-model="t.selesai"
              label-placement="end"
              justify="start"
            >
              <span :class="{ selesai: t.selesai }">
                {{ t.judul }}
              </span>
            </ion-checkbox>
          </ion-item>

          <ion-item-options side="end">
            <ion-item-option
              color="danger"
              @click="hapusTugas(t.id)"
            >
              <ion-icon
                slot="icon-only"
                :icon="trash"
              ></ion-icon>
            </ion-item-option>
          </ion-item-options>
        </ion-item-sliding>
      </ion-list>

      <p v-if="tugasTampil.length === 0" class="kosong">
        Belum ada tugas di sini.
      </p>

      <!-- DAFTAR LAPORAN DI BAWAH CEKLIS -->
      <div class="bagian-laporan">

        <div class="judul-bagian">
          <h2>Daftar Laporan</h2>
          <p>
            Lihat daftar laporan dan status pengerjaan tugas.
          </p>
        </div>

        <!-- AREA SCROLL LAPORAN -->
        <div class="laporan-scroll">

          <div
            v-for="(t, index) in tugas"
            :key="t.id"
            class="kartu-laporan"
          >
            <div class="nomor-laporan">
              {{ index + 1 }}
            </div>

            <div class="isi-laporan">
              <h3>{{ t.judul }}</h3>

              <p>
                Laporan tugas kuliah
              </p>

              <span
                class="status-laporan"
                :class="t.selesai ? 'status-selesai' : 'status-belum'"
              >
                {{ t.selesai ? 'Selesai' : 'Belum Selesai' }}
              </span>
            </div>

            <ion-icon
              :icon="t.selesai ? checkmarkCircle : timeOutline"
              :class="t.selesai ? 'ikon-selesai' : 'ikon-belum'"
            ></ion-icon>
          </div>

          <div v-if="tugas.length === 0" class="kosong-laporan">
            Belum ada laporan tugas.
          </div>

        </div>
      </div>

      <!-- KETERANGAN BAGIAN BAWAH -->
      <div class="footer-tugas">
        <p>Daftar tugas kuliah dan laporan pengerjaan.</p>
      </div>

    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';

import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCardContent,
  IonItem,
  IonInput,
  IonButton,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonList,
  IonItemSliding,
  IonItemOptions,
  IonItemOption,
  IonCheckbox,
  IonIcon,
} from '@ionic/vue';

import {
  trash,
  checkmarkCircle,
  timeOutline,
} from 'ionicons/icons';

// BENTUK DATA TUGAS
interface Tugas {
  id: number;
  judul: string;
  selesai: boolean;
}

// PENYIMPANAN DATA
const KUNCI = 'tugas-kuliah';

// MEMUAT DATA DARI LOCAL STORAGE
function muatData(): Tugas[] {
  const tersimpan = localStorage.getItem(KUNCI);

  if (tersimpan) {
    try {
      return JSON.parse(tersimpan);
    } catch {
      return [];
    }
  }

  return [
    {
      id: 1,
      judul: 'Install Ionic CLI',
      selesai: true,
    },
    {
      id: 2,
      judul: 'Buat project Ionic Vue',
      selesai: false,
    },
    {
      id: 3,
      judul: 'Kerjakan laporan praktikum',
      selesai: false,
    },
  ];
}

// DATA UTAMA
const tugas = ref<Tugas[]>(muatData());

// INPUT TUGAS BARU
const judulBaru = ref('');

// FILTER TUGAS
const filter = ref('semua');

// SIMPAN DATA OTOMATIS
watch(
  tugas,
  (nilaiBaru) => {
    localStorage.setItem(
      KUNCI,
      JSON.stringify(nilaiBaru)
    );
  },
  { deep: true }
);

// MENGHITUNG JUMLAH TUGAS BELUM SELESAI
const jumlahBelum = computed(() => {
  return tugas.value.filter(
    (t) => !t.selesai
  ).length;
});

// FILTER DAFTAR CEKLIS
const tugasTampil = computed(() => {
  if (filter.value === 'belum') {
    return tugas.value.filter(
      (t) => !t.selesai
    );
  }

  if (filter.value === 'selesai') {
    return tugas.value.filter(
      (t) => t.selesai
    );
  }

  return tugas.value;
});

// MENAMBAHKAN TUGAS
function tambahTugas() {
  const judul = judulBaru.value.trim();

  if (judul === '') return;

  tugas.value.push({
    id: Date.now(),
    judul: judul,
    selesai: false,
  });

  judulBaru.value = '';
}

// MENGHAPUS TUGAS
function hapusTugas(id: number) {
  tugas.value = tugas.value.filter(
    (t) => t.id !== id
  );
}
</script>

<style scoped>
/* HALAMAN UTAMA */
.halaman-tugas {
  --background: #f5f7fb;
  color: #202b3c;
}

/* RINGKASAN */
.kartu-ringkasan {
  margin: 5px 0 18px;
  border-radius: 14px;
  background: #ffffff;
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.06);
}

.kartu-ringkasan ion-card-subtitle {
  color: #64748b;
}

.kartu-ringkasan ion-card-title {
  color: #1e293b;
  font-size: 21px;
  font-weight: 700;
}

.kartu-ringkasan ion-card-content {
  color: #475569;
}

/* FORM TUGAS */
.form-tugas {
  --background: #ffffff;
  --color: #202b3c;
  --border-radius: 12px;
  border-radius: 12px;
  margin-bottom: 18px;
}

.form-tugas ion-input {
  --color: #202b3c;
  --placeholder-color: #94a3b8;
  --highlight-color-focused: #2563eb;
}

/* FILTER */
.filter-tugas {
  --background: #e8edf5;
  border-radius: 10px;
  margin-bottom: 24px;
}

.filter-tugas ion-segment-button {
  --color: #475569;
  --color-checked: #1d4ed8;
  --indicator-color: #ffffff;
  font-weight: 600;
}

/* JUDUL BAGIAN */
.judul-bagian {
  margin: 22px 2px 12px;
}

.judul-bagian h2 {
  color: #1e293b;
  font-size: 19px;
  font-weight: 700;
  margin: 0 0 6px;
}

.judul-bagian p {
  color: #64748b;
  font-size: 13px;
  margin: 0;
}

/* DAFTAR CEKLIS */
.daftar-tugas {
  background: transparent;
}

.item-tugas {
  --background: #ffffff;
  --color: #202b3c;
  --border-radius: 10px;
  margin-bottom: 8px;
  border-radius: 10px;
  box-shadow: 0 2px 7px rgba(0, 0, 0, 0.04);
}

ion-checkbox {
  --checkbox-background-checked: #2563eb;
  --border-color: #94a3b8;
  --border-color-checked: #2563eb;
  color: #202b3c;
  font-weight: 500;
}

.selesai {
  text-decoration: line-through;
  color: #94a3b8;
}

/* BAGIAN LAPORAN */
.bagian-laporan {
  margin-top: 30px;
  padding-top: 10px;
  border-top: 2px solid #e2e8f0;
}

/* AREA SCROLL LAPORAN */
.laporan-scroll {
  max-height: 280px;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 3px 5px 10px 2px;
  scrollbar-width: thin;
  scrollbar-color: #94a3b8 #e2e8f0;
}

/* SCROLLBAR */
.laporan-scroll::-webkit-scrollbar {
  width: 6px;
}

.laporan-scroll::-webkit-scrollbar-track {
  background: #e2e8f0;
  border-radius: 10px;
}

.laporan-scroll::-webkit-scrollbar-thumb {
  background: #94a3b8;
  border-radius: 10px;
}

/* KARTU LAPORAN */
.kartu-laporan {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #ffffff;
  padding: 14px;
  margin-bottom: 10px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.nomor-laporan {
  width: 35px;
  height: 35px;
  min-width: 35px;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #eaf1ff;
  color: #2563eb;
  font-weight: 700;
  border-radius: 9px;
}

.isi-laporan {
  flex: 1;
  min-width: 0;
}

.isi-laporan h3 {
  color: #1e293b;
  font-size: 14px;
  font-weight: 700;
  margin: 0 0 5px;
  overflow-wrap: anywhere;
}

.isi-laporan p {
  color: #64748b;
  font-size: 12px;
  margin: 0 0 7px;
}

.status-laporan {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  padding: 5px 9px;
  border-radius: 20px;
}

.status-selesai {
  background: #dcfce7;
  color: #15803d;
}

.status-belum {
  background: #ffedd5;
  color: #c2410c;
}

/* IKON STATUS */
.ikon-selesai {
  color: #16a34a;
  font-size: 23px;
}

.ikon-belum {
  color: #ea580c;
  font-size: 23px;
}

/* PESAN KOSONG */
.kosong {
  text-align: center;
  color: #64748b;
  margin-top: 24px;
  padding: 15px;
}

.kosong-laporan {
  text-align: center;
  padding: 25px 10px;
  color: #64748b;
  background: #ffffff;
  border-radius: 10px;
  font-size: 13px;
}

/* FOOTER */
.footer-tugas {
  text-align: center;
  padding: 15px 5px 25px;
  color: #94a3b8;
  font-size: 12px;
}
</style>
