import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';

interface ContactPageProps {
  onNavigate: (tab: string) => void;
  onOpenRegister: () => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  onNavigate,
  onOpenRegister,
}) => {
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (contactForm.name && contactForm.email && contactForm.message) {
      setContactSubmitted(true);
      setTimeout(() => {
        setContactSubmitted(false);
        setContactForm({ name: '', email: '', phone: '', message: '' });
      }, 4500);
    }
  };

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

        <div className="max-w-3xl space-y-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1D3566]">
            Contact Admissions
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-[1.1] tracking-[-0.02em] text-balance">
            Get in <span className="heading-gradient">Touch</span> With Us
          </h1>
          <p className="text-[15px] text-slate-600 leading-relaxed">
            Reach out to schedule a campus visit, ask about admissions or transfer
            requirements, or request our academic prospectus.
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="editorial-card rounded-3xl p-6 sm:p-8 space-y-6">
              <h2 className="font-serif text-2xl font-bold text-[#141926]">
                Campus Office
              </h2>

              <ul className="space-y-4 text-[14px] text-slate-600">
                <li className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#EEF2F9] text-[#1D3566] flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#141926]">Address</p>
                    <p className="text-[13px]">100 Knowledge Boulevard, Academic City</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#EEF2F9] text-[#1D3566] flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#141926]">Phone</p>
                    <p className="text-[13px] tabular-nums">+1 (800) 456-7890</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#EEF2F9] text-[#1D3566] flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#141926]">Email</p>
                    <p className="text-[13px]">admissions@academiapro.edu</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F8F1E5] text-[#B1823F] flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#141926]">Office Hours</p>
                    <p className="text-[13px]">Monday – Friday, 8:00 AM – 4:00 PM</p>
                  </div>
                </li>
              </ul>

              <div className="pt-4 border-t border-stone-100">
                <button
                  type="button"
                  onClick={onOpenRegister}
                  className="w-full py-3 bg-[#C4934E] hover:bg-[#B1823F] text-white rounded-full text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <span>Ready to Apply? Start Application</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleContactSubmit}
              className="editorial-card rounded-3xl p-6 sm:p-10 space-y-5"
            >
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#141926]">
                  Send an Admissions Inquiry
                </h2>
                <p className="text-[13px] text-slate-500 mt-1">
                  Our counselors respond within 24 business hours.
                </p>
              </div>

              {contactSubmitted ? (
                <div className="py-12 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#ECF6F0] text-[#1E6B47] mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="font-serif text-xl font-bold text-[#141926]">
                    Thank You for Your Inquiry
                  </h3>
                  <p className="text-[13px] text-slate-600 max-w-sm mx-auto">
                    Our admissions office will contact you within 24 business hours to arrange next steps.
                  </p>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Parent / Guardian Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Richard Bennett"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      className="w-full px-4 py-2.5 bg-[#FAF8F4] border border-stone-200 rounded-xl text-[13px] text-[#141926] placeholder-slate-400 focus:outline-hidden focus:border-[#1D3566]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="r.bennett@example.com"
                        value={contactForm.email}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, email: e.target.value })
                        }
                        className="w-full px-4 py-2.5 bg-[#FAF8F4] border border-stone-200 rounded-xl text-[13px] text-[#141926] placeholder-slate-400 focus:outline-hidden focus:border-[#1D3566]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        placeholder="+1 (555) 000-0000"
                        value={contactForm.phone}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, phone: e.target.value })
                        }
                        className="w-full px-4 py-2.5 bg-[#FAF8F4] border border-stone-200 rounded-xl text-[13px] text-[#141926] placeholder-slate-400 focus:outline-hidden focus:border-[#1D3566]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Message / Grades of Interest *
                    </label>
                    <textarea
                      rows={4}
                      required
                      placeholder="Interested in admissions for Class 5 and Class 8 for the upcoming session..."
                      value={contactForm.message}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, message: e.target.value })
                      }
                      className="w-full px-4 py-2.5 bg-[#FAF8F4] border border-stone-200 rounded-xl text-[13px] text-[#141926] placeholder-slate-400 focus:outline-hidden focus:border-[#1D3566] resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-[#1D3566] hover:bg-[#151D30] text-white font-semibold text-[13px] rounded-full transition inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                  >
                    <Send className="w-4 h-4" />
                    <span>Submit Admissions Inquiry</span>
                  </button>
                </>
              )}
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};
