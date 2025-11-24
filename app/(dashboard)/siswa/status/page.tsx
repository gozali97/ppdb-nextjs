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
  verifiedAt?: string
  schoolChoice1: {
    name: string
    npsn: string
    level: string
  }
  majorChoice1?: {
    majorName: string
  }
  documents: Array<{
    documentType: string
    verificationStatus: string
  }>
  scores?: {
    totalScore: number
    rankInSchool?: number
  }
  selection?: {
    selectionResult: string
    school: {
      name: string
    }
  }
}

export default function StatusPage() {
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Status Pendaftaran</h1>
          <p className="text-gray-600 mt-2">
            Pantau status pendaftaran PPDB Anda
          </p>
        </div>

        {applications.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <svg className="w-20 h-20 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Belum Ada Pendaftaran
            </h3>
            <p className="text-gray-600 mb-6">
              Anda belum melakukan pendaftaran. Mulai daftar sekarang untuk PPDB 2025/2026.
            </p>
            <Link
              href="/siswa/pendaftaran/new"
              className="inline-flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Daftar Sekarang</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {applications.map((app) => (
              <div key={app.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm opacity-90 mb-1">Nomor Pendaftaran</div>
                      <div className="text-2xl font-bold">{app.registrationNumber}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm opacity-90 mb-1">Tahun Ajaran</div>
                      <div className="text-lg font-semibold">{app.academicYear}</div>
                    </div>
                  </div>
                </div>

                {/* Body */}
                <div className="p-6">
                  {/* Status Badge */}
                  <div className="mb-6">
                    <div className="flex items-center space-x-3">
                      <span className="text-sm font-medium text-gray-600">Status:</span>
                      <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(app.status)}`}>
                        {getStatusLabel(app.status)}
                      </span>
                    </div>
                  </div>

                  {/* Info Grid */}
                  <div className="grid md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Jalur Pendaftaran</div>
                      <div className="font-semibold text-gray-900">{getPathwayLabel(app.pathway)}</div>
                    </div>

                    <div>
                      <div className="text-sm text-gray-600 mb-1">Tanggal Pendaftaran</div>
                      <div className="font-semibold text-gray-900">
                        {new Date(app.submittedAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="text-sm text-gray-600 mb-1">Sekolah Pilihan 1</div>
                      <div className="font-semibold text-gray-900">{app.schoolChoice1.name}</div>
                      <div className="text-xs text-gray-500">{app.schoolChoice1.level} • NPSN: {app.schoolChoice1.npsn}</div>
                    </div>

                    {app.majorChoice1 && (
                      <div>
                        <div className="text-sm text-gray-600 mb-1">Jurusan</div>
                        <div className="font-semibold text-gray-900">{app.majorChoice1.majorName}</div>
                      </div>
                    )}
                  </div>

                  {/* Timeline */}
                  <div className="border-t pt-6">
                    <h3 className="font-semibold text-gray-900 mb-4">Timeline Proses</h3>
                    <div className="space-y-3">
                      {/* Submitted */}
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mr-3">
                          <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">Pendaftaran Disubmit</div>
                          <div className="text-sm text-gray-500">
                            {new Date(app.submittedAt).toLocaleString('id-ID')}
                          </div>
                        </div>
                      </div>

                      {/* Verification */}
                      <div className="flex items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${
                          app.verifiedAt ? 'bg-green-500' : 'bg-yellow-500'
                        }`}>
                          {app.verifiedAt ? (
                            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          ) : (
                            <svg className="w-5 h-5 text-white animate-spin" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">
                            {app.verifiedAt ? 'Verifikasi Selesai' : 'Dalam Proses Verifikasi'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {app.verifiedAt 
                              ? new Date(app.verifiedAt).toLocaleString('id-ID')
                              : 'Dokumen sedang diverifikasi oleh admin sekolah'
                            }
                          </div>
                        </div>
                      </div>

                      {/* Selection */}
                      {app.selection && (
                        <div className="flex items-center">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${
                            app.selection.selectionResult === 'ACCEPTED' 
                              ? 'bg-green-500' 
                              : app.selection.selectionResult === 'WAITING_LIST'
                              ? 'bg-yellow-500'
                              : 'bg-red-500'
                          }`}>
                            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">
                              {app.selection.selectionResult === 'ACCEPTED' 
                                ? 'Diterima' 
                                : app.selection.selectionResult === 'WAITING_LIST'
                                ? 'Waiting List'
                                : 'Tidak Diterima'
                              }
                            </div>
                            <div className="text-sm text-gray-500">{app.selection.school.name}</div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Score Info */}
                  {app.scores && (
                    <div className="border-t mt-6 pt-6">
                      <h3 className="font-semibold text-gray-900 mb-3">Informasi Skor</h3>
                      <div className="flex items-center space-x-8">
                        <div>
                          <div className="text-sm text-gray-600 mb-1">Skor Total</div>
                          <div className="text-2xl font-bold text-blue-600">{app.scores.totalScore.toFixed(2)}</div>
                        </div>
                        {app.scores.rankInSchool && (
                          <div>
                            <div className="text-sm text-gray-600 mb-1">Peringkat</div>
                            <div className="text-2xl font-bold text-purple-600">#{app.scores.rankInSchool}</div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="border-t mt-6 pt-6 flex space-x-3">
                    <button
                      onClick={() => window.print()}
                      className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition font-medium"
                    >
                      📄 Cetak Bukti
                    </button>
                    {app.status === 'VERIFIED' && !app.selection && (
                      <button
                        className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-medium"
                      >
                        💾 Upload Dokumen
                      </button>
                    )}
                    {app.status === 'SELECTED' && (
                      <button
                        className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition font-medium"
                      >
                        ✓ Konfirmasi Diterima
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
