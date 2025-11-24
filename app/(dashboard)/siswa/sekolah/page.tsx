'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/dashboard/Navbar'

interface School {
  id: string
  npsn: string
  name: string
  level: string
  status: string
  accreditation: string
  address: string
  kelurahan: string
  kecamatan: string
  kabupaten: string
  provinsi: string
  phoneNumber?: string
  quotaTotal: number
  majors: {
    id: string
    majorName: string
    quota: number
  }[]
}

export default function SekolahPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [schools, setSchools] = useState<School[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [levelFilter, setLevelFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    const userData = localStorage.getItem('user')

    if (!token || !userData) {
      router.push('/login')
      return
    }

    setUser(JSON.parse(userData))
    fetchSchools()
  }, [router])

  const fetchSchools = async (searchQuery = '', level = '', status = '') => {
    try {
      const params = new URLSearchParams()
      if (searchQuery) params.append('search', searchQuery)
      if (level) params.append('level', level)
      if (status) params.append('status', status)
      params.append('limit', '20')

      const response = await fetch(`/api/schools?${params.toString()}`)
      const data = await response.json()

      if (response.ok) {
        setSchools(data.data)
      }
    } catch (error) {
      console.error('Fetch schools error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    fetchSchools(search, levelFilter, statusFilter)
  }

  const getAccreditationColor = (accreditation: string) => {
    const colors: Record<string, string> = {
      A: 'bg-green-100 text-green-700',
      B: 'bg-blue-100 text-blue-700',
      C: 'bg-yellow-100 text-yellow-700',
      BELUM_TERAKREDITASI: 'bg-gray-100 text-gray-700',
    }
    return colors[accreditation] || 'bg-gray-100 text-gray-700'
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Daftar Sekolah</h1>
          <p className="text-gray-600 mt-2">
            Telusuri sekolah yang membuka pendaftaran PPDB
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cari Sekolah
                </label>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Nama sekolah atau NPSN..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Jenjang
                </label>
                <select
                  value={levelFilter}
                  onChange={(e) => setLevelFilter(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Semua Jenjang</option>
                  <option value="SD">SD</option>
                  <option value="SMP">SMP</option>
                  <option value="SMA">SMA</option>
                  <option value="SMK">SMK</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Semua Status</option>
                  <option value="NEGERI">Negeri</option>
                  <option value="SWASTA">Swasta</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full md:w-auto bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Cari Sekolah
            </button>
          </form>
        </div>

        {/* Schools List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Memuat data sekolah...</p>
          </div>
        ) : schools.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <p className="text-gray-600">Tidak ada sekolah yang ditemukan</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {schools.map((school) => (
              <div key={school.id} className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {school.name}
                    </h3>
                    <p className="text-sm text-gray-600 mb-3">
                      NPSN: {school.npsn}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getAccreditationColor(school.accreditation)}`}>
                    Akreditasi {school.accreditation === 'BELUM_TERAKREDITASI' ? '-' : school.accreditation}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-start text-sm">
                    <svg className="w-5 h-5 text-gray-400 mr-2 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="text-gray-700">
                      {school.address}, {school.kelurahan}, {school.kecamatan}, {school.kabupaten}
                    </span>
                  </div>

                  {school.phoneNumber && (
                    <div className="flex items-center text-sm">
                      <svg className="w-5 h-5 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <span className="text-gray-700">{school.phoneNumber}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="flex items-center space-x-4">
                    <span className="text-sm">
                      <span className="font-semibold text-gray-900">{school.level}</span>
                      <span className="text-gray-500"> • {school.status}</span>
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-500">Kuota</div>
                    <div className="text-lg font-bold text-blue-600">{school.quotaTotal}</div>
                  </div>
                </div>

                {school.majors.length > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="text-xs font-semibold text-gray-500 mb-2">JURUSAN TERSEDIA:</div>
                    <div className="flex flex-wrap gap-2">
                      {school.majors.map((major) => (
                        <span
                          key={major.id}
                          className="bg-blue-50 text-blue-700 text-xs px-3 py-1 rounded-full"
                        >
                          {major.majorName} ({major.quota})
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
