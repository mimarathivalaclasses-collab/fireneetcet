import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Copy,
  Lock,
  LogOut,
  MessageCircle,
  RefreshCw,
  ShieldAlert,
  Smartphone,
} from "lucide-react";
import { PlatformStudent } from "../types";
import { platformApi } from "../api";
import { BrandMark } from "./BrandMark";

interface PendingApprovalPaywallProps {
  student: PlatformStudent;
  onStudentUpdate: (updated: PlatformStudent) => void;
  onLogout: () => void;
  onGoHome: () => void;
}

const UPI_ID = "9307220454@yz";
const CONTACT_PHONE = "9307220454";
const BRAND_NAME = "Mi Marathiwala Classes";

export const PendingApprovalPaywall: React.FC<PendingApprovalPaywallProps> = ({
  student,
  onStudentUpdate,
  onLogout,
  onGoHome,
}) => {
  const [utr, setUtr] = useState(student.paymentUtr || "");
  const [submittingUtr, setSubmittingUtr] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [copied, setCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "ok" | "err" | "info";
    text: string;
  } | null>(null);

  const activeAmount = 29;
  const upiUri = `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(
    BRAND_NAME
  )}&am=${activeAmount}&cu=INR&tn=${encodeURIComponent("Mi Marathiwala Classes Portal Access")}`;
  const phonepeUri = `phonepe://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(
    BRAND_NAME
  )}&am=${activeAmount}&cu=INR&tn=${encodeURIComponent("Mi Marathiwala Classes Portal Access")}`;
  const gpayUri = `tez://upi/pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(
    BRAND_NAME
  )}&am=${activeAmount}&cu=INR&tn=${encodeURIComponent("Mi Marathiwala Classes Portal Access")}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodeURIComponent(
    upiUri
  )}`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(UPI_ID).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCheckStatus = async (silent = false) => {
    if (!silent) setCheckingStatus(true);
    try {
      const res = await platformApi.getStudentProfile(student.id);
      if (res?.student) {
        if (
          res.student.isApproved === true ||
          res.student.paymentStatus === "paid" ||
          res.student.paymentStatus === "approved"
        ) {
          setStatusMessage({
            type: "ok",
            text: "अभिनंदन! तुमचे खाते Approve झाले आहे. डॅशबोर्ड सुरू होत आहे...",
          });
          onStudentUpdate(res.student);
          return;
        } else if (!silent) {
          setStatusMessage({
            type: "info",
            text: "खाते अजून Approve झालेले नाही. कृपया ₹29 पेमेंट करून स्क्रीनशॉट WhatsApp वर पाठवा.",
          });
        }
      }
    } catch {
      if (!silent) {
        setStatusMessage({
          type: "err",
          text: "स्थिती तपासण्यात त्रुटी आली. कृपया इंटरनेट कनेक्शन तपासा.",
        });
      }
    } finally {
      if (!silent) setCheckingStatus(false);
    }
  };

  // Auto-check approval status every 15 seconds in background
  useEffect(() => {
    const timer = window.setInterval(() => {
      handleCheckStatus(true);
    }, 15000);
    return () => window.clearInterval(timer);
  }, [student.id]);

  const handleSubmitUtr = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUtr = utr.trim();
    if (cleanUtr.length < 6) {
      setStatusMessage({
        type: "err",
        text: "कृपया वैध UTR / Transaction Reference नंबर टाका (किमान 6 ते 12 अंक).",
      });
      return;
    }
    setSubmittingUtr(true);
    setStatusMessage(null);
    try {
      await platformApi.submitPaymentUtr(cleanUtr, activeAmount);
      const updated: PlatformStudent = {
        ...student,
        paymentStatus: "pending_verification",
        paymentUtr: cleanUtr,
      };
      onStudentUpdate(updated);
      setStatusMessage({
        type: "ok",
        text: `UTR (${cleanUtr}) यशस्वीरित्या नोंदवला गेला! आता खालील WhatsApp बटणावर क्लिक करून स्क्रीनशॉट पाठवा.`,
      });
    } catch (err: any) {
      setStatusMessage({
        type: "err",
        text: err?.message || "UTR नोंदवता आला नाही. कृपया थेट WhatsApp वर पाठवा.",
      });
    } finally {
      setSubmittingUtr(false);
    }
  };

  const utrToShare = (utr.trim() || student.paymentUtr || "").trim();
  const whatsappMessage = encodeURIComponent(
    `नमस्कार सर,\nमी Mi Marathiwala Classes पोर्टलसाठी ₹${activeAmount} चे पेमेंट केले आहे.\n\nनाव: ${student.name}\nमोबाईल नंबर: ${student.mobile}\nलक्ष्य परीक्षा: ${student.examTarget}\nUTR क्रमांक: ${utrToShare || "स्क्रीनशॉट जोडला आहे"}\n\nकृपया माझे खाते तपासून Approve करा. धन्यवाद!`
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-[74px] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-3 cursor-pointer text-left"
          >
            <BrandMark className="w-10 h-10 sm:w-11 sm:h-11 shrink-0" />
            <div className="min-w-0">
              <span className="text-xl sm:text-3xl font-black tracking-tight text-[#172033] block leading-tight">
                Mi Marathiwala <span className="text-[#2563EB]">Classes</span>
              </span>
              <span className="text-xs font-semibold text-[#64748B] block">विद्यार्थी पोर्टल</span>
            </div>
          </button>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <div className="text-xs font-bold text-[#172033] truncate max-w-[180px]">
                {student.name}
              </div>
              <div className="text-[11px] font-mono-num text-[#64748B]">{student.mobile}</div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="px-3 py-1.5 rounded-lg border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Status Notification */}
        {statusMessage && (
          <div
            className={`p-4 rounded-2xl border text-xs sm:text-sm font-medium flex items-start gap-3 shadow-xs ${
              statusMessage.type === "ok"
                ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                : statusMessage.type === "err"
                ? "bg-red-50 border-red-300 text-red-900"
                : "bg-blue-50 border-blue-300 text-blue-900"
            }`}
          >
            {statusMessage.type === "ok" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : statusMessage.type === "err" ? (
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            ) : (
              <Clock className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 leading-relaxed">{statusMessage.text}</div>
          </div>
        )}

        {/* Hero Alert Box */}
        <div className="rounded-2xl bg-amber-500/10 border-2 border-amber-400 p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 text-amber-900 font-bold text-sm sm:text-base">
            <Clock className="w-5 h-5 text-amber-600 shrink-0 animate-pulse" />
            <span>नोंदणी पूर्ण झाली आहे · खाते मंजुरी प्रलंबित (Pending Approval)</span>
          </div>
          <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
            तुमचे खाते तयार झाले आहे. ॲपमध्ये प्रवेश करण्यासाठी खालील QR कोड स्कॅन करून फक्त{" "}
            <strong className="text-amber-900 underline font-extrabold">₹29 प्रवेश फी</strong> भरा
            आणि खाली दिलेल्या हिरव्या बटणावरून WhatsApp वर पेमेंट स्क्रीनशॉट किंवा UTR पाठवा. ॲडमिन
            पाहून लगेच तुमचे खाते <strong>Approve</strong> करतील.
          </p>
        </div>

        {/* Core Scanner & Payment Card */}
        <div className="soft-card rounded-2xl p-6 sm:p-8 space-y-6 bg-white border border-slate-200 shadow-sm text-center">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <Lock className="w-3.5 h-3.5" /> अधिकृत QR कोड स्कॅनर
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#172033] pt-1">
              फक्त ₹29 मध्ये संपूर्ण पोर्टल अनलॉक करा
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B]">
              सर्व Mock Tests, 4 Main-Exam Papers (NEET 720 / CET 200 / JEE 300), IMP 250+ बँक आणि
              PDF सोल्यूशन्स
            </p>
          </div>

          {/* Big QR Code with Frame */}
          <div className="inline-block p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] border-2 border-[#2563EB]/40 shadow-inner">
            <img
              src={qrUrl}
              alt="Mi Marathiwala Classes ₹29 QR Code Scanner"
              className="w-56 h-56 sm:w-64 sm:h-64 object-contain mx-auto rounded-xl bg-white p-2 border border-slate-200"
            />
            <div className="mt-3 text-center">
              <div className="text-xs font-semibold text-[#64748B]">देय रक्कम (Amount)</div>
              <div className="text-3xl font-extrabold text-[#2563EB] tabular-nums leading-none mt-0.5">
                ₹29
              </div>
            </div>
          </div>

          {/* UPI ID Copy Box */}
          <div className="max-w-md mx-auto p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-between gap-3">
            <div className="text-left min-w-0">
              <div className="text-[11px] font-semibold text-[#64748B]">UPI ID (PhonePe / GPay / Paytm)</div>
              <div className="text-sm sm:text-base font-mono-num font-bold text-[#172033] truncate">
                {UPI_ID}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors ${
                copied
                  ? "bg-emerald-600 text-white"
                  : "bg-white border border-slate-300 text-[#172033] hover:bg-slate-50"
              }`}
            >
              {copied ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy ID</span>
                </>
              )}
            </button>
          </div>

          {/* Mobile Direct Pay Buttons */}
          <div className="max-w-md mx-auto flex flex-wrap items-center justify-center gap-2 pt-1">
            <a
              href={phonepeUri}
              className="px-3.5 py-2 rounded-xl bg-[#5f259f] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs hover:opacity-90"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>PhonePe ने भरा</span>
            </a>
            <a
              href={gpayUri}
              className="px-3.5 py-2 rounded-xl bg-[#0F9D58] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs hover:opacity-90"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Google Pay ने भरा</span>
            </a>
            <a
              href={upiUri}
              className="px-3.5 py-2 rounded-xl bg-[#002e6e] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs hover:opacity-90"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Paytm / Any UPI</span>
            </a>
          </div>

          {/* Divider */}
          <div className="pt-2 border-t border-slate-100" />

          {/* UTR Form */}
          <form onSubmit={handleSubmitUtr} className="max-w-md mx-auto text-left space-y-3">
            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#172033]">
                पेमेंट झाल्यानंतर मिळालेला UTR / Reference No. इथे टाका:
              </span>
              <input
                type="text"
                required
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                placeholder="उदा. 435678912345 (12 अंकी UTR)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono-num focus:border-[#2563EB] focus:outline-none"
              />
            </label>
            <button
              type="submit"
              disabled={submittingUtr}
              className="w-full py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-xs sm:text-sm font-bold cursor-pointer transition-colors shadow-xs"
            >
              {submittingUtr ? "UTR नोंदवत आहे..." : "UTR सबमिट करा (Submit UTR)"}
            </button>
            {student.paymentUtr && (
              <p className="text-xs text-emerald-700 font-semibold text-center">
                ✅ नोंदवलेला UTR: {student.paymentUtr}
              </p>
            )}
          </form>

          {/* Prominent WhatsApp Share Button */}
          <div className="max-w-md mx-auto pt-2 space-y-2">
            <a
              href={`https://wa.me/91${CONTACT_PHONE}?text=${whatsappMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 px-5 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-sm sm:text-base font-extrabold flex items-center justify-center gap-2.5 shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              <MessageCircle className="w-5 h-5 fill-white" />
              <span>WhatsApp वर पेमेंट डिटेल्स शेअर करा</span>
            </a>
            <p className="text-[11px] text-[#64748B]">
              स्क्रीनशॉट पाठवल्यानंतर ॲडमिन तुमचे खाते तपासून लगेच <strong>Approve</strong> करतील.
            </p>
          </div>

          {/* Refresh / Check Approval Status Button */}
          <div className="max-w-md mx-auto pt-4 border-t border-slate-100 flex items-center justify-center gap-3">
            <button
              type="button"
              disabled={checkingStatus}
              onClick={() => handleCheckStatus(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#172033] text-xs font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${checkingStatus ? "animate-spin text-[#2563EB]" : ""}`} />
              <span>{checkingStatus ? "तपासत आहे..." : "मंजुरी स्थिती तपासा (Check Status)"}</span>
            </button>
          </div>
        </div>

        {/* 4 Simple Steps Card */}
        <div className="soft-card rounded-2xl p-5 space-y-3 bg-white border border-slate-200 text-xs sm:text-sm text-[#172033]">
          <h3 className="font-bold text-sm text-[#172033] flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#2563EB]" />
            <span>मंजुरी मिळवण्याची सोपी प्रक्रिया (4 Steps):</span>
          </h3>
          <ol className="space-y-2 pl-5 list-decimal text-[#64748B]">
            <li>
              वरील <strong>₹29 QR कोड</strong> स्कॅन करून PhonePe, Google Pay किंवा Paytm द्वारे पेमेंट करा.
            </li>
            <li>
              पेमेंट पावतीवरील <strong>12 अंकी UTR क्रमांक</strong> वरील बॉक्समध्ये सबमिट करा.
            </li>
            <li>
              मोठ्या हिरव्या बटणावर क्लिक करून <strong>WhatsApp वर पेमेंटचा स्क्रीनशॉट</strong> पाठवा.
            </li>
            <li>
              स्क्रीनशॉट पाहून ॲडमिन तुमचे खाते लगेच <strong>Approve</strong> करतील आणि सर्व टेस्ट्स सुरू होतील.
            </li>
          </ol>
        </div>
      </main>
    </div>
  );
};
