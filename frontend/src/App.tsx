import { useEffect, useState } from 'react'
import AOS from "aos"
import "aos/dist/aos.css"
import Home from './pages/Home'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import DataBalita from './pages/DataBalita'
import ZScore from './pages/ZScore'
import PemeriksaanInput from './pages/PemeriksaanInput'
import PemeriksaanRiwayat from './pages/PemeriksaanRiwayat'
import JadwalPosyandu from './pages/JadwalPosyandu'
import AIAssistant from './pages/AIAssistant'
import KelolaKuis from './pages/KelolaKuis'
import MulaiKuis from './pages/MulaiKuis'
import KelolaAkun from './pages/KelolaAkun'
import LaporanPosyandu from './pages/LaporanPosyandu'

export default function App() {
  const [page, setPage] = useState(() => window.location.hash.slice(1) || 'home')

  useEffect(() => {
    AOS.init({ duration: 400, once: true, easing: "ease-out-cubic" })
  }, [])

  useEffect(() => {
    const handleHashChange = () => {
      setPage(window.location.hash.slice(1) || 'home')
    }

    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => AOS.refresh(), 50)
    window.scrollTo({ top: 0, behavior: "smooth" })
    return () => clearTimeout(timer)
  }, [page])

  if (page === 'login') return <Login />
  if (page === 'dashboard') return <Dashboard />
  if (page === 'data-balita') return <DataBalita />
  if (page === 'zscore') return <ZScore />
  if (page === 'pemeriksaan-input') return <PemeriksaanInput />
  if (page === 'pemeriksaan-riwayat') return <PemeriksaanRiwayat />
  if (page === 'jadwal-posyandu') return <JadwalPosyandu />
  if (page === 'ai-assistant') return <AIAssistant />
  if (page === 'kuis-kader') return <KelolaKuis />
  if (page === 'mulai-kuis') return <MulaiKuis />
  if (page === 'kelola-akun') return <KelolaAkun />
  if (page === 'laporan-posyandu') return <LaporanPosyandu />

  return <Home />
}
