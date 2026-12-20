import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { SchoolActivity, SchoolEvent } from '../../types';
import { Plus, Edit2, Trash2, Calendar, Tag, Image, X, Save } from 'lucide-react';

export const ContentManager: React.FC = () => {
  const { activities, events, addActivity, updateActivity, deleteActivity, addEvent, updateEvent, deleteEvent } =
    useData();
  const { currentUser } = useAuth();
  const adminEmail = currentUser?.email || 'admin@academiapro.edu';

  const [activeTab, setActiveTab] = useState<'activities' | 'events'>('activities');

  // Modals
  const [editingActivity, setEditingActivity] = useState<SchoolActivity | null>(null);
  const [isNewActivityOpen, setIsNewActivityOpen] = useState(false);
  const [activityForm, setActivityForm] = useState<{
    title: string;
    category: SchoolActivity['category'];
    date: string;
    summary: string;
    description: string;
    image_url: string;
    featured: boolean;
  }>({
    title: '',
    category: 'STEM',
    date: new Date().toISOString().split('T')[0],
    summary: '',
    description: '',
    image_url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
    featured: false,
  });

  const [editingEvent, setEditingEvent] = useState<SchoolEvent | null>(null);
  const [isNewEventOpen, setIsNewEventOpen] = useState(false);
  const [eventForm, setEventForm] = useState<{
    title: string;
    category: SchoolEvent['category'];
    start_date: string;
    end_date?: string;
    location: string;
    description: string;
    target_audience: SchoolEvent['target_audience'];
  }>({
    title: '',
    category: 'EXAM',
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    location: 'Main Auditorium',
    description: '',
    target_audience: 'ALL',
  });

  const handleSaveActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingActivity) {
      updateActivity(editingActivity.id, activityForm, adminEmail);
      setEditingActivity(null);
    } else {
      addActivity(activityForm, adminEmail);
      setIsNewActivityOpen(false);
    }
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingEvent) {
      updateEvent(editingEvent.id, eventForm, adminEmail);
      setEditingEvent(null);
    } else {
      addEvent(eventForm, adminEmail);
      setIsNewEventOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Tab Switcher */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('activities')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'activities'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            Activities & Co-Curricular Gallery ({activities.length})
          </button>
          <button
            onClick={() => setActiveTab('events')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'events'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            School Calendar Events ({events.length})
          </button>
        </div>

        <button
          onClick={() => {
            if (activeTab === 'activities') {
              setActivityForm({
                title: '',
                category: 'STEM',
                date: new Date().toISOString().split('T')[0],
                summary: '',
                description: '',
                image_url:
                  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
                featured: false,
              });
              setIsNewActivityOpen(true);
            } else {
              setEventForm({
                title: '',
                category: 'EXAM',
                start_date: new Date().toISOString().split('T')[0],
                end_date: '',
                location: 'Main Auditorium',
                description: '',
                target_audience: 'ALL',
              });
              setIsNewEventOpen(true);
            }
          }}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          <span>{activeTab === 'activities' ? 'Post New Activity' : 'Schedule Event'}</span>
        </button>
      </div>

      {/* ACTIVITIES TAB CONTENT */}
      {activeTab === 'activities' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activities.map((act) => (
            <div
              key={act.id}
              className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-2xs flex flex-col justify-between"
            >
              <div>
                <div className="h-44 overflow-hidden relative">
                  <img src={act.image_url} alt="" className="w-full h-full object-cover" />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-900/80 text-[10px] font-bold text-white uppercase">
                    {act.category}
                  </span>
                </div>
                <div className="p-4 space-y-2">
                  <span className="text-[10px] text-slate-400">{act.date}</span>
                  <h4 className="text-sm font-bold text-slate-900 line-clamp-1">{act.title}</h4>
                  <p className="text-xs text-slate-600 line-clamp-2">{act.summary}</p>
                </div>
              </div>

              <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-mono text-[10px]">ID: {act.id}</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setEditingActivity(act);
                      setActivityForm(act);
                    }}
                    className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => deleteActivity(act.id, adminEmail)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* EVENTS TAB CONTENT */
        <div className="space-y-3">
          {events.map((evt) => (
            <div
              key={evt.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs flex items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold uppercase">
                    {evt.category}
                  </span>
                  <span className="text-xs text-slate-400">Date: {evt.start_date}</span>
                  <span className="text-xs text-slate-400">• Audience: {evt.target_audience}</span>
                </div>
                <h4 className="text-sm font-bold text-slate-900">{evt.title}</h4>
                <p className="text-xs text-slate-600 max-w-2xl">{evt.description}</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setEditingEvent(evt);
                    setEventForm(evt);
                  }}
                  className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => deleteEvent(evt.id, adminEmail)}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ACTIVITY EDIT / CREATE MODAL */}
      {(isNewActivityOpen || editingActivity) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingActivity ? 'Edit Activity Post' : 'Post New Activity'}
              </h3>
              <button
                onClick={() => {
                  setIsNewActivityOpen(false);
                  setEditingActivity(null);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveActivity} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={activityForm.title}
                  onChange={(e) => setActivityForm({ ...activityForm, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={activityForm.category}
                    onChange={(e) =>
                      setActivityForm({ ...activityForm, category: e.target.value as any })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
                  >
                    <option value="STEM">STEM</option>
                    <option value="SPORTS">SPORTS</option>
                    <option value="CULTURAL">CULTURAL</option>
                    <option value="ACADEMIC">ACADEMIC</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={activityForm.date}
                    onChange={(e) => setActivityForm({ ...activityForm, date: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Image URL (Unsplash or CDN)
                </label>
                <input
                  type="url"
                  required
                  value={activityForm.image_url}
                  onChange={(e) => setActivityForm({ ...activityForm, image_url: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Short Summary</label>
                <input
                  type="text"
                  required
                  value={activityForm.summary}
                  onChange={(e) => setActivityForm({ ...activityForm, summary: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Story Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={activityForm.description}
                  onChange={(e) =>
                    setActivityForm({ ...activityForm, description: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs resize-none text-slate-900"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsNewActivityOpen(false);
                    setEditingActivity(null);
                  }}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5 text-amber-400" />
                  <span>Save Activity</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EVENT EDIT / CREATE MODAL */}
      {(isNewEventOpen || editingEvent) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingEvent ? 'Edit Calendar Event' : 'Schedule New Event'}
              </h3>
              <button
                onClick={() => {
                  setIsNewEventOpen(false);
                  setEditingEvent(null);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEvent} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Annual Inter-School Science Fair"
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={eventForm.category}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, category: e.target.value as any })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
                  >
                    <option value="EXAM">EXAM</option>
                    <option value="COMPETITION">COMPETITION</option>
                    <option value="MEETING">MEETING</option>
                    <option value="SEMINAR">SEMINAR</option>
                    <option value="HOLIDAY">HOLIDAY</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Audience</label>
                  <select
                    value={eventForm.target_audience}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, target_audience: e.target.value as any })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
                  >
                    <option value="ALL">All Community</option>
                    <option value="STUDENTS">Students Only</option>
                    <option value="PARENTS">Parents & Guardians</option>
                    <option value="STAFF">Faculty & Staff</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date *</label>
                  <input
                    type="date"
                    required
                    value={eventForm.start_date}
                    onChange={(e) => setEventForm({ ...eventForm, start_date: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">End Date (Optional)</label>
                  <input
                    type="date"
                    value={eventForm.end_date || ''}
                    onChange={(e) => setEventForm({ ...eventForm, end_date: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Location / Venue *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Main Auditorium / STEM Complex"
                  value={eventForm.location}
                  onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Event details, schedule, requirements..."
                  value={eventForm.description}
                  onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs resize-none text-slate-900"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsNewEventOpen(false);
                    setEditingEvent(null);
                  }}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5 text-amber-400" />
                  <span>Save Event</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
