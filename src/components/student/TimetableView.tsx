import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { Weekday } from '../../types';
import {
  Calendar,
  Clock,
  MapPin,
  User,
  Coffee,
  Printer,
  Sparkles,
  BookOpen,
} from 'lucide-react';

const WEEKDAYS: { key: Weekday; label: string; short: string }[] = [
  { key: 'MONDAY', label: 'Monday', short: 'Mon' },
  { key: 'TUESDAY', label: 'Tuesday', short: 'Tue' },
  { key: 'WEDNESDAY', label: 'Wednesday', short: 'Wed' },
  { key: 'THURSDAY', label: 'Thursday', short: 'Thu' },
  { key: 'FRIDAY', label: 'Friday', short: 'Fri' },
];

export const TimetableView: React.FC = () => {
  const { currentStudent } = useAuth();
  const { timetables } = useData();

  const [activeDay, setActiveDay] = useState<Weekday>('MONDAY');

  const studentClassId = currentStudent?.class_id || 'cls_10';
  const studentSection = currentStudent?.section || 'A';

  // Find timetable for student's class and section
  const currentTimetable =
    timetables.find(
      (tt) => tt.class_id === studentClassId && tt.section === studentSection
    ) ||
    timetables.find((tt) => tt.class_id === studentClassId) ||
    timetables[0];

  const currentDaySchedule =
    currentTimetable?.weekly_schedule.find((s) => s.day === activeDay) ||
    currentTimetable?.weekly_schedule[0];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span>Official Schedule</span>
            <span>·</span>
            <span>{currentStudent?.class_name || 'Class 10'} Section {studentSection}</span>
            <span>·</span>
            <span>Room 204 Main Academic Wing</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
            Weekly Class Schedule & Period Timetable
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Rotational 6-period instructional day including science laboratory practicals, computer coding, and mentor consultation hours.
          </p>
        </div>

        <button
          onClick={handlePrint}
          className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2 cursor-pointer shadow-2xs shrink-0"
        >
          <Printer className="w-4 h-4 text-slate-600" />
          <span>Print Schedule</span>
        </button>
      </div>

      {/* Weekday Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {WEEKDAYS.map((day) => {
          const isActive = activeDay === day.key;
          return (
            <button
              key={day.key}
              onClick={() => setActiveDay(day.key)}
              className={`px-5 py-3 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              <span>{day.label}</span>
            </button>
          );
        })}
      </div>

      {/* Daily Schedule Period Cards */}
      <div className="space-y-3">
        {currentDaySchedule?.periods.map((period, index) => {
          const isAssemblyBefore = index === 0;
          const isMorningRecessAfter = index === 1;
          const isLunchAfter = index === 3;

          return (
            <React.Fragment key={period.id}>
              {/* Optional Break Dividers */}
              {isAssemblyBefore && (
                <div className="py-2.5 px-4 rounded-xl bg-slate-100/80 border border-slate-200/80 flex items-center justify-between text-xs text-slate-600 font-medium">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>08:00 AM – 08:25 AM</span>
                  </div>
                  <span className="font-semibold text-slate-700">Morning Assembly, Anthem & Daily News Briefing</span>
                  <span className="text-[11px] text-slate-500 font-mono">Central Quad</span>
                </div>
              )}

              {/* Period Card */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-slate-300 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-900 flex flex-col items-center justify-center font-bold shrink-0 border border-slate-200">
                    <span className="text-[10px] text-slate-400 uppercase font-mono">Prd</span>
                    <span className="text-base font-black leading-none">{period.period_number}</span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-slate-900">{period.start_time} – {period.end_time}</span>
                      <span className="text-slate-300">·</span>
                      <span className="text-slate-500">50 Minutes</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{period.subject_name}</h3>
                  </div>
                </div>

                {/* Faculty & Room Badges */}
                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-start sm:justify-end text-xs">
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 font-medium">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>{period.teacher_name}</span>
                  </div>

                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{period.room_number}</span>
                  </div>
                </div>
              </div>

              {/* Morning Recess Divider */}
              {isMorningRecessAfter && (
                <div className="py-2.5 px-4 rounded-xl bg-amber-500/10 border border-amber-300/40 flex items-center justify-between text-xs text-amber-950 font-medium">
                  <div className="flex items-center gap-2">
                    <Coffee className="w-3.5 h-3.5 text-amber-600" />
                    <span className="font-bold">10:15 AM – 10:35 AM</span>
                  </div>
                  <span className="font-semibold">Morning Fruit & Refreshment Recess (20 Mins)</span>
                  <span className="text-[11px] text-amber-800 font-mono">Cafeteria & Lawns</span>
                </div>
              )}

              {/* Lunch Divider */}
              {isLunchAfter && (
                <div className="py-2.5 px-4 rounded-xl bg-emerald-500/10 border border-emerald-300/40 flex items-center justify-between text-xs text-emerald-950 font-medium">
                  <div className="flex items-center gap-2">
                    <Coffee className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="font-bold">12:20 PM – 01:05 PM</span>
                  </div>
                  <span className="font-semibold">Institutional Lunch Break & Recreation (45 Mins)</span>
                  <span className="text-[11px] text-emerald-800 font-mono">Dining Hall</span>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
