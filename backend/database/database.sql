-- =============================================================
-- KASEP (Kontrol Anak Sehat & Edukasi Posyandu)
-- Database: kasep_db
-- Server version: 8.0.30
-- =============================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

-- --------------------------------------------------------
-- Database
-- --------------------------------------------------------

CREATE DATABASE IF NOT EXISTS `kasep_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE `kasep_db`;

-- --------------------------------------------------------
-- Table: users
-- --------------------------------------------------------

CREATE TABLE `users` (
  `id_user` int NOT NULL,
  `username` varchar(50) NOT NULL,
  `nama` varchar(100) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `role` varchar(20) NOT NULL DEFAULT 'kader'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `users` (`id_user`, `username`, `nama`, `password`, `role`) VALUES
(1, 'admin', 'Administrator KASEP', 'admin123', 'admin'),
(2, 'kades', 'Bp. Lurah Windusengkahan', 'kades123', 'kades'),
(3, 'kader_siti', 'Ibu Siti Aminah', 'kader123', 'kader'),
(4, 'kader_rara', 'Ibu Rara', 'kader123', 'kader'),
(5, 'ortu_budi', 'Bpk. Budi Santoso', 'ortu123', 'ortua'),
(6, 'ortu_ani', 'Ibu Ani Lestari', 'ortu123', 'ortu');

-- --------------------------------------------------------
-- Table: balita
-- --------------------------------------------------------

CREATE TABLE `balita` (
  `id_balita` int NOT NULL,
  `id_user` int DEFAULT NULL,
  `nama_balita` varchar(100) NOT NULL,
  `tgl_lahir` date NOT NULL,
  `jenis_kelamin` enum('Laki-laki','Perempuan') NOT NULL,
  `nama_ortu` varchar(100) NOT NULL,
  `alamat` varchar(255) DEFAULT NULL,
  `lingkungan` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `balita` (`id_balita`, `id_user`, `nama_balita`, `tgl_lahir`, `jenis_kelamin`, `nama_ortu`, `alamat`, `lingkungan`) VALUES
(1, 3, 'Aris Pratama', '2023-01-15', 'Laki-laki', 'Siti Maimunah', 'Desa Windusengkahan', 'Lingkungan Subur'),
(2, 3, 'Bunga Lestari', '2024-05-10', 'Perempuan', 'Siti Maimunah', 'Desa Windusengkahan', 'Lingkungan Subur'),
(3, 4, 'Citra Kirana', '2025-02-20', 'Perempuan', 'Rina Marlina', 'Desa Windusengkahan', 'Lingkungan Subur'),
(4, 4, 'Dika Wardana', '2022-11-05', 'Laki-laki', 'Rina Marlina', 'Desa Windusengkahan', 'Lingkungan Subur'),
(5, NULL, 'Eko Purnomo', '2023-08-12', 'Laki-laki', 'Dewi Sartika', 'Desa Windusengkahan', 'Lingkungan Subur'),
(6, NULL, 'Fira Ananda', '2024-12-01', 'Perempuan', 'Dewi Sartika', 'Desa Windusengkahan', 'Lingkungan Mukti'),
(7, NULL, 'Gilang Ramadhan', '2025-06-15', 'Laki-laki', 'Budi Hartono', 'Desa Windusengkahan', 'Lingkungan Mukti'),
(8, NULL, 'Hani Safitri', '2022-03-30', 'Perempuan', 'Budi Hartono', 'Desa Windusengkahan', 'Lingkungan Mukti'),
(9, NULL, 'Irfan Hakim', '2023-10-25', 'Laki-laki', 'Sri Wahyuni', 'Desa Windusengkahan', 'Lingkungan Mukti'),
(10, NULL, 'Jihan Fahira', '2024-07-08', 'Perempuan', 'Sri Wahyuni', 'Desa Windusengkahan', 'Lingkungan Mukti');

-- --------------------------------------------------------
-- Table: jadwal_posyandu
-- --------------------------------------------------------

CREATE TABLE `jadwal_posyandu` (
  `id_jadwal` int NOT NULL,
  `nama_posyandu` varchar(100) NOT NULL,
  `lingkungan` varchar(100) NOT NULL,
  `tgl_pelaksanaan` datetime NOT NULL,
  `jenis_kegiatan` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `jadwal_posyandu` (`id_jadwal`, `nama_posyandu`, `lingkungan`, `tgl_pelaksanaan`, `jenis_kegiatan`) VALUES
(1, 'Posyandu Mawar', 'Lingkungan Subur', '2026-05-15 08:00:00', 'Penimbangan & Pembagian PMT'),
(2, 'Posyandu Anggrek', 'Lingkungan Mukti', '2026-05-22 08:30:00', 'Imunisasi Booster Campak');

-- --------------------------------------------------------
-- Table: pemeriksaan
-- --------------------------------------------------------

CREATE TABLE `pemeriksaan` (
  `id_pemeriksaan` int NOT NULL,
  `id_balita` int NOT NULL,
  `id_jadwal` int DEFAULT NULL,
  `berat_badan` decimal(5,2) NOT NULL,
  `tinggi_badan` decimal(5,2) NOT NULL,
  `status_gizi` varchar(50) NOT NULL,
  `tekanan_darah` varchar(20) DEFAULT NULL,
  `lingkar_lengan` decimal(5,2) DEFAULT NULL,
  `lingkar_perut` decimal(5,2) DEFAULT NULL,
  `tgl_periksa` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `pemeriksaan` (`id_pemeriksaan`, `id_balita`, `id_jadwal`, `berat_badan`, `tinggi_badan`, `status_gizi`, `tekanan_darah`, `lingkar_lengan`, `lingkar_perut`, `tgl_periksa`) VALUES
(1, 1, 1, '12.20', '85.50', '0', '90/60', '14.22', '47.44', '2026-01-15'),
(2, 1, 1, '12.60', '86.30', '0', '90/60', '14.26', '47.52', '2026-02-15'),
(3, 1, 1, '13.10', '87.80', '0', '90/60', '14.31', '47.62', '2026-03-15'),
(4, 1, 1, '13.40', '89.10', '0', '90/60', '14.34', '47.68', '2026-04-15'),
(5, 2, 1, '10.00', '79.20', '0', '90/60', '14.00', '47.00', '2026-01-15'),
(6, 2, 1, '10.50', '80.60', '0', '90/60', '14.05', '47.10', '2026-02-15'),
(7, 2, 1, '10.70', '81.30', '0', '90/60', '14.07', '47.14', '2026-03-15'),
(8, 2, 1, '11.10', '82.50', '0', '90/60', '14.11', '47.22', '2026-04-15'),
(9, 3, 1, '8.30', '73.00', '0', '90/60', '13.83', '46.66', '2026-01-15'),
(10, 3, 1, '8.70', '74.00', '0', '90/60', '13.87', '46.74', '2026-02-15'),
(11, 3, 1, '8.90', '74.80', '0', '90/60', '13.89', '46.78', '2026-03-15'),
(12, 3, 1, '9.40', '75.50', '0', '90/60', '13.94', '46.88', '2026-04-15'),
(13, 4, 1, '15.00', '95.70', '0', '90/60', '14.50', '48.00', '2026-01-15'),
(14, 4, 1, '15.40', '96.60', '0', '90/60', '14.54', '48.08', '2026-02-15'),
(15, 4, 1, '15.60', '97.90', '0', '90/60', '14.56', '48.12', '2026-03-15'),
(16, 4, 1, '15.80', '99.20', '0', '90/60', '14.58', '48.16', '2026-04-15'),
(17, 5, 1, '11.40', '89.10', '0', '90/60', '14.14', '47.28', '2026-01-15'),
(18, 5, 1, '11.60', '90.10', '0', '90/60', '14.16', '47.32', '2026-02-15'),
(19, 5, 1, '11.90', '91.40', '0', '90/60', '14.19', '47.38', '2026-03-15'),
(20, 5, 1, '12.30', '92.30', '0', '90/60', '14.23', '47.46', '2026-04-15'),
(21, 6, 1, '8.80', '76.40', '0', '90/60', '13.88', '46.76', '2026-01-15'),
(22, 6, 1, '9.10', '77.60', '0', '90/60', '13.91', '46.82', '2026-02-15'),
(23, 6, 1, '9.40', '78.60', '0', '90/60', '13.94', '46.88', '2026-03-15'),
(24, 6, 1, '9.90', '79.40', '0', '90/60', '13.99', '46.98', '2026-04-15'),
(25, 7, 1, '8.10', '71.40', '0', '90/60', '13.81', '46.62', '2026-01-15'),
(26, 7, 1, '8.60', '72.30', '0', '90/60', '13.86', '46.72', '2026-02-15'),
(27, 7, 1, '9.10', '73.80', '0', '90/60', '13.91', '46.82', '2026-03-15'),
(28, 7, 1, '9.60', '74.60', '0', '90/60', '13.96', '46.92', '2026-04-15'),
(29, 8, 1, '15.20', '99.30', '0', '90/60', '14.52', '48.04', '2026-01-15'),
(30, 8, 1, '15.70', '99.90', '0', '90/60', '14.57', '48.14', '2026-02-15'),
(31, 8, 1, '16.00', '101.30', '0', '90/60', '14.60', '48.20', '2026-03-15'),
(32, 8, 1, '16.50', '102.60', '0', '90/60', '14.65', '48.30', '2026-04-15'),
(33, 9, 1, '12.80', '91.20', '0', '90/60', '14.28', '47.56', '2026-01-15'),
(34, 9, 1, '13.00', '91.80', '0', '90/60', '14.30', '47.60', '2026-02-15'),
(35, 9, 1, '13.20', '92.40', '0', '90/60', '14.32', '47.64', '2026-03-15'),
(36, 9, 1, '13.40', '93.00', '0', '90/60', '14.34', '47.68', '2026-04-15'),
(37, 10, 1, '10.50', '82.50', '0', '90/60', '14.05', '47.10', '2026-01-15'),
(38, 10, 1, '10.70', '83.40', '0', '90/60', '14.07', '47.14', '2026-02-15'),
(39, 10, 1, '11.20', '84.90', '0', '90/60', '14.12', '47.24', '2026-03-15'),
(40, 10, 1, '11.40', '86.00', '0', '90/60', '14.14', '47.28', '2026-04-15');

-- --------------------------------------------------------
-- Table: kuis_paket
-- --------------------------------------------------------

CREATE TABLE `kuis_paket` (
  `id_paket` int NOT NULL,
  `judul` varchar(255) NOT NULL,
  `deskripsi` text,
  `dibuat_pada` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `kuis_paket` (`id_paket`, `judul`, `deskripsi`, `dibuat_pada`) VALUES
(1, 'Gizi Seimbang Balita', 'Uji pengetahuan Anda tentang nutrisi penting untuk mencegah stunting pada anak usia 1-5 tahun.', '2026-05-02 05:43:46'),
(2, 'Imunisasi Dasar Lengkap', 'Pahami jadwal dan fungsi setiap jenis vaksin wajib untuk kekebalan tubuh balita.', '2026-05-02 05:43:46'),
(3, 'Tumbuh Kembang Ideal', 'Ketahui ciri-ciri perkembangan motorik, sensorik, dan kognitif yang normal pada bayi dan balita.', '2026-05-02 05:43:46');

-- --------------------------------------------------------
-- Table: kuis_soal
-- --------------------------------------------------------

CREATE TABLE `kuis_soal` (
  `id_soal` int NOT NULL,
  `id_paket` int DEFAULT NULL,
  `tipe_soal` varchar(20) NOT NULL,
  `pertanyaan` text NOT NULL,
  `gambar` varchar(255) DEFAULT NULL,
  `opsi_a` varchar(255) DEFAULT NULL,
  `opsi_b` varchar(255) DEFAULT NULL,
  `opsi_c` varchar(255) DEFAULT NULL,
  `opsi_d` varchar(255) DEFAULT NULL,
  `jawaban_benar` text NOT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `kuis_soal` (`id_soal`, `id_paket`, `tipe_soal`, `pertanyaan`, `gambar`, `opsi_a`, `opsi_b`, `opsi_c`, `opsi_d`, `jawaban_benar`, `dibuat_pada`) VALUES
(1, 1, 'pg', 'Berapa lama bayi harus diberikan ASI Eksklusif tanpa tambahan makanan/minuman lain?', NULL, '3 bulan', '6 bulan', '9 bulan', '12 bulan', 'B', '2026-05-02 05:43:46'),
(2, 1, 'pg', 'Zat besi paling banyak terdapat pada makanan berikut, KECUALI...', NULL, 'Hati ayam', 'Bayam', 'Telur', 'Kerupuk', 'D', '2026-05-02 05:43:46'),
(3, 1, 'pg', 'MPASI singkatan dari...', NULL, 'Makanan Pendamping Air Susu Ibu', 'Minuman Pengganti ASI', 'Makanan Pokok Anak Sehat Indonesia', 'Makanan Pilihan Anak Suka Ikan', 'A', '2026-05-02 05:43:46'),
(4, 1, 'pg', 'Manakah di bawah ini yang merupakan tanda awal anak kurang gizi?', NULL, 'Sering menangis', 'Berat badan tidak naik selama 2 bulan berturut-turut', 'Tidur terlalu lama', 'Suka makan yang manis-manis', 'B', '2026-05-02 05:43:46'),
(5, 1, 'pg', 'Anak gemuk pasti selalu sehat dan tidak mungkin kekurangan gizi mikro (seperti zat besi).', NULL, 'Benar', 'Salah', '', '', 'B', '2026-05-02 05:43:46'),
(6, 1, 'pg', 'Protein hewani sangat penting untuk...', NULL, 'Mencegah ngantuk', 'Pembentukan sel otak dan mencegah stunting', 'Mengurangi rambut rontok', 'Memutihkan kulit', 'B', '2026-05-02 05:43:46'),
(7, 1, 'pg', 'Berapa kali anak usia 1-2 tahun sebaiknya makan makanan utama dalam sehari?', NULL, '1 kali', '2 kali', '3-4 kali', '6 kali', 'C', '2026-05-02 05:43:46'),
(8, 1, 'pg', 'Sayur dan buah saja sudah cukup untuk memenuhi kebutuhan gizi balita tanpa perlu protein.', NULL, 'Benar', 'Salah', '', '', 'B', '2026-05-02 05:43:46'),
(9, 1, 'pg', 'Apa manfaat vitamin A yang sering dibagikan di Posyandu setiap bulan Februari dan Agustus?', NULL, 'Menjaga kesehatan mata dan daya tahan tubuh', 'Menaikkan berat badan secara instan', 'Membuat anak cepat bicara', 'Membuat tulang panjang', 'A', '2026-05-02 05:43:46'),
(10, 1, 'pg', 'Camilan sehat yang baik untuk balita adalah...', NULL, 'Permen warna-warni', 'Buah-buahan potong', 'Keripik pedas', 'Cokelat batangan', 'B', '2026-05-02 05:43:46'),
(11, 2, 'pg', 'Imunisasi apa yang diberikan segera setelah bayi lahir (umur 0 bulan)?', NULL, 'Polio', 'Hepatitis B (HB-0)', 'Campak', 'DPT', 'B', '2026-05-02 05:43:46'),
(12, 2, 'pg', 'Imunisasi BCG bertujuan untuk mencegah penyakit...', NULL, 'Polio', 'TBC (Tuberkulosis)', 'Hepatitis', 'Campak', 'B', '2026-05-02 05:43:46'),
(13, 2, 'pg', 'Setelah imunisasi DPT, anak mungkin akan mengalami demam ringan. Ini adalah reaksi yang wajar.', NULL, 'Benar', 'Salah', '', '', 'A', '2026-05-02 05:43:46'),
(14, 2, 'pg', 'Imunisasi Campak (MR) biasanya diberikan pertama kali pada usia...', NULL, '1 bulan', '4 bulan', '9 bulan', '2 tahun', 'C', '2026-05-02 05:43:46'),
(15, 2, 'pg', 'Penyakit Polio dapat menyebabkan...', NULL, 'Batuk berdarah', 'Kelumpuhan permanen', 'Ruam merah', 'Mata kuning', 'B', '2026-05-02 05:43:46'),
(16, 2, 'pg', 'Jika anak sedang batuk pilek ringan tanpa demam tinggi, imunisasi TIDAK BOLEH diberikan sama sekali.', NULL, 'Benar', 'Salah', '', '', 'B', '2026-05-02 05:43:46'),
(17, 2, 'pg', 'Vaksin DPT-HB-Hib mencegah 5 penyakit sekaligus, KECUALI...', NULL, 'Difteri', 'Batuk Rejan (Pertusis)', 'Cacar Air', 'Hepatitis B', 'C', '2026-05-02 05:43:46'),
(18, 2, 'pg', 'Pada usia 18 bulan, anak perlu mendapatkan imunisasi lanjutan (booster) untuk...', NULL, 'DPT dan Campak MR', 'BCG saja', 'Hepatitis B saja', 'Polio saja', 'A', '2026-05-02 05:43:46'),
(19, 2, 'pg', 'Satu kali suntik campak sudah cukup untuk melindungi anak seumur hidup tanpa perlu booster.', NULL, 'Benar', 'Salah', '', '', 'B', '2026-05-02 05:43:46'),
(20, 2, 'pg', 'Buku apa yang digunakan untuk mencatat riwayat imunisasi anak di Posyandu?', NULL, 'Buku Tabungan', 'Buku KIA (Kesehatan Ibu dan Anak)', 'Buku Raport', 'Buku Harian', 'B', '2026-05-02 05:43:46'),
(21, 3, 'pg', 'Pada usia berapa rata-rata bayi mulai bisa tengkurap sendiri?', NULL, '1 bulan', '3-4 bulan', '8 bulan', '12 bulan', 'B', '2026-05-02 05:43:46'),
(22, 3, 'pg', 'Jika anak usia 18 bulan belum bisa berjalan sama sekali, apa yang harus dilakukan orang tua?', NULL, 'Membiarkannya saja', 'Memarahi anak', 'Berkonsultasi dengan dokter anak / bidan', 'Mengikat kaki anak', 'C', '2026-05-02 05:43:46'),
(23, 3, 'pg', 'Pertumbuhan fisik anak (tinggi dan berat) selalu sama cepatnya setiap bulan dari lahir hingga usia 5 tahun.', NULL, 'Benar', 'Salah', '', '', 'B', '2026-05-02 05:43:46'),
(24, 3, 'pg', 'Manakah di bawah ini stimulasi yang baik untuk perkembangan bahasa anak 1-2 tahun?', NULL, 'Membacakan buku cerita', 'Memberikan gadget sepanjang hari', 'Mendiamkannya', 'Membentak jika salah bicara', 'A', '2026-05-02 05:43:46'),
(25, 3, 'pg', 'Motorik halus melibatkan otot-otot kecil. Contoh kemampuan motorik halus adalah...', NULL, 'Berlari', 'Melompat', 'Mengambil benda kecil dengan dua jari (menjumput)', 'Menendang bola', 'C', '2026-05-02 05:43:46'),
(26, 3, 'pg', 'Mengajak bayi berbicara sejak baru lahir dapat membantu perkembangan kognitif dan bahasanya kelak.', NULL, 'Benar', 'Salah', '', '', 'A', '2026-05-02 05:43:46'),
(27, 3, 'pg', 'Tanda bahaya (red flag) pada perkembangan sosial anak usia 1 tahun adalah...', NULL, 'Suka bermain cilukba', 'Bisa menunjuk sesuatu', 'Tidak ada kontak mata dan tidak merespon saat dipanggil namanya', 'Menangis saat lapar', 'C', '2026-05-02 05:43:46'),
(28, 3, 'pg', 'Aktivitas yang paling baik untuk melatih motorik kasar anak usia prasekolah adalah...', NULL, 'Menonton TV berjam-jam', 'Bermain di luar (lari, lompat, main bola)', 'Bermain game di HP', 'Duduk diam melukis', 'B', '2026-05-02 05:43:46'),
(29, 3, 'pg', 'Setiap anak berkembang dengan kecepatan yang persis sama, jadi harus selalu dibandingkan dengan anak tetangga.', NULL, 'Benar', 'Salah', '', '', 'B', '2026-05-02 05:43:46'),
(30, 3, 'pg', 'Mengukur lingkar kepala balita berguna untuk...', NULL, 'Mencari ukuran topi', 'Mengetahui pertumbuhan otak', 'Mengetahui ketebalan rambut', 'Mengukur kecerdasan secara langsung', 'B', '2026-05-02 05:43:46');

-- --------------------------------------------------------
-- Table: kuis_hasil
-- --------------------------------------------------------

CREATE TABLE `kuis_hasil` (
  `id_hasil` int NOT NULL,
  `id_user` int NOT NULL,
  `id_paket` int NOT NULL,
  `skor` int NOT NULL,
  `tgl_kuis` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table: ai_chat_history
-- --------------------------------------------------------

CREATE TABLE `ai_chat_history` (
  `id_chat` int NOT NULL,
  `id_user` int NOT NULL DEFAULT '1',
  `role` enum('user','assistant') NOT NULL,
  `message` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `ai_chat_history` (`id_chat`, `id_user`, `role`, `message`, `created_at`) VALUES
(1, 2, 'user', 'hai', '2026-05-02 05:45:08'),
(2, 2, 'assistant', 'Selamat pagi. Saya KASEP AI Assistant Gizi, yang bertugas membantu Bapak/Ibu sekalian terkait kesehatan dan gizi balita di Desa Windusengkahan. Ada yang bisa saya bantu atau ingin Bapak/Ibu diskusikan hari ini?', '2026-05-02 05:45:09'),
(3, 4, 'user', 'haii', '2026-05-02 07:39:29'),
(4, 4, 'assistant', 'Selamat pagi. Saya KASEP AI Assistant Gizi.\n\nDengan senang hati saya akan membantu Anda terkait informasi gizi dan kesehatan balita, khususnya di Desa Windusengkahan. Apakah ada hal spesifik yang ingin Anda tanyakan atau diskusikan hari ini?', '2026-05-02 07:39:30'),
(5, 4, 'user', 'anak saya sehat terus kenapa ya?', '2026-05-04 11:43:17'),
(6, 4, 'assistant', 'Selamat pagi. Merupakan kabar yang sangat baik dan membahagiakan mendengar bahwa anak Anda sehat dan selalu sehat.\n\nKondisi anak yang sehat secara berkelanjutan ini biasanya merupakan indikasi positif dari beberapa faktor kunci yang Anda terapkan dalam perawatan sehari-hari, antara lain:\n\n1.  **Gizi Optimal:** Anak mendapatkan asupan gizi yang cukup dan seimbang sesuai dengan kebutuhannya, baik dari ASI eksklusif (jika masih bayi) maupun Makanan Pendamping ASI (MPASI) yang adekuat, serta pola makan keluarga yang sehat.\n2.  **Praktik Kebersihan yang Baik:** Menjaga kebersihan diri anak, lingkungan tempat tinggal, dan persiapan makanan dapat meminimalisir risiko infeksi dan penyakit.\n3.  **Imunisasi Lengkap:** Anak telah mendapatkan semua imunisasi dasar dan lanjutan sesuai jadwal yang direkomendasikan, sehingga memiliki perlindungan terhadap berbagai penyakit menular.\n4.  **Cukup Istirahat:** Anak mendapatkan waktu tidur yang cukup dan berkualitas sesuai usianya, yang penting untuk tumbuh kembang dan daya tahan tubuhnya.\n5.  **Stimulasi dan Kasih Sayang:** Lingkungan yang penuh stimulasi positif dan kasih sayang mendukung perkembangan mental dan emosional anak, yang secara tidak langsung juga berpengaruh pada kesehatan fisiknya.\n6.  **Pemeriksaan Kesehatan Rutin:** Kunjungan rutin ke fasilitas kesehatan memungkinkan deteksi dini jika ada masalah dan pemantauan tumbuh kembang yang optimal.\n\nKesehatan anak yang prima adalah dambaan setiap orang tua dan merupakan hasil dari upaya komprehensif. Sangat penting untuk terus mempertahankan dan bahkan meningkatkan praktik-praktik baik ini.\n\nApakah ada hal lain terkait gizi atau tumbuh kembang anak yang ingin Anda diskusikan lebih lanjut?', '2026-05-04 11:43:22');

-- --------------------------------------------------------
-- Indexes
-- --------------------------------------------------------

ALTER TABLE `users`
  ADD PRIMARY KEY (`id_user`);

ALTER TABLE `balita`
  ADD PRIMARY KEY (`id_balita`),
  ADD KEY `fk_balita_user` (`id_user`);

ALTER TABLE `jadwal_posyandu`
  ADD PRIMARY KEY (`id_jadwal`);

ALTER TABLE `pemeriksaan`
  ADD PRIMARY KEY (`id_pemeriksaan`),
  ADD KEY `id_balita` (`id_balita`),
  ADD KEY `fk_pemeriksaan_jadwal` (`id_jadwal`);

ALTER TABLE `kuis_paket`
  ADD PRIMARY KEY (`id_paket`);

ALTER TABLE `kuis_soal`
  ADD PRIMARY KEY (`id_soal`),
  ADD KEY `fk_kuis_soal_paket` (`id_paket`);

ALTER TABLE `kuis_hasil`
  ADD PRIMARY KEY (`id_hasil`),
  ADD KEY `fk_hasil_user` (`id_user`),
  ADD KEY `fk_hasil_paket` (`id_paket`);

ALTER TABLE `ai_chat_history`
  ADD PRIMARY KEY (`id_chat`),
  ADD KEY `fk_ai_chat_user` (`id_user`);

-- --------------------------------------------------------
-- AUTO_INCREMENT
-- --------------------------------------------------------

ALTER TABLE `users`
  MODIFY `id_user` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

ALTER TABLE `balita`
  MODIFY `id_balita` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

ALTER TABLE `jadwal_posyandu`
  MODIFY `id_jadwal` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

ALTER TABLE `pemeriksaan`
  MODIFY `id_pemeriksaan` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=41;

ALTER TABLE `kuis_paket`
  MODIFY `id_paket` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

ALTER TABLE `kuis_soal`
  MODIFY `id_soal` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=31;

ALTER TABLE `kuis_hasil`
  MODIFY `id_hasil` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

ALTER TABLE `ai_chat_history`
  MODIFY `id_chat` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

-- --------------------------------------------------------
-- Foreign Key Constraints
-- --------------------------------------------------------

ALTER TABLE `balita`
  ADD CONSTRAINT `fk_balita_user` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `pemeriksaan`
  ADD CONSTRAINT `pemeriksaan_ibfk_1` FOREIGN KEY (`id_balita`) REFERENCES `balita` (`id_balita`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_pemeriksaan_jadwal` FOREIGN KEY (`id_jadwal`) REFERENCES `jadwal_posyandu` (`id_jadwal`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `kuis_soal`
  ADD CONSTRAINT `fk_kuis_soal_paket` FOREIGN KEY (`id_paket`) REFERENCES `kuis_paket` (`id_paket`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `kuis_hasil`
  ADD CONSTRAINT `fk_hasil_user` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_hasil_paket` FOREIGN KEY (`id_paket`) REFERENCES `kuis_paket` (`id_paket`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `ai_chat_history`
  ADD CONSTRAINT `fk_ai_chat_user` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
