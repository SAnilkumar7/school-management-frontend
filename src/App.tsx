import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { LandingPage } from './components/public/LandingPage';
import { AboutPage } from './components/public/AboutPage';
import { AcademicsPage } from './components/public/AcademicsPage';
import { AdmissionsPage } from './components/public/AdmissionsPage';
import { AchievementsPage } from './components/public/AchievementsPage';
import { ActivitiesPage } from './components/public/ActivitiesPage';
import { ContactPage } from './components/public/ContactPage';
import { StudentPortal } from './components/student/StudentPortal';
import { TeacherPortal } from './components/teacher/TeacherPortal';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { BackendCodeViewer } from './components/admin/BackendCodeViewer';
import { StudentRegisterModal } from './components/auth/StudentRegisterModal';
import { StudentLoginModal } from './components/auth/StudentLoginModal';
import { GraduationCap, Briefcase } from 'lucide-react';

const MainApp: React.FC = () => {
  const { isAdmin, isStudent, isTeacher } = useAuth();

  // Navigation tab state:
  // 'home' | 'about' | 'academics' | 'admissions' | 'achievements' | 'activities' | 'contact'
  // | 'results-search' | 'student-portal' | 'teacher-portal' | 'admin-login' | 'admin-dashboard' | 'architecture'
  const [currentTab, setCurrentTab] = useState<string>('home');

  // Modals
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  const navigateTo = (tab: string) => {
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Sync route on login/logout state changes
  useEffect(() => {
    if (isAdmin && (currentTab === 'admin-login' || currentTab === 'home')) {
      setCurrentTab('admin-dashboard');
    } else if (!isAdmin && currentTab === 'admin-dashboard') {
      setCurrentTab('home');
    }
  }, [isAdmin, currentTab]);

  useEffect(() => {
    if (isStudent && currentTab === 'home') {
      setCurrentTab('student-portal');
    } else if (!isStudent && currentTab === 'student-portal') {
      setCurrentTab('home');
    }
  }, [isStudent, currentTab]);

  useEffect(() => {
    if (isTeacher && currentTab === 'home') {
      setCurrentTab('teacher-portal');
    } else if (!isTeacher && currentTab === 'teacher-portal') {
      setCurrentTab('home');
    }
  }, [isTeacher, currentTab]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#141926] overflow-x-clip">
      {/* Top Header */}
      <Header
        currentTab={currentTab}
        onNavigate={navigateTo}
        onOpenStudentLogin={() => setIsLoginOpen(true)}
        onOpenStudentRegister={() => setIsRegisterOpen(true)}
      />

      {/* Main Routed View */}
      <main className="flex-1">
        {currentTab === 'home' && (
          <LandingPage
            onNavigate={navigateTo}
            onOpenRegister={() => setIsRegisterOpen(true)}
            onOpenLogin={() => setIsLoginOpen(true)}
          />
        )}

        {currentTab === 'about' && (
          <AboutPage
            onNavigate={navigateTo}
            onOpenRegister={() => setIsRegisterOpen(true)}
          />
        )}

        {currentTab === 'academics' && (
          <AcademicsPage
            onNavigate={navigateTo}
            onOpenRegister={() => setIsRegisterOpen(true)}
            onOpenLogin={() => setIsLoginOpen(true)}
          />
        )}

        {currentTab === 'admissions' && (
          <AdmissionsPage
            onNavigate={navigateTo}
            onOpenRegister={() => setIsRegisterOpen(true)}
            onOpenLogin={() => setIsLoginOpen(true)}
          />
        )}

        {currentTab === 'achievements' && (
          <AchievementsPage
            onNavigate={navigateTo}
            onOpenLogin={() => setIsLoginOpen(true)}
          />
        )}

        {currentTab === 'activities' && (
          <ActivitiesPage onBack={() => navigateTo('home')} />
        )}

        {currentTab === 'contact' && (
          <ContactPage
            onNavigate={navigateTo}
            onOpenRegister={() => setIsRegisterOpen(true)}
          />
        )}

        {currentTab === 'student-portal' && (
          isStudent ? (
            <StudentPortal />
          ) : (
            <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200 mx-auto flex items-center justify-center">
                <GraduationCap className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Student Portal Login Required</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Academic results, marksheets, and student profile records are confidential.
                Please sign in with your approved student credentials.
              </p>
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={() => setIsLoginOpen(true)}
                  className="w-full sm:w-auto px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                >
                  Student Login
                </button>
                <button
                  onClick={() => setIsRegisterOpen(true)}
                  className="w-full sm:w-auto px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold cursor-pointer"
                >
                  New Registration
                </button>
              </div>
            </div>
          )
        )}

        {currentTab === 'teacher-portal' && (
          isTeacher ? (
            <TeacherPortal />
          ) : (
            <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200 mx-auto flex items-center justify-center">
                <Briefcase className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Faculty Portal Login Required</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Please sign in with your approved faculty account to manage attendance, coursework, and student evaluations.
              </p>
              <div className="pt-2">
                <button
                  onClick={() => setIsLoginOpen(true)}
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                >
                  Sign In as Teacher
                </button>
              </div>
            </div>
          )
        )}

        {currentTab === 'results-search' && (
          <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-900 border border-slate-200 mx-auto flex items-center justify-center">
              <GraduationCap className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Confidential Examination Results</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Public search by roll number has been deactivated to protect student privacy.
              Students must log in to their authenticated account to access their individual published results.
            </p>
            <div className="pt-2">
              <button
                onClick={() => setIsLoginOpen(true)}
                className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
              >
                Sign In to View My Results
              </button>
            </div>
          </div>
        )}

        {currentTab === 'admin-login' && (
          <AdminLogin
            onSuccessLogin={() => navigateTo('admin-dashboard')}
            onBackToHome={() => navigateTo('home')}
          />
        )}

        {currentTab === 'admin-dashboard' && (
          isAdmin ? (
            <AdminDashboard />
          ) : (
            <AdminLogin
              onSuccessLogin={() => navigateTo('admin-dashboard')}
              onBackToHome={() => navigateTo('home')}
            />
          )
        )}

        {currentTab === 'architecture' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <BackendCodeViewer />
          </div>
        )}
      </main>

      {/* Footer with /admin/login discrete link */}
      <Footer
        onNavigate={navigateTo}
        onNavigateToAdminLogin={() => navigateTo(isAdmin ? 'admin-dashboard' : 'admin-login')}
        onOpenRegister={() => setIsRegisterOpen(true)}
        onOpenLogin={() => setIsLoginOpen(true)}
      />

      {/* Student/Teacher Registration Modal */}
      <StudentRegisterModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        onSuccessRegistered={() => {}}
      />

      {/* Student/Teacher Login Modal */}
      <StudentLoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onSwitchToRegister={() => setIsRegisterOpen(true)}
        onLoginSuccess={(role) => {
          navigateTo(role === 'TEACHER' ? 'teacher-portal' : 'student-portal');
        }}
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <MainApp />
      </DataProvider>
    </AuthProvider>
  );
}
