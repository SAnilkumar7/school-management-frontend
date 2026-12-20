import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { SchoolActivity } from '../../types';
import { Search, Calendar, Tag, X, ArrowLeft } from 'lucide-react';
import { SafeImage } from '../common/SafeImage';

interface ActivitiesPageProps {
  onBack: () => void;
}

export const ActivitiesPage: React.FC<ActivitiesPageProps> = ({ onBack }) => {
  const { activities } = useData();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeActivity, setActiveActivity] = useState<SchoolActivity | null>(null);

  const categories = ['ALL', 'STEM', 'SPORTS', 'CULTURAL', 'ACADEMIC'];

  const filtered = activities.filter((act) => {
    const matchesCat = selectedCategory === 'ALL' || act.category === selectedCategory;
    const matchesSearch =
      act.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      act.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      act.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-[#E8E3DA] pb-8">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D3566] hover:text-[#C4934E] transition mb-3 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Campus Home</span>
          </button>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1D3566] mb-2">
            Student Life &amp; Gallery
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#141926] tracking-tight">
            Campus Activities &amp; <span className="heading-gradient">Co-Curriculars</span>
          </h1>
          <p className="text-[14px] text-slate-600 mt-2 max-w-2xl">
            Discover student innovations, national tournaments, arts exhibitions, and community outreach.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search activities..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-stone-200 rounded-full text-xs placeholder-slate-400 focus:outline-hidden focus:border-[#1D3566]"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-5 py-2 rounded-full text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
              selectedCategory === cat
                ? 'bg-[#1D3566] text-white shadow-sm'
                : 'bg-white text-slate-600 hover:text-[#1D3566] border border-stone-200'
            }`}
          >
            {cat === 'ALL' ? 'All Activities' : cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="editorial-card rounded-3xl text-center py-16 p-8">
          <Tag className="w-8 h-8 text-stone-300 mx-auto mb-3" />
          <p className="font-serif text-lg font-bold text-[#141926]">
            No activities match your criteria
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Try switching categories or clearing your search terms.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((act) => (
            <div
              key={act.id}
              onClick={() => setActiveActivity(act)}
              className="editorial-card editorial-card-hover rounded-3xl overflow-hidden flex flex-col cursor-pointer group"
            >
              <div className="h-52 overflow-hidden relative bg-[#151D30]">
                <SafeImage
                  src={act.image_url}
                  alt={act.title}
                  fallbackLabel={act.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#151D30]/60 via-transparent to-transparent" />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 mb-2">
                    <span className="font-semibold text-[#C4934E] uppercase tracking-wider">
                      {act.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="w-3 h-3" />
                      {act.date}
                    </span>
                  </div>
                  <h3 className="font-serif text-lg font-bold text-[#141926] leading-snug group-hover:text-[#1D3566] transition">
                    {act.title}
                  </h3>
                  <p className="text-[13px] text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                    {act.summary}
                  </p>
                </div>
                <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#1D3566] group-hover:text-[#C4934E] transition">
                    Read Details →
                  </span>
                  {act.featured && (
                    <span className="text-[11px] font-semibold text-[#C4934E]">
                      Featured
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Activity Detail Modal */}
      {activeActivity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#151D30]/75 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-stone-200 relative">
            <button
              type="button"
              onClick={() => setActiveActivity(null)}
              aria-label="Close modal"
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-[#151D30]/70 hover:bg-[#151D30] text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="h-64 sm:h-72 w-full overflow-hidden relative bg-[#151D30]">
              <SafeImage
                src={activeActivity.image_url}
                alt={activeActivity.title}
                fallbackLabel={activeActivity.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-bold uppercase tracking-wider text-[#C4934E]">
                  {activeActivity.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Calendar className="w-3.5 h-3.5" />
                  Published {activeActivity.date}
                </span>
              </div>
              <h2 className="font-serif text-2xl font-bold text-[#141926]">
                {activeActivity.title}
              </h2>
              <p className="font-serif italic text-[15px] text-slate-700 leading-relaxed py-3 border-y border-stone-100">
                &ldquo;{activeActivity.summary}&rdquo;
              </p>
              <div className="text-[14px] text-slate-600 leading-relaxed space-y-3">
                <p>{activeActivity.description}</p>
                <p>
                  Participants demonstrated exceptional collaborative acumen and rigor under
                  advisory supervision from department heads. All student participants receive
                  official extracurricular certificates recorded in their permanent transcripts.
                </p>
              </div>
              <div className="pt-4 border-t border-stone-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveActivity(null)}
                  className="px-6 py-2.5 bg-[#1D3566] hover:bg-[#151D30] text-white text-xs font-semibold rounded-full transition cursor-pointer"
                >
                  Close Window
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
