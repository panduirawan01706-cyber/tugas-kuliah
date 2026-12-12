<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Tugas Kuliah</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <!-- Kartu ringkasan -->
      <ion-card>
        <ion-card-header>
          <ion-card-subtitle>Ringkasan</ion-card-subtitle>
          <ion-card-title>{{ jumlahBelum }} tugas belum selesai</ion-card-title>
        </ion-card-header>
        <ion-card-content>Total tugas: {{ tugas.length }}</ion-card-content>
      </ion-card>

      <!-- Form tambah tugas -->
      <ion-item>
        <ion-input
          v-model="judulBaru"
          label="Tugas baru"
          label-placement="floating"
          placeholder="Contoh: Laporan Praktikum"
          @keyup.enter="tambahTugas"
        ></ion-input>
        <ion-button slot="end" @click="tambahTugas">Tambah</ion-button>
      </ion-item>

      <!-- Filter tampilan -->
      <ion-segment v-model="filter" class="ion-margin-top">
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

      <!-- Daftar tugas (geser ke kiri untuk menghapus) -->
      <ion-list>
        <ion-item-sliding v-for="t in tugasTampil" :key="t.id">
          <ion-item>
            <ion-checkbox
              v-model="t.selesai"
              label-placement="end"
              justify="start"
            >
              <span :class="{ selesai: t.selesai }">{{ t.judul }}</span>
            </ion-checkbox>
          </ion-item>
          <ion-item-options side="end">
            <ion-item-option color="danger" @click="hapusTugas(t.id)">
              <ion-icon slot="icon-only" :icon="trash"></ion-icon>
            </ion-item-option>
          </ion-item-options>
        </ion-item-sliding>
      </ion-list>

      <p v-if="tugasTampil.length === 0" class="kosong">
        Belum ada tugas di sini.
      </p>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonCard, IonCardHeader, IonCardSubtitle, IonCardTitle, IonCardContent,
  IonItem, IonInput, IonButton, IonSegment, IonSegmentButton, IonLabel,
  IonList, IonItemSliding, IonItemOptions, IonItemOption,
  IonCheckbox, IonIcon,
} from '@ionic/vue';
import { trash } from 'ionicons/icons';

// 1. Bentuk data satu tugas
interface Tugas {
  id: number;
  judul: string;
  selesai: boolean;
}

// 2. Data lokal: ambil dari localStorage, kalau kosong pakai data awal
const KUNCI = 'tugas-kuliah';

function muatData(): Tugas[] {
  const tersimpan = localStorage.getItem(KUNCI);
  if (tersimpan) {
    return JSON.parse(tersimpan);
  }
  return [
    { id: 1, judul: 'Install Ionic CLI', selesai: true },
    { id: 2, judul: 'Buat project Ionic Vue', selesai: false },
    { id: 3, judul: 'Kerjakan laporan praktikum', selesai: false },
  ];
}

// 3. State (data yang berubah-ubah)
const tugas = ref<Tugas[]>(muatData());
const judulBaru = ref('');
const filter = ref('semua');

// 4. Simpan otomatis setiap ada perubahan data
watch(
  tugas,
  (nilaiBaru) => {
    localStorage.setItem(KUNCI, JSON.stringify(nilaiBaru));
  },
  { deep: true }
);

// 5. Data turunan (otomatis dihitung ulang)
const jumlahBelum = computed(
  () => tugas.value.filter((t) => !t.selesai).length
);

const tugasTampil = computed(() => {
  if (filter.value === 'belum') {
    return tugas.value.filter((t) => !t.selesai);
  }
  if (filter.value === 'selesai') {
    return tugas.value.filter((t) => t.selesai);
  }
  return tugas.value;
});

// 6. Fungsi aksi
function tambahTugas() {
  const judul = judulBaru.value.trim();
  if (judul === '') return;
  tugas.value.push({ id: Date.now(), judul: judul, selesai: false });
  judulBaru.value = '';
}

function hapusTugas(id: number) {
  tugas.value = tugas.value.filter((t) => t.id !== id);
}
</script>

<style scoped>
.selesai {
  text-decoration: line-through;
  color: var(--ion-color-medium);
}

.kosong {
  text-align: center;
  color: var(--ion-color-medium);
  margin-top: 24px;
}
</style>
