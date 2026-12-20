import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { AttendanceStatus } from '../../types';
import { Users, CheckCircle2, XCircle, Clock, AlertCircle, Save, Calendar, FileText, Check, X } from 'lucide-react';

const CLASSES = ['Class 10', 'Class 9', 'Class 11', 'Class 12', 'Class 8'];
const SECTIONS = ['A', 'B', 'C'];

export const AttendanceManager: React.FC = () => {
  const { classes, students, attendanceRecords, markAttendanceBatch, leaveApplications, reviewLeaveApplication } = useData();
  const { currentUser } = useAuth();
  const adminEmail = currentUser?.email || 'admin@academiapro.edu';

  const [activeSubTab, setActiveSubTab] = useState<'register' | 'leaves'>('register');
  const [selectedClass, setSelectedClass] = useState<string>('Class 10');
  const [selectedSection, setSelectedSection] = useState<string>('A');
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  const [notification, setNotification] = useState<string | null>(null);

  // Filter students for the selected class & section
  const filteredStudents = students.filter(
    (s) => s.class_name === selectedClass && s.section === selectedSection
  );

  // Map of student_id -> status for current date
  const [currentStatuses, setCurrentStatuses] = useState<Record<string, AttendanceStatus>>({});
  const [remarks, setRemarks] = useState<Record<string, string>>({});

  // Sync state whenever class/section/date changes
  React.useEffect(() => {
    const statusMap: Record<string, AttendanceStatus> = {};
    const remarkMap: Record<string, string> = {};

    filteredStudents.forEach((student) => {
      const existing = attendanceRecords.find(
        (r) => r.student_id === student.id && r.date === selectedDate
      );
      if (existing) {
        statusMap[student.id] = existing.status;
        remarkMap[student.id] = existing.remarks || '';
      } else {
        // default to PRESENT
        statusMap[student.id] = 'PRESENT';
        remarkMap[student.id] = '';
      }
    });

    setCurrentStatuses(statusMap);
    setRemarks(remarkMap);
  }, [selectedClass, selectedSection, selectedDate, students, attendanceRecords]);

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setCurrentStatuses((prev) => ({
      ...prev,
      [studentId]: status,
    }));
  };

  const handleMarkAll = (status: AttendanceStatus) => {
    const updated: Record<string, AttendanceStatus> = {};
    filteredStudents.forEach((s) => {
      updated[s.id] = status;
    });
    setCurrentStatuses(updated);
  };

  const handleSaveAttendance = () => {
    const classId = classes.find((c) => c.name === selectedClass)?.id || 'cls_10';
    const entries = filteredStudents.map((s) => ({
      student_id: s.id,
      student_name: s.full_name,
      roll_number: s.roll_number || 1,
      status: currentStatuses[s.id] || 'PRESENT',
      remarks: remarks[s.id] || undefined,
    }));

    markAttendanceBatch(classId, selectedSection, selectedDate, entries, adminEmail);
    setNotification(`Attendance for ${selectedClass} - ${selectedSection} on ${selectedDate} has been saved.`);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleReviewLeave = (leaveId: string, status: 'APPROVED' | 'REJECTED') => {
    reviewLeaveApplication(leaveId, status, adminEmail);
    setNotification(`Leave application updated to ${status}.`);
    setTimeout(() => setNotification(null), 3000);
  };

  // Stats calculation
  const totalCount = filteredStudents.length;
  const presentCount = filteredStudents.filter((s) => currentStatuses[s.id] === 'PRESENT').length;
  const lateCount = filteredStudents.filter((s) => currentStatuses[s.id] === 'LATE').length;
  const excusedCount = filteredStudents.filter((s) => currentStatuses[s.id] === 'EXCUSED').length;
  const absentCount = filteredStudents.filter((s) => currentStatuses[s.id] === 'ABSENT').length;

  return (
    <div className="space-y-6">
      {/* Top Navigation */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveSubTab('register')}
          className={`py-3 px-5 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
            activeSubTab === 'register'
              ? 'border-amber-600 text-amber-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Daily Roll Call Register</span>
        </button>
        <button
          onClick={() => setActiveSubTab('leaves')}
          className={`py-3 px-5 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
            activeSubTab === 'leaves'
              ? 'border-amber-600 text-amber-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Leave Requests ({leaveApplications.filter((l) => l.status === 'PENDING').length} Pending)</span>
        </button>
      </div>

      {notification && (
        <div className="flex items-center gap-2 px-4 py-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {activeSubTab === 'register' && (
        <>
          {/* Controls bar */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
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
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Date</label>
                <div className="relative">
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:bg-white focus:border-amber-600 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Stats & Quick Actions */}
            <div className="pt-3 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
                <span>Roster: <strong className="text-slate-900">{totalCount}</strong></span>
                <span className="text-emerald-700">Present: <strong>{presentCount}</strong></span>
                <span className="text-amber-700">Late: <strong>{lateCount}</strong></span>
                <span className="text-sky-700">Excused: <strong>{excusedCount}</strong></span>
                <span className="text-rose-700">Absent: <strong>{absentCount}</strong></span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleMarkAll('PRESENT')}
                  className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700"
                >
                  Mark All Present
                </button>
                <button
                  type="button"
                  onClick={handleSaveAttendance}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-medium text-xs rounded-lg transition-colors shadow-xs"
                >
                  <Save className="w-3.5 h-3.5" /> Save Register
                </button>
              </div>
            </div>
          </div>

          {/* Student Roster Table */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
            {filteredStudents.length === 0 ? (
              <div className="p-12 text-center text-slate-500">
                <Users className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                <p className="font-medium text-slate-700">No students enrolled in {selectedClass} - Section {selectedSection}</p>
                <p className="text-sm text-slate-500 mt-1">Select another class or register new students from the Student Roster tab.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wider border-b border-slate-200">
                      <th className="py-3 px-4 w-24">Roll No.</th>
                      <th className="py-3 px-4">Student Name</th>
                      <th className="py-3 px-4">Guardian Contact</th>
                      <th className="py-3 px-4 w-72">Attendance Status</th>
                      <th className="py-3 px-4">Teacher Remark</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.map((student) => {
                      const currentStatus = currentStatuses[student.id] || 'PRESENT';

                      return (
                        <tr key={student.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-800">
                            {student.roll_number || 'PENDING'}
                          </td>
                          <td className="py-3 px-4 font-medium text-slate-900">
                            {student.full_name}
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-500">
                            {student.guardian_name ? `${student.guardian_name} (${student.guardian_phone})` : '&mdash;'}
                          </td>
                          <td className="py-3 px-4">
                            <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
                              <button
                                type="button"
                                onClick={() => handleStatusChange(student.id, 'PRESENT')}
                                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                                  currentStatus === 'PRESENT'
                                    ? 'bg-emerald-600 text-white shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                Present
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStatusChange(student.id, 'LATE')}
                                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                                  currentStatus === 'LATE'
                                    ? 'bg-amber-500 text-white shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                Late
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStatusChange(student.id, 'EXCUSED')}
                                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                                  currentStatus === 'EXCUSED'
                                    ? 'bg-sky-600 text-white shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                Excused
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStatusChange(student.id, 'ABSENT')}
                                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                                  currentStatus === 'ABSENT'
                                    ? 'bg-rose-600 text-white shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                Absent
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <input
                              type="text"
                              value={remarks[student.id] || ''}
                              onChange={(e) =>
                                setRemarks((prev) => ({ ...prev, [student.id]: e.target.value }))
                              }
                              placeholder="Optional remarks..."
                              className="w-full px-2 py-1 text-xs bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:border-amber-500 focus:outline-none"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {activeSubTab === 'leaves' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-sm">Student Leave Applications</h3>
            <span className="text-xs text-slate-500">Total {leaveApplications.length} applications logged</span>
          </div>

          {leaveApplications.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <FileText className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="font-medium text-slate-700">No leave applications on file</p>
              <p className="text-sm text-slate-500 mt-1">When students apply for medical or personal leave, requests will appear here for review.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {leaveApplications.map((leave) => {
                const student = students.find((s) => s.id === leave.student_id);

                return (
                  <div key={leave.id} className="p-5 hover:bg-slate-50/50 transition-colors">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-slate-900">{student?.full_name || 'Enrolled Student'}</span>
                          <span className="text-xs text-slate-500 font-mono">
                            {student ? `${student.class_name} - ${student.section}` : ''}
                          </span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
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

                        <div className="text-xs text-slate-600 mb-2 flex items-center gap-3">
                          <span className="flex items-center gap-1 font-mono">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            {leave.start_date} to {leave.end_date}
                          </span>
                          <span>&bull;</span>
                          <span className="font-semibold text-slate-700">{leave.reason_type} Leave</span>
                        </div>

                        <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100 mb-2">
                          &quot;{leave.reason}&quot;
                        </p>

                        {leave.reviewed_by && (
                          <div className="text-xs text-slate-500 italic">
                            Reviewed By: {leave.reviewed_by}
                          </div>
                        )}
                      </div>

                      {leave.status === 'PENDING' && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleReviewLeave(leave.id, 'APPROVED')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
                          >
                            <Check className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button
                            onClick={() => handleReviewLeave(leave.id, 'REJECTED')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
                          >
                            <X className="w-3.5 h-3.5" /> Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
