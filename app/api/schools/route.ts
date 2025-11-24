import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/middleware'

// GET /api/schools - Get all schools with optional filters
async function handleGet(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const level = searchParams.get('level')
    const status = searchParams.get('status')
    const search = searchParams.get('search')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')

    const where: any = {
      isActive: true,
    }

    if (level) where.level = level
    if (status) where.status = status
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { npsn: { contains: search } },
      ]
    }

    const [schools, total] = await Promise.all([
      prisma.school.findMany({
        where,
        include: {
          majors: {
            where: { isActive: true },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { name: 'asc' },
      }),
      prisma.school.count({ where }),
    ])

    return NextResponse.json({
      data: schools,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Get schools error:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data sekolah' },
      { status: 500 }
    )
  }
}

// POST /api/schools - Create new school (Super Admin only)
async function handlePost(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      npsn,
      name,
      level,
      status,
      accreditation,
      address,
      kelurahan,
      kecamatan,
      kabupaten,
      provinsi,
      phoneNumber,
      email,
      principalName,
      quotaTotal,
      quotaZonasi,
      quotaPrestasi,
      quotaAfirmasi,
      quotaPerpindahan,
    } = body

    // Validation
    if (!npsn || !name || !level || !status || !address) {
      return NextResponse.json(
        { error: 'NPSN, nama, jenjang, status, dan alamat wajib diisi' },
        { status: 400 }
      )
    }

    // Check if NPSN already exists
    const existingSchool = await prisma.school.findUnique({
      where: { npsn },
    })

    if (existingSchool) {
      return NextResponse.json(
        { error: 'NPSN sudah terdaftar' },
        { status: 409 }
      )
    }

    // Create school
    const school = await prisma.school.create({
      data: {
        npsn,
        name,
        level,
        status,
        accreditation: accreditation || 'BELUM_TERAKREDITASI',
        address,
        kelurahan,
        kecamatan,
        kabupaten,
        provinsi,
        phoneNumber,
        email,
        principalName,
        quotaTotal: quotaTotal || 0,
        quotaZonasi: quotaZonasi || 0,
        quotaPrestasi: quotaPrestasi || 0,
        quotaAfirmasi: quotaAfirmasi || 0,
        quotaPerpindahan: quotaPerpindahan || 0,
      },
    })

    return NextResponse.json(
      {
        message: 'Sekolah berhasil ditambahkan',
        data: school,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create school error:', error)
    return NextResponse.json(
      { error: 'Gagal menambahkan sekolah' },
      { status: 500 }
    )
  }
}

export const GET = handleGet
export const POST = withAuth(handlePost, ['SUPER_ADMIN'])
