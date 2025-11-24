import Link from 'next/link'
import HomeNavbar from '@/components/home/HomeNavbar'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">P</span>
              </div>
              <span className="text-xl font-bold text-gray-900">Sistem PPDB Online</span>
            </div>
            <HomeNavbar />
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Selamat Datang di Sistem PPDB Online
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Platform terpadu untuk Penerimaan Peserta Didik Baru yang mudah, transparan, dan efisien
          </p>
          <div className="flex justify-center space-x-4">
            <Link 
              href="/register" 
              className="bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition"
            >
              Mulai Pendaftaran
            </Link>
            <Link 
              href="/schools" 
              className="bg-white text-blue-600 border-2 border-blue-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-50 transition"
            >
              Lihat Sekolah
            </Link>
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid md:grid-cols-3 gap-8 mt-16">
          <div className="bg-white p-6 rounded-xl shadow-md">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Pendaftaran Mudah</h3>
            <p className="text-gray-600">
              Proses pendaftaran online yang mudah dan cepat dengan panduan lengkap di setiap langkah
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Transparan</h3>
            <p className="text-gray-600">
              Sistem penilaian yang objektif dan transparan dengan tracking status real-time
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Cepat & Efisien</h3>
            <p className="text-gray-600">
              Proses verifikasi dan seleksi otomatis yang cepat dengan notifikasi real-time
            </p>
          </div>
        </div>

        {/* Jalur Pendaftaran */}
        <div className="mt-16">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">
            Jalur Pendaftaran
          </h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-lg shadow text-center">
              <div className="text-blue-600 font-bold text-lg mb-2">Jalur Zonasi</div>
              <p className="text-gray-600 text-sm">Berdasarkan jarak tempat tinggal ke sekolah</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow text-center">
              <div className="text-green-600 font-bold text-lg mb-2">Jalur Prestasi</div>
              <p className="text-gray-600 text-sm">Berdasarkan nilai rapor dan prestasi</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow text-center">
              <div className="text-orange-600 font-bold text-lg mb-2">Jalur Afirmasi</div>
              <p className="text-gray-600 text-sm">Untuk keluarga tidak mampu (KIP/PKH)</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow text-center">
              <div className="text-purple-600 font-bold text-lg mb-2">Perpindahan Tugas</div>
              <p className="text-gray-600 text-sm">Untuk anak yang ikut mutasi orang tua</p>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="mt-16 bg-white p-8 rounded-xl shadow-md">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">
            Timeline PPDB 2025/2026
          </h2>
          <div className="space-y-4">
            <div className="flex items-start space-x-4">
              <div className="w-24 flex-shrink-0 text-sm font-semibold text-gray-600">1-15 Jan</div>
              <div className="flex-1 border-l-4 border-blue-600 pl-4 pb-4">
                <div className="font-semibold text-gray-900">Pendaftaran Online</div>
                <p className="text-gray-600 text-sm">Periode pendaftaran untuk semua jalur</p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="w-24 flex-shrink-0 text-sm font-semibold text-gray-600">16-20 Jan</div>
              <div className="flex-1 border-l-4 border-green-600 pl-4 pb-4">
                <div className="font-semibold text-gray-900">Verifikasi Dokumen</div>
                <p className="text-gray-600 text-sm">Proses verifikasi dokumen oleh admin sekolah</p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="w-24 flex-shrink-0 text-sm font-semibold text-gray-600">25 Jan</div>
              <div className="flex-1 border-l-4 border-purple-600 pl-4 pb-4">
                <div className="font-semibold text-gray-900">Pengumuman Hasil</div>
                <p className="text-gray-600 text-sm">Publikasi hasil seleksi</p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="w-24 flex-shrink-0 text-sm font-semibold text-gray-600">26-30 Jan</div>
              <div className="flex-1 border-l-4 border-orange-600 pl-4">
                <div className="font-semibold text-gray-900">Daftar Ulang</div>
                <p className="text-gray-600 text-sm">Konfirmasi dan daftar ulang di sekolah</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-bold text-lg mb-4">Tentang PPDB</h3>
              <p className="text-gray-400 text-sm">
                Sistem informasi penerimaan peserta didik baru yang transparan, efisien, dan terintegrasi.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-lg mb-4">Link Cepat</h3>
              <ul className="space-y-2 text-sm">
                <li><Link href="/panduan" className="text-gray-400 hover:text-white">Panduan</Link></li>
                <li><Link href="/faq" className="text-gray-400 hover:text-white">FAQ</Link></li>
                <li><Link href="/kontak" className="text-gray-400 hover:text-white">Kontak</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-lg mb-4">Kontak</h3>
              <p className="text-gray-400 text-sm">
                Email: info@ppdb.go.id<br />
                Telepon: (021) 1234-5678<br />
                Senin - Jumat, 08:00 - 16:00 WIB
              </p>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400 text-sm">
            © 2025 Sistem PPDB Online. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}
