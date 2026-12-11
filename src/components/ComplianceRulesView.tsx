import React, { useState } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  FileText,
  DollarSign,
  Database,
  Lock,
  Scale,
  AlertTriangle,
  CheckCircle2,
  Building,
  EyeOff,
  Flame,
  ArrowLeft,
} from "lucide-react";
import { triggerHaptic } from "../utils/haptics";

interface ComplianceRulesViewProps {
  onBack: () => void;
}

type TabType = "audit" | "adsense" | "firebase" | "dpdp" | "payment" | "disclaimer";

export const ComplianceRulesView: React.FC<ComplianceRulesViewProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<TabType>("audit");

  const handleTabChange = (tab: TabType) => {
    triggerHaptic("selection");
    setActiveTab(tab);
  };

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-6 pb-24 space-y-6 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-5 sm:p-7 shadow-xl border border-indigo-500/20 relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-200 transition-all cursor-pointer mb-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-300">
                <Scale className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                  Rules, Legal & Technical Compliance Center
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 font-medium">
                  Google AdSense, Firebase Security, DPDP Act 2023, UPI/PhonePe & Examination Guidelines
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Compliance Ready
            </span>
            <span className="px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-bold flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" /> Single-Device Lock
            </span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 overflow-x-auto pt-5 mt-4 border-t border-white/10 scrollbar-none">
          <button
            type="button"
            onClick={() => handleTabChange("audit")}
            className={`px-4 py-2 rounded-xl text-xs font-black shrink-0 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "audit"
                ? "bg-amber-500 text-slate-950 shadow-md"
                : "bg-white/5 hover:bg-white/10 text-slate-300"
            }`}
          >
            <AlertTriangle className="w-4 h-4" /> Platform Audit
          </button>

          <button
            type="button"
            onClick={() => handleTabChange("adsense")}
            className={`px-4 py-2 rounded-xl text-xs font-black shrink-0 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "adsense"
                ? "bg-indigo-600 text-white shadow-md"
                : "bg-white/5 hover:bg-white/10 text-slate-300"
            }`}
          >
            <DollarSign className="w-4 h-4 text-amber-300" /> Google AdSense Rules
          </button>

          <button
            type="button"
            onClick={() => handleTabChange("firebase")}
            className={`px-4 py-2 rounded-xl text-xs font-black shrink-0 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "firebase"
                ? "bg-amber-600 text-white shadow-md"
                : "bg-white/5 hover:bg-white/10 text-slate-300"
            }`}
          >
            <Flame className="w-4 h-4 text-yellow-300" /> Firebase Security & Quotas
          </button>

          <button
            type="button"
            onClick={() => handleTabChange("dpdp")}
            className={`px-4 py-2 rounded-xl text-xs font-black shrink-0 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "dpdp"
                ? "bg-teal-600 text-white shadow-md"
                : "bg-white/5 hover:bg-white/10 text-slate-300"
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-emerald-300" /> DPDP Act (Student Data)
          </button>

          <button
            type="button"
            onClick={() => handleTabChange("payment")}
            className={`px-4 py-2 rounded-xl text-xs font-black shrink-0 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "payment"
                ? "bg-purple-600 text-white shadow-md"
                : "bg-white/5 hover:bg-white/10 text-slate-300"
            }`}
          >
            <Building className="w-4 h-4 text-pink-300" /> UPI / PhonePe / RBI Rules
          </button>

          <button
            type="button"
            onClick={() => handleTabChange("disclaimer")}
            className={`px-4 py-2 rounded-xl text-xs font-black shrink-0 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "disclaimer"
                ? "bg-slate-700 text-white shadow-md"
                : "bg-white/5 hover:bg-white/10 text-slate-300"
            }`}
          >
            <FileText className="w-4 h-4 text-slate-300" /> CET / NTA Disclaimer
          </button>
        </div>
      </div>

      {/* TAB 1: Audit */}
      {activeTab === "audit" && (
        <div className="space-y-6">
          <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 rounded-2xl p-4 sm:p-5">
            <h2 className="text-base sm:text-lg font-black text-amber-950 dark:text-amber-200 flex items-center gap-2 mb-2">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
              Software & Policy Audit: Key Compliance Safeguards
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              Running a commercial education portal requires strict compliance across legal disclosures, ad policies, UPI merchant verification, and student data privacy. Below are the audited gaps and implemented safeguards:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex items-start justify-between">
                <span className="px-2.5 py-1 rounded-lg bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs font-black">
                  Check 1: AdSense Policy Pages
                </span>
                <span className="text-xs font-bold text-slate-400">Policy Standard</span>
              </div>
              <h3 className="font-black text-slate-900 dark:text-white text-sm sm:text-base">
                Mandatory Legal & Policy Disclosures
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Publishing platforms require accessible <strong>Privacy Policy</strong>, <strong>Terms of Service</strong>, <strong>Disclaimer</strong>, <strong>Contact Us</strong>, and <strong>Refund Policy</strong> sections rather than a generic modal alone.
              </p>
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/30 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span><strong>Resolved:</strong> Complete legal drafts and refund terms are integrated inside this center.</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex items-start justify-between">
                <span className="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-xs font-black">
                  Check 2: Ad Placement Safety
                </span>
                <span className="text-xs font-bold text-slate-400">Invalid Clicks Prevention</span>
              </div>
              <h3 className="font-black text-slate-900 dark:text-white text-sm sm:text-base">
                Zero Ads Inside Active Test & OMR Screens
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Showing ads near timed exam controls causes accidental clicks that automated fraud filters flag as <em>Invalid Activity</em>.
              </p>
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/30 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span><strong>Resolved:</strong> Active exam simulator and OMR screens are kept completely distraction-free.</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex items-start justify-between">
                <span className="px-2.5 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-black">
                  Check 3: NPCI & Bank KYC
                </span>
                <span className="text-xs font-bold text-slate-400">Merchant Account</span>
              </div>
              <h3 className="font-black text-slate-900 dark:text-white text-sm sm:text-base">
                PhonePe / UPI Business Merchant Transparency
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                High-frequency ₹29 collections should be routed through a verified merchant account under <strong>MCC 8299 (Educational Services)</strong> with clear UTR verification.
              </p>
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/30 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span><strong>Resolved:</strong> Direct PhonePe UPI deep-link, Business QR, and 12-digit UTR audit trail are active.</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex items-start justify-between">
                <span className="px-2.5 py-1 rounded-lg bg-teal-100 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 text-xs font-black">
                  Check 4: Minor Data Protection
                </span>
                <span className="text-xs font-bold text-slate-400">DPDP Act 2023</span>
              </div>
              <h3 className="font-black text-slate-900 dark:text-white text-sm sm:text-base">
                Student Privacy Under 18 Years of Age
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Under India's DPDP Act 2023, tracking minors for behavioural advertising is prohibited. Only essential academic and account records may be stored with parental knowledge.
              </p>
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/30 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span><strong>Resolved:</strong> Zero third-party behavioural tracking and full user control over student records.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: AdSense */}
      {activeTab === "adsense" && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-5 rounded-2xl shadow-md">
            <h2 className="text-base sm:text-lg font-black flex items-center gap-2">
              <DollarSign className="w-6 h-6 text-amber-300" />
              Google AdSense Publisher Policies & Approval Guide
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 mt-1">
              Follow these essential publisher standards to keep monetization compliant and protect account standing:
            </p>
          </div>

          <div className="space-y-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <h3 className="font-black text-slate-900 dark:text-white text-sm sm:text-base flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 flex items-center justify-center text-xs font-black">1</span>
                Original High-Value Educational Content
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Publishers reject thin or scraped sites. Including <strong>200-Point High-Yield Chapter Notes, worked solutions, and formula banks</strong> strengthens original educational value.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <h3 className="font-black text-slate-900 dark:text-white text-sm sm:text-base flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 flex items-center justify-center text-xs font-black">2</span>
                Invalid Traffic & Clean Ad Placement
              </h3>
              <ul className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-2 pl-4 list-disc">
                <li>
                  <strong>Never click your own ads:</strong> Automated IP and device signals detect self-clicks immediately and permanently suspend accounts.
                </li>
                <li>
                  <strong>Never encourage clicks:</strong> Placing text asking visitors to support by clicking ads is strictly prohibited.
                </li>
                <li>
                  <strong>Keep exam controls clear:</strong> Avoid placing banners close to Next/Submit buttons inside active tests.
                </li>
              </ul>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <h3 className="font-black text-slate-900 dark:text-white text-sm sm:text-base flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 flex items-center justify-center text-xs font-black">3</span>
                Cookie & User Consent (GDPR/CPRA)
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Where applicable, display a clear consent notice explaining cookie usage for session preferences and analytics.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Firebase */}
      {activeTab === "firebase" && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-amber-600 to-orange-700 text-white p-5 rounded-2xl shadow-md">
            <h2 className="text-base sm:text-lg font-black flex items-center gap-2">
              <Flame className="w-6 h-6 text-yellow-300" />
              Firebase Firestore Security Rules & Quota Management
            </h2>
            <p className="text-xs sm:text-sm text-amber-100 mt-1">
              Recommended safeguards to protect student records and stay comfortably inside Spark free-tier quotas:
            </p>
          </div>

          <div className="space-y-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <h3 className="font-black text-slate-900 dark:text-white text-sm sm:text-base flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-500" />
                Firestore Security Rules Pattern
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Never allow unrestricted deletes (`allow delete: if false;`) on student records, and validate required schema fields on `create` and `update`.
              </p>
              <div className="bg-slate-950 text-slate-200 p-4 rounded-xl font-mono text-xs overflow-x-auto">
                <pre>{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /students/{studentId} {
      allow read: if true;
      allow create, update: if request.resource.data.keys().hasAll(['name', 'mobile'])
        && request.resource.data.name is string
        && request.resource.data.mobile is string;
      allow delete: if false;
    }
  }
}`}</pre>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <h3 className="font-black text-slate-900 dark:text-white text-sm sm:text-base flex items-center gap-2">
                <Database className="w-4 h-4 text-blue-500" />
                Free Spark Plan Quota Limits
              </h3>
              <ul className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-1.5 list-disc pl-4">
                <li><strong>Daily Free Reads:</strong> 50,000 documents / day</li>
                <li><strong>Daily Free Writes:</strong> 20,000 documents / day</li>
                <li><strong>Cloud Storage:</strong> 1 GB free Firestore data storage</li>
                <li>
                  <strong>Local Vault Caching:</strong> Our multi-vault architecture caches questions and student sessions locally plus on the server backup, cutting redundant Firestore reads dramatically.
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: DPDP Act */}
      {activeTab === "dpdp" && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-teal-700 to-emerald-800 text-white p-5 rounded-2xl shadow-md">
            <h2 className="text-base sm:text-lg font-black flex items-center gap-2">
              <ShieldAlert className="w-6 h-6 text-teal-300" />
              Digital Personal Data Protection Act (DPDP Act 2023 - India)
            </h2>
            <p className="text-xs sm:text-sm text-teal-100 mt-1">
              Data stewardship standards followed for registered students preparing for MHT-CET, NEET, and JEE Main:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
              <h3 className="font-black text-slate-900 dark:text-white text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600" />
                Parental Consent for Minors
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                For students under 18, registration details (name and mobile number) are collected with guardian consent strictly to manage test series access and academic scorecards.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
              <h3 className="font-black text-slate-900 dark:text-white text-sm flex items-center gap-2">
                <EyeOff className="w-4 h-4 text-rose-500" />
                No Behavioural Profiling or Data Sale
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Student study patterns, scores, and phone numbers are never sold, rented, or shared with third-party marketing brokers.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
              <h3 className="font-black text-slate-900 dark:text-white text-sm flex items-center gap-2">
                <Lock className="w-4 h-4 text-blue-500" />
                Right to Access & Erasure
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Students and parents may request correction or deletion of their personal profile data by contacting the institute administrator.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
              <h3 className="font-black text-slate-900 dark:text-white text-sm flex items-center gap-2">
                <Building className="w-4 h-4 text-amber-500" />
                Grievance Redressal Contact
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Any privacy concern can be raised directly with the Grievance Officer at Mi Marathiwala Classes, Ambad (+91 9307220454).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: Payment */}
      {activeTab === "payment" && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-purple-700 to-indigo-800 text-white p-5 rounded-2xl shadow-md">
            <h2 className="text-base sm:text-lg font-black flex items-center gap-2">
              <Building className="w-6 h-6 text-pink-300" />
              NPCI, RBI & PhonePe Merchant Payment & Refund Policy
            </h2>
            <p className="text-xs sm:text-sm text-purple-100 mt-1">
              Transparent billing, PhonePe UPI verification, and refund commitment:
            </p>
          </div>

          <div className="space-y-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <h3 className="font-black text-slate-900 dark:text-white text-sm sm:text-base">
                1. Merchant Category Code (MCC 8299 - Educational Services)
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Under NPCI guidelines, educational institutes and test platforms use <strong>MCC 8299 (Schools & Educational Services)</strong>. Payments are processed via verified UPI ID (<code className="font-mono">9307220454@yz</code>) with 12-digit UTR tracking.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <h3 className="font-black text-slate-900 dark:text-white text-sm sm:text-base">
                2. Official Refund & Cancellation Policy
              </h3>
              <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-2">
                <p>
                  <strong>• 10 Referrals 100% Cashback Milestone:</strong> Students who successfully refer 10 registered peers become eligible for full ₹29 fee cashback or ₹58+ wallet payout directly to their UPI ID within 24–48 hours.
                </p>
                <p>
                  <strong>• Duplicate / Failed Activation Refund:</strong> If an amount is debited without account activation within 24 hours, a full refund is processed after checking the 12-digit UTR transaction ID.
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <h3 className="font-black text-slate-900 dark:text-white text-sm sm:text-base">
                3. Customer Dispute Redressal Desk
              </h3>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm space-y-1.5 text-slate-700 dark:text-slate-300">
                <p><strong>Institute:</strong> Mi Marathiwala Classes, Ambad (Dist. Jalna, Maharashtra)</p>
                <p><strong>Helpline / WhatsApp:</strong> +91 9307220454</p>
                <p><strong>Resolution Turnaround:</strong> Maximum 24 to 48 working hours from complaint submission.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: Disclaimer */}
      {activeTab === "disclaimer" && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-slate-800 to-slate-900 text-white p-5 rounded-2xl shadow-md">
            <h2 className="text-base sm:text-lg font-black flex items-center gap-2">
              <FileText className="w-6 h-6 text-slate-300" />
              Statutory Examination & Trademark Disclaimer
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Official independent educational practice disclosure:
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <p>
                <strong>1. Independent Private Platform:</strong> Mi Marathiwala Classes is an independent private educational preparation portal. It has no official, governmental, or administrative affiliation with the <strong>State Common Entrance Test Cell, Maharashtra</strong> or the <strong>National Testing Agency (NTA)</strong>.
              </p>
              <p>
                <strong>2. Trademarks & Exam Names:</strong> Names such as 'MHT-CET', 'NEET (UG)', and 'JEE (Main)' are referenced strictly to identify official exam syllabi and patterns. All respective trademarks belong to their governing authorities.
              </p>
              <p>
                <strong>3. Previous Year Questions (PYQs):</strong> Memory-based and archival exam questions are compiled solely for educational practice under Fair Dealing principles (Section 52(1)(i) of the Indian Copyright Act, 1957).
              </p>
              <p>
                <strong>4. No Rank Guarantee:</strong> Practice tests and analytics assist students in speed, accuracy, and revision; actual examination scores depend on individual student preparation and performance.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
