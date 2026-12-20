import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, StudentProfile, TeacherProfile } from '../types';
import { apiRequest, setApiAccessToken } from '../services/api';

export interface RegisterPayload {
  email: string;
  password: string;
  role: 'STUDENT' | 'TEACHER';
  full_name: string;
  class_id?: string;
  section?: string;
  department?: string;
  designation?: string;
  qualification?: string;
  phone?: string;
  assigned_classes?: string[];
  assigned_subjects?: string[];
}

interface AuthContextType {
  currentUser: User | null;
  currentStudent: StudentProfile | null;
  currentTeacher: TeacherProfile | null;
  isAdmin: boolean;
  isStudent: boolean;
  isTeacher: boolean;
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  adminSessionExpiresAt: number | null;
  adminSessionRemainingSeconds: number;
  showAdminExpiryWarning: boolean;

  pendingOtpEmail: string | null;
  pendingOtpRole: 'STUDENT' | 'TEACHER';
  otpCooldownSeconds: number;
  otpAttemptsRemaining: number;

  registerInitiate: (payload: RegisterPayload) => Promise<{ success: boolean; message: string; debugOtp?: string }>;
  registerStudentInitiate: (email: string, password: string, fullName?: string) => Promise<{ success: boolean; message: string; debugOtp?: string }>;
  verifyRegistrationOtp: (otp: string) => Promise<{ success: boolean; message: string; approvalRequired?: boolean }>;
  verifyStudentOtp: (otp: string) => Promise<{ success: boolean; message: string; approvalRequired?: boolean }>;
  resendOtp: () => Promise<{ success: boolean; message: string; debugOtp?: string }>;
  loginStudent: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  loginTeacher: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  loginAdmin: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  demoLogin: (role: 'STUDENT' | 'TEACHER') => Promise<{ success: boolean; message: string }>;
  getAdminStatus: () => Promise<{ needs_setup: boolean; demo_mode: boolean }>;
  bootstrapAdmin: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  extendAdminSession: () => Promise<void>;
  updateCurrentStudentProfile: (profile: Partial<StudentProfile>) => void;
  refreshCurrentUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentStudent, setCurrentStudent] = useState<StudentProfile | null>(null);
  const [currentTeacher, setCurrentTeacher] = useState<TeacherProfile | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);

  const [pendingOtpEmail, setPendingOtpEmail] = useState<string | null>(null);
  const [pendingOtpRole, setPendingOtpRole] = useState<'STUDENT' | 'TEACHER'>('STUDENT');
  const [otpCooldownSeconds, setOtpCooldownSeconds] = useState<number>(0);
  const [otpAttemptsRemaining, setOtpAttemptsRemaining] = useState<number>(5);

  const [adminSessionExpiresAt, setAdminSessionExpiresAt] = useState<number | null>(null);
  const [adminSessionRemainingSeconds, setAdminSessionRemainingSeconds] = useState<number>(0);
  const [showAdminExpiryWarning, setShowAdminExpiryWarning] = useState<boolean>(false);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setApiAccessToken(null);
    setCurrentUser(null);
    setCurrentStudent(null);
    setCurrentTeacher(null);
    setAdminSessionExpiresAt(null);
    setShowAdminExpiryWarning(false);
  }, []);

  const refreshCurrentUser = useCallback(async () => {
    try {
      const data = await apiRequest<{
        user: User;
        student: StudentProfile | null;
        teacher: TeacherProfile | null;
      }>('/auth/me');
      setCurrentUser(data.user);
      setCurrentStudent(data.student);
      setCurrentTeacher(data.teacher);
      if (data.user.role === 'ADMIN' && !adminSessionExpiresAt) {
        setAdminSessionExpiresAt(Date.now() + 120 * 60 * 1000);
      }
    } catch {
      setApiAccessToken(null);
      setCurrentUser(null);
      setCurrentStudent(null);
      setCurrentTeacher(null);
    } finally {
      setIsAuthLoading(false);
    }
  }, [adminSessionExpiresAt]);

  // Restore HttpOnly cookie session on initial load
  useEffect(() => {
    refreshCurrentUser();
  }, []);

  // Admin 120-min expiry countdown
  useEffect(() => {
    if (!currentUser || currentUser.role !== 'ADMIN' || !adminSessionExpiresAt) {
      setAdminSessionRemainingSeconds(0);
      setShowAdminExpiryWarning(false);
      return;
    }

    const interval = setInterval(() => {
      const diff = Math.floor((adminSessionExpiresAt - Date.now()) / 1000);
      if (diff <= 0) {
        logout();
      } else {
        setAdminSessionRemainingSeconds(diff);
        setShowAdminExpiryWarning(diff <= 300);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [currentUser, adminSessionExpiresAt, logout]);

  // OTP cooldown ticker
  useEffect(() => {
    if (otpCooldownSeconds <= 0) return;
    const timer = setInterval(() => {
      setOtpCooldownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpCooldownSeconds]);

  const extendAdminSession = useCallback(async () => {
    if (currentUser?.role !== 'ADMIN') return;
    try {
      const res = await apiRequest<{ access_token: string; expires_in: number }>('/auth/refresh', {
        method: 'POST',
      });
      setApiAccessToken(res.access_token);
      setAdminSessionExpiresAt(Date.now() + (res.expires_in || 7200) * 1000);
      setShowAdminExpiryWarning(false);
    } catch {
      // ignore
    }
  }, [currentUser]);

  const registerInitiate = async (payload: RegisterPayload) => {
    if (payload.password.length < 10) {
      return { success: false, message: 'Password must be at least 10 characters long.' };
    }
    try {
      const res = await apiRequest<{
        success: boolean;
        message: string;
        debug_otp?: string;
        role: 'STUDENT' | 'TEACHER';
      }>('/auth/register/initiate', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setPendingOtpEmail(payload.email.trim().toLowerCase());
      setPendingOtpRole(payload.role);
      setOtpCooldownSeconds(60);
      setOtpAttemptsRemaining(5);
      return {
        success: true,
        message: res.message,
        debugOtp: res.debug_otp,
      };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Registration failed.' };
    }
  };

  const registerStudentInitiate = async (email: string, password: string, fullName = '') => {
    return registerInitiate({ email, password, role: 'STUDENT', full_name: fullName });
  };

  const resendOtp = async () => {
    if (!pendingOtpEmail) {
      return { success: false, message: 'No registration in progress.' };
    }
    try {
      const res = await apiRequest<{ success: boolean; message: string; debug_otp?: string }>(
        '/auth/register/resend-otp',
        {
          method: 'POST',
          body: JSON.stringify({ email: pendingOtpEmail }),
        }
      );
      setOtpCooldownSeconds(60);
      setOtpAttemptsRemaining(5);
      return { success: true, message: res.message, debugOtp: res.debug_otp };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Unable to resend OTP.' };
    }
  };

  const verifyRegistrationOtp = async (otp: string) => {
    if (!pendingOtpEmail) {
      return { success: false, message: 'OTP session expired. Please submit registration again.' };
    }
    try {
      const res = await apiRequest<{
        success: boolean;
        approval_required: boolean;
        message: string;
      }>('/auth/register/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ email: pendingOtpEmail, otp_code: otp }),
      });
      setPendingOtpEmail(null);
      return {
        success: true,
        message: res.message,
        approvalRequired: res.approval_required,
      };
    } catch (err: any) {
      setOtpAttemptsRemaining((prev) => Math.max(0, prev - 1));
      return { success: false, message: err?.message || 'OTP verification failed.' };
    }
  };

  const loginStudent = async (email: string, password: string) => {
    try {
      const res = await apiRequest<{
        access_token: string;
        user: User;
        student: StudentProfile | null;
      }>('/auth/login/student', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setApiAccessToken(res.access_token);
      setCurrentUser(res.user);
      setCurrentStudent(res.student);
      setCurrentTeacher(null);
      return { success: true, message: 'Welcome back, student!' };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Invalid login credentials.' };
    }
  };

  const loginTeacher = async (email: string, password: string) => {
    try {
      const res = await apiRequest<{
        access_token: string;
        user: User;
        teacher: TeacherProfile | null;
      }>('/auth/login/teacher', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setApiAccessToken(res.access_token);
      setCurrentUser(res.user);
      setCurrentTeacher(res.teacher);
      setCurrentStudent(null);
      return { success: true, message: 'Welcome to Faculty Portal.' };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Invalid faculty credentials.' };
    }
  };

  const loginAdmin = async (email: string, password: string) => {
    try {
      const res = await apiRequest<{
        access_token: string;
        expires_in: number;
        user: User;
      }>('/auth/login/admin', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setApiAccessToken(res.access_token);
      setCurrentUser(res.user);
      setCurrentStudent(null);
      setCurrentTeacher(null);
      setAdminSessionExpiresAt(Date.now() + (res.expires_in || 7200) * 1000);
      return { success: true, message: 'Admin authenticated securely.' };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Invalid administrative credentials.' };
    }
  };

  const demoLogin = async (role: 'STUDENT' | 'TEACHER') => {
    try {
      const res = await apiRequest<{
        access_token: string;
        user: User;
        student: StudentProfile | null;
        teacher: TeacherProfile | null;
      }>('/auth/demo-login', {
        method: 'POST',
        body: JSON.stringify({ role }),
      });
      setApiAccessToken(res.access_token);
      setCurrentUser(res.user);
      setCurrentStudent(res.student);
      setCurrentTeacher(res.teacher);
      return { success: true, message: 'Authenticated to preview portal.' };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Preview login unavailable.' };
    }
  };

  const getAdminStatus = async () => {
    try {
      return await apiRequest<{ needs_setup: boolean; demo_mode: boolean }>('/auth/admin/status');
    } catch {
      return { needs_setup: false, demo_mode: true };
    }
  };

  const bootstrapAdmin = async (email: string, password: string) => {
    try {
      const res = await apiRequest<{
        access_token: string;
        expires_in: number;
        user: User;
        message: string;
      }>('/auth/admin/bootstrap', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setApiAccessToken(res.access_token);
      setCurrentUser(res.user);
      setCurrentStudent(null);
      setCurrentTeacher(null);
      setAdminSessionExpiresAt(Date.now() + (res.expires_in || 7200) * 1000);
      return { success: true, message: res.message };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Admin bootstrap failed.' };
    }
  };

  const updateCurrentStudentProfile = (updated: Partial<StudentProfile>) => {
    setCurrentStudent((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        ...updated,
        updated_at: new Date().toISOString(),
      };
    });
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        currentStudent,
        currentTeacher,
        isAdmin: currentUser?.role === 'ADMIN',
        isStudent: currentUser?.role === 'STUDENT',
        isTeacher: currentUser?.role === 'TEACHER',
        isAuthenticated: !!currentUser,
        isAuthLoading,
        adminSessionExpiresAt,
        adminSessionRemainingSeconds,
        showAdminExpiryWarning,
        pendingOtpEmail,
        pendingOtpRole,
        otpCooldownSeconds,
        otpAttemptsRemaining,
        registerInitiate,
        registerStudentInitiate,
        verifyRegistrationOtp,
        verifyStudentOtp: verifyRegistrationOtp,
        resendOtp,
        loginStudent,
        loginTeacher,
        loginAdmin,
        demoLogin,
        getAdminStatus,
        bootstrapAdmin,
        logout,
        extendAdminSession,
        updateCurrentStudentProfile,
        refreshCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
