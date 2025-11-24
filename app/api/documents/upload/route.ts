import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'
import { prisma } from '@/lib/prisma'
import { withAuth, AuthRequest } from '@/lib/middleware'

// POST /api/documents/upload - Upload document
async function handlePost(request: AuthRequest) {
  try {
    const userId = request.user?.userId

    if (!userId) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 404 }
      )
    }

    // Check if user is student
    const student = await prisma.student.findUnique({
      where: { userId },
    })

    if (!student) {
      return NextResponse.json(
        { error: 'Data siswa tidak ditemukan' },
        { status: 400 }
      )
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    const documentType = formData.get('documentType') as string
    const applicationId = formData.get('applicationId') as string

    if (!file) {
      return NextResponse.json(
        { error: 'File tidak ditemukan' },
        { status: 400 }
      )
    }

    if (!documentType) {
      return NextResponse.json(
        { error: 'Tipe dokumen harus diisi' },
        { status: 400 }
      )
    }

    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Tipe file tidak didukung. Gunakan PDF, JPG, atau PNG' },
        { status: 400 }
      )
    }

    // Validate file size (max 2MB)
    const maxSize = 2 * 1024 * 1024 // 2MB in bytes
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'Ukuran file maksimal 2MB' },
        { status: 400 }
      )
    }

    // Create upload directory if not exists
    const uploadDir = join(process.cwd(), 'public', 'uploads', 'documents')
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true })
    }

    // Generate unique filename
    const timestamp = Date.now()
    const fileExtension = file.name.split('.').pop()
    const fileName = `${student.id}_${documentType}_${timestamp}.${fileExtension}`
    const filePath = join(uploadDir, fileName)

    // Convert file to buffer and save
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    await writeFile(filePath, buffer)

    // Create document record - applicationId is required
    if (!applicationId) {
      return NextResponse.json(
        { error: 'Application ID diperlukan' },
        { status: 400 }
      )
    }

    const document = await prisma.document.create({
      data: {
        applicationId,
        documentType,
        fileName,
        filePath: `/uploads/documents/${fileName}`,
        fileSize: file.size,
        mimeType: file.type,
        verificationStatus: 'PENDING',
      },
    })

    return NextResponse.json(
      {
        message: 'Dokumen berhasil diupload',
        data: document,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Upload document error:', error)
    return NextResponse.json(
      { error: 'Gagal mengupload dokumen' },
      { status: 500 }
    )
  }
}

// GET /api/documents/upload - Get user's documents
async function handleGet(request: AuthRequest) {
  try {
    const userId = request.user?.userId

    if (!userId) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 404 }
      )
    }

    const student = await prisma.student.findUnique({
      where: { userId },
    })

    if (!student) {
      return NextResponse.json({ data: [] })
    }

    const documents = await prisma.document.findMany({
      where: { 
        application: {
          studentId: student.id,
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ data: documents })
  } catch (error) {
    console.error('Get documents error:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data dokumen' },
      { status: 500 }
    )
  }
}

export const POST = withAuth(handlePost, ['SISWA'])
export const GET = withAuth(handleGet, ['SISWA', 'ADMIN_SEKOLAH', 'SUPER_ADMIN'])
