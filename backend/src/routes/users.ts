import { Router, type Request, type Response } from "express";
import type { RowDataPacket } from "mysql2";
import pool from "../db.js";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  try {
    const action = req.query.action as string;
    if (action === "read_single") {
      const [rows] = await pool.query(
        "SELECT id_user as id, username, nama, password, role FROM users WHERE id_user = ?",
        [req.query.id]
      );
      const rowsCast = rows as RowDataPacket[];
      if (rowsCast.length > 0) {
        res.json(rowsCast[0]);
      } else {
        res.json({ success: false, message: "Pengguna tidak ditemukan." });
      }
    } else {
      const [rows] = await pool.query(
        "SELECT id_user as id, username, nama, password, role FROM users ORDER BY id_user ASC"
      );
      res.json(rows);
    }
  } catch {
    res.status(500).json({ success: false, message: "Gagal mengambil data pengguna." });
  }
});

router.post("/", async (req: Request, res: Response) => {
  try {
    const d = req.body;
    if (d.action === "create") {
      if (!d.username || !d.password) {
        res.json({ success: false, message: "Username dan Password tidak boleh kosong." });
        return;
      }
      const [existing] = await pool.query("SELECT id_user FROM users WHERE username = ?", [d.username]);
      if ((existing as RowDataPacket[]).length > 0) {
        res.json({ success: false, message: "Username sudah digunakan, pilih yang lain." });
        return;
      }
      await pool.query("INSERT INTO users (username, nama, password, role) VALUES (?, ?, ?, ?)", [
        d.username, d.nama || "", d.password, d.role || "ortu",
      ]);
      res.json({ success: true, message: "Akun berhasil dibuat!" });
    } else if (d.action === "update") {
      const [existing] = await pool.query("SELECT id_user FROM users WHERE username = ? AND id_user != ?", [d.username, d.id]);
      if ((existing as RowDataPacket[]).length > 0) {
        res.json({ success: false, message: "Username sudah digunakan oleh akun lain." });
        return;
      }
      await pool.query("UPDATE users SET username=?, nama=?, password=?, role=? WHERE id_user=?", [
        d.username, d.nama || "", d.password, d.role || "ortu", d.id,
      ]);
      res.json({ success: true, message: "Perubahan akun berhasil disimpan!" });
    } else if (d.action === "delete") {
      await pool.query("DELETE FROM users WHERE id_user=?", [d.id]);
      res.json({ success: true, message: "Akun berhasil dihapus!" });
    }
  } catch {
    res.status(500).json({ success: false, message: "Terjadi kesalahan sistem." });
  }
});

export default router;
