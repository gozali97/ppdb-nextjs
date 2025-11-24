'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/dashboard/Navbar'
import StatCard from '@/components/dashboard/StatCard'

interface SystemStats {
  overview: {
    totalUsers: number
    totalSchools: number
    totalApplications: number
    totalStudents: number
    totalSelections: number
  }
  applicationsByStatus: Record<string, number>
  applicationsByPathway: Record<string, number>
  recentApplications: any[]
  activeSchools: any[]
}

export default function SuperAdminDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [stats, setStats] = useState<SystemStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    const userData = localStorage.getItem('user')

    if (!token || !userData) {
      router.push('/login')
      return
    }

    const parsedUser = JSON.parse(userData)
    if (parsedUser.role !== 'SUPER_ADMIN') {
      router.push('/login')
      return
    }

    setUser(parsedUser)
    fetchStats(token)
  }, [router])

  const fetchStats = async (token: string) => {
    try {
      const response = await fetch('/api/stats/system', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (response.ok) {
        setStats(data.data)
      }
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      DRAFT: 'bg-gray-100 text-gray-700',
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
      DRAFT: 'Draft',
      SUBMITTED: 'Disubmit',
      UNDER_VERIFICATION: 'Dalam Verifikasi',
      VERIFIED: 'Terverifikasi',
      REJECTED: 'Ditolak',
      SELECTED: 'Diterima',
      NOT_SELECTED: 'Tidak Diterima',
    }
    return labels[status] || status
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar user={user || { email: '', role: 'SUPER_ADMIN' }} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Memuat data...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!user || !stats) return null

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Super Admin</h1>
          <p className="text-gray-600 mt-2">
            Overview dan management sistem PPDB
          </p>
        </div>

        {/* Overview Statistics */}
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <StatCard
            title="Total Users"
            value={stats.overview.totalUsers}
            icon="👥"
            color="blue"
          />
          <StatCard
            title="Total Sekolah"
            value={stats.overview.totalSchools}
            icon="🏫"
            color="green"
          />
          <StatCard
            title="Total Aplikasi"
            value={stats.overview.totalApplications}
            icon="📝"
            color="purple"
          />
          <StatCard
            title="Total Siswa"
            value={stats.overview.totalStudents}
            icon="🎓"
            color="orange"
          />
          <StatCard
            title="Total Seleksi"
            value={stats.overview.totalSelections}
            icon="✅"
            color="red"
          />
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Link
            href="/admin/schools"
            className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition border-2 border-transparent hover:border-blue-500"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div>
                <div className="font-semibold text-gray-900">Sekolah</div>
                <div className="text-sm text-gray-600">Kelola sekolah</div>
              </div>
            </div>
          </Link>

          <Link
            href="/admin/users"
            className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition border-2 border-transparent hover:border-green-500"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <div>
                <div className="font-semibold text-gray-900">Users</div>
                <div className="text-sm text-gray-600">Kelola pengguna</div>
              </div>
            </div>
          </Link>

          <Link
            href="/admin/applications"
            className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition border-2 border-transparent hover:border-purple-500"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <div className="font-semibold text-gray-900">Aplikasi</div>
                <div className="text-sm text-gray-600">Semua pendaftaran</div>
              </div>
            </div>
          </Link>

          <Link
            href="/admin/reports"
            className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition border-2 border-transparent hover:border-orange-500"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <div className="font-semibold text-gray-900">Laporan</div>
                <div className="text-sm text-gray-600">Generate laporan</div>
              </div>
            </div>
          </Link>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Applications by Status */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Aplikasi by Status</h2>
            <div className="space-y-3">
              {Object.entries(stats.applicationsByStatus).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(status)}`}>
                      {getStatusLabel(status)}
                    </span>
                  </div>
                  <span className="text-2xl font-bold text-gray-900">{count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Applications by Pathway */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Aplikasi by Jalur</h2>
            <div className="space-y-3">
              {Object.entries(stats.applicationsByPathway).map(([pathway, count]) => (
                <div key={pathway} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium text-gray-900">{pathway}</span>
                  <span className="text-2xl font-bold text-blue-600">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Active Schools */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Sekolah Paling Aktif</h2>
          <div className="grid md:grid-cols-5 gap-4">
            {stats.activeSchools.map((school) => (
              <div key={school.id} className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-200">
                <div className="text-sm text-gray-600 mb-1">{school.level}</div>
                <div className="font-semibold text-gray-900 mb-2">{school.name}</div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600">Aplikasi:</span>
                  <span className="font-bold text-blue-600">{school._count.applications}</span>
                </div>
                <div className="flex items-center justify-between text-xs mt-1">
                  <span className="text-gray-600">Seleksi:</span>
                  <span className="font-bold text-purple-600">{school._count.selections}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Applications */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Pendaftaran Terbaru</h2>
            <Link
              href="/admin/applications"
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Lihat Semua →
            </Link>
          </div>

          {stats.recentApplications.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-sm">Belum ada pendaftaran</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">No. Pendaftaran</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Nama</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Sekolah</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Jalur</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Tanggal</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentApplications.map((app) => (
                    <tr key={app.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium text-gray-900">{app.registrationNumber}</td>
                      <td className="py-3 px-4 text-gray-900">{app.student.user.fullName}</td>
                      <td className="py-3 px-4 text-gray-600">{app.schoolChoice1.name}</td>
                      <td className="py-3 px-4 text-gray-600">{app.pathway}</td>
                      <td className="py-3 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(app.status)}`}>
                          {getStatusLabel(app.status)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {app.submittedAt 
                          ? new Date(app.submittedAt).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })
                          : '-'
                        }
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
