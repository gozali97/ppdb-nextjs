# Testing Guide - Sistem PPDB Online

## 🚀 Quick Start Testing

### 1. Start Development Server
```bash
cd ppdb-system
npm run dev
```
Server akan berjalan di: **http://localhost:3001**

### 2. Test Users (Already Seeded)

#### Super Admin
- **Email**: `admin@ppdb.com`
- **Password**: `Admin123!`
- **Access**: Full system access, school management, reports
- **Dashboard**: `/admin/dashboard` (coming soon)

#### Admin Sekolah
- **Email**: `admin.sekolah@ppdb.com`
- **Password**: `Sekolah123!`
- **School**: SMA Negeri 1 Jakarta
- **Access**: Verification, school applications, reports
- **Dashboard**: `/admin-sekolah/dashboard` (coming soon)

#### Sample Student
- **Email**: `siswa@ppdb.com`
- **Password**: `Siswa123!`
- **Profile**: Ahmad Rizki Pratama (complete data)
- **Access**: Application form, document upload, status tracking
- **Dashboard**: `/siswa/dashboard`

---

## 📋 Test Scenarios

### Scenario 1: New User Registration
1. Go to: http://localhost:3001/register
2. Fill form:
   - Full Name: `Test User`
   - Email: `test@example.com`
   - Phone: `081234567899`
   - Password: `Test123!`
   - Confirm Password: `Test123!`
3. Click "Daftar"
4. **Expected**: Success message, redirect to login after 3 seconds

### Scenario 2: Login as Student
1. Go to: http://localhost:3001/login
2. Enter credentials:
   - Email: `siswa@ppdb.com`
   - Password: `Siswa123!`
3. Click "Masuk"
4. **Expected**: Redirect to `/siswa/dashboard`

### Scenario 3: Browse Schools
1. Login as student
2. Click "Cari Sekolah" or go to `/siswa/sekolah`
3. Test filters:
   - Search: "Negeri"
   - Jenjang: "SMA"
   - Status: "NEGERI"
4. Click "Cari Sekolah"
5. **Expected**: 
   - Show 2 results (SMA Negeri 1 & 2)
   - Display school details, quota, majors
   - Akreditasi badge (green for A)

### Scenario 4: Create Application (Multi-Step Form)
1. Login as student
2. Go to dashboard, click "Daftar Baru"
3. **Step 1 - Data Pribadi**:
   - NIK: `3171012345670002`
   - NISN: `0012345679`
   - Fill all required fields
   - Click "Selanjutnya"
4. **Step 2 - Alamat**:
   - Address: `Jl. Test No. 123`
   - RT/RW: `001/002`
   - Kelurahan: `Test`
   - Kecamatan: `Test`
   - Kabupaten: `Jakarta Selatan`
   - Provinsi: `DKI Jakarta`
   - Click "Selanjutnya"
5. **Step 3 - Data Orang Tua**:
   - Father Name: `Budi Santoso`
   - Father NIK: `3171011111110001`
   - Father Occupation: `PNS`
   - Mother Name: `Siti Aminah`
   - Mother NIK: `3171012222220001`
   - Mother Occupation: `Guru`
   - Click "Selanjutnya"
6. **Step 4 - Sekolah Asal**:
   - NPSN: `12340001` (optional)
   - School Name: `SMP Negeri 1 Jakarta`
   - Graduation Year: `2024`
   - Click "Selanjutnya"
7. Test "Simpan Draft" button at any step
8. **Expected**: 
   - Data auto-saved to localStorage
   - Progress indicator updates
   - Can navigate back/forward
   - Draft saved message

---

## 🔌 API Testing (Using Postman/Thunder Client)

### Authentication

#### Register
```http
POST http://localhost:3001/api/auth/register
Content-Type: application/json

{
  "email": "newuser@test.com",
  "password": "Test123!",
  "phoneNumber": "081234567898",
  "fullName": "New Test User"
}
```

#### Login
```http
POST http://localhost:3001/api/auth/login
Content-Type: application/json

{
  "email": "siswa@ppdb.com",
  "password": "Siswa123!"
}
```
**Response**: Copy the `accessToken`

### Schools API

#### Get All Schools
```http
GET http://localhost:3001/api/schools
```

#### Filter Schools
```http
GET http://localhost:3001/api/schools?level=SMA&status=NEGERI&search=Jakarta
```

#### Get School Detail
```http
GET http://localhost:3001/api/schools/{school_id}
```

#### Create School (Super Admin only)
```http
POST http://localhost:3001/api/schools
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "npsn": "12345099",
  "name": "SMA Test School",
  "level": "SMA",
  "status": "NEGERI",
  "accreditation": "A",
  "address": "Jl. Test No. 1",
  "kelurahan": "Test",
  "kecamatan": "Test",
  "kabupaten": "Jakarta",
  "provinsi": "DKI Jakarta",
  "phoneNumber": "021-1234567",
  "quotaTotal": 300
}
```

### Applications API

#### Get User Applications
```http
GET http://localhost:3001/api/applications
Authorization: Bearer {access_token}
```

#### Create Application (Draft)
```http
POST http://localhost:3001/api/applications
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "academicYear": "2025/2026",
  "pathway": "ZONASI",
  "schoolChoice1Id": "{school_id}",
  "status": "DRAFT",
  "fatherData": {
    "name": "Budi Santoso",
    "nik": "3171011111110001",
    "occupation": "PNS"
  },
  "motherData": {
    "name": "Siti Aminah",
    "nik": "3171012222220001",
    "occupation": "Guru"
  },
  "previousSchoolNPSN": "12340001",
  "previousSchoolName": "SMP Negeri 1 Jakarta",
  "graduationYear": "2024"
}
```

#### Get Application Detail
```http
GET http://localhost:3001/api/applications/{application_id}
Authorization: Bearer {access_token}
```

#### Update Application
```http
PUT http://localhost:3001/api/applications/{application_id}
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "schoolChoice2Id": "{school_id}",
  "notes": "Updated notes"
}
```

### User Profile

#### Get Current User
```http
GET http://localhost:3001/api/me
Authorization: Bearer {access_token}
```

---

## 🧪 Database Testing

### View Data in Prisma Studio
```bash
cd ppdb-system
npx prisma studio
```
**Opens**: http://localhost:5555

**Available Tables**:
- User (3 users seeded)
- Student (1 student seeded)
- School (4 schools seeded)
- SchoolMajor (8 majors seeded)
- AdminSchool (1 admin seeded)
- RegistrationPeriod (3 periods seeded)
- ScoringWeight (6 weights seeded)

### Reset Database (if needed)
```bash
npx prisma migrate reset
npm run seed
```
**Warning**: This will delete ALL data!

---

## ✅ Test Checklist

### Authentication
- [ ] Register new user
- [ ] Login dengan credentials yang benar
- [ ] Login dengan credentials salah (should fail)
- [ ] Email validation
- [ ] Password strength validation
- [ ] Logout functionality

### Dashboard
- [ ] Siswa dashboard loads correctly
- [ ] Stat cards display data
- [ ] Quick actions clickable
- [ ] Timeline displays correctly
- [ ] Responsive on mobile

### Schools
- [ ] List schools loads
- [ ] Search functionality
- [ ] Filter by level
- [ ] Filter by status
- [ ] School detail displays majors
- [ ] Pagination works

### Application Form
- [ ] Step 1 - All fields work
- [ ] Step 2 - Address fields work
- [ ] Step 3 - Parent data fields work
- [ ] Step 4 - School data fields work
- [ ] Auto-save works
- [ ] Draft save button works
- [ ] Navigation (Previous/Next) works
- [ ] Progress indicator updates
- [ ] Data persists in localStorage

### API
- [ ] All endpoints return 200/201 for valid requests
- [ ] Authentication required for protected routes
- [ ] Authorization checked (owner only)
- [ ] Validation errors return 400
- [ ] Not found returns 404
- [ ] Server errors return 500

---

## 🐛 Known Issues / Limitations

### Current Limitations
1. Steps 5-8 of application form belum implemented
2. Document upload belum available
3. Admin dashboards belum ada
4. Email notification belum aktif
5. Payment integration belum ada
6. Google Maps integration belum ada

### Workarounds
- Use Prisma Studio untuk manual data manipulation
- Test API endpoints directly untuk features yang belum ada UI
- Mock data di localStorage untuk testing form persistence

---

## 📞 Support

Jika menemukan bug atau issue:
1. Check console untuk error messages
2. Check network tab untuk API failures
3. Verify user credentials dan tokens
4. Clear localStorage jika form behavior aneh
5. Reset database jika data corrupted

---

## 🎯 Next Testing Phase

After steps 5-8 implemented:
- [ ] Complete application submission
- [ ] Document upload
- [ ] Verification workflow
- [ ] Selection process
- [ ] Admin approval flow
- [ ] Email notifications
