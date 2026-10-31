export type Role = 'director' | 'subdirector' | 'secretary' | 'teacher'

export type Permissions = {
  manage_catalogs: boolean
  manage_enrollments: boolean
  manage_assignments: boolean
  manage_teachers: boolean
}

export type SessionUser = {
  id: number
  username: string
  full_name: string
  roles: Role[]
  permissions: Permissions
}

export type SessionResponse = {
  authenticated: boolean
  user: SessionUser | null
  csrfToken: string
}

export type Paginated<T> = {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export type AcademicYear = {
  id: number
  name: string
  start_date: string | null
  end_date: string | null
}

export type Section = {
  id: number
  name: string
  grade: string
  academic_year: number
  academic_year_name: string
}

export type Subject = {
  id: number
  name: string
}

export type Student = {
  id: number
  nie: string
  first_name: string
  last_name: string
  full_name: string
}

export type Enrollment = {
  id: number
  student: number
  section: number
  status: 'active' | 'withdrawn'
  academic_year: number
  student_name: string
  student_nie: string
  section_name: string
}

export type Assignment = {
  id: number
  teacher: number
  subject: number
  section: number
  teacher_name: string
  subject_name: string
  section_name: string
  grade: string
  academic_year: number
  academic_year_name: string
}

export type AttendanceStatus = 'present' | 'absent' | 'permission' | 'escape'

export type AttendanceEntry = {
  enrollment: number
  student_name: string
  student_nie: string
  status: AttendanceStatus | null
}

export type AttendanceSession = {
  id: number
  assignment: number
  section: number
  date: string
  shift: string
  version: number
  entries: AttendanceEntry[]
  created_by_name: string
  updated_by_name: string
  created_at: string
  updated_at: string
}

export type Teacher = {
  id: number
  username: string
  first_name: string
  last_name: string
  full_name: string
  is_active: boolean
}

export type Period = {
  id: number
  assignment: number
  name: string
  start_date: string | null
  end_date: string | null
  version: number
  weight_total: number
  complete: boolean
  created_at: string
  updated_at: string
}

export type Evaluation = {
  id: number
  period: number
  name: string
  weight: number
  created_at: string
  updated_at: string
}

export type Grade = {
  id: number
  evaluation: number
  enrollment: number
  value: number | null
  student_name: string
  student_nie: string
  created_at: string
  updated_at: string
}

export type GradeBulkResponse = {
  version: number
  grades: Grade[]
}

export type AssignmentResults = {
  rule_version: number
  periods: { id: number; name: string; complete: boolean }[]
  students: {
    enrollment: number
    student_name: string
    student_nie: string
    period_totals: Record<string, number | null>
    recoveries: Record<string, number | null>
    final: number | null
    passed: boolean | null
  }[]
}

/* E4 — rúbricas, recuperación y CSV */

export type RubricLevel = {
  id: number
  name: string
  description: string
  points: number
}

export type RubricCriterion = {
  id: number
  name: string
  weight: number
  levels: RubricLevel[]
}

export type Rubric = {
  id: number
  evaluation: number
  version: number
  criteria: RubricCriterion[]
}

export type RubricSelection = {
  criterion: number
  level: number
  name?: string
  weight?: string
  level_name?: string
  points?: string
}

export type RubricEvaluation = {
  enrollment: number
  student_name: string
  student_nie: string
  rubric_version: number
  score: number | null
  selections: RubricSelection[]
}

export type Recovery = {
  id: number
  period: number
  enrollment: number
  value: number
  student_name: string
  student_nie: string
  updated_at: string
}
