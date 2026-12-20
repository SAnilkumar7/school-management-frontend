import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ClassManager } from '../admin/ClassManager';
import { AttendanceManager } from '../admin/AttendanceManager';
import { ResultsUploadManager } from '../admin/ResultsUploadManager';
import { ClassAnalytics } from '../admin/ClassAnalytics';
import { CourseVideoManager } from '../admin/CourseVideoManager';
import { AssignmentsManager } from '../admin/AssignmentsManager';
import { TimetableManager } from '../admin/TimetableManager';
import { CalendarAnnouncementsManager } from '../admin/CalendarAnnouncementsManager';
import { MentorManager } from '../admin/MentorManager';
import {
  Users,
  UserCheck,
  FileSpreadsheet,
  Video,
  BookOpen,
  Clock,
  Calendar,
  GraduationCap,
  BarChart3,
  LayoutDashboard,
  ChevronDown,
  LogOut,
  Briefcase,
} from 'lucide-react';

type TeacherTab =
  | 'students'
  | 'attendance'
  | 'marks'
  | 'courses'
  | 'assignments'
  | 'timetable'
  | 'calendar'
  | 'mentor'
  | 'analytics';

export const TeacherPortal: React.FC = () => {
  const { currentTeacher, currentUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<TeacherTab>('attendance');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const navGroups: {
    title: string;
    items: { id: TeacherTab; label: string; icon: React.ReactNode }[];
  }[] = [
    {
      title: 'Classroom & Instruction',
      items: [
        { id: 'attendance', label: 'Daily Attendance & Leaves', icon: <UserCheck className="w-4 h-4" /> },
        { id: 'courses', label: 'Courses & Video Lectures', icon: <Video className="w-4 h-4" /> },
        { id: 'assignments', label: 'Assignments & Grading', icon: <BookOpen className="w-4 h-4" /> },
        { id: 'timetable', label: 'Class Timetables', icon: <Clock className="w-4 h-4" /> },
      ],
    },
    {
      title: 'Students & Evaluations',
      items: [
        { id: 'students', label: 'Class Student Directory', icon: <Users className="w-4 h-4" /> },
        { id: 'marks', label: 'Marks Entry & Draft Sheets', icon: <FileSpreadsheet className="w-4 h-4" /> },
        { id: 'analytics', label: 'Class Analytics & AI', icon: <BarChart3 className="w-4 h-4" /> },
        { id: 'calendar', label: 'School Calendar & Notices', icon: <Calendar className="w-4 h-4" /> },
        { id: 'mentor', label: 'Mentor-Mentee Advisory', icon: <GraduationCap className="w-4 h-4" /> },
      ],
    },
  ];

  const currentTabLabel =
    navGroups.flatMap((g) => g.items).find((item) => item.id === activeTab)?.label || 'Faculty Portal';

  const handleSelectTab = (tab: TeacherTab) => {
    setActiveTab(tab);
    setMobileSidebarOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Faculty Top Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="bg-slate-900 p-6 sm:p-8 text-white flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6 border-b border-slate-800">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-800 border-2 border-amber-400/40 shadow-md flex items-center justify-center shrink-0">
              {currentTeacher?.photo_url ? (
                <img
                  src={currentTeacher.photo_url}
                  alt={currentTeacher.full_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Briefcase className="w-7 h-7 text-amber-400" />
              )}
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-white">
                  {currentTeacher?.full_name || currentUser?.email}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold border border-amber-400/30">
                  {currentTeacher?.employee_id || 'FACULTY'}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                {currentTeacher?.designation || 'Faculty Member'} • {currentTeacher?.department || 'Academics'}
              </p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 pt-1">
                {currentTeacher?.assigned_classes?.map((c) => (
                  <span key={c} className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-bold text-slate-200">
                    {c}
                  </span>
                ))}
                {currentTeacher?.assigned_subjects?.map((s) => (
                  <span key={s} className="px-2 py-0.5 rounded bg-amber-500/20 text-[10px] font-bold text-amber-300">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={logout}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 transition flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-amber-300" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Mobile Sidebar Selector */}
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
          <div className="mt-2 p-3 bg-white border border-slate-200 rounded-xl shadow-lg space-y-4">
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

      {/* Left Sidebar + Content */}
      <div className="flex flex-col md:flex-row items-start gap-6">
        <aside className="hidden md:block w-64 lg:w-72 shrink-0 bg-white border border-slate-200 rounded-2xl p-4 shadow-xs sticky top-24 self-start">
          <div className="pb-3 mb-3 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4 text-amber-600" />
              <span>Faculty Modules</span>
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">
              9 Modules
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

        <main className="flex-1 w-full min-w-0">
          {activeTab === 'students' && <ClassManager readOnly={true} />}
          {activeTab === 'attendance' && <AttendanceManager />}
          {activeTab === 'marks' && <ResultsUploadManager teacherMode={true} />}
          {activeTab === 'courses' && <CourseVideoManager />}
          {activeTab === 'assignments' && <AssignmentsManager />}
          {activeTab === 'timetable' && <TimetableManager />}
          {activeTab === 'calendar' && <CalendarAnnouncementsManager />}
          {activeTab === 'mentor' && <MentorManager />}
          {activeTab === 'analytics' && <ClassAnalytics />}
        </main>
      </div>
    </div>
  );
};
