import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  X,
  Lock,
  Mail,
  Check,
  AlertCircle,
  ShieldCheck,
  ArrowRight,
  Clock,
  RotateCw,
  User,
  GraduationCap,
  Briefcase,
  CheckCircle2,
} from 'lucide-react';

interface StudentRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessRegistered: () => void;
}

export const StudentRegisterModal: React.FC<StudentRegisterModalProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    registerInitiate,
    verifyRegistrationOtp,
    resendOtp,
    pendingOtpEmail,
    otpCooldownSeconds,
    otpAttemptsRemaining,
  } = useAuth();
  const { classes } = useData();

  // Registration step state: 1 = Details & Password, 2 = 6-digit OTP verification, 3 = Pending Admin Approval
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [role, setRole] = useState<'STUDENT' | 'TEACHER'>('STUDENT');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Student-specific
  const [classId, setClassId] = useState('cls_10');
  const [section, setSection] = useState('A');

  // Teacher-specific
  const [department, setDepartment] = useState('Mathematics & Sciences');
  const [designation, setDesignation] = useState('Senior Subject Faculty');
  const [phone, setPhone] = useState('');

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // OTP State
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [simulatedDebugOtp, setSimulatedDebugOtp] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setStep(1);
      setRole('STUDENT');
      setFullName('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setClassId('cls_10');
      setSection('A');
      setDepartment('Mathematics & Sciences');
      setDesignation('Senior Subject Faculty');
      setPhone('');
      setErrorMessage('');
      setSuccessMessage('');
      setOtpDigits(['', '', '', '', '', '']);
      setSimulatedDebugOtp(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const getPasswordStrength = (pass: string) => {
    let score = 0;
    if (pass.length >= 10) score += 1;
    if (pass.length >= 14) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    let label = 'Very Weak';
    let color = 'bg-rose-500';
    let width = '20%';

    if (score === 2) {
      label = 'Weak';
      color = 'bg-amber-500';
      width = '40%';
    } else if (score === 3) {
      label = 'Moderate';
      color = 'bg-yellow-500';
      width = '60%';
    } else if (score === 4) {
      label = 'Strong';
      color = 'bg-emerald-500';
      width = '80%';
    } else if (score >= 5) {
      label = 'Very Strong';
      color = 'bg-emerald-600';
      width = '100%';
    }

    return { score, label, color, width };
  };

  const strength = getPasswordStrength(password);

  const handleInitiateRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!fullName.trim()) {
      setErrorMessage('Please enter your full legal name.');
      return;
    }

    if (password.length < 10) {
      setErrorMessage('Password must be at least 10 characters long as per security guidelines.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please verify both entries.');
      return;
    }

    setLoading(true);
    const res = await registerInitiate({
      email,
      password,
      role,
      full_name: fullName.trim(),
      ...(role === 'STUDENT'
        ? { class_id: classId, section }
        : { department, designation, phone }),
    });
    setLoading(false);

    if (res.success) {
      setSimulatedDebugOtp(res.debugOtp || null);
      setStep(2);
    } else {
      setErrorMessage(res.message);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newDigits = [...otpDigits];
    newDigits[index] = value.slice(-1);
    setOtpDigits(newDigits);

    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-box-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      const prevInput = document.getElementById(`otp-box-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullOtp = otpDigits.join('');
    if (fullOtp.length < 6) {
      setErrorMessage('Please enter the complete 6-digit OTP code.');
      return;
    }

    setLoading(true);
    const res = await verifyRegistrationOtp(fullOtp);
    setLoading(false);

    if (res.success) {
      setErrorMessage('');
      setSuccessMessage(res.message);
      setStep(3);
    } else {
      setErrorMessage(res.message);
    }
  };

  const handleResend = async () => {
    setErrorMessage('');
    const res = await resendOtp();
    if (res.success) {
      setSimulatedDebugOtp(res.debugOtp || null);
    } else {
      setErrorMessage(res.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden relative max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-slate-900 px-6 py-5 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Academic Portal Registration</h3>
              <p className="text-[11px] text-slate-300">
                {step === 1
                  ? 'Step 1 of 3: Account & Role Details'
                  : step === 2
                  ? 'Step 2 of 3: Email OTP Verification'
                  : 'Step 3 of 3: Pending Admin Approval'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto">
          {errorMessage && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {step === 1 && (
            <form onSubmit={handleInitiateRegister} className="space-y-4">
              {/* Role Selector */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => setRole('STUDENT')}
                  className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    role === 'STUDENT'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Student</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('TEACHER')}
                  className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    role === 'TEACHER'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Teacher / Faculty</span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Legal Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    placeholder={role === 'STUDENT' ? 'e.g. Riya Verma' : 'e.g. Prof. Meera Nair'}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:border-slate-900 focus:bg-white transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Institutional / Personal Email *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    placeholder={role === 'STUDENT' ? 'student@example.edu' : 'faculty@example.edu'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:border-slate-900 focus:bg-white transition"
                  />
                </div>
              </div>

              {role === 'STUDENT' ? (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Target Class *
                    </label>
                    <select
                      value={classId}
                      onChange={(e) => setClassId(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:border-slate-900"
                    >
                      {classes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Section *
                    </label>
                    <select
                      value={section}
                      onChange={(e) => setSection(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:border-slate-900"
                    >
                      <option value="A">Section A</option>
                      <option value="B">Section B</option>
                      <option value="C">Section C</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Department *
                    </label>
                    <input
                      type="text"
                      required
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="e.g. Sciences"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Designation *
                    </label>
                    <input
                      type="text"
                      required
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                      placeholder="e.g. Lecturer"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:border-slate-900"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Password (min 10 characters) *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:border-slate-900 focus:bg-white transition"
                  />
                </div>

                {password.length > 0 && (
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-slate-500">Strength:</span>
                      <span className="font-bold text-slate-700">{strength.label}</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${strength.color}`}
                        style={{ width: strength.width }}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-1 text-[10px] text-slate-500 pt-1">
                      <span className={password.length >= 10 ? 'text-emerald-600 font-medium' : ''}>
                        ✓ 10+ characters
                      </span>
                      <span className={/[A-Z]/.test(password) ? 'text-emerald-600 font-medium' : ''}>
                        ✓ Uppercase letter
                      </span>
                      <span className={/[0-9]/.test(password) ? 'text-emerald-600 font-medium' : ''}>
                        ✓ Number (0–9)
                      </span>
                      <span className={/[^A-Za-z0-9]/.test(password) ? 'text-emerald-600 font-medium' : ''}>
                        ✓ Special symbol
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Confirm Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:border-slate-900 focus:bg-white transition"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <RotateCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <>
                      <span>Continue to OTP Verification</span>
                      <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                    </>
                  )}
                </button>
              </div>

              <p className="text-[11px] text-slate-400 text-center">
                Requires 6-digit email OTP verification followed by Administrator approval.
              </p>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="text-center space-y-1">
                <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-800 mx-auto flex items-center justify-center">
                  <Mail className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-900">Verify Your Email Address</h4>
                <p className="text-xs text-slate-500">
                  We dispatched a 6-digit code to{' '}
                  <span className="font-semibold text-slate-700">{pendingOtpEmail}</span>. Code expires in 10 minutes.
                </p>
              </div>

              {simulatedDebugOtp && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs space-y-1">
                  <div className="flex items-center justify-between text-amber-900 font-semibold">
                    <span>Verification Dispatch (Preview)</span>
                    <button
                      type="button"
                      onClick={() => setOtpDigits(simulatedDebugOtp.split(''))}
                      className="font-mono text-xs bg-amber-200/80 hover:bg-amber-300 px-2 py-0.5 rounded cursor-pointer transition"
                    >
                      OTP: {simulatedDebugOtp} (Fill)
                    </button>
                  </div>
                  <p className="text-[11px] text-amber-700">
                    Click the code pill above to autofill or type the 6 digits manually.
                  </p>
                </div>
              )}

              <div className="flex items-center justify-center gap-2.5 pt-1">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    id={`otp-box-${idx}`}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className="w-11 h-12 text-center text-lg font-black font-mono bg-slate-50 border-2 border-slate-200 focus:border-slate-900 focus:bg-white rounded-xl focus:outline-hidden transition"
                  />
                ))}
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Attempts remaining: {otpAttemptsRemaining}</span>
                </span>

                <button
                  type="button"
                  disabled={otpCooldownSeconds > 0}
                  onClick={handleResend}
                  className="font-semibold text-slate-800 hover:text-black disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer transition"
                >
                  {otpCooldownSeconds > 0 ? `Resend code in ${otpCooldownSeconds}s` : 'Resend Code'}
                </button>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <RotateCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Verify Code & Submit for Approval</span>
                    </>
                  )}
                </button>
              </div>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs text-slate-500 hover:text-slate-700 underline cursor-pointer"
                >
                  Change registration details
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <div className="text-center py-4 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-base font-black text-slate-900">
                  Email Verified — Awaiting Admin Approval
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {successMessage ||
                    'Your registration has been submitted to the AcademiaPro Administrative Console.'}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-left text-[11px] text-slate-600 space-y-1">
                <p className="font-bold text-slate-800">What happens next?</p>
                <p>
                  1. An institutional Administrator will review and click <strong>Approve</strong> on your{' '}
                  {role === 'STUDENT' ? 'student enrollment' : 'faculty profile'}.
                </p>
                <p>2. Once approved, you can sign in immediately using your registered email and password.</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl cursor-pointer transition"
              >
                Return to Website
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
