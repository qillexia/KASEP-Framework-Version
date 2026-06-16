import { Router, type Request, type Response } from "express";
import type { RowDataPacket } from "mysql2";
import pool from "../db.js";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  try {
    const stats: Record<string, unknown> = {
      total_balita: 0,
      status_waspada: 0,
      timbangan_persen: 0,
      jadwal_terdekat: null,
      chart_data: [],
      status_dist: {},
    };

    const [totalRes] = await pool.query("SELECT COUNT(*) as total FROM balita");
    stats.total_balita = Number((totalRes as RowDataPacket[])[0]?.total || 0);

    const [waspadaRes] = await pool.query(`
      SELECT COUNT(*) as waspada FROM (
        SELECT p.id_balita, p.status_gizi
        FROM pemeriksaan p
        INNER JOIN (
          SELECT id_balita, MAX(tgl_periksa) as max_date
          FROM pemeriksaan GROUP BY id_balita
        ) max_p ON p.id_balita = max_p.id_balita AND p.tgl_periksa = max_p.max_date
      ) tmp WHERE status_gizi LIKE '%Kurang%' OR status_gizi LIKE '%Buruk%' OR status_gizi LIKE '%Waspada%'
    `);
    stats.status_waspada = Number((waspadaRes as RowDataPacket[])[0]?.waspada || 0);

    const now = new Date();
    const bulanIni = now.toISOString().slice(0, 7);
    const [hadirRes] = await pool.query(
      "SELECT COUNT(DISTINCT id_balita) as hadir FROM pemeriksaan WHERE DATE_FORMAT(tgl_periksa, '%Y-%m') = ?",
      [bulanIni]
    );
    const hadir = Number((hadirRes as RowDataPacket[])[0]?.hadir || 0);
    const total = stats.total_balita as number;
    stats.timbangan_persen = total > 0 ? Math.round((hadir / total) * 100) : 0;

    const [jadwalRes] = await pool.query(
      "SELECT nama_posyandu, lingkungan, tgl_pelaksanaan FROM jadwal_posyandu WHERE tgl_pelaksanaan >= CURDATE() ORDER BY tgl_pelaksanaan ASC LIMIT 1"
    );
    const jadwalRows = jadwalRes as RowDataPacket[];
    if (jadwalRows.length > 0) stats.jadwal_terdekat = jadwalRows[0];

    const [chartRes] = await pool.query(`
      SELECT DATE_FORMAT(tgl_periksa, '%b') as label, COUNT(DISTINCT id_balita) as value
      FROM pemeriksaan WHERE tgl_periksa >= '2026-01-01'
      GROUP BY DATE_FORMAT(tgl_periksa, '%Y-%m'), DATE_FORMAT(tgl_periksa, '%b')
      ORDER BY MIN(tgl_periksa) ASC LIMIT 5
    `);
    const chartData: { label: string; value: number }[] = [];
    for (const row of chartRes as RowDataPacket[]) {
      chartData.push({ label: row.label, value: total > 0 ? Math.round((Number(row.value) / total) * 100) : 0 });
    }
    stats.chart_data = chartData;

    const [distRes] = await pool.query(`
      SELECT COALESCE(tmp.status_gizi, 'Belum diperiksa') as status, COUNT(*) as cnt
      FROM balita b
      LEFT JOIN (
        SELECT p.id_balita, p.status_gizi
        FROM pemeriksaan p
        INNER JOIN (
          SELECT id_balita, MAX(tgl_periksa) as max_date
          FROM pemeriksaan GROUP BY id_balita
        ) max_p ON p.id_balita = max_p.id_balita AND p.tgl_periksa = max_p.max_date
      ) tmp ON b.id_balita = tmp.id_balita
      GROUP BY tmp.status_gizi
      ORDER BY cnt DESC
    `);
    const statusDist: Record<string, number> = {};
    for (const row of distRes as RowDataPacket[]) {
      const s: string = row.status || "";
      const key = s.includes("Pendek") || s.includes("Buruk") ? "Stunting" : s.includes("Normal") ? "Normal" : s.includes("Kurang") ? "Kurang" : "Belum diperiksa";
      statusDist[key] = (statusDist[key] || 0) + Number(row.cnt);
    }
    stats.status_dist = statusDist;

    res.json(stats);
  } catch {
    res.status(500).json({ error: "Gagal memuat statistik" });
  }
});

export default router;
