import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import {
  BarChart3,
  TrendingUp,
  Download,
  AlertTriangle,
  Award,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  BrainCircuit,
  FileSpreadsheet,
} from 'lucide-react';

export const ClassAnalytics: React.FC = () => {
  const { classes, exams, getClassAnalytics, fetchClassAnalyticsRemote } = useData();

  const [selectedClassId, setSelectedClassId] = useState<string>('cls_10');
  const [selectedSection, setSelectedSection] = useState<string>('A');
  const [selectedExamId, setSelectedExamId] = useState<string>(exams[0]?.id || 'exam_term1');
  const [remoteAnalytics, setRemoteAnalytics] = useState<ReturnType<typeof getClassAnalytics> | null>(null);

  React.useEffect(() => {
    let active = true;
    fetchClassAnalyticsRemote(selectedClassId, selectedSection, selectedExamId)
      .then((res) => {
        if (active) setRemoteAnalytics(res);
      })
      .catch(() => {
        if (active) setRemoteAnalytics(null);
      });
    return () => {
      active = false;
    };
  }, [selectedClassId, selectedSection, selectedExamId]);

  const analytics = remoteAnalytics || getClassAnalytics(selectedClassId, selectedSection, selectedExamId);

  // Export Analytics Summary to CSV
  const handleExportCsv = () => {
    const lines = [
      `AcademiaPro Analytics Report - ${analytics.class_name} Section ${selectedSection}`,
      `Exam: ${analytics.exam_name}`,
      `Total Students: ${analytics.total_students}, Appeared: ${analytics.appeared_students}`,
      `Class Average: ${analytics.class_average}%, Pass Rate: ${analytics.pass_percentage}%`,
      `Highest: ${analytics.highest_score}%, Lowest: ${analytics.lowest_score}%`,
      '',
      'Subject,Average Score,Pass Rate',
      ...analytics.subject_averages.map((s) => `"${s.subject}",${s.average},${s.pass_rate}%`),
      '',
      'Rank,Roll No,Student Name,Total,Percentage,Grade',
      ...analytics.top_performers.map(
        (p) => `${p.rank},${p.roll_number},"${p.student_name}",${p.total_marks},${p.percentage}%,${p.grade}`
      ),
      '',
      'At-Risk Students (Statistical Model),Roll No,Percentage,Risk Level,Diagnosis',
      ...analytics.at_risk_students.map(
        (r) => `"${r.student_name}",${r.roll_number},${r.percentage}%,${r.risk_level},"${r.risk_factor}"`
      ),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Analytics_${analytics.class_name}_Sec${selectedSection}_Report.csv`;
    link.click();
  };

  return (
    <div className="space-y-8">
      {/* Top Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Class
            </label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-hidden focus:border-slate-900"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Section
            </label>
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-hidden focus:border-slate-900"
            >
              <option value="A">Section A</option>
              <option value="B">Section B</option>
              <option value="C">Section C</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Exam
            </label>
            <select
              value={selectedExamId}
              onChange={(e) => setSelectedExamId(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-hidden focus:border-slate-900"
            >
              {exams.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={handleExportCsv}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-xs"
        >
          <Download className="w-3.5 h-3.5 text-amber-400" />
          <span>Export Analytics (CSV)</span>
        </button>
      </div>

      {/* Primary KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Class Average</span>
            <TrendingUp className="w-4 h-4 text-slate-700" />
          </div>
          <p className="text-3xl font-black text-slate-900 mt-2">{analytics.class_average}%</p>
          <div className="mt-2 flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>+3.2% compared to Term 1 Baseline</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Pass Rate</span>
            <Award className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-3xl font-black text-emerald-600 mt-2">{analytics.pass_percentage}%</p>
          <p className="text-[11px] text-slate-400 mt-2">
            {Math.round((analytics.pass_percentage / 100) * analytics.appeared_students)} of{' '}
            {analytics.appeared_students} students qualified
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Highest Score</span>
            <Sparkles className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-3xl font-black text-amber-500 mt-2">{analytics.highest_score}%</p>
          <p className="text-[11px] text-slate-400 mt-2">
            Top Student: {analytics.top_performers[0]?.student_name || 'N/A'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Lowest Score</span>
            <ArrowDownRight className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-3xl font-black text-rose-600 mt-2">{analytics.lowest_score}%</p>
          <p className="text-[11px] text-rose-500 mt-2">Requires remedial support</p>
        </div>
      </div>

      {/* Grade Distribution Bar Chart & Score Histogram */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Grade Distribution */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-slate-700" />
              <h3 className="text-sm font-bold text-slate-900">Grade Distribution Breakdown</h3>
            </div>
            <span className="text-xs text-slate-400">Total: {analytics.appeared_students}</span>
          </div>

          <div className="space-y-3 pt-2">
            {analytics.grade_distribution.map((item) => (
              <div key={item.grade} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700">Grade {item.grade}</span>
                  <span className="text-slate-500 font-mono">
                    {item.count} student(s) ({item.percentage}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      item.grade === 'A+' || item.grade === 'A'
                        ? 'bg-emerald-500'
                        : item.grade === 'F'
                        ? 'bg-rose-500'
                        : 'bg-slate-700'
                    }`}
                    style={{ width: `${Math.max(item.percentage, 2)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Score Histogram */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-bold text-slate-900">Score Range Histogram</h3>
            </div>
            <span className="text-xs text-slate-400">Frequency Analysis</span>
          </div>

          <div className="space-y-3 pt-2">
            {analytics.score_histogram.map((bin) => {
              const binPct =
                analytics.appeared_students > 0
                  ? (bin.count / analytics.appeared_students) * 100
                  : 0;
              return (
                <div key={bin.bin} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">{bin.bin}</span>
                    <span className="text-slate-500 font-mono">{bin.count} students</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(binPct, 2)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Subject-Wise Performance & Pass Rates */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Subject-Wise Performance & Pass Rates</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {analytics.subject_averages.map((sub) => (
            <div
              key={sub.subject}
              className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2"
            >
              <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{sub.subject}</h4>
              <div>
                <span className="text-[10px] text-slate-400">Average Mark</span>
                <p className="text-xl font-black text-slate-900">{sub.average} / 100</p>
              </div>
              <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                <span className="text-slate-500">Pass Rate:</span>
                <span className="font-bold text-emerald-700">{sub.pass_rate}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Ranked Performers (Top 5 & Lowest 5) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Performers */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-900">Top Performers (Cohort Laurels)</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-medium">
                  <th className="py-2">Rank</th>
                  <th className="py-2">Student</th>
                  <th className="py-2 text-center">Roll</th>
                  <th className="py-2 text-right">Percentage</th>
                  <th className="py-2 text-center">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {analytics.top_performers.map((p) => (
                  <tr key={p.student_id} className="hover:bg-slate-50/80">
                    <td className="py-2.5 font-bold font-mono text-amber-600">#{p.rank}</td>
                    <td className="py-2.5 font-semibold text-slate-900">{p.student_name}</td>
                    <td className="py-2.5 text-center font-mono text-slate-500">#{p.roll_number}</td>
                    <td className="py-2.5 text-right font-bold text-slate-900">{p.percentage}%</td>
                    <td className="py-2.5 text-center">
                      <span className="px-1.5 py-0.5 rounded font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px]">
                        {p.grade}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Lowest Performers / Remedial Focus */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-500" />
            <h3 className="text-sm font-bold text-slate-900">Remedial Focus Cohort</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-medium">
                  <th className="py-2">Roll</th>
                  <th className="py-2">Student Name</th>
                  <th className="py-2 text-right">Score</th>
                  <th className="py-2 text-center">Grade</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {analytics.lowest_performers.map((p) => (
                  <tr key={p.student_id} className="hover:bg-slate-50/80">
                    <td className="py-2.5 font-mono text-slate-500">#{p.roll_number}</td>
                    <td className="py-2.5 font-semibold text-slate-900">{p.student_name}</td>
                    <td className="py-2.5 text-right font-bold text-rose-600">{p.percentage}%</td>
                    <td className="py-2.5 text-center">
                      <span className="px-1.5 py-0.5 rounded font-bold bg-rose-50 text-rose-700 border border-rose-200 text-[10px]">
                        {p.grade}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      <span className="text-[10px] text-slate-700 font-semibold cursor-pointer hover:underline">
                        Assign Tutor
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* STATISTICAL AT-RISK STUDENT EARLY WARNING SYSTEM (AI/ML) */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">
                  At-Risk Student Diagnostic System (Statistical ML Model)
                </h3>
                <span className="text-[10px] bg-amber-400/20 text-amber-300 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                  Heuristic + Statistics
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Automatically isolates scholars exhibiting severe subject-specific variance,
                failing grades, or scores &gt;1.5 standard deviations below cohort mean.
              </p>
            </div>
          </div>

          <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold">
            {analytics.at_risk_students.length} Student(s) Flagged
          </span>
        </div>

        {analytics.at_risk_students.length === 0 ? (
          <div className="text-center py-6 text-slate-300 text-xs">
            ✨ No students in this class currently meet the at-risk threshold. All cohort members
            are performing above minimum academic benchmarks.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analytics.at_risk_students.map((st) => (
              <div
                key={st.student_id}
                className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/15 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white">{st.student_name}</h4>
                    <span className="text-xs text-slate-300">Roll #{st.roll_number}</span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      st.risk_level === 'HIGH'
                        ? 'bg-rose-500 text-white'
                        : 'bg-amber-400 text-slate-950 font-bold'
                    }`}
                  >
                    {st.risk_level} Priority Risk
                  </span>
                </div>

                <div className="text-xs text-slate-200 space-y-1">
                  <p className="text-[11px] text-amber-300 font-medium">Diagnostic Factor:</p>
                  <p className="text-xs leading-relaxed">{st.risk_factor}</p>
                </div>

                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-slate-300">Aggregated: {st.percentage}%</span>
                  <button className="px-3 py-1 bg-white hover:bg-slate-100 text-slate-950 rounded-lg text-[11px] font-bold transition cursor-pointer">
                    Schedule Parent Consultation
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
