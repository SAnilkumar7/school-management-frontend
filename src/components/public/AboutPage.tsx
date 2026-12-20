import React from 'react';
import { SafeImage } from '../common/SafeImage';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Compass,
  GraduationCap,
  Library,
  Monitor,
  Music,
  Shield,
  Target,
} from 'lucide-react';

interface AboutPageProps {
  onNavigate: (tab: string) => void;
  onOpenRegister: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate, onOpenRegister }) => {
  const pillars = [
    {
      icon: GraduationCap,
      stat: '180+',
      unit: 'Educators',
      title: 'Expert Faculty',
      description:
        'Qualified educators averaging 12 years of teaching experience, dedicated to individual mentorship and intellectual rigor.',
      tint: 'bg-[#EEF2F9] text-[#1D3566]',
    },
    {
      icon: Monitor,
      stat: '60+',
      unit: 'Smart Rooms',
      title: 'Smart Learning',
      description:
        'Interactive digital boards, multimedia projection, and structured LMS coursework synced directly with the student portal.',
      tint: 'bg-[#F3EFFA] text-[#5B4B9A]',
    },
    {
      icon: Shield,
      stat: '24/7',
      unit: 'Secure Campus',
      title: 'Safe, Caring Environment',
      description:
        'Supervised green grounds, campus-wide security monitoring, attentive advisory counselors, and verified parent communication.',
      tint: 'bg-[#ECF6F0] text-[#1E6B47]',
    },
    {
      icon: Music,
      stat: '40+',
      unit: 'Clubs & Teams',
      title: 'Beyond Academics',
      description:
        'Championship athletics, robotics labs, fine arts studios, choir ensembles, and debate societies nurture well-rounded leaders.',
      tint: 'bg-[#F8F1E5] text-[#B1823F]',
    },
  ];

  return (
    <div className="bg-[#FAF8F4] text-[#141926] overflow-x-clip">
      {/* Page Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-12 border-b border-[#E8E3DA]">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D3566] hover:text-[#C4934E] transition mb-4 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </button>

        <div className="max-w-3xl space-y-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1D3566]">
            About AcademiaPro <span className="text-[#C4934E] mx-2">·</span> Est. 1984
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-[1.1] tracking-[-0.02em] text-balance">
            Four Decades of Shaping{' '}
            <span className="heading-gradient">Brilliant Minds</span>
          </h1>
          <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed">
            Founded in 1984, AcademiaPro blends time-tested academic values with modern
            digital learning portals to guide every student from foundation years to
            university readiness.
          </p>
        </div>
      </section>

      {/* Our Story & Staggered Photography */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-3 sm:gap-5 items-start">
              <div className="rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg aspect-[4/4.6] border-2 border-white">
                <SafeImage
                  src="https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=700&q=80"
                  alt="Students studying in the AcademiaPro central library"
                  fallbackLabel="Central Library"
                  icon={<Library className="w-6 h-6" />}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg aspect-[4/4.6] border-2 border-white mt-6 sm:mt-12">
                <SafeImage
                  src="https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=700&q=80"
                  alt="Interactive faculty-led seminar at AcademiaPro"
                  fallbackLabel="Academic Seminar"
                  icon={<BookOpen className="w-6 h-6" />}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#141926] leading-tight">
              Our Story &amp; Heritage
            </h2>
            <p className="text-[14px] sm:text-[15px] text-slate-600 leading-[1.75]">
              What began as a neighborhood academy with three classrooms has grown into
              a comprehensive school and college community serving more than 2,800
              learners. Through every decade, our focus has stayed constant: small-group
              attention, ethical leadership, and joyful inquiry.
            </p>
            <p className="text-[14px] sm:text-[15px] text-slate-600 leading-[1.75]">
              Today, families benefit from unified digital portals for attendance,
              assignments, class timetables, mentor meetings, and verified official
              results—keeping students, faculty, and administrators seamlessly connected.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={onOpenRegister}
                className="px-6 py-3 bg-[#C4934E] hover:bg-[#B1823F] text-white rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition cursor-pointer whitespace-nowrap"
              >
                <span>Apply for Admission</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('academics')}
                className="px-6 py-3 bg-white hover:bg-[#F3EFE7] text-[#1D3566] border border-stone-200 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer whitespace-nowrap"
              >
                View Curriculum
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="editorial-card rounded-3xl p-7 sm:p-9 space-y-4">
            <div className="w-11 h-11 rounded-2xl bg-[#EEF2F9] text-[#1D3566] flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#141926]">Our Vision</h3>
            <p className="text-[14px] text-slate-600 leading-[1.75]">
              To cultivate curious, compassionate, and principled citizens equipped with
              deep academic foundations and the confidence to contribute meaningfully to
              a rapidly changing world.
            </p>
          </div>

          <div className="editorial-card rounded-3xl p-7 sm:p-9 space-y-4">
            <div className="w-11 h-11 rounded-2xl bg-[#F8F1E5] text-[#B1823F] flex items-center justify-center">
              <Target className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#141926]">Our Mission</h3>
            <p className="text-[14px] text-slate-600 leading-[1.75]">
              To deliver structured instruction, attentive faculty mentorship, modern
              STEM and humanities laboratories, and transparent progress tracking in a
              safe and inclusive campus environment.
            </p>
          </div>
        </div>
      </section>

      {/* Principal's Message */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-20">
        <div className="editorial-card rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 relative min-h-[280px] sm:min-h-[340px] bg-[#151D30]">
            <SafeImage
              src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80"
              alt="Mrs. Sarah Jenkins, Principal"
              fallbackLabel="Mrs. Sarah Jenkins"
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#151D30]/85 via-transparent to-transparent flex flex-col justify-end p-6 text-white">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#D4A663]">
                Principal&apos;s Desk
              </p>
              <h3 className="font-serif text-xl font-bold mt-0.5">Mrs. Sarah Jenkins, M.Ed.</h3>
              <p className="text-xs text-slate-200">Head of School &amp; Academic Council</p>
            </div>
          </div>

          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#141926] leading-snug">
              &ldquo;Education is not the filling of a pail, but the lighting of a fire.&rdquo;
            </h2>
            <p className="text-[14px] sm:text-[15px] text-slate-600 leading-[1.75]">
              Dear Parents, Guardians, and Students—welcome to our vibrant academic family.
              True education extends far beyond textbooks into integrity, empathy, and
              collaborative leadership. Our educators listen closely, challenge scholars
              thoughtfully, and celebrate every milestone together.
            </p>
            <div className="pt-2 border-t border-stone-100">
              <p className="font-serif italic font-bold text-[#1D3566] text-base">
                Sarah Jenkins
              </p>
              <p className="text-xs text-slate-500">B.A., M.Ed. · Educational Leadership</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 border-t border-[#E8E3DA]">
        <div className="max-w-2xl space-y-3 mb-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1D3566]">
            Why Choose Us
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#141926]">
            An Education That Goes{' '}
            <span className="heading-gradient">Beyond Textbooks</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="editorial-card editorial-card-hover rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className={`w-12 h-12 rounded-2xl ${pillar.tint} flex items-center justify-center shrink-0`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="text-right leading-tight">
                      <div className="font-serif text-2xl font-bold text-[#141926] tabular-nums">
                        {pillar.stat}
                      </div>
                      <div className="text-[12px] text-slate-500">{pillar.unit}</div>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-bold text-[#141926]">
                      {pillar.title}
                    </h3>
                    <p className="text-[14px] text-slate-600 leading-relaxed mt-2">
                      {pillar.description}
                    </p>
                  </div>
                </div>
                <div className="h-1 w-10 rounded-full bg-[#C4934E]" aria-hidden="true" />
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
