import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  ClassRoom,
  StudentProfile,
  TeacherProfile,
  Subject,
  ExamTerm,
  ResultBatch,
  StudentResultEntry,
  AuditLogEntry,
  SchoolActivity,
  SchoolEvent,
  ClassAnalyticsSummary,
  ExcelParsedRow,
  ExcelValidationReport,
  HeroSlide,
  StudentStory,
  Course,
  Chapter,
  VideoLesson,
  StudentLessonProgress,
  ClassTimetable,
  TimetablePeriod,
  AttendanceRecord,
  AttendanceStatus,
  LeaveApplication,
  SchoolAnnouncement,
  Assignment,
  AssignmentSubmission,
  FacultyMentor,
  MentorMeetingLog,
  MentorMeetingRequest,
} from '../types';
import { apiRequest, apiDownloadBlob } from '../services/api';
import { useAuth } from './AuthContext';

interface DataContextType {
  classes: ClassRoom[];
  subjects: Subject[];
  exams: ExamTerm[];
  students: StudentProfile[];
  teachers: TeacherProfile[];
  resultBatches: ResultBatch[];
  results: StudentResultEntry[];
  auditLogs: AuditLogEntry[];
  activities: SchoolActivity[];
  events: SchoolEvent[];
  heroSlides: HeroSlide[];
  studentStories: StudentStory[];
  isLoadingData: boolean;
  refreshData: () => Promise<void>;

  // Student Profile & Approval Actions
  createOrUpdateStudentProfile: (
    profile: Omit<StudentProfile, 'id' | 'created_at' | 'updated_at'> & { id?: string }
  ) => Promise<StudentProfile>;
  approveStudentRegistration: (studentId: string) => Promise<void>;
  rejectStudentRegistration: (studentId: string) => Promise<void>;
  adminUpdateStudent: (studentId: string, updates: Partial<StudentProfile>, adminEmail: string) => Promise<void>;
  adminDeleteStudent: (studentId: string, adminEmail: string) => Promise<void>;

  // Teacher & Faculty Approval Actions
  approveTeacherRegistration: (teacherId: string) => Promise<void>;
  adminAddTeacher: (teacher: Partial<TeacherProfile> & { email: string; full_name: string; password?: string }) => Promise<void>;
  adminUpdateTeacher: (teacherId: string, updates: Partial<TeacherProfile>) => Promise<void>;
  adminDeleteTeacher: (teacherId: string) => Promise<void>;

  // Roll Number Automation Actions
  toggleRollNumberLock: (classId: string, adminEmail: string) => Promise<void>;
  recalculateRollNumbers: (classId: string, section: string, adminEmail: string) => Promise<void>;

  // Excel Results Actions
  parseAndValidateExcelData: (
    fileContent: string | ArrayBuffer,
    fileName: string,
    classId: string,
    section: string,
    examId: string
  ) => { rows: ExcelParsedRow[]; report: ExcelValidationReport };
  validateExcelFileRemote: (
    file: File,
    classId: string,
    section: string
  ) => Promise<{ rows: ExcelParsedRow[]; report: ExcelValidationReport }>;
  saveDraftResults: (
    classId: string,
    section: string,
    examId: string,
    parsedRows: ExcelParsedRow[],
    adminEmail: string
  ) => Promise<ResultBatch>;
  saveManualStudentMarks: (studentId: string, examId: string, marks: Record<string, number>) => Promise<void>;
  publishResultBatch: (batchId: string, adminEmail: string) => Promise<void>;
  unpublishResultBatch: (batchId: string, adminEmail: string) => Promise<void>;
  downloadStudentResultPdf: (examId: string, studentName?: string) => Promise<void>;

  // Analytics
  getClassAnalytics: (classId: string, section?: string, examId?: string) => ClassAnalyticsSummary;
  fetchClassAnalyticsRemote: (classId: string, section?: string, examId?: string) => Promise<ClassAnalyticsSummary>;

  // Content (Activities & Events) CRUD
  addActivity: (activity: Omit<SchoolActivity, 'id'>, adminEmail: string) => Promise<void>;
  updateActivity: (id: string, activity: Partial<SchoolActivity>, adminEmail: string) => Promise<void>;
  deleteActivity: (id: string, adminEmail: string) => Promise<void>;
  addEvent: (event: Omit<SchoolEvent, 'id'>, adminEmail: string) => Promise<void>;
  updateEvent: (id: string, event: Partial<SchoolEvent>, adminEmail: string) => Promise<void>;
  deleteEvent: (id: string, adminEmail: string) => Promise<void>;

  // Hero Slider Admin Actions
  addHeroSlide: (slide: Omit<HeroSlide, 'id'>, adminEmail: string) => Promise<void>;
  updateHeroSlide: (id: string, updates: Partial<HeroSlide>, adminEmail: string) => Promise<void>;
  deleteHeroSlide: (id: string, adminEmail: string) => Promise<void>;

  // Academic Courses & Chapter-wise Videos
  courses: Course[];
  chapters: Chapter[];
  videoLessons: VideoLesson[];
  lessonProgress: StudentLessonProgress[];
  addCourse: (course: Omit<Course, 'id'>, adminEmail: string) => Promise<void>;
  updateCourse: (id: string, updates: Partial<Course>, adminEmail: string) => Promise<void>;
  deleteCourse: (id: string, adminEmail: string) => Promise<void>;
  addChapter: (chapter: Omit<Chapter, 'id'>, adminEmail: string) => Promise<void>;
  updateChapter: (id: string, updates: Partial<Chapter>, adminEmail: string) => Promise<void>;
  deleteChapter: (id: string, adminEmail: string) => Promise<void>;
  addVideoLesson: (lesson: Omit<VideoLesson, 'id' | 'created_at'>, adminEmail: string) => Promise<void>;
  updateVideoLesson: (id: string, updates: Partial<VideoLesson>, adminEmail: string) => Promise<void>;
  deleteVideoLesson: (id: string, adminEmail: string) => Promise<void>;
  toggleLessonCompleted: (studentId: string, lessonId: string) => Promise<void>;

  // Timetables
  timetables: ClassTimetable[];
  updateTimetablePeriod: (
    classId: string,
    section: string,
    day: string,
    periodNumber: number,
    periodData: Partial<TimetablePeriod>,
    adminEmail: string
  ) => Promise<void>;
  saveClassTimetable: (timetable: ClassTimetable, adminEmail: string) => Promise<void>;

  // Attendance & Leaves
  attendanceRecords: AttendanceRecord[];
  leaveApplications: LeaveApplication[];
  markAttendanceBatch: (
    classId: string,
    section: string,
    date: string,
    entries: { student_id: string; student_name: string; roll_number: number; status: AttendanceStatus; remarks?: string }[],
    adminEmail: string
  ) => Promise<void>;
  submitLeaveApplication: (app: Omit<LeaveApplication, 'id' | 'applied_at' | 'status'>) => Promise<void>;
  reviewLeaveApplication: (id: string, status: 'APPROVED' | 'REJECTED', adminEmail: string) => Promise<void>;

  // Announcements
  announcements: SchoolAnnouncement[];
  addAnnouncement: (announcement: Omit<SchoolAnnouncement, 'id'>, adminEmail: string) => Promise<void>;
  updateAnnouncement: (id: string, updates: Partial<SchoolAnnouncement>, adminEmail: string) => Promise<void>;
  deleteAnnouncement: (id: string, adminEmail: string) => Promise<void>;

  // Assignments & Submissions
  assignments: Assignment[];
  assignmentSubmissions: AssignmentSubmission[];
  addAssignment: (assignment: Omit<Assignment, 'id'>, adminEmail: string) => Promise<void>;
  updateAssignment: (id: string, updates: Partial<Assignment>, adminEmail: string) => Promise<void>;
  deleteAssignment: (id: string, adminEmail: string) => Promise<void>;
  submitAssignment: (subm: Omit<AssignmentSubmission, 'id' | 'submitted_at' | 'status'>) => Promise<void>;
  gradeAssignmentSubmission: (id: string, marks: number, feedback: string, adminEmail: string) => Promise<void>;

  // Mentors & Mentee Guidance
  mentors: FacultyMentor[];
  mentorMeetingLogs: MentorMeetingLog[];
  mentorMeetingRequests: MentorMeetingRequest[];
  assignStudentMentor: (mentorId: string, classId: string, adminEmail: string) => Promise<void>;
  requestMentorMeeting: (req: Omit<MentorMeetingRequest, 'id' | 'created_at' | 'status'>) => Promise<void>;
  updateMentorMeetingRequest: (
    id: string,
    status: MentorMeetingRequest['status'],
    responseNotes?: string,
    adminEmail?: string
  ) => Promise<void>;
  addMentorMeetingLog: (log: Omit<MentorMeetingLog, 'id'>, adminEmail: string) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, isAdmin, isTeacher, isStudent, updateCurrentStudentProfile } = useAuth();

  const [classes, setClasses] = useState<ClassRoom[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [exams, setExams] = useState<ExamTerm[]>([]);
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [teachers, setTeachers] = useState<TeacherProfile[]>([]);
  const [resultBatches, setResultBatches] = useState<ResultBatch[]>([]);
  const [results, setResults] = useState<StudentResultEntry[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [activities, setActivities] = useState<SchoolActivity[]>([]);
  const [events, setEvents] = useState<SchoolEvent[]>([]);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([]);
  const [studentStories, setStudentStories] = useState<StudentStory[]>([]);

  const [courses, setCourses] = useState<Course[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [videoLessons, setVideoLessons] = useState<VideoLesson[]>([]);
  const [lessonProgress, setLessonProgress] = useState<StudentLessonProgress[]>([]);
  const [timetables, setTimetables] = useState<ClassTimetable[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [leaveApplications, setLeaveApplications] = useState<LeaveApplication[]>([]);
  const [announcements, setAnnouncements] = useState<SchoolAnnouncement[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [assignmentSubmissions, setAssignmentSubmissions] = useState<AssignmentSubmission[]>([]);
  const [mentors, setMentors] = useState<FacultyMentor[]>([]);
  const [mentorMeetingLogs, setMentorMeetingLogs] = useState<MentorMeetingLog[]>([]);
  const [mentorMeetingRequests, setMentorMeetingRequests] = useState<MentorMeetingRequest[]>([]);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);

  const refreshData = useCallback(async () => {
    setIsLoadingData(true);
    try {
      const pub = await apiRequest<any>('/public/bootstrap');
      setClasses(pub.classes || []);
      setSubjects(pub.subjects || []);
      setExams(pub.exams || []);
      setHeroSlides(pub.hero_slides || []);
      setActivities(pub.activities || []);
      setStudentStories(pub.student_stories || []);

      if (currentUser) {
        const lms = await apiRequest<any>('/lms/bootstrap');
        setCourses(lms.courses || []);
        setChapters(lms.chapters || []);
        setVideoLessons(lms.video_lessons || []);
        setLessonProgress(lms.lesson_progress || []);
        setTimetables(lms.timetables || []);
        setAttendanceRecords(lms.attendance_records || []);
        setLeaveApplications(lms.leave_applications || []);
        setAnnouncements(lms.announcements || []);
        setEvents(lms.events || []);
        setAssignments(lms.assignments || []);
        setAssignmentSubmissions(lms.assignment_submissions || []);
        setMentors(lms.mentors || []);
        setMentorMeetingLogs(lms.mentor_meeting_logs || []);
        setMentorMeetingRequests(lms.mentor_meeting_requests || []);

        if (isAdmin || isTeacher) {
          const adm = await apiRequest<any>('/admin/bootstrap');
          setStudents(adm.students || []);
          setTeachers(adm.teachers || []);
          setResultBatches(adm.result_batches || []);
          setResults(adm.results || []);
          setAuditLogs(adm.audit_logs || []);
        } else if (isStudent) {
          const resData = await apiRequest<any>('/students/results/me');
          setResultBatches(resData.batches || (resData.batch ? [resData.batch] : []));
          setResults(resData.results || []);
        }
      } else {
        setStudents([]);
        setTeachers([]);
        setResultBatches([]);
        setResults([]);
        setAuditLogs([]);
        setEvents([]);
        setCourses([]);
        setChapters([]);
        setVideoLessons([]);
        setLessonProgress([]);
        setTimetables([]);
        setAttendanceRecords([]);
        setLeaveApplications([]);
        setAnnouncements([]);
        setAssignments([]);
        setAssignmentSubmissions([]);
        setMentors([]);
        setMentorMeetingLogs([]);
        setMentorMeetingRequests([]);
      }
    } catch (err) {
      console.error('Failed to hydrate backend data:', err);
    } finally {
      setIsLoadingData(false);
    }
  }, [currentUser, isAdmin, isTeacher, isStudent]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Student Profile Create/Update & Admin Approve/Delete
  const createOrUpdateStudentProfile = async (
    profileData: Omit<StudentProfile, 'id' | 'created_at' | 'updated_at'> & { id?: string }
  ): Promise<StudentProfile> => {
    if (isAdmin || isTeacher) {
      const created = await apiRequest<StudentProfile>('/admin/students', {
        method: 'POST',
        body: JSON.stringify({
          email: profileData.email,
          full_name: profileData.full_name,
          class_id: profileData.class_id,
          section: profileData.section,
          date_of_birth: profileData.date_of_birth,
          gender: profileData.gender,
          guardian_name: profileData.guardian_name,
          guardian_phone: profileData.guardian_phone,
          address: profileData.address,
          photo_url: profileData.photo_url,
          academic_year: profileData.academic_year || '2025-2026',
        }),
      });
      await refreshData();
      return created;
    } else {
      const saved = await apiRequest<StudentProfile>('/students/profile', {
        method: 'POST',
        body: JSON.stringify({
          full_name: profileData.full_name,
          class_id: profileData.class_id,
          section: profileData.section,
          date_of_birth: profileData.date_of_birth,
          gender: profileData.gender,
          guardian_name: profileData.guardian_name,
          guardian_phone: profileData.guardian_phone,
          address: profileData.address,
          photo_url: profileData.photo_url,
          academic_year: profileData.academic_year || '2025-2026',
        }),
      });
      updateCurrentStudentProfile(saved);
      return saved;
    }
  };

  const approveStudentRegistration = async (studentId: string) => {
    await apiRequest(`/admin/students/${studentId}/approve`, { method: 'POST' });
    await refreshData();
  };

  const rejectStudentRegistration = async (studentId: string) => {
    await apiRequest(`/admin/students/${studentId}/reject`, { method: 'POST' });
    await refreshData();
  };

  const adminUpdateStudent = async (
    studentId: string,
    updates: Partial<StudentProfile>,
    _adminEmail: string
  ) => {
    const updated = await apiRequest<StudentProfile>(`/admin/students/${studentId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    setStudents((prev) => prev.map((s) => (s.id === studentId ? updated : s)));
  };

  const adminDeleteStudent = async (studentId: string, _adminEmail: string) => {
    await apiRequest(`/admin/students/${studentId}`, { method: 'DELETE' });
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
  };

  // Teacher CRUD & Approvals
  const approveTeacherRegistration = async (teacherId: string) => {
    await apiRequest(`/admin/teachers/${teacherId}/approve`, { method: 'POST' });
    await refreshData();
  };

  const adminAddTeacher = async (
    teacher: Partial<TeacherProfile> & { email: string; full_name: string; password?: string }
  ) => {
    const created = await apiRequest<TeacherProfile>('/admin/teachers', {
      method: 'POST',
      body: JSON.stringify(teacher),
    });
    setTeachers((prev) => [created, ...prev]);
    await refreshData();
  };

  const adminUpdateTeacher = async (teacherId: string, updates: Partial<TeacherProfile>) => {
    const updated = await apiRequest<TeacherProfile>(`/admin/teachers/${teacherId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    setTeachers((prev) => prev.map((t) => (t.id === teacherId ? updated : t)));
    await refreshData();
  };

  const adminDeleteTeacher = async (teacherId: string) => {
    await apiRequest(`/admin/teachers/${teacherId}`, { method: 'DELETE' });
    setTeachers((prev) => prev.filter((t) => t.id !== teacherId));
    await refreshData();
  };

  // Roll Number Actions
  const toggleRollNumberLock = async (classId: string, _adminEmail: string) => {
    const updatedCls = await apiRequest<ClassRoom>(`/admin/classes/${classId}/toggle-lock`, {
      method: 'POST',
    });
    setClasses((prev) => prev.map((c) => (c.id === classId ? updatedCls : c)));
  };

  const recalculateRollNumbers = async (classId: string, section: string, _adminEmail: string) => {
    await apiRequest(`/admin/classes/${classId}/recalculate-rolls?section=${encodeURIComponent(section)}`, {
      method: 'POST',
    });
    await refreshData();
  };

  // Client CSV parser fallback (for instant sample-data load) + Remote Excel/CSV backend validation
  const parseAndValidateExcelData = (
    fileContent: string | ArrayBuffer,
    _fileName: string,
    classId: string,
    section: string,
    _examId: string
  ): { rows: ExcelParsedRow[]; report: ExcelValidationReport } => {
    const text = typeof fileContent === 'string' ? fileContent : new TextDecoder().decode(fileContent);
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    const classStudents = students.filter(
      (s) => s.class_id === classId && s.section === section && s.status === 'ACTIVE'
    );
    const validRollMap = new Map(classStudents.map((s) => [s.roll_number, s.full_name]));

    const parsedRows: ExcelParsedRow[] = [];
    const seenRolls = new Set<number>();
    const duplicateRolls = new Set<number>();
    const outOfRangeList: { row: number; subject: string; value: number }[] = [];
    const unmatchedRolls = new Set<number>();

    const startIndex = lines[0]?.toLowerCase().includes('roll') ? 1 : 0;
    for (let i = startIndex; i < lines.length; i++) {
      const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
      if (cols.length < 2) continue;

      const rawRoll = parseInt(cols[0], 10);
      const studentName = cols[1] || '';
      const errors: string[] = [];
      let rollNum: number | null = null;
      if (isNaN(rawRoll) || rawRoll <= 0) {
        errors.push(`Row ${i + 1}: Invalid roll number`);
      } else {
        rollNum = rawRoll;
        if (seenRolls.has(rollNum)) {
          duplicateRolls.add(rollNum);
          errors.push(`Row ${i + 1}: Duplicate roll #${rollNum}`);
        } else {
          seenRolls.add(rollNum);
        }
        if (!validRollMap.has(rollNum)) {
          unmatchedRolls.add(rollNum);
          errors.push(`Row ${i + 1}: Roll #${rollNum} not in class roster`);
        }
      }

      const marksMap: Record<string, number | null> = {};
      subjects.forEach((sub, subIdx) => {
        const valStr = cols[2 + subIdx];
        if (valStr === undefined || valStr === '') {
          marksMap[sub.code] = null;
          errors.push(`Missing score for ${sub.name}`);
        } else {
          const valNum = parseFloat(valStr);
          if (isNaN(valNum)) {
            marksMap[sub.code] = null;
            errors.push(`Invalid number for ${sub.name}`);
          } else if (valNum < 0 || valNum > sub.max_marks) {
            marksMap[sub.code] = valNum;
            errors.push(`Out of bounds (0-${sub.max_marks}) for ${sub.name}`);
            outOfRangeList.push({ row: i + 1, subject: sub.name, value: valNum });
          } else {
            marksMap[sub.code] = valNum;
          }
        }
      });

      parsedRows.push({
        row_index: i + 1,
        roll_number: rollNum,
        student_name: studentName || (rollNum && validRollMap.get(rollNum)) || 'Unknown',
        marks: marksMap,
        errors,
        is_valid: errors.length === 0,
      });
    }

    return {
      rows: parsedRows,
      report: {
        total_rows: parsedRows.length,
        valid_rows: parsedRows.filter((r) => r.is_valid).length,
        error_rows: parsedRows.filter((r) => !r.is_valid).length,
        matched_students: seenRolls.size - unmatchedRolls.size,
        unmatched_roll_numbers: Array.from(unmatchedRolls),
        duplicate_roll_numbers: Array.from(duplicateRolls),
        out_of_range_marks: outOfRangeList,
      },
    };
  };

  const validateExcelFileRemote = async (file: File, classId: string, section: string) => {
    const form = new FormData();
    form.append('file', file);
    form.append('class_id', classId);
    form.append('section', section);
    return apiRequest<{ rows: ExcelParsedRow[]; report: ExcelValidationReport }>('/results/upload/validate', {
      method: 'POST',
      body: form,
    });
  };

  const saveDraftResults = async (
    classId: string,
    section: string,
    examId: string,
    parsedRows: ExcelParsedRow[],
    _adminEmail: string
  ): Promise<ResultBatch> => {
    const data = await apiRequest<{ batch: ResultBatch; results: StudentResultEntry[] }>(
      '/results/batch/draft',
      {
        method: 'POST',
        body: JSON.stringify({ class_id: classId, section, exam_id: examId, parsed_rows: parsedRows }),
      }
    );
    await refreshData();
    return data.batch;
  };

  const saveManualStudentMarks = async (
    studentId: string,
    examId: string,
    marks: Record<string, number>
  ) => {
    await apiRequest('/results/manual', {
      method: 'POST',
      body: JSON.stringify({ student_id: studentId, exam_id: examId, marks }),
    });
    await refreshData();
  };

  const publishResultBatch = async (batchId: string, _adminEmail: string) => {
    await apiRequest('/results/batch/publish', {
      method: 'POST',
      body: JSON.stringify({ batch_id: batchId, confirm_reviewed: true }),
    });
    await refreshData();
  };

  const unpublishResultBatch = async (batchId: string, _adminEmail: string) => {
    await apiRequest(`/results/batch/${batchId}/unpublish`, { method: 'POST' });
    await refreshData();
  };

  const downloadStudentResultPdf = async (examId: string, studentName = 'Student') => {
    const blob = await apiDownloadBlob(`/students/results/download-pdf?exam_id=${encodeURIComponent(examId)}`);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ReportCard_${studentName.replace(/\s+/g, '_')}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Analytics (sync calculation from loaded DB state + remote API endpoint)
  const getClassAnalytics = (classId: string, section?: string, examId?: string): ClassAnalyticsSummary => {
    const classObj = classes.find((c) => c.id === classId);
    const targetExam = examId ? exams.find((e) => e.id === examId) : exams[0];
    const classStudents = students.filter(
      (s) => s.class_id === classId && (!section || s.section === section) && s.status === 'ACTIVE'
    );
    const studentIds = new Set(classStudents.map((s) => s.id));
    const matchingResults = results.filter(
      (r) => studentIds.has(r.student_id) && (!examId || !r.exam_id || r.exam_id === examId)
    );

    const totals: Record<
      string,
      { student_id: string; student_name: string; roll_number: number; total: number; max: number; passedAll: boolean; weakSubjects: string[] }
    > = {};

    classStudents.forEach((st) => {
      totals[st.id] = {
        student_id: st.id,
        student_name: st.full_name,
        roll_number: st.roll_number || 0,
        total: 0,
        max: 0,
        passedAll: true,
        weakSubjects: [],
      };
    });

    matchingResults.forEach((res) => {
      if (totals[res.student_id]) {
        totals[res.student_id].total += res.marks_obtained;
        totals[res.student_id].max += res.max_marks;
        if (!res.is_pass) {
          totals[res.student_id].passedAll = false;
          totals[res.student_id].weakSubjects.push(res.subject_name);
        }
      }
    });

    const aggregates = Object.values(totals).map((st) => {
      const pct = st.max > 0 ? Number(((st.total / st.max) * 100).toFixed(1)) : 0;
      let grade = 'F';
      if (pct >= 90) grade = 'A+';
      else if (pct >= 80) grade = 'A';
      else if (pct >= 70) grade = 'B';
      else if (pct >= 60) grade = 'C';
      else if (pct >= 50) grade = 'D';
      else if (pct >= 40) grade = 'E';
      return { ...st, percentage: pct, grade };
    });

    aggregates.sort((a, b) => b.percentage - a.percentage);
    const appeared = aggregates.filter((a) => a.max > 0).length;
    const passed = aggregates.filter((a) => a.passedAll && a.max > 0).length;
    const scores = aggregates.filter((a) => a.max > 0).map((a) => a.percentage);

    const gradeCounts: Record<string, number> = { 'A+': 0, A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 };
    aggregates.filter((a) => a.max > 0).forEach((a) => {
      if (gradeCounts[a.grade] !== undefined) gradeCounts[a.grade]++;
    });

    const bins = [
      { bin: '< 40% (Fail)', min: 0, max: 39.9, count: 0 },
      { bin: '40% - 59%', min: 40, max: 59.9, count: 0 },
      { bin: '60% - 74%', min: 60, max: 74.9, count: 0 },
      { bin: '75% - 89%', min: 75, max: 89.9, count: 0 },
      { bin: '90% - 100%', min: 90, max: 100, count: 0 },
    ];
    aggregates.filter((a) => a.max > 0).forEach((a) => {
      const b = bins.find((bn) => a.percentage >= bn.min && a.percentage <= bn.max);
      if (b) b.count++;
    });

    const ranked = aggregates.map((a, idx) => ({
      student_id: a.student_id,
      student_name: a.student_name,
      roll_number: a.roll_number,
      total_marks: a.total,
      percentage: a.percentage,
      grade: a.grade,
      rank: idx + 1,
    }));

    return {
      class_id: classId,
      class_name: classObj?.name || classId,
      exam_name: targetExam?.name || 'Examination',
      total_students: classStudents.length,
      appeared_students: appeared,
      pass_percentage: appeared > 0 ? Number(((passed / appeared) * 100).toFixed(1)) : 0,
      class_average: scores.length > 0 ? Number((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)) : 0,
      highest_score: scores.length > 0 ? Math.max(...scores) : 0,
      lowest_score: scores.length > 0 ? Math.min(...scores) : 0,
      subject_averages: subjects.map((sub) => {
        const subRes = matchingResults.filter((r) => r.subject_id === sub.id);
        return {
          subject: sub.name,
          average: subRes.length > 0 ? Number((subRes.reduce((s, r) => s + r.marks_obtained, 0) / subRes.length).toFixed(1)) : 0,
          pass_rate: subRes.length > 0 ? Number(((subRes.filter((r) => r.is_pass).length / subRes.length) * 100).toFixed(1)) : 0,
        };
      }),
      grade_distribution: Object.entries(gradeCounts).map(([grade, count]) => ({
        grade,
        count,
        percentage: appeared > 0 ? Number(((count / appeared) * 100).toFixed(1)) : 0,
      })),
      score_histogram: bins.map((bn) => ({ bin: bn.bin, count: bn.count })),
      top_performers: ranked.slice(0, 5),
      lowest_performers: ranked.slice(-5).reverse(),
      at_risk_students: aggregates
        .filter((a) => a.max > 0 && (a.percentage < 55 || a.weakSubjects.length > 0))
        .map((a) => ({
          student_id: a.student_id,
          student_name: a.student_name,
          roll_number: a.roll_number,
          percentage: a.percentage,
          weak_subjects: a.weakSubjects,
          risk_level: a.weakSubjects.length >= 2 || a.percentage < 40 ? 'HIGH' : 'MODERATE',
          risk_factor: `Aggregate ${a.percentage}%. Focus areas: ${a.weakSubjects.join(', ') || 'Borderline cohort score'}`,
        })),
    };
  };

  const fetchClassAnalyticsRemote = async (classId: string, section?: string, examId?: string) => {
    const q = new URLSearchParams();
    if (section) q.set('section', section);
    if (examId) q.set('exam_id', examId);
    return apiRequest<ClassAnalyticsSummary>(`/analytics/class/${classId}?${q.toString()}`);
  };

  // Activities CRUD
  const addActivity = async (activity: Omit<SchoolActivity, 'id'>) => {
    const created = await apiRequest<SchoolActivity>('/content/activities', {
      method: 'POST',
      body: JSON.stringify(activity),
    });
    setActivities((prev) => [created, ...prev]);
  };
  const updateActivity = async (id: string, updates: Partial<SchoolActivity>) => {
    const updated = await apiRequest<SchoolActivity>(`/content/activities/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    setActivities((prev) => prev.map((a) => (a.id === id ? updated : a)));
  };
  const deleteActivity = async (id: string) => {
    await apiRequest(`/content/activities/${id}`, { method: 'DELETE' });
    setActivities((prev) => prev.filter((a) => a.id !== id));
  };

  // Events CRUD
  const addEvent = async (event: Omit<SchoolEvent, 'id'>) => {
    const created = await apiRequest<SchoolEvent>('/content/events', {
      method: 'POST',
      body: JSON.stringify(event),
    });
    setEvents((prev) => [created, ...prev]);
  };
  const updateEvent = async (id: string, updates: Partial<SchoolEvent>) => {
    const updated = await apiRequest<SchoolEvent>(`/content/events/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    setEvents((prev) => prev.map((e) => (e.id === id ? updated : e)));
  };
  const deleteEvent = async (id: string) => {
    await apiRequest(`/content/events/${id}`, { method: 'DELETE' });
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  // Hero Slides CRUD
  const addHeroSlide = async (slide: Omit<HeroSlide, 'id'>) => {
    const created = await apiRequest<HeroSlide>('/content/hero-slides', {
      method: 'POST',
      body: JSON.stringify(slide),
    });
    setHeroSlides((prev) => [...prev, created]);
  };
  const updateHeroSlide = async (id: string, updates: Partial<HeroSlide>) => {
    const updated = await apiRequest<HeroSlide>(`/content/hero-slides/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    setHeroSlides((prev) => prev.map((s) => (s.id === id ? updated : s)));
  };
  const deleteHeroSlide = async (id: string) => {
    await apiRequest(`/content/hero-slides/${id}`, { method: 'DELETE' });
    setHeroSlides((prev) => prev.filter((s) => s.id !== id));
  };

  // Courses, Chapters, Video Lessons, Progress
  const addCourse = async (course: Omit<Course, 'id'>) => {
    const created = await apiRequest<Course>('/lms/courses', {
      method: 'POST',
      body: JSON.stringify(course),
    });
    setCourses((prev) => [created, ...prev]);
  };
  const updateCourse = async (id: string, updates: Partial<Course>) => {
    const updated = await apiRequest<Course>(`/lms/courses/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    setCourses((prev) => prev.map((c) => (c.id === id ? updated : c)));
  };
  const deleteCourse = async (id: string) => {
    await apiRequest(`/lms/courses/${id}`, { method: 'DELETE' });
    setCourses((prev) => prev.filter((c) => c.id !== id));
  };

  const addChapter = async (ch: Omit<Chapter, 'id'>) => {
    const created = await apiRequest<Chapter>('/lms/chapters', {
      method: 'POST',
      body: JSON.stringify(ch),
    });
    setChapters((prev) => [...prev, created]);
  };
  const updateChapter = async (id: string, updates: Partial<Chapter>) => {
    const updated = await apiRequest<Chapter>(`/lms/chapters/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    setChapters((prev) => prev.map((c) => (c.id === id ? updated : c)));
  };
  const deleteChapter = async (id: string) => {
    await apiRequest(`/lms/chapters/${id}`, { method: 'DELETE' });
    setChapters((prev) => prev.filter((c) => c.id !== id));
  };

  const addVideoLesson = async (lesson: Omit<VideoLesson, 'id' | 'created_at'>) => {
    const created = await apiRequest<VideoLesson>('/lms/videos', {
      method: 'POST',
      body: JSON.stringify(lesson),
    });
    setVideoLessons((prev) => [...prev, created]);
  };
  const updateVideoLesson = async (id: string, updates: Partial<VideoLesson>) => {
    const updated = await apiRequest<VideoLesson>(`/lms/videos/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    setVideoLessons((prev) => prev.map((l) => (l.id === id ? updated : l)));
  };
  const deleteVideoLesson = async (id: string) => {
    await apiRequest(`/lms/videos/${id}`, { method: 'DELETE' });
    setVideoLessons((prev) => prev.filter((l) => l.id !== id));
  };

  const toggleLessonCompleted = async (studentId: string, lessonId: string) => {
    const updated = await apiRequest<StudentLessonProgress>('/lms/lesson-progress/toggle', {
      method: 'POST',
      body: JSON.stringify({ student_id: studentId, lesson_id: lessonId }),
    });
    setLessonProgress((prev) => {
      const exists = prev.some((p) => p.student_id === updated.student_id && p.lesson_id === updated.lesson_id);
      if (exists) {
        return prev.map((p) =>
          p.student_id === updated.student_id && p.lesson_id === updated.lesson_id ? updated : p
        );
      }
      return [...prev, updated];
    });
  };

  // Timetables
  const saveClassTimetable = async (timetable: ClassTimetable) => {
    const saved = await apiRequest<ClassTimetable>('/lms/timetables', {
      method: 'PUT',
      body: JSON.stringify(timetable),
    });
    setTimetables((prev) => {
      const exists = prev.some((t) => t.id === saved.id || (t.class_id === saved.class_id && t.section === saved.section));
      if (exists) {
        return prev.map((t) => (t.class_id === saved.class_id && t.section === saved.section ? saved : t));
      }
      return [...prev, saved];
    });
  };

  const updateTimetablePeriod = async (
    classId: string,
    section: string,
    day: string,
    periodNumber: number,
    periodData: Partial<TimetablePeriod>
  ) => {
    const target = timetables.find((t) => t.class_id === classId && t.section === section);
    if (!target) return;
    const updatedSchedule = target.weekly_schedule.map((d) =>
      d.day === day
        ? {
            ...d,
            periods: d.periods.map((p) => (p.period_number === periodNumber ? { ...p, ...periodData } : p)),
          }
        : d
    );
    await saveClassTimetable({ ...target, weekly_schedule: updatedSchedule });
  };

  // Attendance & Leaves
  const markAttendanceBatch = async (
    classId: string,
    section: string,
    date: string,
    entries: { student_id: string; student_name: string; roll_number: number; status: AttendanceStatus; remarks?: string }[]
  ) => {
    const saved = await apiRequest<AttendanceRecord[]>('/lms/attendance/batch', {
      method: 'POST',
      body: JSON.stringify({ class_id: classId, section, date, entries }),
    });
    setAttendanceRecords((prev) => {
      const filtered = prev.filter((r) => !(r.class_id === classId && r.section === section && r.date === date));
      return [...filtered, ...saved];
    });
  };

  const submitLeaveApplication = async (app: Omit<LeaveApplication, 'id' | 'applied_at' | 'status'>) => {
    const created = await apiRequest<LeaveApplication>('/lms/leaves', {
      method: 'POST',
      body: JSON.stringify(app),
    });
    setLeaveApplications((prev) => [created, ...prev]);
  };

  const reviewLeaveApplication = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    const updated = await apiRequest<LeaveApplication>(`/lms/leaves/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    setLeaveApplications((prev) => prev.map((l) => (l.id === id ? updated : l)));
  };

  // Announcements
  const addAnnouncement = async (announcement: Omit<SchoolAnnouncement, 'id'>) => {
    const created = await apiRequest<SchoolAnnouncement>('/content/announcements', {
      method: 'POST',
      body: JSON.stringify(announcement),
    });
    setAnnouncements((prev) => [created, ...prev]);
  };
  const updateAnnouncement = async (id: string, updates: Partial<SchoolAnnouncement>) => {
    const updated = await apiRequest<SchoolAnnouncement>(`/content/announcements/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    setAnnouncements((prev) => prev.map((a) => (a.id === id ? updated : a)));
  };
  const deleteAnnouncement = async (id: string) => {
    await apiRequest(`/content/announcements/${id}`, { method: 'DELETE' });
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
  };

  // Assignments & Submissions
  const addAssignment = async (assignment: Omit<Assignment, 'id'>) => {
    const created = await apiRequest<Assignment>('/lms/assignments', {
      method: 'POST',
      body: JSON.stringify(assignment),
    });
    setAssignments((prev) => [created, ...prev]);
  };
  const updateAssignment = async (id: string, updates: Partial<Assignment>) => {
    const updated = await apiRequest<Assignment>(`/lms/assignments/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    setAssignments((prev) => prev.map((a) => (a.id === id ? updated : a)));
  };
  const deleteAssignment = async (id: string) => {
    await apiRequest(`/lms/assignments/${id}`, { method: 'DELETE' });
    setAssignments((prev) => prev.filter((a) => a.id !== id));
  };
  const submitAssignment = async (subm: Omit<AssignmentSubmission, 'id' | 'submitted_at' | 'status'>) => {
    const saved = await apiRequest<AssignmentSubmission>('/lms/assignments/submit', {
      method: 'POST',
      body: JSON.stringify(subm),
    });
    setAssignmentSubmissions((prev) => [
      ...prev.filter((s) => !(s.assignment_id === saved.assignment_id && s.student_id === saved.student_id)),
      saved,
    ]);
  };
  const gradeAssignmentSubmission = async (id: string, marks: number, feedback: string) => {
    const updated = await apiRequest<AssignmentSubmission>(`/lms/submissions/${id}/grade`, {
      method: 'PATCH',
      body: JSON.stringify({ marks_awarded: marks, feedback }),
    });
    setAssignmentSubmissions((prev) => prev.map((s) => (s.id === id ? updated : s)));
  };

  // Mentors
  const assignStudentMentor = async (mentorId: string, classId: string) => {
    const updated = await apiRequest<FacultyMentor>('/lms/mentors/assign-class', {
      method: 'POST',
      body: JSON.stringify({ mentor_id: mentorId, class_id: classId }),
    });
    setMentors((prev) => prev.map((m) => (m.id === mentorId ? updated : m)));
  };
  const requestMentorMeeting = async (req: Omit<MentorMeetingRequest, 'id' | 'created_at' | 'status'>) => {
    const created = await apiRequest<MentorMeetingRequest>('/lms/mentors/requests', {
      method: 'POST',
      body: JSON.stringify(req),
    });
    setMentorMeetingRequests((prev) => [created, ...prev]);
  };
  const updateMentorMeetingRequest = async (
    id: string,
    status: MentorMeetingRequest['status'],
    responseNotes?: string
  ) => {
    const updated = await apiRequest<MentorMeetingRequest>(`/lms/mentors/requests/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, response_notes: responseNotes }),
    });
    setMentorMeetingRequests((prev) => prev.map((r) => (r.id === id ? updated : r)));
  };
  const addMentorMeetingLog = async (log: Omit<MentorMeetingLog, 'id'>) => {
    const created = await apiRequest<MentorMeetingLog>('/lms/mentors/logs', {
      method: 'POST',
      body: JSON.stringify(log),
    });
    setMentorMeetingLogs((prev) => [created, ...prev]);
  };

  return (
    <DataContext.Provider
      value={{
        classes,
        subjects,
        exams,
        students,
        teachers,
        resultBatches,
        results,
        auditLogs,
        activities,
        events,
        heroSlides,
        studentStories,
        isLoadingData,
        refreshData,
        createOrUpdateStudentProfile,
        approveStudentRegistration,
        rejectStudentRegistration,
        adminUpdateStudent,
        adminDeleteStudent,
        approveTeacherRegistration,
        adminAddTeacher,
        adminUpdateTeacher,
        adminDeleteTeacher,
        toggleRollNumberLock,
        recalculateRollNumbers,
        parseAndValidateExcelData,
        validateExcelFileRemote,
        saveDraftResults,
        saveManualStudentMarks,
        publishResultBatch,
        unpublishResultBatch,
        downloadStudentResultPdf,
        getClassAnalytics,
        fetchClassAnalyticsRemote,
        addActivity,
        updateActivity,
        deleteActivity,
        addEvent,
        updateEvent,
        deleteEvent,
        addHeroSlide,
        updateHeroSlide,
        deleteHeroSlide,
        courses,
        chapters,
        videoLessons,
        lessonProgress,
        addCourse,
        updateCourse,
        deleteCourse,
        addChapter,
        updateChapter,
        deleteChapter,
        addVideoLesson,
        updateVideoLesson,
        deleteVideoLesson,
        toggleLessonCompleted,
        timetables,
        updateTimetablePeriod,
        saveClassTimetable,
        attendanceRecords,
        leaveApplications,
        markAttendanceBatch,
        submitLeaveApplication,
        reviewLeaveApplication,
        announcements,
        addAnnouncement,
        updateAnnouncement,
        deleteAnnouncement,
        assignments,
        assignmentSubmissions,
        addAssignment,
        updateAssignment,
        deleteAssignment,
        submitAssignment,
        gradeAssignmentSubmission,
        mentors,
        mentorMeetingLogs,
        mentorMeetingRequests,
        assignStudentMentor,
        requestMentorMeeting,
        updateMentorMeetingRequest,
        addMentorMeetingLog,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
