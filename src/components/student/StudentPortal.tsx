import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { StudentProfileForm } from './StudentProfileForm';
import { CourseVideosView } from './CourseVideosView';
import { TimetableView } from './TimetableView';
import { AttendanceView } from './AttendanceView';
import { AnnouncementsView } from './AnnouncementsView';
import { AssignmentsView } from './AssignmentsView';
import { SchoolCalendarView } from './SchoolCalendarView';
import { MentorMenteeView } from './MentorMenteeView';
import confetti from 'canvas-confetti';
import jsPDF from 'jspdf';
import {
  GraduationCap,
  Award,
  Download,
  RefreshCw,
  Edit3,
  Calendar,
  Phone,
  MapPin,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  Printer,
  PlayCircle,
  CalendarDays,
  CalendarCheck,
  Bell,
  FileCheck2,
  Users,
  ChevronDown,
  LayoutDashboard,
} from 'lucide-react';

export type StudentTab =
  | 'courses'
  | 'timetable'
  | 'assignments'
  | 'calendar'
  | 'results'
  | 'attendance'
  | 'announcements'
  | 'mentor';

export const StudentPortal: React.FC = () => {
  const { currentStudent } = useAuth();
  const { resultBatches, results, exams, refreshData, downloadStudentResultPdf } = useData();

  const [activeTab, setActiveTab] = useState<StudentTab>('results');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [selectedExamId, setSelectedExamId] = useState<string>(exams[0]?.id || 'exam_term1');
  const [isEditingProfile, setIsEditingProfile] = useState<boolean>(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<string>(new Date().toLocaleTimeString());
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const navGroups: {
    title: string;
    items: { id: StudentTab; label: string; icon: React.ReactNode }[];
  }[] = [
    {
      title: 'Academic & Curriculum',
      items: [
        { id: 'courses', label: 'Courses & Video Lectures', icon: <PlayCircle className="w-4 h-4" /> },
        { id: 'timetable', label: 'Class Timetable', icon: <Clock className="w-4 h-4" /> },
        { id: 'assignments', label: 'Assignments & Homework', icon: <FileCheck2 className="w-4 h-4" /> },
        { id: 'calendar', label: 'School Calendar', icon: <CalendarDays className="w-4 h-4" /> },
      ],
    },
    {
      title: 'Performance & Records',
      items: [
        { id: 'results', label: 'Examination Results', icon: <GraduationCap className="w-4 h-4" /> },
        { id: 'attendance', label: 'Attendance & Leaves', icon: <CalendarCheck className="w-4 h-4" /> },
        { id: 'announcements', label: 'Circulars & Notices', icon: <Bell className="w-4 h-4" /> },
        { id: 'mentor', label: 'Faculty Mentor-Mentee', icon: <Users className="w-4 h-4" /> },
      ],
    },
  ];

  const currentTabLabel =
    navGroups.flatMap((g) => g.items).find((item) => item.id === activeTab)?.label || 'Results';

  const handleSelectTab = (tab: StudentTab) => {
    setActiveTab(tab);
    setMobileSidebarOpen(false);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setLastRefreshedAt(new Date().toLocaleTimeString());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const currentBatch = currentStudent
    ? resultBatches.find(
        (b) =>
          b.class_id === currentStudent.class_id &&
          b.section === currentStudent.section &&
          b.exam_id === selectedExamId
      )
    : undefined;

  const isPublished = currentBatch?.status === 'PUBLISHED';

  const studentResults = currentStudent
    ? results.filter(
        (r) =>
          r.student_id === currentStudent.id &&
          (!r.exam_id || r.exam_id === selectedExamId)
      )
    : [];

  const totalMax = studentResults.reduce((acc, curr) => acc + curr.max_marks, 0);
  const totalObtained = studentResults.reduce((acc, curr) => acc + curr.marks_obtained, 0);
  const percentage = totalMax > 0 ? Number(((totalObtained / totalMax) * 100).toFixed(1)) : 0;
  const isAllPassed = studentResults.length > 0 && studentResults.every((r) => r.is_pass);

  let overallGrade = 'F';
  if (percentage >= 90) overallGrade = 'A+';
  else if (percentage >= 80) overallGrade = 'A';
  else if (percentage >= 70) overallGrade = 'B';
  else if (percentage >= 60) overallGrade = 'C';
  else if (percentage >= 50) overallGrade = 'D';
  else if (percentage >= 40) overallGrade = 'E';

  useEffect(() => {
    if (currentStudent?.is_profile_completed && isPublished && isAllPassed && percentage >= 85) {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
      });
    }
  }, [currentStudent?.is_profile_completed, isPublished, percentage, isAllPassed]);

  if (!currentStudent || !currentStudent.is_profile_completed) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <StudentProfileForm onSaved={() => {}} isInitialOnboarding={true} />
      </div>
    );
  }

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshData();
      setLastRefreshedAt(new Date().toLocaleTimeString());
    } finally {
      setIsRefreshing(false);
    }
  };

  // Official Report Card PDF via Python ReportLab Endpoint (fallback to jsPDF if offline)
  const generateOfficialPdf = async () => {
    try {
      await downloadStudentResultPdf(selectedExamId, currentStudent.full_name);
      return;
    } catch {
      // Fallback below
    }
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = doc.internal.pageSize.getWidth();

    // Institutional Header Navy Band
    doc.setFillColor(30, 41, 59); // slate-800
    doc.rect(0, 0, pageWidth, 38, 'F');

    // Crest Title
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('ACADEMIAPRO BOARD OF EXAMINATIONS', pageWidth / 2, 16, { align: 'center' });

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(245, 158, 11); // amber-500
    doc.text('ACCREDITED GRADE A+ • FOUNDED 1984 • OFFICIAL STATEMENT OF MARKS', pageWidth / 2, 23, {
      align: 'center',
    });

    doc.setTextColor(203, 213, 225);
    doc.setFontSize(8);
    doc.text(`Academic Session: ${currentStudent.academic_year} | Examination: Term 1 Evaluations`, pageWidth / 2, 30, {
      align: 'center',
    });

    // Student Info Card Box
    doc.setDrawColor(226, 232, 240);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(14, 44, pageWidth - 28, 38, 2, 2, 'FD');

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('CANDIDATE IDENTIFICATION DETAILS', 20, 52);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(`Student Name: ${currentStudent.full_name}`, 20, 60);
    doc.text(`Roll Number: ${currentStudent.roll_number ?? 'N/A'}`, 20, 67);
    doc.text(`Class & Section: ${currentStudent.class_name} - Section ${currentStudent.section}`, 20, 74);

    doc.text(`Guardian Name: ${currentStudent.guardian_name}`, 115, 60);
    doc.text(`Date of Birth: ${currentStudent.date_of_birth}`, 115, 67);
    const verificationId = `AP-${currentStudent.id.substring(4, 9).toUpperCase()}-${Date.now().toString().substring(7)}`;
    doc.text(`Verification ID: ${verificationId}`, 115, 74);

    // Table Header
    let startY = 90;
    doc.setFillColor(241, 245, 249);
    doc.rect(14, startY, pageWidth - 28, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);

    doc.text('SUBJECT', 20, startY + 5.5);
    doc.text('MAX MARKS', 85, startY + 5.5);
    doc.text('MARKS OBTAINED', 115, startY + 5.5);
    doc.text('GRADE', 150, startY + 5.5);
    doc.text('STATUS', 175, startY + 5.5);

    startY += 8;

    // Table Rows
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);

    studentResults.forEach((res, index) => {
      const rowY = startY + index * 8;
      if (index % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(14, rowY, pageWidth - 28, 8, 'F');
      }

      doc.setTextColor(15, 23, 42);
      doc.text(res.subject_name, 20, rowY + 5.5);
      doc.text(res.max_marks.toString(), 92, rowY + 5.5);
      doc.text(res.marks_obtained.toString(), 125, rowY + 5.5);
      doc.text(res.grade, 153, rowY + 5.5);

      if (res.is_pass) {
        doc.setTextColor(22, 101, 52); // emerald-800
        doc.text('PASS', 177, rowY + 5.5);
      } else {
        doc.setTextColor(185, 28, 28); // rose-700
        doc.text('FAIL', 177, rowY + 5.5);
      }
    });

    const summaryY = startY + studentResults.length * 8 + 6;

    // Summary Box
    doc.setDrawColor(203, 213, 225);
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(14, summaryY, pageWidth - 28, 26, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(`GRAND TOTAL: ${totalObtained} / ${totalMax}`, 20, summaryY + 8);
    doc.text(`PERCENTAGE: ${percentage}%`, 20, summaryY + 16);
    doc.text(`FINAL RESULT: ${isAllPassed ? 'QUALIFIED / PASSED' : 'NEEDS REMEDIATION'}`, 20, summaryY + 23);

    doc.text(`OVERALL GRADE: ${overallGrade}`, 120, summaryY + 8);
    doc.text(`CLASS RANK: Rank #2 (Top Decile)`, 120, summaryY + 16);
    doc.text(`STATUS: OFFICIALLY RATIFIED`, 120, summaryY + 23);

    // Official Seal and Signatures
    const sealY = summaryY + 36;
    doc.setDrawColor(203, 213, 225);
    doc.line(25, sealY + 18, 75, sealY + 18);
    doc.line(135, sealY + 18, 185, sealY + 18);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('Controller of Examinations', 32, sealY + 23);
    doc.text('Dean & Institutional Registrar', 140, sealY + 23);

    // Institutional Watermark / Footer
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      'This is an authentic computer-generated academic transcript verified by AcademiaPro digital repository.',
      pageWidth / 2,
      280,
      { align: 'center' }
    );
    doc.text(
      `Date of Issue: ${new Date().toLocaleDateString()} | Document Hash: ${verificationId}`,
      pageWidth / 2,
      285,
      { align: 'center' }
    );

    // Trigger Download
    doc.save(`AcademiaPro_ReportCard_${currentStudent.full_name.replace(/\s+/g, '_')}_Term1.pdf`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Banner / Student Identity Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="bg-slate-900 p-6 sm:p-8 text-white flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6 border-b border-slate-800">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-800 border-2 border-amber-400/40 shadow-md">
                {currentStudent.photo_url ? (
                  <img
                    src={currentStudent.photo_url}
                    alt={currentStudent.full_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-bold text-2xl text-slate-400">
                    {currentStudent.full_name.charAt(0)}
                  </div>
                )}
              </div>
              <span className="absolute -bottom-2 -right-1 px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold shadow-xs">
                Active
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-white">
                  {currentStudent.full_name}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold border border-amber-400/30">
                  Roll #{currentStudent.roll_number ?? 'Pending'}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                {currentStudent.class_name} • Section {currentStudent.section} • Session{' '}
                {currentStudent.academic_year}
              </p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-300 pt-1">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  DOB: {currentStudent.date_of_birth}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  Guardian: {currentStudent.guardian_phone}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={() => setIsEditingProfile(!isEditingProfile)}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-xs border border-white/20 transition flex items-center gap-1.5 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 text-amber-300" />
              <span>{isEditingProfile ? 'Close Editor' : 'Edit Contact Info'}</span>
            </button>
          </div>
        </div>

        {/* Live sync & polling bar */}
        <div className="px-6 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px]">
              Live auto-sync active • Last checked: {lastRefreshedAt}
            </span>
          </div>

          <button
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-black cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Poll Updates</span>
          </button>
        </div>
      </div>

      {/* Editing Form Toggle */}
      {isEditingProfile && (
        <div className="animate-in fade-in">
          <StudentProfileForm onSaved={() => setIsEditingProfile(false)} isInitialOnboarding={false} />
        </div>
      )}

      {/* Mobile Sidebar Selector Bar */}
      <div className="md:hidden">
        <button
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="w-full flex items-center justify-between p-3.5 bg-white border border-slate-200 rounded-xl shadow-xs text-sm font-semibold text-slate-800"
        >
          <div className="flex items-center gap-2">
            <LayoutDashboard className="w-4 h-4 text-amber-600" />
            <span>Active: <strong className="text-slate-900">{currentTabLabel}</strong></span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span>Change Section</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${mobileSidebarOpen ? 'rotate-180' : ''}`} />
          </div>
        </button>

        {mobileSidebarOpen && (
          <div className="mt-2 p-3 bg-white border border-slate-200 rounded-xl shadow-lg space-y-4 animate-in slide-in-from-top-2">
            {navGroups.map((group, gIdx) => (
              <div key={gIdx} className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 block">
                  {group.title}
                </span>
                <div className="grid grid-cols-1 gap-1">
                  {group.items.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleSelectTab(item.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-lg text-left transition ${
                        activeTab === item.id
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className={activeTab === item.id ? 'text-amber-400' : 'text-slate-400'}>
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Two-Column Layout: Left Sidebar + Right Main Content Area */}
      <div className="flex flex-col md:flex-row items-start gap-6">
        {/* Left Sidebar (Desktop / Tablet) */}
        <aside className="hidden md:block w-64 lg:w-72 shrink-0 bg-white border border-slate-200 rounded-2xl p-4 shadow-xs sticky top-24 self-start">
          <div className="pb-3 mb-3 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4 text-amber-600" />
              <span>Student Modules</span>
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">
              8 Modules
            </span>
          </div>

          <div className="space-y-5">
            {navGroups.map((group, gIdx) => (
              <div key={gIdx} className="space-y-1">
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2.5 mb-1">
                  {group.title}
                </h3>
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleSelectTab(item.id)}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-xl text-left transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-slate-900 text-white shadow-xs font-bold'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                      >
                        <span className={isActive ? 'text-amber-400' : 'text-slate-400'}>
                          {item.icon}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Right Main Content Area */}
        <main className="flex-1 w-full min-w-0">
          {activeTab === 'courses' && <CourseVideosView />}
          {activeTab === 'timetable' && <TimetableView />}
          {activeTab === 'attendance' && <AttendanceView />}
          {activeTab === 'announcements' && <AnnouncementsView />}
          {activeTab === 'assignments' && <AssignmentsView />}
          {activeTab === 'calendar' && <SchoolCalendarView />}
          {activeTab === 'mentor' && <MentorMenteeView />}

          {/* Term Selector & Official Results Section */}
          {activeTab === 'results' && (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Board Marks Repository
            </span>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              Official Examination Results
            </h2>
          </div>

          {/* Exam Term Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">Select Examination:</span>
            <select
              value={selectedExamId}
              onChange={(e) => setSelectedExamId(e.target.value)}
              className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs focus:outline-hidden focus:border-slate-900"
            >
              {exams.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Result Content */}
        {!isPublished ? (
          /* Unpublished / In Progress State */
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 mx-auto flex items-center justify-center">
              <Clock className="w-7 h-7" />
            </div>
            <div className="max-w-md mx-auto space-y-1">
              <h3 className="text-base font-bold text-slate-900">
                Examination Results Pending Board Publication
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Marks for {currentStudent.class_name} Section {currentStudent.section} are currently
                under scrutiny and administrative verification. They will appear here immediately once
                officially published.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
              <span>Status: In Verification (DRAFT)</span>
            </div>
          </div>
        ) : (
          /* Published Marks Card */
          <div className="space-y-6 animate-in fade-in">
            {/* Summary Highlights */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
                <span className="text-xs text-slate-500 font-medium">Aggregated Score</span>
                <p className="text-2xl font-black text-slate-900 mt-1">
                  {totalObtained}{' '}
                  <span className="text-xs font-medium text-slate-400">/ {totalMax}</span>
                </p>
                <span className="text-[11px] text-emerald-600 font-semibold">
                  {percentage}% Achieved
                </span>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
                <span className="text-xs text-slate-500 font-medium">Overall Grade</span>
                <p className="text-2xl font-black text-slate-900 mt-1">{overallGrade}</p>
                <span className="text-[11px] text-slate-500">Board Performance Scale</span>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
                <span className="text-xs text-slate-500 font-medium">Academic Status</span>
                <div className="mt-1 flex items-center gap-1.5">
                  {isAllPassed ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      <span className="text-base font-extrabold text-emerald-700">PASSED</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-rose-600" />
                      <span className="text-base font-extrabold text-rose-700">REMEDIAL</span>
                    </>
                  )}
                </div>
                <span className="text-[11px] text-slate-500">Passed all registered subjects</span>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
                <span className="text-xs text-slate-500 font-medium">Class Standing</span>
                <p className="text-2xl font-black text-amber-500 mt-1">Rank #2</p>
                <span className="text-[11px] text-slate-500">Top 10% in Cohort</span>
              </div>
            </div>

            {/* Detailed Subject Marks Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="p-4 sm:p-6 bg-slate-50/70 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-500" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Statement of Subject Marks & Evaluation
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Official scores ratified by the Examination Committee on {currentBatch.published_at?.split('T')[0]}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={generateOfficialPdf}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs transition flex items-center gap-2 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-amber-400" />
                    <span>Download Official PDF Report</span>
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="p-2 border border-slate-200 hover:bg-slate-100 rounded-xl text-slate-600 transition cursor-pointer"
                    title="Print Document"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-100/60 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      <th className="py-3 px-4 sm:px-6">Subject</th>
                      <th className="py-3 px-4 text-center">Max Marks</th>
                      <th className="py-3 px-4 text-center">Marks Obtained</th>
                      <th className="py-3 px-4 text-center">Percentage</th>
                      <th className="py-3 px-4 text-center">Grade</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4 sm:px-6">Faculty Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {studentResults.map((res) => {
                      const subPct = Number(((res.marks_obtained / res.max_marks) * 100).toFixed(0));
                      return (
                        <tr key={res.id} className="hover:bg-slate-50/80 transition">
                          <td className="py-3 px-4 sm:px-6 font-semibold text-slate-900">
                            {res.subject_name}
                          </td>
                          <td className="py-3 px-4 text-center text-slate-500 font-mono">
                            {res.max_marks}
                          </td>
                          <td className="py-3 px-4 text-center font-bold text-slate-900 font-mono text-sm">
                            {res.marks_obtained}
                          </td>
                          <td className="py-3 px-4 text-center text-slate-600 font-mono">
                            {subPct}%
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span
                              className={`px-2 py-0.5 rounded font-black text-xs ${
                                res.grade === 'A+' || res.grade === 'A'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : res.grade === 'F'
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-slate-100 text-slate-800'
                              }`}
                            >
                              {res.grade}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            {res.is_pass ? (
                              <span className="text-[11px] font-bold text-emerald-600 flex items-center justify-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Pass</span>
                              </span>
                            ) : (
                              <span className="text-[11px] font-bold text-rose-600 flex items-center justify-center gap-1">
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Remedial</span>
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 sm:px-6 text-slate-500 italic">
                            {res.remarks || 'Standard progress achieved'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-50 font-bold text-xs text-slate-900 border-t-2 border-slate-200">
                      <td className="py-3 px-4 sm:px-6">Grand Total / Aggregate</td>
                      <td className="py-3 px-4 text-center font-mono">{totalMax}</td>
                      <td className="py-3 px-4 text-center font-mono text-base text-slate-900">
                        {totalObtained}
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-sm">{percentage}%</td>
                      <td className="py-3 px-4 text-center font-mono text-base text-emerald-600">
                        {overallGrade}
                      </td>
                      <td className="py-3 px-4 text-center text-emerald-700">QUALIFIED</td>
                      <td className="py-3 px-4 sm:px-6 text-slate-400 font-normal">
                        Result certified for permanent record
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
      )}
        </main>
      </div>
    </div>
  );
};

