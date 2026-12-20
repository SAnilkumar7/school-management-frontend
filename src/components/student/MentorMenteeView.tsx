import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { FacultyMentor, MentorMeetingLog, MentorMeetingRequest } from '../../types';
import {
  Users,
  Calendar,
  Clock,
  MapPin,
  Mail,
  Phone,
  MessageSquare,
  CheckCircle2,
  Plus,
  X,
  Send,
  Award,
  Sparkles,
  BookOpen,
} from 'lucide-react';

export const MentorMenteeView: React.FC = () => {
  const { currentStudent } = useAuth();
  const { mentors, mentorMeetingLogs, mentorMeetingRequests, requestMentorMeeting } = useData();

  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  // Request Form State
  const [requestForm, setRequestForm] = useState<{
    requested_date: string;
    preferred_time: string;
    topic: string;
    message: string;
  }>({
    requested_date: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    preferred_time: '03:30 PM',
    topic: 'Academic Term Progress & Problem Solving Review',
    message: '',
  });

  const studentId = currentStudent?.id || 'stu_student_01';
  const studentClassId = currentStudent?.class_id || 'cls_10';

  // Find assigned mentor for student's class (default Dr. Robert Vance)
  const assignedMentor =
    mentors.find((m) => m.assigned_classes.includes(studentClassId)) || mentors[0];

  // Logs and requests for this student
  const studentLogs = mentorMeetingLogs.filter((log) => log.student_id === studentId);
  const studentRequests = mentorMeetingRequests.filter((req) => req.student_id === studentId);

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestForm.message.trim() || !assignedMentor) return;

    requestMentorMeeting({
      student_id: studentId,
      student_name: currentStudent?.full_name || 'Aarav Sharma',
      mentor_id: assignedMentor.id,
      requested_date: requestForm.requested_date,
      preferred_time: requestForm.preferred_time,
      topic: requestForm.topic,
      message: requestForm.message,
    });

    setIsRequestModalOpen(false);
    setRequestForm({
      requested_date: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
      preferred_time: '03:30 PM',
      topic: 'Academic Term Progress & Problem Solving Review',
      message: '',
    });
    setFeedbackNotice(`Consultation request submitted to ${assignedMentor.full_name}. You will receive confirmation shortly.`);
    setTimeout(() => setFeedbackNotice(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span>Faculty Advisory System</span>
            <span>·</span>
            <span>{currentStudent?.class_name || 'Class 10'} Cohort</span>
            <span>·</span>
            <span>1-on-1 Student Guidance</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
            Mentor-Mentee Advisory & Academic Counseling
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Personal faculty mentorship addressing study habits, emotional balance, exam preparation, and future academic pathways.
          </p>
        </div>

        <button
          onClick={() => setIsRequestModalOpen(true)}
          className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          <span>Request Advisory Session</span>
        </button>
      </div>

      {feedbackNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedbackNotice}</span>
        </div>
      )}

      {/* Assigned Mentor Card */}
      {assignedMentor && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
            {/* Mentor Portrait */}
            <div className="md:col-span-4 relative bg-slate-900 min-h-[240px]">
              <img
                src={assignedMentor.photo_url}
                alt={assignedMentor.full_name}
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent flex flex-col justify-end p-5 text-white">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Assigned Faculty Mentor
                </span>
                <h3 className="text-lg font-bold text-white">{assignedMentor.full_name}</h3>
                <p className="text-xs text-slate-300">{assignedMentor.designation}</p>
              </div>
            </div>

            {/* Mentor Contact & Details */}
            <div className="md:col-span-8 p-6 sm:p-8 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 uppercase tracking-wider">
                    {assignedMentor.department}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">· Official Advisor</span>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {assignedMentor.bio}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-slate-700">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                    <div>
                      <p className="text-[10px] text-slate-400 font-medium">Office Location</p>
                      <p className="font-semibold text-slate-800">{assignedMentor.office_location}</p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2.5">
                    <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                    <div>
                      <p className="text-[10px] text-slate-400 font-medium">Drop-In Office Hours</p>
                      <p className="font-semibold text-slate-800">{assignedMentor.office_hours}</p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                    <div>
                      <p className="text-[10px] text-slate-400 font-medium">Official Email</p>
                      <p className="font-semibold text-slate-800 font-mono text-[11px]">{assignedMentor.email}</p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                    <div>
                      <p className="text-[10px] text-slate-400 font-medium">Intercom Phone</p>
                      <p className="font-semibold text-slate-800 font-mono text-[11px]">{assignedMentor.phone}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Upcoming Consultations: <strong>{studentRequests.filter((r) => r.status === 'ACCEPTED').length} scheduled</strong>
                </span>

                <button
                  onClick={() => setIsRequestModalOpen(true)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-xs"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                  <span>Schedule Consultation</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Two Column Section: Past Consultation Minutes & Pending Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Past Consultation Records */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Consultation History & Action Plans</h3>
              <p className="text-xs text-slate-500">Official log of 1-on-1 advisory sessions and mentor recommendations.</p>
            </div>
            <span className="text-xs text-slate-400 font-mono">{studentLogs.length} sessions</span>
          </div>

          <div className="space-y-4">
            {studentLogs.length === 0 ? (
              <p className="text-center py-8 text-xs text-slate-400">
                No past consultation records logged yet. Schedule your first advisory session above!
              </p>
            ) : (
              studentLogs.map((log) => (
                <div key={log.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
                    <div>
                      <span className="text-[10px] uppercase font-mono font-bold text-slate-400">Meeting Date</span>
                      <p className="font-bold text-slate-900 text-sm">{log.agenda}</p>
                    </div>

                    <div className="text-right sm:text-right text-[11px] text-slate-500 font-mono">
                      <span>{log.meeting_date}</span>
                    </div>
                  </div>

                  <div>
                    <h5 className="font-bold text-slate-800 mb-1">Mentor's Discussion Notes:</h5>
                    <p className="text-slate-600 leading-relaxed">{log.discussion_summary}</p>
                  </div>

                  {log.action_items && log.action_items.length > 0 && (
                    <div className="pt-2">
                      <h5 className="font-bold text-slate-800 mb-1.5 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Agreed Action Items:</span>
                      </h5>
                      <ul className="list-disc list-inside space-y-1 text-slate-700 pl-1">
                        {log.action_items.map((item, idx) => (
                          <li key={idx} className="leading-relaxed">{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {log.next_meeting_date && (
                    <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-[11px] text-slate-500">
                      <span>Follow-up Recommended: <strong>{log.next_meeting_date}</strong></span>
                      <span className="text-emerald-700 font-semibold">Active Action Plan</span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Pending & Scheduled Meeting Requests */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Session Requests
              </h3>
              <span className="text-xs text-slate-400 font-mono">{studentRequests.length} total</span>
            </div>

            {studentRequests.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                No active consultation requests pending.
              </div>
            ) : (
              <div className="space-y-3">
                {studentRequests.map((req) => (
                  <div key={req.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          req.status === 'ACCEPTED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : req.status === 'COMPLETED'
                            ? 'bg-slate-200 text-slate-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {req.status}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">{req.preferred_time}</span>
                    </div>

                    <h5 className="font-bold text-slate-900">{req.topic}</h5>

                    <p className="text-slate-600 leading-relaxed line-clamp-2">
                      "{req.message}"
                    </p>

                    {req.response_notes && (
                      <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-950 font-medium">
                        Mentor Note: {req.response_notes}
                      </div>
                    )}

                    <div className="text-[10px] text-slate-400 font-mono pt-1 border-t border-slate-200 flex items-center justify-between">
                      <span>Target Date: {req.requested_date}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-xs space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
              Academic Support
            </span>
            <h4 className="text-sm font-bold">Confidentiality Guarantee</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              All discussions between student mentees and designated faculty mentors remain strictly confidential under institutional ethics guidelines.
            </p>
          </div>
        </div>
      </div>

      {/* Schedule Advisory Request Modal */}
      {isRequestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-slate-200">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                  Advisory Appointment
                </span>
                <h3 className="text-base font-bold text-slate-900">
                  Request Session with {assignedMentor?.full_name}
                </h3>
              </div>
              <button
                onClick={() => setIsRequestModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRequestSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Consultation Topic</label>
                <select
                  value={requestForm.topic}
                  onChange={(e) => setRequestForm({ ...requestForm, topic: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:border-slate-900 font-medium"
                >
                  <option value="Academic Term Progress & Problem Solving Review">Academic Term Progress & Problem Solving Review</option>
                  <option value="Exam Stress, Anxiety & Time Management">Exam Stress, Anxiety & Time Management</option>
                  <option value="Senior High Stream Selection (Science / Commerce / Arts)">Senior High Stream Selection (Science / Commerce / Arts)</option>
                  <option value="Mathematics / Science Olympiad Guidance">Mathematics / Science Olympiad Guidance</option>
                  <option value="Collegiate University & Career Counseling">Collegiate University & Career Counseling</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Preferred Date</label>
                  <input
                    type="date"
                    required
                    value={requestForm.requested_date}
                    onChange={(e) => setRequestForm({ ...requestForm, requested_date: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:border-slate-900 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Preferred Time</label>
                  <select
                    value={requestForm.preferred_time}
                    onChange={(e) => setRequestForm({ ...requestForm, preferred_time: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:border-slate-900 font-medium"
                  >
                    <option value="03:00 PM">03:00 PM (After Classes)</option>
                    <option value="03:30 PM">03:30 PM</option>
                    <option value="04:00 PM">04:00 PM</option>
                    <option value="04:30 PM">04:30 PM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  What would you like to discuss with your mentor? *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe your current academic questions, subject difficulty, or questions for your advisor..."
                  value={requestForm.message}
                  onChange={(e) => setRequestForm({ ...requestForm, message: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:border-slate-900 resize-none placeholder-slate-400"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsRequestModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Send className="w-3.5 h-3.5 text-amber-400" />
                  <span>Submit Request</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
