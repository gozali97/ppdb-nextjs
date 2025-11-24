'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/dashboard/Navbar'
import FormWizard from '@/components/forms/FormWizard'
import FileUpload from '@/components/forms/FileUpload'
import DocumentList from '@/components/forms/DocumentList'

const FORM_STEPS = [
  { id: 1, title: 'Data Pribadi', description: 'Informasi dasar siswa' },
  { id: 2, title: 'Alamat', description: 'Domisili dan kontak' },
  { id: 3, title: 'Data Orang Tua', description: 'Informasi wali' },
  { id: 4, title: 'Sekolah Asal', description: 'Riwayat pendidikan' },
  { id: 5, title: 'Prestasi', description: 'Penghargaan (opsional)' },
  { id: 6, title: 'Pilihan Sekolah', description: 'Sekolah tujuan' },
  { id: 7, title: 'Dokumen', description: 'Upload berkas' },
  { id: 8, title: 'Review', description: 'Periksa & submit' },
]

interface FormData {
  // Step 1: Data Pribadi
  nik: string
  nisn: string
  fullName: string
  birthPlace: string
  birthDate: string
  gender: string
  religion: string
  nationality: string
  phoneNumber: string
  childOrder: string
  totalSiblings: string

  // Step 2: Alamat
  address: string
  rtRw: string
  kelurahan: string
  kecamatan: string
  kabupaten: string
  provinsi: string
  postalCode: string

  // Step 3: Data Orang Tua (simplified for now)
  fatherName: string
  fatherNIK: string
  fatherOccupation: string
  motherName: string
  motherNIK: string
  motherOccupation: string

  // Step 4: Sekolah Asal
  previousSchoolNPSN: string
  previousSchoolName: string
  graduationYear: string

  // Step 5: Prestasi
  achievements: Array<{
    id: string
    achievementType: string
    achievementLevel: string
    achievementRank: string
    achievementName: string
    organizer: string
    year: string
  }>

  // Step 6: Pilihan Sekolah
  pathway: string
  schoolChoice1: string
  schoolChoice2: string
  schoolChoice3: string
  majorChoice1: string

  // Step 7: Documents (will handle separately)
  documentsUploaded: boolean

  // Step 8: Review
  agreeToTerms: boolean
}

export default function NewApplicationPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState<FormData>({
    nik: '',
    nisn: '',
    fullName: '',
    birthPlace: '',
    birthDate: '',
    gender: '',
    religion: '',
    nationality: 'Indonesia',
    phoneNumber: '',
    childOrder: '',
    totalSiblings: '',
    address: '',
    rtRw: '',
    kelurahan: '',
    kecamatan: '',
    kabupaten: '',
    provinsi: '',
    postalCode: '',
    fatherName: '',
    fatherNIK: '',
    fatherOccupation: '',
    motherName: '',
    motherNIK: '',
    motherOccupation: '',
    previousSchoolNPSN: '',
    previousSchoolName: '',
    graduationYear: '',
    achievements: [],
    pathway: '',
    schoolChoice1: '',
    schoolChoice2: '',
    schoolChoice3: '',
    majorChoice1: '',
    documentsUploaded: false,
    agreeToTerms: false,
  })
  const [schools, setSchools] = useState<any[]>([])
  const [selectedSchool1, setSelectedSchool1] = useState<any>(null)
  const [documents, setDocuments] = useState<any[]>([])
  const [loadingDocuments, setLoadingDocuments] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    const userData = localStorage.getItem('user')

    if (!token || !userData) {
      router.push('/login')
      return
    }

    setUser(JSON.parse(userData))

    // Load draft if exists
    const savedDraft = localStorage.getItem('applicationDraft')
    if (savedDraft) {
      setFormData(JSON.parse(savedDraft))
    }

    // Load schools for step 6
    fetchSchools()
    // Load documents
    fetchDocuments(token)
  }, [router])

  const fetchSchools = async () => {
    try {
      const response = await fetch('/api/schools?limit=100')
      const data = await response.json()
      if (response.ok) {
        setSchools(data.data)
      }
    } catch (error) {
      console.error('Error fetching schools:', error)
    }
  }

  const fetchDocuments = async (token: string) => {
    setLoadingDocuments(true)
    try {
      const response = await fetch('/api/documents/upload', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      const data = await response.json()
      if (response.ok) {
        setDocuments(data.data)
      }
    } catch (error) {
      console.error('Error fetching documents:', error)
    } finally {
      setLoadingDocuments(false)
    }
  }

  const handleDocumentUploadSuccess = (document: any) => {
    setDocuments([document, ...documents])
    alert('Dokumen berhasil diupload!')
  }

  const handleDocumentDelete = (documentId: string) => {
    setDocuments(documents.filter(doc => doc.id !== documentId))
  }

  const updateFormData = (field: string, value: string) => {
    const updated = { ...formData, [field]: value }
    setFormData(updated)
    
    // Auto-save to localStorage
    localStorage.setItem('applicationDraft', JSON.stringify(updated))
  }

  const handleNext = () => {
    if (currentStep < FORM_STEPS.length) {
      setCurrentStep(currentStep + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const addAchievement = () => {
    const newAchievement = {
      id: Date.now().toString(),
      achievementType: '',
      achievementLevel: '',
      achievementRank: '',
      achievementName: '',
      organizer: '',
      year: '',
    }
    const updated = {
      ...formData,
      achievements: [...formData.achievements, newAchievement],
    }
    setFormData(updated)
    localStorage.setItem('applicationDraft', JSON.stringify(updated))
  }

  const removeAchievement = (id: string) => {
    const updated = {
      ...formData,
      achievements: formData.achievements.filter((a) => a.id !== id),
    }
    setFormData(updated)
    localStorage.setItem('applicationDraft', JSON.stringify(updated))
  }

  const updateAchievement = (id: string, field: string, value: string) => {
    const updated = {
      ...formData,
      achievements: formData.achievements.map((a) =>
        a.id === id ? { ...a, [field]: value } : a
      ),
    }
    setFormData(updated)
    localStorage.setItem('applicationDraft', JSON.stringify(updated))
  }

  const handleSchoolChoice1Change = (schoolId: string) => {
    const school = schools.find((s) => s.id === schoolId)
    setSelectedSchool1(school)
    updateFormData('schoolChoice1', schoolId)
    updateFormData('majorChoice1', '') // Reset major when school changes
  }

  const handleSubmit = async () => {
    if (!formData.agreeToTerms) {
      alert('Anda harus menyetujui pernyataan kebenaran data')
      return
    }

    // Validation
    if (!formData.pathway || !formData.schoolChoice1) {
      alert('Jalur pendaftaran dan pilihan sekolah 1 harus diisi')
      return
    }

    setIsLoading(true)
    const token = localStorage.getItem('accessToken')

    try {
      // Submit application
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          academicYear: `${new Date().getFullYear()}/${new Date().getFullYear() + 1}`,
          pathway: formData.pathway,
          schoolChoice1Id: formData.schoolChoice1,
          schoolChoice2Id: formData.schoolChoice2 || null,
          schoolChoice3Id: formData.schoolChoice3 || null,
          majorChoice1Id: formData.majorChoice1 || null,
          status: 'SUBMITTED',
          fatherData: {
            name: formData.fatherName,
            nik: formData.fatherNIK,
            occupation: formData.fatherOccupation,
          },
          motherData: {
            name: formData.motherName,
            nik: formData.motherNIK,
            occupation: formData.motherOccupation,
          },
          previousSchoolNPSN: formData.previousSchoolNPSN || null,
          previousSchoolName: formData.previousSchoolName,
          graduationYear: formData.graduationYear,
          achievements: formData.achievements,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Gagal menyimpan pendaftaran')
      }

      // Clear draft from localStorage
      localStorage.removeItem('applicationDraft')

      // Success - redirect to status page
      alert('Pendaftaran berhasil disubmit! Anda akan diarahkan ke halaman status.')
      router.push('/siswa/status')
    } catch (error: any) {
      console.error('Submit error:', error)
      alert(error.message || 'Terjadi kesalahan saat menyimpan pendaftaran. Silakan coba lagi.')
    } finally {
      setIsLoading(false)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Formulir Pendaftaran PPDB</h1>
          <p className="text-gray-600 mt-2">
            Lengkapi semua data dengan benar. Data akan tersimpan otomatis.
          </p>
        </div>

        <FormWizard steps={FORM_STEPS} currentStep={currentStep}>
          {/* Step 1: Data Pribadi */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Data Pribadi Siswa</h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    NIK <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={16}
                    value={formData.nik}
                    onChange={(e) => updateFormData('nik', e.target.value)}
                    placeholder="16 digit NIK"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">Sesuai Kartu Keluarga</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    NISN <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={10}
                    value={formData.nisn}
                    onChange={(e) => updateFormData('nisn', e.target.value)}
                    placeholder="10 digit NISN"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">Nomor Induk Siswa Nasional</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nama Lengkap <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => updateFormData('fullName', e.target.value)}
                  placeholder="Nama lengkap sesuai akta kelahiran"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tempat Lahir <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.birthPlace}
                    onChange={(e) => updateFormData('birthPlace', e.target.value)}
                    placeholder="Kota/Kabupaten"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tanggal Lahir <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.birthDate}
                    onChange={(e) => updateFormData('birthDate', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Jenis Kelamin <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) => updateFormData('gender', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="">Pilih Jenis Kelamin</option>
                    <option value="LAKI_LAKI">Laki-laki</option>
                    <option value="PEREMPUAN">Perempuan</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Agama <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.religion}
                    onChange={(e) => updateFormData('religion', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="">Pilih Agama</option>
                    <option value="Islam">Islam</option>
                    <option value="Kristen">Kristen</option>
                    <option value="Katolik">Katolik</option>
                    <option value="Hindu">Hindu</option>
                    <option value="Buddha">Buddha</option>
                    <option value="Konghucu">Konghucu</option>
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kewarganegaraan
                  </label>
                  <input
                    type="text"
                    value={formData.nationality}
                    onChange={(e) => updateFormData('nationality', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Anak Ke-
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.childOrder}
                    onChange={(e) => updateFormData('childOrder', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Dari Berapa Bersaudara
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.totalSiblings}
                    onChange={(e) => updateFormData('totalSiblings', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nomor Telepon Siswa
                </label>
                <input
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) => updateFormData('phoneNumber', e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex">
                  <svg className="w-5 h-5 text-blue-600 mr-3 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <div className="text-sm text-blue-800">
                    <p className="font-semibold mb-1">Tips Pengisian:</p>
                    <ul className="list-disc ml-4 space-y-1">
                      <li>Pastikan NIK dan NISN sesuai dengan dokumen resmi</li>
                      <li>Nama harus sesuai dengan akta kelahiran</li>
                      <li>Data yang diisi akan otomatis tersimpan</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Alamat dan Domisili */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Alamat dan Domisili</h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Alamat Lengkap <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={formData.address}
                  onChange={(e) => updateFormData('address', e.target.value)}
                  placeholder="Jalan, nomor rumah, RT/RW"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    RT/RW <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.rtRw}
                    onChange={(e) => updateFormData('rtRw', e.target.value)}
                    placeholder="001/002"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kelurahan/Desa <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.kelurahan}
                    onChange={(e) => updateFormData('kelurahan', e.target.value)}
                    placeholder="Nama Kelurahan/Desa"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kecamatan <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.kecamatan}
                    onChange={(e) => updateFormData('kecamatan', e.target.value)}
                    placeholder="Nama Kecamatan"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kabupaten/Kota <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.kabupaten}
                    onChange={(e) => updateFormData('kabupaten', e.target.value)}
                    placeholder="Nama Kabupaten/Kota"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Provinsi <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.provinsi}
                    onChange={(e) => updateFormData('provinsi', e.target.value)}
                    placeholder="Nama Provinsi"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kode Pos
                  </label>
                  <input
                    type="text"
                    maxLength={5}
                    value={formData.postalCode}
                    onChange={(e) => updateFormData('postalCode', e.target.value)}
                    placeholder="12345"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex">
                  <svg className="w-5 h-5 text-yellow-600 mr-3 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <div className="text-sm text-yellow-800">
                    <p className="font-semibold mb-1">Penting!</p>
                    <p>Alamat harus sesuai dengan Kartu Keluarga. Jarak dari alamat ke sekolah akan dihitung untuk jalur zonasi.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Data Orang Tua/Wali */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Data Orang Tua/Wali</h2>
              
              {/* Data Ayah */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Data Ayah</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nama Lengkap Ayah <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.fatherName}
                      onChange={(e) => updateFormData('fatherName', e.target.value)}
                      placeholder="Nama lengkap ayah"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      NIK Ayah <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      maxLength={16}
                      value={formData.fatherNIK}
                      onChange={(e) => updateFormData('fatherNIK', e.target.value)}
                      placeholder="16 digit NIK"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Pekerjaan Ayah <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.fatherOccupation}
                      onChange={(e) => updateFormData('fatherOccupation', e.target.value)}
                      placeholder="Contoh: Wiraswasta, PNS, Karyawan Swasta"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Data Ibu */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Data Ibu</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nama Lengkap Ibu <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.motherName}
                      onChange={(e) => updateFormData('motherName', e.target.value)}
                      placeholder="Nama lengkap ibu"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      NIK Ibu <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      maxLength={16}
                      value={formData.motherNIK}
                      onChange={(e) => updateFormData('motherNIK', e.target.value)}
                      placeholder="16 digit NIK"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Pekerjaan Ibu <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.motherOccupation}
                      onChange={(e) => updateFormData('motherOccupation', e.target.value)}
                      placeholder="Contoh: Ibu Rumah Tangga, Guru, Pedagang"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex">
                  <svg className="w-5 h-5 text-blue-600 mr-3 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <div className="text-sm text-blue-800">
                    <p className="font-semibold mb-1">Catatan:</p>
                    <p>Jika orang tua telah meninggal, silakan isi dengan data wali yang sah.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Sekolah Asal */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Data Sekolah Asal</h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    NPSN Sekolah Asal
                  </label>
                  <input
                    type="text"
                    value={formData.previousSchoolNPSN}
                    onChange={(e) => updateFormData('previousSchoolNPSN', e.target.value)}
                    placeholder="8 digit NPSN"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-500 mt-1">Nomor Pokok Sekolah Nasional</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tahun Lulus <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="2020"
                    max="2025"
                    value={formData.graduationYear}
                    onChange={(e) => updateFormData('graduationYear', e.target.value)}
                    placeholder="2024"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nama Sekolah Asal <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.previousSchoolName}
                  onChange={(e) => updateFormData('previousSchoolName', e.target.value)}
                  placeholder="Nama lengkap sekolah asal"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex">
                  <svg className="w-5 h-5 text-green-600 mr-3 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <div className="text-sm text-green-800">
                    <p className="font-semibold mb-1">Tips:</p>
                    <p>Nilai rapor dan prestasi akan diinput di step berikutnya.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Prestasi (Opsional) */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Prestasi (Opsional)</h2>
                  <p className="text-sm text-gray-600 mt-1">Tambahkan prestasi akademik atau non-akademik</p>
                </div>
                <button
                  onClick={addAchievement}
                  className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  <span>Tambah Prestasi</span>
                </button>
              </div>

              {formData.achievements.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                  <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                  </svg>
                  <p className="text-gray-600 mb-2">Belum ada prestasi yang ditambahkan</p>
                  <p className="text-sm text-gray-500">Klik tombol &quot;Tambah Prestasi&quot; untuk menambahkan</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {formData.achievements.map((achievement, index) => (
                    <div key={achievement.id} className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-gray-900">Prestasi #{index + 1}</h3>
                        <button
                          onClick={() => removeAchievement(achievement.id)}
                          className="text-red-600 hover:text-red-700 text-sm font-medium"
                        >
                          Hapus
                        </button>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Jenis Prestasi
                          </label>
                          <select
                            value={achievement.achievementType}
                            onChange={(e) => updateAchievement(achievement.id, 'achievementType', e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                          >
                            <option value="">Pilih Jenis</option>
                            <option value="AKADEMIK">Akademik</option>
                            <option value="NON_AKADEMIK">Non-Akademik</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Tingkat Prestasi
                          </label>
                          <select
                            value={achievement.achievementLevel}
                            onChange={(e) => updateAchievement(achievement.id, 'achievementLevel', e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                          >
                            <option value="">Pilih Tingkat</option>
                            <option value="SEKOLAH">Sekolah</option>
                            <option value="KECAMATAN">Kecamatan</option>
                            <option value="KABUPATEN">Kabupaten/Kota</option>
                            <option value="PROVINSI">Provinsi</option>
                            <option value="NASIONAL">Nasional</option>
                            <option value="INTERNASIONAL">Internasional</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Peringkat/Juara
                          </label>
                          <input
                            type="text"
                            value={achievement.achievementRank}
                            onChange={(e) => updateAchievement(achievement.id, 'achievementRank', e.target.value)}
                            placeholder="Contoh: 1, 2, 3"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Tahun Perolehan
                          </label>
                          <input
                            type="number"
                            min="2020"
                            max="2025"
                            value={achievement.year}
                            onChange={(e) => updateAchievement(achievement.id, 'year', e.target.value)}
                            placeholder="2024"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                          />
                        </div>
                      </div>

                      <div className="mt-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Nama Prestasi
                        </label>
                        <input
                          type="text"
                          value={achievement.achievementName}
                          onChange={(e) => updateAchievement(achievement.id, 'achievementName', e.target.value)}
                          placeholder="Contoh: Juara 1 Olimpiade Matematika"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                        />
                      </div>

                      <div className="mt-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Penyelenggara
                        </label>
                        <input
                          type="text"
                          value={achievement.organizer}
                          onChange={(e) => updateAchievement(achievement.id, 'organizer', e.target.value)}
                          placeholder="Nama lembaga/organisasi penyelenggara"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex">
                  <svg className="w-5 h-5 text-blue-600 mr-3 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <div className="text-sm text-blue-800">
                    <p className="font-semibold mb-1">Informasi:</p>
                    <p>Prestasi bersifat opsional namun dapat meningkatkan skor Anda, terutama untuk jalur prestasi. Maksimal 3 prestasi terbaik yang akan dihitung dalam penilaian.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 6: Pilihan Sekolah */}
          {currentStep === 6 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Pilihan Sekolah dan Jalur</h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Jalur Pendaftaran <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.pathway}
                  onChange={(e) => updateFormData('pathway', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Pilih Jalur</option>
                  <option value="ZONASI">Zonasi - Berdasarkan jarak tempat tinggal</option>
                  <option value="PRESTASI">Prestasi - Berdasarkan nilai dan prestasi</option>
                  <option value="AFIRMASI">Afirmasi - Untuk keluarga tidak mampu</option>
                  <option value="PERPINDAHAN_TUGAS">Perpindahan Tugas Orang Tua</option>
                </select>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex">
                  <svg className="w-5 h-5 text-yellow-600 mr-3 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <div className="text-sm text-yellow-800">
                    <p className="font-semibold mb-1">Penting!</p>
                    <ul className="list-disc ml-4 space-y-1">
                      <li>Pilih jalur yang sesuai dengan kondisi Anda</li>
                      <li>Jalur Zonasi: Sesuai domisili di KK</li>
                      <li>Jalur Afirmasi: Memerlukan KIP/PKH/SKTM</li>
                      <li>Anda dapat memilih hingga 3 sekolah berdasarkan prioritas</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pilihan Sekolah 1 (Prioritas Utama) <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.schoolChoice1}
                  onChange={(e) => handleSchoolChoice1Change(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Pilih Sekolah</option>
                  {schools.map((school) => (
                    <option key={school.id} value={school.id}>
                      {school.name} - {school.level} {school.status} (Kuota: {school.quotaTotal})
                    </option>
                  ))}
                </select>
              </div>

              {selectedSchool1 && selectedSchool1.majors && selectedSchool1.majors.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pilihan Jurusan <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.majorChoice1}
                    onChange={(e) => updateFormData('majorChoice1', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="">Pilih Jurusan</option>
                    {selectedSchool1.majors.map((major: any) => (
                      <option key={major.id} value={major.id}>
                        {major.majorName} (Kuota: {major.quota})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pilihan Sekolah 2 (Opsional)
                </label>
                <select
                  value={formData.schoolChoice2}
                  onChange={(e) => updateFormData('schoolChoice2', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Pilih Sekolah (Opsional)</option>
                  {schools.filter((s) => s.id !== formData.schoolChoice1).map((school) => (
                    <option key={school.id} value={school.id}>
                      {school.name} - {school.level} {school.status}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pilihan Sekolah 3 (Opsional)
                </label>
                <select
                  value={formData.schoolChoice3}
                  onChange={(e) => updateFormData('schoolChoice3', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Pilih Sekolah (Opsional)</option>
                  {schools.filter((s) => s.id !== formData.schoolChoice1 && s.id !== formData.schoolChoice2).map((school) => (
                    <option key={school.id} value={school.id}>
                      {school.name} - {school.level} {school.status}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Step 7: Upload Dokumen */}
          {currentStep === 7 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Upload Dokumen Persyaratan</h2>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <div className="flex">
                  <svg className="w-5 h-5 text-blue-600 mr-3 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <div className="text-sm text-blue-800">
                    <p className="font-semibold mb-1">Ketentuan Upload Dokumen:</p>
                    <ul className="list-disc ml-4 space-y-1">
                      <li>Format file: PDF, JPG, PNG</li>
                      <li>Ukuran maksimal: 2MB per file</li>
                      <li>Dokumen harus jelas dan dapat dibaca</li>
                      <li>Scan/foto dokumen asli, bukan fotokopi</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Document Types */}
              <div className="space-y-6">
                {/* KK - Kartu Keluarga */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">Kartu Keluarga (KK)</h3>
                      <p className="text-sm text-gray-600">Wajib untuk semua jalur</p>
                    </div>
                    <span className="text-red-500 text-sm font-medium">*Wajib</span>
                  </div>
                  <FileUpload
                    documentType="KK"
                    onUploadSuccess={handleDocumentUploadSuccess}
                  />
                </div>

                {/* Akta Kelahiran */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">Akta Kelahiran</h3>
                      <p className="text-sm text-gray-600">Bukti identitas siswa</p>
                    </div>
                    <span className="text-red-500 text-sm font-medium">*Wajib</span>
                  </div>
                  <FileUpload
                    documentType="AKTA_KELAHIRAN"
                    onUploadSuccess={handleDocumentUploadSuccess}
                  />
                </div>

                {/* Ijazah/SKL */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">Ijazah / Surat Keterangan Lulus</h3>
                      <p className="text-sm text-gray-600">Bukti kelulusan jenjang sebelumnya</p>
                    </div>
                    <span className="text-red-500 text-sm font-medium">*Wajib</span>
                  </div>
                  <FileUpload
                    documentType="IJAZAH"
                    onUploadSuccess={handleDocumentUploadSuccess}
                  />
                </div>

                {/* Raport */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">Raport (Semester 1-5)</h3>
                      <p className="text-sm text-gray-600">Untuk perhitungan nilai</p>
                    </div>
                    <span className="text-red-500 text-sm font-medium">*Wajib</span>
                  </div>
                  <FileUpload
                    documentType="RAPORT"
                    onUploadSuccess={handleDocumentUploadSuccess}
                  />
                </div>

                {/* Sertifikat Prestasi (Opsional) */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">Sertifikat Prestasi</h3>
                      <p className="text-sm text-gray-600">Untuk jalur prestasi (jika ada)</p>
                    </div>
                    <span className="text-gray-500 text-sm">Opsional</span>
                  </div>
                  <FileUpload
                    documentType="SERTIFIKAT_PRESTASI"
                    onUploadSuccess={handleDocumentUploadSuccess}
                  />
                </div>

                {/* SKTM (untuk jalur afirmasi) */}
                {formData.pathway === 'AFIRMASI' && (
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-gray-900">Surat Keterangan Tidak Mampu (SKTM)</h3>
                        <p className="text-sm text-gray-600">Atau KIP/PKH - Wajib untuk jalur afirmasi</p>
                      </div>
                      <span className="text-red-500 text-sm font-medium">*Wajib</span>
                    </div>
                    <FileUpload
                      documentType="SURAT_KETERANGAN_TIDAK_MAMPU"
                      onUploadSuccess={handleDocumentUploadSuccess}
                    />
                  </div>
                )}

                {/* Surat Perpindahan (untuk jalur perpindahan) */}
                {formData.pathway === 'PERPINDAHAN_TUGAS' && (
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-gray-900">Surat Perpindahan Tugas Orang Tua</h3>
                        <p className="text-sm text-gray-600">Dari instansi - Wajib untuk jalur perpindahan</p>
                      </div>
                      <span className="text-red-500 text-sm font-medium">*Wajib</span>
                    </div>
                    <FileUpload
                      documentType="SURAT_PERPINDAHAN"
                      onUploadSuccess={handleDocumentUploadSuccess}
                    />
                  </div>
                )}

                {/* Pas Foto */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">Pas Foto 3x4</h3>
                      <p className="text-sm text-gray-600">Background merah, berpakaian rapi</p>
                    </div>
                    <span className="text-red-500 text-sm font-medium">*Wajib</span>
                  </div>
                  <FileUpload
                    documentType="PAS_FOTO"
                    onUploadSuccess={handleDocumentUploadSuccess}
                  />
                </div>
              </div>

              {/* Uploaded Documents */}
              <div className="mt-8">
                <h3 className="font-semibold text-gray-900 mb-4">Dokumen yang Sudah Diupload ({documents.length})</h3>
                {loadingDocuments ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-3 text-gray-600">Memuat dokumen...</p>
                  </div>
                ) : (
                  <DocumentList 
                    documents={documents}
                    onDelete={handleDocumentDelete}
                    showActions={true}
                  />
                )}
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-6">
                <p className="text-sm text-yellow-800">
                  <strong>Catatan:</strong> Dokumen dapat diupload kapan saja sebelum deadline. Anda dapat melanjutkan ke tahap review meskipun dokumen belum lengkap, namun pendaftaran hanya akan diproses jika semua dokumen wajib sudah diupload.
                </p>
              </div>
            </div>
          )}

          {/* Step 8: Review & Submit */}
          {currentStep === 8 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Review Data Pendaftaran</h2>
              
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                <div className="flex">
                  <svg className="w-5 h-5 text-green-600 mr-3 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <div className="text-sm text-green-800">
                    <p className="font-semibold mb-1">Hampir Selesai!</p>
                    <p>Periksa kembali semua data Anda sebelum submit. Pastikan semua informasi sudah benar.</p>
                  </div>
                </div>
              </div>

              {/* Data Summary */}
              <div className="space-y-4">
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                    <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mr-3">1</span>
                    Data Pribadi
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div><span className="text-gray-600">NIK:</span> <span className="font-medium">{formData.nik || '-'}</span></div>
                    <div><span className="text-gray-600">NISN:</span> <span className="font-medium">{formData.nisn || '-'}</span></div>
                    <div><span className="text-gray-600">Nama:</span> <span className="font-medium">{formData.fullName || '-'}</span></div>
                    <div><span className="text-gray-600">Tempat, Tanggal Lahir:</span> <span className="font-medium">{formData.birthPlace}, {formData.birthDate || '-'}</span></div>
                    <div><span className="text-gray-600">Jenis Kelamin:</span> <span className="font-medium">{formData.gender || '-'}</span></div>
                    <div><span className="text-gray-600">Agama:</span> <span className="font-medium">{formData.religion || '-'}</span></div>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                    <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mr-3">2</span>
                    Alamat
                  </h3>
                  <div className="text-sm">
                    <p className="text-gray-900">{formData.address || '-'}</p>
                    <p className="text-gray-600 mt-1">
                      RT/RW {formData.rtRw || '-'}, {formData.kelurahan || '-'}, {formData.kecamatan || '-'}, {formData.kabupaten || '-'}, {formData.provinsi || '-'}
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                    <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mr-3">3</span>
                    Data Orang Tua
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="font-medium text-gray-900">Ayah: {formData.fatherName || '-'}</p>
                      <p className="text-gray-600">Pekerjaan: {formData.fatherOccupation || '-'}</p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Ibu: {formData.motherName || '-'}</p>
                      <p className="text-gray-600">Pekerjaan: {formData.motherOccupation || '-'}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                    <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mr-3">4</span>
                    Sekolah Asal
                  </h3>
                  <div className="text-sm">
                    <p className="font-medium text-gray-900">{formData.previousSchoolName || '-'}</p>
                    <p className="text-gray-600">Tahun Lulus: {formData.graduationYear || '-'}</p>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                    <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mr-3">5</span>
                    Prestasi
                  </h3>
                  {formData.achievements.length > 0 ? (
                    <div className="space-y-2 text-sm">
                      {formData.achievements.map((ach, idx) => (
                        <div key={ach.id} className="flex items-start">
                          <span className="text-gray-600 mr-2">{idx + 1}.</span>
                          <div>
                            <p className="font-medium text-gray-900">{ach.achievementName || '-'}</p>
                            <p className="text-gray-600">
                              Juara {ach.achievementRank} Tingkat {ach.achievementLevel} ({ach.year})
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-600">Tidak ada prestasi</p>
                  )}
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                    <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mr-3">6</span>
                    Pilihan Sekolah
                  </h3>
                  <div className="text-sm space-y-2">
                    <div>
                      <span className="text-gray-600">Jalur:</span>
                      <span className="font-medium ml-2">{formData.pathway || '-'}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Pilihan 1:</span>
                      <span className="font-medium ml-2">
                        {schools.find(s => s.id === formData.schoolChoice1)?.name || '-'}
                      </span>
                    </div>
                    {formData.schoolChoice2 && (
                      <div>
                        <span className="text-gray-600">Pilihan 2:</span>
                        <span className="font-medium ml-2">
                          {schools.find(s => s.id === formData.schoolChoice2)?.name || '-'}
                        </span>
                      </div>
                    )}
                    {formData.schoolChoice3 && (
                      <div>
                        <span className="text-gray-600">Pilihan 3:</span>
                        <span className="font-medium ml-2">
                          {schools.find(s => s.id === formData.schoolChoice3)?.name || '-'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Agreement */}
              <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                <label className="flex items-start cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.agreeToTerms}
                    onChange={(e) => updateFormData('agreeToTerms', e.target.checked.toString())}
                    className="w-5 h-5 text-blue-600 border-gray-300 rounded mt-0.5 mr-3"
                    required
                  />
                  <div className="text-sm">
                    <p className="font-semibold text-gray-900 mb-1">Pernyataan</p>
                    <p className="text-gray-700">
                      Saya menyatakan bahwa data yang saya isikan adalah benar dan dapat dipertanggungjawabkan. 
                      Apabila dikemudian hari ditemukan ketidaksesuaian data, maka saya bersedia menerima sanksi 
                      pembatalan pendaftaran.
                    </p>
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8 pt-6 border-t">
            <button
              onClick={handlePrevious}
              disabled={currentStep === 1}
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              ← Sebelumnya
            </button>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={() => {
                  localStorage.setItem('applicationDraft', JSON.stringify(formData))
                  alert('Draft berhasil disimpan!')
                }}
                className="px-6 py-3 border border-blue-600 text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition"
              >
                💾 Simpan Draft
              </button>
              
              {currentStep < FORM_STEPS.length ? (
                <button
                  onClick={handleNext}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
                >
                  Selanjutnya →
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={!formData.agreeToTerms}
                  className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ✓ Submit Pendaftaran
                </button>
              )}
            </div>
          </div>
        </FormWizard>
      </div>
    </div>
  )
}
