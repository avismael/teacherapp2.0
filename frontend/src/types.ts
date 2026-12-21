export type Role = 'director' | 'subdirector' | 'secretary' | 'teacher'

export type JournalIdentity = 'identified' | 'pseudonymized'
export type JournalEntry = {
  id: number; entry_type: 'diary' | 'anecdotal'; assignment: number
  academic_year: number; student: number | null; content_node: number | null
  entry_date: string; content: string; measure: string; follow_up: string
  archived: boolean; version: number; created_at: string; updated_at: string
  subject_name: string; section_name: string; academic_year_name: string
  student_name: string; student_nie: string; content_node_title: string; visibility: 'author_only'
}
export type JournalRevision = Pick<JournalEntry, 'version' | 'entry_date' | 'content' | 'measure' | 'follow_up' | 'archived'> & {
  id: number; action: string; actor_name: string; created_at: string
}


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
  shift?: string
  shift_label?: string
  lead_teacher?: number | null
  lead_teacher_name?: string
}

export type ConductEventType = 'demerit' | 'redemption' | 'recognition'
export type ConductEvent = {
  id: number
  student: number
  student_name: string
  student_nie: string
  student_gender: string
  section: number
  section_name: string
  section_shift: string
  academic_year: number
  event_date: string
  event_type: ConductEventType
  code: string
  code_label: string
  description: string
  recorded_by: number
  recorded_by_name: string
  redemption_responsible: number | null
  redemption_responsible_name: string
  student_acknowledged: boolean
  status: 'active' | 'voided'
  void_reason: string
  voided_by_name: string
  voided_at: string | null
  replaces: number | null
  created_at: string
}
export type ConductCountBySex = { female: number; male: number; total: number }
export type ConductMonth = {
  month: number
  enrollment: ConductCountBySex
  demerits: ConductCountBySex & { by_code: Record<string, number> }
  redemptions: ConductCountBySex & { by_code: Record<string, number> }
  recognitions: ConductCountBySex
}
export type ConductMonthly = {
  section: { id: number; name: string; grade: string; section: string; shift: string; academic_year_name: string; lead_teacher_name: string }
  academic_year: number
  months: ConductMonth[]
  totals: { demerits: ConductCountBySex & { by_code: Record<string, number> }; redemptions: ConductCountBySex & { by_code: Record<string, number> }; recognitions: ConductCountBySex }
  warning: string
}

export type Subject = {
  id: number
  name: string
  kind: 'regular' | 'modular'
  kind_label: string
}

export type AcademicPeriod = {
  id: number
  academic_year: number
  name: string
  start_date: string | null
  end_date: string | null
  order: number
  created_at: string
  updated_at: string
}

export type Gender = 'male' | 'female' | 'unspecified'

export type Student = {
  id: number
  nie: string
  first_name: string
  last_name: string
  gender: Gender
  gender_label: string
  full_name: string
  section_name: string | null
  academic_year_name: string | null
}

export type Enrollment = {
  id: number
  student: number
  section: number
  status: 'active' | 'withdrawn'
  academic_year: number
  student_name: string
  student_nie: string
  student_gender: Gender
  section_name: string
}

export type Assignment = {
  id: number
  teacher: number
  subject: number
  section: number
  teacher_name: string
  subject_name: string
  subject_kind: 'regular' | 'modular'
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

export type ClosureAction = 'closed' | 'reopened'

export type ClosureAuditEntry = {
  action: ClosureAction
  actor_name: string
  reason: string | null
  created_at: string
}

export type Period = {
  id: number
  assignment: number
  academic_period: number | null
  academic_period_name: string | null
  name: string
  start_date: string | null
  end_date: string | null
  version: number
  weight_total: number
  complete: boolean
  closed: boolean
  closed_at: string | null
  closed_by_name: string | null
  closure_audit: ClosureAuditEntry[]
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

/* E5 — reportes y cierres */

export type AssignmentReportSummary = {
  id: number
  subject_name: string
  section_name: string
  academic_year_name: string
}

export type AssignmentReportPeriod = {
  id: number
  name: string
  closed: boolean
  complete: boolean
}

export type AssignmentReportStudentPeriod = {
  period_id: number
  raw: number | null
  recovery: number | null
  total: number | null
  pending: boolean
}

export type AssignmentReportStudent = {
  enrollment: number
  student_name: string
  student_nie: string
  periods: AssignmentReportStudentPeriod[]
  final: number | null
  passed: boolean | null
}

export type AssignmentReport = {
  assignment: AssignmentReportSummary
  rule_version: number
  periods: AssignmentReportPeriod[]
  students: AssignmentReportStudent[]
}

export type SectionReportSummary = {
  id: number
  name: string
  academic_year_name: string
}

export type SectionReportAssignment = {
  id: number
  subject_name: string
}

export type SectionReportStudent = {
  enrollment: number
  student_name: string
  student_nie: string
  finals: Record<string, number | null>
  pending_assignments: string[]
  pending: boolean
}

export type SectionReport = {
  section: SectionReportSummary
  assignments: SectionReportAssignment[]
  students: SectionReportStudent[]
}

export type DashboardCounts = {
  present: number
  absent: number
  permission: number
  escape: number
  pending: number
}

export type GenderCount = { male: number; female: number; unspecified: number }
export type GenderBreakdown = Record<
  'present' | 'absent' | 'permission' | 'escape' | 'pending',
  GenderCount
>

export type DashboardSectionAttendance = {
  section: number
  section_name: string
  subjects?: string[]
  assignment?: number
  registered: boolean
  complete: boolean
  session: number | null
  counts: DashboardCounts
  by_gender: GenderBreakdown
  total: number
}

export type DashboardContentSection = {
  assignment: number
  section_name: string
  completed: number
  total: number
  in_progress: string[]
}

export type DashboardContent = {
  plan: number
  subject_name: string
  grade: string
  academic_year_name: string
  sections: DashboardContentSection[]
}

export type DashboardGrading = {
  period: number
  period_name: string
  subject_name: string
  section_name: string
  captured: number
  total: number
}

export type DashboardOpenPeriod = DashboardGrading & { missing: number }

export type DashboardResponse = {
  date: string
  shift: string
  shift_label: string
  teacher: {
    attendance: DashboardSectionAttendance[]
    contents: DashboardContent[]
    grading: DashboardGrading[]
    totals: { students: number; sections: number }
    gender_totals: GenderBreakdown
  } | null
  coordination: {
    totals: {
      students: number
      sections: number
      teachers: number
      assignments: number
      students_female?: number
      students_male?: number
      students_unspecified?: number
    }
    gender_totals: GenderBreakdown
    attendance: DashboardSectionAttendance[]
    alerts: { section: number; section_name: string; reason: string }[]
    periods: {
      open: number
      closed: number
      pending_grades: number
      open_periods: DashboardOpenPeriod[]
    }
  } | null
}

export type ReportKind =
  | 'notes_section'
  | 'notes_individual'
  | 'attendance_section'
  | 'attendance_individual'

export type ReportElementType =
  | 'header'
  | 'logo'
  | 'summary'
  | 'roster'
  | 'details'
  | 'text'
  | 'spacer'
  | 'divider'
  | 'page_break'
  | 'signatures'
  | 'footer'

export type ReportElement = {
  id: string
  type: ReportElementType
  content?: string
  align?: 'left' | 'center' | 'right'
  size?: number
  height?: number
  style?: 'solid' | 'dashed' | 'dotted'
}

export type ReportConfig = {
  title: string
  subtitle: string
  institution_name: string
  accent_color: string
  orientation: 'portrait' | 'landscape'
  blocks: ReportElement[]
  show_gender: boolean
  show_justifications: boolean
  document?: import('@/components/reports/document-template-model').TemplateDocument
}

export type ReportSettings = {
  institution_name: string
  center_code?: string
  department?: string
  municipality?: string
  district?: string
  allowed_blocks: ReportElementType[]
  required_blocks: ReportElementType[]
  allowed_orientations: ('portrait' | 'landscape')[]
  accent_color: string
  logo_url?: string | null
}

export type ReportTemplate = {
  id: number
  name: string
  kind: ReportKind
  is_institutional: boolean
  config: ReportConfig
  version: number
  created_at: string
  updated_at: string
}

export type ReportPayload = {
  kind: ReportKind
  section?: { id: number; name: string; academic_year_name: string }
  assignment?: { id: number; subject_name: string; section_name: string; academic_year_name: string }
  periods?: { id: number; name: string; closed: boolean; complete: boolean }[]
  assignments?: { id: number; subject_name: string }[]
  students?: Record<string, any>[]
  student?: Record<string, any>
  summary?: Record<string, any>
  sessions?: Record<string, any>[]
  generated_at?: string
  rule_version?: number
}

export type ReportDataResponse = {
  report: ReportPayload
  config: ReportConfig
  template: ReportTemplate | null
  templates: ReportTemplate[]
  document?: import('@/components/reports/document-template-model').ResolvedDocument
  document_logo_url?: string | null
}

export type AttendanceJustification = {
  id: number
  session: number
  enrollment: number
  student_name: string
  student_nie: string
  status: 'pending' | 'uploaded' | 'validated'
  status_label: string
  note: string
  file_name: string | null
  uploaded_by_name: string | null
  validated_by_name: string | null
  created_at: string
  updated_at: string
}

export type TeacherProfile = {
  id: number
  username: string
  first_name: string
  last_name: string
  full_name: string
  mineduc_start_date: string | null
  position: string
  nip: string
  dui: string
  sex: string
  sex_label: string
  marital_status: string
  marital_status_label: string
  nationality: string
  birth_date: string | null
  birth_department: string
  mobile_phone: string
  address: string
  municipality: string
  updated_at: string
}

export type TeacherRecord = TeacherProfile & {
  assignments: { subject_name: string; section_name: string; academic_year_name: string }[]
}
