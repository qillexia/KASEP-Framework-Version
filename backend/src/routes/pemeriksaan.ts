import { Router, type Request, type Response } from "express";
import pool from "../db.js";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  try {
    const idBalita = req.query.id_balita as string;
    let rows;
    if (idBalita) {
      [rows] = await pool.query(
        `SELECT p.*, b.nama_balita, b.tgl_lahir, b.jenis_kelamin
         FROM pemeriksaan p JOIN balita b ON p.id_balita = b.id_balita
         WHERE p.id_balita = ? ORDER BY tgl_periksa ASC`,
        [idBalita]
      );
    } else {
      [rows] = await pool.query(
        `SELECT p.*, b.nama_balita, b.tgl_lahir
         FROM pemeriksaan p JOIN balita b ON p.id_balita = b.id_balita
         ORDER BY tgl_periksa DESC`
      );
    }
    res.json(rows);
  } catch {
    res.status(500).json({ error: "Database error" });
  }
});

router.post("/", async (req: Request, res: Response) => {
  try {
    const d = req.body;
    await pool.query(
      `INSERT INTO pemeriksaan (id_balita, berat_badan, tinggi_badan, status_gizi, tgl_periksa, tekanan_darah, lingkar_lengan, lingkar_perut)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [d.id_balita, d.berat_badan, d.tinggi_badan, d.status_gizi || "", d.tgl_periksa, d.tekanan_darah || "", d.lingkar_lengan || 0, d.lingkar_perut || 0]
    );
    res.status(201).json({ success: true, message: "Data pemeriksaan berhasil ditambahkan" });
  } catch {
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
