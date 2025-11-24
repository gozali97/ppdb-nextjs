import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth, AuthRequest } from '@/lib/middleware'
import { 
  calculateZonasiScore,
  calculatePrestasiScore,
  calculateAfirmasiScore,
  calculatePerpindahanScore 
} from '@/lib/scoring'

// POST /api/selection/run - Run selection process
async function handlePost(request: AuthRequest) {
  try {
    const role = request.user?.role

    // Only admin can run selection
    if (role !== 'ADMIN_SEKOLAH' && role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Tidak memiliki akses' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { schoolId, academicYear } = body

    if (!schoolId || !academicYear) {
      return NextResponse.json(
        { error: 'School ID dan Academic Year harus diisi' },
        { status: 400 }
      )
    }

    // Get school with majors and quota
    const school = await prisma.school.findUnique({
      where: { id: schoolId },
      include: {
        majors: true,
      },
    })

    if (!school) {
      return NextResponse.json(
        { error: 'Sekolah tidak ditemukan' },
        { status: 404 }
      )
    }

    // Get all verified applications for this school
    const applications = await prisma.application.findMany({
      where: {
        schoolChoice1Id: schoolId,
        academicYear,
        status: 'VERIFIED',
      },
      include: {
        student: {
          include: {
            user: true,
            achievements: true,
            grades: true,
          },
        },
        schoolChoice1: true,
        majorChoice1: true,
      },
    })

    if (applications.length === 0) {
      return NextResponse.json(
        { error: 'Tidak ada aplikasi yang terverifikasi' },
        { status: 400 }
      )
    }

    // Get scoring weights (atau default jika tidak ada)
    const weights = await prisma.scoringWeight.findFirst({
      where: { schoolId, isActive: true },
    })

    const defaultWeights = {
      zonasiDistance: 70,
      zonasiGrade: 30,
      prestasiGrade: 60,
      prestasiAchievement: 40,
      afirmasiScore: 50,
      afirmasiGrade: 50,
      perpindahanGrade: 100,
    }

    const scoreWeights = weights || defaultWeights

    // Calculate scores for each application
    const scoredApplications = applications.map((app) => {
      let totalScore = 0

      // Calculate based on pathway
      switch (app.pathway) {
        case 'ZONASI':
          totalScore = calculateZonasiScore(
            {
              distance: 5, // TODO: Calculate actual distance from student address
              averageGrade: app.student.grades[0]?.semester5Average || 0,
            },
            {
              distanceWeight: scoreWeights.zonasiDistance,
              gradeWeight: scoreWeights.zonasiGrade,
            }
          )
          break

        case 'PRESTASI':
          totalScore = calculatePrestasiScore(
            {
              averageGrade: app.student.grades[0]?.semester5Average || 0,
              achievements: app.student.achievements.map(a => ({
                level: a.achievementLevel,
                rank: parseInt(a.rank) || 0,
              })),
            },
            {
              gradeWeight: scoreWeights.prestasiGrade,
              achievementWeight: scoreWeights.prestasiAchievement,
            }
          )
          break

        case 'AFIRMASI':
          totalScore = calculateAfirmasiScore(
            {
              hasKIP: true, // TODO: Check from documents
              averageGrade: app.student.grades[0]?.semester5Average || 0,
            },
            {
              kipWeight: scoreWeights.afirmasiScore,
              gradeWeight: scoreWeights.afirmasiGrade,
            }
          )
          break

        case 'PERPINDAHAN_TUGAS':
          totalScore = calculatePerpindahanScore({
            averageGrade: app.student.grades[0]?.semester5Average || 0,
          })
          break
      }

      return {
        applicationId: app.id,
        studentId: app.studentId,
        totalScore,
        pathway: app.pathway,
        majorChoiceId: app.majorChoice1Id,
      }
    })

    // Sort by score (highest first)
    scoredApplications.sort((a, b) => b.totalScore - a.totalScore)

    // Assign rank
    scoredApplications.forEach((app, index) => {
      app['rankInSchool'] = index + 1
    })

    // Save scores to database
    const scoreRecords = await Promise.all(
      scoredApplications.map((scored) =>
        prisma.score.upsert({
          where: {
            applicationId: scored.applicationId,
          },
          create: {
            applicationId: scored.applicationId,
            totalScore: scored.totalScore,
            rankInSchool: scored['rankInSchool'],
            calculatedAt: new Date(),
          },
          update: {
            totalScore: scored.totalScore,
            rankInSchool: scored['rankInSchool'],
            calculatedAt: new Date(),
          },
        })
      )
    )

    // Assign students to school based on quota
    const quota = school.quotaTotal
    const selectedApplications = scoredApplications.slice(0, quota)
    const waitingList = scoredApplications.slice(quota, quota + 10) // Next 10 as waiting list
    const notSelected = scoredApplications.slice(quota + 10)

    // Create selection records
    const selectionRecords = await Promise.all([
      // Selected students
      ...selectedApplications.map((app) =>
        prisma.selection.upsert({
          where: {
            applicationId: app.applicationId,
          },
          create: {
            applicationId: app.applicationId,
            schoolId: schoolId,
            majorId: app.majorChoiceId || undefined,
            selectionResult: 'ACCEPTED',
            announcedAt: new Date(),
          },
          update: {
            selectionResult: 'ACCEPTED',
            announcedAt: new Date(),
          },
        })
      ),
      // Waiting list
      ...waitingList.map((app) =>
        prisma.selection.upsert({
          where: {
            applicationId: app.applicationId,
          },
          create: {
            applicationId: app.applicationId,
            schoolId: schoolId,
            majorId: app.majorChoiceId || undefined,
            selectionResult: 'WAITING_LIST',
            announcedAt: new Date(),
          },
          update: {
            selectionResult: 'WAITING_LIST',
            announcedAt: new Date(),
          },
        })
      ),
      // Not selected
      ...notSelected.map((app) =>
        prisma.selection.upsert({
          where: {
            applicationId: app.applicationId,
          },
          create: {
            applicationId: app.applicationId,
            schoolId: schoolId,
            majorId: app.majorChoiceId || undefined,
            selectionResult: 'NOT_SELECTED',
            announcedAt: new Date(),
          },
          update: {
            selectionResult: 'NOT_SELECTED',
            announcedAt: new Date(),
          },
        })
      ),
    ])

    // Update application status
    await Promise.all([
      ...selectedApplications.map((app) =>
        prisma.application.update({
          where: { id: app.applicationId },
          data: { status: 'SELECTED' },
        })
      ),
      ...notSelected.map((app) =>
        prisma.application.update({
          where: { id: app.applicationId },
          data: { status: 'NOT_SELECTED' },
        })
      ),
    ])

    return NextResponse.json({
      message: 'Selection process berhasil dijalankan',
      data: {
        totalApplications: applications.length,
        selected: selectedApplications.length,
        waitingList: waitingList.length,
        notSelected: notSelected.length,
        scores: scoreRecords.length,
        selections: selectionRecords.length,
      },
    })
  } catch (error) {
    console.error('Run selection error:', error)
    return NextResponse.json(
      { error: 'Gagal menjalankan selection process' },
      { status: 500 }
    )
  }
}

// GET /api/selection/run - Get selection status
async function handleGet(request: AuthRequest) {
  try {
    const role = request.user?.role

    if (role !== 'ADMIN_SEKOLAH' && role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Tidak memiliki akses' },
        { status: 403 }
      )
    }

    // Get selection statistics
    const totalSelections = await prisma.selection.count()
    const accepted = await prisma.selection.count({
      where: { selectionResult: 'ACCEPTED' },
    })
    const waitingList = await prisma.selection.count({
      where: { selectionResult: 'WAITING_LIST' },
    })
    const notSelected = await prisma.selection.count({
      where: { selectionResult: 'NOT_SELECTED' },
    })

    // Get recent selections
    const recentSelections = await prisma.selection.findMany({
      take: 10,
      orderBy: { announcedAt: 'desc' },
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
        school: true,
      },
    })

    return NextResponse.json({
      data: {
        statistics: {
          total: totalSelections,
          accepted,
          waitingList,
          notSelected,
        },
        recentSelections,
      },
    })
  } catch (error) {
    console.error('Get selection status error:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data selection' },
      { status: 500 }
    )
  }
}

export const POST = withAuth(handlePost, ['ADMIN_SEKOLAH', 'SUPER_ADMIN'])
export const GET = withAuth(handleGet, ['ADMIN_SEKOLAH', 'SUPER_ADMIN'])
