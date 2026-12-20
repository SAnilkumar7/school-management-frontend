import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { StudentProfile } from '../../types';
import {
  User,
  Phone,
  MapPin,
  Calendar,
  Save,
  CheckCircle,
  Sparkles,
  Camera,
  Info,
} from 'lucide-react';

interface StudentProfileFormProps {
  onSaved: () => void;
  isInitialOnboarding?: boolean;
}

export const StudentProfileForm: React.FC<StudentProfileFormProps> = ({
  onSaved,
  isInitialOnboarding = false,
}) => {
  const { currentStudent, updateCurrentStudentProfile, currentUser } = useAuth();
  const { classes, createOrUpdateStudentProfile } = useData();

  const [formData, setFormData] = useState({
    full_name: currentStudent?.full_name || '',
    class_id: currentStudent?.class_id || 'cls_10',
    section: currentStudent?.section || 'A',
    date_of_birth: currentStudent?.date_of_birth || '2009-05-15',
    gender: (currentStudent?.gender || 'MALE') as 'MALE' | 'FEMALE' | 'OTHER',
    guardian_name: currentStudent?.guardian_name || '',
    guardian_phone: currentStudent?.guardian_phone || '',
    address: currentStudent?.address || '',
    photo_url: currentStudent?.photo_url || '',
  });

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(currentStudent?.photo_url || null);

  const selectedClass = classes.find((c) => c.id === formData.class_id);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPhotoPreview(result);
        setFormData((prev) => ({ ...prev, photo_url: result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const targetClass = classes.find((c) => c.id === formData.class_id);
    const className = targetClass?.name || 'Class 10';

    const savedProfile = await createOrUpdateStudentProfile({
      id: currentStudent?.id,
      user_id: currentUser?.id || 'usr_unknown',
      full_name: formData.full_name,
      academic_year: '2025-2026',
      class_id: formData.class_id,
      class_name: className,
      section: formData.section,
      roll_number: currentStudent?.roll_number ?? null,
      date_of_birth: formData.date_of_birth,
      gender: formData.gender,
      guardian_name: formData.guardian_name,
      guardian_phone: formData.guardian_phone,
      address: formData.address,
      photo_url: photoPreview || undefined,
      is_profile_completed: true,
      status: 'ACTIVE',
    });

    updateCurrentStudentProfile(savedProfile);
    setSavedSuccess(true);

    setTimeout(() => {
      setSavedSuccess(false);
      onSaved();
    }, 1200);
  };

  const isLocked = selectedClass?.is_roll_locked;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden max-w-3xl mx-auto">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-900 p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
              {isInitialOnboarding ? 'Official Admission Onboarding' : 'Student Record'}
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white mt-0.5">
              {isInitialOnboarding ? 'Complete Your Student Profile' : 'Edit Profile Information'}
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              Data entered here synchronizes immediately into the administrative roster.
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-amber-300" />
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
        {savedSuccess && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">
              Profile updated and stored in database! Record is now immediately visible to administrators.
            </span>
          </div>
        )}

        {/* Photo Upload Section */}
        <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-slate-100">
          <div className="relative group">
            <div className="w-24 h-24 rounded-2xl overflow-hidden bg-slate-100 border-2 border-slate-200 flex items-center justify-center">
              {photoPreview ? (
                <img src={photoPreview} alt="Student avatar" className="w-full h-full object-cover" />
              ) : (
                <User className="w-10 h-10 text-slate-400" />
              )}
            </div>
            <label className="absolute bottom-1 right-1 p-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg shadow cursor-pointer transition">
              <Camera className="w-3.5 h-3.5 text-amber-400" />
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>
          <div className="space-y-1 text-center sm:text-left">
            <h4 className="text-xs font-bold text-slate-800">Official Student Photograph</h4>
            <p className="text-[11px] text-slate-500">
              Upload a clear frontal portrait (JPG/PNG). Used for your official PDF report card and campus ID card.
            </p>
          </div>
        </div>

        {/* Roll Number Policy Notice */}
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5 text-xs text-slate-900">
          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-[11px] leading-relaxed">
            <span className="font-bold">Automated Roll Number Allocation:</span>{' '}
            {isLocked ? (
              <span>
                Roll numbers for <strong className="text-slate-900">{selectedClass?.name}</strong> are currently <strong>LOCKED</strong>.
                You will receive the next sequential roll number upon registration.
              </span>
            ) : (
              <span>
                Roll numbers for <strong className="text-slate-900">{selectedClass?.name}</strong> are <strong>DYNAMIC</strong>.
                Your roll number will be calculated alphabetically with classmates until the administrator freezes the roster.
              </span>
            )}
          </div>
        </div>

        {/* Form Fields Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Full Legal Name *
            </label>
            <input
              type="text"
              required
              disabled={!isInitialOnboarding && !!currentStudent?.full_name}
              placeholder="e.g. Aarav Sharma"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              className={`w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:border-slate-900 ${
                !isInitialOnboarding && !!currentStudent?.full_name ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            />
            {!isInitialOnboarding && (
              <span className="text-[10px] text-slate-400">Name modification requires admin authorization.</span>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Assigned Class *
            </label>
            <select
              value={formData.class_id}
              disabled={!isInitialOnboarding && !!currentStudent?.class_id}
              onChange={(e) => setFormData({ ...formData, class_id: e.target.value })}
              className={`w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:border-slate-900 ${
                !isInitialOnboarding && !!currentStudent?.class_id ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.is_roll_locked ? '(Rolls Locked)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Section *</label>
            <select
              value={formData.section}
              disabled={!isInitialOnboarding && !!currentStudent?.section}
              onChange={(e) => setFormData({ ...formData, section: e.target.value })}
              className={`w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:border-slate-900 ${
                !isInitialOnboarding && !!currentStudent?.section ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              <option value="A">Section A</option>
              <option value="B">Section B</option>
              <option value="C">Section C</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Gender *</label>
            <select
              value={formData.gender}
              onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:border-slate-900"
            >
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Date of Birth *
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="date"
                required
                value={formData.date_of_birth}
                onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:border-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Guardian / Parent Full Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Rajesh Sharma"
              value={formData.guardian_name}
              onChange={(e) => setFormData({ ...formData, guardian_name: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:border-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Guardian Emergency Phone *
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="tel"
                required
                placeholder="+1 (555) 019-2834"
                value={formData.guardian_phone}
                onChange={(e) => setFormData({ ...formData, guardian_phone: e.target.value })}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:border-slate-900"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Residential Address *
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                required
                placeholder="Street address, Apartment / Suite, City, State, ZIP"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:border-slate-900"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <p className="text-[11px] text-slate-400">
            * Indicates mandatory student record field.
          </p>

          <button
            type="submit"
            className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow-xs transition flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4 text-amber-400" />
            <span>Save Profile & Confirm Enrollment</span>
          </button>
        </div>
      </form>
    </div>
  );
};
