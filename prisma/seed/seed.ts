import { PrismaClient } from '@prisma/client'
import { hashPassword } from '../../lib/auth'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // Create Super Admin
  const superAdminPassword = await hashPassword('Admin123!')
  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@ppdb.com' },
    update: {},
    create: {
      email: 'admin@ppdb.com',
      passwordHash: superAdminPassword,
      role: 'SUPER_ADMIN',
      phoneNumber: '081234567890',
      isActive: true,
      isVerified: true,
    },
  })
  console.log('✅ Super Admin created:', superAdmin.email)

  // Create Schools
  const schools = [
    {
      npsn: '12345001',
      name: 'SMA Negeri 1 Jakarta',
      level: 'SMA',
      status: 'NEGERI',
      accreditation: 'A',
      address: 'Jl. Sudirman No. 1',
      kelurahan: 'Senayan',
      kecamatan: 'Kebayoran Baru',
      kabupaten: 'Jakarta Selatan',
      provinsi: 'DKI Jakarta',
      phoneNumber: '021-5551234',
      email: 'sman1jkt@sekolah.id',
      principalName: 'Dr. Budi Santoso, M.Pd',
      quotaTotal: 360,
      quotaZonasi: 180,
      quotaPrestasi: 108,
      quotaAfirmasi: 54,
      quotaPerpindahan: 18,
    },
    {
      npsn: '12345002',
      name: 'SMA Negeri 2 Jakarta',
      level: 'SMA',
      status: 'NEGERI',
      accreditation: 'A',
      address: 'Jl. Gatot Subroto No. 100',
      kelurahan: 'Kuningan',
      kecamatan: 'Setiabudi',
      kabupaten: 'Jakarta Selatan',
      provinsi: 'DKI Jakarta',
      phoneNumber: '021-5551235',
      email: 'sman2jkt@sekolah.id',
      principalName: 'Prof. Siti Aminah, M.Pd',
      quotaTotal: 320,
      quotaZonasi: 160,
      quotaPrestasi: 96,
      quotaAfirmasi: 48,
      quotaPerpindahan: 16,
    },
    {
      npsn: '12345003',
      name: 'SMK Negeri 1 Jakarta (Teknologi)',
      level: 'SMK',
      status: 'NEGERI',
      accreditation: 'A',
      address: 'Jl. Rasuna Said No. 50',
      kelurahan: 'Menteng Atas',
      kecamatan: 'Setiabudi',
      kabupaten: 'Jakarta Selatan',
      provinsi: 'DKI Jakarta',
      phoneNumber: '021-5551236',
      email: 'smkn1jkt@sekolah.id',
      principalName: 'Ir. Ahmad Dahlan, M.T',
      quotaTotal: 400,
      quotaZonasi: 200,
      quotaPrestasi: 120,
      quotaAfirmasi: 60,
      quotaPerpindahan: 20,
    },
    {
      npsn: '12345004',
      name: 'SMA Swasta Bina Bangsa',
      level: 'SMA',
      status: 'SWASTA',
      accreditation: 'B',
      address: 'Jl. Merdeka No. 123',
      kelurahan: 'Tanah Abang',
      kecamatan: 'Tanah Abang',
      kabupaten: 'Jakarta Pusat',
      provinsi: 'DKI Jakarta',
      phoneNumber: '021-5551237',
      email: 'smabinabangsa@sekolah.id',
      principalName: 'Drs. Eko Prasetyo',
      quotaTotal: 240,
      quotaZonasi: 120,
      quotaPrestasi: 72,
      quotaAfirmasi: 36,
      quotaPerpindahan: 12,
    },
  ]

  for (const schoolData of schools) {
    const school = await prisma.school.upsert({
      where: { npsn: schoolData.npsn },
      update: {},
      create: schoolData,
    })
    console.log('✅ School created:', school.name)

    // Create majors for SMK
    if (school.level === 'SMK') {
      const majors = [
        { majorCode: 'TKJ', majorName: 'Teknik Komputer dan Jaringan', quota: 100 },
        { majorCode: 'RPL', majorName: 'Rekayasa Perangkat Lunak', quota: 100 },
        { majorCode: 'MM', majorName: 'Multimedia', quota: 80 },
        { majorCode: 'TKR', majorName: 'Teknik Kendaraan Ringan', quota: 120 },
      ]

      for (const majorData of majors) {
        await prisma.schoolMajor.create({
          data: {
            ...majorData,
            schoolId: school.id,
          },
        })
      }
      console.log(`   📚 Created ${majors.length} majors for ${school.name}`)
    }

    // Create IPA/IPS for SMA
    if (school.level === 'SMA' && school.status === 'NEGERI') {
      const majors = [
        { majorCode: 'IPA', majorName: 'IPA (Ilmu Pengetahuan Alam)', quota: 180 },
        { majorCode: 'IPS', majorName: 'IPS (Ilmu Pengetahuan Sosial)', quota: 180 },
      ]

      for (const majorData of majors) {
        await prisma.schoolMajor.create({
          data: {
            ...majorData,
            schoolId: school.id,
          },
        })
      }
      console.log(`   📚 Created ${majors.length} majors for ${school.name}`)
    }
  }

  // Create Admin Sekolah for first school
  const adminPassword = await hashPassword('Sekolah123!')
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin.sekolah@ppdb.com' },
    update: {},
    create: {
      email: 'admin.sekolah@ppdb.com',
      passwordHash: adminPassword,
      role: 'ADMIN_SEKOLAH',
      phoneNumber: '081234567891',
      isActive: true,
      isVerified: true,
    },
  })

  const firstSchool = await prisma.school.findFirst()
  if (firstSchool) {
    await prisma.adminSchool.upsert({
      where: { userId: adminUser.id },
      update: {},
      create: {
        userId: adminUser.id,
        schoolId: firstSchool.id,
        position: 'Kepala TU',
      },
    })
    console.log('✅ Admin Sekolah created:', adminUser.email)
  }

  // Create sample student
  const studentPassword = await hashPassword('Siswa123!')
  const studentUser = await prisma.user.upsert({
    where: { email: 'siswa@ppdb.com' },
    update: {},
    create: {
      email: 'siswa@ppdb.com',
      passwordHash: studentPassword,
      role: 'SISWA',
      phoneNumber: '081234567892',
      isActive: true,
      isVerified: true,
    },
  })

  await prisma.student.upsert({
    where: { userId: studentUser.id },
    update: {},
    create: {
      userId: studentUser.id,
      nik: '3171012345670001',
      nisn: '0012345678',
      fullName: 'Ahmad Rizki Pratama',
      birthPlace: 'Jakarta',
      birthDate: new Date('2008-05-15'),
      gender: 'LAKI_LAKI',
      religion: 'Islam',
      nationality: 'Indonesia',
      address: 'Jl. Gatot Subroto No. 25',
      rtRw: '005/002',
      kelurahan: 'Kuningan',
      kecamatan: 'Setiabudi',
      kabupaten: 'Jakarta Selatan',
      provinsi: 'DKI Jakarta',
      postalCode: '12920',
      phoneNumber: '081234567892',
      childOrder: 1,
      totalSiblings: 2,
    },
  })
  console.log('✅ Sample Student created:', studentUser.email)

  // Create Registration Periods
  const currentYear = new Date().getFullYear()
  const periods = [
    {
      academicYear: `${currentYear}/${currentYear + 1}`,
      pathway: 'ZONASI',
      startDate: new Date(`${currentYear}-01-01`),
      endDate: new Date(`${currentYear}-01-15`),
      announcementDate: new Date(`${currentYear}-01-25`),
    },
    {
      academicYear: `${currentYear}/${currentYear + 1}`,
      pathway: 'PRESTASI',
      startDate: new Date(`${currentYear}-01-01`),
      endDate: new Date(`${currentYear}-01-15`),
      announcementDate: new Date(`${currentYear}-01-25`),
    },
    {
      academicYear: `${currentYear}/${currentYear + 1}`,
      pathway: 'AFIRMASI',
      startDate: new Date(`${currentYear}-01-01`),
      endDate: new Date(`${currentYear}-01-15`),
      announcementDate: new Date(`${currentYear}-01-25`),
    },
  ]

  for (const period of periods) {
    await prisma.registrationPeriod.create({
      data: period,
    })
  }
  console.log('✅ Registration Periods created')

  // Create Scoring Weights
  const weights = [
    { pathway: 'ZONASI', weightType: 'DISTANCE', weightValue: 0.7 },
    { pathway: 'ZONASI', weightType: 'GRADE', weightValue: 0.3 },
    { pathway: 'PRESTASI', weightType: 'GRADE', weightValue: 0.6 },
    { pathway: 'PRESTASI', weightType: 'ACHIEVEMENT', weightValue: 0.4 },
    { pathway: 'AFIRMASI', weightType: 'AFIRMASI', weightValue: 0.5 },
    { pathway: 'AFIRMASI', weightType: 'GRADE', weightValue: 0.5 },
  ]

  for (const weight of weights) {
    await prisma.scoringWeight.create({
      data: weight,
    })
  }
  console.log('✅ Scoring Weights created')

  console.log('🎉 Seeding completed!')
  console.log('\n📝 Default Users:')
  console.log('Super Admin: admin@ppdb.com / Admin123!')
  console.log('Admin Sekolah: admin.sekolah@ppdb.com / Sekolah123!')
  console.log('Siswa: siswa@ppdb.com / Siswa123!')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
