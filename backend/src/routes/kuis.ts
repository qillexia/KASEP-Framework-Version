import { Router, type Request, type Response } from "express";
import pool from "../db.js";

const router = Router();

// ==================== PAKET ====================
router.get("/paket", async (_req: Request, res: Response) => {
  try {
    const [rows] = await pool.query(
      "SELECT p.*, (SELECT COUNT(*) FROM kuis_soal WHERE id_paket = p.id_paket) as total_soal FROM kuis_paket p ORDER BY id_paket DESC"
    );
    res.json(rows);
  } catch {
    res.status(500).json({ success: false, message: "Gagal mengambil data paket." });
  }
});

router.post("/paket", async (req: Request, res: Response) => {
  try {
    const d = req.body;
    if (d.action === "create") {
      await pool.query("INSERT INTO kuis_paket (judul, deskripsi) VALUES (?, ?)", [d.judul, d.deskripsi || ""]);
      res.json({ success: true, message: "Paket kuis berhasil dibuat!" });
    } else if (d.action === "update") {
      await pool.query("UPDATE kuis_paket SET judul=?, deskripsi=? WHERE id_paket=?", [d.judul, d.deskripsi || "", d.id_paket]);
      res.json({ success: true, message: "Paket kuis berhasil diperbarui!" });
    } else if (d.action === "delete") {
      await pool.query("DELETE FROM kuis_soal WHERE id_paket = ?", [d.id_paket]);
      await pool.query("DELETE FROM kuis_paket WHERE id_paket = ?", [d.id_paket]);
      res.json({ success: true, message: "Paket beserta seluruh soal berhasil dihapus!" });
    }
  } catch {
    res.status(500).json({ success: false, message: "Gagal memproses paket." });
  }
});

// ==================== SOAL ====================
router.get("/soal", async (req: Request, res: Response) => {
  try {
    const idPaket = req.query.id_paket as string;
    const [rows] = await pool.query("SELECT * FROM kuis_soal WHERE id_paket = ? ORDER BY id_soal ASC", [idPaket]);
    res.json(rows);
  } catch {
    res.status(500).json({ success: false, message: "Gagal mengambil data soal." });
  }
});

router.post("/soal", async (req: Request, res: Response) => {
  try {
    const d = req.body;
    if (d.action === "delete") {
      await pool.query("DELETE FROM kuis_soal WHERE id_soal = ?", [d.id_soal]);
      res.json({ success: true, message: "Soal berhasil dihapus!" });
    } else if (d.action === "create") {
      await pool.query(
        "INSERT INTO kuis_soal (id_paket, tipe_soal, pertanyaan, opsi_a, opsi_b, opsi_c, opsi_d, jawaban_benar) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [d.id_paket, d.tipe_soal || "pg", d.pertanyaan, d.opsi_a, d.opsi_b, d.opsi_c, d.opsi_d, d.jawaban_benar]
      );
      res.json({ success: true, message: "Soal berhasil ditambahkan!" });
    } else if (d.action === "update") {
      await pool.query(
        "UPDATE kuis_soal SET tipe_soal=?, pertanyaan=?, opsi_a=?, opsi_b=?, opsi_c=?, opsi_d=?, jawaban_benar=? WHERE id_soal=?",
        [d.tipe_soal, d.pertanyaan, d.opsi_a, d.opsi_b, d.opsi_c, d.opsi_d, d.jawaban_benar, d.id_soal]
      );
      res.json({ success: true, message: "Soal berhasil diperbarui!" });
    }
  } catch {
    res.status(500).json({ success: false, message: "Gagal memproses soal." });
  }
});

// ==================== HASIL ====================
router.get("/hasil", async (req: Request, res: Response) => {
  try {
    const idPaket = req.query.id_paket as string;
    let rows;
    if (idPaket) {
      [rows] = await pool.query(
        "SELECT h.*, u.username FROM kuis_hasil h JOIN users u ON h.id_user = u.id_user WHERE h.id_paket = ? ORDER BY h.tgl_kuis DESC",
        [idPaket]
      );
    } else {
      [rows] = await pool.query(
        "SELECT h.*, u.username, p.judul as paket_judul FROM kuis_hasil h JOIN users u ON h.id_user = u.id_user JOIN kuis_paket p ON h.id_paket = p.id_paket ORDER BY h.tgl_kuis DESC"
      );
    }
    res.json(rows);
  } catch {
    res.status(500).json({ success: false, message: "Gagal mengambil data hasil." });
  }
});

router.post("/hasil", async (req: Request, res: Response) => {
  try {
    const d = req.body;
    await pool.query(
      "INSERT INTO kuis_hasil (id_user, id_paket, skor, tgl_kuis) VALUES (?, ?, ?, NOW())",
      [d.id_user, d.id_paket, d.skor]
    );
    res.json({ success: true, message: "Hasil kuis berhasil disimpan!" });
  } catch {
    res.status(500).json({ success: false, message: "Gagal menyimpan hasil." });
  }
});

export default router;
