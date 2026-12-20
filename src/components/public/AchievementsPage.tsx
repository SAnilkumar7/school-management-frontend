import React from 'react';
import { useData } from '../../context/DataContext';
import { SafeImage } from '../common/SafeImage';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  GraduationCap,
  Star,
  Trophy,
  Users,
} from 'lucide-react';

interface AchievementsPageProps {
  onNavigate: (tab: string) => void;
  onOpenLogin: () => void;
}

export const AchievementsPage: React.FC<AchievementsPageProps> = ({
  onNavigate,
  onOpenLogin,
}) => {
  const { studentStories } = useData();

  const legacyStats = [
    { icon: GraduationCap, value: '98.4%', label: 'Senior Pass Rate 2025', color: 'text-[#1D3566]' },
    { icon: Trophy, value: '12', label: 'Science Olympiad Golds', color: 'text-[#C4934E]' },
    { icon: Star, value: '3', label: 'National Sports Champions', color: 'text-[#247A53]' },
    { icon: Users, value: '500+', label: 'Alumni at Top Universities', color: 'text-[#6A4CA3]' },
    { icon: Award, value: '28', label: 'Annual Distinctions 2025', color: 'text-[#B44A5A]' },
    { icon: BookOpen, value: '$2M+', label: 'Scholarships Awarded', color: 'text-[#1F7A7A]' },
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

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1D3566]">
              Awards &amp; Recognition
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-[1.1] tracking-[-0.02em] text-balance">
              A Legacy of <span className="heading-gradient">Excellence</span>
            </h1>
            <p className="text-[15px] text-slate-600 leading-relaxed">
              Celebrating our scholars&apos; achievements across academics, Olympiads,
              athletics, and global university admissions.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLogin}
            className="px-6 py-3 bg-[#1D3566] hover:bg-[#151D30] text-white rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>View My Results</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Metrics */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {legacyStats.map((metric) => {
            const Icon = metric.icon;
            return (
              <div
                key={metric.label}
                className="editorial-card editorial-card-hover rounded-2xl p-5 text-center flex flex-col items-center gap-2"
              >
                <Icon className={`w-5 h-5 ${metric.color}`} />
                <div className="font-serif text-2xl sm:text-3xl font-bold text-[#1D3566] tabular-nums">
                  {metric.value}
                </div>
                <p className="text-[11px] font-medium text-slate-600 leading-snug">
                  {metric.label}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Scholar Stories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <div className="mb-8">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#141926]">
            Board Toppers &amp; Student Success Stories
          </h2>
          <p className="text-[14px] text-slate-600 mt-1">
            Official individual marksheets remain private inside the authenticated Student Portal.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {studentStories.map((story, idx) => (
            <div
              key={story.id}
              className="editorial-card rounded-3xl p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border-2 border-[#E8E3DA] bg-[#1D3566]">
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

                <p className="text-[13px] font-semibold text-[#1D3566] leading-snug">
                  {idx + 1}. {story.current_achievement}
                </p>

                <p className="text-[12px] text-slate-600 leading-relaxed italic">
                  &ldquo;{story.testimonial}&rdquo;
                </p>
              </div>

              <div className="flex items-center gap-0.5 text-[#C4934E] pt-3 border-t border-stone-100">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
