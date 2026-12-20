import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { Assignment, AssignmentSubmission } from '../../types';
import {
  FileCheck2,
  Clock,
  Calendar,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  FileText,
  X,
  Send,
  Sparkles,
  Award,
} from 'lucide-react';

export const AssignmentsView: React.FC = () => {
  const { currentStudent } = useAuth();
  const { assignments, assignmentSubmissions, submitAssignment } = useData();

  const [filterStatus, setFilterStatus] = useState<'ALL' | 'ACTIVE' | 'SUBMITTED' | 'GRADED'>('ALL');
  const [activeSubmissionModal, setActiveSubmissionModal] = useState<Assignment | null>(null);

  // Form State
  const [submissionFileName, setSubmissionFileName] = useState('');
  const [submissionNotes, setSubmissionNotes] = useState('');
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  const studentClassId = currentStudent?.class_id || 'cls_10';
  const studentId = currentStudent?.id || 'stu_student_01';

  // Filter assignments for student's class
  const classAssignments = assignments.filter((a) => a.class_id === studentClassId);

  const filteredAssignments = classAssignments.filter((asg) => {
    const studentSubm = assignmentSubmissions.find(
      (s) => s.assignment_id === asg.id && s.student_id === studentId
    );

    if (filterStatus === 'ACTIVE') {
      return asg.status === 'ACTIVE' && (!studentSubm || studentSubm.status !== 'GRADED');
    }
    if (filterStatus === 'SUBMITTED') {
      return studentSubm && studentSubm.status === 'SUBMITTED';
    }
    if (filterStatus === 'GRADED') {
      return studentSubm && studentSubm.status === 'GRADED';
    }
    return true;
  });

  const handleOpenSubmit = (asg: Assignment) => {
    setActiveSubmissionModal(asg);
    setSubmissionFileName(`${currentStudent?.full_name?.replace(/\s+/g, '_')}_${asg.subject_name}_Assignment.pdf`);
    setSubmissionNotes('');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSubmissionModal || !submissionFileName.trim()) return;

    submitAssignment({
      assignment_id: activeSubmissionModal.id,
      student_id: studentId,
      student_name: currentStudent?.full_name || 'Aarav Sharma',
      roll_number: currentStudent?.roll_number ?? 1,
      class_id: studentClassId,
      section: currentStudent?.section || 'A',
      file_name: submissionFileName,
      notes: submissionNotes,
    });

    setActiveSubmissionModal(null);
    setFeedbackNotice(`Assignment "${activeSubmissionModal.title}" uploaded successfully.`);
    setTimeout(() => setFeedbackNotice(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span>Coursework Hub</span>
            <span>·</span>
            <span>{currentStudent?.class_name || 'Class 10'} Section {currentStudent?.section || 'A'}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
            Subject Assignments, Homework & Evaluations
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Submit coursework before designated deadlines. Teacher reviews, scores, and marginal comments appear directly below.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 shrink-0">
          {(['ALL', 'ACTIVE', 'SUBMITTED', 'GRADED'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                filterStatus === status
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {status === 'ALL' ? 'All Assignments' : status === 'ACTIVE' ? 'Due / Active' : status}
            </button>
          ))}
        </div>
      </div>

      {feedbackNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedbackNotice}</span>
        </div>
      )}

      {/* Assignments Cards */}
      <div className="space-y-4">
        {filteredAssignments.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <FileCheck2 className="w-8 h-8 text-slate-300 mx-auto" />
            <h4 className="text-sm font-bold text-slate-800">No Assignments In This Filter</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              You are completely caught up! Select "All Assignments" to review previously completed and graded homework.
            </p>
          </div>
        ) : (
          filteredAssignments.map((asg) => {
            const studentSubm = assignmentSubmissions.find(
              (s) => s.assignment_id === asg.id && s.student_id === studentId
            );

            const isGraded = studentSubm?.status === 'GRADED';
            const isSubmitted = studentSubm?.status === 'SUBMITTED';

            return (
              <div
                key={asg.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-900 text-white">
                        {asg.subject_name}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        Max Marks: {asg.max_marks} pts
                      </span>
                      <span className="text-[11px] text-slate-300">·</span>
                      <span className="text-[11px] text-slate-500 font-medium">Instructor: {asg.teacher_name}</span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900">{asg.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{asg.description}</p>
                  </div>

                  {/* Submission Status Pill */}
                  <div className="shrink-0 flex items-center gap-2">
                    {isGraded ? (
                      <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-emerald-600" />
                        <span>Graded ({studentSubm.marks_awarded} / {asg.max_marks})</span>
                      </span>
                    ) : isSubmitted ? (
                      <span className="px-3 py-1.5 rounded-xl bg-sky-50 text-sky-800 border border-sky-200 text-xs font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-sky-600" />
                        <span>Submitted & Pending Review</span>
                      </span>
                    ) : (
                      <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-amber-600" />
                        <span>Due {asg.due_date}</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Deadlines & Action Bar */}
                <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-4 text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      Assigned: {asg.assigned_date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      Deadline: <strong className="text-slate-700">{asg.due_date}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {!isGraded && (
                      <button
                        onClick={() => handleOpenSubmit(asg)}
                        className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        <UploadCloud className="w-4 h-4 text-amber-400" />
                        <span>{isSubmitted ? 'Resubmit Work' : 'Submit Assignment'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Graded Feedback Card */}
                {isGraded && studentSubm && (
                  <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-emerald-950 flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-emerald-700" />
                        <span>Faculty Evaluation & Feedback:</span>
                      </span>
                      <span className="font-mono font-bold text-emerald-900 text-sm">
                        Score: {studentSubm.marks_awarded} / {asg.max_marks} ({Math.round(((studentSubm.marks_awarded || 0) / asg.max_marks) * 100)}%)
                      </span>
                    </div>

                    <p className="text-slate-700 leading-relaxed italic">
                      "{studentSubm.feedback || 'Satisfactory submission meeting all academic requirements.'}"
                    </p>

                    <div className="text-[10px] text-slate-400 font-mono pt-1 border-t border-emerald-200/60 flex items-center justify-between">
                      <span>Evaluated by: {studentSubm.graded_by || asg.teacher_name}</span>
                      <span>Graded at: {studentSubm.graded_at ? new Date(studentSubm.graded_at).toLocaleDateString() : 'Recent'}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Submission Modal */}
      {activeSubmissionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-slate-200">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                  {activeSubmissionModal.subject_name}
                </span>
                <h3 className="text-base font-bold text-slate-900 leading-snug">
                  Submit: {activeSubmissionModal.title}
                </h3>
              </div>
              <button
                onClick={() => setActiveSubmissionModal(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              {/* File Upload Zone */}
              <div className="border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center space-y-2 bg-slate-50">
                <UploadCloud className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="font-semibold text-slate-800">
                  Document ready for submission
                </p>
                <input
                  type="text"
                  required
                  value={submissionFileName}
                  onChange={(e) => setSubmissionFileName(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono text-slate-900 focus:outline-hidden text-center"
                />
                <p className="text-[10px] text-slate-400">PDF, DOCX, ZIP files accepted up to 25 MB</p>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Submission Notes for Instructor (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Included calculations and verified formula proofs as requested in prompt..."
                  value={submissionNotes}
                  onChange={(e) => setSubmissionNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:border-slate-900 resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveSubmissionModal(null)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Send className="w-3.5 h-3.5 text-amber-400" />
                  <span>Confirm Submission</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
