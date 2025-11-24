'use client'

import { useState } from 'react'

interface Document {
  id: string
  documentType: string
  fileName: string
  filePath: string
  fileSize: number
  mimeType: string
  verificationStatus: string
  createdAt: string
}

interface DocumentListProps {
  documents: Document[]
  onDelete?: (documentId: string) => void
  showActions?: boolean
}

export default function DocumentList({ documents, onDelete, showActions = true }: DocumentListProps) {
  const [deleting, setDeleting] = useState<string | null>(null)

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

  const getDocumentTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      KTP: 'KTP Orang Tua',
      KK: 'Kartu Keluarga',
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

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  const getFileIcon = (mimeType: string) => {
    if (mimeType === 'application/pdf') {
      return (
        <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      )
    }
    return (
      <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    )
  }

  const handleDelete = async (documentId: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus dokumen ini?')) {
      return
    }

    setDeleting(documentId)
    const token = localStorage.getItem('accessToken')

    try {
      const response = await fetch(`/api/documents/${documentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Gagal menghapus dokumen')
      }

      onDelete?.(documentId)
      alert('Dokumen berhasil dihapus')
    } catch (error: any) {
      console.error('Delete error:', error)
      alert(error.message || 'Terjadi kesalahan saat menghapus dokumen')
    } finally {
      setDeleting(null)
    }
  }

  if (documents.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <svg className="w-16 h-16 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
        <p className="text-sm">Belum ada dokumen yang diupload</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {documents.map((doc) => (
        <div key={doc.id} className="flex items-center justify-between p-4 bg-white border rounded-lg hover:shadow-sm transition">
          <div className="flex items-center space-x-4 flex-1">
            {getFileIcon(doc.mimeType)}
            <div className="flex-1 min-w-0">
              <div className="font-medium text-gray-900 mb-1">
                {getDocumentTypeLabel(doc.documentType)}
              </div>
              <div className="text-sm text-gray-500 truncate">{doc.fileName}</div>
              <div className="flex items-center space-x-3 mt-1">
                <span className="text-xs text-gray-400">{formatFileSize(doc.fileSize)}</span>
                <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(doc.verificationStatus)}`}>
                  {getStatusLabel(doc.verificationStatus)}
                </span>
              </div>
            </div>
          </div>

          {showActions && (
            <div className="flex items-center space-x-2 ml-4">
              <a
                href={doc.filePath}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                title="Lihat"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </a>
              {doc.verificationStatus !== 'APPROVED' && (
                <button
                  onClick={() => handleDelete(doc.id)}
                  disabled={deleting === doc.id}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition disabled:opacity-50"
                  title="Hapus"
                >
                  {deleting === doc.id ? (
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
