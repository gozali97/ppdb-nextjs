// Algoritma Scoring dan Ranking untuk PPDB

export interface ScoreCalculation {
  distanceScore: number
  gradeScore: number
  achievementScore: number
  afirmasiScore: number
  totalScore: number
}

// Hitung skor jarak untuk Jalur Zonasi
export function calculateDistanceScore(distanceKm: number): number {
  if (distanceKm <= 1) return 100
  if (distanceKm <= 2) return 90
  if (distanceKm <= 3) return 80
  if (distanceKm <= 5) return 70
  return 60
}

// Hitung rata-rata nilai rapor
export function calculateGradeAverage(grades: { score: number }[]): number {
  if (grades.length === 0) return 0
  const total = grades.reduce((sum, grade) => sum + grade.score, 0)
  return total / grades.length
}

// Hitung skor nilai (max 100)
export function calculateGradeScore(average: number): number {
  return Math.min(average * 10, 100)
}

// Hitung skor prestasi berdasarkan tingkat dan ranking
export function calculateAchievementScore(
  level: string,
  rank: string
): number {
  const levelScores: Record<string, Record<string, number>> = {
    INTERNASIONAL: { '1': 100, '2': 95, '3': 90 },
    NASIONAL: { '1': 90, '2': 85, '3': 80 },
    PROVINSI: { '1': 80, '2': 75, '3': 70 },
    KABUPATEN: { '1': 70, '2': 65, '3': 60 },
    KECAMATAN: { '1': 60, '2': 55, '3': 50 },
    SEKOLAH: { '1': 50, '2': 45, '3': 40 },
  }

  return levelScores[level]?.[rank] || 0
}

// Hitung total skor prestasi (max 3 prestasi terbaik)
export function calculateTotalAchievementScore(
  achievements: { achievementLevel: string; achievementRank: string }[]
): number {
  const scores = achievements
    .map((a) => calculateAchievementScore(a.achievementLevel, a.achievementRank))
    .sort((a, b) => b - a)
    .slice(0, 3)

  if (scores.length === 0) return 0
  return scores.reduce((sum, score) => sum + score, 0) / scores.length
}

// Hitung skor afirmasi (legacy)
export function calculateAfirmasiScoreLegacy(
  hasKIP: boolean,
  hasPKH: boolean,
  hasSKTM: boolean
): number {
  if (hasKIP && hasPKH) return 100
  if (hasKIP) return 90
  if (hasPKH) return 85
  if (hasSKTM) return 80
  return 0
}

// Hitung skor afirmasi dengan bobot custom
export function calculateAfirmasiScore(
  data: { hasKIP: boolean; averageGrade: number },
  weights: { kipWeight: number; gradeWeight: number }
): number {
  const kipScore = data.hasKIP ? 100 : 0
  const gradeScore = calculateGradeScore(data.averageGrade)
  
  return (kipScore * weights.kipWeight + gradeScore * weights.gradeWeight) / 100
}

// Hitung skor total berdasarkan jalur
export function calculateTotalScore(
  pathway: string,
  distanceScore: number,
  gradeScore: number,
  achievementScore: number,
  afirmasiScore: number
): number {
  switch (pathway) {
    case 'ZONASI':
      return distanceScore * 0.7 + gradeScore * 0.3
    case 'PRESTASI':
      return gradeScore * 0.6 + achievementScore * 0.4
    case 'AFIRMASI':
      return afirmasiScore * 0.5 + gradeScore * 0.5
    case 'PERPINDAHAN_TUGAS':
      return gradeScore
    default:
      return 0
  }
}

// Interface untuk ranking
export interface RankedApplication {
  id: string
  totalScore: number
  birthDate: Date
  submittedAt: Date
}

// Sorting dengan tie-breaker
export function rankApplications(
  applications: RankedApplication[],
  pathway: string
): RankedApplication[] {
  return applications.sort((a, b) => {
    // Primary: Total score (descending)
    if (b.totalScore !== a.totalScore) {
      return b.totalScore - a.totalScore
    }

    // Tie-breaker based on pathway
    if (pathway === 'ZONASI' || pathway === 'AFIRMASI') {
      // Older age wins
      if (a.birthDate.getTime() !== b.birthDate.getTime()) {
        return a.birthDate.getTime() - b.birthDate.getTime()
      }
    }

    // Final tie-breaker: Earlier submission
    return a.submittedAt.getTime() - b.submittedAt.getTime()
  })
}

// Calculate zonasi score with custom weights
export function calculateZonasiScore(
  data: { distance: number; averageGrade: number },
  weights: { distanceWeight: number; gradeWeight: number }
): number {
  const distanceScore = calculateDistanceScore(data.distance)
  const gradeScore = calculateGradeScore(data.averageGrade)
  
  return (distanceScore * weights.distanceWeight + gradeScore * weights.gradeWeight) / 100
}

// Calculate prestasi score with custom weights
export function calculatePrestasiScore(
  data: { averageGrade: number; achievements: { level: string; rank: number }[] },
  weights: { gradeWeight: number; achievementWeight: number }
): number {
  const gradeScore = calculateGradeScore(data.averageGrade)
  const achievementScore = calculateTotalAchievementScore(
    data.achievements.map(a => ({
      achievementLevel: a.level,
      achievementRank: a.rank.toString()
    }))
  )
  
  return (gradeScore * weights.gradeWeight + achievementScore * weights.achievementWeight) / 100
}

// Calculate perpindahan tugas score
export function calculatePerpindahanScore(data: { averageGrade: number }): number {
  return calculateGradeScore(data.averageGrade)
}
