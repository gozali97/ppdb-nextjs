import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth, AuthRequest } from '@/lib/middleware'
import { hashPassword } from '@/lib/auth'

// GET /api/users - Get all users
async function handleGet(request: AuthRequest) {
  try {
    const role = request.user?.role

    // Only super admin can access users list
    if (role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Tidak memiliki akses' },
        { status: 403 }
      )
    }

    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        createdAt: true,
        student: {
          select: {
            id: true,
            nik: true,
          },
        },
        adminSchool: {
          select: {
            id: true,
            school: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ data: users })
  } catch (error) {
    console.error('Get users error:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data users' },
      { status: 500 }
    )
  }
}

// POST /api/users - Create new user
async function handlePost(request: AuthRequest) {
  try {
    const role = request.user?.role

    // Only super admin can create users
    if (role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Tidak memiliki akses' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { email, password, fullName, role: userRole } = body

    // Validation
    if (!email || !password || !fullName || !userRole) {
      return NextResponse.json(
        { error: 'Email, password, nama lengkap, dan role harus diisi' },
        { status: 400 }
      )
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email sudah terdaftar' },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await hashPassword(password)

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        fullName,
        role: userRole,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        createdAt: true,
      },
    })

    return NextResponse.json({ data: user }, { status: 201 })
  } catch (error) {
    console.error('Create user error:', error)
    return NextResponse.json(
      { error: 'Gagal membuat user' },
      { status: 500 }
    )
  }
}

export const GET = withAuth(handleGet, ['SUPER_ADMIN'])
export const POST = withAuth(handlePost, ['SUPER_ADMIN'])
