import { NextRequest, NextResponse } from 'next/server'
import { unlink } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'
import { prisma } from '@/lib/prisma'
import { withAuth, AuthRequest } from '@/lib/middleware'

// GET /api/documents/:id - Get document detail
async function handleGet(
  request: AuthRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = request.user?.userId
    const role = request.user?.role
    const documentId = params.id

    if (!userId) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 404 }
      )
    }

    const document = await prisma.document.findUnique({
      where: { id: documentId },
      include: {
        application: {
          include: {
            student: {
              include: {
                user: true,
              },
            },
          },
        },
      },
    })

    if (!document) {
      return NextResponse.json(
        { error: 'Dokumen tidak ditemukan' },
        { status: 404 }
      )
    }

    // Authorization: only owner or admin can view
    if (role === 'SISWA' && document.application.student.userId !== userId) {
      return NextResponse.json(
        { error: 'Tidak memiliki akses' },
        { status: 403 }
      )
    }

    return NextResponse.json({ data: document })
  } catch (error) {
    console.error('Get document error:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data dokumen' },
      { status: 500 }
    )
  }
}

// DELETE /api/documents/:id - Delete document
async function handleDelete(
  request: AuthRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = request.user?.userId
    const role = request.user?.role
    const documentId = params.id

    if (!userId) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 404 }
      )
    }

    const document = await prisma.document.findUnique({
      where: { id: documentId },
      include: {
        application: {
          include: {
            student: {
              include: {
                user: true,
              },
            },
          },
        },
      },
    })

    if (!document) {
      return NextResponse.json(
        { error: 'Dokumen tidak ditemukan' },
        { status: 404 }
      )
    }

    // Authorization: only owner can delete
    if (document.application.student.userId !== userId) {
      return NextResponse.json(
        { error: 'Tidak memiliki akses' },
        { status: 403 }
      )
    }

    // Cannot delete verified documents
    if (document.verificationStatus === 'APPROVED') {
      return NextResponse.json(
        { error: 'Dokumen yang sudah diverifikasi tidak dapat dihapus' },
        { status: 400 }
      )
    }

    // Delete file from filesystem
    const filePath = join(process.cwd(), 'public', document.filePath)
    if (existsSync(filePath)) {
      await unlink(filePath)
    }

    // Delete database record
    await prisma.document.delete({
      where: { id: documentId },
    })

    return NextResponse.json({
      message: 'Dokumen berhasil dihapus',
    })
  } catch (error) {
    console.error('Delete document error:', error)
    return NextResponse.json(
      { error: 'Gagal menghapus dokumen' },
      { status: 500 }
    )
  }
}

// PUT /api/documents/:id - Verify document (Admin only)
async function handlePut(
  request: AuthRequest,
  { params }: { params: { id: string } }
) {
  try {
    const role = request.user?.role
    const documentId = params.id

    // Only admin can verify
    if (role !== 'ADMIN_SEKOLAH' && role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Tidak memiliki akses' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { verificationStatus, verificationNotes } = body

    if (!verificationStatus || !['APPROVED', 'REJECTED'].includes(verificationStatus)) {
      return NextResponse.json(
        { error: 'Status verifikasi tidak valid' },
        { status: 400 }
      )
    }

    const document = await prisma.document.update({
      where: { id: documentId },
      data: {
        verificationStatus,
        notes: verificationNotes,
        verifiedAt: new Date(),
      },
    })

    return NextResponse.json({
      message: 'Verifikasi dokumen berhasil',
      data: document,
    })
  } catch (error) {
    console.error('Verify document error:', error)
    return NextResponse.json(
      { error: 'Gagal memverifikasi dokumen' },
      { status: 500 }
    )
  }
}

export const GET = withAuth(handleGet)
export const DELETE = withAuth(handleDelete, ['SISWA'])
export const PUT = withAuth(handlePut, ['ADMIN_SEKOLAH', 'SUPER_ADMIN'])
