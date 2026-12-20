/**
 * Core Domain Types for AcademiaPro
 * Aligned with SQLAlchemy 2.0 Models & Pydantic v2 Schemas
 */

export type UserRole = 'PUBLIC' | 'STUDENT' | 'TEACHER' | 'ADMIN';

export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REMOVED';

export type Gender = 'MALE' | 'FEMALE' | 'OTHER';

export type ResultBatchStatus = 'DRAFT' | 'PUBLISHED' | 'UNPUBLISHED';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  approval_status?: ApprovalStatus;
  created_at: string;
}

export interface StudentProfile {
  id: string;
  user_id: string;
  email?: string;
  full_name: string;
  academic_year: string;
  class_id: string;
  class_name: string;
  section: string;
  roll_number: number | null;
  date_of_birth: string;
  gender: Gender;
  guardian_name: string;
  guardian_phone: string;
  address: string;
  photo_url?: string;
  is_profile_completed: boolean;
  status: 'ACTIVE' | 'PENDING' | 'INACTIVE';
  approval_status?: ApprovalStatus;
  created_at: string;
  updated_at: string;
}

export interface TeacherProfile {
  id: string;
  user_id: string;
  email: string;
  employee_id: string;
  full_name: string;
  designation: string;
  department: string;
  qualification: string;
  phone: string;
  office_location: string;
  office_hours: string;
  bio: string;
  photo_url?: string;
  assigned_classes: string[];
  assigned_subjects: string[];
  is_mentor: boolean;
  status: 'ACTIVE' | 'PENDING' | 'INACTIVE';
  approval_status: ApprovalStatus;
  created_at: string;
  updated_at: string;
}

export interface ClassRoom {
  id: string;
  numeric_grade: number; // 1 to 12
  name: string; // e.g. "Class 10"
  sections: string[]; // ["A", "B", "C"]
  is_roll_locked: boolean;
  locked_at?: string;
  locked_by?: string;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  max_marks: number;
  pass_marks: number;
}

export interface ExamTerm {
  id: string;
  name: string; // e.g. "Term 1 (Mid-Term)", "Annual Board Exam"
  academic_year: string;
  start_date: string;
  end_date: string;
}

export interface StudentResultEntry {
  id: string;
  student_id: string;
  student_name: string;
  roll_number: number;
  class_id: string;
  section: string;
  exam_id?: string;
  subject_id: string;
  subject_name: string;
  max_marks: number;
  marks_obtained: number;
  grade: string;
  remarks?: string;
  is_pass: boolean;
}

export interface ResultBatch {
  id: string;
  academic_year: string;
  class_id: string;
  class_name: string;
  section: string;
  exam_id: string;
  exam_name: string;
  status: ResultBatchStatus;
  version: number;
  total_students: number;
  passed_students: number;
  published_at?: string;
  published_by?: string;
  created_at: string;
  updated_at: string;
}

export interface AuditLogEntry {
  id: string;
  admin_id: string;
  admin_email: string;
  action: string;
  target_entity: string;
  target_id: string;
  changes_summary: string;
  old_values?: Record<string, any>;
  new_values?: Record<string, any>;
  ip_address: string;
  created_at: string;
}

export interface SchoolActivity {
  id: string;
  title: string;
  category: 'SPORTS' | 'CULTURAL' | 'STEM' | 'ACADEMIC' | 'COMMUNITY';
  date: string;
  summary: string;
  description: string;
  image_url: string;
  featured: boolean;
}

export interface SchoolEvent {
  id: string;
  title: string;
  category: 'EXAM' | 'COMPETITION' | 'MEETING' | 'HOLIDAY' | 'SEMINAR';
  start_date: string;
  end_date?: string;
  location: string;
  description: string;
  target_audience: 'ALL' | 'STUDENTS' | 'PARENTS' | 'STAFF';
}

export interface ExcelParsedRow {
  row_index: number;
  roll_number: number | null;
  student_name: string;
  marks: Record<string, number | null>; // subject_code -> marks
  errors: string[];
  is_valid: boolean;
}

export interface ExcelValidationReport {
  total_rows: number;
  valid_rows: number;
  error_rows: number;
  matched_students: number;
  unmatched_roll_numbers: number[];
  duplicate_roll_numbers: number[];
  out_of_range_marks: { row: number; subject: string; value: number }[];
}

export interface ClassAnalyticsSummary {
  class_id: string;
  class_name: string;
  exam_name: string;
  total_students: number;
  appeared_students: number;
  pass_percentage: number;
  class_average: number;
  highest_score: number;
  lowest_score: number;
  subject_averages: { subject: string; average: number; pass_rate: number }[];
  grade_distribution: { grade: string; count: number; percentage: number }[];
  score_histogram: { bin: string; count: number }[];
  top_performers: {
    student_id: string;
    student_name: string;
    roll_number: number;
    total_marks: number;
    percentage: number;
    grade: string;
    rank: number;
  }[];
  lowest_performers: {
    student_id: string;
    student_name: string;
    roll_number: number;
    total_marks: number;
    percentage: number;
    grade: string;
    rank: number;
  }[];
  at_risk_students: {
    student_id: string;
    student_name: string;
    roll_number: number;
    percentage: number;
    weak_subjects: string[];
    risk_level: 'HIGH' | 'MODERATE' | 'LOW';
    risk_factor: string;
  }[];
}

export interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  badge?: string;
  image_url: string;
  cta_text?: string;
  cta_action?: string; // e.g. 'admissions', 'activities', 'contact'
  is_active: boolean;
  display_order: number;
}

export interface StudentStory {
  id: string;
  name: string;
  batch_year: string;
  current_achievement: string;
  testimonial: string;
  photo_url: string;
  category: 'STEM' | 'ATHLETICS' | 'ARTS' | 'ACADEMIC';
}

// -------------------------------------------------------------
// COURSE & CHAPTER-WISE VIDEO LESSONS (CLASS-WISE)
// -------------------------------------------------------------
export interface Course {
  id: string;
  class_id: string;
  class_name: string;
  subject_id: string;
  subject_name: string;
  code: string;
  title: string;
  description: string;
  instructor_name: string;
  instructor_email: string;
  total_chapters: number;
  thumbnail_url: string;
}

export interface Chapter {
  id: string;
  course_id: string;
  chapter_number: number;
  title: string;
  description: string;
  duration_total: string;
}

export interface VideoLesson {
  id: string;
  chapter_id: string;
  course_id: string;
  class_id: string;
  lesson_number: number;
  title: string;
  duration_minutes: number;
  video_url: string;
  description: string;
  lecture_notes_url?: string;
  resources_count: number;
  is_published: boolean;
  created_at: string;
}

export interface StudentLessonProgress {
  student_id: string;
  lesson_id: string;
  is_completed: boolean;
  last_watched_at: string;
}

// -------------------------------------------------------------
// TIMETABLE (CLASS-WISE WEEKLY SCHEDULE)
// -------------------------------------------------------------
export type Weekday = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY';

export interface TimetablePeriod {
  id: string;
  period_number: number;
  start_time: string;
  end_time: string;
  subject_id: string;
  subject_name: string;
  teacher_name: string;
  room_number: string;
}

export interface DaySchedule {
  day: Weekday;
  periods: TimetablePeriod[];
}

export interface ClassTimetable {
  id: string;
  class_id: string;
  class_name: string;
  section: string;
  academic_year: string;
  weekly_schedule: DaySchedule[];
  updated_at: string;
  updated_by: string;
}

// -------------------------------------------------------------
// ATTENDANCE MANAGEMENT
// -------------------------------------------------------------
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED' | 'HOLIDAY';

export interface AttendanceRecord {
  id: string;
  student_id: string;
  student_name: string;
  roll_number: number;
  class_id: string;
  section: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  remarks?: string;
  marked_by: string;
}

export interface LeaveApplication {
  id: string;
  student_id: string;
  student_name: string;
  class_id: string;
  section: string;
  start_date: string;
  end_date: string;
  reason_type: 'MEDICAL' | 'FAMILY' | 'PERSONAL' | 'ACADEMIC';
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  applied_at: string;
  reviewed_by?: string;
}

// -------------------------------------------------------------
// ANNOUNCEMENTS & OFFICIAL CIRCULARS
// -------------------------------------------------------------
export interface SchoolAnnouncement {
  id: string;
  title: string;
  target_class: string; // 'ALL' or class_id e.g. 'cls_10'
  priority: 'NORMAL' | 'HIGH' | 'URGENT';
  category: 'ACADEMIC' | 'EXAMINATION' | 'CIRCULAR' | 'SPORTS' | 'ADMINISTRATIVE';
  date: string;
  author: string;
  content: string;
  attachment_name?: string;
  attachment_url?: string;
}

// -------------------------------------------------------------
// ASSIGNMENTS & HOMEWORK SUBMISSIONS
// -------------------------------------------------------------
export interface Assignment {
  id: string;
  class_id: string;
  class_name: string;
  section: string; // 'ALL' or specific section like 'A'
  subject_id: string;
  subject_name: string;
  title: string;
  description: string;
  assigned_date: string;
  due_date: string;
  max_marks: number;
  attachment_url?: string;
  teacher_name: string;
  status: 'ACTIVE' | 'CLOSED';
}

export interface AssignmentSubmission {
  id: string;
  assignment_id: string;
  student_id: string;
  student_name: string;
  roll_number: number;
  class_id: string;
  section: string;
  submitted_at: string;
  file_name: string;
  file_url?: string;
  notes?: string;
  status: 'SUBMITTED' | 'GRADED';
  marks_awarded?: number;
  feedback?: string;
  graded_at?: string;
  graded_by?: string;
}

// -------------------------------------------------------------
// MENTOR - MENTEE SYSTEM
// -------------------------------------------------------------
export interface FacultyMentor {
  id: string;
  full_name: string;
  designation: string;
  department: string;
  email: string;
  phone: string;
  office_location: string;
  office_hours: string;
  bio: string;
  photo_url: string;
  assigned_classes: string[]; // class IDs
}

export interface MentorMeetingLog {
  id: string;
  mentor_id: string;
  student_id: string;
  student_name: string;
  meeting_date: string;
  agenda: string;
  discussion_summary: string;
  action_items: string[];
  next_meeting_date?: string;
}

export interface MentorMeetingRequest {
  id: string;
  student_id: string;
  student_name: string;
  mentor_id: string;
  requested_date: string;
  preferred_time: string;
  topic: string;
  message: string;
  status: 'PENDING' | 'ACCEPTED' | 'COMPLETED' | 'RESCHEDULED';
  created_at: string;
  response_notes?: string;
}

