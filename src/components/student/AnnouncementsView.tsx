import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { SchoolAnnouncement } from '../../types';
import {
  Bell,
  Search,
  FileText,
  AlertCircle,
  Download,
  Calendar,
  X,
  ExternalLink,
  ShieldCheck,
  Tag,
} from 'lucide-react';

export const AnnouncementsView: React.FC = () => {
  const { currentStudent } = useAuth();
  const { announcements } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [activeAnnouncement, setActiveAnnouncement] = useState<SchoolAnnouncement | null>(null);

  const studentClassId = currentStudent?.class_id || 'cls_10';

  // Filter announcements for student's class + 'ALL'
  const filteredAnnouncements = announcements.filter((ann) => {
    // Target audience check
    if (ann.target_class !== 'ALL' && ann.target_class !== studentClassId) {
      return false;
    }
    // Category check
    if (selectedCategory !== 'ALL' && ann.category !== selectedCategory) {
      return false;
    }
    // Search query check
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        ann.title.toLowerCase().includes(q) ||
        ann.content.toLowerCase().includes(q) ||
        ann.author.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const categories = ['ALL', 'EXAMINATION', 'ACADEMIC', 'CIRCULAR', 'SPORTS', 'ADMINISTRATIVE'];

  const getPriorityBadge = (priority: SchoolAnnouncement['priority']) => {
    switch (priority) {
      case 'URGENT':
        return (
          <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-50 text-rose-800 border border-rose-200 flex items-center gap-1">
            <AlertCircle className="w-3 h-3 text-rose-600" />
            <span>Urgent Notice</span>
          </span>
        );
      case 'HIGH':
        return (
          <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200">
            High Priority
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700">
            Standard Circular
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <span>Official Institutional Notice Board</span>
          <span>·</span>
          <span>Targeted to {currentStudent?.class_name || 'Class 10'}</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
          Official Circulars, Examination Notifications & Advisories
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          Authenticated circulars issued by the Principal’s Office, Controller of Examinations, and Faculty Deans.
        </p>

        {/* Category Filters & Search */}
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
                {cat === 'ALL' ? 'All Notices' : cat}
              </button>
            ))}
          </div>

          <div className="relative min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search circulars..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-slate-900"
            />
          </div>
        </div>
      </div>

      {/* Announcements List */}
      <div className="space-y-4">
        {filteredAnnouncements.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <Bell className="w-8 h-8 text-slate-300 mx-auto" />
            <h4 className="text-sm font-bold text-slate-800">No Announcements Found</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              There are no current announcements matching your selected category filter or search keywords.
            </p>
          </div>
        ) : (
          filteredAnnouncements.map((ann) => (
            <div
              key={ann.id}
              onClick={() => setActiveAnnouncement(ann)}
              className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs hover:border-slate-300 transition cursor-pointer flex flex-col sm:flex-row items-start justify-between gap-4 group"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {getPriorityBadge(ann.priority)}
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 uppercase">
                    {ann.category}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    {ann.date}
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium">· Issued by: {ann.author}</span>
                </div>

                <h3 className="text-base font-bold text-slate-900 group-hover:text-slate-800 transition leading-snug">
                  {ann.title}
                </h3>

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {ann.content}
                </p>

                {ann.attachment_name && (
                  <div className="inline-flex items-center gap-1.5 text-xs text-slate-700 bg-slate-50 px-3 py-1 rounded-lg border border-slate-200 mt-1">
                    <FileText className="w-3.5 h-3.5 text-slate-500" />
                    <span>{ann.attachment_name}</span>
                  </div>
                )}
              </div>

              <button className="px-3 py-1.5 bg-slate-100 group-hover:bg-slate-900 group-hover:text-white text-slate-800 rounded-lg text-xs font-semibold transition shrink-0 self-end sm:self-center">
                Read Notice →
              </button>
            </div>
          ))
        )}
      </div>

      {/* Full Circular Detail Modal */}
      {activeAnnouncement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-100 gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {getPriorityBadge(activeAnnouncement.priority)}
                  <span className="text-xs font-mono text-slate-500">{activeAnnouncement.date}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 leading-snug">
                  {activeAnnouncement.title}
                </h3>
              </div>

              <button
                onClick={() => setActiveAnnouncement(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Issuer Info Box */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 flex items-center justify-between text-xs text-slate-700">
              <div>
                <span className="font-semibold">Issuing Authority:</span> {activeAnnouncement.author}
              </div>
              <div>
                <span className="font-semibold">Target Cohort:</span> {activeAnnouncement.target_class === 'ALL' ? 'All Classes' : currentStudent?.class_name}
              </div>
            </div>

            {/* Circular Content Body */}
            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed space-y-3 whitespace-pre-line">
              <p>{activeAnnouncement.content}</p>
            </div>

            {/* Attachment preview / download if available */}
            {activeAnnouncement.attachment_name && (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-300/40 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">{activeAnnouncement.attachment_name}</h5>
                    <p className="text-[11px] text-slate-600">Official Gazetted Attachment · PDF Document</p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    const noticeEl = document.getElementById('attachment-notice');
                    if (noticeEl) {
                      noticeEl.classList.remove('hidden');
                      setTimeout(() => noticeEl.classList.add('hidden'), 3000);
                    }
                  }}
                  className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <Download className="w-3.5 h-3.5 text-amber-400" />
                  <span>Download</span>
                </button>
              </div>
            )}

            <div id="attachment-notice" className="hidden text-xs text-emerald-800 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200">
              Document verified and queued for download.
            </div>

            <div className="pt-2 flex items-center justify-between border-t border-slate-100 text-xs text-slate-400">
              <span>Authentic AcademiaPro Institutional Bulletin</span>
              <button
                onClick={() => setActiveAnnouncement(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-semibold cursor-pointer"
              >
                Close Notice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
