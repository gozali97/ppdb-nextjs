import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth, AuthRequest } from '@/lib/middleware'

// GET /api/applications/:id - Get application by ID
async function handleGet(
  request: AuthRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = request.user?.userId

    const application = await prisma.application.findUnique({
      where: { id: params.id },
      include: {
        student: {
          include: {
            user: {
              select: {
                email: true,
                phoneNumber: true,
              },
            },
            parents: true,
          },
        },
        schoolChoice1: true,
        majorChoice1: true,
        documents: true,
        grades: true,
        achievements: true,
        scores: true,
        selection: true,
      },
    })

    if (!application) {
      return NextResponse.json(
        { error: 'Pendaftaran tidak ditemukan' },
        { status: 404 }
      )
    }

    // Check authorization (only owner or admin can view)
    const role = request.user?.role
    if (role === 'SISWA' && application.student.userId !== userId) {
      return NextResponse.json(
        { error: 'Anda tidak memiliki akses ke data ini' },
        { status: 403 }
      )
    }

    return NextResponse.json({ data: application })
  } catch (error) {
    console.error('Get application error:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data pendaftaran' },
      { status: 500 }
    )
  }
}

// PUT /api/applications/:id - Update application
async function handlePut(
  request: AuthRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = request.user?.userId
    const body = await request.json()

    const application = await prisma.application.findUnique({
      where: { id: params.id },
      include: {
        student: true,
      },
    })

    if (!application) {
      return NextResponse.json(
        { error: 'Pendaftaran tidak ditemukan' },
        { status: 404 }
      )
    }

    // Check authorization
    if (application.student.userId !== userId) {
      return NextResponse.json(
        { error: 'Anda tidak memiliki akses ke data ini' },
        { status: 403 }
      )
    }

    // Cannot update if already submitted (except status change)
    if (application.status === 'SUBMITTED' && body.status !== 'SUBMITTED') {
      return NextResponse.json(
        { error: 'Pendaftaran yang sudah disubmit tidak dapat diubah' },
        { status: 400 }
      )
    }

    const updatedApplication = await prisma.application.update({
      where: { id: params.id },
      data: {
        ...body,
        submittedAt: body.status === 'SUBMITTED' ? new Date() : application.submittedAt,
      },
    })

    return NextResponse.json({
      message: 'Pendaftaran berhasil diupdate',
      data: updatedApplication,
    })
  } catch (error) {
    console.error('Update application error:', error)
    return NextResponse.json(
      { error: 'Gagal mengupdate pendaftaran' },
      { status: 500 }
    )
  }
}

// DELETE /api/applications/:id - Delete application (draft only)
async function handleDelete(
  request: AuthRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = request.user?.userId

    const application = await prisma.application.findUnique({
      where: { id: params.id },
      include: {
        student: true,
      },
    })

    if (!application) {
      return NextResponse.json(
        { error: 'Pendaftaran tidak ditemukan' },
        { status: 404 }
      )
    }

    // Check authorization
    if (application.student.userId !== userId) {
      return NextResponse.json(
        { error: 'Anda tidak memiliki akses ke data ini' },
        { status: 403 }
      )
    }

    // Can only delete draft
    if (application.status !== 'DRAFT') {
      return NextResponse.json(
        { error: 'Hanya draft yang dapat dihapus' },
        { status: 400 }
      )
    }

    await prisma.application.delete({
      where: { id: params.id },
    })

    return NextResponse.json({
      message: 'Draft berhasil dihapus',
    })
  } catch (error) {
    console.error('Delete application error:', error)
    return NextResponse.json(
      { error: 'Gagal menghapus pendaftaran' },
      { status: 500 }
    )
  }
}

export const GET = withAuth(handleGet)
export const PUT = withAuth(handlePut, ['SISWA'])
export const DELETE = withAuth(handleDelete, ['SISWA'])
