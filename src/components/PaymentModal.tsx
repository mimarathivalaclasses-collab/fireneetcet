import React, { useState } from "react";
import {
  X,
  CheckCircle2,
  Copy,
  Zap,
  Smartphone,
  Phone,
  Gift,
  Clock,
  MessageCircle,
  AlertTriangle,
} from "lucide-react";
import confetti from "canvas-confetti";
import { StudentUser } from "../types";
import { saveStudentToCloud } from "../services/firebase";
import { recordReferralTransaction } from "../utils/referralSystem";
import { getOrCreateDeviceId, getDeviceName } from "../utils/deviceSecurity";
import { saveStudentPermanently, getAllStudentsFromVaults, VAULT_KEYS } from "../services/dataVault";
import { saveUserSession } from "../utils/authSession";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPaymentSuccess?: (utr: string, updatedStudent?: StudentUser) => void;
  planTitle?: string;
  planPrice?: number;
  currentUser?: StudentUser | null;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  onPaymentSuccess,
  planTitle = "Mi Marathiwala Classes — Complete Student Access Pack",
  planPrice = 29,
  currentUser,
}) => {
  const [utrNumber, setUtrNumber] = useState<string>("");
  const [studentName, setStudentName] = useState<string>(currentUser?.name || "");
  const [studentPhone, setStudentPhone] = useState<string>(currentUser?.mobile || "");
  const [referralCodeInput, setReferralCodeInput] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittedSuccess, setSubmittedSuccess] = useState<boolean>(false);
  const [recordedUtr, setRecordedUtr] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  if (!isOpen) return null;

  const activeAmount = planPrice || 29;
  const activePlanTitle =
    planTitle || "Mi Marathiwala Classes — Complete Practice Pack (MHT-CET / NEET / JEE)";

  const UPI_ID = "9307220454@yz";
  const CONTACT_NUMBER = "9307220454";
  const BRAND_NAME = "Mi Marathiwala Classes";

  const upiUri = `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(
    BRAND_NAME
  )}&am=${activeAmount}&cu=INR&tn=${encodeURIComponent("Mi Marathiwala Classes Student Access")}`;

  const gpayUri = `tez://upi/pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(
    BRAND_NAME
  )}&am=${activeAmount}&cu=INR&tn=${encodeURIComponent("Mi Marathiwala Classes Student Access")}`;

  const phonepeUri = `phonepe://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(
    BRAND_NAME
  )}&am=${activeAmount}&cu=INR&tn=${encodeURIComponent("Mi Marathiwala Classes Student Access")}`;

  const paytmUri = `paytmmp://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(
    BRAND_NAME
  )}&am=${activeAmount}&cu=INR&tn=${encodeURIComponent("Mi Marathiwala Classes Student Access")}`;

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodeURIComponent(
    upiUri
  )}`;

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(UPI_ID).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSubmitPayment = (customUtr?: string) => {
    setErrorMessage("");
    const finalUtr = (customUtr ?? utrNumber).trim();
    const phone = studentPhone.trim() || currentUser?.mobile || CONTACT_NUMBER;
    const name = studentName.trim() || currentUser?.name || "Student";

    if (!finalUtr || finalUtr.length < 4) {
      setErrorMessage("Please enter a valid UTR / Transaction Reference number.");
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setSubmittedSuccess(true);
      setRecordedUtr(finalUtr);

      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });

      let targetStudent: StudentUser;

      try {
        const students = getAllStudentsFromVaults();
        const cleanPhoneDigits = phone.replace(/\D/g, "");

        const studentIdx = students.findIndex((s) => {
          const sDigits = (s.mobile || "").replace(/\D/g, "");
          return (
            (cleanPhoneDigits.length >= 10 && sDigits.slice(-10) === cleanPhoneDigits.slice(-10)) ||
            s.mobile === phone
          );
        });

        if (studentIdx >= 0) {
          targetStudent = {
            ...students[studentIdx],
            isFeePaid: true,
            paymentStatus: "paid",
            paymentUtr: finalUtr,
            amountPaid: activeAmount,
            approvalStatus: "approved",
            isApproved: true,
            updatedAt: Date.now(),
          };
        } else {
          targetStudent = {
            id: `student_user_${Date.now()}`,
            name: name,
            mobile: cleanPhoneDigits.length >= 10 ? cleanPhoneDigits.slice(-10) : phone,
            password: "123",
            examTarget: currentUser?.examTarget || "MHT_CET",
            primaryDeviceId: getOrCreateDeviceId(),
            primaryDeviceName: getDeviceName(),
            approvalStatus: "approved",
            registeredAt: Date.now(),
            lastLoginAt: Date.now(),
            isApproved: true,
            isFeePaid: true,
            paymentStatus: "paid",
            paymentUtr: finalUtr,
            amountPaid: activeAmount,
            role: "student",
          };
        }

        saveStudentPermanently(targetStudent);
        saveUserSession(targetStudent);
        saveStudentToCloud(targetStudent);

        const existingReceiptsRaw = localStorage.getItem(VAULT_KEYS.PAYMENTS);
        const existingReceipts = existingReceiptsRaw ? JSON.parse(existingReceiptsRaw) : [];
        const newReceipt = {
          id: `pay-${Date.now()}`,
          upiId: UPI_ID,
          amount: activeAmount,
          planName: activePlanTitle,
          utr: finalUtr,
          studentName: name,
          studentPhone: phone,
          date: new Date().toISOString(),
          status: "completed",
        };
        existingReceipts.unshift(newReceipt);
        localStorage.setItem(VAULT_KEYS.PAYMENTS, JSON.stringify(existingReceipts));
        localStorage.setItem(VAULT_KEYS.PAYMENTS_VAULT, JSON.stringify(existingReceipts));

        if (referralCodeInput.trim()) {
          try {
            recordReferralTransaction({
              referrerCode: referralCodeInput.trim(),
              referredStudent: {
                id: targetStudent.id,
                name: targetStudent.name,
                mobile: targetStudent.mobile,
                examTarget: targetStudent.examTarget,
                paymentStatus: "paid",
              },
              planPrice: activeAmount,
            });
          } catch {}
        }

        if (onPaymentSuccess) {
          onPaymentSuccess(finalUtr, targetStudent);
        }
      } catch (err) {
        console.error("Payment submission error:", err);
      }
    }, 500);
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSubmitPayment(utrNumber);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-start sm:items-center justify-center p-3 sm:p-4 pt-[max(1rem,env(safe-area-inset-top,0px))] pb-[max(1.5rem,env(safe-area-inset-bottom,0px))]">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200 relative my-auto text-slate-900">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors cursor-pointer z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Banner */}
        <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 p-6 text-white text-center relative">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center mx-auto mb-2.5 shadow-sm">
            <Zap className="w-6 h-6 text-amber-400 fill-amber-400" />
          </div>

          <h2 className="text-xl sm:text-2xl font-black tracking-tight flex items-center justify-center gap-2">
            <span>Direct PhonePe & UPI Registration</span>
          </h2>
          <p className="text-emerald-200/90 text-xs mt-1 font-medium">
            Pay just ₹{activeAmount} via PhonePe, Google Pay, Paytm, or BHIM
          </p>

          <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-bold">
            <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span>Student All-in-One Access · Only ₹{activeAmount}</span>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-7 space-y-5">
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {submittedSuccess ? (
            <div className="p-6 rounded-3xl bg-amber-50 border-2 border-amber-300 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-lg">
                <Clock className="w-9 h-9" />
              </div>
              <h3 className="text-xl font-black text-slate-900">
                Payment Receipt Recorded!
              </h3>
              <p className="text-xs text-slate-700 font-medium leading-relaxed">
                Your UTR: <strong>{recordedUtr}</strong> has been saved safely.{" "}
                <strong>Your account is unlocked and admin verification details have been logged.</strong>
              </p>

              <div className="p-3 bg-white rounded-xl border border-amber-200 text-xs font-mono font-bold text-slate-800">
                Amount: ₹{activeAmount} | Mobile: {studentPhone || currentUser?.mobile}
              </div>

              <a
                href={`https://wa.me/91${CONTACT_NUMBER}?text=${encodeURIComponent(
                  `Hello Admin Sir, I have completed ₹${activeAmount} UPI payment and submitted UTR.\n\nName: ${
                    studentName || currentUser?.name || "Student"
                  }\nMobile: ${studentPhone || currentUser?.mobile || CONTACT_NUMBER}\nAmount: ₹${activeAmount}\nUTR No: ${recordedUtr}\nExam: ${
                    currentUser?.examTarget || "MHT-CET"
                  }\n\nPlease verify my registration.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send Receipt to Admin on WhatsApp ({CONTACT_NUMBER})</span>
              </a>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 rounded-2xl bg-slate-900 text-white font-black text-xs shadow-xs transition-colors cursor-pointer"
              >
                Done & Continue Practice
              </button>
            </div>
          ) : (
            <>
              {/* Active Plan Pricing Card */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border border-emerald-200 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-wider text-emerald-700">
                    Complete Student Access Pack
                  </div>
                  <div className="text-xs font-black text-slate-900 line-clamp-1 mt-0.5">
                    {activePlanTitle}
                  </div>
                  <div className="text-[11px] text-emerald-800 font-semibold mt-0.5">
                    Practice MCQs · 10 Grand Mocks · 200-Pt Notes · OMR
                  </div>
                </div>
                <div className="text-right shrink-0 pl-3">
                  <div className="text-[10px] text-slate-500 font-bold uppercase">Fee</div>
                  <div className="text-2xl font-black text-emerald-900 font-mono">
                    ₹{activeAmount}
                  </div>
                </div>
              </div>

              {/* 10 Referral Offer */}
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-300 flex items-start gap-2.5">
                <Gift className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-950">
                  <span className="font-black text-amber-900">
                    Refer 10 friends and get 100% fee refund!
                  </span>
                  <p className="text-[11px] text-amber-800 mt-0.5 leading-snug">
                    When 10 friends join using your referral code, your full ₹{activeAmount} fee is refunded directly to your UPI account.
                  </p>
                </div>
              </div>

              {/* Direct PhonePe Primary CTA + Other UPI Apps */}
              <div className="space-y-2">
                <a
                  href={phonepeUri}
                  className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white font-black text-sm flex items-center justify-center gap-2 shadow-md transition-all"
                >
                  <Smartphone className="w-4 h-4" />
                  <span>Pay ₹{activeAmount} Directly in PhonePe</span>
                </a>

                <div className="grid grid-cols-3 gap-2">
                  <a
                    href={gpayUri}
                    className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-center font-bold text-xs text-slate-800 flex items-center justify-center transition-all"
                  >
                    <span>Google Pay</span>
                  </a>
                  <a
                    href={paytmUri}
                    className="p-2.5 rounded-xl bg-cyan-50 hover:bg-cyan-100 border border-cyan-300 text-center font-bold text-xs text-cyan-900 flex items-center justify-center transition-all"
                  >
                    <span>Paytm</span>
                  </a>
                  <a
                    href={upiUri}
                    className="p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-center font-bold text-xs text-emerald-900 flex items-center justify-center transition-all"
                  >
                    <span>BHIM / Any UPI</span>
                  </a>
                </div>
              </div>

              {/* QR Code Box */}
              <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-center">
                <div className="bg-white p-3 rounded-2xl border border-slate-300 shadow-md inline-block">
                  <img
                    src={qrCodeUrl}
                    alt="Payment QR Code"
                    className="w-44 h-44 sm:w-48 sm:h-48 object-contain mx-auto"
                  />
                  <div className="mt-2 text-[10px] font-black text-slate-600 uppercase tracking-wider">
                    Scan with Any UPI App (₹{activeAmount})
                  </div>
                </div>

                {/* Copy Official Payee UPI ID */}
                <div className="w-full max-w-sm space-y-1.5">
                  <div className="text-xs font-bold text-slate-700 flex items-center justify-center gap-1">
                    <span>Official Payee UPI ID:</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white p-1.5 rounded-xl border-2 border-emerald-500 shadow-xs">
                    <span className="flex-1 font-mono font-black text-sm text-slate-950 tracking-wide text-left pl-2 select-all">
                      {UPI_ID}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1 transition-all cursor-pointer ${
                        copied
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-900 hover:bg-slate-800 text-white"
                      }`}
                    >
                      {copied ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* UTR Submission Form */}
              <form onSubmit={handleVerifySubmit} className="space-y-2.5">
                <div className="text-xs font-bold text-slate-800">
                  After payment, enter your UTR reference below:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Student Name"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="px-3 py-2 border border-slate-300 bg-white text-slate-900 rounded-xl text-xs font-semibold focus:border-emerald-600 focus:outline-none"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="10-Digit Mobile Number"
                    value={studentPhone}
                    onChange={(e) => setStudentPhone(e.target.value)}
                    className="px-3 py-2 border border-slate-300 bg-white text-slate-900 rounded-xl text-xs font-semibold focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <input
                    type="text"
                    required
                    placeholder="12-digit UTR / Ref No. (e.g. 423819028341)"
                    value={utrNumber}
                    onChange={(e) => setUtrNumber(e.target.value)}
                    className="w-full px-3 py-2.5 border-2 border-slate-300 bg-white text-slate-900 rounded-xl text-xs font-mono font-bold focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <input
                    type="text"
                    placeholder="Referral / Agent Code (Optional, e.g. REF-988106)"
                    value={referralCodeInput}
                    onChange={(e) => setReferralCodeInput(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 border border-slate-300 bg-white text-slate-900 rounded-xl text-xs font-mono font-semibold uppercase focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-700 hover:to-teal-800 text-white font-extrabold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isSubmitting ? "Submitting..." : "Submit Payment Receipt"}</span>
                </button>
              </form>

              {/* Direct WhatsApp Contact */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-600 text-[11px] flex items-center justify-between">
                <div className="flex items-center gap-1.5 font-medium">
                  <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>
                    Admin Support: <strong>{CONTACT_NUMBER}</strong>
                  </span>
                </div>
                <a
                  href={`https://wa.me/91${CONTACT_NUMBER}?text=${encodeURIComponent(
                    `Hello Sir, I completed the ₹${activeAmount} payment. Please verify and approve my account.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-emerald-700 hover:underline cursor-pointer"
                >
                  WhatsApp
                </a>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
