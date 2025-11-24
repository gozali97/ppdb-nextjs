import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/middleware'

// GET /api/schools/:id - Get school by ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const school = await prisma.school.findUnique({
      where: { id: params.id },
      include: {
        majors: {
          where: { isActive: true },
        },
      },
    })

    if (!school) {
      return NextResponse.json(
        { error: 'Sekolah tidak ditemukan' },
        { status: 404 }
      )
    }

    return NextResponse.json({ data: school })
  } catch (error) {
    console.error('Get school error:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data sekolah' },
      { status: 500 }
    )
  }
}

// PUT /api/schools/:id - Update school (Super Admin only)
async function handlePut(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()

    const school = await prisma.school.findUnique({
      where: { id: params.id },
    })

    if (!school) {
      return NextResponse.json(
        { error: 'Sekolah tidak ditemukan' },
        { status: 404 }
      )
    }

    const updatedSchool = await prisma.school.update({
      where: { id: params.id },
      data: body,
    })

    return NextResponse.json({
      message: 'Sekolah berhasil diupdate',
      data: updatedSchool,
    })
  } catch (error) {
    console.error('Update school error:', error)
    return NextResponse.json(
      { error: 'Gagal mengupdate sekolah' },
      { status: 500 }
    )
  }
}

// DELETE /api/schools/:id - Soft delete school (Super Admin only)
async function handleDelete(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const school = await prisma.school.findUnique({
      where: { id: params.id },
    })

    if (!school) {
      return NextResponse.json(
        { error: 'Sekolah tidak ditemukan' },
        { status: 404 }
      )
    }

    await prisma.school.update({
      where: { id: params.id },
      data: { isActive: false },
    })

    return NextResponse.json({
      message: 'Sekolah berhasil dihapus',
    })
  } catch (error) {
    console.error('Delete school error:', error)
    return NextResponse.json(
      { error: 'Gagal menghapus sekolah' },
      { status: 500 }
    )
  }
}

export const PUT = withAuth(handlePut, ['SUPER_ADMIN'])
export const DELETE = withAuth(handleDelete, ['SUPER_ADMIN'])
