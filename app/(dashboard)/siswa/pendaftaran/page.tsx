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
  createdAt: string
  submittedAt: string | null
  schoolChoice1: {
    name: string
    level: string
  }
}

export default function PendaftaranPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    const userData = localStorage.getItem('user')

    if (!token || !userData) {
      router.push('/login')
      return
    }

    const parsedUser = JSON.parse(userData)
    if (parsedUser.role !== 'SISWA') {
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
        setApplications(data.data)
      }
    } catch (error) {
      console.error('Error fetching applications:', error)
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
      CONFIRMED: 'bg-emerald-100 text-emerald-700',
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
      CONFIRMED: 'Dikonfirmasi',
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar user={user || { email: '', role: 'SISWA' }} />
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

  const draftApplications = applications.filter(app => app.status === 'DRAFT')
  const submittedApplications = applications.filter(app => app.status !== 'DRAFT')

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Pendaftaran PPDB</h1>
          <p className="text-gray-600 mt-2">
            Kelola pendaftaran dan draft aplikasi Anda
          </p>
        </div>

        {/* Info Banner */}
        <div className="bg-blue-50 border-l-4 border-blue-600 p-6 mb-8 rounded-r-lg">
          <div className="flex items-start">
            <svg className="w-6 h-6 text-blue-600 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <div>
              <h3 className="font-semibold text-blue-900 mb-1">Informasi Penting</h3>
              <p className="text-sm text-blue-800">
                Pastikan semua data yang Anda isi benar dan sesuai dengan dokumen resmi. 
                Data yang sudah disubmit tidak dapat diubah kecuali melalui proses verifikasi ulang.
              </p>
            </div>
          </div>
        </div>

        {/* Action Card */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl shadow-lg p-8 mb-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">Mulai Pendaftaran Baru</h2>
              <p className="text-blue-100 mb-4">
                Lengkapi formulir pendaftaran PPDB 2025/2026 dalam 8 langkah mudah
              </p>
              <Link
                href="/siswa/pendaftaran/new"
                className="inline-flex items-center space-x-2 bg-white text-blue-600 px-6 py-3 rounded-lg hover:bg-blue-50 transition font-semibold"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span>Daftar Sekarang</span>
              </Link>
            </div>
            <div className="hidden md:block">
              <svg className="w-32 h-32 text-blue-500 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Draft Applications */}
        {draftApplications.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Draft Tersimpan</h2>
              <span className="text-sm text-gray-600">{draftApplications.length} draft</span>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {draftApplications.map((app) => (
                <div key={app.id} className="bg-white border-2 border-dashed border-gray-300 rounded-xl p-6 hover:border-blue-500 hover:shadow-md transition">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(app.status)}`}>
                        {getStatusLabel(app.status)}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(app.createdAt).toLocaleDateString('id-ID')}
                    </div>
                  </div>
                  <div className="mb-4">
                    <div className="text-sm text-gray-600 mb-1">Jalur Pendaftaran</div>
                    <div className="font-semibold text-gray-900">{getPathwayLabel(app.pathway)}</div>
                  </div>
                  <div className="mb-4">
                    <div className="text-sm text-gray-600 mb-1">Tahun Ajaran</div>
                    <div className="font-semibold text-gray-900">{app.academicYear}</div>
                  </div>
                  <Link
                    href="/siswa/pendaftaran/new"
                    className="block w-full text-center bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-medium"
                  >
                    Lanjutkan Mengisi
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Submitted Applications */}
        {submittedApplications.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Riwayat Pendaftaran</h2>
              <span className="text-sm text-gray-600">{submittedApplications.length} pendaftaran</span>
            </div>
            <div className="space-y-4">
              {submittedApplications.map((app) => (
                <div key={app.id} className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Nomor Pendaftaran</div>
                      <div className="text-lg font-bold text-gray-900">{app.registrationNumber}</div>
                    </div>
                    <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(app.status)}`}>
                      {getStatusLabel(app.status)}
                    </span>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Jalur</div>
                      <div className="font-semibold text-gray-900">{getPathwayLabel(app.pathway)}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Sekolah Pilihan</div>
                      <div className="font-semibold text-gray-900">{app.schoolChoice1.name}</div>
                      <div className="text-xs text-gray-500">{app.schoolChoice1.level}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Tanggal Submit</div>
                      <div className="font-semibold text-gray-900">
                        {app.submittedAt 
                          ? new Date(app.submittedAt).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })
                          : '-'
                        }
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-3">
                    <Link
                      href="/siswa/status"
                      className="flex-1 text-center bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-medium"
                    >
                      Lihat Detail
                    </Link>
                    <button
                      onClick={() => window.print()}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {applications.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <svg className="w-20 h-20 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Belum Ada Pendaftaran
            </h3>
            <p className="text-gray-600 mb-6">
              Anda belum memiliki draft atau pendaftaran yang tersimpan.
            </p>
          </div>
        )}

        {/* Info Cards */}
        <div className="grid md:grid-cols-3 gap-6 mt-8">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">8 Langkah Mudah</h3>
            <p className="text-sm text-gray-600">
              Formulir pendaftaran dibagi menjadi 8 langkah yang mudah diikuti dengan auto-save otomatis.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Draft Tersimpan</h3>
            <p className="text-sm text-gray-600">
              Data Anda tersimpan otomatis sebagai draft. Anda bisa melanjutkan kapan saja.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Notifikasi Real-time</h3>
            <p className="text-sm text-gray-600">
              Dapatkan notifikasi untuk setiap update status pendaftaran Anda.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
