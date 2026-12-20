import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { SafeImage } from '../common/SafeImage';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Cpu,
  FlaskConical,
  GraduationCap,
  Library,
  Monitor,
  Trophy,
} from 'lucide-react';

interface AcademicsPageProps {
  onNavigate: (tab: string) => void;
  onOpenRegister: () => void;
  onOpenLogin: () => void;
}

type CurriculumKey = 'primary' | 'secondary' | 'senior';

const CURRICULUM_DIVISIONS: Record<
  CurriculumKey,
  {
    label: string;
    grades: string;
    heading: string;
    description: string;
    highlights: string[];
    subjects: string[];
  }
> = {
  primary: {
    label: 'Primary',
    grades: 'Class I – V',
    heading: 'Class I – V',
    description:
      'Our foundational academy nurtures reading fluency, mathematical curiosity, scientific inquiry, and creative confidence through guided hands-on learning.',
    highlights: [
      'Activity-based literacy and numeracy studios',
      'Weekly art, music, and physical education sessions',
      'Continuous mentor observation and parent check-ins',
    ],
    subjects: [
      'English Language',
      'Mathematics',
      'Environmental Studies',
      'Computer Basics',
      'Second Language',
      'Visual Arts & Craft',
      'Music & Rhythm',
      'Physical Education',
    ],
  },
  secondary: {
    label: 'Secondary',
    grades: 'Class VI – X',
    heading: 'Class VI – X',
    description:
      'The secondary curriculum deepens subject mastery while introducing specialized disciplines. Students build critical thinking, scientific temper, and board readiness.',
    highlights: [
      'Structured physics, chemistry, and biology lab practicals',
      'Term-based assessments and automated digital report cards',
      'National Olympiad mentoring and debate fellowships',
    ],
    subjects: [
      'Mathematics',
      'Science',
      'English Language & Lit',
      'Social Studies',
      'Computer Applications',
      'Second Language',
      'Robotics & Coding',
      'Physical Education',
    ],
  },
  senior: {
    label: 'Senior Secondary',
    grades: 'Class XI – XII',
    heading: 'Class XI – XII',
    description:
      'Pre-university academic pathways in Science, Commerce, and Humanities combining faculty mentorship, laboratory research, and competitive exam preparation.',
    highlights: [
      'Dedicated Science, Commerce, and Humanities tracks',
      'One-on-one university admissions and career guidance',
      'Individual analytics and mock board examination series',
    ],
    subjects: [
      'Physics & Chemistry',
      'Higher Mathematics',
      'Biology & Biotechnology',
      'Computer Science',
      'Accountancy & Finance',
      'Economics',
      'English Core',
      'History & Political Science',
    ],
  },
};

export const AcademicsPage: React.FC<AcademicsPageProps> = ({
  onNavigate,
  onOpenRegister,
  onOpenLogin,
}) => {
  const { subjects: dbSubjects } = useData();
  const [activeDivision, setActiveDivision] = useState<CurriculumKey>('secondary');

  const currentDivision = CURRICULUM_DIVISIONS[activeDivision];
  const displayedSubjects =
    activeDivision === 'secondary' && dbSubjects.length >= 5
      ? Array.from(
          new Set([
            ...dbSubjects.map((s) => s.name),
            'Robotics & Coding',
            'Physical Education',
            'Second Language',
          ])
        ).slice(0, 8)
      : currentDivision.subjects;

  const campusSpaces = [
    {
      title: 'Interactive Smart Classrooms',
      tag: '60+ Rooms',
      icon: Monitor,
      image:
        'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1100&q=80',
      span: 'lg:col-span-7',
      height: 'h-64 sm:h-80',
    },
    {
      title: 'Physics, Chemistry & Bio Labs',
      tag: '5 Modern Labs',
      icon: FlaskConical,
      image:
        'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=80',
      span: 'lg:col-span-5',
      height: 'h-64 sm:h-80',
    },
    {
      title: 'Central Library & Reading Hall',
      tag: '25,000+ Volumes',
      icon: Library,
      image:
        'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=800&q=80',
      span: 'lg:col-span-4',
      height: 'h-56 sm:h-60',
    },
    {
      title: 'Outdoor Athletics & Track',
      tag: '8-Acre Grounds',
      icon: Trophy,
      image:
        'https://images.unsplash.com/photo-1526976668912-1a811878dd37?auto=format&fit=crop&w=800&q=80',
      span: 'lg:col-span-4',
      height: 'h-56 sm:h-60',
    },
    {
      title: 'Computer Science & Robotics',
      tag: '3 Innovation Hubs',
      icon: Cpu,
      image:
        'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
      span: 'lg:col-span-4',
      height: 'h-56 sm:h-60',
    },
  ];

  return (
    <div className="bg-[#FAF8F4] text-[#141926] overflow-x-clip">
      {/* Header */}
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
            Academic Excellence
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-[1.1] tracking-[-0.02em] text-balance">
            A Curriculum Built for <span className="heading-gradient">Tomorrow</span>
          </h1>
          <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed">
            Explore our structured primary, secondary, and senior secondary programs,
            modern campus facilities, and digital learning portals.
          </p>
        </div>
      </section>

      {/* Curriculum Switcher */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto">
          {(Object.keys(CURRICULUM_DIVISIONS) as CurriculumKey[]).map((key) => {
            const div = CURRICULUM_DIVISIONS[key];
            const isActive = activeDivision === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveDivision(key)}
                className={`px-6 py-3 rounded-2xl transition-all text-center cursor-pointer ${
                  isActive
                    ? 'bg-[#1D3566] text-white shadow-md'
                    : 'bg-white text-[#141926] border border-stone-200 hover:border-[#1D3566]/40'
                }`}
              >
                <div className="text-[13px] font-bold leading-tight whitespace-nowrap">
                  {div.label}
                </div>
                <div
                  className={`text-[11px] mt-0.5 whitespace-nowrap ${
                    isActive ? 'text-slate-200' : 'text-slate-500'
                  }`}
                >
                  {div.grades}
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mt-10 sm:mt-12">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="font-serif text-3xl font-bold text-[#141926]">
              {currentDivision.heading}
            </h2>
            <p className="text-[14px] sm:text-[15px] text-slate-600 leading-[1.75]">
              {currentDivision.description}
            </p>
            <ul className="space-y-3 pt-1">
              {currentDivision.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-[14px] text-slate-700"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#C4934E] shrink-0 mt-1" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={onOpenRegister}
              className="text-[13px] font-semibold text-[#1D3566] hover:text-[#C4934E] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Apply for {currentDivision.label} Division</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-7 editorial-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-4">
              <h3 className="font-serif text-xl font-bold text-[#141926]">
                Subjects Offered
              </h3>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#1D3566] tabular-nums whitespace-nowrap">
                {displayedSubjects.length} Subjects
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
              {displayedSubjects.map((subj) => (
                <div
                  key={subj}
                  className="flex items-center justify-between py-2 border-b border-stone-100 text-[14px] font-medium text-[#141926]"
                >
                  <span>{subj}</span>
                  <span className="text-[#C4934E] text-lg leading-none" aria-hidden="true">
                    ·
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Portal Quick Access */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="editorial-card rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-[#EEF2F9] text-[#1D3566] flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-xl font-bold text-[#141926]">
                  Student Results Portal
                </h3>
                <p className="text-[13px] text-slate-600 mt-1">
                  Access attendance, courses, assignments, and official PDF marksheets.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenLogin}
              className="px-5 py-2.5 bg-[#1D3566] hover:bg-[#151D30] text-white rounded-full text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0"
            >
              Student Login
            </button>
          </div>

          <div className="editorial-card rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-[#F8F1E5] text-[#B1823F] flex items-center justify-center shrink-0">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-xl font-bold text-[#141926]">
                  Faculty Portal
                </h3>
                <p className="text-[13px] text-slate-600 mt-1">
                  Manage attendance registers, grading, coursework, and mentoring logs.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenLogin}
              className="px-5 py-2.5 bg-[#C4934E] hover:bg-[#B1823F] text-white rounded-full text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0"
            >
              Faculty Login
            </button>
          </div>
        </div>
      </section>

      {/* Infrastructure Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 border-t border-[#E8E3DA]">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1D3566]">
            World-Class Infrastructure
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#141926]">
            Spaces That <span className="heading-gradient">Inspire Learning</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {campusSpaces.map((space) => {
            const Icon = space.icon;
            return (
              <div
                key={space.title}
                onClick={() => onNavigate('activities')}
                className={`${space.span} ${space.height} relative rounded-3xl overflow-hidden shadow-md group cursor-pointer bg-[#151D30]`}
              >
                <SafeImage
                  src={space.image}
                  alt={space.title}
                  fallbackLabel={space.title}
                  icon={<Icon className="w-6 h-6" />}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#151D30]/85 via-[#151D30]/20 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D4A663] flex items-center gap-1.5">
                    <Icon className="w-3.5 h-3.5" />
                    <span>{space.tag}</span>
                  </p>
                  <h3 className="font-serif text-lg sm:text-xl font-bold mt-1">
                    {space.title}
                  </h3>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
