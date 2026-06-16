import { useState } from "react";
import Logo from "../components/Logo";
import { apiLogin, setUser } from "../services/api";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiLogin(username, password);
      if (!res.success) {
        setError(res.message);
        return;
      }
      setUser(res.user);
      window.location.hash = "#dashboard";
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal terhubung ke server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-aos="fade-in" data-aos-duration="600" className="relative flex min-h-screen items-center justify-center bg-[#f4fbf9] p-4 overflow-hidden">
      <div className="absolute -left-20 -top-20 h-96 w-96 rounded-full bg-emerald-100/60 blur-[100px]" />
      <div className="absolute -right-20 -bottom-20 h-96 w-96 rounded-full bg-teal-100/60 blur-[100px]" />

      <div className="relative z-10 grid w-full max-w-[940px] overflow-hidden rounded-[32px] bg-white shadow-[0_20px_50px_rgba(0,0,0,0.06)] border border-slate-100/80 md:grid-cols-2">

        <div className="flex flex-col items-center justify-center bg-[#0fb478] p-8 text-center text-white lg:p-16">
          <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-white p-2 shadow-inner">
            <div className="scale-[2.2]">
              <Logo />
            </div>
          </div>
          <h1 className="text-4xl font-extrabold tracking-wider">KASEP</h1>
          <p className="mt-4 max-w-[280px] text-[13px] font-medium leading-relaxed text-emerald-50/90">
            Kontrol Anak Sehat & Edukasi Posyandu Desa Windusengkahan.
          </p>
        </div>

        <div className="flex flex-col justify-between bg-white p-8 sm:p-12 lg:p-16">
          <div className="my-auto space-y-7">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-[#1e293b]">Log In</h2>
              <p className="mt-1.5 text-[13px] text-slate-700">
                Selamat datang kembali, Silahkan login!
              </p>
            </div>

            {error && (
              <div className="animate-fade-slide-down rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-600 font-semibold">
                {error}
              </div>
            )}

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Username
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                    <svg
                      className="h-[18px] w-[18px]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full rounded-xl border border-slate-200/80 bg-[#f8fafc] py-3.5 pl-11 pr-4 text-sm text-slate-800 placeholder-slate-400/90 outline-none transition focus:border-[#10c484] focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                    placeholder="Masukan Username"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Password
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                    <svg
                      className="h-[18px] w-[18px]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </div>

                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] py-3.5 pl-11 pr-12 text-sm text-slate-800 placeholder-slate-400/90 outline-none transition focus:border-[#10c484] focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                    placeholder="Masukan Password"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400 hover:text-[#0fb478] transition-colors focus:outline-none"
                  >
                    {showPassword ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="2"
                        stroke="currentColor"
                        className="h-5 w-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="2"
                        stroke="currentColor"
                        className="h-5 w-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 11-4.243-4.243m4.242 4.242L9.88 9.88"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#0fb478] py-3.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/10 transition hover:bg-[#0d9e69] active:scale-[0.99] disabled:opacity-50"
              >
                {loading ? "Memproses..." : "Masuk ke Sistem"}
              </button>
            </form>
          </div>

          <div className="mt-8 text-center text-[10px] font-medium text-slate-400 tracking-wide">
            &copy; 2026 KASEP Digital Ecosystem
          </div>
        </div>
      </div>
    </div>
  );
}