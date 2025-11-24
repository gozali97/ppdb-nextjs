import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth, AuthRequest } from '@/lib/middleware'

// PUT /api/notifications/:id - Mark notification as read
async function handlePut(
  request: AuthRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = request.user?.userId

    if (!userId) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 401 }
      )
    }

    // Check if notification belongs to user
    const notification = await prisma.notification.findUnique({
      where: { id: params.id },
    })

    if (!notification) {
      return NextResponse.json(
        { error: 'Notifikasi tidak ditemukan' },
        { status: 404 }
      )
    }

    if (notification.userId !== userId) {
      return NextResponse.json(
        { error: 'Tidak memiliki akses' },
        { status: 403 }
      )
    }

    // Mark as read
    const updated = await prisma.notification.update({
      where: { id: params.id },
      data: { isRead: true },
    })

    return NextResponse.json({ data: updated })
  } catch (error) {
    console.error('Update notification error:', error)
    return NextResponse.json(
      { error: 'Gagal mengupdate notifikasi' },
      { status: 500 }
    )
  }
}

// DELETE /api/notifications/:id - Delete notification
async function handleDelete(
  request: AuthRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = request.user?.userId

    if (!userId) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 401 }
      )
    }

    // Check if notification belongs to user
    const notification = await prisma.notification.findUnique({
      where: { id: params.id },
    })

    if (!notification) {
      return NextResponse.json(
        { error: 'Notifikasi tidak ditemukan' },
        { status: 404 }
      )
    }

    if (notification.userId !== userId) {
      return NextResponse.json(
        { error: 'Tidak memiliki akses' },
        { status: 403 }
      )
    }

    // Delete notification
    await prisma.notification.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: 'Notifikasi berhasil dihapus' })
  } catch (error) {
    console.error('Delete notification error:', error)
    return NextResponse.json(
      { error: 'Gagal menghapus notifikasi' },
      { status: 500 }
    )
  }
}

export const PUT = withAuth(handlePut)
export const DELETE = withAuth(handleDelete)
