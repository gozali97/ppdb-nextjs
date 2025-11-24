import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth, AuthRequest } from '@/lib/middleware'

// GET /api/stats/system - Get system-wide statistics
async function handleGet(request: AuthRequest) {
  try {
    const role = request.user?.role

    // Only super admin can access system stats
    if (role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Tidak memiliki akses' },
        { status: 403 }
      )
    }

    // Get all statistics
    const [
      totalUsers,
      totalSchools,
      totalApplications,
      totalStudents,
      totalSelections,
      applicationsByStatus,
      applicationsByPathway,
      recentApplications,
      activeSchools,
    ] = await Promise.all([
      // Total users
      prisma.user.count(),
      
      // Total schools
      prisma.school.count(),
      
      // Total applications
      prisma.application.count(),
      
      // Total students
      prisma.student.count(),
      
      // Total selections
      prisma.selection.count(),
      
      // Applications by status
      prisma.application.groupBy({
        by: ['status'],
        _count: true,
      }),
      
      // Applications by pathway
      prisma.application.groupBy({
        by: ['pathway'],
        _count: true,
      }),
      
      // Recent applications
      prisma.application.findMany({
        take: 10,
        orderBy: { submittedAt: 'desc' },
        where: { status: { not: 'DRAFT' } },
        include: {
          student: {
            include: {
              user: true,
            },
          },
          schoolChoice1: true,
        },
      }),
      
      // Active schools (with applications)
      prisma.school.findMany({
        where: {
          applications: {
            some: {},
          },
        },
        include: {
          _count: {
            select: {
              applications: true,
              selections: true,
            },
          },
        },
        take: 5,
        orderBy: {
          applications: {
            _count: 'desc',
          },
        },
      }),
    ])

    // Format statistics
    const statusStats = applicationsByStatus.reduce((acc, item) => {
      acc[item.status] = item._count
      return acc
    }, {} as Record<string, number>)

    const pathwayStats = applicationsByPathway.reduce((acc, item) => {
      acc[item.pathway] = item._count
      return acc
    }, {} as Record<string, number>)

    return NextResponse.json({
      data: {
        overview: {
          totalUsers,
          totalSchools,
          totalApplications,
          totalStudents,
          totalSelections,
        },
        applicationsByStatus: statusStats,
        applicationsByPathway: pathwayStats,
        recentApplications,
        activeSchools,
      },
    })
  } catch (error) {
    console.error('Get system stats error:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil statistik sistem' },
      { status: 500 }
    )
  }
}

export const GET = withAuth(handleGet, ['SUPER_ADMIN'])
