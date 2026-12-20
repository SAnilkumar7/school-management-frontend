import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { AttendanceRecord, LeaveApplication, AttendanceStatus } from '../../types';
import {
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Plus,
  X,
  Send,
  FileText,
  ShieldCheck,
  Calendar,
} from 'lucide-react';

export const AttendanceView: React.FC = () => {
  const { currentStudent } = useAuth();
  const { attendanceRecords, leaveApplications, submitLeaveApplication } = useData();

  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [filterMonth, setFilterMonth] = useState('2025-10');
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  // Leave Form State
  const [leaveForm, setLeaveForm] = useState<{
    start_date: string;
    end_date: string;
    reason_type: 'MEDICAL' | 'FAMILY' | 'PERSONAL' | 'ACADEMIC';
    reason: string;
  }>({
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date().toISOString().split('T')[0],
    reason_type: 'MEDICAL',
    reason: '',
  });

  const studentId = currentStudent?.id || 'stu_student_01';

  // Student specific records
  const studentRecords = attendanceRecords.filter((r) => r.student_id === studentId);
  const studentLeaves = leaveApplications.filter((l) => l.student_id === studentId);

  // Metrics calculation
  const totalDays = studentRecords.length;
  const presentDays = studentRecords.filter((r) => r.status === 'PRESENT').length;
  const lateDays = studentRecords.filter((r) => r.status === 'LATE').length;
  const excusedDays = studentRecords.filter((r) => r.status === 'EXCUSED').length;
  const absentDays = studentRecords.filter((r) => r.status === 'ABSENT').length;

  // Weighted present rate (present + late + excused count toward board eligibility)
  const effectivePresent = presentDays + lateDays + excusedDays;
  const attendanceRate = totalDays > 0 ? Number(((effectivePresent / totalDays) * 100).toFixed(1)) : 100;
  const isEligibleForBoards = attendanceRate >= 75;

  const handleLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveForm.reason.trim()) return;

    submitLeaveApplication({
      student_id: studentId,
      student_name: currentStudent?.full_name || 'Aarav Sharma',
      class_id: currentStudent?.class_id || 'cls_10',
      section: currentStudent?.section || 'A',
      start_date: leaveForm.start_date,
      end_date: leaveForm.end_date,
      reason_type: leaveForm.reason_type,
      reason: leaveForm.reason,
    });

    setIsLeaveModalOpen(false);
    setLeaveForm({
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date().toISOString().split('T')[0],
      reason_type: 'MEDICAL',
      reason: '',
    });
    setFeedbackNotice('Leave application submitted to Class Mentor & Dean for approval.');
    setTimeout(() => setFeedbackNotice(null), 4000);
  };

  const getStatusBadge = (status: AttendanceStatus) => {
    switch (status) {
      case 'PRESENT':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 flex items-center gap-1 w-fit">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Present</span>
          </span>
        );
      case 'LATE':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 flex items-center gap-1 w-fit">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            <span>Late Arrival</span>
          </span>
        );
      case 'EXCUSED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-sky-800 bg-sky-50 border border-sky-200 flex items-center gap-1 w-fit">
            <ShieldCheck className="w-3.5 h-3.5 text-sky-600" />
            <span>Excused Leave</span>
          </span>
        );
      case 'ABSENT':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-rose-800 bg-rose-50 border border-rose-200 flex items-center gap-1 w-fit">
            <XCircle className="w-3.5 h-3.5 text-rose-600" />
            <span>Unexcused Absent</span>
          </span>
        );
      default:
        return <span className="text-xs text-slate-500">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Leave Button */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span>Official Register</span>
            <span>·</span>
            <span>{currentStudent?.class_name || 'Class 10'} Section {currentStudent?.section || 'A'}</span>
            <span>·</span>
            <span>Roll Number #{currentStudent?.roll_number ?? '1'}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
            Student Attendance Log & Leave Records
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Official daily biometric and roll call verification. Minimum 75% attendance is required to sit for final Board Examinations.
          </p>
        </div>

        <button
          onClick={() => setIsLeaveModalOpen(true)}
          className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          <span>Apply for Leave</span>
        </button>
      </div>

      {feedbackNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedbackNotice}</span>
        </div>
      )}

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-xs font-semibold text-slate-500">Attendance Rate</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className={`text-2xl sm:text-3xl font-black ${isEligibleForBoards ? 'text-slate-900' : 'text-rose-600'}`}>
              {attendanceRate}%
            </span>
          </div>
          <div className="mt-2 flex items-center gap-1 text-[11px] font-bold">
            {isEligibleForBoards ? (
              <span className="text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Eligible for Boards
              </span>
            ) : (
              <span className="text-rose-600 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> Below 75% Threshold
              </span>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-xs font-semibold text-slate-500">Total School Days</span>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1 font-mono">{totalDays}</p>
          <p className="text-[11px] text-slate-400 mt-2 font-medium">Session 2025–26</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-xs font-semibold text-slate-500">Days Present</span>
          <p className="text-2xl sm:text-3xl font-black text-emerald-700 mt-1 font-mono">{presentDays}</p>
          <p className="text-[11px] text-emerald-700 mt-2 font-medium">Full attendance recorded</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-xs font-semibold text-slate-500">Late & Excused</span>
          <p className="text-2xl sm:text-3xl font-black text-amber-700 mt-1 font-mono">{lateDays + excusedDays}</p>
          <p className="text-[11px] text-slate-400 mt-2 font-medium">{lateDays} late · {excusedDays} excused</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs col-span-2 lg:col-span-1">
          <span className="text-xs font-semibold text-slate-500">Unexcused Absences</span>
          <p className="text-2xl sm:text-3xl font-black text-rose-600 mt-1 font-mono">{absentDays}</p>
          <p className="text-[11px] text-rose-600 mt-2 font-medium">{absentDays === 0 ? 'Zero unexcused' : 'Requires justification'}</p>
        </div>
      </div>

      {/* Two Column Layout: Daily Log Table & Leave Applications History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Daily Attendance Table */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Day-by-Day Roll Call History</h3>
              <p className="text-xs text-slate-500">Official log recorded by class teachers during morning registration.</p>
            </div>
            <span className="text-xs font-mono text-slate-400">{studentRecords.length} records</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Day</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Remarks / Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {studentRecords.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-8 text-slate-400">
                      No attendance records found.
                    </td>
                  </tr>
                ) : (
                  studentRecords.map((record) => {
                    const dateObj = new Date(record.date);
                    const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });

                    return (
                      <tr key={record.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3 px-4 font-mono font-medium text-slate-900">{record.date}</td>
                        <td className="py-3 px-4 text-slate-600">{dayName}</td>
                        <td className="py-3 px-4">{getStatusBadge(record.status)}</td>
                        <td className="py-3 px-4 text-slate-600">{record.remarks || '—'}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Submitted Leave Applications */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Leave Applications
              </h3>
              <span className="text-xs text-slate-400 font-mono">{studentLeaves.length} filed</span>
            </div>

            {studentLeaves.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                No leave requests filed this academic term.
              </div>
            ) : (
              <div className="space-y-3">
                {studentLeaves.map((leave) => (
                  <div key={leave.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{leave.reason_type} LEAVE</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          leave.status === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : leave.status === 'REJECTED'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {leave.status}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-500 font-mono flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      <span>{leave.start_date} to {leave.end_date}</span>
                    </div>

                    <p className="text-slate-700 leading-relaxed italic">
                      "{leave.reason}"
                    </p>

                    {leave.reviewed_by && (
                      <p className="text-[10px] text-slate-400 font-mono pt-1 border-t border-slate-200">
                        Sanctioned by: {leave.reviewed_by}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Institutional Regulations Note */}
          <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-xs space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
              Board Regulations
            </span>
            <h4 className="text-sm font-bold">Medical Absence Policy</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Medical absences lasting more than two consecutive days require a physician’s certificate submitted to the registrar within 72 hours of resumption.
            </p>
          </div>
        </div>
      </div>

      {/* Apply for Leave Modal */}
      {isLeaveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-slate-900 text-amber-400 flex items-center justify-center">
                  <CalendarCheck className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-slate-900">Submit Leave Application</h3>
              </div>
              <button
                onClick={() => setIsLeaveModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleLeaveSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Reason Category</label>
                <select
                  value={leaveForm.reason_type}
                  onChange={(e) => setLeaveForm({ ...leaveForm, reason_type: e.target.value as any })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:border-slate-900 font-medium"
                >
                  <option value="MEDICAL">Medical / Healthcare</option>
                  <option value="FAMILY">Family Event / Emergency</option>
                  <option value="PERSONAL">Personal Circumstance</option>
                  <option value="ACADEMIC">External Academic / Olympiad Contest</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">From Date</label>
                  <input
                    type="date"
                    required
                    value={leaveForm.start_date}
                    onChange={(e) => setLeaveForm({ ...leaveForm, start_date: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:border-slate-900 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">To Date</label>
                  <input
                    type="date"
                    required
                    value={leaveForm.end_date}
                    onChange={(e) => setLeaveForm({ ...leaveForm, end_date: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:border-slate-900 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Explanation / Remarks</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Detail the reason for absence and provide doctor name or event description..."
                  value={leaveForm.reason}
                  onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:border-slate-900 resize-none placeholder-slate-400"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsLeaveModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Send className="w-3.5 h-3.5 text-amber-400" />
                  <span>Submit Application</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
