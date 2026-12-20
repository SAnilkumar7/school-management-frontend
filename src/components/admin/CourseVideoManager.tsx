import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { Course, Chapter, VideoLesson } from '../../types';
import {
  PlayCircle,
  Plus,
  Edit2,
  Trash2,
  BookOpen,
  Clock,
  FileText,
  Search,
  Filter,
  X,
  Save,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

export const CourseVideoManager: React.FC = () => {
  const {
    classes,
    subjects,
    courses,
    chapters,
    videoLessons,
    addCourse,
    updateCourse,
    deleteCourse,
    addChapter,
    updateChapter,
    deleteChapter,
    addVideoLesson,
    updateVideoLesson,
    deleteVideoLesson,
  } = useData();

  const { currentUser } = useAuth();
  const adminEmail = currentUser?.email || 'admin@academiapro.edu';

  const [selectedClassId, setSelectedClassId] = useState<string>('cls_10');
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  // Modals state
  const [isNewCourseModal, setIsNewCourseModal] = useState(false);
  const [isNewChapterModal, setIsNewChapterModal] = useState(false);
  const [isLessonModalOpen, setIsLessonModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<VideoLesson | null>(null);

  // Course Form
  const [courseForm, setCourseForm] = useState({
    subject_id: 'sub_math',
    title: '',
    code: '',
    description: '',
    instructor_name: '',
    instructor_email: '',
  });

  // Chapter Form
  const [chapterForm, setChapterForm] = useState({
    title: '',
    chapter_number: 1,
    description: '',
    duration_total: '1h 30m',
  });

  // Lesson Form
  const [lessonForm, setLessonForm] = useState({
    chapter_id: '',
    title: '',
    lesson_number: 1,
    duration_minutes: 25,
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    description: '',
    lecture_notes_url: '',
  });

  const selectedClass = classes.find((c) => c.id === selectedClassId) || classes[9]; // default Class 10
  const classCourses = courses.filter((c) => c.class_id === selectedClassId);
  const activeCourse = classCourses.find((c) => c.id === selectedCourseId) || classCourses[0];
  const courseChapters = chapters.filter((ch) => ch.course_id === activeCourse?.id);
  const courseLessons = videoLessons.filter((vl) => vl.course_id === activeCourse?.id);

  const showFeedback = (msg: string) => {
    setFeedbackNotice(msg);
    setTimeout(() => setFeedbackNotice(null), 3500);
  };

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    const subj = subjects.find((s) => s.id === courseForm.subject_id) || subjects[0];
    addCourse(
      {
        class_id: selectedClassId,
        class_name: selectedClass.name,
        subject_id: subj.id,
        subject_name: subj.name,
        code: courseForm.code || `${subj.code}-${selectedClass.numeric_grade}`,
        title: courseForm.title,
        description: courseForm.description,
        instructor_name: courseForm.instructor_name || 'Dr. Robert Vance',
        instructor_email: courseForm.instructor_email || 'r.vance@academiapro.edu',
        total_chapters: 1,
        thumbnail_url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80',
      },
      adminEmail
    );
    setIsNewCourseModal(false);
    showFeedback(`Course "${courseForm.title}" added to ${selectedClass.name}.`);
  };

  const handleCreateChapter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCourse) return;
    addChapter(
      {
        course_id: activeCourse.id,
        chapter_number: Number(chapterForm.chapter_number),
        title: chapterForm.title,
        description: chapterForm.description,
        duration_total: chapterForm.duration_total,
      },
      adminEmail
    );
    setIsNewChapterModal(false);
    showFeedback(`Chapter added to ${activeCourse.title}.`);
  };

  const handleSaveLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCourse) return;

    if (editingLesson) {
      updateVideoLesson(
        editingLesson.id,
        {
          title: lessonForm.title,
          lesson_number: Number(lessonForm.lesson_number),
          duration_minutes: Number(lessonForm.duration_minutes),
          video_url: lessonForm.video_url,
          description: lessonForm.description,
          chapter_id: lessonForm.chapter_id || courseChapters[0]?.id || '',
        },
        adminEmail
      );
      showFeedback('Video lecture updated successfully.');
    } else {
      addVideoLesson(
        {
          chapter_id: lessonForm.chapter_id || courseChapters[0]?.id || '',
          course_id: activeCourse.id,
          class_id: selectedClassId,
          lesson_number: Number(lessonForm.lesson_number),
          title: lessonForm.title,
          duration_minutes: Number(lessonForm.duration_minutes),
          video_url: lessonForm.video_url,
          description: lessonForm.description,
          lecture_notes_url: lessonForm.lecture_notes_url,
          resources_count: 3,
          is_published: true,
        },
        adminEmail
      );
      showFeedback(`Uploaded lecture "${lessonForm.title}". Available immediately to students.`);
    }

    setIsLessonModalOpen(false);
    setEditingLesson(null);
  };

  return (
    <div className="space-y-6">
      {/* Header & Class Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
            Academic Content Management
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">
            Class-Wise Courses, Chapters & Video Lectures
          </h2>
          <p className="text-xs text-slate-500">
            Publish, edit, and organize curriculum-mapped instructional videos and lecture notes per class.
          </p>
        </div>

        {/* Class Selection Dropdown */}
        <div className="flex items-center gap-3">
          <label className="text-xs font-semibold text-slate-700 whitespace-nowrap">Target Class:</label>
          <select
            value={selectedClassId}
            onChange={(e) => {
              setSelectedClassId(e.target.value);
              setSelectedCourseId('');
            }}
            className="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:border-slate-900 shadow-2xs"
          >
            {classes.map((cls) => (
              <option key={cls.id} value={cls.id}>
                {cls.name} (Grade {cls.numeric_grade})
              </option>
            ))}
          </select>
        </div>
      </div>

      {feedbackNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedbackNotice}</span>
        </div>
      )}

      {/* Courses Tab Bar for Selected Class */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 flex-1">
            {classCourses.map((crs) => (
              <button
                key={crs.id}
                onClick={() => setSelectedCourseId(crs.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  activeCourse?.id === crs.id
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <span>{crs.title}</span>
                <span className="ml-1 text-[10px] opacity-75 font-mono">({crs.code})</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                setCourseForm({
                  subject_id: 'sub_math',
                  title: '',
                  code: '',
                  description: '',
                  instructor_name: '',
                  instructor_email: '',
                });
                setIsNewCourseModal(true);
              }}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-slate-600" />
              <span>Add Course</span>
            </button>

            {activeCourse && (
              <>
                <button
                  onClick={() => {
                    setChapterForm({
                      title: '',
                      chapter_number: courseChapters.length + 1,
                      description: '',
                      duration_total: '1h 30m',
                    });
                    setIsNewChapterModal(true);
                  }}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-slate-600" />
                  <span>Add Chapter</span>
                </button>

                <button
                  onClick={() => {
                    setEditingLesson(null);
                    setLessonForm({
                      chapter_id: courseChapters[0]?.id || '',
                      title: '',
                      lesson_number: courseLessons.length + 1,
                      duration_minutes: 25,
                      video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
                      description: '',
                      lecture_notes_url: '',
                    });
                    setIsLessonModalOpen(true);
                  }}
                  className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5 text-amber-400" />
                  <span>Upload Video Lesson</span>
                </button>
              </>
            )}
          </div>
        </div>

        {activeCourse ? (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="font-bold text-slate-900">{activeCourse.title} ({activeCourse.code})</p>
              <p className="text-slate-600 mt-0.5">{activeCourse.description}</p>
            </div>
            <div className="text-right sm:text-right shrink-0">
              <span className="text-[11px] text-slate-500">Instructor: <strong>{activeCourse.instructor_name}</strong></span>
              <p className="text-[10px] text-slate-400 font-mono">{activeCourse.instructor_email}</p>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500 py-3 text-center">
            No courses found for {selectedClass.name}. Click "Add Course" above to create one.
          </p>
        )}
      </div>

      {/* Chapters & Video Lessons Table */}
      {activeCourse && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Video Lessons Repository ({courseLessons.length} Lectures)
            </h3>
            <span className="text-xs text-slate-400 font-mono">{selectedClass.name}</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Lecture Title</th>
                  <th className="py-3 px-4">Chapter</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Video Link</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {courseLessons.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400">
                      No video lectures uploaded yet for this course. Click "Upload Video Lesson" to add.
                    </td>
                  </tr>
                ) : (
                  courseLessons.map((lesson) => {
                    const ch = chapters.find((c) => c.id === lesson.chapter_id);
                    return (
                      <tr key={lesson.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">
                          #{lesson.lesson_number}
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-900 max-w-xs">
                          <p className="line-clamp-1">{lesson.title}</p>
                          <p className="text-[11px] text-slate-500 font-normal line-clamp-1">{lesson.description}</p>
                        </td>
                        <td className="py-3 px-4 text-slate-700">
                          {ch ? `Ch ${ch.chapter_number}: ${ch.title}` : '—'}
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          {lesson.duration_minutes}m
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-400 max-w-xs truncate">
                          {lesson.video_url}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => {
                                setEditingLesson(lesson);
                                setLessonForm({
                                  chapter_id: lesson.chapter_id,
                                  title: lesson.title,
                                  lesson_number: lesson.lesson_number,
                                  duration_minutes: lesson.duration_minutes,
                                  video_url: lesson.video_url,
                                  description: lesson.description,
                                  lecture_notes_url: lesson.lecture_notes_url || '',
                                });
                                setIsLessonModalOpen(true);
                              }}
                              className="p-1.5 text-slate-600 hover:text-slate-950 hover:bg-slate-100 rounded-lg cursor-pointer"
                              title="Edit Lecture"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                deleteVideoLesson(lesson.id, adminEmail);
                                showFeedback('Lesson removed.');
                              }}
                              className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer"
                              title="Delete Lecture"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Upload/Edit Lesson Modal */}
      {isLessonModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingLesson ? 'Edit Video Lecture' : 'Upload Video Lecture'}
              </h3>
              <button
                onClick={() => setIsLessonModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveLesson} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Target Chapter</label>
                <select
                  value={lessonForm.chapter_id}
                  onChange={(e) => setLessonForm({ ...lessonForm, chapter_id: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:border-slate-900"
                >
                  {courseChapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      Chapter {ch.chapter_number}: {ch.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Lecture Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Fundamental Theorem of Arithmetic"
                    value={lessonForm.title}
                    onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Duration (mins)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={lessonForm.duration_minutes}
                    onChange={(e) => setLessonForm({ ...lessonForm, duration_minutes: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:border-slate-900 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Video Stream URL *</label>
                <input
                  type="url"
                  required
                  placeholder="https://commondatastorage.googleapis.com/... or YouTube embed"
                  value={lessonForm.video_url}
                  onChange={(e) => setLessonForm({ ...lessonForm, video_url: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:border-slate-900 font-mono text-[11px]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Lecture Description / Syllabus Coverage</label>
                <textarea
                  rows={2}
                  placeholder="Outline key topics, theorems, and laboratory experiments demonstrated in this recording..."
                  value={lessonForm.description}
                  onChange={(e) => setLessonForm({ ...lessonForm, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:border-slate-900 resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsLessonModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Save className="w-3.5 h-3.5 text-amber-400" />
                  <span>Save Lecture</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Course Modal */}
      {isNewCourseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Add Course for {selectedClass.name}</h3>
              <button onClick={() => setIsNewCourseModal(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateCourse} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Subject</label>
                <select
                  value={courseForm.subject_id}
                  onChange={(e) => setCourseForm({ ...courseForm, subject_id: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Course Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Higher Secondary Mathematics"
                  value={courseForm.title}
                  onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Instructor Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Dr. Robert Vance, Ph.D."
                  value={courseForm.instructor_name}
                  onChange={(e) => setCourseForm({ ...courseForm, instructor_name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
              <div className="pt-2 flex items-center justify-end gap-3">
                <button type="button" onClick={() => setIsNewCourseModal(false)} className="px-4 py-2 border rounded-xl">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-slate-900 text-white rounded-xl font-bold">Create Course</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Chapter Modal */}
      {isNewChapterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Add Chapter to {activeCourse?.title}</h3>
              <button onClick={() => setIsNewChapterModal(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateChapter} className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Ch #</label>
                  <input
                    type="number"
                    min={1}
                    value={chapterForm.chapter_number}
                    onChange={(e) => setChapterForm({ ...chapterForm, chapter_number: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Chapter Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Quadratic Equations"
                    value={chapterForm.title}
                    onChange={(e) => setChapterForm({ ...chapterForm, title: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Syllabus Summary</label>
                <textarea
                  rows={2}
                  placeholder="Summary of topics covered..."
                  value={chapterForm.description}
                  onChange={(e) => setChapterForm({ ...chapterForm, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg resize-none"
                />
              </div>
              <div className="pt-2 flex items-center justify-end gap-3">
                <button type="button" onClick={() => setIsNewChapterModal(false)} className="px-4 py-2 border rounded-xl">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-slate-900 text-white rounded-xl font-bold">Add Chapter</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
