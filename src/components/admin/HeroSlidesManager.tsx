import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { HeroSlide } from '../../types';
import {
  Sliders,
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle,
  ExternalLink,
  Sparkles,
  X,
  Save,
  ArrowUp,
  ArrowDown,
  Image as ImageIcon,
} from 'lucide-react';

export const HeroSlidesManager: React.FC = () => {
  const { heroSlides, addHeroSlide, updateHeroSlide, deleteHeroSlide } = useData();
  const { currentUser } = useAuth();
  const adminEmail = currentUser?.email || 'admin@academiapro.edu';

  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null);
  const [isNewSlideOpen, setIsNewSlideOpen] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Form state
  const [slideForm, setSlideForm] = useState<{
    title: string;
    subtitle: string;
    badge: string;
    image_url: string;
    cta_text: string;
    cta_action: string;
    is_active: boolean;
    display_order: number;
  }>({
    title: '',
    subtitle: '',
    badge: 'CAMPUS ANNOUNCEMENT',
    image_url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1600&q=80',
    cta_text: 'Learn More',
    cta_action: 'admissions',
    is_active: true,
    display_order: heroSlides.length + 1,
  });

  const showFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3500);
  };

  // Preset imagery for quick selection
  const imagePresets = [
    {
      label: 'Campus Quad & Architecture',
      url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1600&q=80',
    },
    {
      label: 'Students in Modern Library',
      url: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1600&q=80',
    },
    {
      label: 'STEM Science Laboratory',
      url: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1600&q=80',
    },
    {
      label: 'Athletics & Track Stadium',
      url: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1600&q=80',
    },
    {
      label: 'Classroom Mentorship',
      url: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1600&q=80',
    },
    {
      label: 'Arts & Cultural Symphony',
      url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1600&q=80',
    },
  ];

  const handleOpenNew = () => {
    setSlideForm({
      title: '',
      subtitle: '',
      badge: 'SPECIAL ANNOUNCEMENT',
      image_url: imagePresets[0].url,
      cta_text: 'Explore Program',
      cta_action: 'admissions',
      is_active: true,
      display_order: heroSlides.length + 1,
    });
    setEditingSlide(null);
    setIsNewSlideOpen(true);
  };

  const handleOpenEdit = (slide: HeroSlide) => {
    setEditingSlide(slide);
    setSlideForm({
      title: slide.title,
      subtitle: slide.subtitle,
      badge: slide.badge || '',
      image_url: slide.image_url,
      cta_text: slide.cta_text || 'Learn More',
      cta_action: slide.cta_action || 'admissions',
      is_active: slide.is_active,
      display_order: slide.display_order,
    });
    setIsNewSlideOpen(true);
  };

  const handleToggleActive = (slide: HeroSlide) => {
    const updatedStatus = !slide.is_active;
    updateHeroSlide(slide.id, { is_active: updatedStatus }, adminEmail);
    showFeedback(
      `Slide "${slide.title.substring(0, 24)}..." is now ${updatedStatus ? 'VISIBLE on Homepage' : 'HIDDEN from Homepage'}`
    );
  };

  const handleDelete = (id: string, title: string) => {
    deleteHeroSlide(id, adminEmail);
    showFeedback(`Slide "${title.substring(0, 20)}..." removed successfully.`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slideForm.title || !slideForm.image_url) return;

    if (editingSlide) {
      updateHeroSlide(editingSlide.id, slideForm, adminEmail);
      showFeedback('Banner slide updated successfully! Changes are live on the homepage.');
    } else {
      addHeroSlide(slideForm, adminEmail);
      showFeedback('New banner slide added! It is now live on the homepage slider.');
    }

    setIsNewSlideOpen(false);
    setEditingSlide(null);
  };

  // Sort slides by display_order
  const sortedSlides = [...heroSlides].sort((a, b) => a.display_order - b.display_order);

  return (
    <div className="space-y-6">
      {/* Top Banner Alert / Feedback */}
      {feedbackMsg && (
        <div className="p-4 rounded-xl bg-slate-900 text-white text-xs font-semibold flex items-center gap-2 border border-amber-500/50 shadow-md animate-in fade-in">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* Header bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700">
            <Sliders className="w-4 h-4" />
            <span>Live Homepage Banner Slide Bar</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 mt-1">
            Homepage Hero Banner & Announcement Slides
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Manage the revolving announcement banner displayed at the very top of the website.
            Add news, admissions notices, achievements, or events. Changes appear immediately on the homepage.
          </p>
        </div>

        <button
          onClick={handleOpenNew}
          className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          <span>Add New Banner Slide</span>
        </button>
      </div>

      {/* Slides Grid / List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sortedSlides.map((slide, index) => (
          <div
            key={slide.id}
            className={`bg-white rounded-2xl border overflow-hidden shadow-2xs flex flex-col justify-between transition-all ${
              slide.is_active ? 'border-slate-300 ring-1 ring-slate-200' : 'border-slate-200 opacity-60'
            }`}
          >
            {/* Slide Image Preview with Badges */}
            <div className="relative h-48 bg-slate-950 overflow-hidden">
              <img
                src={slide.image_url}
                alt={slide.title}
                className="w-full h-full object-cover brightness-[0.6]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />

              {/* Order & Active badges */}
              <div className="absolute top-3 left-3 flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-slate-950/80 text-[10px] font-mono font-bold text-white border border-white/20">
                  Slide #{index + 1}
                </span>
                {slide.is_active ? (
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/90 text-white text-[10px] font-bold flex items-center gap-1 shadow-xs">
                    <CheckCircle className="w-3 h-3" />
                    <span>Live on Site</span>
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-md bg-slate-700 text-slate-200 text-[10px] font-bold flex items-center gap-1">
                    <EyeOff className="w-3 h-3" />
                    <span>Draft / Inactive</span>
                  </span>
                )}
              </div>

              {slide.badge && (
                <div className="absolute bottom-3 left-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black uppercase tracking-wider">
                    {slide.badge}
                  </span>
                </div>
              )}
            </div>

            {/* Slide Details */}
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <h3 className="text-base font-bold text-slate-900 leading-snug line-clamp-2">
                  {slide.title}
                </h3>
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {slide.subtitle}
                </p>

                <div className="pt-2 flex items-center gap-2 text-[11px] text-slate-500">
                  <span className="font-semibold text-slate-700">CTA Button:</span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-medium">
                    "{slide.cta_text || 'Learn More'}"
                  </span>
                  <span>➔</span>
                  <span className="font-mono text-[10px] text-slate-600">{slide.cta_action || 'admissions'}</span>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <button
                  onClick={() => handleToggleActive(slide)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition cursor-pointer ${
                    slide.is_active
                      ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                  }`}
                  title={slide.is_active ? 'Hide from homepage' : 'Show on homepage'}
                >
                  {slide.is_active ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Hide</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Make Live</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleOpenEdit(slide)}
                    className="p-1.5 text-slate-600 hover:text-slate-950 hover:bg-slate-100 rounded-lg cursor-pointer transition"
                    title="Edit slide content"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(slide.id, slide.title)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer transition"
                    title="Delete slide"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* CREATE / EDIT SLIDE MODAL */}
      {isNewSlideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-amber-600" />
                <h3 className="text-lg font-bold text-slate-900">
                  {editingSlide ? 'Edit Homepage Banner Slide' : 'Create New Homepage Banner Slide'}
                </h3>
              </div>
              <button
                onClick={() => {
                  setIsNewSlideOpen(false);
                  setEditingSlide(null);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Slide Headline Title */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Main Headline / Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Admissions Open for Academic Session 2026–2027"
                  value={slideForm.title}
                  onChange={(e) => setSlideForm({ ...slideForm, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:border-slate-900 font-medium"
                />
              </div>

              {/* Subtitle / Description */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Subtitle / Announcement Details *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g. Comprehensive curriculum from Primary to Senior Secondary with modern STEM laboratories."
                  value={slideForm.subtitle}
                  onChange={(e) => setSlideForm({ ...slideForm, subtitle: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:border-slate-900 resize-none font-medium"
                />
              </div>

              {/* Badge Text & Order */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Badge Tag (e.g. ADMISSIONS, SPORTS)
                  </label>
                  <input
                    type="text"
                    placeholder="ADMISSIONS 2026–2027"
                    value={slideForm.badge}
                    onChange={(e) => setSlideForm({ ...slideForm, badge: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Display Order Position
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={slideForm.display_order}
                    onChange={(e) =>
                      setSlideForm({ ...slideForm, display_order: parseInt(e.target.value) || 1 })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-mono font-medium"
                  />
                </div>
              </div>

              {/* Image URL & Quick Presets */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-800">
                  Background Banner Image URL *
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://images.unsplash.com/..."
                  value={slideForm.image_url}
                  onChange={(e) => setSlideForm({ ...slideForm, image_url: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium font-mono"
                />

                <div className="text-[11px] text-slate-500 font-medium">
                  Or click a verified school photo preset:
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {imagePresets.map((preset, pIdx) => (
                    <button
                      key={pIdx}
                      type="button"
                      onClick={() => setSlideForm({ ...slideForm, image_url: preset.url })}
                      className={`text-[10px] p-2 rounded-lg border text-left truncate transition cursor-pointer ${
                        slideForm.image_url === preset.url
                          ? 'border-amber-500 bg-amber-50/50 text-slate-900 font-bold'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* CTA Action button config */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    CTA Button Label
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Apply for Admission"
                    value={slideForm.cta_text}
                    onChange={(e) => setSlideForm({ ...slideForm, cta_text: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Button Action Target
                  </label>
                  <select
                    value={slideForm.cta_action}
                    onChange={(e) => setSlideForm({ ...slideForm, cta_action: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium"
                  >
                    <option value="admissions">Open Registration / Admission Form</option>
                    <option value="activities">Navigate to Activities Page</option>
                    <option value="contact">Scroll to Campus Contact / Inquiry</option>
                  </select>
                </div>
              </div>

              {/* Status active checkbox */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-900">Publish Immediately</p>
                  <p className="text-[11px] text-slate-500">
                    If checked, this slide will rotate live on the public landing page slider.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={slideForm.is_active}
                  onChange={(e) => setSlideForm({ ...slideForm, is_active: e.target.checked })}
                  className="w-4 h-4 text-slate-900 rounded focus:ring-0 cursor-pointer"
                />
              </div>

              {/* Footer buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsNewSlideOpen(false);
                    setEditingSlide(null);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4 text-amber-400" />
                  <span>{editingSlide ? 'Save Changes' : 'Publish Banner Slide'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
