'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import NotificationBell from '@/components/notifications/NotificationBell'

interface NavbarProps {
  user: {
    email: string
    role: string
  }
}

export default function Navbar({ user }: NavbarProps) {
  const router = useRouter()

  const handleLogout = () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('user')
    router.push('/login')
  }

  const getRoleName = (role: string) => {
    const roleNames: Record<string, string> = {
      SUPER_ADMIN: 'Super Admin',
      ADMIN_SEKOLAH: 'Admin Sekolah',
      OPERATOR: 'Operator',
      VERIFIKATOR: 'Verifikator',
      SISWA: 'Siswa',
    }
    return roleNames[role] || role
  }

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">P</span>
              </div>
              <span className="font-bold text-gray-900">PPDB Online</span>
            </Link>
            
            <div className="hidden md:flex space-x-4">
              {user.role === 'SISWA' && (
                <>
                  <Link
                    href="/siswa/dashboard"
                    className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/siswa/pendaftaran"
                    className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Pendaftaran
                  </Link>
                  <Link
                    href="/siswa/status"
                    className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Status
                  </Link>
                </>
              )}

              {user.role === 'ADMIN_SEKOLAH' && (
                <>
                  <Link
                    href="/admin-sekolah/dashboard"
                    className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/admin-sekolah/verifikasi"
                    className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Verifikasi
                  </Link>
                  <Link
                    href="/admin-sekolah/seleksi"
                    className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Seleksi
                  </Link>
                  <Link
                    href="/admin-sekolah/aplikasi"
                    className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Aplikasi
                  </Link>
                </>
              )}

              {user.role === 'SUPER_ADMIN' && (
                <>
                  <Link
                    href="/admin/dashboard"
                    className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/admin/schools"
                    className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Sekolah
                  </Link>
                  <Link
                    href="/admin/users"
                    className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Users
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Notification Bell */}
            <NotificationBell />
            
            <div className="text-right hidden md:block">
              <div className="text-sm font-medium text-gray-900">{user.email}</div>
              <div className="text-xs text-gray-500">{getRoleName(user.role)}</div>
            </div>
            
            <button
              onClick={handleLogout}
              className="bg-red-50 text-red-600 hover:bg-red-100 px-4 py-2 rounded-lg text-sm font-medium transition"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
