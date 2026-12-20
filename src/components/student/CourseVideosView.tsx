import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { Course, Chapter, VideoLesson } from '../../types';
import {
  BookOpen,
  PlayCircle,
  CheckCircle2,
  Clock,
  FileText,
  Search,
  Filter,
  X,
  Play,
  RotateCcw,
  Sparkles,
  ExternalLink,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';

export const CourseVideosView: React.FC = () => {
  const { currentStudent } = useAuth();
  const { courses, chapters, videoLessons, lessonProgress, toggleLessonCompleted } = useData();

  const studentClassId = currentStudent?.class_id || 'cls_10';

  // Filter courses for student's class
  const classCourses = courses.filter((c) => c.class_id === studentClassId);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(classCourses[0]?.id || '');
  const [selectedChapterId, setSelectedChapterId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Active Video Modal
  const [activeVideo, setActiveVideo] = useState<VideoLesson | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState('1x');

  const activeCourse = classCourses.find((c) => c.id === selectedCourseId) || classCourses[0];
  const courseChapters = chapters.filter((ch) => ch.course_id === activeCourse?.id);

  // Filter video lessons
  const filteredLessons = videoLessons.filter((vl) => {
    if (vl.class_id !== studentClassId) return false;
    if (activeCourse && vl.course_id !== activeCourse.id) return false;
    if (selectedChapterId !== 'all' && vl.chapter_id !== selectedChapterId) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return vl.title.toLowerCase().includes(q) || vl.description.toLowerCase().includes(q);
    }
    return true;
  });

  // Calculate student course progress
  const totalCourseLessons = videoLessons.filter((vl) => vl.course_id === activeCourse?.id);
  const completedCount = totalCourseLessons.filter((l) =>
    lessonProgress.some((lp) => lp.student_id === currentStudent?.id && lp.lesson_id === l.id && lp.is_completed)
  ).length;
  const progressPercent = totalCourseLessons.length > 0 ? Math.round((completedCount / totalCourseLessons.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Course Banner & Quick Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <span>{currentStudent?.class_name || 'Class 10'} Curriculum</span>
              <span>·</span>
              <span>Academic Year {currentStudent?.academic_year || '2025–26'}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              Chapter-Wise Video Lectures & Study Modules
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Recorded faculty lectures, theoretical derivations, and downloadable lecture notes tailored to your class.
            </p>
          </div>

          {/* Progress Overview Card */}
          {activeCourse && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 min-w-[240px] shrink-0">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>{activeCourse.code} Completion</span>
                <span className="font-mono text-slate-900">{progressPercent}%</span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden mt-2">
                <div
                  className="bg-amber-500 h-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1.5 font-medium">
                {completedCount} of {totalCourseLessons.length} lessons finished
              </p>
            </div>
          )}
        </div>

        {/* Course Pills / Tabs */}
        <div className="pt-4 flex items-center gap-2 overflow-x-auto pb-1">
          {classCourses.map((crs) => (
            <button
              key={crs.id}
              onClick={() => {
                setSelectedCourseId(crs.id);
                setSelectedChapterId('all');
              }}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                activeCourse?.id === crs.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <span>{crs.subject_name}</span>
              <span className="ml-1.5 text-[10px] opacity-75 font-mono">({crs.code})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Grid: Chapters Filter & Video Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Chapters Directory */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Chapter Syllabus
              </h3>
              <span className="text-xs text-slate-400 font-mono">
                {courseChapters.length} Chapters
              </span>
            </div>

            <div className="space-y-1.5">
              <button
                onClick={() => setSelectedChapterId('all')}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold transition flex items-center justify-between cursor-pointer ${
                  selectedChapterId === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>All Chapters ({activeCourse?.subject_name})</span>
                <span className="text-[10px] font-mono opacity-80">{totalCourseLessons.length} vids</span>
              </button>

              {courseChapters.map((ch) => {
                const chLessons = videoLessons.filter((vl) => vl.chapter_id === ch.id);
                const isSelected = selectedChapterId === ch.id;

                return (
                  <button
                    key={ch.id}
                    onClick={() => setSelectedChapterId(ch.id)}
                    className={`w-full text-left p-3 rounded-xl transition border text-xs cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500/10 border-amber-300 text-slate-950 font-bold'
                        : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-mono text-slate-400">
                        Chapter {ch.chapter_number}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">{ch.duration_total}</span>
                    </div>
                    <p className="font-semibold text-slate-900 mt-0.5 line-clamp-1">{ch.title}</p>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{ch.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Instructor Card */}
          {activeCourse && (
            <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-xs space-y-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                Course Faculty Mentor
              </span>
              <div>
                <h4 className="text-sm font-bold text-white">{activeCourse.instructor_name}</h4>
                <p className="text-xs text-slate-300">{activeCourse.instructor_email}</p>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Need extra clarification on lecture proofs? Drop a note via the Mentor tab or attend weekly office hours.
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Lessons List / Cards */}
        <div className="lg:col-span-8 space-y-4">
          {/* Search bar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search lectures by topic, theorem, or keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-slate-900"
              />
            </div>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer font-medium"
              >
                Clear
              </button>
            )}
          </div>

          {/* Lessons List */}
          {filteredLessons.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
              <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
              <h4 className="text-sm font-bold text-slate-800">No Lessons Found</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No video lectures match your current search or chapter filter. Select another chapter or clear the search.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredLessons.map((lesson) => {
                const isCompleted = lessonProgress.some(
                  (lp) => lp.student_id === currentStudent?.id && lp.lesson_id === lesson.id && lp.is_completed
                );

                return (
                  <div
                    key={lesson.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-slate-300 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5 flex-1">
                      <button
                        onClick={() => {
                          setActiveVideo(lesson);
                          setIsPlaying(true);
                        }}
                        className="w-12 h-12 rounded-xl bg-slate-100 hover:bg-slate-900 text-slate-800 hover:text-amber-400 flex items-center justify-center shrink-0 transition cursor-pointer shadow-2xs group"
                        title="Watch Lecture"
                      >
                        <Play className="w-5 h-5 fill-current ml-0.5 group-hover:scale-110 transition" />
                      </button>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold text-slate-400">
                            Lesson #{lesson.lesson_number}
                          </span>
                          <span className="text-[10px] text-slate-300">·</span>
                          <span className="text-[10px] text-slate-500 flex items-center gap-1 font-mono">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {lesson.duration_minutes} mins
                          </span>
                          {isCompleted && (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Completed</span>
                            </span>
                          )}
                        </div>

                        <h4 className="text-sm font-bold text-slate-900 leading-snug">
                          {lesson.title}
                        </h4>
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {lesson.description}
                        </p>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      <button
                        onClick={() => toggleLessonCompleted(currentStudent?.id || '', lesson.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                          isCompleted
                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}
                        title={isCompleted ? 'Mark as incomplete' : 'Mark as complete'}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isCompleted ? 'Done' : 'Mark Complete'}</span>
                      </button>

                      <button
                        onClick={() => {
                          setActiveVideo(lesson);
                          setIsPlaying(true);
                        }}
                        className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shadow-2xs transition flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <PlayCircle className="w-3.5 h-3.5 text-amber-400" />
                        <span>Watch</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Video Player Modal */}
      {activeVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs">
                  #{activeVideo.lesson_number}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white line-clamp-1">{activeVideo.title}</h3>
                  <p className="text-[11px] text-slate-400">
                    {activeCourse?.subject_name} · {activeVideo.duration_minutes} Minutes
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setActiveVideo(null);
                  setIsPlaying(false);
                }}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Simulated Video Player Stage */}
            <div className="bg-black relative aspect-video w-full flex items-center justify-center overflow-hidden">
              <video
                src={activeVideo.video_url}
                controls
                autoPlay={isPlaying}
                className="w-full h-full object-contain"
                poster="https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80"
              />
            </div>

            {/* Lecture Notes & Study Material Drawer */}
            <div className="p-6 bg-slate-50 border-t border-slate-200 overflow-y-auto space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Lecture Summary & Core Formulas</h4>
                  <p className="text-xs text-slate-600 mt-0.5">{activeVideo.description}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => toggleLessonCompleted(currentStudent?.id || '', activeVideo.id)}
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-xs"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                    <span>
                      {lessonProgress.some(
                        (lp) => lp.student_id === currentStudent?.id && lp.lesson_id === activeVideo.id && lp.is_completed
                      )
                        ? 'Completed ✓'
                        : 'Mark as Finished'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Handouts & Attached PDF reference */}
              <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-slate-500" />
                  <div>
                    <p className="font-semibold text-slate-800">
                      Lesson #{activeVideo.lesson_number} Instructor Handout & Formula Reference
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono">PDF Document • 4 Pages • 1.2 MB</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('download-feedback');
                    if (el) {
                      el.classList.remove('hidden');
                      setTimeout(() => el.classList.add('hidden'), 3000);
                    }
                  }}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Download Notes</span>
                </button>
              </div>
              <div id="download-feedback" className="hidden text-xs text-emerald-700 bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-200">
                Lecture notes and formula sheet queued for download.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
