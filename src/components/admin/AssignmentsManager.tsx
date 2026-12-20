import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { Assignment, AssignmentSubmission } from '../../types';
import { BookOpen, Plus, Calendar, CheckCircle2, Clock, FileText, Trash2, Check, Award } from 'lucide-react';

const CLASSES = ['All Classes', 'Class 10', 'Class 9', 'Class 11', 'Class 12'];

export const AssignmentsManager: React.FC = () => {
  const {
    classes,
    subjects,
    assignments,
    assignmentSubmissions,
    addAssignment,
    deleteAssignment,
    gradeAssignmentSubmission,
    students,
  } = useData();

  const { currentUser } = useAuth();
  const adminEmail = currentUser?.email || 'admin@academiapro.edu';

  const [selectedClass, setSelectedClass] = useState<string>('Class 10');
  const [notification, setNotification] = useState<string | null>(null);

  // Create Assignment Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('Mathematics');
  const [newClass, setNewClass] = useState('Class 10');
  const [newDueDate, setNewDueDate] = useState('2025-04-10');
  const [newMaxMarks, setNewMaxMarks] = useState(25);
  const [newDescription, setNewDescription] = useState('');
  const [newAttachmentName, setNewAttachmentName] = useState('');

  // Submissions Modal / Drawer
  const [activeSubmissionAssignment, setActiveSubmissionAssignment] = useState<Assignment | null>(null);
  const [gradingState, setGradingState] = useState<Record<string, { marks: number; feedback: string }>>({});

  const filteredAssignments = assignments.filter((a) => {
    if (selectedClass === 'All Classes') return true;
    return a.class_name === selectedClass;
  });

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    const today = new Date().toISOString().split('T')[0];

    const classObj = classes.find((c) => c.name === newClass);
    const classId = classObj ? classObj.id : 'cls_10';
    const subjectObj = subjects.find((s) => s.name.toLowerCase().includes(newSubject.toLowerCase()));
    const subjectId = subjectObj ? subjectObj.id : 'sub_math';

    addAssignment(
      {
        class_id: classId,
        class_name: newClass,
        section: 'ALL',
        subject_id: subjectId,
        subject_name: newSubject,
        title: newTitle,
        description: newDescription,
        assigned_date: today,
        due_date: newDueDate,
        max_marks: Number(newMaxMarks),
        attachment_url: newAttachmentName || undefined,
        teacher_name: 'Department Faculty',
        status: 'ACTIVE',
      },
      adminEmail
    );

    setIsCreateModalOpen(false);
    setNewTitle('');
    setNewDescription('');
    setNewAttachmentName('');
    setNotification(`Assignment '${newTitle}' published successfully for ${newClass}.`);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleDeleteAssignment = (id: string, title: string) => {
    deleteAssignment(id, adminEmail);
    setNotification(`Assignment '${title}' removed.`);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleOpenSubmissions = (assignment: Assignment) => {
    setActiveSubmissionAssignment(assignment);
    const submissions = assignmentSubmissions.filter((s) => s.assignment_id === assignment.id);
    const initialGrading: Record<string, { marks: number; feedback: string }> = {};
    submissions.forEach((s) => {
      initialGrading[s.id] = {
        marks: s.marks_awarded !== undefined ? s.marks_awarded : assignment.max_marks,
        feedback: s.feedback || 'Good effort. Complete work submitted on time.',
      };
    });
    setGradingState(initialGrading);
  };

  const handleSaveGrade = (submissionId: string) => {
    const grade = gradingState[submissionId];
    if (!grade) return;
    gradeAssignmentSubmission(submissionId, Number(grade.marks), grade.feedback, adminEmail);
    setNotification('Grade and feedback saved successfully.');
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Filter */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-4">
          <div>
            <div className="flex items-center gap-2 text-amber-700 font-semibold text-xs tracking-wider uppercase mb-1">
              <BookOpen className="w-3.5 h-3.5" /> Academic Coursework
            </div>
            <h2 className="text-xl font-bold text-slate-900">Manage Assignments &amp; Grading</h2>
            <p className="text-sm text-slate-500">
              Create class-wise coursework tasks, set deadlines, evaluate student submissions, and issue qualitative critiques.
            </p>
          </div>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-medium text-sm rounded-lg transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" /> Create Assignment
          </button>
        </div>

        {notification && (
          <div className="mb-4 flex items-center gap-2 px-4 py-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-lg">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{notification}</span>
          </div>
        )}

        <div className="flex items-center gap-3">
          <label className="text-xs font-semibold text-slate-600 uppercase">Filter Class:</label>
          <div className="flex flex-wrap gap-1.5">
            {CLASSES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setSelectedClass(c)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  selectedClass === c
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Assignments List */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="font-semibold text-slate-800 text-sm">
            Coursework Roster &bull; {selectedClass}
          </div>
          <span className="text-xs text-slate-500 font-mono">
            {filteredAssignments.length} Assignments
          </span>
        </div>

        {filteredAssignments.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <BookOpen className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="font-medium text-slate-700">No assignments posted for {selectedClass}</p>
            <p className="text-sm text-slate-500 mt-1">Click &quot;Create Assignment&quot; to publish new homework tasks.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredAssignments.map((assignment) => {
              const submissions = assignmentSubmissions.filter((s) => s.assignment_id === assignment.id);
              const gradedCount = submissions.filter((s) => s.status === 'GRADED').length;

              return (
                <div key={assignment.id} className="p-5 hover:bg-slate-50/50 transition-colors">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900 text-base">{assignment.title}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                          {assignment.subject_name}
                        </span>
                        <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                          {assignment.class_name}
                        </span>
                        <span className="text-xs font-semibold text-slate-600">
                          Max Marks: {assignment.max_marks}
                        </span>
                      </div>

                      <p className="text-sm text-slate-600 line-clamp-2">
                        {assignment.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                        <span className="flex items-center gap-1 font-mono">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          Assigned: {assignment.assigned_date}
                        </span>
                        <span className="flex items-center gap-1 font-mono text-rose-700 font-semibold">
                          <Clock className="w-3.5 h-3.5" />
                          Due: {assignment.due_date}
                        </span>
                        {assignment.attachment_url && (
                          <span className="flex items-center gap-1 text-slate-600">
                            <FileText className="w-3.5 h-3.5 text-slate-400" />
                            {assignment.attachment_url}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleOpenSubmissions(assignment)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
                      >
                        <Award className="w-3.5 h-3.5 text-amber-400" />
                        <span>Submissions ({submissions.length})</span>
                        {submissions.length > 0 && (
                          <span className="ml-1 px-1.5 py-0.2 bg-amber-500 text-slate-900 text-[10px] font-bold rounded-full">
                            {gradedCount}/{submissions.length}
                          </span>
                        )}
                      </button>

                      <button
                        onClick={() => handleDeleteAssignment(assignment.id, assignment.title)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete Assignment"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Assignment Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="font-bold text-slate-900 text-lg">Create New Course Assignment</h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-semibold"
              >
                &times; Close
              </button>
            </div>

            <form onSubmit={handleCreateAssignment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Assignment Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Trigonometry Problem Set 4"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Subject</label>
                  <input
                    type="text"
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    placeholder="e.g., Mathematics, Physics"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Target Class</label>
                  <select
                    value={newClass}
                    onChange={(e) => setNewClass(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    <option value="Class 10">Class 10</option>
                    <option value="Class 9">Class 9</option>
                    <option value="Class 11">Class 11</option>
                    <option value="Class 12">Class 12</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Due Date</label>
                  <input
                    type="date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Max Marks</label>
                  <input
                    type="number"
                    min="5"
                    max="100"
                    value={newMaxMarks}
                    onChange={(e) => setNewMaxMarks(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Instructions &amp; Problem Details</label>
                <textarea
                  rows={4}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Provide complete assignment guidelines, exercise numbers, and formatting requirements..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Reference Worksheet / Resource (Optional)</label>
                <input
                  type="text"
                  value={newAttachmentName}
                  onChange={(e) => setNewAttachmentName(e.target.value)}
                  placeholder="e.g., Problem_Set_Questions_Worksheet.pdf"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono text-xs"
                />
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium shadow-xs"
                >
                  Publish Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submissions & Grading Drawer / Modal */}
      {activeSubmissionAssignment && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <span className="text-xs uppercase font-semibold text-amber-700">Submissions &amp; Grading</span>
                <h3 className="text-lg font-bold text-slate-900">{activeSubmissionAssignment.title}</h3>
                <span className="text-xs text-slate-500">
                  {activeSubmissionAssignment.class_name} &bull; Max Marks: {activeSubmissionAssignment.max_marks}
                </span>
              </div>
              <button
                onClick={() => setActiveSubmissionAssignment(null)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold px-2 py-1"
              >
                &times;
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              {(() => {
                const subs = assignmentSubmissions.filter((s) => s.assignment_id === activeSubmissionAssignment.id);

                if (subs.length === 0) {
                  return (
                    <div className="p-8 text-center text-slate-500">
                      <FileText className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                      <p className="font-semibold text-slate-700">No submissions uploaded yet</p>
                      <p className="text-xs text-slate-500 mt-1">Students will submit their answers from their Student Portal.</p>
                    </div>
                  );
                }

                return subs.map((sub) => {
                  const student = students.find((s) => s.id === sub.student_id);
                  const currentGrade = gradingState[sub.id] || {
                    marks: sub.marks_awarded !== undefined ? sub.marks_awarded : activeSubmissionAssignment.max_marks,
                    feedback: sub.feedback || '',
                  };

                  return (
                    <div key={sub.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-2">
                        <div>
                          <div className="font-bold text-slate-900">{student?.full_name || sub.student_name}</div>
                          <div className="text-xs text-slate-500 font-mono">
                            Roll No: {student?.roll_number || sub.roll_number || 'N/A'} &bull; Submitted on: {sub.submitted_at}
                          </div>
                        </div>

                        <span
                          className={`text-xs px-2.5 py-0.5 rounded-full font-semibold self-start sm:self-auto ${
                            sub.status === 'GRADED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {sub.status === 'GRADED' ? 'Graded' : 'Pending Evaluation'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="bg-white p-3 rounded-lg border border-slate-200">
                          <span className="font-semibold text-slate-700 block mb-1">Attached File:</span>
                          <span className="font-mono text-slate-600 break-all">{sub.file_name}</span>
                        </div>
                        <div className="bg-white p-3 rounded-lg border border-slate-200">
                          <span className="font-semibold text-slate-700 block mb-1">Student Note:</span>
                          <p className="text-slate-600 italic">
                            {sub.notes ? `"${sub.notes}"` : 'No comment provided.'}
                          </p>
                        </div>
                      </div>

                      {/* Grading Input Form */}
                      <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row items-end gap-3">
                        <div className="w-32">
                          <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                            Marks (/{activeSubmissionAssignment.max_marks})
                          </label>
                          <input
                            type="number"
                            min="0"
                            max={activeSubmissionAssignment.max_marks}
                            value={currentGrade.marks}
                            onChange={(e) =>
                              setGradingState((prev) => ({
                                ...prev,
                                [sub.id]: { ...currentGrade, marks: Number(e.target.value) },
                              }))
                            }
                            className="w-full px-2 py-1.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-800 font-mono font-bold"
                          />
                        </div>

                        <div className="flex-1">
                          <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                            Teacher Feedback &amp; Critique
                          </label>
                          <input
                            type="text"
                            value={currentGrade.feedback}
                            onChange={(e) =>
                              setGradingState((prev) => ({
                                ...prev,
                                [sub.id]: { ...currentGrade, feedback: e.target.value },
                              }))
                            }
                            placeholder="e.g., Excellent analytical reasoning..."
                            className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-800"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSaveGrade(sub.id)}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors shrink-0 flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" /> Save Grade
                        </button>
                      </div>
                    </div>
                  );
                });
              })()}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setActiveSubmissionAssignment(null)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
