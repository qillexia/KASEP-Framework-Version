import { Router, type Request, type Response } from "express";
import pool from "../db.js";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  try {
    const lingkungan = (req.query.lingkungan as string) || "all";
    let query = "SELECT * FROM balita";
    const params: string[] = [];
    if (lingkungan !== "all") {
      query += " WHERE lingkungan = ?";
      params.push(lingkungan);
    }
    query += " ORDER BY nama_balita ASC";
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch {
    res.status(500).json({ success: false, message: "Gagal mengambil data" });
  }
});

router.post("/", async (req: Request, res: Response) => {
  try {
    const data = req.body;
    if (data.action === "update") {
      await pool.query(
        "UPDATE balita SET nama_balita=?, tgl_lahir=?, jenis_kelamin=?, nama_ortu=?, alamat=?, lingkungan=? WHERE id_balita=?",
        [data.nama_balita, data.tgl_lahir, data.jenis_kelamin, data.nama_ortu, data.alamat || "", data.lingkungan || "", data.id_balita]
      );
      res.json({ success: true, message: "Data berhasil diupdate" });
    } else if (data.action === "delete") {
      await pool.query("DELETE FROM balita WHERE id_balita=?", [data.id_balita]);
      res.json({ success: true, message: "Data berhasil dihapus" });
    } else {
      await pool.query(
        "INSERT INTO balita (nama_balita, tgl_lahir, jenis_kelamin, nama_ortu, alamat, lingkungan) VALUES (?, ?, ?, ?, ?, ?)",
        [data.nama_balita, data.tgl_lahir, data.jenis_kelamin, data.nama_ortu, data.alamat || "", data.lingkungan || ""]
      );
      res.json({ success: true, message: "Data berhasil ditambahkan" });
    }
  } catch {
    res.status(500).json({ success: false, message: "Gagal memproses data" });
  }
});

export default router;
