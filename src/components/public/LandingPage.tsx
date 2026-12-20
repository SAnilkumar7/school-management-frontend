import React, { useState, useEffect } from 'react';
import { useData } from '../../context/DataContext';
import { SafeImage } from '../common/SafeImage';
import {
  BookOpen,
  Users,
  Trophy,
  Star,
  GraduationCap,
  ClipboardCheck,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface LandingPageProps {
  onNavigate: (tab: string) => void;
  onOpenRegister: () => void;
  onOpenLogin: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigate,
  onOpenRegister,
  onOpenLogin,
}) => {
  const { heroSlides, studentStories } = useData();

  const activeSlides = heroSlides
    .filter((s) => s.is_active)
    .sort((a, b) => a.display_order - b.display_order);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % activeSlides.length);
    }, 6500);
    return () => clearInterval(interval);
  }, [activeSlides.length]);

  const currentSlide = activeSlides[currentSlideIndex] || activeSlides[0];
  const heroImageUrl =
    currentSlide?.image_url ||
    'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1200&q=80';

  const coreStats = [
    { icon: Star, value: '40+', label: 'Years of Excellence', tint: 'bg-[#EEF2F9] text-[#1D3566]' },
    { icon: Users, value: '2,800+', label: 'Students Enrolled', tint: 'bg-[#EEF2F9] text-[#1D3566]' },
    { icon: GraduationCap, value: '180+', label: 'Expert Faculty', tint: 'bg-[#EEF2F9] text-[#1D3566]' },
    { icon: Trophy, value: '98%', label: 'Board Pass Rate', tint: 'bg-[#F8F1E5] text-[#B1823F]' },
  ];

  const exploreCards = [
    {
      tab: 'about',
      eyebrow: 'About & Leadership',
      title: 'Our Story & Principal',
      description:
        'Four decades of heritage, our vision and mission, Principal Mrs. Sarah Jenkins’ message, and the pillars that define our school.',
      cta: 'Explore About Us',
      icon: BookOpen,
      tint: 'bg-[#EEF2F9] text-[#1D3566]',
    },
    {
      tab: 'academics',
      eyebrow: 'Curriculum & Spaces',
      title: 'Academic Programs',
      description:
        'Browse Primary, Secondary, and Senior Secondary curricula, modern laboratories, central library, and student & faculty portals.',
      cta: 'Explore Academics',
      icon: GraduationCap,
      tint: 'bg-[#F3EFFA] text-[#5B4B9A]',
    },
    {
      tab: 'admissions',
      eyebrow: 'Session 2026–27',
      title: 'Admissions & Fees',
      description:
        'Understand our 4-step registration and OTP approval process, annual tuition schedules, and required enrollment documents.',
      cta: 'View Admissions',
      icon: ClipboardCheck,
      tint: 'bg-[#F8F1E5] text-[#B1823F]',
    },
  ];

  const handleHeroCta = () => {
    if (currentSlide?.cta_action === 'activities') {
      onNavigate('activities');
    } else if (currentSlide?.cta_action === 'contact') {
      onNavigate('contact');
    } else {
      onOpenRegister();
    }
  };

  return (
    <div className="bg-[#FAF8F4] text-[#141926] overflow-x-clip">
      {/* 1. SPLIT EDITORIAL HERO */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-14 pb-12 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 space-y-5 sm:space-y-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1D3566]">
              Founded 1984 <span className="text-[#C4934E] mx-2">·</span> Accredited Institution
            </p>

            <h1 className="font-serif text-[2.25rem] sm:text-[3.35rem] lg:text-[4rem] font-bold leading-[1.08] tracking-[-0.02em] text-[#141926] text-balance">
              {currentSlide?.title ? (
                currentSlide.title
              ) : (
                <>
                  Where Every Child{' '}
                  <span className="heading-gradient">Discovers</span> Their Greatest Potential
                </>
              )}
            </h1>

            <p className="text-[15px] sm:text-[16px] text-slate-600 leading-[1.7] max-w-xl">
              {currentSlide?.subtitle ||
                'A nurturing academic community combining rigorous scholarship, dedicated faculty mentorship, and modern digital portals for students, teachers, and families.'}
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
              <button
                type="button"
                onClick={handleHeroCta}
                className="px-7 py-3.5 bg-[#C4934E] hover:bg-[#B1823F] text-white rounded-full text-sm font-semibold shadow-sm transition-all inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>{currentSlide?.cta_text || 'Apply Now'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenLogin}
                className="px-6 py-3.5 bg-white hover:bg-[#F3EFE7] text-[#1D3566] border border-stone-200 rounded-full text-sm font-semibold transition-all text-center cursor-pointer whitespace-nowrap"
              >
                Student &amp; Staff Login
              </button>
            </div>

            {activeSlides.length > 1 && (
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentSlideIndex((prev) =>
                      prev === 0 ? activeSlides.length - 1 : prev - 1
                    )
                  }
                  aria-label="Previous Slide"
                  className="w-9 h-9 rounded-full bg-white border border-stone-200 text-[#1D3566] hover:bg-[#EEF2F9] flex items-center justify-center transition cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1.5">
                  {activeSlides.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCurrentSlideIndex(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === currentSlideIndex
                          ? 'w-7 bg-[#1D3566]'
                          : 'w-2 bg-stone-300 hover:bg-stone-400'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentSlideIndex((prev) => (prev + 1) % activeSlides.length)
                  }
                  aria-label="Next Slide"
                  className="w-9 h-9 rounded-full bg-white border border-stone-200 text-[#1D3566] hover:bg-[#EEF2F9] flex items-center justify-center transition cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Right Framed Image Column with Responsive Achievement Card */}
          <div className="lg:col-span-6 relative">
            <div className="relative lg:pl-6">
              <div className="rounded-[24px] sm:rounded-[28px] overflow-hidden shadow-[0_24px_60px_-20px_rgba(20,25,38,0.22)] border-4 border-white aspect-[4/3] bg-[#151D30]">
                <SafeImage
                  src={heroImageUrl}
                  alt={currentSlide?.title || 'AcademiaPro classroom collaboration'}
                  fallbackLabel="AcademiaPro Campus Life"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Achievement Card: stacked below image on narrow mobile, floating on sm+ */}
              <div className="editorial-card rounded-2xl px-4 py-3 flex items-center gap-3 w-full sm:w-fit mt-4 sm:mt-0 sm:absolute sm:-top-4 sm:right-6 bg-white/95 backdrop-blur-xs">
                <div className="w-10 h-10 rounded-full bg-[#C4934E] text-white flex items-center justify-center shrink-0">
                  <Trophy className="w-5 h-5" />
                </div>
                <div className="leading-tight">
                  <p className="text-[13px] font-bold text-[#141926]">Top Achiever 2025</p>
                  <p className="text-[11px] text-slate-500 tabular-nums">Science Stream · 99.2%</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. 4-COLUMN INSTITUTIONAL STAT STRIP */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mt-12 sm:mt-16">
          {coreStats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="editorial-card editorial-card-hover rounded-2xl p-5 sm:p-8 text-center flex flex-col items-center gap-2.5 sm:gap-3"
              >
                <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl ${stat.tint} flex items-center justify-center`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="font-serif text-2xl sm:text-4xl font-bold text-[#1D3566] tabular-nums tracking-tight">
                  {stat.value}
                </div>
                <p className="text-[12px] sm:text-[13px] font-medium text-slate-600">{stat.label}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. EXPLORE ACADEMIAPRO DIRECTORY (Routes to Dedicated Pages) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 border-t border-[#E8E3DA]">
        <div className="text-center max-w-2xl mx-auto space-y-3 sm:space-y-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1D3566]">
            Explore Our School
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold leading-[1.12] tracking-[-0.02em] text-[#141926] text-balance">
            Everything You Need, <span className="heading-gradient">Clearly Organized</span>
          </h2>
          <p className="text-[14px] sm:text-[15px] text-slate-600 leading-relaxed">
            Visit dedicated pages for our heritage, academic curriculum, admissions guide,
            and campus life without scrolling through one long page.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 mt-10 sm:mt-12">
          {exploreCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.tab}
                onClick={() => onNavigate(card.tab)}
                className="editorial-card editorial-card-hover rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6 cursor-pointer group"
              >
                <div className="space-y-4">
                  <div className={`w-12 h-12 rounded-2xl ${card.tint} flex items-center justify-center`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C4934E]">
                      {card.eyebrow}
                    </p>
                    <h3 className="font-serif text-2xl font-bold text-[#141926] group-hover:text-[#1D3566] transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-[14px] text-slate-600 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onNavigate(card.tab);
                  }}
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1D3566] group-hover:text-[#C4934E] transition-colors cursor-pointer w-fit"
                >
                  <span>{card.cta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. SCHOLAR HIGHLIGHTS PREVIEW (Live Backend Stories -> Links to Achievements Page) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 border-t border-[#E8E3DA]">
        <div className="editorial-card rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-100 pb-6">
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1D3566]">
                Awards &amp; Recognition
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#141926]">
                Board Toppers &amp; Scholar Highlights
              </h2>
              <p className="text-[13px] text-slate-500">
                Meet the students who exemplify academic and co-curricular excellence.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('achievements')}
              className="px-5 py-2.5 bg-white hover:bg-[#FAF8F4] text-[#1D3566] border border-stone-200 rounded-full text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>View All Achievements</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {studentStories.slice(0, 4).map((story, idx) => (
              <div
                key={story.id}
                className="flex flex-col justify-between space-y-4 p-5 rounded-2xl bg-[#FAF8F4] border border-stone-200/60"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border-2 border-white shadow-xs bg-[#1D3566]">
                      <SafeImage
                        src={story.photo_url}
                        alt={story.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[14px] font-bold text-[#141926] truncate">
                        {story.name}
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        {story.batch_year} · {story.category}
                      </p>
                    </div>
                  </div>

                  <p className="text-[12px] font-semibold text-[#1D3566] leading-snug">
                    {idx + 1}. {story.current_achievement}
                  </p>

                  <p className="text-[12px] text-slate-600 leading-relaxed italic line-clamp-3">
                    &ldquo;{story.testimonial}&rdquo;
                  </p>
                </div>

                <div className="flex items-center gap-0.5 text-[#C4934E] pt-2 border-t border-stone-200/60">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. COMPACT ADMISSIONS OPEN BANNER */}
      <section className="bg-[#1D3566] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight">
              Admissions Open 2026–27
            </h2>
            <p className="text-[14px] sm:text-[15px] text-slate-200">
              Limited seats available across Primary, Secondary, and Senior Secondary divisions.
              Begin your child&apos;s journey before 31st March 2026.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenRegister}
              className="px-7 py-3.5 bg-[#C4934E] hover:bg-[#B1823F] text-white rounded-full text-sm font-semibold shadow-md transition-all inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span>Apply Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="px-7 py-3.5 bg-white/10 hover:bg-white/20 text-white border border-white/25 rounded-full text-sm font-semibold transition-all text-center cursor-pointer whitespace-nowrap"
            >
              Contact Us
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
