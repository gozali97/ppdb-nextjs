'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/dashboard/Navbar'

interface Application {
  id: string
  registrationNumber: string
  academicYear: string
  pathway: string
  status: string
  submittedAt: string
  student: {
    user: {
      fullName: string
      email: string
    }
  }
  schoolChoice1: {
    name: string
  }
  documents: Array<{
    id: string
    documentType: string
    verificationStatus: string
  }>
}

export default function VerifikasiPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [applications, setApplications] = useState<Application[]>([])
  const [filteredApplications, setFilteredApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')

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
      const response = await fetch('/api/applications?limit=100', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (response.ok) {
        const apps = data.data.filter((app: Application) => 
          app.status !== 'DRAFT'
        )
        setApplications(apps)
        setFilteredApplications(apps)
      }
    } catch (error) {
      console.error('Error fetching applications:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let filtered = applications

    // Filter by status
    if (filterStatus !== 'ALL') {
      filtered = filtered.filter(app => app.status === filterStatus)
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(app =>
        app.registrationNumber.toLowerCase().includes(query) ||
        app.student.user.fullName.toLowerCase().includes(query) ||
        app.student.user.email.toLowerCase().includes(query)
      )
    }

    setFilteredApplications(filtered)
  }, [filterStatus, searchQuery, applications])

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      SUBMITTED: 'bg-blue-100 text-blue-700',
      UNDER_VERIFICATION: 'bg-yellow-100 text-yellow-700',
      VERIFIED: 'bg-green-100 text-green-700',
      REJECTED: 'bg-red-100 text-red-700',
      SELECTED: 'bg-purple-100 text-purple-700',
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
    }
    return labels[status] || status
  }

  const getDocumentStats = (documents: any[]) => {
    const pending = documents.filter(d => d.verificationStatus === 'PENDING').length
    const approved = documents.filter(d => d.verificationStatus === 'APPROVED').length
    const rejected = documents.filter(d => d.verificationStatus === 'REJECTED').length
    return { pending, approved, rejected, total: documents.length }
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

  const pendingCount = applications.filter(app => 
    app.status === 'SUBMITTED' || app.status === 'UNDER_VERIFICATION'
  ).length

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Verifikasi Pendaftaran</h1>
              <p className="text-gray-600 mt-2">
                Review dan verifikasi dokumen pendaftaran siswa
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

        {/* Alert for pending verifications */}
        {pendingCount > 0 && (
          <div className="bg-yellow-50 border-l-4 border-yellow-600 p-4 mb-6 rounded-r-lg">
            <div className="flex items-center">
              <svg className="w-6 h-6 text-yellow-600 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div>
                <p className="font-semibold text-yellow-800">Ada {pendingCount} pendaftaran menunggu verifikasi</p>
                <p className="text-sm text-yellow-700">Segera lakukan verifikasi dokumen untuk melanjutkan proses seleksi</p>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="grid md:grid-cols-2 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cari Pendaftaran
              </label>
              <input
                type="text"
                placeholder="Nomor pendaftaran, nama, atau email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filter Status
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="ALL">Semua Status</option>
                <option value="SUBMITTED">Disubmit</option>
                <option value="UNDER_VERIFICATION">Dalam Verifikasi</option>
                <option value="VERIFIED">Terverifikasi</option>
                <option value="REJECTED">Ditolak</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
            <span>Menampilkan {filteredApplications.length} dari {applications.length} pendaftaran</span>
            {(searchQuery || filterStatus !== 'ALL') && (
              <button
                onClick={() => {
                  setSearchQuery('')
                  setFilterStatus('ALL')
                }}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Reset Filter
              </button>
            )}
          </div>
        </div>

        {/* Applications List */}
        {filteredApplications.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <svg className="w-20 h-20 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Tidak Ada Pendaftaran
            </h3>
            <p className="text-gray-600">
              {searchQuery || filterStatus !== 'ALL' 
                ? 'Tidak ada pendaftaran yang sesuai dengan filter' 
                : 'Belum ada pendaftaran yang perlu diverifikasi'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredApplications.map((app) => {
              const docStats = getDocumentStats(app.documents)
              return (
                <div key={app.id} className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-bold text-gray-900">{app.registrationNumber}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(app.status)}`}>
                          {getStatusLabel(app.status)}
                        </span>
                      </div>
                      <div className="text-gray-600 mb-1">
                        <span className="font-medium">{app.student.user.fullName}</span>
                        <span className="mx-2">•</span>
                        <span>{app.student.user.email}</span>
                      </div>
                      <div className="text-sm text-gray-500">
                        Jalur: <span className="font-medium">{app.pathway}</span>
                        <span className="mx-2">•</span>
                        Sekolah: <span className="font-medium">{app.schoolChoice1.name}</span>
                        <span className="mx-2">•</span>
                        Tanggal: {new Date(app.submittedAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Document Stats */}
                  <div className="flex items-center space-x-6 mb-4 p-3 bg-gray-50 rounded-lg">
                    <div className="text-sm">
                      <span className="text-gray-600">Total Dokumen:</span>
                      <span className="ml-2 font-semibold text-gray-900">{docStats.total}</span>
                    </div>
                    <div className="text-sm">
                      <span className="text-yellow-600">Pending:</span>
                      <span className="ml-2 font-semibold text-yellow-700">{docStats.pending}</span>
                    </div>
                    <div className="text-sm">
                      <span className="text-green-600">Approved:</span>
                      <span className="ml-2 font-semibold text-green-700">{docStats.approved}</span>
                    </div>
                    {docStats.rejected > 0 && (
                      <div className="text-sm">
                        <span className="text-red-600">Rejected:</span>
                        <span className="ml-2 font-semibold text-red-700">{docStats.rejected}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-3">
                    <Link
                      href={`/admin-sekolah/verifikasi/${app.id}`}
                      className="flex-1 text-center bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-medium"
                    >
                      Review Dokumen →
                    </Link>
                    {docStats.pending === 0 && docStats.approved > 0 && app.status !== 'VERIFIED' && (
                      <button
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
                      >
                        ✓ Approve Semua
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
