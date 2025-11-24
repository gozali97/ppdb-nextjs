import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth, AuthRequest } from '@/lib/middleware'
import { generateRegistrationNumber } from '@/lib/utils'

// POST /api/applications - Create new application (draft or submit)
async function handlePost(request: AuthRequest) {
  try {
    const userId = request.user?.userId
    const body = await request.json()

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
        { error: 'Data siswa belum lengkap. Silakan lengkapi profil terlebih dahulu.' },
        { status: 400 }
      )
    }

    const {
      academicYear,
      pathway,
      schoolChoice1Id,
      schoolChoice2Id,
      schoolChoice3Id,
      majorChoice1Id,
      status = 'DRAFT',
      // Parents data
      fatherData,
      motherData,
      // Previous school
      previousSchoolNPSN,
      previousSchoolName,
      graduationYear,
      // Achievements
      achievements = [],
    } = body

    // Validation for submitted application
    if (status === 'SUBMITTED') {
      if (!academicYear || !pathway || !schoolChoice1Id) {
        return NextResponse.json(
          { error: 'Data wajib belum lengkap' },
          { status: 400 }
        )
      }
    }

    // Generate registration number
    const year = new Date().getFullYear().toString()
    const lastApplication = await prisma.application.count()
    const registrationNumber = generateRegistrationNumber(year, 'SCH', lastApplication + 1)

    // Create application
    const application = await prisma.application.create({
      data: {
        registrationNumber,
        studentId: student.id,
        academicYear: academicYear || new Date().getFullYear().toString(),
        pathway: pathway || 'ZONASI',
        schoolChoice1Id: schoolChoice1Id || '',
        schoolChoice2Id,
        schoolChoice3Id,
        majorChoice1Id,
        status,
        submittedAt: status === 'SUBMITTED' ? new Date() : null,
      },
    })

    // Create parent records if provided
    if (fatherData) {
      await prisma.parent.create({
        data: {
          studentId: student.id,
          parentType: 'AYAH',
          nik: fatherData.nik,
          fullName: fatherData.name,
          occupation: fatherData.occupation,
          phoneNumber: fatherData.phoneNumber,
        },
      })
    }

    if (motherData) {
      await prisma.parent.create({
        data: {
          studentId: student.id,
          parentType: 'IBU',
          nik: motherData.nik,
          fullName: motherData.name,
          occupation: motherData.occupation,
          phoneNumber: motherData.phoneNumber,
        },
      })
    }

    // Create achievement records if provided
    if (achievements && achievements.length > 0) {
      await Promise.all(
        achievements.map((achievement: any) =>
          prisma.achievement.create({
            data: {
              applicationId: application.id,
              achievementType: achievement.type,
              achievementLevel: achievement.level,
              achievementName: achievement.name,
              achievementRank: achievement.rank,
              organizer: achievement.organizer,
              year: achievement.year,
            },
          })
        )
      )
    }

    return NextResponse.json(
      {
        message: status === 'SUBMITTED' 
          ? 'Pendaftaran berhasil disubmit' 
          : 'Draft berhasil disimpan',
        data: application,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create application error:', error)
    return NextResponse.json(
      { error: 'Gagal menyimpan pendaftaran' },
      { status: 500 }
    )
  }
}

// GET /api/applications - Get user's applications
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

    const applications = await prisma.application.findMany({
      where: { studentId: student.id },
      include: {
        schoolChoice1: {
          select: {
            id: true,
            name: true,
            npsn: true,
            level: true,
            address: true,
          },
        },
        majorChoice1: {
          select: {
            id: true,
            majorName: true,
          },
        },
        documents: {
          select: {
            id: true,
            documentType: true,
            verificationStatus: true,
          },
        },
        scores: true,
        selection: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ data: applications })
  } catch (error) {
    console.error('Get applications error:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data pendaftaran' },
      { status: 500 }
    )
  }
}

export const POST = withAuth(handlePost, ['SISWA'])
export const GET = withAuth(handleGet)
