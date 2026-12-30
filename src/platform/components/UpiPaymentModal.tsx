import React, { useState } from "react";
import { CheckCircle2, Copy, Loader2, Lock, MessageCircle, Smartphone, X } from "lucide-react";
import { PlatformStudent } from "../types";
import { platformApi } from "../api";

interface UpiPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  amount: number;
  student: PlatformStudent;
  onSubmitted: (updatedStudent: PlatformStudent) => void;
}

const UPI_ID = "9307220454@yz";
const CONTACT_PHONE = "9307220454";
const BRAND_NAME = "Mi Marathiwala Classes";

export const UpiPaymentModal: React.FC<UpiPaymentModalProps> = ({
  isOpen,
  onClose,
  title,
  amount,
  student,
  onSubmitted,
}) => {
  const [utr, setUtr] = useState(student.paymentUtr || "");
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const activeAmount = Math.max(1, amount || 29);
  const upiUri = `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(
    BRAND_NAME
  )}&am=${activeAmount}&cu=INR&tn=${encodeURIComponent("Mi Marathiwala Classes Access")}`;
  const phonepeUri = `phonepe://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(
    BRAND_NAME
  )}&am=${activeAmount}&cu=INR&tn=${encodeURIComponent("Mi Marathiwala Classes Access")}`;
  const gpayUri = `tez://upi/pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(
    BRAND_NAME
  )}&am=${activeAmount}&cu=INR&tn=${encodeURIComponent("Mi Marathiwala Classes Access")}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(
    upiUri
  )}`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(UPI_ID).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmitUtr = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = utr.trim();
    if (cleaned.length < 6) {
      setError("Please enter a valid UTR / Transaction Reference number.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await platformApi.submitPaymentUtr(cleaned, activeAmount);
      const updated: PlatformStudent = {
        ...student,
        paymentStatus: "pending_verification",
        paymentUtr: cleaned,
      };
      onSubmitted(updated);
      setDone(true);
    } catch (err: any) {
      setError(err?.message || "Could not submit UTR. Please send it on WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappText = encodeURIComponent(
    `Hello Sir, I paid ₹${activeAmount} for Mi Marathiwala Classes.\nName: ${student.name}\nMobile: ${student.mobile}\nExam: ${student.examTarget}\nUTR No: ${utr.trim()}\nPlease approve my account.`
  );

  return (
    <div className="fixed inset-0 z-[90] bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md max-h-[92vh] overflow-y-auto">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4 text-amber-600" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#172033] truncate">Unlock Full Paid Access</h2>
              <p className="text-xs text-[#64748B] truncate">{title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#64748B] hover:bg-slate-100 cursor-pointer"
            aria-label="Close payment window"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {done ? (
            <div className="space-y-4 text-center py-2">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-[#172033]">UTR Submitted for Verification</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  UTR <span className="font-mono-num font-semibold text-[#172033]">{utr.trim()}</span>{" "}
                  for ₹{activeAmount} has been saved. Once Admin verifies your payment, all 110+ mock
                  tests and practice sets unlock automatically.
                </p>
              </div>
              <a
                href={`https://wa.me/91${CONTACT_PHONE}?text=${whatsappText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send Screenshot / UTR on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2 rounded-xl border border-slate-200 text-sm font-medium text-[#64748B] hover:text-[#172033] cursor-pointer"
              >
                Close
              </button>
            </div>
          ) : (
            <>
              <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-[#2563EB]">Complete Test Series Fee</p>
                  <p className="text-xs text-[#64748B]">110+ Grand Mocks · Practice Sets · Notes</p>
                </div>
                <p className="text-2xl font-bold text-[#172033] tabular-nums">₹{activeAmount}</p>
              </div>

              {student.paymentStatus === "pending_verification" && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  Payment verification is pending for UTR{" "}
                  <span className="font-mono-num font-semibold">{student.paymentUtr || "submitted"}</span>.
                  WhatsApp <span className="font-semibold">+91 {CONTACT_PHONE}</span> for instant approval.
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={phonepeUri}
                  className="py-2.5 rounded-xl bg-[#5F259F] hover:opacity-95 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>PhonePe ₹{activeAmount}</span>
                </a>
                <a
                  href={gpayUri}
                  className="py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>GPay / UPI ₹{activeAmount}</span>
                </a>
              </div>

              <div className="flex flex-col items-center gap-2.5 p-4 rounded-xl border border-slate-200 bg-slate-50/70">
                <img
                  src={qrUrl}
                  alt={`UPI QR code for ${UPI_ID}`}
                  className="w-40 h-40 rounded-lg border border-slate-200 bg-white p-1"
                />
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono-num font-semibold text-[#172033]">{UPI_ID}</span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-300 bg-white text-[#2563EB] font-medium cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    <span>{copied ? "Copied" : "Copy"}</span>
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmitUtr} className="space-y-3">
                {error && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                    {error}
                  </div>
                )}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#172033]">
                    Enter 12-Digit UTR / Transaction Reference No.
                  </label>
                  <input
                    type="text"
                    required
                    value={utr}
                    onChange={(e) => setUtr(e.target.value)}
                    placeholder="e.g. 432198765432"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Submit UTR &amp; Request Approval</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
