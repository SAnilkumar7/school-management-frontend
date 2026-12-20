import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { ClassManager } from './ClassManager';
import { TeacherManager } from './TeacherManager';
import { ResultsUploadManager } from './ResultsUploadManager';
import { ClassAnalytics } from './ClassAnalytics';
import { ContentManager } from './ContentManager';
import { HeroSlidesManager } from './HeroSlidesManager';
import { AuditLogViewer } from './AuditLogViewer';
import { BackendCodeViewer } from './BackendCodeViewer';
import { CourseVideoManager } from './CourseVideoManager';
import { TimetableManager } from './TimetableManager';
import { AttendanceManager } from './AttendanceManager';
import { AssignmentsManager } from './AssignmentsManager';
import { CalendarAnnouncementsManager } from './CalendarAnnouncementsManager';
import { MentorManager } from './MentorManager';
import {
  Users,
  Briefcase,
  FileSpreadsheet,
  BarChart3,
  CalendarDays,
  ShieldAlert,
  Code2,
  Clock,
  LogOut,
  AlertTriangle,
  Sliders,
  Video,
  UserCheck,
  BookOpen,
  Calendar,
  GraduationCap,
  ChevronDown,
  LayoutDashboard,
} from 'lucide-react';

type AdminTab =
  | 'courses'
  | 'timetable'
  | 'assignments'
  | 'calendar-cms'
  | 'roster'
  | 'teachers'
  | 'attendance'
  | 'upload'
  | 'analytics'
  | 'mentor'
  | 'slides'
  | 'content'
  | 'audit'
  | 'code';

export const AdminDashboard: React.FC = () => {
  const {
    currentUser,
    logout,
    adminSessionRemainingSeconds,
    showAdminExpiryWarning,
    extendAdminSession,
  } = useAuth();
  const { students, teachers } = useData();

  const pendingStudentCount = students.filter((s) => s.approval_status === 'PENDING').length;
  const pendingTeacherCount = teachers.filter((t) => t.approval_status === 'PENDING').length;

  const [activeTab, setActiveTab] = useState<AdminTab>('roster');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const formatSeconds = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins}:${s.toString().padStart(2, '0')}`;
  };

  const navGroups: {
    title: string;
    items: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[];
  }[] = [
    {
      title: 'Academic & Curriculum',
      items: [
        { id: 'courses', label: 'Courses & Video Lectures', icon: <Video className="w-4 h-4" /> },
        { id: 'timetable', label: 'Timetable Scheduler', icon: <Clock className="w-4 h-4" /> },
        { id: 'assignments', label: 'Coursework & Grading', icon: <BookOpen className="w-4 h-4" /> },
        { id: 'calendar-cms', label: 'Calendar & Circulars', icon: <Calendar className="w-4 h-4" /> },
      ],
    },
    {
      title: 'People & Examinations',
      items: [
        {
          id: 'roster',
          label: 'Classes & Student Rosters',
          icon: <Users className="w-4 h-4" />,
          badge: pendingStudentCount,
        },
        {
          id: 'teachers',
          label: 'Teachers & Faculty',
          icon: <Briefcase className="w-4 h-4" />,
          badge: pendingTeacherCount,
        },
        { id: 'attendance', label: 'Attendance & Leaves', icon: <UserCheck className="w-4 h-4" /> },
        { id: 'upload', label: 'Results Upload & Publishing', icon: <FileSpreadsheet className="w-4 h-4" /> },
        { id: 'analytics', label: 'Class Analytics & AI', icon: <BarChart3 className="w-4 h-4" /> },
        { id: 'mentor', label: 'Mentor-Mentee System', icon: <GraduationCap className="w-4 h-4" /> },
      ],
    },
    {
      title: 'Portal & Governance',
      items: [
        { id: 'slides', label: 'Banner Slider (Homepage)', icon: <Sliders className="w-4 h-4" /> },
        { id: 'content', label: 'Campus Life CMS', icon: <CalendarDays className="w-4 h-4" /> },
        { id: 'audit', label: 'Security Audit Trail', icon: <ShieldAlert className="w-4 h-4" /> },
        { id: 'code', label: 'Backend Architecture', icon: <Code2 className="w-4 h-4" /> },
      ],
    },
  ];

  const currentTabLabel =
    navGroups.flatMap((g) => g.items).find((item) => item.id === activeTab)?.label || 'Console';

  const handleSelectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setMobileSidebarOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* 5-Minute Admin Expiry Warning Card */}
      {showAdminExpiryWarning && (
        <div className="p-4 rounded-2xl bg-amber-500 text-slate-950 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg animate-pulse">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-slate-950 shrink-0" />
            <div>
              <p className="text-sm font-black">
                Administrative Session Timeout Warning (120-Minute Policy)
              </p>
              <p className="text-xs font-medium text-slate-900">
                Your cryptographic token will expire in {formatSeconds(adminSessionRemainingSeconds)}.
                Unsaved modifications will be dropped on automatic logout.
              </p>
            </div>
          </div>
          <button
            onClick={extendAdminSession}
            className="px-4 py-2 bg-slate-950 hover:bg-slate-900 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer transition shrink-0"
          >
            Extend Session (+120 mins)
          </button>
        </div>
      )}

      {/* Admin Top Header Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-bold uppercase tracking-wider">
              Administration Gateway
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Signed in: {currentUser?.email}
            </span>
            {(pendingStudentCount > 0 || pendingTeacherCount > 0) && (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold">
                {pendingStudentCount + pendingTeacherCount} Pending Approval(s)
              </span>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1">
            Institutional Governance &amp; Results Console
          </h1>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <div className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-mono text-slate-700 flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>JWT Expiry: {formatSeconds(adminSessionRemainingSeconds)}</span>
          </div>

          <button
            onClick={logout}
            className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>End Session</span>
          </button>
        </div>
      </div>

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
                      className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 text-xs font-semibold rounded-lg text-left transition ${
                        activeTab === item.id
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className={activeTab === item.id ? 'text-amber-400' : 'text-slate-400'}>
                          {item.icon}
                        </span>
                        <span>{item.label}</span>
                      </span>
                      {item.badge ? (
                        <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black">
                          {item.badge}
                        </span>
                      ) : null}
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
              <span>Admin Modules</span>
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">
              14 Tools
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
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-xs font-semibold rounded-xl text-left transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-slate-900 text-white shadow-xs font-bold'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span className={isActive ? 'text-amber-400 shrink-0' : 'text-slate-400 shrink-0'}>
                            {item.icon}
                          </span>
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badge ? (
                          <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black shrink-0">
                            {item.badge}
                          </span>
                        ) : null}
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
          {activeTab === 'courses' && <CourseVideoManager />}
          {activeTab === 'timetable' && <TimetableManager />}
          {activeTab === 'assignments' && <AssignmentsManager />}
          {activeTab === 'calendar-cms' && <CalendarAnnouncementsManager />}
          {activeTab === 'roster' && <ClassManager />}
          {activeTab === 'teachers' && <TeacherManager />}
          {activeTab === 'attendance' && <AttendanceManager />}
          {activeTab === 'upload' && <ResultsUploadManager />}
          {activeTab === 'analytics' && <ClassAnalytics />}
          {activeTab === 'mentor' && <MentorManager />}
          {activeTab === 'slides' && <HeroSlidesManager />}
          {activeTab === 'content' && <ContentManager />}
          {activeTab === 'audit' && <AuditLogViewer />}
          {activeTab === 'code' && <BackendCodeViewer />}
        </main>
      </div>
    </div>
  );
};
