import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { TeacherProfile } from '../../types';
import {
  Briefcase,
  Search,
  Plus,
  Edit2,
  Trash2,
  UserCheck,
  UserX,
  Clock,
  CheckCircle,
  AlertTriangle,
  X,
  Save,
  Mail,
  Phone,
} from 'lucide-react';

export const TeacherManager: React.FC = () => {
  const {
    teachers,
    classes,
    subjects,
    approveTeacherRegistration,
    adminAddTeacher,
    adminUpdateTeacher,
    adminDeleteTeacher,
  } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<TeacherProfile | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<TeacherProfile | null>(null);

  const [addForm, setAddForm] = useState({
    full_name: '',
    email: '',
    password: '',
    designation: 'Subject Lecturer',
    department: 'Mathematics & Sciences',
    qualification: 'M.Sc., B.Ed.',
    phone: '',
    office_location: 'Academic Block A',
    office_hours: 'Mon-Fri 2:00 PM - 4:00 PM',
    assigned_classes: ['Class 10'],
    assigned_subjects: ['Mathematics'],
    is_mentor: true,
  });

  const pendingTeachers = teachers.filter((t) => t.approval_status === 'PENDING');
  const activeTeachers = teachers.filter(
    (t) =>
      t.approval_status !== 'PENDING' &&
      (searchQuery === '' ||
        t.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.email.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const handleApprove = async (teacher: TeacherProfile) => {
    setBusyId(teacher.id);
    try {
      await approveTeacherRegistration(teacher.id);
      showNotice(`Approved ${teacher.full_name} (${teacher.department}). Faculty login enabled.`);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setBusyId(confirmDelete.id);
    try {
      await adminDeleteTeacher(confirmDelete.id);
      showNotice(`Removed faculty member ${confirmDelete.full_name} and revoked portal access.`);
      setConfirmDelete(null);
    } finally {
      setBusyId(null);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminAddTeacher({
      ...addForm,
      password: addForm.password.length >= 10 ? addForm.password : undefined,
    });
    setIsAddOpen(false);
    showNotice(`Added faculty member ${addForm.full_name} to active directory.`);
    setAddForm({
      full_name: '',
      email: '',
      password: '',
      designation: 'Subject Lecturer',
      department: 'Mathematics & Sciences',
      qualification: 'M.Sc., B.Ed.',
      phone: '',
      office_location: 'Academic Block A',
      office_hours: 'Mon-Fri 2:00 PM - 4:00 PM',
      assigned_classes: ['Class 10'],
      assigned_subjects: ['Mathematics'],
      is_mentor: true,
    });
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeacher) return;
    await adminUpdateTeacher(editingTeacher.id, {
      full_name: editingTeacher.full_name,
      designation: editingTeacher.designation,
      department: editingTeacher.department,
      qualification: editingTeacher.qualification,
      phone: editingTeacher.phone,
      office_hours: editingTeacher.office_hours,
      assigned_classes: editingTeacher.assigned_classes,
      assigned_subjects: editingTeacher.assigned_subjects,
      is_mentor: editingTeacher.is_mentor,
      status: editingTeacher.status,
    });
    setEditingTeacher(null);
    showNotice('Faculty profile updated successfully.');
  };

  const toggleSelection = (list: string[], item: string): string[] =>
    list.includes(item) ? list.filter((i) => i !== item) : [...list, item];

  return (
    <div className="space-y-6">
      {notice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Pending Faculty Registration Queue */}
      {pendingTeachers.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 shadow-2xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-amber-200/80">
            <div className="w-8 h-8 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center font-bold">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900">
                Pending Teacher &amp; Faculty Approvals ({pendingTeachers.length})
              </h3>
              <p className="text-[11px] text-amber-900">
                Faculty registrations require Administrator approval before accessing the Teacher Portal.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pendingTeachers.map((tch) => (
              <div
                key={tch.id}
                className="bg-white border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-xs truncate">{tch.full_name}</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                      PENDING
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-mono truncate">{tch.email}</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    {tch.designation} • <strong>{tch.department}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busyId === tch.id}
                    onClick={() => handleApprove(tch)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition disabled:opacity-50"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId === tch.id}
                    onClick={() => setConfirmDelete(tch)}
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

      {/* Header & Search */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-700 font-bold text-xs uppercase tracking-wider">
            <Briefcase className="w-4 h-4" />
            <span>Faculty &amp; Teachers Directory</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 mt-0.5">
            All Teachers &amp; Class Mentors ({activeTeachers.length})
          </h2>
          <p className="text-xs text-slate-500">
            Assign classes and subjects, manage mentor status, approve new faculty, or revoke access.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search name, department..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-56 pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-slate-900"
            />
          </div>

          <button
            onClick={() => setIsAddOpen(true)}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4 text-amber-400" />
            <span>Add Teacher</span>
          </button>
        </div>
      </div>

      {/* Teachers Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-100/60 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Faculty Name &amp; Role</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Assigned Classes &amp; Subjects</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {activeTeachers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400">
                    No matching teachers found.
                  </td>
                </tr>
              ) : (
                activeTeachers.map((tch) => (
                  <tr key={tch.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4 font-mono font-bold text-slate-700">{tch.employee_id}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            tch.photo_url ||
                            'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80'
                          }
                          alt={tch.full_name}
                          className="w-9 h-9 rounded-full object-cover border border-slate-200"
                        />
                        <div>
                          <p className="font-bold text-slate-900">{tch.full_name}</p>
                          <p className="text-[11px] text-amber-700 font-medium">{tch.designation}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-medium">
                      <p>{tch.department}</p>
                      <p className="text-[10px] text-slate-400">{tch.qualification}</p>
                    </td>
                    <td className="py-3 px-4 space-y-1">
                      <div className="flex flex-wrap gap-1">
                        {tch.assigned_classes.map((c) => (
                          <span key={c} className="px-1.5 py-0.5 rounded bg-slate-900 text-white text-[10px] font-bold">
                            {c}
                          </span>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {tch.assigned_subjects.map((s) => (
                          <span key={s} className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold">
                            {s}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[11px] text-slate-600 space-y-0.5">
                      <div className="flex items-center gap-1 font-mono">
                        <Mail className="w-3 h-3 text-slate-400" />
                        <span>{tch.email}</span>
                      </div>
                      {tch.phone && (
                        <div className="flex items-center gap-1 font-mono text-slate-400">
                          <Phone className="w-3 h-3" />
                          <span>{tch.phone}</span>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          tch.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {tch.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setEditingTeacher(tch)}
                          className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
                          title="Edit Faculty Profile"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setConfirmDelete(tch)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                          title="Remove Teacher"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Teacher Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Appoint New Teacher / Faculty</h3>
              <button onClick={() => setIsAddOpen(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={addForm.full_name}
                    onChange={(e) => setAddForm({ ...addForm, full_name: e.target.value })}
                    placeholder="e.g. Prof. Meera Nair"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Faculty Email *</label>
                  <input
                    type="email"
                    required
                    value={addForm.email}
                    onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                    placeholder="faculty@academiapro.edu"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Department *</label>
                  <input
                    type="text"
                    required
                    value={addForm.department}
                    onChange={(e) => setAddForm({ ...addForm, department: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Designation *</label>
                  <input
                    type="text"
                    required
                    value={addForm.designation}
                    onChange={(e) => setAddForm({ ...addForm, designation: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Phone</label>
                  <input
                    type="text"
                    value={addForm.phone}
                    onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                    placeholder="+1 (555) 234-5678"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Initial Password (min 10)</label>
                  <input
                    type="password"
                    value={addForm.password}
                    onChange={(e) => setAddForm({ ...addForm, password: e.target.value })}
                    placeholder="Optional (min 10 chars)"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Assign Classes</label>
                <div className="flex flex-wrap gap-1.5">
                  {classes.slice(7).map((cls) => (
                    <button
                      type="button"
                      key={cls.id}
                      onClick={() =>
                        setAddForm({ ...addForm, assigned_classes: toggleSelection(addForm.assigned_classes, cls.name) })
                      }
                      className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer border ${
                        addForm.assigned_classes.includes(cls.name)
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {cls.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Assign Subjects</label>
                <div className="flex flex-wrap gap-1.5">
                  {subjects.map((sub) => (
                    <button
                      type="button"
                      key={sub.id}
                      onClick={() =>
                        setAddForm({ ...addForm, assigned_subjects: toggleSelection(addForm.assigned_subjects, sub.name) })
                      }
                      className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer border ${
                        addForm.assigned_subjects.includes(sub.name)
                          ? 'bg-amber-600 text-white border-amber-600'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {sub.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-bold cursor-pointer"
                >
                  Create &amp; Approve Faculty
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Teacher Modal */}
      {editingTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Edit Faculty Assignment</h3>
              <button onClick={() => setEditingTeacher(null)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editingTeacher.full_name}
                  onChange={(e) => setEditingTeacher({ ...editingTeacher, full_name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Department</label>
                  <input
                    type="text"
                    required
                    value={editingTeacher.department}
                    onChange={(e) => setEditingTeacher({ ...editingTeacher, department: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Designation</label>
                  <input
                    type="text"
                    required
                    value={editingTeacher.designation}
                    onChange={(e) => setEditingTeacher({ ...editingTeacher, designation: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Assigned Classes</label>
                <div className="flex flex-wrap gap-1.5">
                  {classes.map((cls) => (
                    <button
                      type="button"
                      key={cls.id}
                      onClick={() =>
                        setEditingTeacher({
                          ...editingTeacher,
                          assigned_classes: toggleSelection(editingTeacher.assigned_classes, cls.name),
                        })
                      }
                      className={`px-2 py-1 rounded-lg font-semibold cursor-pointer border ${
                        editingTeacher.assigned_classes.includes(cls.name)
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {cls.name}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Assigned Subjects</label>
                <div className="flex flex-wrap gap-1.5">
                  {subjects.map((sub) => (
                    <button
                      type="button"
                      key={sub.id}
                      onClick={() =>
                        setEditingTeacher({
                          ...editingTeacher,
                          assigned_subjects: toggleSelection(editingTeacher.assigned_subjects, sub.name),
                        })
                      }
                      className={`px-2 py-1 rounded-lg font-semibold cursor-pointer border ${
                        editingTeacher.assigned_subjects.includes(sub.name)
                          ? 'bg-amber-600 text-white border-amber-600'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {sub.name}
                    </button>
                  ))}
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingTeacher(null)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-bold cursor-pointer flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5 text-amber-400" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="text-base font-bold text-slate-900">Remove Faculty Account?</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Removing <strong>{confirmDelete.full_name}</strong> ({confirmDelete.email}) permanently revokes their Teacher Portal access.
            </p>
            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg cursor-pointer"
              >
                Remove Teacher
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
