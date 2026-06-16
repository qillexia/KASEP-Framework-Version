import express from "express";
import cors from "cors";
import "dotenv/config";

import authRoutes from "./routes/auth.js";
import balitaRoutes from "./routes/balita.js";
import pemeriksaanRoutes from "./routes/pemeriksaan.js";
import jadwalRoutes from "./routes/jadwal.js";
import usersRoutes from "./routes/users.js";
import kuisRoutes from "./routes/kuis.js";
import dashboardRoutes from "./routes/dashboard.js";
import laporanRoutes from "./routes/laporan.js";
import aiChatRoutes from "./routes/ai-chat.js";

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(cors());
app.use(express.json());

app.use("/api", authRoutes);
app.use("/api/balita", balitaRoutes);
app.use("/api/pemeriksaan", pemeriksaanRoutes);
app.use("/api/jadwal", jadwalRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/kuis", kuisRoutes);
app.use("/api/dashboard-stats", dashboardRoutes);
app.use("/api/laporan-stats", laporanRoutes);
app.use("/api/ai-chat", aiChatRoutes);

app.get("/", (_req, res) => {
  res.json({ name: "KASEP API", version: "1.0.0", status: "running" });
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "OK", message: "KASEP API is running" });
});

app.listen(PORT, () => {
  console.log(`KASEP API server running on http://localhost:${PORT}`);
});
