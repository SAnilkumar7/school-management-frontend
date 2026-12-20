import React from 'react';
import { SchoolLogo } from './SchoolLogo';
import { MapPin, Phone, Mail, Globe } from 'lucide-react';

interface FooterProps {
  onNavigate: (tab: string) => void;
  onNavigateToAdminLogin: () => void;
  onOpenRegister?: () => void;
  onOpenLogin?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onNavigateToAdminLogin,
  onOpenRegister,
  onOpenLogin,
}) => {
  return (
    <footer className="bg-[#151D30] text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-16 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand & Contact Column */}
          <div className="lg:col-span-4 space-y-5">
            <SchoolLogo variant="white" size="md" showSubtitle />

            <p className="text-[13px] text-slate-400 leading-relaxed max-w-xs">
              Shaping tomorrow&apos;s leaders through academic excellence, holistic
              development, and timeless values since 1984.
            </p>

            <ul className="space-y-2.5 text-[13px] text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C4934E] shrink-0 mt-0.5" />
                <span>100 Knowledge Boulevard, Academic City</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C4934E] shrink-0" />
                <span className="tabular-nums">+1 (800) 456-7890</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C4934E] shrink-0" />
                <span className="break-all">admissions@academiapro.edu</span>
              </li>
            </ul>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                aria-label="Campus Home"
                className="w-10 h-10 rounded-full border border-slate-700 hover:border-[#C4934E] text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <Globe className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                aria-label="Admissions Email"
                className="w-10 h-10 rounded-full border border-slate-700 hover:border-[#C4934E] text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <Mail className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                aria-label="Admissions Phone"
                className="w-10 h-10 rounded-full border border-slate-700 hover:border-[#C4934E] text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <Phone className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* SCHOOL */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C4934E]">
              School
            </h4>
            <ul className="space-y-2.5 text-[13px] text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Why Choose Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Principal&apos;s Message
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('achievements')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Awards &amp; Recognition
                </button>
              </li>
            </ul>
          </div>

          {/* ACADEMICS */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C4934E]">
              Academics
            </h4>
            <ul className="space-y-2.5 text-[13px] text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('academics')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Curriculum
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('academics')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Campus Spaces
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => (onOpenLogin ? onOpenLogin() : onNavigate('student-portal'))}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Results Portal
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => (onOpenLogin ? onOpenLogin() : onNavigate('teacher-portal'))}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Faculty Portal
                </button>
              </li>
            </ul>
          </div>

          {/* ADMISSIONS */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C4934E]">
              Admissions
            </h4>
            <ul className="space-y-2.5 text-[13px] text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admissions')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Process &amp; Fees
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => (onOpenRegister ? onOpenRegister() : onNavigate('admissions'))}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Apply Now
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('achievements')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Success Stories
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Admissions Inquiry
                </button>
              </li>
            </ul>
          </div>

          {/* INSTITUTION */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C4934E]">
              Institution
            </h4>
            <ul className="space-y-2.5 text-[13px] text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={onNavigateToAdminLogin}
                  className="hover:text-[#D4A663] font-medium transition-colors cursor-pointer"
                >
                  Admin Login
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('architecture')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Developer Docs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('activities')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Gallery &amp; Events
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Contact Us
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Links */}
        <div className="mt-12 sm:mt-14 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-slate-400 text-center sm:text-left">
          <p>© {new Date().getFullYear()} AcademiaPro School &amp; College. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-6">
            <button
              type="button"
              onClick={onNavigateToAdminLogin}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Admin Login
            </button>
            <button
              type="button"
              onClick={() => onNavigate('architecture')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Developer Docs
            </button>
            <span>Accredited Campus</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
