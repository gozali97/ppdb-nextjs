# Sistem PPDB Online

Sistem Informasi Penerimaan Peserta Didik Baru (PPDB) Online - Platform terintegrasi untuk mengelola proses penerimaan siswa baru.

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite dengan Prisma ORM
- **Authentication**: JWT (JSON Web Token)
- **Password Hashing**: bcrypt

## Fitur Utama

### Sudah Diimplementasikan ✅

1. **Landing Page Publik**
   - Hero section dengan informasi PPDB
   - Info jalur pendaftaran (Zonasi, Prestasi, Afirmasi, Perpindahan Tugas)
   - Timeline PPDB
   - Footer dengan kontak

2. **Authentication System**
   - Registrasi user baru
   - Login dengan JWT
   - Password hashing dengan bcrypt
   - Email & phone validation

3. **Database Schema (Lengkap)**
   - User management dengan role-based access
   - School dan SchoolMajor
   - Student dan Parent
   - Application (pendaftaran) dengan multi-step
   - Document upload dan verification
   - Grade (nilai rapor) dan Achievement (prestasi)
   - Scoring dan Selection
   - Payment integration ready
   - Notification system
   - Audit logging

4. **Scoring Algorithm**
   - Perhitungan skor Jalur Zonasi (jarak + nilai)
   - Perhitungan skor Jalur Prestasi (nilai + prestasi)
   - Perhitungan skor Jalur Afirmasi (kelayakan + nilai)
   - Ranking dengan tie-breaker

### Dalam Pengembangan 🚧

5. **Dashboard untuk setiap Role**
   - Super Admin Dashboard
   - Admin Sekolah Dashboard
   - Siswa Dashboard

6. **Modul Manajemen Sekolah**
   - CRUD sekolah, jurusan, kuota
   - Konfigurasi periode dan jalur

7. **Form Pendaftaran Multi-Step**
   - Data pribadi siswa
   - Alamat dan domisili
   - Data orang tua/wali
   - Sekolah asal dan nilai
   - Prestasi
   - Pilihan sekolah
   - Upload dokumen

8. **Verifikasi Dokumen**
   - Queue verifikasi untuk admin
   - Approve/Reject dokumen
   - Notifikasi ke pendaftar

9. **Sistem Seleksi**
   - Seleksi otomatis berdasarkan ranking
   - Generate waiting list
   - Pengumuman hasil

10. **Reporting & Analytics**
    - Dashboard metrics
    - Export PDF/Excel/CSV
    - Custom report builder

## Prerequisites

- Node.js 18+ atau 20+
- npm atau yarn

## Installation

1. **Clone atau extract project**

2. **Install dependencies**
```bash
npm install
```

3. **Setup environment variables**
```bash
# Copy .env.example ke .env
cp .env.example .env
```

4. **Setup database**
```bash
# Generate Prisma Client
npx prisma generate

# Run migration
npx prisma migrate dev --name init

# (Optional) Seed database
npx prisma db seed
```

5. **Run development server**
```bash
npm run dev
```

6. **Open browser**
```
http://localhost:3000
```

## Database Commands

```bash
# Generate Prisma Client (setelah edit schema)
npx prisma generate

# Create migration
npx prisma migrate dev --name migration_name

# Reset database (HATI-HATI: menghapus semua data)
npx prisma migrate reset

# Open Prisma Studio (GUI untuk database)
npx prisma studio
```

## Project Structure

```
ppdb-system/
├── app/
│   ├── (auth)/          # Authentication pages (login, register)
│   ├── (dashboard)/     # Dashboard pages per role
│   ├── api/            # API routes
│   │   └── auth/       # Authentication endpoints
│   ├── globals.css     # Global styles
│   ├── layout.tsx      # Root layout
│   └── page.tsx        # Landing page
├── components/         # Reusable components
├── lib/
│   ├── prisma.ts      # Prisma client
│   ├── auth.ts        # Authentication utilities
│   ├── utils.ts       # General utilities
│   └── scoring.ts     # Scoring algorithms
├── prisma/
│   └── schema.prisma  # Database schema
├── .env               # Environment variables
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Coming Soon
- Schools management
- Applications (pendaftaran)
- Document verification
- Selection process
- Notifications
- Reports

## Default Users (After Seeding)

**Super Admin**
- Email: admin@ppdb.com
- Password: Admin123!

**Admin Sekolah**
- Email: admin.sekolah@ppdb.com
- Password: Sekolah123!

**Siswa**
- Email: siswa@ppdb.com
- Password: Siswa123!

## Development Notes

### Database
- Menggunakan SQLite untuk development (file: `prisma/dev.db`)
- Untuk production, bisa diganti ke PostgreSQL/MySQL dengan mengubah `datasource` di `schema.prisma`

### Authentication
- Access Token: 15 menit expiry
- Refresh Token: 7 hari expiry (HTTP-only cookie)
- Password requirement: minimal 8 karakter

### File Upload
- Max file size: 5MB (configurable di .env)
- Supported formats: PDF, JPG, PNG
- Upload directory: `./uploads` (configurable di .env)

## Contributing

Untuk berkontribusi pada project ini:
1. Create feature branch
2. Implement feature dengan test
3. Submit pull request

## License

© 2025 Sistem PPDB Online. All rights reserved.

## Support

Untuk bantuan dan pertanyaan:
- Email: support@ppdb.com
- Documentation: `/docs` (coming soon)
