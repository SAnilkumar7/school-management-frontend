import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { FacultyMentor, MentorMeetingRequest, MentorMeetingLog } from '../../types';
import { Users, Mail, Phone, Clock, Plus, CheckCircle2, MessageSquare, Calendar, Check } from 'lucide-react';

export const MentorManager: React.FC = () => {
  const {
    mentors,
    mentorMeetingRequests,
    mentorMeetingLogs,
    updateMentorMeetingRequest,
    addMentorMeetingLog,
    students,
  } = useData();

  const { currentUser } = useAuth();
  const adminEmail = currentUser?.email || 'admin@academiapro.edu';

  const [activeTab, setActiveTab] = useState<'roster' | 'requests' | 'logs'>('roster');
  const [notification, setNotification] = useState<string | null>(null);

  // New Log Modal
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [logStudentId, setLogStudentId] = useState(students[0]?.id || '');
  const [logMentorId, setLogMentorId] = useState(mentors[0]?.id || '');
  const [logDate, setLogDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [logAgenda, setLogAgenda] = useState('Quarterly Academic Review & Career Counseling');
  const [logSummary, setLogSummary] = useState('');
  const [logActionPlan, setLogActionPlan] = useState('');

  const pendingRequestsCount = mentorMeetingRequests.filter((r) => r.status === 'PENDING').length;

  const handleUpdateRequest = (
    requestId: string,
    status: 'ACCEPTED' | 'RESCHEDULED' | 'COMPLETED'
  ) => {
    const adminNote =
      status === 'ACCEPTED'
        ? 'Confirmed. Please report to Faculty Office at the scheduled time.'
        : status === 'RESCHEDULED'
        ? 'Rescheduled due to department examination meeting. Next available slot proposed.'
        : 'Session consultation marked completed.';

    updateMentorMeetingRequest(requestId, status, adminNote, adminEmail);
    setNotification(`Advisory request status updated to ${status}.`);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleCreateLog = (e: React.FormEvent) => {
    e.preventDefault();
    const actionPoints = logActionPlan
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const student = students.find((s) => s.id === logStudentId);

    addMentorMeetingLog(
      {
        student_id: logStudentId,
        student_name: student?.full_name || 'Enrolled Student',
        mentor_id: logMentorId,
        meeting_date: logDate,
        agenda: logAgenda,
        discussion_summary: logSummary,
        action_items: actionPoints.length > 0 ? actionPoints : ['Continue structured revision'],
        next_meeting_date: '2025-05-10',
      },
      adminEmail
    );

    setIsLogModalOpen(false);
    setLogSummary('');
    setLogActionPlan('');
    setNotification('Mentorship consultation minutes successfully archived.');
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Top Navigation */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab('roster')}
          className={`py-3 px-5 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'roster'
              ? 'border-amber-600 text-amber-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Faculty Mentors ({mentors.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('requests')}
          className={`py-3 px-5 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'requests'
              ? 'border-amber-600 text-amber-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Student Advisory Requests ({pendingRequestsCount} Pending)</span>
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`py-3 px-5 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'logs'
              ? 'border-amber-600 text-amber-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Consultation Minutes &amp; Logs ({mentorMeetingLogs.length})</span>
        </button>
      </div>

      {notification && (
        <div className="flex items-center gap-2 px-4 py-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* ROSTER TAB */}
      {activeTab === 'roster' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <h3 className="font-bold text-slate-900 text-lg">Appointed Class Faculty Mentors</h3>
            <p className="text-sm text-slate-500">
              Each student is assigned a dedicated faculty mentor based on their academic class for holistic guidance, performance monitoring, and career counselling.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {mentors.map((mentor) => (
              <div
                key={mentor.id}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <img
                      src={mentor.photo_url}
                      alt={mentor.full_name}
                      className="w-12 h-12 rounded-full object-cover border border-slate-200"
                    />
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{mentor.full_name}</h4>
                      <p className="text-xs text-amber-800 font-medium">{mentor.designation}</p>
                      <p className="text-xs text-slate-500">{mentor.department}</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 mb-3 bg-slate-50 p-2.5 rounded-lg border border-slate-100 line-clamp-3">
                    {mentor.bio}
                  </p>

                  <div className="space-y-1.5 text-xs text-slate-600 mb-4">
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-mono text-[11px]">{mentor.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-mono text-[11px]">{mentor.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{mentor.office_hours}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500 font-semibold uppercase">Assigned Classes:</span>
                  <div className="flex flex-wrap gap-1">
                    {mentor.assigned_classes.map((c) => (
                      <span
                        key={c}
                        className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-900 text-white"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REQUESTS TAB */}
      {activeTab === 'requests' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-sm">Student Guidance &amp; Mentorship Requests</h3>
            <span className="text-xs text-slate-500 font-mono">
              {mentorMeetingRequests.length} Total Requests
            </span>
          </div>

          {mentorMeetingRequests.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <MessageSquare className="w-8 h-8 mx-auto text-slate-300 mb-2" />
              <p className="font-medium text-slate-700">No meeting requests</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {mentorMeetingRequests.map((req) => {
                const student = students.find((s) => s.id === req.student_id);
                const mentor = mentors.find((m) => m.id === req.mentor_id);

                return (
                  <div key={req.id} className="p-5 hover:bg-slate-50/50 transition-colors">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-sm">
                            {student?.full_name || req.student_name || 'Enrolled Student'}
                          </span>
                          <span className="text-xs text-slate-500 font-mono">
                            {student ? `${student.class_name} - ${student.section}` : ''}
                          </span>
                          <span className="text-xs text-slate-400">&bull; Mentor: {mentor?.full_name}</span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                              req.status === 'ACCEPTED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : req.status === 'COMPLETED'
                                ? 'bg-slate-100 text-slate-800'
                                : req.status === 'RESCHEDULED'
                                ? 'bg-sky-100 text-sky-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {req.status}
                          </span>
                        </div>

                        <div className="text-xs text-slate-700">
                          <strong className="text-slate-900">Topic:</strong> {req.topic}
                        </div>

                        <div className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                          &quot;{req.message}&quot;
                        </div>

                        <div className="text-xs text-slate-500 font-mono flex items-center gap-2">
                          <span>Requested Date: {req.requested_date} ({req.preferred_time})</span>
                          {req.response_notes && (
                            <span className="italic text-slate-700">&bull; Note: {req.response_notes}</span>
                          )}
                        </div>
                      </div>

                      {req.status === 'PENDING' && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleUpdateRequest(req.id, 'ACCEPTED')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
                          >
                            <Check className="w-3.5 h-3.5" /> Accept
                          </button>
                          <button
                            onClick={() => handleUpdateRequest(req.id, 'RESCHEDULED')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
                          >
                            Reschedule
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

      {/* LOGS TAB */}
      {activeTab === 'logs' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Archived Mentorship Consultation Minutes</h3>
              <p className="text-xs text-slate-500">
                Official records of advisory sessions, agreed action milestones, and academic check-ins.
              </p>
            </div>

            <button
              onClick={() => setIsLogModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Log Advisory Session
            </button>
          </div>

          <div className="space-y-4">
            {mentorMeetingLogs.map((log) => {
              const student = students.find((s) => s.id === log.student_id);
              const mentor = mentors.find((m) => m.id === log.mentor_id);

              return (
                <div key={log.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <div>
                      <span className="text-xs uppercase font-semibold text-amber-700 font-mono">
                        Session Date: {log.meeting_date}
                      </span>
                      <h4 className="font-bold text-slate-900 text-base">
                        Student: {student?.full_name || log.student_name} ({student?.class_name})
                      </h4>
                      <p className="text-xs text-slate-500">Mentor: {mentor?.full_name} ({mentor?.designation})</p>
                    </div>

                    {log.next_meeting_date && (
                      <span className="text-xs font-mono text-slate-600 bg-slate-100 px-2 py-1 rounded">
                        Next Check-in: {log.next_meeting_date}
                      </span>
                    )}
                  </div>

                  <div>
                    <span className="text-xs font-semibold text-slate-700 uppercase block mb-1">Agenda:</span>
                    <span className="text-xs bg-slate-100 text-slate-800 px-2 py-0.5 rounded font-medium">
                      {log.agenda}
                    </span>
                  </div>

                  <div className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <span className="font-semibold block mb-1">Faculty Summary &amp; Assessment:</span>
                    {log.discussion_summary}
                  </div>

                  {log.action_items && log.action_items.length > 0 && (
                    <div>
                      <span className="text-xs font-semibold text-slate-700 uppercase block mb-1">Agreed Action Items:</span>
                      <ul className="list-disc list-inside text-xs text-slate-600 space-y-0.5">
                        {log.action_items.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Log Modal */}
      {isLogModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="font-bold text-slate-900 text-lg">Record Mentorship Consultation</h3>
              <button
                onClick={() => setIsLogModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-semibold"
              >
                &times; Close
              </button>
            </div>

            <form onSubmit={handleCreateLog} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Student</label>
                  <select
                    value={logStudentId}
                    onChange={(e) => setLogStudentId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.full_name} ({s.class_name})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Faculty Mentor</label>
                  <select
                    value={logMentorId}
                    onChange={(e) => setLogMentorId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    {mentors.map((m) => (
                      <option key={m.id} value={m.id}>{m.full_name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Meeting Date</label>
                  <input
                    type="date"
                    value={logDate}
                    onChange={(e) => setLogDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Agenda Topic</label>
                  <input
                    type="text"
                    value={logAgenda}
                    onChange={(e) => setLogAgenda(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Summary &amp; Discussion Notes</label>
                <textarea
                  rows={3}
                  value={logSummary}
                  onChange={(e) => setLogSummary(e.target.value)}
                  placeholder="Record key observations, student concerns, and guidance provided..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                  Agreed Action Points (One per line)
                </label>
                <textarea
                  rows={2}
                  value={logActionPlan}
                  onChange={(e) => setLogActionPlan(e.target.value)}
                  placeholder="Complete sample question paper by Friday&#10;Consult chemistry teacher on chemical bonding"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsLogModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium shadow-xs"
                >
                  Archive Consultation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
