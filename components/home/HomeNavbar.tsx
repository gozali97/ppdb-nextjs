'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function HomeNavbar() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const token = localStorage.getItem('accessToken')
    setIsLoggedIn(!!token)
  }, [])

  // Prevent hydration mismatch by not rendering until mounted
  if (!mounted) {
    return (
      <nav className="flex items-center space-x-4 opacity-0">
        <div className="w-16 h-6 bg-gray-200 rounded animate-pulse"></div>
        <div className="w-20 h-10 bg-gray-200 rounded-lg animate-pulse"></div>
      </nav>
    )
  }

  return (
    <nav className="flex items-center space-x-4">
      {isLoggedIn ? (
        <Link 
          href="/siswa/dashboard" 
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-medium transition-colors"
        >
          Dashboard
        </Link>
      ) : (
        <>
          <Link href="/login" className="text-gray-600 hover:text-gray-900 font-medium">
            Login
          </Link>
          <Link 
            href="/register" 
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-medium transition-colors"
          >
            Daftar
          </Link>
        </>
      )}
    </nav>
  )
}
