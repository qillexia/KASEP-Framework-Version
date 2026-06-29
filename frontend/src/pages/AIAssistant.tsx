import { useState, useEffect, useRef } from "react";
import Sidebar from "../components/Sidebar";
import { apiGetChatHistory, apiSendChat, getUser } from "../services/api";

interface ChatMsg {
  role: string;
  message: string;
}

export default function AIAssistant() {
  const [activeMenu, setActiveMenu] = useState("AI Assistant");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const chatEnd = useRef<HTMLDivElement>(null);

  const handleMenuChange = (name: string, hash: string) => {
    setActiveMenu(name);
    window.location.hash = hash;
    setMobileSidebarOpen(false);
  };

  const user = getUser();

  useEffect(() => {
    if (user) {
      apiGetChatHistory(user.id_user).then((res) => {
        if (res.success) setMessages(res.history);
      }).catch(() => {});
    }
  }, []);

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || sending || !user) return;
    const msg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", message: msg }]);
    setSending(true);
    try {
      const res = await apiSendChat({ message: msg, id_user: user.id_user });
      setMessages((prev) => [...prev, { role: "assistant", message: res.reply || res.error || "Silakan coba lagi." }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", message: "Gagal terhubung ke server." }]);
    } finally {
      setSending(false);
    }
  };
  const formatText = (text: string) => {
    if (!text) return "";
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={idx} className="font-bold text-slate-900">{part.slice(2, -2)}</strong>;
      }
      return <span key={idx}>{part}</span>;
    });
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800">
      <Sidebar activeMenu={activeMenu} onMenuChange={handleMenuChange} isMobileOpen={mobileSidebarOpen} onMobileClose={() => setMobileSidebarOpen(false)} />

      <main className="flex-1 lg:pl-64" style={{ overflowY: "hidden", display: "flex", flexDirection: "column" }}>
        <header className="flex flex-wrap items-center gap-3 border-b border-slate-200/60 bg-white/50 px-4 py-4 sm:px-8 sm:py-5">
          <button onClick={() => setMobileSidebarOpen(true)} className="flex items-center justify-center rounded-lg border border-slate-200/60 bg-white p-2 text-slate-600 lg:hidden">
            <span className="material-symbols-outlined text-xl">menu</span>
          </button>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">AI Assistant Gizi</h2>
            <p className="text-sm text-slate-500 mt-0.5">Konsultasi pintar gejala anak & resep MPASI lokal</p>
          </div>
        </header>

        <div className="flex-1 flex flex-col p-8 pt-4 min-h-0" data-aos="fade-up">
          <div className="flex-1 flex flex-col rounded-xl border border-slate-200/60 bg-white/70 p-6 shadow-sm min-h-0 mb-4">
            <div className="flex-1 overflow-y-auto space-y-4">
              {messages.map((m, i) => (
                <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${m.role === "user" ? "bg-blue-100 text-blue-600" : "bg-emerald-100 text-emerald-600"}`}>
                    <span className="material-symbols-outlined text-base">{m.role === "user" ? "person" : "smart_toy"}</span>
                  </div>
                  <div className={`rounded-2xl px-4 py-3 text-sm max-w-[80%] whitespace-pre-wrap leading-relaxed ${m.role === "user" ? "rounded-tr-sm bg-blue-50 text-slate-800" : "rounded-tl-sm bg-emerald-50 text-slate-700"}`}>
                    {formatText(m.message)}
                  </div>
                </div>
              ))}
              {messages.length === 0 && (
                <div className="flex gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <span className="material-symbols-outlined text-base">smart_toy</span>
                  </div>
                  <div className="rounded-2xl rounded-tl-sm bg-emerald-50 px-4 py-3 text-sm text-slate-700 max-w-[80%]">
                    Selamat datang pada Layanan Asisten Pakar Gizi KASEP. Silakan jabarkan keluhan kesehatan klinis balita Anda atau ajukan konsultasi pedoman perancangan MPASI bergizi berbahan dasar pangan lokal.
                  </div>
                </div>
              )}
              <div ref={chatEnd} />
            </div>

            <div className="flex items-center gap-2 border-t border-slate-200/60 pt-4">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleSend(); }}
                className="flex-1 rounded-full border border-slate-200/60 bg-white/80 px-5 py-3 text-sm outline-none focus:border-emerald-400"
                placeholder="Ketik keluhan gejala atau tanya resep MPASI..."
              />
              <button onClick={handleSend} disabled={sending} className="rounded-full bg-emerald-500 px-6 py-3 text-sm font-bold text-white transition-all hover:bg-emerald-600 active:scale-[0.98] disabled:opacity-50">
                {sending ? "..." : "Kirim"} <span className="ml-1">&rarr;</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
