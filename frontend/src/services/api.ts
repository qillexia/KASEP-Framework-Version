import type { Balita, User, DashboardStats, Jadwal, Pemeriksaan, PaketKuis, SoalKuis, HasilKuis, LaporanStats, ChatMessage } from "../types";

const API_BASE = "/api";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || body.error || `HTTP ${res.status}`);
  }
  return res.json();
}

export function getUser(): User | null {
  const raw = localStorage.getItem("kasep_user");
  return raw ? JSON.parse(raw) : null;
}

export function setUser(u: User): void {
  localStorage.setItem("kasep_user", JSON.stringify(u));
}

export function clearUser(): void {
  localStorage.removeItem("kasep_user");
}

export function isLoggedIn(): boolean {
  return !!getUser();
}

export async function apiLogin(username: string, password: string): Promise<{ success: boolean; message: string; user: User }> {
  return request("/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export async function apiGetDashboard(): Promise<DashboardStats> {
  return request("/dashboard-stats");
}

export async function apiGetBalita(): Promise<Balita[]> {
  return request("/balita");
}

export async function apiSaveBalita(data: Record<string, unknown>): Promise<{ success: boolean; message: string }> {
  return request("/balita", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function apiGetPemeriksaan(id_balita?: string): Promise<Pemeriksaan[]> {
  const qs = id_balita ? `?id_balita=${id_balita}` : "";
  return request(`/pemeriksaan${qs}`);
}

export async function apiSavePemeriksaan(data: Record<string, unknown>): Promise<{ success: boolean; message: string }> {
  return request("/pemeriksaan", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function apiGetJadwal(): Promise<Jadwal[]> {
  return request("/jadwal");
}

export async function apiSaveJadwal(data: Record<string, unknown>): Promise<{ success: boolean; message: string }> {
  return request("/jadwal", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function apiDeleteJadwal(id: number): Promise<{ success: boolean; message: string }> {
  return request(`/jadwal/${id}`, { method: "DELETE" });
}

export async function apiGetUsers(): Promise<User[]> {
  return request("/users");
}

export async function apiGetUser(id: number): Promise<User> {
  return request(`/users?action=read_single&id=${id}`);
}

export async function apiSaveUser(data: Record<string, unknown>): Promise<{ success: boolean; message: string }> {
  return request("/users", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function apiGetPaketKuis(): Promise<PaketKuis[]> {
  return request("/kuis/paket");
}

export async function apiSavePaketKuis(data: Record<string, unknown>): Promise<{ success: boolean; message: string }> {
  return request("/kuis/paket", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function apiGetSoalKuis(id_paket: string): Promise<SoalKuis[]> {
  return request(`/kuis/soal?id_paket=${id_paket}`);
}

export async function apiSaveSoalKuis(data: Record<string, unknown>): Promise<{ success: boolean; message: string }> {
  return request("/kuis/soal", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function apiGetHasilKuis(id_paket?: string): Promise<HasilKuis[]> {
  const qs = id_paket ? `?id_paket=${id_paket}` : "";
  return request(`/kuis/hasil${qs}`);
}

export async function apiSaveHasilKuis(data: Record<string, unknown>): Promise<{ success: boolean; message: string }> {
  return request("/kuis/hasil", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function apiGetLaporan(params: Record<string, string>): Promise<LaporanStats> {
  const qs = new URLSearchParams(params).toString();
  return request(`/laporan-stats?${qs}`);
}

export async function apiGetChatHistory(id_user: number): Promise<{ success: boolean; history: ChatMessage[] }> {
  return request(`/ai-chat?id_user=${id_user}`);
}

export async function apiSendChat(data: Record<string, unknown>): Promise<{ success: boolean; reply: string; error?: string }> {
  return request("/ai-chat", {
    method: "POST",
    body: JSON.stringify(data),
  });
}
