import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { SchoolEvent, SchoolAnnouncement } from '../../types';
import { Calendar, Bell, Plus, Trash2, Edit2, CheckCircle2, FileText, MapPin, Tag } from 'lucide-react';

const AUDIENCES = ['ALL', 'STUDENTS', 'PARENTS', 'STAFF'] as const;
const EVENT_CATEGORIES = ['EXAM', 'COMPETITION', 'MEETING', 'HOLIDAY', 'SEMINAR'] as const;
const ANNOUNCEMENT_CATEGORIES = ['ACADEMIC', 'EXAMINATION', 'CIRCULAR', 'SPORTS', 'ADMINISTRATIVE'] as const;
const PRIORITIES = ['NORMAL', 'HIGH', 'URGENT'] as const;
const CLASSES = ['ALL', 'cls_10', 'cls_9', 'cls_11', 'cls_12', 'cls_8'];

export const CalendarAnnouncementsManager: React.FC = () => {
  const {
    events,
    addEvent,
    updateEvent,
    deleteEvent,
    announcements,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
  } = useData();

  const { currentUser } = useAuth();
  const adminEmail = currentUser?.email || 'admin@academiapro.edu';

  const [activeTab, setActiveTab] = useState<'calendar' | 'announcements'>('calendar');
  const [notification, setNotification] = useState<string | null>(null);

  // Calendar Event Modal
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<SchoolEvent | null>(null);
  const [eventTitle, setEventTitle] = useState('');
  const [eventStartDate, setEventStartDate] = useState('2025-04-10');
  const [eventEndDate, setEventEndDate] = useState('');
  const [eventCategory, setEventCategory] = useState<typeof EVENT_CATEGORIES[number]>('EXAM');
  const [eventAudience, setEventAudience] = useState<typeof AUDIENCES[number]>('ALL');
  const [eventLocation, setEventLocation] = useState('Campus Examination Hall');
  const [eventDescription, setEventDescription] = useState('');

  // Announcement Modal
  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<SchoolAnnouncement | null>(null);
  const [annTitle, setAnnTitle] = useState('');
  const [annCategory, setAnnCategory] = useState<typeof ANNOUNCEMENT_CATEGORIES[number]>('ACADEMIC');
  const [annTargetClass, setAnnTargetClass] = useState('ALL');
  const [annPriority, setAnnPriority] = useState<typeof PRIORITIES[number]>('NORMAL');
  const [annContent, setAnnContent] = useState('');
  const [annAttachment, setAnnAttachment] = useState('');

  // Filter for calendar
  const [filterAudience, setFilterAudience] = useState<string>('ALL');

  // Handle Event Submit
  const handleOpenEventModal = (item?: SchoolEvent) => {
    if (item) {
      setEditingEvent(item);
      setEventTitle(item.title);
      setEventStartDate(item.start_date);
      setEventEndDate(item.end_date || '');
      setEventCategory(item.category);
      setEventAudience(item.target_audience);
      setEventLocation(item.location || '');
      setEventDescription(item.description || '');
    } else {
      setEditingEvent(null);
      setEventTitle('');
      setEventStartDate('2025-04-15');
      setEventEndDate('');
      setEventCategory('EXAM');
      setEventAudience('ALL');
      setEventLocation('Main Auditorium');
      setEventDescription('');
    }
    setIsEventModalOpen(true);
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingEvent) {
      updateEvent(
        editingEvent.id,
        {
          title: eventTitle,
          start_date: eventStartDate,
          end_date: eventEndDate || undefined,
          category: eventCategory,
          target_audience: eventAudience,
          location: eventLocation,
          description: eventDescription,
        },
        adminEmail
      );
      setNotification('Academic calendar milestone updated.');
    } else {
      addEvent(
        {
          title: eventTitle,
          start_date: eventStartDate,
          end_date: eventEndDate || undefined,
          category: eventCategory,
          target_audience: eventAudience,
          location: eventLocation,
          description: eventDescription,
        },
        adminEmail
      );
      setNotification('New milestone published to the school calendar.');
    }

    setIsEventModalOpen(false);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleDeleteEvent = (id: string, title: string) => {
    deleteEvent(id, adminEmail);
    setNotification(`Milestone '${title}' removed.`);
    setTimeout(() => setNotification(null), 3000);
  };

  // Handle Announcement Submit
  const handleOpenAnnouncementModal = (item?: SchoolAnnouncement) => {
    if (item) {
      setEditingAnnouncement(item);
      setAnnTitle(item.title);
      setAnnCategory(item.category);
      setAnnTargetClass(item.target_class || 'ALL');
      setAnnPriority(item.priority);
      setAnnContent(item.content);
      setAnnAttachment(item.attachment_name || '');
    } else {
      setEditingAnnouncement(null);
      setAnnTitle('');
      setAnnCategory('ACADEMIC');
      setAnnTargetClass('ALL');
      setAnnPriority('NORMAL');
      setAnnContent('');
      setAnnAttachment('');
    }
    setIsAnnouncementModalOpen(true);
  };

  const handleSaveAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    const today = new Date().toISOString().split('T')[0];

    if (editingAnnouncement) {
      updateAnnouncement(
        editingAnnouncement.id,
        {
          title: annTitle,
          category: annCategory,
          target_class: annTargetClass,
          priority: annPriority,
          content: annContent,
          attachment_name: annAttachment || undefined,
        },
        adminEmail
      );
      setNotification('Circular updated successfully.');
    } else {
      addAnnouncement(
        {
          title: annTitle,
          date: today,
          author: 'Principal Secretariat',
          category: annCategory,
          target_class: annTargetClass,
          priority: annPriority,
          content: annContent,
          attachment_name: annAttachment || undefined,
        },
        adminEmail
      );
      setNotification('Official circular broadcasted to student portals.');
    }

    setIsAnnouncementModalOpen(false);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleDeleteAnnouncement = (id: string, title: string) => {
    deleteAnnouncement(id, adminEmail);
    setNotification(`Circular '${title}' removed.`);
    setTimeout(() => setNotification(null), 3000);
  };

  const filteredEvents = events.filter((e) => {
    if (filterAudience === 'ALL') return true;
    return e.target_audience === 'ALL' || e.target_audience === filterAudience;
  });

  return (
    <div className="space-y-6">
      {/* Sub-tab Navigation */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab('calendar')}
          className={`py-3 px-5 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'calendar'
              ? 'border-amber-600 text-amber-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>School Calendar Milestones ({events.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('announcements')}
          className={`py-3 px-5 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'announcements'
              ? 'border-amber-600 text-amber-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Bell className="w-4 h-4" />
          <span>Official Circulars &amp; Notices ({announcements.length})</span>
        </button>
      </div>

      {notification && (
        <div className="flex items-center gap-2 px-4 py-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* CALENDAR MANAGEMENT */}
      {activeTab === 'calendar' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Class-Targeted Academic Calendar</h3>
              <p className="text-xs text-slate-500">
                Notice: The academic calendar is protected and visible to authenticated students and faculty only.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <select
                value={filterAudience}
                onChange={(e) => setFilterAudience(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800"
              >
                {AUDIENCES.map((a) => (
                  <option key={a} value={a}>{a === 'ALL' ? 'All Audiences' : a}</option>
                ))}
              </select>

              <button
                onClick={() => handleOpenEventModal()}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> Add Milestone
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
            {filteredEvents.length === 0 ? (
              <div className="p-12 text-center text-slate-500">
                <Calendar className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                <p className="font-medium text-slate-700">No milestones registered</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredEvents.map((ev) => (
                  <div key={ev.id} className="p-4 hover:bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{ev.title}</span>
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                          {ev.category}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                          Audience: {ev.target_audience}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{ev.description}</p>
                      <div className="flex items-center gap-3 text-xs text-slate-500 font-mono">
                        <span>{ev.start_date} {ev.end_date ? `to ${ev.end_date}` : ''}</span>
                        {ev.location && (
                          <span className="flex items-center gap-1 font-sans text-slate-600">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            {ev.location}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => handleOpenEventModal(ev)}
                        className="p-1.5 text-slate-500 hover:text-amber-700 hover:bg-slate-100 rounded-md transition-colors"
                        title="Edit Milestone"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteEvent(ev.id, ev.title)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                        title="Delete Milestone"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ANNOUNCEMENTS MANAGEMENT */}
      {activeTab === 'announcements' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Official School Circulars &amp; Directives</h3>
              <p className="text-xs text-slate-500">
                Publish directives, examination circulars, emergency updates, and departmental notices to student dashboards.
              </p>
            </div>

            <button
              onClick={() => handleOpenAnnouncementModal()}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Draft New Circular
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
            {announcements.length === 0 ? (
              <div className="p-12 text-center text-slate-500">
                <Bell className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                <p className="font-medium text-slate-700">No active circulars</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {announcements.map((ann) => (
                  <div key={ann.id} className="p-4 hover:bg-slate-50/50 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{ann.title}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                            ann.priority === 'URGENT'
                              ? 'bg-rose-100 text-rose-800'
                              : ann.priority === 'HIGH'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {ann.priority} Priority
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          Class: {ann.target_class || 'ALL'}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {ann.date}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 line-clamp-2">{ann.content}</p>

                      {ann.attachment_name && (
                        <div className="flex items-center gap-1 text-[11px] text-slate-500 font-mono">
                          <FileText className="w-3.5 h-3.5 text-slate-400" />
                          <span>Attachment: {ann.attachment_name}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => handleOpenAnnouncementModal(ann)}
                        className="p-1.5 text-slate-500 hover:text-amber-700 hover:bg-slate-100 rounded-md transition-colors"
                        title="Edit Circular"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteAnnouncement(ann.id, ann.title)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                        title="Delete Circular"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Event Modal */}
      {isEventModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="font-bold text-slate-900 text-lg">
                {editingEvent ? 'Edit Calendar Milestone' : 'Add Calendar Milestone'}
              </h3>
              <button
                onClick={() => setIsEventModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-semibold"
              >
                &times; Close
              </button>
            </div>

            <form onSubmit={handleSaveEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Title</label>
                <input
                  type="text"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  placeholder="e.g., Annual Board Examination Session"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Category</label>
                  <select
                    value={eventCategory}
                    onChange={(e) => setEventCategory(e.target.value as typeof EVENT_CATEGORIES[number])}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    {EVENT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Target Audience</label>
                  <select
                    value={eventAudience}
                    onChange={(e) => setEventAudience(e.target.value as typeof AUDIENCES[number])}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    {AUDIENCES.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Start Date</label>
                  <input
                    type="date"
                    value={eventStartDate}
                    onChange={(e) => setEventStartDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">End Date (Optional)</label>
                  <input
                    type="date"
                    value={eventEndDate}
                    onChange={(e) => setEventEndDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Venue / Location</label>
                <input
                  type="text"
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  placeholder="e.g., Campus Examination Hall"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Milestone Details</label>
                <textarea
                  rows={3}
                  value={eventDescription}
                  onChange={(e) => setEventDescription(e.target.value)}
                  placeholder="Official instructions and timing notices..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEventModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium shadow-xs"
                >
                  Save Milestone
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Announcement Modal */}
      {isAnnouncementModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="font-bold text-slate-900 text-lg">
                {editingAnnouncement ? 'Edit Official Circular' : 'Broadcast New Circular'}
              </h3>
              <button
                onClick={() => setIsAnnouncementModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-semibold"
              >
                &times; Close
              </button>
            </div>

            <form onSubmit={handleSaveAnnouncement} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Circular Title</label>
                <input
                  type="text"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="e.g., Annual Board Practical Schedule Notification"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Category</label>
                  <select
                    value={annCategory}
                    onChange={(e) => setAnnCategory(e.target.value as typeof ANNOUNCEMENT_CATEGORIES[number])}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    {ANNOUNCEMENT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Priority</label>
                  <select
                    value={annPriority}
                    onChange={(e) => setAnnPriority(e.target.value as typeof PRIORITIES[number])}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Target Class</label>
                  <select
                    value={annTargetClass}
                    onChange={(e) => setAnnTargetClass(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    {CLASSES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Circular Content</label>
                <textarea
                  rows={4}
                  value={annContent}
                  onChange={(e) => setAnnContent(e.target.value)}
                  placeholder="Complete text of the official school circular or directive..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                  Attachment File Name (Optional)
                </label>
                <input
                  type="text"
                  value={annAttachment}
                  onChange={(e) => setAnnAttachment(e.target.value)}
                  placeholder="e.g., Notification_Circular_Board2025.pdf"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono text-xs"
                />
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAnnouncementModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium shadow-xs"
                >
                  Broadcast Circular
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
