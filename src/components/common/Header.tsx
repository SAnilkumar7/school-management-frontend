import React, { useState, useEffect, useRef } from 'react';
import { SchoolLogo } from './SchoolLogo';
import { useAuth } from '../../context/AuthContext';
import {
  GraduationCap,
  ShieldCheck,
  LogOut,
  Clock,
  AlertTriangle,
  Menu,
  X,
  ChevronDown,
  ArrowRight,
  Briefcase,
} from 'lucide-react';

interface HeaderProps {
  currentTab: string;
  onNavigate: (tab: string) => void;
  onOpenStudentLogin: () => void;
  onOpenStudentRegister: () => void;
}

interface DropdownItem {
  title: string;
  subtitle: string;
  action: () => void;
}

type MenuGroupKey = 'about' | 'academics' | 'admissions';

const ANNOUNCEMENTS = [
  'Admissions Open 2026–27 — Limited Seats Available',
  'Board Results 2025: 98.4% Pass Rate — Congratulations to all scholars',
  'State Science Olympiad Winners — 12 Gold Medals',
];

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onNavigate,
  onOpenStudentLogin,
  onOpenStudentRegister,
}) => {
  const {
    currentStudent,
    currentTeacher,
    isAdmin,
    isStudent,
    isTeacher,
    logout,
    adminSessionRemainingSeconds,
    showAdminExpiryWarning,
    extendAdminSession,
  } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<MenuGroupKey | null>(null);
  const [mobileGroupOpen, setMobileGroupOpen] = useState<MenuGroupKey | null>(null);
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const [headerHeight, setHeaderHeight] = useState(104);

  useEffect(() => {
    const timer = setInterval(() => {
      setAnnouncementIdx((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Measure header height so mobile drawer fills exact remaining viewport height without clipping
  useEffect(() => {
    const updateHeight = () => {
      if (headerRef.current) {
        setHeaderHeight(headerRef.current.getBoundingClientRect().height);
      }
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };
    updateHeight();
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, [showAdminExpiryWarning, isAdmin]);

  // Lock background scroll while mobile menu drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  const formatSeconds = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins}:${s.toString().padStart(2, '0')}`;
  };

  const handleNavClick = (tab: string) => {
    onNavigate(tab);
    setOpenMenu(null);
    setMobileMenuOpen(false);
    setMobileGroupOpen(null);
  };

  const aboutItems: DropdownItem[] = [
    {
      title: 'About Us',
      subtitle: 'Our story & heritage',
      action: () => handleNavClick('about'),
    },
    {
      title: 'Vision & Mission',
      subtitle: 'What drives us',
      action: () => handleNavClick('about'),
    },
    {
      title: "Principal's Message",
      subtitle: 'A word from leadership',
      action: () => handleNavClick('about'),
    },
    {
      title: 'Awards & Recognition',
      subtitle: 'Our achievements & toppers',
      action: () => handleNavClick('achievements'),
    },
  ];

  const academicsItems: DropdownItem[] = [
    {
      title: 'Curriculum',
      subtitle: 'Primary to senior secondary',
      action: () => handleNavClick('academics'),
    },
    {
      title: 'Campus Spaces',
      subtitle: 'Labs, library & athletics',
      action: () => handleNavClick('academics'),
    },
    {
      title: 'Results Portal',
      subtitle: 'Confidential board results',
      action: () => {
        setOpenMenu(null);
        setMobileMenuOpen(false);
        setMobileGroupOpen(null);
        if (isStudent) {
          onNavigate('student-portal');
        } else {
          onOpenStudentLogin();
        }
      },
    },
    {
      title: 'Faculty Portal',
      subtitle: 'Attendance & grading tools',
      action: () => {
        setOpenMenu(null);
        setMobileMenuOpen(false);
        setMobileGroupOpen(null);
        if (isTeacher) {
          onNavigate('teacher-portal');
        } else {
          onOpenStudentLogin();
        }
      },
    },
  ];

  const admissionsItems: DropdownItem[] = [
    {
      title: 'Admissions Guide & Fees',
      subtitle: 'Process, tuition & checklist',
      action: () => handleNavClick('admissions'),
    },
    {
      title: 'Apply Now',
      subtitle: 'Start your online application',
      action: () => {
        setOpenMenu(null);
        setMobileMenuOpen(false);
        setMobileGroupOpen(null);
        onOpenStudentRegister();
      },
    },
    {
      title: 'Success Stories',
      subtitle: 'Alumni & scholar highlights',
      action: () => handleNavClick('achievements'),
    },
    {
      title: 'Admissions Inquiry',
      subtitle: 'Schedule a campus tour',
      action: () => handleNavClick('contact'),
    },
    {
      title: 'Developer Docs',
      subtitle: 'System architecture & ZIP',
      action: () => handleNavClick('architecture'),
    },
  ];

  const isAboutActive = currentTab === 'about' || currentTab === 'achievements';
  const isAcademicsActive =
    currentTab === 'academics' ||
    currentTab === 'student-portal' ||
    currentTab === 'teacher-portal';
  const isAdmissionsActive = currentTab === 'admissions' || currentTab === 'architecture';

  const renderDropdown = (items: DropdownItem[]) => (
    <div className="absolute left-0 top-full pt-3 z-50 w-64">
      <div className="bg-white rounded-2xl border border-stone-200/80 shadow-[0_18px_40px_-12px_rgba(20,25,38,0.16)] p-2 space-y-0.5">
        {items.map((item) => (
          <button
            key={item.title}
            type="button"
            onClick={item.action}
            className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-[#FAF8F4] transition-colors cursor-pointer group"
          >
            <div className="text-[13px] font-semibold text-[#141926] group-hover:text-[#1D3566]">
              {item.title}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {item.subtitle}
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  const toggleMobileGroup = (group: MenuGroupKey) => {
    setMobileGroupOpen((prev) => (prev === group ? null : group));
  };

  return (
    <header ref={headerRef} className="sticky top-0 z-50 bg-white border-b border-stone-200/70">
      {/* 5-Minute Admin Session Warning Banner */}
      {isAdmin && showAdminExpiryWarning && (
        <div className="bg-[#C4934E] text-white px-4 py-2 flex items-center justify-between gap-2 text-xs font-semibold">
          <div className="flex items-center gap-2 min-w-0">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span className="truncate">
              Admin access expires in {formatSeconds(adminSessionRemainingSeconds)}.
            </span>
          </div>
          <button
            type="button"
            onClick={extendAdminSession}
            className="px-3 py-1 bg-[#151D30] text-white rounded-full text-[11px] font-semibold transition cursor-pointer shrink-0 hover:bg-[#1D3566]"
          >
            Extend (+120m)
          </button>
        </div>
      )}

      {/* Thin Navy Announcement Bar */}
      <div className="bg-[#1D3566] text-white py-2 px-4 text-center">
        <p className="text-[11px] sm:text-[12px] font-medium tracking-wide truncate max-w-5xl mx-auto">
          {ANNOUNCEMENTS[announcementIdx]}
        </p>
      </div>

      {/* Main Navigation Bar */}
      <div ref={navRef} className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 sm:gap-6 h-16 sm:h-[72px]">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="cursor-pointer transition-opacity hover:opacity-85 flex items-center shrink-0 min-w-0"
          >
            <span className="sm:hidden">
              <SchoolLogo size="sm" />
            </span>
            <span className="hidden sm:inline-flex">
              <SchoolLogo size="md" />
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Navigation with Rich Dropdowns */}
          <nav className="hidden lg:flex items-center gap-1 text-[14px] font-medium text-slate-600">
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className={`px-3.5 py-2 rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                currentTab === 'home'
                  ? 'bg-[#EEF2F9] text-[#1D3566] font-semibold'
                  : 'hover:text-[#1D3566]'
              }`}
            >
              Home
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'about' ? null : 'about')}
                className={`px-3.5 py-2 rounded-full transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                  openMenu === 'about' || isAboutActive
                    ? 'bg-[#EEF2F9] text-[#1D3566] font-semibold'
                    : 'hover:text-[#1D3566]'
                }`}
              >
                <span>About</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    openMenu === 'about' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openMenu === 'about' && renderDropdown(aboutItems)}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'academics' ? null : 'academics')}
                className={`px-3.5 py-2 rounded-full transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                  openMenu === 'academics' || isAcademicsActive
                    ? 'bg-[#EEF2F9] text-[#1D3566] font-semibold'
                    : 'hover:text-[#1D3566]'
                }`}
              >
                <span>Academics</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    openMenu === 'academics' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openMenu === 'academics' && renderDropdown(academicsItems)}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'admissions' ? null : 'admissions')}
                className={`px-3.5 py-2 rounded-full transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                  openMenu === 'admissions' || isAdmissionsActive
                    ? 'bg-[#EEF2F9] text-[#1D3566] font-semibold'
                    : 'hover:text-[#1D3566]'
                }`}
              >
                <span>Admissions</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    openMenu === 'admissions' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openMenu === 'admissions' && renderDropdown(admissionsItems)}
            </div>

            <button
              type="button"
              onClick={() => handleNavClick('activities')}
              className={`px-3.5 py-2 rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                currentTab === 'activities'
                  ? 'bg-[#EEF2F9] text-[#1D3566] font-semibold'
                  : 'hover:text-[#1D3566]'
              }`}
            >
              Campus Life
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('contact')}
              className={`px-3.5 py-2 rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                currentTab === 'contact'
                  ? 'bg-[#EEF2F9] text-[#1D3566] font-semibold'
                  : 'hover:text-[#1D3566]'
              }`}
            >
              Contact
            </button>
          </nav>

          {/* Zone 3: Auth Portal State OR Primary CTA */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {isAdmin ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono tabular-nums text-slate-600 inline-flex items-center gap-1 pr-1 whitespace-nowrap">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {formatSeconds(adminSessionRemainingSeconds)}
                </span>
                <button
                  type="button"
                  onClick={() => handleNavClick('admin-dashboard')}
                  className="px-4 py-2 bg-[#1D3566] hover:bg-[#151D30] text-white rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D4A663]" />
                  <span>Admin Console</span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  title="Logout"
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-full transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : isStudent ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleNavClick('student-portal')}
                  className="px-4 py-2 bg-[#1D3566] hover:bg-[#151D30] text-white rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
                >
                  <GraduationCap className="w-4 h-4 text-[#D4A663]" />
                  <span>
                    {currentStudent?.full_name ? currentStudent.full_name.split(' ')[0] : 'Student Portal'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  title="Logout"
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-full transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : isTeacher ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleNavClick('teacher-portal')}
                  className="px-4 py-2 bg-[#1D3566] hover:bg-[#151D30] text-white rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
                >
                  <Briefcase className="w-4 h-4 text-[#D4A663]" />
                  <span>
                    {currentTeacher?.full_name ? currentTeacher.full_name.split(' ').slice(0, 2).join(' ') : 'Faculty Portal'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  title="Logout"
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-full transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={onOpenStudentLogin}
                  className="text-[13px] font-semibold text-[#1D3566] hover:text-[#C4934E] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={onOpenStudentRegister}
                  className="px-6 py-2.5 bg-[#C4934E] hover:bg-[#B1823F] text-white rounded-full text-[13px] font-semibold shadow-sm transition-all inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <span>Apply Now</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-1.5 sm:gap-2 shrink-0">
            {!isAdmin && !isStudent && !isTeacher && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenStudentRegister();
                }}
                className="px-3 sm:px-3.5 py-2 bg-[#C4934E] hover:bg-[#B1823F] text-white text-xs font-semibold rounded-full transition whitespace-nowrap cursor-pointer"
              >
                Apply Now
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#1D3566] hover:bg-[#EEF2F9] cursor-pointer"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable Fixed-Viewport Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <>
          {/* Dimmed Backdrop */}
          <div
            className="lg:hidden fixed inset-x-0 bottom-0 bg-[#151D30]/40 backdrop-blur-[1px] z-40"
            style={{ top: `${headerHeight}px` }}
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Panel */}
          <div
            className="lg:hidden fixed inset-x-0 bg-white border-t border-stone-200 shadow-2xl z-50 overflow-y-auto overscroll-contain flex flex-col"
            style={{
              top: `${headerHeight}px`,
              maxHeight: `calc(100dvh - ${headerHeight}px)`,
            }}
          >
            <nav className="px-4 pt-3 pb-4 flex flex-col space-y-1 text-[15px] font-medium text-slate-700">
              <button
                type="button"
                onClick={() => handleNavClick('home')}
                className={`px-3.5 min-h-[44px] rounded-xl text-left flex items-center justify-between transition-colors ${
                  currentTab === 'home'
                    ? 'bg-[#EEF2F9] text-[#1D3566] font-semibold'
                    : 'hover:bg-[#FAF8F4] hover:text-[#1D3566]'
                }`}
              >
                <span>Home</span>
              </button>

              {/* Accordion: About */}
              <div className="rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleMobileGroup('about')}
                  aria-expanded={mobileGroupOpen === 'about'}
                  className={`w-full px-3.5 min-h-[44px] rounded-xl text-left flex items-center justify-between transition-colors ${
                    isAboutActive
                      ? 'bg-[#EEF2F9] text-[#1D3566] font-semibold'
                      : 'hover:bg-[#FAF8F4] hover:text-[#1D3566]'
                  }`}
                >
                  <span>About</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${
                      mobileGroupOpen === 'about' ? 'rotate-180 text-[#1D3566]' : ''
                    }`}
                  />
                </button>
                {mobileGroupOpen === 'about' && (
                  <div className="pl-4 pr-2 py-1 space-y-0.5 border-l-2 border-[#E8E3DA] ml-3.5 my-1">
                    {aboutItems.map((item) => (
                      <button
                        key={item.title}
                        type="button"
                        onClick={item.action}
                        className="w-full px-3 min-h-[44px] rounded-lg text-left flex flex-col justify-center hover:bg-[#FAF8F4]"
                      >
                        <span className="text-[14px] font-semibold text-[#141926]">
                          {item.title}
                        </span>
                        <span className="text-[11px] text-slate-500">{item.subtitle}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Accordion: Academics */}
              <div className="rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleMobileGroup('academics')}
                  aria-expanded={mobileGroupOpen === 'academics'}
                  className={`w-full px-3.5 min-h-[44px] rounded-xl text-left flex items-center justify-between transition-colors ${
                    isAcademicsActive
                      ? 'bg-[#EEF2F9] text-[#1D3566] font-semibold'
                      : 'hover:bg-[#FAF8F4] hover:text-[#1D3566]'
                  }`}
                >
                  <span>Academics</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${
                      mobileGroupOpen === 'academics' ? 'rotate-180 text-[#1D3566]' : ''
                    }`}
                  />
                </button>
                {mobileGroupOpen === 'academics' && (
                  <div className="pl-4 pr-2 py-1 space-y-0.5 border-l-2 border-[#E8E3DA] ml-3.5 my-1">
                    {academicsItems.map((item) => (
                      <button
                        key={item.title}
                        type="button"
                        onClick={item.action}
                        className="w-full px-3 min-h-[44px] rounded-lg text-left flex flex-col justify-center hover:bg-[#FAF8F4]"
                      >
                        <span className="text-[14px] font-semibold text-[#141926]">
                          {item.title}
                        </span>
                        <span className="text-[11px] text-slate-500">{item.subtitle}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Accordion: Admissions */}
              <div className="rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleMobileGroup('admissions')}
                  aria-expanded={mobileGroupOpen === 'admissions'}
                  className={`w-full px-3.5 min-h-[44px] rounded-xl text-left flex items-center justify-between transition-colors ${
                    isAdmissionsActive
                      ? 'bg-[#EEF2F9] text-[#1D3566] font-semibold'
                      : 'hover:bg-[#FAF8F4] hover:text-[#1D3566]'
                  }`}
                >
                  <span>Admissions</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${
                      mobileGroupOpen === 'admissions' ? 'rotate-180 text-[#1D3566]' : ''
                    }`}
                  />
                </button>
                {mobileGroupOpen === 'admissions' && (
                  <div className="pl-4 pr-2 py-1 space-y-0.5 border-l-2 border-[#E8E3DA] ml-3.5 my-1">
                    {admissionsItems.map((item) => (
                      <button
                        key={item.title}
                        type="button"
                        onClick={item.action}
                        className="w-full px-3 min-h-[44px] rounded-lg text-left flex flex-col justify-center hover:bg-[#FAF8F4]"
                      >
                        <span className="text-[14px] font-semibold text-[#141926]">
                          {item.title}
                        </span>
                        <span className="text-[11px] text-slate-500">{item.subtitle}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleNavClick('activities')}
                className={`px-3.5 min-h-[44px] rounded-xl text-left flex items-center justify-between transition-colors ${
                  currentTab === 'activities'
                    ? 'bg-[#EEF2F9] text-[#1D3566] font-semibold'
                    : 'hover:bg-[#FAF8F4] hover:text-[#1D3566]'
                }`}
              >
                <span>Campus Life</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavClick('contact')}
                className={`px-3.5 min-h-[44px] rounded-xl text-left flex items-center justify-between transition-colors ${
                  currentTab === 'contact'
                    ? 'bg-[#EEF2F9] text-[#1D3566] font-semibold'
                    : 'hover:bg-[#FAF8F4] hover:text-[#1D3566]'
                }`}
              >
                <span>Contact</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavClick('architecture')}
                className={`px-3.5 min-h-[44px] rounded-xl text-left text-slate-500 flex items-center justify-between transition-colors ${
                  currentTab === 'architecture'
                    ? 'bg-[#EEF2F9] text-[#1D3566] font-semibold'
                    : 'hover:bg-[#FAF8F4] hover:text-[#1D3566]'
                }`}
              >
                <span>Developer Docs</span>
              </button>
            </nav>

            {/* Sticky Bottom Auth Actions inside Drawer */}
            <div className="mt-auto px-4 pt-3 pb-6 border-t border-stone-200 bg-[#FAF8F4]/70">
              {isAdmin ? (
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => handleNavClick('admin-dashboard')}
                    className="w-full min-h-[44px] bg-[#1D3566] text-white rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#D4A663]" />
                    <span>Admin Console</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="w-full min-h-[44px] text-slate-600 text-sm font-semibold hover:text-rose-600"
                  >
                    Logout
                  </button>
                </div>
              ) : isStudent ? (
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => handleNavClick('student-portal')}
                    className="w-full min-h-[44px] bg-[#1D3566] text-white rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2"
                  >
                    <GraduationCap className="w-4 h-4 text-[#D4A663]" />
                    <span>Go to Student Portal</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="w-full min-h-[44px] text-slate-600 text-sm font-semibold hover:text-rose-600"
                  >
                    Logout
                  </button>
                </div>
              ) : isTeacher ? (
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => handleNavClick('teacher-portal')}
                    className="w-full min-h-[44px] bg-[#1D3566] text-white rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2"
                  >
                    <Briefcase className="w-4 h-4 text-[#D4A663]" />
                    <span>Go to Faculty Portal</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="w-full min-h-[44px] text-slate-600 text-sm font-semibold hover:text-rose-600"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenStudentLogin();
                    }}
                    className="w-full min-h-[44px] bg-white border border-stone-200 text-[#1D3566] rounded-full text-sm font-semibold hover:bg-[#FAF8F4]"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenStudentRegister();
                    }}
                    className="w-full min-h-[44px] bg-[#C4934E] hover:bg-[#B1823F] text-white rounded-full text-sm font-semibold"
                  >
                    Apply Now
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </header>
  );
};
