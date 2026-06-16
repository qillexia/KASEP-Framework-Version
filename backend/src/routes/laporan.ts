import { Router, type Request, type Response } from "express";
import type { RowDataPacket } from "mysql2";
import pool from "../db.js";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  try {
    const lingkungan = (req.query.lingkungan as string) || "all";
    const bulan = (req.query.bulan as string) || new Date().toISOString().slice(5, 7);
    const tahun = (req.query.tahun as string) || new Date().toISOString().slice(0, 4);
    const period = `${tahun}-${bulan}`;

    const addrFilter = lingkungan !== "all" ? " AND b.lingkungan = ?" : "";

    // 1) Total balita di wilayah terpilih
    const [totalRes] = await pool.query(
      `SELECT COUNT(*) as total FROM balita b WHERE 1=1 ${addrFilter}`,
      lingkungan !== "all" ? [lingkungan] : []
    );
    const totalBalita = Number((totalRes as RowDataPacket[])[0]?.total || 0);

    // 2) Balita yang datang periksa bulan ini (pemeriksaan terakhir per balita)
    const params: unknown[] = [period];
    if (lingkungan !== "all") params.push(lingkungan);

    const [tableRes] = await pool.query(
      `SELECT b.nama_balita, b.nama_ortu, b.alamat, p.status_gizi, p.berat_badan, p.tinggi_badan, p.tgl_periksa,
              TIMESTAMPDIFF(MONTH, b.tgl_lahir, p.tgl_periksa) as umur_bulan
       FROM pemeriksaan p
       JOIN balita b ON p.id_balita = b.id_balita
       INNER JOIN (
         SELECT id_balita, MAX(tgl_periksa) as max_date
         FROM pemeriksaan
         WHERE DATE_FORMAT(tgl_periksa, '%Y-%m') = ?
         GROUP BY id_balita
       ) latest ON p.id_balita = latest.id_balita AND p.tgl_periksa = latest.max_date
       WHERE 1=1 ${addrFilter}
       ORDER BY b.nama_balita ASC`,
      params
    );

    const tableRows = tableRes as RowDataPacket[];
    let countDitimbang = 0;
    let countBermasalah = 0;
    const statusDist = { Normal: 0, Kurang: 0, Buruk: 0 };
    const tableData: Record<string, unknown>[] = [];

    for (const row of tableRows) {
      const statusGizi = String(row.status_gizi || "");
      const isWaspada = statusGizi.includes("Kurang") || statusGizi.includes("Buruk");
      const isStunting = statusGizi.includes("Pendek") || statusGizi.includes("Buruk");

      tableData.push({
        nama_balita: row.nama_balita,
        nama_ortu: row.nama_ortu,
        alamat: row.alamat,
        status_gizi: statusGizi,
        berat_badan: row.berat_badan,
        tinggi_badan: row.tinggi_badan,
        tgl_periksa: row.tgl_periksa,
        umur_bulan: row.umur_bulan,
        stunting: isStunting ? "Ya" : "Tidak",
      });
      countDitimbang++;
      if (isWaspada) countBermasalah++;
      if (statusGizi.includes("Normal")) statusDist.Normal++;
      else if (statusGizi.includes("Kurang")) statusDist.Kurang++;
      else if (statusGizi.includes("Buruk")) statusDist.Buruk++;
    }

    const cakupanLayanan = totalBalita > 0 ? Math.round((countDitimbang / totalBalita) * 100) : 0;

    // 3) Trend kunjungan per bulan (seluruh tahun, tidak terpengaruh filter bulan)
    const trendParams: unknown[] = [tahun];
    if (lingkungan !== "all") trendParams.push(lingkungan);
    const [trendRes] = await pool.query(
      `SELECT DATE_FORMAT(p.tgl_periksa, '%b') as label, COUNT(DISTINCT p.id_balita) as value
       FROM pemeriksaan p
       JOIN balita b ON p.id_balita = b.id_balita
       WHERE YEAR(p.tgl_periksa) = ? ${addrFilter}
       GROUP BY label
       ORDER BY MIN(MONTH(p.tgl_periksa)) ASC`,
      trendParams
    );

    res.json({
      total_balita: totalBalita,
      count_ditimbang: countDitimbang,
      count_bermasalah: countBermasalah,
      cakupan_layanan: cakupanLayanan,
      status_dist: statusDist,
      trend: trendRes,
      table_data: tableData,
    });

  } catch (err) {
    console.error("Laporan error:", err);
    res.status(500).json({ error: "Gagal memuat laporan" });
  }
});

export default router;
