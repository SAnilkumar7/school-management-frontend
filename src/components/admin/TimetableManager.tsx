import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { ClassTimetable, DaySchedule, TimetablePeriod, Weekday } from '../../types';
import { Calendar, Clock, MapPin, User, BookOpen, Plus, Trash2, Edit2, Save, CheckCircle2 } from 'lucide-react';

const CLASSES = ['Class 10', 'Class 9', 'Class 11', 'Class 12', 'Class 8'];
const SECTIONS = ['A', 'B', 'C'];
const DAYS: Weekday[] = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];

export const TimetableManager: React.FC = () => {
  const { classes, subjects, timetables, saveClassTimetable } = useData();
  const { currentUser } = useAuth();
  const adminEmail = currentUser?.email || 'admin@academiapro.edu';

  const [selectedClass, setSelectedClass] = useState<string>('Class 10');
  const [selectedSection, setSelectedSection] = useState<string>('A');
  const [selectedDay, setSelectedDay] = useState<Weekday>('MONDAY');

  const [notification, setNotification] = useState<string | null>(null);

  // Modal edit / add state
  const [isEditingModalOpen, setIsEditingModalOpen] = useState(false);
  const [editingPeriod, setEditingPeriod] = useState<TimetablePeriod | null>(null);
  const [formPeriodNumber, setFormPeriodNumber] = useState(1);
  const [formStartTime, setFormStartTime] = useState('08:30 AM');
  const [formEndTime, setFormEndTime] = useState('09:20 AM');
  const [formSubjectId, setFormSubjectId] = useState('sub_math');
  const [formTeacher, setFormTeacher] = useState('Dr. Robert Vance');
  const [formRoom, setFormRoom] = useState('Room 204');

  // Find or default timetable for selected class/section
  const currentTimetable = timetables.find(
    (t) => t.class_name === selectedClass && t.section === selectedSection
  );

  const currentDaySchedule = currentTimetable?.weekly_schedule.find((d) => d.day === selectedDay);
  const periods = currentDaySchedule?.periods || [];

  const handleOpenEdit = (period: TimetablePeriod) => {
    setEditingPeriod(period);
    setFormPeriodNumber(period.period_number);
    setFormStartTime(period.start_time);
    setFormEndTime(period.end_time);
    setFormSubjectId(period.subject_id);
    setFormTeacher(period.teacher_name);
    setFormRoom(period.room_number);
    setIsEditingModalOpen(true);
  };

  const handleOpenAdd = () => {
    setEditingPeriod(null);
    const nextPeriodNum = periods.length > 0 ? Math.max(...periods.map((p) => p.period_number)) + 1 : 1;
    setFormPeriodNumber(nextPeriodNum);
    setFormStartTime('09:25 AM');
    setFormEndTime('10:15 AM');
    setFormSubjectId(subjects[0]?.id || 'sub_math');
    setFormTeacher('Prof. Eleanor Woods');
    setFormRoom('Room 204');
    setIsEditingModalOpen(true);
  };

  const handleSavePeriod = (e: React.FormEvent) => {
    e.preventDefault();
    const matchedSubject = subjects.find((s) => s.id === formSubjectId);
    const subjectName = matchedSubject ? matchedSubject.name : 'General Studies';

    const periodData: TimetablePeriod = {
      id: editingPeriod ? editingPeriod.id : `period_${Date.now()}`,
      period_number: Number(formPeriodNumber),
      start_time: formStartTime,
      end_time: formEndTime,
      subject_id: formSubjectId,
      subject_name: subjectName,
      teacher_name: formTeacher,
      room_number: formRoom,
    };

    const existingWeekly = currentTimetable
      ? [...currentTimetable.weekly_schedule]
      : DAYS.map((d) => ({ day: d, periods: [] }));

    const dayIndex = existingWeekly.findIndex((d) => d.day === selectedDay);

    let updatedPeriods: TimetablePeriod[] = [];
    if (dayIndex >= 0) {
      const existingPeriods = [...existingWeekly[dayIndex].periods];
      if (editingPeriod) {
        updatedPeriods = existingPeriods.map((p) => (p.id === editingPeriod.id ? periodData : p));
      } else {
        updatedPeriods = [...existingPeriods, periodData];
      }
      updatedPeriods.sort((a, b) => a.period_number - b.period_number);
      existingWeekly[dayIndex] = { ...existingWeekly[dayIndex], periods: updatedPeriods };
    } else {
      existingWeekly.push({ day: selectedDay, periods: [periodData] });
    }

    const classObj = classes.find((c) => c.name === selectedClass);
    const classId = classObj ? classObj.id : 'cls_10';

    saveClassTimetable(
      {
        id: currentTimetable?.id || `tt_${classId}_${selectedSection}`,
        class_id: classId,
        class_name: selectedClass,
        section: selectedSection,
        academic_year: '2024-2025',
        weekly_schedule: existingWeekly,
        updated_at: new Date().toISOString(),
        updated_by: adminEmail,
      },
      adminEmail
    );

    setIsEditingModalOpen(false);
    setNotification('Timetable updated and saved successfully.');
    setTimeout(() => setNotification(null), 3500);
  };

  const handleDeletePeriod = (periodId: string) => {
    if (!currentTimetable) return;

    const existingWeekly = currentTimetable.weekly_schedule.map((day) => {
      if (day.day === selectedDay) {
        return {
          ...day,
          periods: day.periods.filter((p) => p.id !== periodId),
        };
      }
      return day;
    });

    saveClassTimetable(
      {
        ...currentTimetable,
        weekly_schedule: existingWeekly,
        updated_at: new Date().toISOString(),
        updated_by: adminEmail,
      },
      adminEmail
    );

    setNotification('Period removed from schedule.');
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-4">
          <div>
            <div className="flex items-center gap-2 text-amber-700 font-semibold text-xs tracking-wider uppercase mb-1">
              <Calendar className="w-3.5 h-3.5" /> Timetable Scheduler
            </div>
            <h2 className="text-xl font-bold text-slate-900">Manage Class Timetables</h2>
            <p className="text-sm text-slate-500">
              Configure weekly periods, faculty allocations, classroom venues, and schedules by class and section.
            </p>
          </div>

          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-medium text-sm rounded-lg transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" /> Add Period Slot
          </button>
        </div>

        {notification && (
          <div className="mb-4 flex items-center gap-2 px-4 py-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-lg">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{notification}</span>
          </div>
        )}

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Class</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:bg-white focus:border-amber-600 focus:outline-none"
            >
              {CLASSES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Section</label>
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:bg-white focus:border-amber-600 focus:outline-none"
            >
              {SECTIONS.map((s) => (
                <option key={s} value={s}>Section {s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Day of Week</label>
            <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
              {DAYS.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    selectedDay === day
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Periods Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="font-semibold text-slate-800 text-sm">
            {selectedClass} &bull; Section {selectedSection} &bull; {selectedDay} Schedule
          </div>
          <span className="text-xs text-slate-500 font-mono">
            {periods.length} Periods Scheduled
          </span>
        </div>

        {periods.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <Calendar className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="font-medium text-slate-700">No periods scheduled for {selectedDay}</p>
            <p className="text-sm text-slate-500 mt-1">Click &quot;Add Period Slot&quot; to configure subjects and timings.</p>
            <button
              onClick={handleOpenAdd}
              className="mt-4 px-4 py-2 bg-amber-600 text-white rounded-lg text-sm font-medium hover:bg-amber-700"
            >
              Create First Period
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wider border-b border-slate-200">
                  <th className="py-3 px-4 w-16">Slot</th>
                  <th className="py-3 px-4 w-44">Timing</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Faculty</th>
                  <th className="py-3 px-4">Classroom</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {periods.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono text-slate-500 text-xs">
                      P-{p.period_number}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-700 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{p.start_time} - {p.end_time}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-amber-600 shrink-0" />
                        <span className="font-semibold text-slate-800">{p.subject_name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span>{p.teacher_name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span className="font-mono text-xs">{p.room_number}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenEdit(p)}
                          className="p-1.5 text-slate-500 hover:text-amber-700 hover:bg-slate-100 rounded-md transition-colors"
                          title="Edit Period"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeletePeriod(p.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                          title="Delete Period"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit / Add Period Modal */}
      {isEditingModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="font-bold text-slate-900 text-lg">
                {editingPeriod ? 'Edit Period Slot' : 'Add New Period'}
              </h3>
              <button
                onClick={() => setIsEditingModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-semibold"
              >
                &times; Close
              </button>
            </div>

            <form onSubmit={handleSavePeriod} className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Period #</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={formPeriodNumber}
                    onChange={(e) => setFormPeriodNumber(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Start Time</label>
                  <input
                    type="text"
                    value={formStartTime}
                    onChange={(e) => setFormStartTime(e.target.value)}
                    placeholder="08:30 AM"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">End Time</label>
                  <input
                    type="text"
                    value={formEndTime}
                    onChange={(e) => setFormEndTime(e.target.value)}
                    placeholder="09:20 AM"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Subject</label>
                <select
                  value={formSubjectId}
                  onChange={(e) => setFormSubjectId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Teacher</label>
                  <input
                    type="text"
                    value={formTeacher}
                    onChange={(e) => setFormTeacher(e.target.value)}
                    placeholder="Dr. Robert Vance"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Room / Venue</label>
                  <input
                    type="text"
                    value={formRoom}
                    onChange={(e) => setFormRoom(e.target.value)}
                    placeholder="Room 204 or Science Lab B"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    required
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditingModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-600 text-white rounded-lg text-sm font-medium hover:bg-amber-700 shadow-xs"
                >
                  <Save className="w-4 h-4" /> Save Period
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
