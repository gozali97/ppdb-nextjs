import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth, AuthRequest } from '@/lib/middleware'

// GET /api/me - Get current user profile
async function handleGet(request: AuthRequest) {
  try {
    const userId = request.user?.userId

    if (!userId) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 404 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        role: true,
        phoneNumber: true,
        isActive: true,
        isVerified: true,
        createdAt: true,
        student: {
          select: {
            id: true,
            nik: true,
            nisn: true,
            fullName: true,
            birthPlace: true,
            birthDate: true,
            gender: true,
            religion: true,
            address: true,
            phoneNumber: true,
            photoUrl: true,
          },
        },
      },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 404 }
      )
    }

    return NextResponse.json({ data: user })
  } catch (error) {
    console.error('Get profile error:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data profile' },
      { status: 500 }
    )
  }
}

export const GET = withAuth(handleGet)
