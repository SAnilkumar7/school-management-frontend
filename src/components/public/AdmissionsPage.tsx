import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  KeyRound,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';

interface AdmissionsPageProps {
  onNavigate: (tab: string) => void;
  onOpenRegister: () => void;
  onOpenLogin: () => void;
}

export const AdmissionsPage: React.FC<AdmissionsPageProps> = ({
  onNavigate,
  onOpenRegister,
  onOpenLogin,
}) => {
  const steps = [
    {
      num: '01',
      icon: UserPlus,
      title: 'Online Registration',
      description:
        'Submit student or faculty registration details with your preferred class division and contact email.',
    },
    {
      num: '02',
      icon: KeyRound,
      title: 'Email OTP Verification',
      description:
        'Confirm your email address using the 6-digit time-limited verification code sent during registration.',
    },
    {
      num: '03',
      icon: ShieldCheck,
      title: 'Administrator Approval',
      description:
        'Our Admissions Office reviews every submission and approves verified applicants before granting portal access.',
    },
    {
      num: '04',
      icon: ClipboardCheck,
      title: 'Roll Assignment & Portal',
      description:
        'Once approved, sign in immediately to view timetables, attendance, coursework, and published results.',
    },
  ];

  const fees = [
    { division: 'Primary (Classes I – V)', tuition: '$2,400 / yr', lab: '$180 / yr', total: '$2,580 / yr' },
    { division: 'Secondary (Classes VI – X)', tuition: '$3,100 / yr', lab: '$320 / yr', total: '$3,420 / yr' },
    { division: 'Senior Secondary (Classes XI – XII)', tuition: '$3,850 / yr', lab: '$450 / yr', total: '$4,300 / yr' },
  ];

  const documents = [
    'Birth certificate or government-issued identity proof',
    'Previous academic year report card / transcript',
    'Transfer Certificate (TC) from prior school',
    'Two recent passport-size photographs',
    'Parent / guardian identification and address proof',
    'Medical immunization summary',
  ];

  return (
    <div className="bg-[#FAF8F4] text-[#141926] overflow-x-clip">
      {/* Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-12 border-b border-[#E8E3DA]">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D3566] hover:text-[#C4934E] transition mb-4 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </button>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1D3566]">
              Admissions 2026–2027
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-[1.1] tracking-[-0.02em] text-balance">
              Begin Your Journey at{' '}
              <span className="heading-gradient">AcademiaPro</span>
            </h1>
            <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed">
              We welcome applications from prospective students and qualified educators.
              Every account undergoes email OTP verification and Administrator review.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenRegister}
              className="px-7 py-3 bg-[#C4934E] hover:bg-[#B1823F] text-white rounded-full text-sm font-semibold inline-flex items-center gap-2 transition cursor-pointer whitespace-nowrap"
            >
              <span>Apply Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenLogin}
              className="px-6 py-3 bg-white hover:bg-[#F3EFE7] text-[#1D3566] border border-stone-200 rounded-full text-sm font-semibold transition cursor-pointer whitespace-nowrap"
            >
              Sign In
            </button>
          </div>
        </div>
      </section>

      {/* 4-Step Process */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#141926] mb-8">
          Admissions Process
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="editorial-card rounded-3xl p-6 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#EEF2F9] text-[#1D3566] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-[#C4934E]">
                      {step.num}
                    </span>
                  </div>
                  <h3 className="font-serif text-lg font-bold text-[#141926]">
                    {step.title}
                  </h3>
                  <p className="text-[13px] text-slate-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Fee Structure & Checklist */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 editorial-card rounded-3xl p-6 sm:p-8 space-y-5">
          <h2 className="font-serif text-2xl font-bold text-[#141926]">
            Annual Fee Structure Overview
          </h2>
          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full text-left text-[13px] min-w-[480px]">
              <thead>
                <tr className="border-b border-stone-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 pr-4 font-semibold">Division</th>
                  <th className="py-3 px-4 font-semibold">Tuition</th>
                  <th className="py-3 px-4 font-semibold">Lab &amp; Digital</th>
                  <th className="py-3 pl-4 font-semibold text-right">Annual Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {fees.map((row) => (
                  <tr key={row.division}>
                    <td className="py-3.5 pr-4 font-medium text-[#141926]">{row.division}</td>
                    <td className="py-3.5 px-4 text-slate-600 tabular-nums">{row.tuition}</td>
                    <td className="py-3.5 px-4 text-slate-600 tabular-nums">{row.lab}</td>
                    <td className="py-3.5 pl-4 font-bold text-[#1D3566] text-right tabular-nums">
                      {row.total}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[12px] text-slate-500">
            Installment plans and merit scholarships are available through the Admissions Office.
          </p>
        </div>

        <div className="lg:col-span-5 editorial-card rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-[#C4934E]" />
            <h2 className="font-serif text-2xl font-bold text-[#141926]">
              Documents Required
            </h2>
          </div>
          <ul className="space-y-3">
            {documents.map((doc) => (
              <li
                key={doc}
                className="flex items-start gap-2.5 text-[13px] text-slate-700"
              >
                <CheckCircle2 className="w-4 h-4 text-[#C4934E] shrink-0 mt-0.5" />
                <span>{doc}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="w-full py-3 bg-[#1D3566] hover:bg-[#151D30] text-white rounded-full text-xs font-semibold transition cursor-pointer mt-2"
          >
            Have Questions? Contact Admissions
          </button>
        </div>
      </section>
    </div>
  );
};
