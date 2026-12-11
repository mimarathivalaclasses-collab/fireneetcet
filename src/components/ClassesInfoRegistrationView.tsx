import React, { useState } from "react";
import {
  Building2,
  CheckCircle2,
  Sparkles,
  ArrowLeft,
  Copy,
  Gift,
  FileSpreadsheet,
  BarChart3,
} from "lucide-react";
import { InstituteProfile, LanguageMode } from "../types";
import {
  getAllInstitutes,
  saveAllInstitutes,
} from "../data/coachingInstitutesData";

interface ClassesInfoRegistrationViewProps {
  language: LanguageMode;
  onBack?: () => void;
  onOpenPortal: () => void;
  onSelectInstitute: (institute: InstituteProfile) => void;
}

export const ClassesInfoRegistrationView: React.FC<ClassesInfoRegistrationViewProps> = ({
  onBack,
  onOpenPortal,
  onSelectInstitute,
}) => {
  const MARATHIWALA_AMBAD_INSTITUTE: InstituteProfile = {
    id: "inst_plpc_ambad",
    name: "Mi Marathiwala Classes, Ambad (Jalna)",
    instituteCode: "MARATHIWALA-AMBAD",
    directorName: "Prof. D. K. Sir (Director - Mi Marathiwala Classes)",
    contactNumber: "+91 93072 20454",
    city: "Ambad, Dist. Jalna, Maharashtra",
    adminPasscode: "marathi123",
    maxStudentsLimit: 2000,
    batches: [
      "Marathiwala 12th Toppers Super-50 (PCM)",
      "Marathiwala Target NEET 650+ Medico",
      "Marathiwala MHT-CET 99+ Percentile",
      "Marathiwala 11th Science Foundation Star",
    ],
    bannerNotice: "Mi Marathiwala Classes CBT Portal: Weekly Grand Mock Test is LIVE every Sunday 10:00 AM.",
    createdAt: 1704067200000,
  };

  const [instName, setInstName] = useState("");
  const [directorName, setDirectorName] = useState("");
  const [contactMobile, setContactMobile] = useState("");
  const [city, setCity] = useState("");
  const [passcode, setPasscode] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedStudentLink, setCopiedStudentLink] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState<InstituteProfile | null>(null);

  const [refClassCode] = useState("MARATHIWALA-AMBAD");
  const [copiedRefLink, setCopiedRefLink] = useState(false);

  const classesRefLink = `${window.location.origin}${window.location.pathname}?ref_class=${refClassCode}`;

  const handleCopyRefLink = () => {
    navigator.clipboard.writeText(classesRefLink);
    setCopiedRefLink(true);
    setTimeout(() => setCopiedRefLink(false), 3000);
  };

  const handleLaunchMarathiwalaDemo = () => {
    const all = getAllInstitutes();
    let marathiwala = all.find((i) => i.instituteCode === "MARATHIWALA-AMBAD");
    if (!marathiwala) {
      marathiwala = MARATHIWALA_AMBAD_INSTITUTE;
      all.unshift(marathiwala);
      saveAllInstitutes(all);
    }
    sessionStorage.setItem("mhtcet_active_whitelabel_institute_v1", JSON.stringify(marathiwala));
    onSelectInstitute(marathiwala);
    onOpenPortal();
  };

  const handleRegisterInstitute = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!instName.trim() || !contactMobile.trim() || !directorName.trim()) {
      setFormError("Please enter institute name, director name, and mobile number.");
      return;
    }

    const cleanCode =
      instName
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 8) || `CLS${Math.floor(1000 + Math.random() * 9000)}`;

    const newProfile: InstituteProfile = {
      id: `inst_${Date.now()}`,
      name: instName.trim(),
      instituteCode: cleanCode,
      directorName: `Director: ${directorName.trim()}`,
      contactNumber: contactMobile.trim(),
      city: city.trim() || "Maharashtra",
      adminPasscode: passcode.trim() || "123456",
      maxStudentsLimit: 2000,
      batches: [
        "12th Science Toppers (PCM)",
        "Target NEET Super-30 (PCB)",
        "MHT-CET FastTrack Crash Batch",
      ],
      bannerNotice: `Welcome to ${instName.trim()} CBT Portal. Attempt all weekly tests regularly.`,
      createdAt: Date.now(),
    };

    const all = getAllInstitutes();
    all.push(newProfile);
    saveAllInstitutes(all);
    sessionStorage.setItem("mhtcet_active_whitelabel_institute_v1", JSON.stringify(newProfile));

    setRegistrationSuccess(newProfile);
    onSelectInstitute(newProfile);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16 px-3 sm:px-6">
      <div className="bg-gradient-to-br from-purple-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-purple-800/40 relative overflow-hidden">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              {onBack && (
                <button
                  id="btn-classes-info-close"
                  onClick={onBack}
                  className="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ring-1 ring-white/20"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-amber-300" />
                  <span>Back to Home</span>
                </button>
              )}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-black border border-purple-400/30">
                <Building2 className="w-3.5 h-3.5 text-amber-300" />
                <span>White-Label Coaching Academy · ₹499/Year</span>
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Online CBT App for Coaching Classes Across Maharashtra
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Your own coaching institute name, custom student portal, capacity for 2,000 students, custom tests, instant ranking, and WhatsApp progress reports for parents.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              onClick={handleLaunchMarathiwalaDemo}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 fill-slate-950" />
              <span>View Mi Marathiwala Demo</span>
            </button>
            <button
              onClick={onOpenPortal}
              className="px-5 py-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-black text-xs uppercase tracking-wider border border-white/20 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Building2 className="w-4 h-4 text-purple-300" />
              <span>Open Classes Portal</span>
            </button>
          </div>
        </div>
      </div>

      {/* 40% Referral Program Highlight Banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white rounded-3xl p-5 sm:p-6 shadow-lg border border-emerald-400/40 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-black">
              <Gift className="w-3.5 h-3.5 text-amber-300" />
              <span>Classes Referral Partner Program · Direct 40% Commission</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black">
              Refer Coaching Institutes and Earn 40% Commission (₹200 per Institute)!
            </h2>
            <p className="text-xs sm:text-sm text-emerald-50">
              Share your referral link with partner academies, junior colleges, and coaching institutes. Earn ₹200 directly via UPI for every ₹499 activation.
            </p>
          </div>

          <div className="bg-white/15 backdrop-blur-md p-3.5 rounded-2xl border border-white/25 text-center min-w-[140px]">
            <div className="text-[10px] text-emerald-100 uppercase font-bold">Direct Payout</div>
            <div className="text-2xl font-black text-amber-300 font-mono-numbers">40%</div>
            <div className="text-[11px] font-bold text-white">₹200 / Class</div>
          </div>
        </div>

        <div className="pt-2 border-t border-white/20 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="flex-1 flex items-center gap-2 bg-white/10 px-3.5 py-2.5 rounded-2xl border border-white/20">
            <span className="text-xs text-white/80 font-bold shrink-0">Referral Link:</span>
            <span className="font-mono text-xs text-white truncate flex-1">{classesRefLink}</span>
          </div>
          <button
            onClick={handleCopyRefLink}
            className="px-4 py-2.5 rounded-2xl bg-white text-emerald-950 hover:bg-emerald-50 font-black text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0 shadow-sm"
          >
            {copiedRefLink ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Link Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-emerald-700" />
                <span>Copy Referral Link</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Feature Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-2.5">
          <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-800 flex items-center justify-center font-black">
            <Building2 className="w-5 h-5 text-purple-700" />
          </div>
          <h3 className="font-black text-sm text-slate-900">1. Full White-Label Branding</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Your institute name, contact number, and director name appear across the student portal for a dedicated branded learning experience.
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-2.5">
          <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-800 flex items-center justify-center font-black">
            <FileSpreadsheet className="w-5 h-5 text-indigo-700" />
          </div>
          <h3 className="font-black text-sm text-slate-900">2. Create Tests in Minutes</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Upload Excel sheets, paste Word questions, or generate non-repeating chapter and full mock tests straight from our verified question bank.
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-2.5">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black">
            <BarChart3 className="w-5 h-5 text-emerald-700" />
          </div>
          <h3 className="font-black text-sm text-slate-900">3. Rank & Parent Reports</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Instant batch leaderboards and subject-wise score analytics ready to share directly with parents via WhatsApp.
          </p>
        </div>
      </div>

      {/* Mi Marathiwala Classes Ambad Spotlight Card */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-orange-50 via-amber-50 to-white border-2 border-orange-300 shadow-md space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-orange-600 text-white">
              Live Demo Institute
            </span>
            <h3 className="text-lg font-black text-orange-950">
              Mi Marathiwala Classes, Ambad (Dist. Jalna)
            </h3>
            <p className="text-xs text-slate-600 font-medium">
              Director: Prof. D. K. Sir · Code: <strong className="font-mono text-orange-900">MARATHIWALA-AMBAD</strong> · Passcode: <strong className="font-mono text-orange-900">marathi123</strong>
            </p>
          </div>
          <button
            onClick={handleLaunchMarathiwalaDemo}
            className="px-4 py-2.5 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-black text-xs shadow-md transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Preview Marathiwala Portal</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="p-3 rounded-2xl bg-white border border-indigo-100 text-center">
            <span className="text-[10px] text-slate-500 block">Student Capacity</span>
            <span className="font-black text-slate-900 text-base font-mono-numbers">2,000+</span>
          </div>
          <div className="p-3 rounded-2xl bg-white border border-indigo-100 text-center">
            <span className="text-[10px] text-slate-500 block">Active Batches</span>
            <span className="font-black text-slate-900 text-base font-mono-numbers">4 Batches</span>
          </div>
          <div className="p-3 rounded-2xl bg-white border border-indigo-100 text-center">
            <span className="text-[10px] text-slate-500 block">Online Tests</span>
            <span className="font-black text-slate-900 text-base font-mono-numbers">Weekly CBT</span>
          </div>
          <div className="p-3 rounded-2xl bg-white border border-indigo-100 text-center">
            <span className="text-[10px] text-slate-500 block">30-Min Trial</span>
            <span className="font-black text-emerald-700 text-base">Free</span>
          </div>
        </div>
      </div>

      {/* Classes Registration Form */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-lg space-y-6">
        <div className="border-b pb-4">
          <h2 className="text-xl font-black text-slate-900">
            New Coaching Class Registration Form
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Fill out the form below to start your 30-minute free trial immediately. No advance payment required.
          </p>
        </div>

        {registrationSuccess ? (
          <div className="p-6 rounded-3xl bg-emerald-50 border-2 border-emerald-300 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-black text-base text-emerald-950">
                  Congratulations! {registrationSuccess.name} is registered.
                </h3>
                <p className="text-xs text-emerald-800">
                  Institute Code: <strong className="font-mono">{registrationSuccess.instituteCode}</strong> · Admin Passcode: <strong className="font-mono">{registrationSuccess.adminPasscode}</strong>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => {
                  onSelectInstitute(registrationSuccess);
                  onOpenPortal();
                }}
                className="px-5 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer flex items-center gap-2"
              >
                <Building2 className="w-4 h-4" />
                <span>Open Classes Dashboard</span>
              </button>
              <button
                onClick={() => {
                  const link = `${window.location.origin}${window.location.pathname}?class=${registrationSuccess.instituteCode}`;
                  navigator.clipboard.writeText(link);
                  setCopiedStudentLink(true);
                  setTimeout(() => setCopiedStudentLink(false), 3000);
                }}
                className="px-4 py-3 rounded-2xl bg-white border border-emerald-300 text-emerald-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-4 h-4 text-emerald-700" />
                <span>{copiedStudentLink ? "Student Link Copied!" : "Copy Direct Student Link"}</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleRegisterInstitute} className="space-y-4">
            {formError && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-black text-slate-700 block mb-1">
                  Institute / Coaching Class Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Shree Science Academy"
                  value={instName}
                  onChange={(e) => setInstName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl border-2 border-slate-200 focus:border-purple-600 font-bold text-xs outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-black text-slate-700 block mb-1">
                  Director Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Prof. A. K. Patil Sir"
                  value={directorName}
                  onChange={(e) => setDirectorName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl border-2 border-slate-200 focus:border-purple-600 font-bold text-xs outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-black text-slate-700 block mb-1">
                  WhatsApp Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="10-digit number"
                  value={contactMobile}
                  onChange={(e) => setContactMobile(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl border-2 border-slate-200 focus:border-purple-600 font-mono font-bold text-xs outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-black text-slate-700 block mb-1">
                  City / District
                </label>
                <input
                  type="text"
                  placeholder="e.g. Pune / Latur / Sambhajinagar"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl border-2 border-slate-200 focus:border-purple-600 font-bold text-xs outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-black text-slate-700 block mb-1">
                  Admin Passcode
                </label>
                <input
                  type="text"
                  placeholder="e.g. 2026 or your mobile number"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl border-2 border-slate-200 focus:border-purple-600 font-mono font-bold text-xs outline-none"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 text-xs text-purple-950 leading-relaxed">
              <strong>30-Minute Free Trial:</strong> Submitting this form creates your dedicated coaching portal and direct student login link right away.
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-purple-700 to-indigo-800 hover:from-purple-800 hover:to-indigo-900 text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer flex items-center gap-2"
              >
                <Building2 className="w-4 h-4" />
                <span>Register Class & Start 30-Min Trial</span>
              </button>
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  className="px-4 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
