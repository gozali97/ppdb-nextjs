'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/dashboard/Navbar'

interface SelectionStats {
  total: number
  accepted: number
  waitingList: number
  notSelected: number
}

interface Selection {
  id: string
  selectionResult: string
  announcedAt: string
  application: {
    registrationNumber: string
    student: {
      user: {
        fullName: string
      }
    }
  }
  school: {
    name: string
  }
}

export default function SeleksiPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [schools, setSchools] = useState<any[]>([])
  const [selectedSchool, setSelectedSchool] = useState('')
  const [academicYear, setAcademicYear] = useState('2025/2026')
  const [running, setRunning] = useState(false)
  const [stats, setStats] = useState<SelectionStats>({
    total: 0,
    accepted: 0,
    waitingList: 0,
    notSelected: 0,
  })
  const [recentSelections, setRecentSelections] = useState<Selection[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    const userData = localStorage.getItem('user')

    if (!token || !userData) {
      router.push('/login')
      return
    }

    const parsedUser = JSON.parse(userData)
    if (parsedUser.role !== 'ADMIN_SEKOLAH' && parsedUser.role !== 'SUPER_ADMIN') {
      router.push('/login')
      return
    }

    setUser(parsedUser)
    fetchData(token)
  }, [router])

  const fetchData = async (token: string) => {
    try {
      // Fetch schools
      const schoolsResponse = await fetch('/api/schools?limit=100', {
        headers: { 'Authorization': `Bearer ${token}` },
      })
      const schoolsData = await schoolsResponse.json()
      if (schoolsResponse.ok) {
        setSchools(schoolsData.data)
      }

      // Fetch selection stats
      const selectionResponse = await fetch('/api/selection/run', {
        headers: { 'Authorization': `Bearer ${token}` },
      })
      const selectionData = await selectionResponse.json()
      if (selectionResponse.ok) {
        setStats(selectionData.data.statistics)
        setRecentSelections(selectionData.data.recentSelections)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRunSelection = async () => {
    if (!selectedSchool) {
      alert('Pilih sekolah terlebih dahulu')
      return
    }

    if (!confirm(`Jalankan proses seleksi untuk ${schools.find(s => s.id === selectedSchool)?.name}?\n\nProses ini akan:\n- Menghitung skor semua aplikasi terverifikasi\n- Melakukan ranking berdasarkan skor\n- Menentukan siswa yang diterima sesuai kuota\n\nProses tidak dapat dibatalkan.`)) {
      return
    }

    setRunning(true)
    const token = localStorage.getItem('accessToken')

    try {
      const response = await fetch('/api/selection/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          schoolId: selectedSchool,
          academicYear,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Gagal menjalankan seleksi')
      }

      alert(`Seleksi berhasil dijalankan!\n\n` +
        `Total Aplikasi: ${data.data.totalApplications}\n` +
        `Diterima: ${data.data.selected}\n` +
        `Waiting List: ${data.data.waitingList}\n` +
        `Tidak Diterima: ${data.data.notSelected}`)

      // Refresh data
      fetchData(token!)
      setSelectedSchool('')
    } catch (error: any) {
      console.error('Run selection error:', error)
      alert(error.message || 'Terjadi kesalahan')
    } finally {
      setRunning(false)
    }
  }

  const getResultColor = (result: string) => {
    const colors: Record<string, string> = {
      ACCEPTED: 'bg-green-100 text-green-700',
      WAITING_LIST: 'bg-yellow-100 text-yellow-700',
      NOT_SELECTED: 'bg-red-100 text-red-700',
    }
    return colors[result] || 'bg-gray-100 text-gray-700'
  }

  const getResultLabel = (result: string) => {
    const labels: Record<string, string> = {
      ACCEPTED: 'Diterima',
      WAITING_LIST: 'Waiting List',
      NOT_SELECTED: 'Tidak Diterima',
    }
    return labels[result] || result
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar user={user || { email: '', role: 'ADMIN_SEKOLAH' }} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Memuat data...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Proses Seleksi</h1>
              <p className="text-gray-600 mt-2">
                Jalankan seleksi dan lihat hasil penerimaan siswa
              </p>
            </div>
            <Link
              href="/admin-sekolah/dashboard"
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium"
            >
              ← Kembali
            </Link>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Seleksi</p>
                <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">📊</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Diterima</p>
                <p className="text-3xl font-bold text-green-600">{stats.accepted}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">✅</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Waiting List</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.waitingList}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">⏳</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Tidak Diterima</p>
                <p className="text-3xl font-bold text-red-600">{stats.notSelected}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">❌</span>
              </div>
            </div>
          </div>
        </div>

        {/* Run Selection Form */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Jalankan Seleksi Baru</h2>

          <div className="bg-yellow-50 border-l-4 border-yellow-600 p-4 mb-6 rounded-r-lg">
            <div className="flex items-start">
              <svg className="w-6 h-6 text-yellow-600 mr-3 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div className="text-sm text-yellow-800">
                <p className="font-semibold mb-1">Peringatan</p>
                <ul className="list-disc ml-4 space-y-1">
                  <li>Pastikan semua dokumen sudah diverifikasi</li>
                  <li>Proses ini akan menghitung skor dan ranking semua aplikasi terverifikasi</li>
                  <li>Siswa akan diterima berdasarkan kuota sekolah dan skor tertinggi</li>
                  <li>Proses tidak dapat dibatalkan setelah dijalankan</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sekolah <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedSchool}
                onChange={(e) => setSelectedSchool(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={running}
              >
                <option value="">Pilih Sekolah</option>
                {schools.map((school) => (
                  <option key={school.id} value={school.id}>
                    {school.name} - {school.level} (Kuota: {school.quotaTotal})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tahun Ajaran <span className="text-red-500">*</span>
              </label>
              <select
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={running}
              >
                <option value="2024/2025">2024/2025</option>
                <option value="2025/2026">2025/2026</option>
                <option value="2026/2027">2026/2027</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleRunSelection}
            disabled={running || !selectedSchool}
            className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition font-semibold text-lg"
          >
            {running ? (
              <span className="flex items-center justify-center space-x-2">
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Memproses Seleksi...</span>
              </span>
            ) : (
              '🚀 Jalankan Seleksi'
            )}
          </button>
        </div>

        {/* Recent Selections */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Hasil Seleksi Terbaru</h2>

          {recentSelections.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <svg className="w-16 h-16 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
              <p className="text-sm">Belum ada hasil seleksi</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">No. Pendaftaran</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Nama</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Sekolah</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Hasil</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Tanggal</th>
                  </tr>
                </thead>
                <tbody>
                  {recentSelections.map((selection) => (
                    <tr key={selection.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium text-gray-900">
                        {selection.application.registrationNumber}
                      </td>
                      <td className="py-3 px-4 text-gray-900">
                        {selection.application.student.user.fullName}
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {selection.school.name}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getResultColor(selection.selectionResult)}`}>
                          {getResultLabel(selection.selectionResult)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {new Date(selection.announcedAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
