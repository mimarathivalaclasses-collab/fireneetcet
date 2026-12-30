import React from "react";
import {
  ArrowLeft,
  ShieldCheck,
  FileText,
  RotateCcw,
  Cookie,
  Phone,
  Info,
  Mail,
  MapPin,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Scale,
  Settings2,
} from "lucide-react";
import { openCookieSettingsBanner, CURRENT_PRIVACY_VERSION } from "../utils/privacyConsent";

export type LegalPageKey =
  | "privacy_policy"
  | "terms_conditions"
  | "refund_policy"
  | "cookie_policy"
  | "contact_us"
  | "about_us";

interface LegalPolicyPagesProps {
  activePage: LegalPageKey;
  onSelectPage: (page: LegalPageKey) => void;
  onBack: () => void;
}

const LEGAL_NAV_ITEMS: Array<{
  key: LegalPageKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: "privacy_policy", label: "Privacy Policy", icon: ShieldCheck },
  { key: "terms_conditions", label: "Terms & Conditions", icon: FileText },
  { key: "refund_policy", label: "Refund Policy", icon: RotateCcw },
  { key: "cookie_policy", label: "Cookie Policy", icon: Cookie },
  { key: "contact_us", label: "Contact & Grievance", icon: Phone },
  { key: "about_us", label: "About & Disclaimer", icon: Info },
];

export const LegalPolicyPages: React.FC<LegalPolicyPagesProps> = ({
  activePage,
  onSelectPage,
  onBack,
}) => {
  const effectiveDate = "December 2026";

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 animate-in fade-in">
      {/* Top Header Banner */}
      <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-xl border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-amber-400" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2 text-[11px] font-bold text-slate-300">
            <Scale className="w-3.5 h-3.5 text-emerald-400" />
            <span>Version {CURRENT_PRIVACY_VERSION}</span>
            <span className="text-slate-600">|</span>
            <span>Updated: {effectiveDate}</span>
          </div>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Legal, Privacy & Student Compliance Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
            Mi Marathiwala Classes, Ambad — Transparent policies built in accordance with
            India&apos;s Digital Personal Data Protection (DPDP) Act 2023 and Consumer Protection
            guidelines.
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 pt-2">
          {LEGAL_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.key === activePage;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectPage(item.key)}
                className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                  isActive
                    ? "bg-amber-500 text-slate-950 border-amber-400 shadow-xs"
                    : "bg-white/5 hover:bg-white/15 text-slate-200 border-white/10"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 space-y-6 text-slate-700 dark:text-slate-300">
        {activePage === "privacy_policy" && (
          <article className="space-y-5 text-sm leading-relaxed">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-6 h-6 text-emerald-600" />
                <span>Privacy Policy (DPDP Act 2023 Notice)</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Data Fiduciary: Mi Marathiwala Classes, Ambad, District Jalna, Maharashtra, India
              </p>
            </div>

            <section className="space-y-2">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                1. Personal Data We Collect
              </h3>
              <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
                <li>
                  <strong>Student Account Details:</strong> Full name, 10-digit mobile number, target
                  exam (MHT-CET, NEET, or JEE Main), batch/class name, and optional referral code.
                </li>
                <li>
                  <strong>Authentication Security:</strong> Account passwords are stored using
                  salted cryptographic hashing on our server and are never exposed in responses or
                  cloud backups.
                </li>
                <li>
                  <strong>Payment Verification Data:</strong> 12-digit UPI Transaction Reference
                  (UTR) numbers submitted by you to confirm registration fees. We do not collect or
                  store bank account numbers, debit/credit card numbers, or UPI PINs.
                </li>
                <li>
                  <strong>Learning Progress:</strong> Mock test scores, practice accuracy,
                  bookmarked questions, mistake logs, and study streaks.
                </li>
                <li>
                  <strong>Device & Optional Analytics:</strong> A randomized device identifier for
                  single-device security binding. Page-view analytics are recorded only if you opt
                  in through our Consent Banner.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                2. Purpose & Lawful Basis
              </h3>
              <p className="text-xs sm:text-sm">
                We process your personal data strictly on the basis of your explicit consent to:
                provide access to mock tests, notes, and question banks; verify payment
                registrations; issue test scorecards and rankings; manage referral cashback
                eligibility; and prevent unauthorized account sharing. We do{" "}
                <strong>not</strong> sell, rent, or trade student personal information to third
                parties.
              </p>
            </section>

            <section className="space-y-2 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-2xl p-4">
              <h3 className="text-sm font-black text-amber-950 dark:text-amber-200">
                3. Students Under 18 Years (Parental Consent)
              </h3>
              <p className="text-xs sm:text-sm text-amber-900 dark:text-amber-100/90">
                In compliance with Section 9 of the Digital Personal Data Protection Act, 2023,
                students under 18 years of age must obtain verifiable consent from a parent or
                lawful guardian before registering. Our signup form requires explicit confirmation
                of parental or guardian consent. We do not run behavioral tracking or targeted
                advertising directed at children.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                4. Your Rights (Access, Correction, Export & Erasure)
              </h3>
              <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
                <li>
                  <strong>Right to Export Data:</strong> Logged-in students can download a complete
                  JSON copy of their profile, scores, bookmarks, and progress directly from the{" "}
                  <strong>Student Profile</strong> modal.
                </li>
                <li>
                  <strong>Right to Delete Account:</strong> You may permanently delete your account
                  and local/server records at any time from the <strong>Student Profile</strong>{" "}
                  modal or by contacting our Grievance Officer.
                </li>
                <li>
                  <strong>Right to Withdraw Consent:</strong> You can revoke optional analytics
                  consent anytime using the <strong>Cookie Preferences</strong> link in the footer.
                </li>
                <li>
                  <strong>Right to Correction & Grievance Redressal:</strong> Contact{" "}
                  <a
                    href="mailto:mimarathivalaclasses@gmail.com"
                    className="text-indigo-600 dark:text-indigo-400 font-bold underline"
                  >
                    mimarathivalaclasses@gmail.com
                  </a>{" "}
                  for profile updates or complaints.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                5. Data Retention & Security Measures
              </h3>
              <p className="text-xs sm:text-sm">
                Account records are retained only for as long as your student account remains active
                or as required for fee reconciliation and legal obligations. We apply HTTPS transport
                security, strict rate limits, cryptographic password hashing, server-side admin
                authorization, and hardened database access rules to safeguard records.
              </p>
            </section>
          </article>
        )}

        {activePage === "terms_conditions" && (
          <article className="space-y-5 text-sm leading-relaxed">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-6 h-6 text-indigo-600" />
                <span>Terms & Conditions</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Applies to https://mimarathiwalas.vercel.app/ and the Mi Marathiwala Classes web app
              </p>
            </div>

            <section className="space-y-2">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                1. Acceptance of Terms
              </h3>
              <p className="text-xs sm:text-sm">
                By registering, browsing, or attempting mock tests on Mi Marathiwala Classes, you
                agree to follow these Terms & Conditions, our Privacy Policy, and our Refund Policy.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                2. Account Responsibility & Single-Device Policy
              </h3>
              <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
                <li>
                  Each registered account is intended for personal study use by one student only.
                </li>
                <li>
                  Accounts may be bound to one primary device to prevent credential sharing and
                  content piracy. Device transfers require admin verification.
                </li>
                <li>
                  Providing false 12-digit UTR numbers, forged payment proofs, or fraudulent
                  referral entries may result in immediate account suspension.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                3. Intellectual Property & Content Usage
              </h3>
              <p className="text-xs sm:text-sm">
                All original mock test papers, 200-point revision sheets, formula compilations,
                explanations, graphics, and software interfaces belong to Mi Marathiwala Classes,
                Ambad. Students may print sheets for personal study only. Commercial redistribution,
                resale, or bulk scraping is strictly prohibited.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                4. Payment & Manual UTR Verification
              </h3>
              <p className="text-xs sm:text-sm">
                Fee payments made via UPI must include a valid, unique 12-digit numeric UTR
                reference. Submitted UTRs are marked as <strong>Pending Verification</strong> until
                confirmed by an authorized administrator. Duplicate UTRs are automatically rejected.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                5. Governing Law & Jurisdiction
              </h3>
              <p className="text-xs sm:text-sm">
                These Terms are governed by the laws of India. Any dispute arising out of the use of
                this portal shall be subject to the exclusive jurisdiction of the competent courts
                in Jalna District, Maharashtra, India.
              </p>
            </section>
          </article>
        )}

        {activePage === "refund_policy" && (
          <article className="space-y-5 text-sm leading-relaxed">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <RotateCcw className="w-6 h-6 text-amber-600" />
                <span>Refund, Cancellation & Referral Cashback Policy</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Clear guidelines for digital study material purchases and referral rewards
              </p>
            </div>

            <section className="space-y-2">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                1. Digital Test Series & Study Notes
              </h3>
              <p className="text-xs sm:text-sm">
                Because full question banks, mock tests, and downloadable PDF notes become
                immediately accessible after approval, fees paid for activated digital access are
                generally <strong>non-refundable</strong> once approved.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                2. Exceptions Where Refunds Are Issued
              </h3>
              <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
                <li>
                  <strong>Duplicate Payment:</strong> If you are accidentally charged twice for the
                  same account, the duplicate amount will be refunded after UTR verification.
                </li>
                <li>
                  <strong>Failed Activation:</strong> If a verified payment is not activated within
                  72 hours of contacting support, you may request a full refund.
                </li>
              </ul>
              <p className="text-xs sm:text-sm">
                Approved refunds are processed to the original UPI source within{" "}
                <strong>5–7 business days</strong>. Send refund requests with your registered mobile
                number and 12-digit UTR to{" "}
                <a
                  href="mailto:mimarathivalaclasses@gmail.com"
                  className="text-indigo-600 dark:text-indigo-400 font-bold underline"
                >
                  mimarathivalaclasses@gmail.com
                </a>
                .
              </p>
            </section>

            <section className="space-y-2 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 rounded-2xl p-4">
              <h3 className="text-sm font-black text-emerald-950 dark:text-emerald-200 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>3. Refer 10 Friends = 100% Fee Refund Program</span>
              </h3>
              <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-emerald-900 dark:text-emerald-100/90">
                <li>
                  A referral counts only when a unique new student registers using your referral
                  code, submits a valid 12-digit UTR, and is approved by Admin.
                </li>
                <li>
                  Self-referrals, duplicate mobile numbers, or reversed/disputed payments are
                  excluded from the 10-referral count.
                </li>
                <li>
                  Once 10 genuine referrals are verified, your 100% fee refund is disbursed within 7
                  working days after identity confirmation.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                4. Account Cancellation
              </h3>
              <p className="text-xs sm:text-sm">
                You may delete your account at any time from the Student Profile modal. Voluntary
                account deletion ends access to digital materials and does not automatically trigger
                a fee refund.
              </p>
            </section>
          </article>
        )}

        {activePage === "cookie_policy" && (
          <article className="space-y-5 text-sm leading-relaxed">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Cookie className="w-6 h-6 text-amber-600" />
                  <span>Cookie & Browser Storage Policy</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  How we use browser storage (localStorage, cache, and optional analytics)
                </p>
              </div>
              <button
                type="button"
                onClick={openCookieSettingsBanner}
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 hover:bg-slate-800 dark:hover:bg-amber-400 text-white dark:text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <Settings2 className="w-4 h-4" />
                <span>Manage Cookie Preferences</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  Essential Storage (Always Active)
                </h3>
                <p className="text-xs leading-relaxed">
                  Required to keep the app functional: active login session, target exam selection
                  (MHT-CET/NEET/JEE), theme preference, bookmarked questions, mistake logs, offline
                  PWA cache, and your privacy consent choice.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  Optional Analytics (Opt-In Only)
                </h3>
                <p className="text-xs leading-relaxed">
                  When you click &ldquo;Accept All&rdquo;, basic view-visit counts are logged so the
                  educator can see which chapters and mock tests are most useful. If you pick
                  &ldquo;Essential Only&rdquo;, this tracking is completely disabled.
                </p>
              </div>
            </div>

            <section className="space-y-2">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                Third-Party Fonts & Services
              </h3>
              <p className="text-xs sm:text-sm">
                This application loads typography from Google Fonts and connects to secure cloud
                storage when enabled. Third-party advertising scripts are not activated without
                appropriate notices and consent.
              </p>
            </section>
          </article>
        )}

        {activePage === "contact_us" && (
          <article className="space-y-5 text-sm leading-relaxed">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Phone className="w-6 h-6 text-emerald-600" />
                <span>Contact Us & Grievance Officer</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Student support, payment verification, password resets, and DPDP data grievances
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  Mi Marathiwala Classes — Support Desk
                </h3>
                <div className="space-y-2.5 text-xs sm:text-sm">
                  <div className="flex items-start gap-2.5">
                    <Phone className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">
                        +91 93072 20454
                      </div>
                      <div className="text-xs text-slate-500">Phone & WhatsApp Support</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Mail className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                    <div>
                      <a
                        href="mailto:mimarathivalaclasses@gmail.com"
                        className="font-bold text-indigo-600 dark:text-indigo-400 underline break-all"
                      >
                        mimarathivalaclasses@gmail.com
                      </a>
                      <div className="text-xs text-slate-500">Official Email & Privacy Requests</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">
                        Ambad, District Jalna, Maharashtra, India
                      </div>
                      <div className="text-xs text-slate-500">Academic Coaching Center</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/50 space-y-3">
                <h3 className="text-sm font-black text-indigo-950 dark:text-indigo-200">
                  Grievance Redressal Officer (DPDP Act)
                </h3>
                <div className="space-y-2 text-xs sm:text-sm text-indigo-900 dark:text-indigo-100/90">
                  <p>
                    <strong>Officer:</strong> Administrator, Mi Marathiwala Classes
                  </p>
                  <p>
                    <strong>Email:</strong>{" "}
                    <a
                      href="mailto:mimarathivalaclasses@gmail.com"
                      className="font-bold underline"
                    >
                      mimarathivalaclasses@gmail.com
                    </a>
                  </p>
                  <div className="flex items-center gap-2 pt-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    <Clock className="w-4 h-4" />
                    <span>Response SLA: 24–48 business hours (Mon–Sat, 9 AM–7 PM IST)</span>
                  </div>
                </div>
              </div>
            </div>
          </article>
        )}

        {activePage === "about_us" && (
          <article className="space-y-5 text-sm leading-relaxed">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Info className="w-6 h-6 text-indigo-600" />
                <span>About Us & Official Exam Disclaimer</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Mi Marathiwala Classes, Ambad — Entrance Exam Practice Platform
              </p>
            </div>

            <section className="space-y-2">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                Our Mission
              </h3>
              <p className="text-xs sm:text-sm">
                Mi Marathiwala Classes, Ambad provides an accessible, English-medium practice portal
                designed to help HSC Science students across Maharashtra prepare confidently for
                MHT-CET, NEET, and JEE Main. Our platform combines full-length mock tests, digital
                OMR sheets, chapter-wise revision notes, solved previous-year questions, mistake
                tracking, and formula references.
              </p>
            </section>

            <section className="space-y-2 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/50 rounded-2xl p-4">
              <h3 className="text-sm font-black text-rose-900 dark:text-rose-200 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>Independent Educational Platform Disclaimer</span>
              </h3>
              <p className="text-xs sm:text-sm text-rose-900/90 dark:text-rose-100/90">
                Mi Marathiwala Classes is an <strong>independent coaching and practice portal</strong>.
                It is <strong>not affiliated with, endorsed by, or officially connected to</strong>{" "}
                the National Testing Agency (NTA), the State Common Entrance Test Cell (CET Cell
                Maharashtra), or the Maharashtra State Board of Secondary and Higher Secondary
                Education (MSBSHSE). All exam names and trademarks belong to their respective
                official authorities. Mock scores and ranks are estimates for self-practice only and
                do not guarantee final examination results.
              </p>
            </section>
          </article>
        )}
      </div>
    </div>
  );
};
