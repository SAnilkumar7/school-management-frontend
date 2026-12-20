import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { SchoolEvent } from '../../types';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Search,
  Filter,
  ShieldCheck,
  Tag,
  CheckCircle2,
} from 'lucide-react';

export const SchoolCalendarView: React.FC = () => {
  const { currentStudent } = useAuth();
  const { events } = useData();

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const studentClassId = currentStudent?.class_id || 'cls_10';

  // Filter events for students / all
  const filteredEvents = events.filter((evt) => {
    if (selectedCategory !== 'ALL' && evt.category !== selectedCategory) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        evt.title.toLowerCase().includes(q) ||
        evt.description.toLowerCase().includes(q) ||
        evt.location.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const categories = ['ALL', 'EXAM', 'HOLIDAY', 'COMPETITION', 'MEETING', 'SEMINAR'];

  const getCategoryColor = (cat: SchoolEvent['category']) => {
    switch (cat) {
      case 'EXAM':
        return 'bg-rose-50 text-rose-800 border-rose-200';
      case 'HOLIDAY':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'COMPETITION':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'MEETING':
        return 'bg-sky-50 text-sky-800 border-sky-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Internal Academic Calendar</span>
          <span>·</span>
          <span>Academic Session 2025–2026</span>
          <span>·</span>
          <span>{currentStudent?.class_name || 'Class 10'} Cohort</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
          Institutional Schedule, Examination Dates & Term Milestones
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          Confidential schedule accessible only by enrolled students and faculty. Dates are ratified by the Academic Council.
        </p>

        {/* Filters and search */}
        <div className="pt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-slate-100 mt-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {cat === 'ALL' ? 'All Dates' : cat}
              </button>
            ))}
          </div>

          <div className="relative min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search schedule events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-slate-900"
            />
          </div>
        </div>
      </div>

      {/* Events Timeline / List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredEvents.map((evt) => {
          const dateParts = evt.start_date.split('-');
          const year = dateParts[0];
          const monthIndex = parseInt(dateParts[1], 10) - 1;
          const day = dateParts[2];
          const monthName = new Date(parseInt(year, 10), monthIndex, 1).toLocaleDateString('en-US', { month: 'short' });

          return (
            <div
              key={evt.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-slate-300 transition flex flex-col justify-between space-y-4 group"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    {/* Date Block */}
                    <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex flex-col items-center justify-center font-bold shrink-0">
                      <span className="text-[10px] uppercase text-amber-400 font-mono leading-none">{monthName}</span>
                      <span className="text-base font-black leading-tight">{day}</span>
                    </div>

                    <div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${getCategoryColor(evt.category)}`}>
                        {evt.category}
                      </span>
                      {evt.end_date && (
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                          Thru {evt.end_date}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <h3 className="text-base font-bold text-slate-900 group-hover:text-slate-800 transition leading-snug">
                  {evt.title}
                </h3>

                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                  {evt.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span className="flex items-center gap-1 font-medium text-slate-600">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {evt.location}
                </span>

                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[10px]">
                  {evt.target_audience}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
