import React, { useState, useEffect } from "react";
import {
  Gift,
  Share2,
  Copy,
  CheckCircle2,
  Users,
  Wallet,
  Zap,
  Phone,
  Sparkles,
  ShieldCheck,
  Send,
  Trophy,
  ArrowLeft,
  QrCode,
  AlertCircle,
  Clock,
  TrendingUp,
  CreditCard,
} from "lucide-react";
import { StudentUser, StudentReferralRecord, AgentPayoutRequest } from "../types";
import {
  REFERRAL_CONFIG,
  formatInr,
  getReferredStudentsList,
  submitPayoutRequest,
  getUserPayoutsHistory,
} from "../utils/referralSystem";
import { MyReferralsDashboard } from "./MyReferralsDashboard";

interface StudentReferEarnViewProps {
  currentUser: StudentUser | null;
  onOpenAuthModal?: () => void;
  onBack?: () => void;
  onNavigateToAgentPortal?: () => void;
}

export const StudentReferEarnView: React.FC<StudentReferEarnViewProps> = ({
  currentUser,
  onOpenAuthModal,
  onBack,
  onNavigateToAgentPortal,
}) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);

  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [upiPayoutInput, setUpiPayoutInput] = useState("");
  const [payoutSuccessMessage, setPayoutSuccessMessage] = useState<string | null>(null);
  const [payoutErrorMessage, setPayoutErrorMessage] = useState<string | null>(null);
  const [isSubmittingWithdraw, setIsSubmittingWithdraw] = useState(false);

  const [activeSubTab, setActiveSubTab] = useState<"overview" | "my_referrals" | "withdraw">(
    "overview"
  );

  const studentRefCode = currentUser
    ? currentUser.referralCode || `REF-${currentUser.mobile.slice(-6)}`
    : "REF-STUDENT";

  const studentRefUrl = `${window.location.origin}${window.location.pathname}?ref=${studentRefCode}`;

  const [referredList, setReferredList] = useState<StudentReferralRecord[]>([]);
  const [payoutHistory, setPayoutHistory] = useState<AgentPayoutRequest[]>([]);

  useEffect(() => {
    if (currentUser) {
      const list = getReferredStudentsList(studentRefCode);
      setReferredList(list);

      const payouts = getUserPayoutsHistory(currentUser.id);
      setPayoutHistory(payouts);

      if (currentUser.mobile && !upiPayoutInput) {
        setUpiPayoutInput(`${currentUser.mobile}@upi`);
      }
    }
  }, [currentUser, studentRefCode]);

  const totalReferredCount = Math.max(
    currentUser?.totalReferredCount || 0,
    referredList.length
  );
  const availableEarnings =
    currentUser?.referralEarnings !== undefined
      ? currentUser.referralEarnings
      : totalReferredCount * REFERRAL_CONFIG.COMMISSION_PER_STUDENT;

  const minWithdrawal = REFERRAL_CONFIG.MINIMUM_WITHDRAWAL_INR; // ₹100
  const canWithdraw = availableEarnings >= minWithdrawal;
  const remainingForWithdraw = Math.max(0, minWithdrawal - availableEarnings);
  const referralsNeededForMin = Math.ceil(
    remainingForWithdraw / REFERRAL_CONFIG.COMMISSION_PER_STUDENT
  );

  const targetMilestone = REFERRAL_CONFIG.FREE_REFUND_MILESTONE; // 10 referrals
  const progressToMilestone = Math.min(
    100,
    Math.round((totalReferredCount / targetMilestone) * 100)
  );

  const handleCopyCode = () => {
    navigator.clipboard.writeText(studentRefCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 3000);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(studentRefUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  const handleWithdrawalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPayoutErrorMessage(null);
    setPayoutSuccessMessage(null);

    if (!currentUser) {
      if (onOpenAuthModal) onOpenAuthModal();
      return;
    }

    const amt = Number(withdrawAmount);
    if (!amt || isNaN(amt) || amt < minWithdrawal) {
      setPayoutErrorMessage(
        `Minimum withdrawal amount is ₹${minWithdrawal}. Please enter ₹${minWithdrawal} or more.`
      );
      return;
    }

    if (amt > availableEarnings) {
      setPayoutErrorMessage(
        `Your available wallet balance is ₹${formatInr(
          availableEarnings
        )}. You cannot withdraw more than your available balance.`
      );
      return;
    }

    if (!upiPayoutInput.trim()) {
      setPayoutErrorMessage("Please enter a valid UPI ID (PhonePe / Google Pay / Paytm).");
      return;
    }

    setIsSubmittingWithdraw(true);

    setTimeout(() => {
      const res = submitPayoutRequest({
        userType: "student",
        userId: currentUser.id,
        userName: currentUser.name,
        userMobile: currentUser.mobile,
        userCode: studentRefCode,
        amount: amt,
        upiId: upiPayoutInput.trim(),
      });

      setIsSubmittingWithdraw(false);

      if (res.success) {
        setPayoutSuccessMessage(res.message);
        setWithdrawAmount("");
        setPayoutHistory(getUserPayoutsHistory(currentUser.id));
      } else {
        setPayoutErrorMessage(res.message);
      }
    }, 600);
  };

  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(
    studentRefUrl
  )}`;

  const whatsappShareText = `Prepare for MHT-CET, NEET & JEE Main with 5,000+ MCQs, 10 Grand Mock Tests, and 200-Point Chapter Notes for just ₹29!\nJoin via my referral link:\n${studentRefUrl}\n(Or use Referral Code: ${studentRefCode})`;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16 px-3 sm:px-4">
      {/* 1. TOP DUAL SWITCHER & BACK */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {onBack && (
            <button
              onClick={onBack}
              className="px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer border border-slate-300 shadow-xs"
            >
              <ArrowLeft className="w-4 h-4 text-slate-700" />
              <span>Back</span>
            </button>
          )}
          <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-950 font-black text-xs border border-emerald-300 flex items-center gap-1">
            <Gift className="w-3.5 h-3.5 text-emerald-700 fill-emerald-600" />
            <span>Student Referral Program (20% Commission)</span>
          </span>
        </div>

        {onNavigateToAgentPortal && (
          <button
            onClick={onNavigateToAgentPortal}
            className="px-4 py-2 rounded-2xl bg-gradient-to-r from-indigo-900 to-slate-900 text-white font-black text-xs flex items-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer border border-indigo-700/50"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Partner Agent Portal (₹10 per referral) →</span>
          </button>
        )}
      </div>

      {/* 2. VERIFIED REFERRAL CODE CARD */}
      <div className="bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-950 text-white rounded-3xl p-6 sm:p-8 shadow-2xl border-2 border-emerald-500/40 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

        <div className="relative z-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-500/20 pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-black border border-emerald-400/30">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Official Verified Referral System</span>
              </div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight text-white">
                Invite Friends & Earn 20% Commission (₹5.80) per Student!
              </h1>
            </div>

            <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/15 text-center">
              <div className="text-[10px] uppercase tracking-wider text-emerald-300 font-bold">
                Commission Per Referral
              </div>
              <div className="text-xl sm:text-2xl font-black text-amber-300 font-mono-numbers">
                ₹5.80 <span className="text-xs text-white font-normal">(20%)</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-center">
            <div className="lg:col-span-2 bg-white/10 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-emerald-400/30 space-y-3">
              <div className="flex items-center justify-between text-xs text-emerald-300 font-bold">
                <span>Your Official Referral Code:</span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                  Active ID
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex-1 min-w-[200px] bg-slate-950/80 px-4 py-3 rounded-2xl border-2 border-emerald-400/50 flex items-center justify-between shadow-inner">
                  <span className="font-mono text-xl sm:text-2xl font-black tracking-wider text-emerald-300 selection:bg-emerald-500">
                    {studentRefCode}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
                  >
                    {copiedCode ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowQrModal(true)}
                  className="px-3.5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1.5 transition-all border border-white/20 cursor-pointer"
                  title="View Referral QR Code"
                >
                  <QrCode className="w-4 h-4 text-amber-300" />
                  <span className="hidden sm:inline">QR Code</span>
                </button>
              </div>

              <div className="space-y-1 pt-1">
                <div className="text-[11px] text-slate-300 font-semibold">
                  Direct Shareable Link:
                </div>
                <div className="flex items-center gap-2 bg-slate-950/60 p-2 rounded-xl border border-slate-700">
                  <span className="flex-1 font-mono text-xs text-slate-300 truncate pl-1">
                    {studentRefUrl}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white font-bold text-xs flex items-center gap-1 transition-all cursor-pointer shrink-0"
                  >
                    {copiedLink ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? "Copied!" : "Copy Link"}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-2xl p-5 text-white space-y-3 text-center shadow-lg border border-emerald-400/40">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center mx-auto">
                <Share2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-black text-sm text-white">1-Click WhatsApp Share</h3>
                <p className="text-[11px] text-emerald-100 mt-0.5">
                  Send your invite link directly to classmates and earn instantly
                </p>
              </div>
              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                  whatsappShareText
                )}`}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 px-4 rounded-xl bg-white text-emerald-950 font-black text-xs shadow-md hover:bg-emerald-50 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <Share2 className="w-4 h-4 text-emerald-700" />
                <span>Share on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 3. LIVE STATS DASHBOARD */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Wallet Balance
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-black">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-emerald-950 dark:text-emerald-400 font-mono-numbers">
            ₹{formatInr(availableEarnings)}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800 font-medium">
            <span>Min Withdrawal: <strong>₹{minWithdrawal}</strong></span>
            <span
              className={`font-black ${
                canWithdraw ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"
              }`}
            >
              {canWithdraw ? "Eligible" : `Need ₹${formatInr(remainingForWithdraw)} more`}
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Referrals
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 flex items-center justify-center font-black">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white font-mono-numbers">
            {totalReferredCount} <span className="text-sm font-normal text-slate-500 dark:text-slate-400">students</span>
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800 font-medium">
            <strong>₹5.80</strong> credited per confirmed student
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/40 rounded-3xl p-5 border border-amber-200 dark:border-amber-800/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-amber-900 dark:text-amber-300 uppercase tracking-wider flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>10 Referrals 100% Refund</span>
            </span>
            <span className="text-xs font-black text-amber-900 dark:text-amber-300 font-mono-numbers">
              {totalReferredCount}/{targetMilestone}
            </span>
          </div>

          <div className="w-full h-3 rounded-full bg-amber-200/60 dark:bg-amber-900/60 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-500"
              style={{ width: `${progressToMilestone}%` }}
            />
          </div>

          <div className="text-[11px] text-amber-950 dark:text-amber-200 font-bold pt-1">
            {totalReferredCount >= targetMilestone ? (
              <span className="text-emerald-800 dark:text-emerald-400 flex items-center gap-1 font-black">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Congratulations! 100% Fee Refund Milestone Unlocked!
              </span>
            ) : (
              <span>Refer {Math.max(0, targetMilestone - totalReferredCount)} more friends to unlock full fee cashback!</span>
            )}
          </div>
        </div>
      </div>

      {/* 4. NAVIGATION SUB-TABS */}
      <div className="flex p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold gap-1">
        <button
          type="button"
          onClick={() => setActiveSubTab("overview")}
          className={`flex-1 py-2.5 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeSubTab === "overview"
              ? "bg-white dark:bg-slate-900 text-slate-950 dark:text-white font-black shadow-xs"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Rules & Commission Chart</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab("my_referrals")}
          className={`flex-1 py-2.5 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeSubTab === "my_referrals"
              ? "bg-white dark:bg-slate-900 text-slate-950 dark:text-white font-black shadow-xs"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span>My Referrals ({totalReferredCount})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab("withdraw")}
          className={`flex-1 py-2.5 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeSubTab === "withdraw"
              ? "bg-white dark:bg-slate-900 text-slate-950 dark:text-white font-black shadow-xs"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Wallet className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          <span>Withdraw via UPI</span>
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeSubTab === "overview" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>Referral Rules & Commission Structure</span>
            </h3>

            <div className="space-y-3 text-xs text-slate-700 dark:text-slate-300">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800/80 space-y-1">
                <div className="font-black text-emerald-950 dark:text-emerald-300 flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>20% Direct Commission per Referral (20% of ₹29 = ₹5.80)</span>
                </div>
                <p className="text-emerald-900 dark:text-emerald-200/90 leading-relaxed">
                  Whenever a student registers with your link or referral code and completes the ₹29 plan, ₹5.80 is credited immediately to your wallet.
                </p>
              </div>

              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 rounded-2xl border border-indigo-200 dark:border-indigo-800/80 space-y-1">
                <div className="font-black text-indigo-950 dark:text-indigo-300 flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Minimum Withdrawal: ₹100 UPI Payout</span>
                </div>
                <p className="text-indigo-900 dark:text-indigo-200/90 leading-relaxed">
                  Once your wallet balance reaches ₹100 or higher, you can request a direct transfer to your PhonePe, Google Pay, or Paytm UPI ID.
                </p>
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-2xl border border-amber-200 dark:border-amber-800/80 space-y-1">
                <div className="font-black text-amber-950 dark:text-amber-300 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>10 Referrals = 100% Fee Refund Milestone</span>
                </div>
                <p className="text-amber-900 dark:text-amber-200/90 leading-relaxed">
                  Referring 10 students earns ₹58.00 in total, recovering your entire ₹29 fee twice over!
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span>Earnings Chart</span>
              </h3>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                20% per referral
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold">
                    <th className="py-2">Referrals</th>
                    <th className="py-2">Rate</th>
                    <th className="py-2 text-right">Total Earnings</th>
                    <th className="py-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-semibold text-slate-700 dark:text-slate-300 font-mono-numbers">
                  <tr>
                    <td className="py-2.5">5 Students</td>
                    <td className="py-2.5">20% (₹5.80)</td>
                    <td className="py-2.5 text-right font-black text-slate-900 dark:text-white">₹29.00</td>
                    <td className="py-2.5 text-right text-slate-400">5 more to milestone</td>
                  </tr>
                  <tr className="bg-emerald-50/50 dark:bg-emerald-950/30">
                    <td className="py-2.5 font-bold">10 Students (Refund)</td>
                    <td className="py-2.5">20% (₹5.80)</td>
                    <td className="py-2.5 text-right font-black text-emerald-700 dark:text-emerald-400">₹58.00</td>
                    <td className="py-2.5 text-right text-emerald-700 dark:text-emerald-400 font-bold">100% Fee Recovered</td>
                  </tr>
                  <tr className="bg-emerald-100/40 dark:bg-emerald-950/50">
                    <td className="py-2.5 font-bold">18 Students (Min Payout)</td>
                    <td className="py-2.5">20% (₹5.80)</td>
                    <td className="py-2.5 text-right font-black text-emerald-800 dark:text-emerald-300">₹104.40</td>
                    <td className="py-2.5 text-right text-emerald-700 dark:text-emerald-400 font-bold">Direct UPI Payout</td>
                  </tr>
                  <tr>
                    <td className="py-2.5">50 Students</td>
                    <td className="py-2.5">20% (₹5.80)</td>
                    <td className="py-2.5 text-right font-black text-slate-900 dark:text-white">₹290.00</td>
                    <td className="py-2.5 text-right text-emerald-700 dark:text-emerald-400 font-bold">Instant Bank UPI</td>
                  </tr>
                  <tr>
                    <td className="py-2.5">100 Students</td>
                    <td className="py-2.5">20% (₹5.80)</td>
                    <td className="py-2.5 text-right font-black text-slate-900 dark:text-white">₹580.00</td>
                    <td className="py-2.5 text-right text-emerald-700 dark:text-emerald-400 font-bold">Instant Bank UPI</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 flex items-center justify-between">
              <span>Need help?</span>
              <a
                href={`https://wa.me/91${REFERRAL_CONFIG.ADMIN_CONTACT_PHONE}?text=Hello%20Admin,%20I%20need%20help%20with%20my%20referral%20account.`}
                target="_blank"
                rel="noreferrer"
                className="font-bold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1"
              >
                <Phone className="w-3 h-3" />
                <span>{REFERRAL_CONFIG.ADMIN_CONTACT_PHONE} (WhatsApp)</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MY REFERRALS */}
      {activeSubTab === "my_referrals" && (
        <MyReferralsDashboard
          currentUser={currentUser}
          studentRefCode={studentRefCode}
          studentRefUrl={studentRefUrl}
          referredList={referredList}
          onCopyCode={handleCopyCode}
          onCopyLink={handleCopyLink}
          copiedCode={copiedCode}
          copiedLink={copiedLink}
          onOpenQr={() => setShowQrModal(true)}
          onNavigateToWithdraw={() => setActiveSubTab("withdraw")}
        />
      )}

      {/* TAB 3: WITHDRAW */}
      {activeSubTab === "withdraw" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Wallet className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>UPI Withdrawal Request</span>
              </h3>
              <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                Minimum: ₹{minWithdrawal}
              </span>
            </div>

            {!canWithdraw ? (
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 space-y-3">
                <div className="flex items-start gap-2.5 text-amber-950 dark:text-amber-200 text-xs">
                  <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold">
                      Your current wallet balance is ₹{formatInr(availableEarnings)}.
                    </p>
                    <p className="text-amber-800 dark:text-amber-300/90 leading-relaxed">
                      A <strong>minimum balance of ₹{minWithdrawal}</strong> is required to submit a bank/UPI payout request (need <strong>₹{formatInr(remainingForWithdraw)}</strong> or <strong>{referralsNeededForMin}</strong> more referrals).
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-amber-900 dark:text-amber-300 font-mono-numbers">
                    <span>Current: ₹{formatInr(availableEarnings)}</span>
                    <span>Target: ₹{minWithdrawal}</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-amber-200 dark:bg-amber-900/60 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-500"
                      style={{
                        width: `${Math.min(100, (availableEarnings / minWithdrawal) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ) : null}

            {payoutSuccessMessage && (
              <div className="p-4 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-xs text-emerald-950 dark:text-emerald-200 font-bold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span>{payoutSuccessMessage}</span>
              </div>
            )}

            {payoutErrorMessage && (
              <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200 font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                <span>{payoutErrorMessage}</span>
              </div>
            )}

            <form onSubmit={handleWithdrawalSubmit} className="space-y-3.5">
              <div>
                <label className="text-xs font-black text-slate-700 dark:text-slate-300 block mb-1">
                  Withdrawal Amount (INR):
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400">
                    ₹
                  </span>
                  <input
                    type="number"
                    min={minWithdrawal}
                    max={availableEarnings}
                    required
                    placeholder={`Minimum ${minWithdrawal}`}
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className="w-full pl-8 pr-3.5 py-2.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:border-emerald-600 font-mono font-bold text-xs outline-none"
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                  <span>Available: ₹{formatInr(availableEarnings)}</span>
                  {availableEarnings >= minWithdrawal && (
                    <button
                      type="button"
                      onClick={() => setWithdrawAmount(String(Math.floor(availableEarnings)))}
                      className="text-emerald-700 dark:text-emerald-400 font-bold hover:underline cursor-pointer"
                    >
                      Withdraw All (₹{Math.floor(availableEarnings)})
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="text-xs font-black text-slate-700 dark:text-slate-300 block mb-1">
                  Your UPI ID (PhonePe / GPay / Paytm / BHIM):
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., 9307220454@yz or name@okaxis"
                  value={upiPayoutInput}
                  onChange={(e) => setUpiPayoutInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:border-emerald-600 font-mono font-bold text-xs outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={!canWithdraw || isSubmittingWithdraw}
                className={`w-full py-3 rounded-2xl text-xs font-black uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  canWithdraw
                    ? "bg-slate-900 hover:bg-slate-800 text-white dark:bg-emerald-600 dark:hover:bg-emerald-500"
                    : "bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed"
                }`}
              >
                <Send className="w-4 h-4" />
                <span>
                  {isSubmittingWithdraw
                    ? "Submitting request..."
                    : `Request ₹${withdrawAmount || minWithdrawal} Payout`}
                </span>
              </button>
            </form>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>
                Approved payouts are transferred directly to your bank/UPI account within 24 hours.
              </span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Payout History</span>
            </h3>

            {payoutHistory.length === 0 ? (
              <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
                No withdrawal requests submitted yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {payoutHistory.map((p) => (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-black text-slate-900 dark:text-white font-mono-numbers">
                        ₹{formatInr(p.amount)}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                        UPI: {p.upiId}
                      </div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                        {new Date(p.requestedAt).toLocaleString("en-IN", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>

                    <div className="text-right">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          p.status === "approved" || p.status === "transferred"
                            ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800"
                            : p.status === "pending"
                            ? "bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800"
                            : "bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800"
                        }`}
                      >
                        {p.status === "approved" || p.status === "transferred"
                          ? "Paid"
                          : p.status === "pending"
                          ? "Pending"
                          : "Rejected"}
                      </span>
                      {p.adminUtr && (
                        <div className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 mt-1">
                          UTR: {p.adminUtr}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* QR CODE MODAL */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4 text-center">
            <h3 className="font-black text-slate-900 text-base">
              Your Referral QR Code
            </h3>
            <p className="text-xs text-slate-500">
              Ask friends to scan this QR code to register directly under your referral link.
            </p>

            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 inline-block">
              <img
                src={qrImageUrl}
                alt="Referral QR Code"
                className="w-48 h-48 mx-auto"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-mono font-bold text-emerald-950">
              Code: {studentRefCode}
            </div>

            <button
              type="button"
              onClick={() => setShowQrModal(false)}
              className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
