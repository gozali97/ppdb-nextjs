'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/dashboard/Navbar'
import StatCard from '@/components/dashboard/StatCard'

interface UserData {
  id: string
  email: string
  role: string
  isVerified: boolean
}

export default function SiswaDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('accessToken')
    const userData = localStorage.getItem('user')

    if (!token || !userData) {
      router.push('/login')
      return
    }

    const parsedUser = JSON.parse(userData)
    
    // Check if user is siswa
    if (parsedUser.role !== 'SISWA') {
      router.push('/login')
      return
    }

    setUser(parsedUser)
    setLoading(false)
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Selamat Datang! 👋
          </h1>
          <p className="text-gray-600 mt-2">
            Kelola pendaftaran PPDB Anda dengan mudah
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Status Pendaftaran"
            value="Belum Daftar"
            color="orange"
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            }
            subtitle="Mulai pendaftaran Anda"
          />
          <StatCard
            title="Dokumen"
            value="0/8"
            color="blue"
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            }
            subtitle="Dokumen terverifikasi"
          />
          <StatCard
            title="Sekolah Pilihan"
            value="0"
            color="purple"
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            }
            subtitle="Belum memilih sekolah"
          />
          <StatCard
            title="Status Seleksi"
            value="-"
            color="green"
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            subtitle="Belum ada hasil"
          />
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <Link
              href="/siswa/pendaftaran/new"
              className="flex items-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition group"
            >
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4 group-hover:bg-blue-200 transition">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <div>
                <div className="font-semibold text-gray-900">Daftar Baru</div>
                <div className="text-sm text-gray-500">Mulai pendaftaran PPDB</div>
              </div>
            </Link>

            <Link
              href="/siswa/status"
              className="flex items-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition group"
            >
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mr-4 group-hover:bg-purple-200 transition">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <div>
                <div className="font-semibold text-gray-900">Status Pendaftaran</div>
                <div className="text-sm text-gray-500">Cek status pendaftaran Anda</div>
              </div>
            </Link>

            <Link
              href="/siswa/sekolah"
              className="flex items-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition group"
            >
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4 group-hover:bg-green-200 transition">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <div>
                <div className="font-semibold text-gray-900">Cari Sekolah</div>
                <div className="text-sm text-gray-500">Browse sekolah tersedia</div>
              </div>
            </Link>
          </div>
        </div>

        {/* Timeline PPDB */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Timeline PPDB 2025/2026</h2>
          <div className="space-y-6">
            <div className="flex items-start">
              <div className="flex-shrink-0 w-24 text-sm font-semibold text-gray-600">1-15 Jan</div>
              <div className="flex-1 border-l-4 border-blue-600 pl-6 pb-6">
                <div className="font-semibold text-gray-900 mb-1">Pendaftaran Online</div>
                <p className="text-sm text-gray-600">Periode pendaftaran untuk semua jalur (Zonasi, Prestasi, Afirmasi, Perpindahan)</p>
                <div className="mt-2 inline-block bg-blue-100 text-blue-700 text-xs px-3 py-1 rounded-full">
                  Aktif
                </div>
              </div>
            </div>

            <div className="flex items-start">
              <div className="flex-shrink-0 w-24 text-sm font-semibold text-gray-600">16-20 Jan</div>
              <div className="flex-1 border-l-4 border-gray-300 pl-6 pb-6">
                <div className="font-semibold text-gray-900 mb-1">Verifikasi Dokumen</div>
                <p className="text-sm text-gray-600">Proses verifikasi dokumen oleh admin sekolah</p>
              </div>
            </div>

            <div className="flex items-start">
              <div className="flex-shrink-0 w-24 text-sm font-semibold text-gray-600">25 Jan</div>
              <div className="flex-1 border-l-4 border-gray-300 pl-6 pb-6">
                <div className="font-semibold text-gray-900 mb-1">Pengumuman Hasil</div>
                <p className="text-sm text-gray-600">Publikasi hasil seleksi PPDB</p>
              </div>
            </div>

            <div className="flex items-start">
              <div className="flex-shrink-0 w-24 text-sm font-semibold text-gray-600">26-30 Jan</div>
              <div className="flex-1 border-l-4 border-gray-300 pl-6">
                <div className="font-semibold text-gray-900 mb-1">Daftar Ulang</div>
                <p className="text-sm text-gray-600">Konfirmasi dan daftar ulang di sekolah</p>
              </div>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Notifikasi</h2>
            <Link href="/siswa/notifikasi" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
              Lihat Semua
            </Link>
          </div>
          <div className="text-center py-8 text-gray-500">
            <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <p>Belum ada notifikasi</p>
          </div>
        </div>
      </div>
    </div>
  )
}
