import { Router, type Request, type Response } from "express";
import pool from "../db.js";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  try {
    const [rows] = await pool.query("SELECT * FROM jadwal_posyandu ORDER BY tgl_pelaksanaan ASC");
    res.json(rows);
  } catch {
    res.status(500).json({ success: false, message: "Gagal mengambil data" });
  }
});

router.post("/", async (req: Request, res: Response) => {
  try {
    const d = req.body;
    if (d.id_jadwal) {
      await pool.query(
        "UPDATE jadwal_posyandu SET nama_posyandu=?, lingkungan=?, tgl_pelaksanaan=?, jenis_kegiatan=? WHERE id_jadwal=?",
        [d.nama_posyandu, d.lingkungan, d.tgl_pelaksanaan, d.jenis_kegiatan, d.id_jadwal]
      );
    } else {
      await pool.query(
        "INSERT INTO jadwal_posyandu (nama_posyandu, lingkungan, tgl_pelaksanaan, jenis_kegiatan) VALUES (?, ?, ?, ?)",
        [d.nama_posyandu, d.lingkungan, d.tgl_pelaksanaan, d.jenis_kegiatan]
      );
    }
    res.json({ success: true, message: "Jadwal berhasil disimpan" });
  } catch {
    res.status(500).json({ success: false, message: "Gagal menyimpan jadwal" });
  }
});

router.delete("/:id", async (req: Request, res: Response) => {
  try {
    await pool.query("DELETE FROM jadwal_posyandu WHERE id_jadwal=?", [req.params.id]);
    res.json({ success: true, message: "Jadwal berhasil dihapus" });
  } catch {
    res.status(500).json({ success: false, message: "Gagal menghapus jadwal" });
  }
});

export default router;
