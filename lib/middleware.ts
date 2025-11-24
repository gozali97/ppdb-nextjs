import { NextRequest, NextResponse } from 'next/server'
import { verifyAccessToken } from './auth'

export interface AuthRequest extends NextRequest {
  user?: {
    userId: string
    email: string
    role: string
  }
}

export function withAuth(handler: Function, allowedRoles?: string[]) {
  return async (request: NextRequest) => {
    try {
      // Get token from Authorization header
      const authHeader = request.headers.get('authorization')
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return NextResponse.json(
          { error: 'Token tidak ditemukan' },
          { status: 401 }
        )
      }

      const token = authHeader.substring(7)
      const payload = verifyAccessToken(token)

      if (!payload) {
        return NextResponse.json(
          { error: 'Token tidak valid atau sudah expired' },
          { status: 401 }
        )
      }

      // Check role if specified
      if (allowedRoles && !allowedRoles.includes(payload.role)) {
        return NextResponse.json(
          { error: 'Anda tidak memiliki akses ke resource ini' },
          { status: 403 }
        )
      }

      // Add user to request
      const authRequest = request as AuthRequest
      authRequest.user = payload

      return handler(authRequest)
    } catch (error) {
      console.error('Auth middleware error:', error)
      return NextResponse.json(
        { error: 'Terjadi kesalahan pada autentikasi' },
        { status: 500 }
      )
    }
  }
}

export function getAuthUser(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }

  const token = authHeader.substring(7)
  return verifyAccessToken(token)
}
