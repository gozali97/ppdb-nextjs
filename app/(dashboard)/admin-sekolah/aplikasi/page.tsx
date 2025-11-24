'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/dashboard/Navbar'

interface Application {
  id: string
  registrationNumber: string
  status: string
  pathway: string
  submittedAt: string
  verifiedAt?: string
  rejectedAt?: string
  student: {
    user: {
      fullName: string
      email: string
    }
    nik: string
    phone: string
  }
  schoolChoice1: {
    name: string
  }
  schoolChoice2?: {
    name: string
  }
  schoolChoice3?: {
    name: string
  }
  _count?: {
    documents: number
  }
}

export default function AdminSchoolApplications() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [pathwayFilter, setPathwayFilter] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    const userData = localStorage.getItem('user')

    if (!token || !userData) {
      router.push('/login')
      return
    }

    const parsedUser = JSON.parse(userData)
    if (parsedUser.role !== 'ADMIN_SEKOLAH') {
      router.push('/login')
      return
    }

    setUser(parsedUser)
    fetchApplications(token)
  }, [router])

  const fetchApplications = async (token: string) => {
    try {
      const response = await fetch('/api/applications', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      const data = await response.json()
      if (response.ok) {
        // Filter untuk aplikasi yang bukan DRAFT
        const submitted = data.data.filter((app: Application) => app.status !== 'DRAFT')
        setApplications(submitted)
      }
    } catch (error) {
      console.error('Error fetching applications:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      SUBMITTED: 'bg-blue-100 text-blue-700',
      UNDER_VERIFICATION: 'bg-yellow-100 text-yellow-700',
      VERIFIED: 'bg-green-100 text-green-700',
      REJECTED: 'bg-red-100 text-red-700',
      SELECTED: 'bg-purple-100 text-purple-700',
      NOT_SELECTED: 'bg-orange-100 text-orange-700',
    }
    return colors[status] || 'bg-gray-100 text-gray-700'
  }

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      SUBMITTED: 'Disubmit',
      UNDER_VERIFICATION: 'Dalam Verifikasi',
      VERIFIED: 'Terverifikasi',
      REJECTED: 'Ditolak',
      SELECTED: 'Diterima',
      NOT_SELECTED: 'Tidak Diterima',
    }
    return labels[status] || status
  }

  const getPathwayLabel = (pathway: string) => {
    const labels: Record<string, string> = {
      ZONASI: 'Zonasi',
      PRESTASI: 'Prestasi',
      AFIRMASI: 'Afirmasi',
      PERPINDAHAN_TUGAS: 'Perpindahan Tugas',
    }
    return labels[pathway] || pathway
  }

  const getPathwayColor = (pathway: string) => {
    const colors: Record<string, string> = {
      ZONASI: 'bg-blue-100 text-blue-700',
      PRESTASI: 'bg-green-100 text-green-700',
      AFIRMASI: 'bg-purple-100 text-purple-700',
      PERPINDAHAN_TUGAS: 'bg-orange-100 text-orange-700',
    }
    return colors[pathway] || 'bg-gray-100 text-gray-700'
  }

  const filteredApplications = applications.filter(app => {
    const matchesSearch = 
      app.registrationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.student.user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.student.nik.includes(searchTerm)
    const matchesStatus = !statusFilter || app.status === statusFilter
    const matchesPathway = !pathwayFilter || app.pathway === pathwayFilter
    return matchesSearch && matchesStatus && matchesPathway
  })

  const stats = {
    total: applications.length,
    submitted: applications.filter(a => a.status === 'SUBMITTED').length,
    underVerification: applications.filter(a => a.status === 'UNDER_VERIFICATION').length,
    verified: applications.filter(a => a.status === 'VERIFIED').length,
    rejected: applications.filter(a => a.status === 'REJECTED').length,
    selected: applications.filter(a => a.status === 'SELECTED').length,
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
          <h1 className="text-3xl font-bold text-gray-900">Semua Pendaftaran</h1>
          <p className="text-gray-600 mt-2">
            Monitor semua pendaftaran yang masuk ke sekolah Anda
          </p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-sm text-gray-600 mb-2">Total</div>
            <div className="text-3xl font-bold text-blue-600">{stats.total}</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-sm text-gray-600 mb-2">Disubmit</div>
            <div className="text-3xl font-bold text-blue-600">{stats.submitted}</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-sm text-gray-600 mb-2">Verifikasi</div>
            <div className="text-3xl font-bold text-yellow-600">{stats.underVerification}</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-sm text-gray-600 mb-2">Verified</div>
            <div className="text-3xl font-bold text-green-600">{stats.verified}</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-sm text-gray-600 mb-2">Ditolak</div>
            <div className="text-3xl font-bold text-red-600">{stats.rejected}</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-sm text-gray-600 mb-2">Diterima</div>
            <div className="text-3xl font-bold text-purple-600">{stats.selected}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cari Pendaftaran
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="No. Pendaftaran, Nama, atau NIK..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Semua Status</option>
                <option value="SUBMITTED">Disubmit</option>
                <option value="UNDER_VERIFICATION">Dalam Verifikasi</option>
                <option value="VERIFIED">Terverifikasi</option>
                <option value="REJECTED">Ditolak</option>
                <option value="SELECTED">Diterima</option>
                <option value="NOT_SELECTED">Tidak Diterima</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Jalur
              </label>
              <select
                value={pathwayFilter}
                onChange={(e) => setPathwayFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Semua Jalur</option>
                <option value="ZONASI">Zonasi</option>
                <option value="PRESTASI">Prestasi</option>
                <option value="AFIRMASI">Afirmasi</option>
                <option value="PERPINDAHAN_TUGAS">Perpindahan Tugas</option>
              </select>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-sm p-6 mb-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold mb-1">Quick Actions</h3>
              <p className="text-blue-100 text-sm">Navigasi cepat ke halaman terkait</p>
            </div>
            <div className="flex space-x-3">
              <Link
                href="/admin-sekolah/verifikasi"
                className="bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 font-semibold text-sm"
              >
                📋 Verifikasi Dokumen
              </Link>
              <Link
                href="/admin-sekolah/seleksi"
                className="bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 font-semibold text-sm"
              >
                🏆 Seleksi
              </Link>
            </div>
          </div>
        </div>

        {/* Applications Table */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                Daftar Pendaftaran ({filteredApplications.length})
              </h2>
              <button
                onClick={() => {
                  // Export functionality
                  alert('Export feature coming soon!')
                }}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center space-x-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>Export Excel</span>
              </button>
            </div>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-gray-500">Tidak ada pendaftaran ditemukan</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">No. Pendaftaran</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Nama Siswa</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Pilihan 1</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Jalur</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Tanggal</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApplications.map((app) => (
                    <tr key={app.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <div className="font-semibold text-blue-600">{app.registrationNumber}</div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-medium text-gray-900">{app.student.user.fullName}</div>
                        <div className="text-sm text-gray-600">{app.student.nik}</div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-gray-900">{app.schoolChoice1.name}</div>
                        {app.schoolChoice2 && (
                          <div className="text-xs text-gray-500 mt-1">
                            2: {app.schoolChoice2.name}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getPathwayColor(app.pathway)}`}>
                          {getPathwayLabel(app.pathway)}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(app.status)}`}>
                          {getStatusLabel(app.status)}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-gray-600">
                        {app.submittedAt
                          ? new Date(app.submittedAt).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })
                          : '-'
                        }
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-2">
                          <Link
                            href={`/admin-sekolah/verifikasi/${app.id}`}
                            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                          >
                            Detail →
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pathway Breakdown */}
        <div className="grid md:grid-cols-4 gap-6 mt-8">
          <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600 mb-1">Jalur Zonasi</div>
                <div className="text-3xl font-bold text-blue-600">
                  {applications.filter(a => a.pathway === 'ZONASI').length}
                </div>
              </div>
              <div className="text-4xl">📍</div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600 mb-1">Jalur Prestasi</div>
                <div className="text-3xl font-bold text-green-600">
                  {applications.filter(a => a.pathway === 'PRESTASI').length}
                </div>
              </div>
              <div className="text-4xl">🏆</div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600 mb-1">Jalur Afirmasi</div>
                <div className="text-3xl font-bold text-purple-600">
                  {applications.filter(a => a.pathway === 'AFIRMASI').length}
                </div>
              </div>
              <div className="text-4xl">🤝</div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-orange-500">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600 mb-1">Perpindahan</div>
                <div className="text-3xl font-bold text-orange-600">
                  {applications.filter(a => a.pathway === 'PERPINDAHAN_TUGAS').length}
                </div>
              </div>
              <div className="text-4xl">🚚</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
