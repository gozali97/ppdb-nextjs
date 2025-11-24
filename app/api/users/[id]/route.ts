import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth, AuthRequest } from '@/lib/middleware'
import { hashPassword } from '@/lib/auth'

// GET /api/users/:id - Get user by ID
async function handleGet(
  request: AuthRequest,
  { params }: { params: { id: string } }
) {
  try {
    const role = request.user?.role

    if (role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Tidak memiliki akses' },
        { status: 403 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { id: params.id },
      select: {
        id: true,
        email: true,
        role: true,
        phoneNumber: true,
        isActive: true,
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
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 404 }
      )
    }

    return NextResponse.json({ data: user })
  } catch (error) {
    console.error('Get user error:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data user' },
      { status: 500 }
    )
  }
}

// PUT /api/users/:id - Update user
async function handlePut(
  request: AuthRequest,
  { params }: { params: { id: string } }
) {
  try {
    const role = request.user?.role

    if (role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Tidak memiliki akses' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { email, password, phoneNumber, role: userRole } = body

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: params.id },
    })

    if (!existingUser) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 404 }
      )
    }

    // Check if email is already used by another user
    if (email && email !== existingUser.email) {
      const emailExists = await prisma.user.findUnique({
        where: { email },
      })

      if (emailExists) {
        return NextResponse.json(
          { error: 'Email sudah digunakan' },
          { status: 400 }
        )
      }
    }

    // Prepare update data
    const updateData: any = {}
    if (email) updateData.email = email
    if (phoneNumber !== undefined) updateData.phoneNumber = phoneNumber
    if (userRole) updateData.role = userRole
    if (password) {
      updateData.passwordHash = await hashPassword(password)
    }

    // Update user
    const user = await prisma.user.update({
      where: { id: params.id },
      data: updateData,
      select: {
        id: true,
        email: true,
        role: true,
        phoneNumber: true,
        createdAt: true,
      },
    })

    return NextResponse.json({ data: user })
  } catch (error) {
    console.error('Update user error:', error)
    return NextResponse.json(
      { error: 'Gagal mengupdate user' },
      { status: 500 }
    )
  }
}

// DELETE /api/users/:id - Delete user
async function handleDelete(
  request: AuthRequest,
  { params }: { params: { id: string } }
) {
  try {
    const role = request.user?.role
    const currentUserId = request.user?.userId

    if (role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Tidak memiliki akses' },
        { status: 403 }
      )
    }

    // Prevent deleting own account
    if (currentUserId === params.id) {
      return NextResponse.json(
        { error: 'Tidak dapat menghapus akun sendiri' },
        { status: 400 }
      )
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: params.id },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 404 }
      )
    }

    // Delete user (cascade will handle related records)
    await prisma.user.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: 'User berhasil dihapus' })
  } catch (error) {
    console.error('Delete user error:', error)
    return NextResponse.json(
      { error: 'Gagal menghapus user' },
      { status: 500 }
    )
  }
}

export const GET = withAuth(handleGet, ['SUPER_ADMIN'])
export const PUT = withAuth(handlePut, ['SUPER_ADMIN'])
export const DELETE = withAuth(handleDelete, ['SUPER_ADMIN'])
