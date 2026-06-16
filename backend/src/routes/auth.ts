import { Router, type Request, type Response } from "express";
import type { RowDataPacket } from "mysql2";
import pool from "../db.js";

const router = Router();

router.post("/login", async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;
      const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM users WHERE username = ?",
      [username]
    );
    if (rows.length === 0) {
      res.status(401).json({ success: false, message: "Username tidak ditemukan" });
      return;
    }
    const user = rows[0] as RowDataPacket;
    if (user.password !== password) {
      res.status(401).json({ success: false, message: "Password salah, silakan coba lagi" });
      return;
    }
    res.json({
      success: true,
      message: "Login berhasil! Mengalihkan...",
      user: {
        id_user: user.id_user,
        role: user.role,
        username: user.username,
        nama: user.nama,
      },
    });
  } catch {
    res.status(500).json({ success: false, message: "Kesalahan server" });
  }
});

export default router;
