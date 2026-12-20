import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { ExcelParsedRow, ExcelValidationReport } from '../../types';
import {
  UploadCloud,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  Download,
  Eye,
  Send,
  RotateCcw,
  Check,
  Sparkles,
  Edit3,
  Save,
} from 'lucide-react';

interface ResultsUploadManagerProps {
  teacherMode?: boolean;
}

export const ResultsUploadManager: React.FC<ResultsUploadManagerProps> = ({ teacherMode = false }) => {
  const {
    classes,
    exams,
    subjects,
    students,
    results,
    resultBatches,
    parseAndValidateExcelData,
    validateExcelFileRemote,
    saveDraftResults,
    saveManualStudentMarks,
    publishResultBatch,
    unpublishResultBatch,
  } = useData();

  const { currentUser } = useAuth();
  const adminEmail = currentUser?.email || 'admin@academiapro.edu';

  const [selectedClassId, setSelectedClassId] = useState<string>('cls_10');
  const [selectedSection, setSelectedSection] = useState<string>('A');
  const [selectedExamId, setSelectedExamId] = useState<string>(exams[0]?.id || 'exam_term1');

  // Upload & Preview states
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsedRows, setParsedRows] = useState<ExcelParsedRow[]>([]);
  const [validationReport, setValidationReport] = useState<ExcelValidationReport | null>(null);
  const [savedBatchId, setSavedBatchId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  // Manual single-student entry states
  const [manualStudentId, setManualStudentId] = useState<string>('');
  const [manualMarks, setManualMarks] = useState<Record<string, number>>({});

  // Publish Dialog states
  const [isPublishDialogOpen, setIsPublishDialogOpen] = useState<boolean>(false);
  const [hasReviewedCheck, setHasReviewedCheck] = useState<boolean>(false);

  const selectedClass = classes.find((c) => c.id === selectedClassId);
  const selectedExam = exams.find((e) => e.id === selectedExamId);

  const classRoster = students.filter(
    (s) =>
      s.class_id === selectedClassId &&
      s.section === selectedSection &&
      s.status === 'ACTIVE' &&
      s.approval_status !== 'PENDING'
  );

  // Existing batch for this class/section/exam
  const activeBatch = resultBatches.find(
    (b) =>
      b.class_id === selectedClassId &&
      b.section === selectedSection &&
      b.exam_id === selectedExamId
  );

  const showSuccess = (msg: string) => {
    setErrorBanner(null);
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleSelectManualStudent = (studentId: string) => {
    setManualStudentId(studentId);
    const existing: Record<string, number> = {};
    subjects.forEach((sub) => {
      const found = results.find(
        (r) =>
          r.student_id === studentId &&
          r.subject_id === sub.id &&
          (!r.exam_id || r.exam_id === selectedExamId)
      );
      existing[sub.code] = found ? found.marks_obtained : 75;
    });
    setManualMarks(existing);
  };

  const handleSaveManualMarks = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualStudentId) return;
    setIsBusy(true);
    setErrorBanner(null);
    try {
      await saveManualStudentMarks(manualStudentId, selectedExamId, manualMarks);
      const st = classRoster.find((s) => s.id === manualStudentId);
      showSuccess(`Saved marks for ${st?.full_name || 'student'} into examination draft repository.`);
    } catch (err: any) {
      setErrorBanner(err?.message || 'Unable to save manual student marks.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleDownloadTemplate = () => {
    const header = ['Roll No', 'Student Name', ...subjects.map((s) => s.code)].join(',');
    const sampleRows = classRoster.map((st) =>
      [st.roll_number ?? '', `"${st.full_name}"`, ...subjects.map(() => '')].join(',')
    );

    const csvContent = 'data:text/csv;charset=utf-8,' + [header, ...sampleRows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `AcademiaPro_Marks_Template_${selectedClass?.name || 'Class'}_Sec${selectedSection}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleLoadSampleData = () => {
    const header = ['Roll No', 'Student Name', ...subjects.map((s) => s.code)].join(',');
    const rows = classRoster.map((st, i) => {
      const marks = subjects.map((_sub, sIdx) => {
        if (i === 4 && sIdx === 0) return 35;
        return 75 + ((i * 3 + sIdx * 5) % 24);
      });
      return [st.roll_number ?? i + 1, `"${st.full_name}"`, ...marks].join(',');
    });

    const csvData = [header, ...rows].join('\n');
    setFileName(`Sample_${selectedClass?.name}_Sec${selectedSection}_Scores.csv`);

    const result = parseAndValidateExcelData(
      csvData,
      `Sample_${selectedClass?.name}.csv`,
      selectedClassId,
      selectedSection,
      selectedExamId
    );

    setParsedRows(result.rows);
    setValidationReport(result.report);
    setErrorBanner(null);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validExtensions = ['.xlsx', '.xls', '.csv'];
    const hasValidExt = validExtensions.some((ext) => file.name.toLowerCase().endsWith(ext));
    if (!hasValidExt) {
      setErrorBanner('Security policy error: Only .xlsx, .xls or verified .csv files are permitted.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorBanner('File size exceeds 5MB security limit.');
      return;
    }

    setFileName(file.name);
    setErrorBanner(null);
    setIsBusy(true);
    try {
      const result = await validateExcelFileRemote(file, selectedClassId, selectedSection);
      setParsedRows(result.rows);
      setValidationReport(result.report);
    } catch (err: any) {
      setErrorBanner(err?.message || 'Unable to parse spreadsheet on server.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleCellEdit = (rowIndex: number, subjectCode: string, val: string) => {
    setParsedRows((prev) => {
      const next = prev.map((row) => {
        if (row.row_index !== rowIndex) return row;

        const numVal = parseFloat(val);
        const updatedMarks = { ...row.marks, [subjectCode]: isNaN(numVal) ? null : numVal };

        const newErrors: string[] = [];
        if (!row.roll_number) newErrors.push('Missing roll number');

        subjects.forEach((s) => {
          const m = updatedMarks[s.code];
          if (m === null || m === undefined) {
            newErrors.push(`Missing ${s.name}`);
          } else if (m < 0 || m > s.max_marks) {
            newErrors.push(`${s.name} out of bounds (0-${s.max_marks}): ${m}`);
          }
        });

        return {
          ...row,
          marks: updatedMarks,
          errors: newErrors,
          is_valid: newErrors.length === 0,
        };
      });

      if (validationReport) {
        setValidationReport({
          ...validationReport,
          valid_rows: next.filter((r) => r.is_valid).length,
          error_rows: next.filter((r) => !r.is_valid).length,
        });
      }
      return next;
    });
  };

  const handleSaveDraft = async () => {
    if (parsedRows.length === 0) return;
    setIsBusy(true);
    setErrorBanner(null);
    try {
      const batch = await saveDraftResults(
        selectedClassId,
        selectedSection,
        selectedExamId,
        parsedRows,
        adminEmail
      );
      setSavedBatchId(batch.id);
      showSuccess(`Saved DRAFT v${batch.version} for ${selectedClass?.name} Section ${selectedSection}.`);
    } catch (err: any) {
      setErrorBanner(err?.message || 'Failed to save draft batch.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleConfirmPublish = async () => {
    setIsBusy(true);
    setErrorBanner(null);
    try {
      if (!savedBatchId && !activeBatch?.id) {
        const batch = await saveDraftResults(
          selectedClassId,
          selectedSection,
          selectedExamId,
          parsedRows,
          adminEmail
        );
        await publishResultBatch(batch.id, adminEmail);
      } else {
        await publishResultBatch(savedBatchId || activeBatch!.id, adminEmail);
      }
      setIsPublishDialogOpen(false);
      setHasReviewedCheck(false);
      showSuccess(`Published results officially for ${selectedClass?.name} Section ${selectedSection}.`);
    } catch (err: any) {
      setErrorBanner(err?.message || 'Publishing failed.');
    } finally {
      setIsBusy(false);
    }
  };

  const hasErrors = parsedRows.some((r) => !r.is_valid);

  return (
    <div className="space-y-8">
      {statusMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {errorBanner && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorBanner}</span>
        </div>
      )}

      {/* Configuration Header & Scope Selection */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Examination Governance
            </span>
            <h2 className="text-xl font-black text-slate-900 mt-0.5">
              {teacherMode
                ? 'Student Marks Entry & Draft Spreadsheet Studio'
                : 'Excel Results Upload & Board Publishing Studio'}
            </h2>
            <p className="text-xs text-slate-500">
              {teacherMode
                ? 'Faculty can upload draft spreadsheets or update individual student marks for review and publication.'
                : 'Authorized administrators can import, validate, draft, and publish term marks.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {activeBatch ? (
              <div
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                  activeBatch.status === 'PUBLISHED'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-current" />
                <span>
                  Status: {activeBatch.status} (v{activeBatch.version})
                </span>
                {!teacherMode && activeBatch.status === 'PUBLISHED' && (
                  <button
                    onClick={() => unpublishResultBatch(activeBatch.id, adminEmail)}
                    className="ml-2 text-[10px] bg-white px-2 py-0.5 rounded border border-emerald-300 text-emerald-900 hover:bg-emerald-100 cursor-pointer"
                  >
                    Unpublish / Revise
                  </button>
                )}
              </div>
            ) : (
              <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-medium">
                No Existing Results Batch
              </span>
            )}
          </div>
        </div>

        {/* Target Scope Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Target Class</label>
            <select
              value={selectedClassId}
              onChange={(e) => {
                setSelectedClassId(e.target.value);
                setParsedRows([]);
                setValidationReport(null);
                setManualStudentId('');
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:outline-hidden focus:border-slate-900"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Target Section</label>
            <select
              value={selectedSection}
              onChange={(e) => {
                setSelectedSection(e.target.value);
                setParsedRows([]);
                setValidationReport(null);
                setManualStudentId('');
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:outline-hidden focus:border-slate-900"
            >
              <option value="A">Section A</option>
              <option value="B">Section B</option>
              <option value="C">Section C</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Examination Term
            </label>
            <select
              value={selectedExamId}
              onChange={(e) => {
                setSelectedExamId(e.target.value);
                setParsedRows([]);
                setValidationReport(null);
                setManualStudentId('');
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:outline-hidden focus:border-slate-900"
            >
              {exams.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Quick Manual Student Marks Entry */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Edit3 className="w-4 h-4 text-amber-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Individual Student Marks Entry ({selectedClass?.name} Sec {selectedSection})
            </h3>
          </div>
          <span className="text-[11px] text-slate-400">
            Updates live marks directly in database
          </span>
        </div>

        <form onSubmit={handleSaveManualMarks} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Select Student</label>
              <select
                value={manualStudentId}
                onChange={(e) => handleSelectManualStudent(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900"
              >
                <option value="">-- Choose a student --</option>
                {classRoster.map((st) => (
                  <option key={st.id} value={st.id}>
                    #{st.roll_number ?? '?'} — {st.full_name}
                  </option>
                ))}
              </select>
            </div>

            {manualStudentId &&
              subjects.map((sub) => (
                <div key={sub.id}>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1 truncate">
                    {sub.code} (/{sub.max_marks})
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={sub.max_marks}
                    required
                    value={manualMarks[sub.code] ?? 0}
                    onChange={(e) =>
                      setManualMarks({ ...manualMarks, [sub.code]: Number(e.target.value) })
                    }
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-900"
                  />
                </div>
              ))}
          </div>

          {manualStudentId && (
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isBusy}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5 text-amber-400" />
                <span>Save Student Marks</span>
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Upload & Action Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-white rounded-2xl border-2 border-dashed border-slate-300 hover:border-slate-500 transition p-8 text-center flex flex-col items-center justify-center space-y-3 relative group">
          <input
            type="file"
            accept=".xlsx, .xls, .csv"
            onChange={handleFileUpload}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />
          <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center group-hover:scale-110 transition">
            <UploadCloud className="w-7 h-7" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">
              {isBusy ? 'Validating spreadsheet on server...' : 'Drag & Drop your Excel Marks Sheet here, or '}
              {!isBusy && <span className="text-slate-900 font-semibold underline">browse files</span>}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Supports .xlsx, .xls, .csv • Parsed via Python openpyxl &amp; pandas
            </p>
          </div>
          {fileName && (
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-100 rounded-lg text-xs font-mono text-slate-700">
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>Loaded: {fileName}</span>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 bg-slate-50 rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Template &amp; Sample Sheet
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Ensure row roll numbers match active students registered in{' '}
              <strong>{selectedClass?.name} - {selectedSection}</strong>.
            </p>
          </div>

          <div className="space-y-2">
            <button
              onClick={handleDownloadTemplate}
              className="w-full py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer shadow-2xs"
            >
              <Download className="w-3.5 h-3.5 text-slate-700" />
              <span>Download Class Roster Template</span>
            </button>

            <button
              onClick={handleLoadSampleData}
              className="w-full py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Load Sample Marks Sheet</span>
            </button>
          </div>
        </div>
      </div>

      {/* VALIDATION REPORT SUMMARY */}
      {validationReport && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-slate-700" />
              <h3 className="text-sm font-bold text-slate-900">
                Server Validation &amp; Integrity Inspection
              </h3>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">Rows parsed: {validationReport.total_rows}</span>
              <span className="w-1 h-1 rounded-full bg-slate-300" />
              <span className="text-emerald-600 font-bold">
                Valid: {validationReport.valid_rows}
              </span>
              <span className="w-1 h-1 rounded-full bg-slate-300" />
              <span
                className={`font-bold ${
                  validationReport.error_rows > 0 ? 'text-rose-600' : 'text-slate-500'
                }`}
              >
                Errors: {validationReport.error_rows}
              </span>
            </div>
          </div>

          {hasErrors ? (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold">
                <AlertCircle className="w-4 h-4 text-rose-600" />
                <span>Validation Anomalies Detected in Spreadsheet</span>
              </div>
              <ul className="list-disc pl-5 space-y-1 text-[11px] text-rose-700">
                {validationReport.unmatched_roll_numbers.length > 0 && (
                  <li>
                    Unrecognized roll numbers (not in roster):{' '}
                    <strong>{validationReport.unmatched_roll_numbers.join(', ')}</strong>
                  </li>
                )}
                {validationReport.duplicate_roll_numbers.length > 0 && (
                  <li>
                    Duplicate roll numbers in sheet:{' '}
                    <strong>{validationReport.duplicate_roll_numbers.join(', ')}</strong>
                  </li>
                )}
                {validationReport.out_of_range_marks.length > 0 && (
                  <li>
                    Marks out of allowed 0-100 range in {validationReport.out_of_range_marks.length}{' '}
                    cell(s). Correct values in the preview table below.
                  </li>
                )}
              </ul>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                All {validationReport.total_rows} student records passed validation checks! Ready to save as DRAFT or publish.
              </span>
            </div>
          )}
        </div>
      )}

      {/* PREVIEW & INLINE EDITING TABLE */}
      {parsedRows.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden space-y-0">
          <div className="p-4 bg-slate-50/80 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Interactive Preview &amp; Cell Correction
              </h3>
              <p className="text-[11px] text-slate-500">
                Erroneous cells are highlighted in red. Click any score cell to correct values directly inline.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleSaveDraft}
                disabled={isBusy}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border border-slate-200 disabled:opacity-50"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-600" />
                <span>Save as DRAFT (v{(activeBatch?.version || 0) + 1})</span>
              </button>

              {!teacherMode && (
                <button
                  onClick={() => setIsPublishDialogOpen(true)}
                  disabled={hasErrors || isBusy}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Confirm &amp; Publish Results</span>
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-100/60 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  <th className="py-3 px-4 text-center">Row</th>
                  <th className="py-3 px-4 text-center">Roll No</th>
                  <th className="py-3 px-4">Student Name</th>
                  {subjects.map((sub) => (
                    <th key={sub.id} className="py-3 px-4 text-center">
                      <div>{sub.name}</div>
                      <span className="text-[9px] text-slate-400 font-normal">Max {sub.max_marks}</span>
                    </th>
                  ))}
                  <th className="py-3 px-4 text-center">Validation Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {parsedRows.map((row) => (
                  <tr
                    key={row.row_index}
                    className={`transition ${!row.is_valid ? 'bg-rose-50/40' : 'hover:bg-slate-50/80'}`}
                  >
                    <td className="py-2.5 px-4 text-center text-slate-400 font-mono text-[11px]">
                      {row.row_index}
                    </td>
                    <td className="py-2.5 px-4 text-center font-bold font-mono text-slate-900">
                      #{row.roll_number ?? '—'}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-800">{row.student_name}</td>

                    {subjects.map((sub) => {
                      const val = row.marks[sub.code];
                      const isOutOfRange = val !== null && (val < 0 || val > sub.max_marks);
                      const isMissing = val === null || val === undefined;

                      return (
                        <td key={sub.id} className="py-2.5 px-2 text-center">
                          <input
                            type="number"
                            value={val ?? ''}
                            onChange={(e) =>
                              handleCellEdit(row.row_index, sub.code, e.target.value)
                            }
                            className={`w-16 px-2 py-1 text-center font-mono font-bold rounded-lg text-xs transition focus:outline-hidden ${
                              isOutOfRange || isMissing
                                ? 'bg-rose-100 text-rose-900 border-2 border-rose-400 focus:border-rose-600'
                                : 'bg-slate-50 hover:bg-white focus:bg-white text-slate-900 border border-slate-200 focus:border-slate-900'
                            }`}
                          />
                        </td>
                      );
                    })}

                    <td className="py-2.5 px-4 text-center">
                      {row.is_valid ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                          <Check className="w-3.5 h-3.5" />
                          <span>Valid</span>
                        </span>
                      ) : (
                        <span
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 cursor-help"
                          title={row.errors.join('; ')}
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Errors ({row.errors.length})</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FINAL PUBLISH CONFIRMATION DIALOG */}
      {isPublishDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-200">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center">
                <Send className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-black text-slate-900">
                Publish Examination Results Officially?
              </h3>
              <p className="text-xs text-slate-500">
                Target: <strong>{selectedClass?.name} Section {selectedSection}</strong> •{' '}
                <strong>{selectedExam?.name}</strong>
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 font-semibold text-slate-700">
                <span>Roster Students Covered:</span>
                <span className="font-mono">{parsedRows.length} Students</span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 font-semibold text-slate-700">
                <span>Batch Release Version:</span>
                <span className="font-mono">v{(activeBatch?.version || 0) + 1}.0</span>
              </div>
              <div className="flex items-center justify-between font-semibold text-slate-700">
                <span>Visibility Impact:</span>
                <span className="text-emerald-700 font-bold">Instant Online Release</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Once published, students in this class will immediately be able to view their scores
                and generate official PDF transcripts. You may unpublish at any time.
              </span>
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={hasReviewedCheck}
                onChange={(e) => setHasReviewedCheck(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded text-slate-900 focus:ring-slate-900"
              />
              <span className="text-xs text-slate-700 font-medium">
                I certify that I have reviewed the scores for {selectedClass?.name} Sec-{selectedSection}{' '}
                and authorize board publication.
              </span>
            </label>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsPublishDialogOpen(false)}
                className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Cancel Review
              </button>

              <button
                type="button"
                disabled={!hasReviewedCheck || isBusy}
                onClick={handleConfirmPublish}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl shadow-md cursor-pointer transition flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                <span>Confirm &amp; Publish Now</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
