import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { StudentProfile } from '../../types';
import {
  Users,
  Lock,
  Unlock,
  RefreshCw,
  Search,
  Edit2,
  Trash2,
  AlertTriangle,
  X,
  Save,
  CheckCircle,
  Plus,
  UserCheck,
  UserX,
  Clock,
} from 'lucide-react';

interface ClassManagerProps {
  readOnly?: boolean;
}

export const ClassManager: React.FC<ClassManagerProps> = ({ readOnly = false }) => {
  const {
    classes,
    students,
    toggleRollNumberLock,
    recalculateRollNumbers,
    adminUpdateStudent,
    adminDeleteStudent,
    createOrUpdateStudentProfile,
    approveStudentRegistration,
    rejectStudentRegistration,
  } = useData();

  const { currentUser } = useAuth();
  const adminEmail = currentUser?.email || 'admin@academiapro.edu';

  const [selectedClassId, setSelectedClassId] = useState<string>('cls_10');
  const [selectedSection, setSelectedSection] = useState<string>('A');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortField, setSortField] = useState<'roll' | 'name'>('roll');
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Modals
  const [editingStudent, setEditingStudent] = useState<StudentProfile | null>(null);
  const [isAddStudentOpen, setIsAddStudentOpen] = useState<boolean>(false);
  const [confirmLockModal, setConfirmLockModal] = useState<boolean>(false);
  const [confirmRecalcModal, setConfirmRecalcModal] = useState<boolean>(false);
  const [confirmDeleteStudent, setConfirmDeleteStudent] = useState<StudentProfile | null>(null);

  // New Student state
  const [newStudentForm, setNewStudentForm] = useState({
    full_name: '',
    email: '',
    gender: 'MALE' as 'MALE' | 'FEMALE' | 'OTHER',
    date_of_birth: '2009-01-01',
    guardian_name: '',
    guardian_phone: '',
    address: '',
  });

  const currentClass = classes.find((c) => c.id === selectedClassId);

  const pendingStudents = students.filter((s) => s.approval_status === 'PENDING');
  const approvedStudents = students.filter((s) => s.approval_status !== 'PENDING');

  // Filter approved students by class, section, search
  const classStudents = approvedStudents.filter(
    (s) =>
      s.class_id === selectedClassId &&
      s.section === selectedSection &&
      (searchQuery === '' ||
        s.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.roll_number?.toString() === searchQuery)
  );

  // Sort
  const sortedStudents = [...classStudents].sort((a, b) => {
    if (sortField === 'roll') {
      return (a.roll_number || 9999) - (b.roll_number || 9999);
    }
    return a.full_name.localeCompare(b.full_name);
  });

  const showNotice = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 3500);
  };

  const handleApproveStudent = async (st: StudentProfile) => {
    setBusyId(st.id);
    try {
      await approveStudentRegistration(st.id);
      showNotice(`Approved ${st.full_name} for ${st.class_name} Section ${st.section}. Login access enabled.`);
    } finally {
      setBusyId(null);
    }
  };

  const handleRejectStudent = async (st: StudentProfile) => {
    setBusyId(st.id);
    try {
      await rejectStudentRegistration(st.id);
      showNotice(`Removed registration for ${st.full_name}.`);
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleLock = async () => {
    await toggleRollNumberLock(selectedClassId, adminEmail);
    setConfirmLockModal(false);
  };

  const handleRecalculate = async () => {
    await recalculateRollNumbers(selectedClassId, selectedSection, adminEmail);
    setConfirmRecalcModal(false);
    showNotice(`Recalculated alphabetical roll numbers for ${currentClass?.name} Section ${selectedSection}.`);
  };

  const handleSaveStudentEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    await adminUpdateStudent(
      editingStudent.id,
      {
        full_name: editingStudent.full_name,
        guardian_name: editingStudent.guardian_name,
        guardian_phone: editingStudent.guardian_phone,
        address: editingStudent.address,
        status: editingStudent.status,
      },
      adminEmail
    );
    setEditingStudent(null);
    showNotice('Student record updated and logged.');
  };

  const handleConfirmDeleteStudent = async () => {
    if (!confirmDeleteStudent) return;
    await adminDeleteStudent(confirmDeleteStudent.id, adminEmail);
    showNotice(`Removed ${confirmDeleteStudent.full_name} and revoked portal access.`);
    setConfirmDeleteStudent(null);
  };

  const handleAddStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentForm.full_name) return;

    await createOrUpdateStudentProfile({
      user_id: '',
      email: newStudentForm.email || undefined,
      full_name: newStudentForm.full_name,
      academic_year: '2025-2026',
      class_id: selectedClassId,
      class_name: currentClass?.name || 'Class',
      section: selectedSection,
      roll_number: null,
      date_of_birth: newStudentForm.date_of_birth,
      gender: newStudentForm.gender,
      guardian_name: newStudentForm.guardian_name || 'Guardian',
      guardian_phone: newStudentForm.guardian_phone || '+1 555-000-0000',
      address: newStudentForm.address || 'Campus Residence',
      is_profile_completed: true,
      status: 'ACTIVE',
    });

    setIsAddStudentOpen(false);
    showNotice(`Enrolled ${newStudentForm.full_name} into ${currentClass?.name} Section ${selectedSection}.`);
    setNewStudentForm({
      full_name: '',
      email: '',
      gender: 'MALE',
      date_of_birth: '2009-01-01',
      guardian_name: '',
      guardian_phone: '',
      address: '',
    });
  };

  return (
    <div className="space-y-6">
      {actionNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* Pending Student Registration Approvals Queue (Admin Only) */}
      {!readOnly && pendingStudents.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-amber-200/80">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center font-bold">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">
                  Pending Student Approvals ({pendingStudents.length})
                </h3>
                <p className="text-[11px] text-amber-900">
                  New student registrations verified their email OTP and require Administrator approval before logging in.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pendingStudents.map((st) => (
              <div
                key={st.id}
                className="bg-white border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-xs truncate">{st.full_name}</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                      PENDING
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-mono truncate">{st.email}</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Requested: <strong>{st.class_name}</strong> • Section {st.section}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busyId === st.id}
                    onClick={() => handleApproveStudent(st)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition disabled:opacity-50"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId === st.id}
                    onClick={() => handleRejectStudent(st)}
                    className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition disabled:opacity-50"
                  >
                    <UserX className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Class Selector Tabs (Classes 1st to 12th) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-amber-600" />
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Grade Rosters (1st to 12th)
            </span>
          </div>
          <span className="text-xs text-slate-400">
            Total Active: {approvedStudents.filter((s) => s.status === 'ACTIVE').length} students
          </span>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {classes.map((cls) => {
            const count = approvedStudents.filter((s) => s.class_id === cls.id && s.status === 'ACTIVE').length;
            const isSelected = selectedClassId === cls.id;
            return (
              <button
                key={cls.id}
                onClick={() => setSelectedClassId(cls.id)}
                className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer flex flex-col items-center min-w-[76px] ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/80'
                }`}
              >
                <span>{cls.name}</span>
                <span
                  className={`text-[10px] mt-0.5 font-normal ${
                    isSelected ? 'text-amber-300' : 'text-slate-400'
                  }`}
                >
                  {count} enrolled
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Class Control Bar & Roll Number Lock Automation */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <h2 className="text-lg font-black text-slate-900">{currentClass?.name} Roster</h2>
            <p className="text-xs text-slate-500">
              Section {selectedSection} • Academic Year 2025–2026
            </p>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {['A', 'B', 'C'].map((sec) => (
              <button
                key={sec}
                onClick={() => setSelectedSection(sec)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  selectedSection === sec
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sec {sec}
              </button>
            ))}
          </div>
        </div>

        {/* Roll Number Lock Governance */}
        {!readOnly && (
          <div className="flex flex-wrap items-center gap-3">
            {currentClass?.is_roll_locked ? (
              <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl text-xs text-amber-900">
                <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                <div>
                  <span className="font-bold">Roll Numbers Locked:</span> Frozen order. New admissions
                  receive sequential numbers.
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl text-xs text-emerald-900">
                <Unlock className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>
                  <span className="font-bold">Roll Numbers Dynamic:</span> Recalculates alphabetically
                  upon admissions.
                </div>
              </div>
            )}

            <button
              onClick={() => setConfirmLockModal(true)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs ${
                currentClass?.is_roll_locked
                  ? 'bg-amber-600 hover:bg-amber-700 text-white'
                  : 'bg-slate-900 hover:bg-slate-800 text-white'
              }`}
            >
              {currentClass?.is_roll_locked ? (
                <>
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Unlock Roster</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>Lock Roll Numbers</span>
                </>
              )}
            </button>

            <button
              onClick={() => setConfirmRecalcModal(true)}
              title="Recalculate alphabetical sequence"
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer border border-slate-200"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
              <span>Recalculate (A-Z)</span>
            </button>

            <button
              onClick={() => setIsAddStudentOpen(true)}
              className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>Add Student</span>
            </button>
          </div>
        )}
      </div>

      {/* Student List Table & Search / Filter */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 bg-slate-50/70 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by student name or roll..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs placeholder-slate-400 focus:outline-hidden focus:border-slate-900"
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Sort by:</span>
            <button
              onClick={() => setSortField('roll')}
              className={`px-2.5 py-1 rounded-md font-semibold transition cursor-pointer ${
                sortField === 'roll'
                  ? 'bg-slate-900 text-white'
                  : 'hover:bg-slate-200'
              }`}
            >
              Roll Number
            </button>
            <button
              onClick={() => setSortField('name')}
              className={`px-2.5 py-1 rounded-md font-semibold transition cursor-pointer ${
                sortField === 'name'
                  ? 'bg-slate-900 text-white'
                  : 'hover:bg-slate-200'
              }`}
            >
              Alphabetical (Name)
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-100/60 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                <th className="py-3 px-4 text-center">Roll No</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4">Gender</th>
                <th className="py-3 px-4">Guardian / Emergency Contact</th>
                <th className="py-3 px-4">Address</th>
                <th className="py-3 px-4 text-center">Status</th>
                {!readOnly && <th className="py-3 px-4 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {sortedStudents.length === 0 ? (
                <tr>
                  <td colSpan={readOnly ? 6 : 7} className="text-center py-12 text-slate-400">
                    No approved students currently registered in {currentClass?.name} Section {selectedSection}.
                  </td>
                </tr>
              ) : (
                sortedStudents.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4 text-center font-bold font-mono text-sm text-slate-900">
                      #{st.roll_number ?? '—'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-500">
                          {st.photo_url ? (
                            <img src={st.photo_url} alt="" className="w-full h-full object-cover" />
                          ) : (
                            st.full_name.charAt(0)
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{st.full_name}</p>
                          <p className="text-[10px] text-slate-400">
                            {st.email ? `${st.email} • ` : ''}DOB: {st.date_of_birth}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{st.gender}</td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-800">{st.guardian_name}</p>
                      <p className="text-[10px] text-slate-400">{st.guardian_phone}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-500 max-w-xs truncate" title={st.address}>
                      {st.address}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          st.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {st.status}
                      </span>
                    </td>
                    {!readOnly && (
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setEditingStudent(st)}
                            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition cursor-pointer"
                            title="Edit Student Record (Audit Logged)"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setConfirmDeleteStudent(st)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                            title="Remove Student & Revoke Access"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirm Student Removal Modal */}
      {confirmDeleteStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="text-base font-bold text-slate-900">Remove Student Account?</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Removing <strong>{confirmDeleteStudent.full_name}</strong> ({confirmDeleteStudent.class_name} Sec {confirmDeleteStudent.section}) will immediately revoke their portal login and remove them from the class roster. This action is audit logged.
            </p>
            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                onClick={() => setConfirmDeleteStudent(null)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDeleteStudent}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg cursor-pointer shadow-xs"
              >
                Remove Student
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lock / Unlock Confirmation Modal */}
      {confirmLockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center gap-3 text-amber-600">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="text-base font-bold text-slate-900">
                {currentClass?.is_roll_locked ? 'Unlock Roll Numbers?' : 'Lock Roll Numbers for Class?'}
              </h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {currentClass?.is_roll_locked
                ? `Unlocking ${currentClass.name} will permit alphabetical re-sequencing when new admissions are processed.`
                : `Locking ${currentClass?.name} will permanently freeze the current roll number allocations. Future students admitted into this class will receive the next sequential number (max + 1) without shifting alphabetical order.`}
            </p>
            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                onClick={() => setConfirmLockModal(false)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleToggleLock}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer shadow-xs"
              >
                Confirm State Change
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Recalculate Roll Numbers Modal */}
      {confirmRecalcModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center gap-3 text-amber-600">
              <RefreshCw className="w-6 h-6" />
              <h3 className="text-base font-bold text-slate-900">
                Recalculate Roll Numbers Alphabetically?
              </h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              This action sorts all active approved students in{' '}
              <strong>{currentClass?.name} Section {selectedSection}</strong> alphabetically by full legal name and
              re-assigns sequential roll numbers starting from #1.
            </p>
            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                onClick={() => setConfirmRecalcModal(false)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleRecalculate}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer shadow-xs flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                <span>Execute Recalculation</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Student Record Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">Edit Student Record</h3>
                <p className="text-xs text-slate-400">
                  Modifications are recorded to the immutable audit trail.
                </p>
              </div>
              <button
                onClick={() => setEditingStudent(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveStudentEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Legal Name
                </label>
                <input
                  type="text"
                  required
                  value={editingStudent.full_name}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, full_name: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-hidden focus:border-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Guardian Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editingStudent.guardian_name}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, guardian_name: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-hidden focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Guardian Phone
                  </label>
                  <input
                    type="tel"
                    required
                    value={editingStudent.guardian_phone}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, guardian_phone: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-hidden focus:border-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Residential Address
                </label>
                <input
                  type="text"
                  required
                  value={editingStudent.address}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, address: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-hidden focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Enrollment Status
                </label>
                <select
                  value={editingStudent.status}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, status: e.target.value as any })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-hidden focus:border-slate-900"
                >
                  <option value="ACTIVE">ACTIVE (Enrolled &amp; Valid)</option>
                  <option value="INACTIVE">INACTIVE (Deactivated)</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer shadow-xs flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5 text-amber-400" />
                  <span>Save &amp; Record Audit</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add New Student Modal */}
      {isAddStudentOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Enroll New Student to {currentClass?.name} ({selectedSection})
                </h3>
                <p className="text-xs text-slate-400">
                  Roll number will be generated automatically according to class lock status.
                </p>
              </div>
              <button
                onClick={() => setIsAddStudentOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddStudentSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Legal Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Zachary Bennett"
                    value={newStudentForm.full_name}
                    onChange={(e) =>
                      setNewStudentForm({ ...newStudentForm, full_name: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-hidden focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Student Email (Optional)
                  </label>
                  <input
                    type="email"
                    placeholder="student@academiapro.edu"
                    value={newStudentForm.email}
                    onChange={(e) =>
                      setNewStudentForm({ ...newStudentForm, email: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-hidden focus:border-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Gender</label>
                  <select
                    value={newStudentForm.gender}
                    onChange={(e) =>
                      setNewStudentForm({ ...newStudentForm, gender: e.target.value as any })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-hidden focus:border-slate-900"
                  >
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    required
                    value={newStudentForm.date_of_birth}
                    onChange={(e) =>
                      setNewStudentForm({ ...newStudentForm, date_of_birth: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-hidden focus:border-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Guardian Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Richard Bennett"
                    value={newStudentForm.guardian_name}
                    onChange={(e) =>
                      setNewStudentForm({ ...newStudentForm, guardian_name: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-hidden focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Guardian Phone
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+1 555-123-4567"
                    value={newStudentForm.guardian_phone}
                    onChange={(e) =>
                      setNewStudentForm({ ...newStudentForm, guardian_phone: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-hidden focus:border-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Address</label>
                <input
                  type="text"
                  required
                  placeholder="Street and City"
                  value={newStudentForm.address}
                  onChange={(e) =>
                    setNewStudentForm({ ...newStudentForm, address: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-hidden focus:border-slate-900"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddStudentOpen(false)}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer shadow-xs flex items-center gap-1.5"
                >
                  <CheckCircle className="w-3.5 h-3.5 text-amber-400" />
                  <span>Enroll &amp; Allocate Roll</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
