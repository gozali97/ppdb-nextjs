'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/dashboard/Navbar'

interface Document {
  id: string
  documentType: string
  fileName: string
  filePath: string
  fileSize: number
  mimeType: string
  verificationStatus: string
  verificationNotes?: string
  verifiedAt?: string
  createdAt: string
}

interface Application {
  id: string
  registrationNumber: string
  academicYear: string
  pathway: string
  status: string
  submittedAt: string
  student: {
    nik: string
    nisn: string
    user: {
      fullName: string
      email: string
      phoneNumber: string
    }
    birthPlace: string
    birthDate: string
    gender: string
    address: string
    parents: Array<{
      parentType: string
      fullName: string
      nik: string
      occupation: string
    }>
  }
  schoolChoice1: {
    name: string
    npsn: string
    level: string
  }
  majorChoice1?: {
    majorName: string
  }
  documents: Document[]
}

export default function VerifikasiDetailPage() {
  const router = useRouter()
  const params = useParams()
  const applicationId = params.id as string

  const [user, setUser] = useState<any>(null)
  const [application, setApplication] = useState<Application | null>(null)
  const [loading, setLoading] = useState(true)
  const [verifying, setVerifying] = useState<string | null>(null)
  const [notes, setNotes] = useState<Record<string, string>>({})

  const fetchApplication = useCallback(async (token: string) => {
    try {
      const response = await fetch(`/api/applications/${applicationId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (response.ok) {
        setApplication(data.data)
      } else {
        alert('Aplikasi tidak ditemukan')
        router.push('/admin-sekolah/verifikasi')
      }
    } catch (error) {
      console.error('Error fetching application:', error)
      alert('Terjadi kesalahan')
      router.push('/admin-sekolah/verifikasi')
    } finally {
      setLoading(false)
    }
  }, [applicationId, router])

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
    fetchApplication(token)
  }, [router, applicationId, fetchApplication])

  const handleVerifyDocument = async (documentId: string, status: 'APPROVED' | 'REJECTED') => {
    const token = localStorage.getItem('accessToken')
    setVerifying(documentId)

    try {
      const response = await fetch(`/api/documents/${documentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          verificationStatus: status,
          verificationNotes: notes[documentId] || '',
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Gagal memverifikasi dokumen')
      }

      alert(`Dokumen berhasil ${status === 'APPROVED' ? 'disetujui' : 'ditolak'}`)
      
      // Refresh application data
      fetchApplication(token!)
      setNotes({ ...notes, [documentId]: '' })
    } catch (error: any) {
      console.error('Verify error:', error)
      alert(error.message || 'Terjadi kesalahan')
    } finally {
      setVerifying(null)
    }
  }

  const handleApproveAll = async () => {
    if (!application) return
    
    const pendingDocs = application.documents.filter(d => d.verificationStatus === 'PENDING')
    
    if (pendingDocs.length === 0) {
      alert('Tidak ada dokumen pending')
      return
    }

    if (!confirm(`Approve ${pendingDocs.length} dokumen?`)) {
      return
    }

    const token = localStorage.getItem('accessToken')

    for (const doc of pendingDocs) {
      try {
        await fetch(`/api/documents/${doc.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            verificationStatus: 'APPROVED',
            verificationNotes: 'Bulk approval',
          }),
        })
      } catch (error) {
        console.error(`Error approving document ${doc.id}:`, error)
      }
    }

    alert('Semua dokumen berhasil diapprove')
    fetchApplication(token!)
  }

  const getDocumentTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      KK: 'Kartu Keluarga',
      KTP: 'KTP Orang Tua',
      AKTA_KELAHIRAN: 'Akta Kelahiran',
      IJAZAH: 'Ijazah',
      RAPORT: 'Raport',
      SURAT_KETERANGAN_LULUS: 'Surat Keterangan Lulus',
      SERTIFIKAT_PRESTASI: 'Sertifikat Prestasi',
      SURAT_KETERANGAN_TIDAK_MAMPU: 'Surat Keterangan Tidak Mampu',
      SURAT_PERPINDAHAN: 'Surat Perpindahan Tugas',
      PAS_FOTO: 'Pas Foto',
      LAINNYA: 'Lainnya',
    }
    return labels[type] || type
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: 'bg-yellow-100 text-yellow-700',
      APPROVED: 'bg-green-100 text-green-700',
      REJECTED: 'bg-red-100 text-red-700',
    }
    return colors[status] || 'bg-gray-100 text-gray-700'
  }

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      PENDING: 'Menunggu Verifikasi',
      APPROVED: 'Disetujui',
      REJECTED: 'Ditolak',
    }
    return labels[status] || status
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

  if (!user || !application) return null

  const father = application.student.parents.find(p => p.parentType === 'AYAH')
  const mother = application.student.parents.find(p => p.parentType === 'IBU')
  const pendingDocs = application.documents.filter(d => d.verificationStatus === 'PENDING')

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Verifikasi Pendaftaran</h1>
              <p className="text-gray-600 mt-2">{application.registrationNumber}</p>
            </div>
            <Link
              href="/admin-sekolah/verifikasi"
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium"
            >
              ← Kembali
            </Link>
          </div>
        </div>

        {/* Bulk Action */}
        {pendingDocs.length > 0 && (
          <div className="bg-blue-50 border-l-4 border-blue-600 p-4 mb-6 rounded-r-lg flex items-center justify-between">
            <div className="flex items-center">
              <svg className="w-6 h-6 text-blue-600 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <div>
                <p className="font-semibold text-blue-800">{pendingDocs.length} dokumen menunggu verifikasi</p>
                <p className="text-sm text-blue-700">Review setiap dokumen atau approve semua sekaligus</p>
              </div>
            </div>
            <button
              onClick={handleApproveAll}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
            >
              ✓ Approve Semua
            </button>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Student Info - Left Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-6">
              <h2 className="font-bold text-gray-900 mb-4">Data Siswa</h2>
              
              <div className="space-y-3 text-sm">
                <div>
                  <div className="text-gray-600">Nama Lengkap</div>
                  <div className="font-semibold text-gray-900">{application.student.user.fullName}</div>
                </div>

                <div>
                  <div className="text-gray-600">NIK</div>
                  <div className="font-semibold text-gray-900">{application.student.nik}</div>
                </div>

                <div>
                  <div className="text-gray-600">NISN</div>
                  <div className="font-semibold text-gray-900">{application.student.nisn}</div>
                </div>

                <div>
                  <div className="text-gray-600">Email</div>
                  <div className="font-semibold text-gray-900">{application.student.user.email}</div>
                </div>

                <div>
                  <div className="text-gray-600">Telepon</div>
                  <div className="font-semibold text-gray-900">{application.student.user.phoneNumber}</div>
                </div>

                <div>
                  <div className="text-gray-600">Tempat, Tanggal Lahir</div>
                  <div className="font-semibold text-gray-900">
                    {application.student.birthPlace}, {new Date(application.student.birthDate).toLocaleDateString('id-ID')}
                  </div>
                </div>

                <div>
                  <div className="text-gray-600">Jenis Kelamin</div>
                  <div className="font-semibold text-gray-900">{application.student.gender}</div>
                </div>

                <div className="pt-3 border-t">
                  <div className="text-gray-600 mb-2">Orang Tua</div>
                  {father && (
                    <div className="mb-2">
                      <div className="text-xs text-gray-500">Ayah</div>
                      <div className="font-medium text-gray-900">{father.fullName}</div>
                      <div className="text-xs text-gray-600">{father.occupation}</div>
                    </div>
                  )}
                  {mother && (
                    <div>
                      <div className="text-xs text-gray-500">Ibu</div>
                      <div className="font-medium text-gray-900">{mother.fullName}</div>
                      <div className="text-xs text-gray-600">{mother.occupation}</div>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t">
                  <div className="text-gray-600 mb-1">Sekolah Pilihan</div>
                  <div className="font-semibold text-gray-900">{application.schoolChoice1.name}</div>
                  <div className="text-xs text-gray-600">{application.schoolChoice1.level} • NPSN: {application.schoolChoice1.npsn}</div>
                  {application.majorChoice1 && (
                    <div className="text-xs text-gray-600 mt-1">Jurusan: {application.majorChoice1.majorName}</div>
                  )}
                </div>

                <div className="pt-3 border-t">
                  <div className="text-gray-600 mb-1">Jalur Pendaftaran</div>
                  <div className="font-semibold text-gray-900">{application.pathway}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Documents - Main Content */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="font-bold text-gray-900 mb-6">Dokumen Persyaratan ({application.documents.length})</h2>

              {application.documents.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <svg className="w-16 h-16 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                  <p className="text-sm">Belum ada dokumen yang diupload</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {application.documents.map((doc) => (
                    <div key={doc.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-semibold text-gray-900">{getDocumentTypeLabel(doc.documentType)}</h3>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(doc.verificationStatus)}`}>
                              {getStatusLabel(doc.verificationStatus)}
                            </span>
                          </div>
                          <div className="text-sm text-gray-600">
                            {doc.fileName} • {(doc.fileSize / 1024).toFixed(1)} KB
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            Diupload: {new Date(doc.createdAt).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </div>
                        </div>
                      </div>

                      {doc.verificationStatus === 'APPROVED' && doc.verifiedAt && (
                        <div className="mb-3 p-2 bg-green-50 rounded text-sm text-green-800">
                          ✓ Disetujui pada {new Date(doc.verifiedAt).toLocaleDateString('id-ID')}
                        </div>
                      )}

                      {doc.verificationStatus === 'REJECTED' && (
                        <div className="mb-3 p-2 bg-red-50 rounded text-sm text-red-800">
                          ✗ Ditolak: {doc.verificationNotes || 'Tidak ada catatan'}
                        </div>
                      )}

                      {/* View Document */}
                      <div className="mb-3">
                        <a
                          href={doc.filePath}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium text-sm"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          <span>Lihat Dokumen</span>
                        </a>
                      </div>

                      {/* Verification Actions */}
                      {doc.verificationStatus === 'PENDING' && (
                        <div className="space-y-3">
                          <textarea
                            placeholder="Catatan verifikasi (opsional)..."
                            value={notes[doc.id] || ''}
                            onChange={(e) => setNotes({ ...notes, [doc.id]: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            rows={2}
                          />
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleVerifyDocument(doc.id, 'APPROVED')}
                              disabled={verifying === doc.id}
                              className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 transition font-medium text-sm"
                            >
                              {verifying === doc.id ? 'Memproses...' : '✓ Setujui'}
                            </button>
                            <button
                              onClick={() => handleVerifyDocument(doc.id, 'REJECTED')}
                              disabled={verifying === doc.id}
                              className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50 transition font-medium text-sm"
                            >
                              {verifying === doc.id ? 'Memproses...' : '✗ Tolak'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
