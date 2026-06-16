export interface User {
  id_user: number;
  id?: number;
  username: string;
  nama: string;
  password?: string;
  role: string;
}

export interface Balita {
  id_balita?: number;
  id?: number;
  nama_balita?: string;
  nama?: string;
  tgl_lahir: string;
  jenis_kelamin: string;
  jk?: string;
  nama_ortu: string;
  ortu?: string;
  alamat?: string;
  lingkungan: string;
}

export interface Pemeriksaan {
  id_pemeriksaan?: number;
  id_balita: number;
  nama_balita?: string;
  tgl_lahir?: string;
  jenis_kelamin?: string;
  berat_badan: number;
  tinggi_badan: number;
  status_gizi?: string;
  tgl_periksa: string;
  tekanan_darah?: string;
  lingkar_lengan?: number;
  lingkar_perut?: number;
  catatan?: string;
}

export interface Jadwal {
  id_jadwal?: number;
  id?: number;
  nama_posyandu: string;
  nama?: string;
  lingkungan: string;
  tgl_pelaksanaan: string;
  tgl?: string;
  jam?: string;
  jenis_kegiatan?: string;
}

export interface DashboardStats {
  total_balita: number;
  status_waspada: number;
  timbangan_persen: number;
  jadwal_terdekat: Jadwal | null;
  chart_data: { label: string; value: number }[];
  status_dist: Record<string, number>;
}

export interface PaketKuis {
  id_paket?: number;
  id?: number;
  judul: string;
  nama?: string;
  deskripsi?: string;
  total_soal?: number;
  durasi?: string;
  aktif?: boolean;
}

export interface SoalKuis {
  id_soal?: number;
  id_paket: number;
  tipe_soal: string;
  pertanyaan: string;
  opsi_a: string;
  opsi_b: string;
  opsi_c: string;
  opsi_d: string;
  jawaban_benar: string;
  gambar?: string;
}

export interface HasilKuis {
  id_hasil?: number;
  id_user: number;
  id_paket: number;
  skor: number;
  tgl_kuis?: string;
  username?: string;
  paket_judul?: string;
}

export interface ChatMessage {
  role: string;
  message: string;
  id_chat?: number;
  id_user?: number;
}

export interface LaporanStats {
  count_ditimbang: number;
  count_bermasalah: number;
  cakupan_layanan: number;
  total_balita: number;
  status_dist: { Normal: number; Kurang: number; Buruk: number };
  trend: { label: string; value: number }[];
  table_data: Record<string, unknown>[];
}
