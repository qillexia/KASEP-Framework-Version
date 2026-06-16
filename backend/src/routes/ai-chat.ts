import { Router, type Request, type Response } from "express";
import type { RowDataPacket } from "mysql2";
import pool from "../db.js";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  try {
    const idUser = (req.query.id_user as string) || "0";
    const [rows] = await pool.query(
      "SELECT role, message FROM ai_chat_history WHERE id_user = ? ORDER BY id_chat ASC",
      [idUser]
    );
    res.json({ success: true, history: rows });
  } catch {
    res.json({ success: false, message: "Gagal load history." });
  }
});

router.post("/", async (req: Request, res: Response) => {
  try {
    const { message, id_user } = req.body;
    if (!message) {
      res.json({ success: false, error: "Pesan kosong." });
      return;
    }

    await pool.query("INSERT INTO ai_chat_history (id_user, role, message) VALUES (?, 'user', ?)", [id_user || 0, message]);

    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) {
      const fallback = "Sistem belum siap: GEMINI_API_KEY belum dikonfigurasi.";
      await pool.query("INSERT INTO ai_chat_history (id_user, role, message) VALUES (?, 'assistant', ?)", [id_user || 0, fallback]);
      res.json({ success: true, reply: fallback });
      return;
    }

    const [ctxRows] = await pool.query(
      "SELECT role, message FROM (SELECT id_chat, role, message FROM ai_chat_history WHERE id_user = ? ORDER BY id_chat DESC LIMIT 5) sub ORDER BY id_chat ASC",
      [id_user || 0]
    );
    const context = (ctxRows as RowDataPacket[]).map((r) => ({
      role: r.role === "user" ? "user" : "model",
      parts: [{ text: r.message }],
    }));

    const systemPrompt =
      "Anda adalah KASEP AI Assistant Gizi, spesialis kesehatan balita di Desa Windusengkahan. Berikan jawaban yang sangat profesional, klinis namun tetap mudah dimengerti oleh masyarakat awam. JANGAN PERNAH MENGGUNAKAN EMOJI APAPUN DALAM JAWABAN ANDA. Jaga nada bicara tetap formal selayaknya tenaga kesehatan medis sungguhan. Jika ditanya terkait rekomendasi menu MPASI, pastikan menyarankan resep menggunakan bahan pangan lokal pedesaan (ikan lele, telur ayam, sayuran daun pekarangan). Gunakan format markdown.";

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: context,
        }),
      }
    );

    if (!geminiRes.ok) {
      const fallbackReply = triggerFallback(message);
      await pool.query("INSERT INTO ai_chat_history (id_user, role, message) VALUES (?, 'assistant', ?)", [id_user || 0, fallbackReply]);
      res.json({ success: true, reply: fallbackReply });
      return;
    }

    const geminiData = await geminiRes.json() as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    let replyText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    replyText = replyText.replace(/[\u{1F600}-\u{1FAFF}]/gu, "").replace(/[\u{2600}-\u{27BF}]/gu, "");

    await pool.query("INSERT INTO ai_chat_history (id_user, role, message) VALUES (?, 'assistant', ?)", [id_user || 0, replyText]);
    res.json({ success: true, reply: replyText });
  } catch {
    res.json({ success: false, error: "Terjadi kesalahan sistem." });
  }
});

function triggerFallback(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("demam") || m.includes("panas"))
    return "**INDIKASI DEMAM:**\nSuhu tubuh di atas normal dapat mengindikasikan infeksi. Prosedur penanganan pertama: berikan air putih atau ASI secara rutin untuk hidrasi. Aplikasikan kompres hangat. Apabila suhu menembus 38.5\u00b0C, segera rujuk ke fasilitas posyandu atau bidan desa terdekat.";
  if (m.includes("mencret") || m.includes("diare") || m.includes("muntah"))
    return "**INDIKASI DIARE:**\nKondisi ini masuk dalam kategori berisiko dehidrasi. Langkah pertama: berikan oralit atau larutan gula garam setiap kali buang air besar. Jangan hentikan ASI atau makanan pendamping.";
  if (m.includes("mpasi") || m.includes("makan") || m.includes("lele"))
    return "**REKOMENDASI GIZI KLINIS (MPASI):**\nBubur Lele Cincang Bayam sangat disarankan. Kandungan protein hewani dari lumbung lokal efektif merangsang perkembangan saraf untuk menekan angka stunting.";
  if (m.includes("stunting") || m.includes("pendek"))
    return "**PENCEGAHAN STUNTING:**\nIntervensi gizi optimal pada 1000 HPK. Wajib memenuhi makronutrien protein hewani dan pengukuran antropometri berkala di Posyandu.";
  if (m.includes("halo") || m.includes("hai"))
    return "Selamat datang. Saya asisten pakar gizi KASEP. Silakan kemukakan pertanyaan kesehatan balita Anda.";
  return "Sistem asisten medis sedang mengalami kendala jaringan. Silakan sampaikan keluhan spesifik (contoh: demam, mencret) untuk diagnosis sementara.";
}

export default router;
