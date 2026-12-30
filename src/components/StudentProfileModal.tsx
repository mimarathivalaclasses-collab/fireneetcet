import React, { useState } from "react";
import {
  X,
  ShieldCheck,
  Smartphone,
  Award,
  Target,
  Flame,
  Trophy,
  Zap,
  Bookmark,
  Calendar,
  CheckCircle2,
  Lock,
  LogOut,
  Phone,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Share2,
  Download,
  Trash2,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { StudentUser, TestResultData } from "../types";
import { getAchievementBadges, getDailyStreak } from "../utils/achievementSystem";
import { deleteStudentPermanently } from "../services/dataVault";
import { clearUserSession } from "../utils/authSession";

interface StudentProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: StudentUser | null;
  onLogout: () => void;
  practiceStats: {
    totalAttempted: number;
    totalCorrect: number;
    totalWrong: number;
    subjectWise: Record<string, { attempted: number; correct: number }>;
  };
  testHistory: TestResultData[];
  bookmarksCount: number;
  onNavigateTab: (tab: any) => void;
}

export const StudentProfileModal: React.FC<StudentProfileModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onLogout,
  practiceStats,
  testHistory,
  bookmarksCount,
  onNavigateTab,
}) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [privacyNotice, setPrivacyNotice] = useState<string | null>(null);
  const [privacyError, setPrivacyError] = useState<string | null>(null);

  if (!isOpen || !currentUser) return null;

  const streakData = getDailyStreak();
  const badges = getAchievementBadges(
    practiceStats.totalAttempted,
    practiceStats.totalCorrect,
    testHistory,
    streakData.currentStreak,
    bookmarksCount
  );

  const unlockedCount = badges.filter((b) => b.isUnlocked).length;
  const accuracy =
    practiceStats.totalAttempted > 0
      ? Math.round((practiceStats.totalCorrect / practiceStats.totalAttempted) * 100)
      : 0;

  const handleExportMyData = () => {
    setPrivacyError(null);
    try {
      const { password: _removedPassword, ...safeProfile } = currentUser;
      let savedBookmarks: unknown = [];
      let savedMistakes: unknown = [];
      try {
        savedBookmarks = JSON.parse(localStorage.getItem("mcq_app_bookmarks_v1") || "[]");
      } catch {}
      try {
        savedMistakes = JSON.parse(localStorage.getItem("mcq_app_mistakes_v1") || "[]");
      } catch {}

      const exportPayload = {
        exportedAt: new Date().toISOString(),
        source: "Mi Marathiwala Classes, Ambad",
        profile: safeProfile,
        practiceStats,
        testHistory,
        bookmarks: savedBookmarks,
        mistakes: savedMistakes,
        streakData,
      };

      const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `my_study_data_${currentUser.mobile || "student"}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setPrivacyNotice("Your study data has been downloaded as a JSON file.");
    } catch {
      setPrivacyError("Unable to export your data right now. Please try again.");
    }
  };

  const handleDeleteMyAccount = async () => {
    setPrivacyError(null);
    setPrivacyNotice(null);
    setIsDeleting(true);
    try {
      const res = await fetch("/api/students/delete-self", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mobile: currentUser.mobile,
          password: deletePassword.trim(),
        }),
      });
      if (res.status === 401) {
        const errData = await res.json().catch(() => ({}));
        setPrivacyError(
          errData?.error || "Incorrect password. Please enter your account password to delete."
        );
        setIsDeleting(false);
        return;
      }

      await deleteStudentPermanently(currentUser.id || currentUser.mobile);
      try {
        localStorage.removeItem("mcq_app_bookmarks_v1");
        localStorage.removeItem("mcq_app_mistakes_v1");
        localStorage.removeItem("mcq_app_test_history_v1");
        localStorage.removeItem("mcq_app_practice_stats_v1");
      } catch {}
      clearUserSession();
      setShowDeleteConfirm(false);
      setDeletePassword("");
      onClose();
      onLogout();
    } catch {
      // Fall back to local deletion if offline
      await deleteStudentPermanently(currentUser.id || currentUser.mobile);
      clearUserSession();
      setShowDeleteConfirm(false);
      onClose();
      onLogout();
    } finally {
      setIsDeleting(false);
    }
  };

  const renderBadgeIcon = (iconName: string) => {
    switch (iconName) {
      case "Award":
        return <Award className="w-5 h-5" />;
      case "Target":
        return <Target className="w-5 h-5" />;
      case "Flame":
        return <Flame className="w-5 h-5" />;
      case "Trophy":
        return <Trophy className="w-5 h-5" />;
      case "Zap":
        return <Zap className="w-5 h-5" />;
      case "Bookmark":
        return <Bookmark className="w-5 h-5" />;
      default:
        return <Sparkles className="w-5 h-5" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 text-white relative shrink-0">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center font-black text-2xl shadow-lg shrink-0">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-black text-white">{currentUser.name}</h2>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                    Verified Student
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Mobile: <strong>{currentUser.mobile}</strong> · Target:{" "}
                  <strong className="text-amber-400">{currentUser.examTarget}</strong>
                </p>
              </div>
            </div>

            {/* Quick Streak Badge */}
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-white/10 border border-white/20">
              <Flame className="w-5 h-5 text-orange-400 fill-orange-400" />
              <div>
                <div className="text-[10px] text-slate-300 uppercase font-bold">Daily Streak</div>
                <div className="text-sm font-black text-orange-300 font-mono-numbers">
                  {streakData.currentStreak} Day{streakData.currentStreak === 1 ? "" : "s"}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Quick Statistics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <span className="text-[10px] font-bold text-slate-500 block">Questions Solved</span>
              <span className="text-lg font-black text-slate-900 font-mono-numbers">
                {practiceStats.totalAttempted}
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <span className="text-[10px] font-bold text-slate-500 block">Correct Answers</span>
              <span className="text-lg font-black text-emerald-600 font-mono-numbers">
                {practiceStats.totalCorrect}
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <span className="text-[10px] font-bold text-slate-500 block">Accuracy</span>
              <span className="text-lg font-black text-amber-600 font-mono-numbers">
                {accuracy}%
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <span className="text-[10px] font-bold text-slate-500 block">Unlocked Badges</span>
              <span className="text-lg font-black text-indigo-600 font-mono-numbers">
                {unlockedCount} / {badges.length}
              </span>
            </div>
          </div>

          {/* Achievement Badges Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                <h3 className="text-sm font-black text-slate-900">
                  Student Achievements & Badges
                </h3>
              </div>
              <span className="text-xs font-bold text-indigo-600">
                {unlockedCount} Unlocked
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {badges.map((badge) => (
                <div
                  key={badge.id}
                  className={`p-3.5 rounded-2xl border transition-all flex items-start gap-3 ${
                    badge.isUnlocked
                      ? "bg-linear-to-br from-amber-50/70 to-orange-50/40 border-amber-300 shadow-xs"
                      : "bg-slate-50 border-slate-200 opacity-75"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${
                      badge.isUnlocked
                        ? `bg-linear-to-br ${badge.color} text-white`
                        : "bg-slate-200 text-slate-400"
                    }`}
                  >
                    {renderBadgeIcon(badge.icon)}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-1">
                      <h4 className="text-xs font-black text-slate-900 truncate">
                        {badge.title}
                      </h4>
                      {badge.isUnlocked ? (
                        <span className="px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 text-[9px] font-black uppercase">
                          Unlocked
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono font-bold text-slate-500">
                          {badge.currentCount}/{badge.targetCount}
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-500 leading-tight">
                      {badge.description}
                    </p>

                    {/* Progress Bar for Locked */}
                    {!badge.isUnlocked && (
                      <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mt-1">
                        <div
                          className="h-full bg-indigo-500 rounded-full"
                          style={{ width: `${badge.progress}%` }}
                        ></div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Referral & Rewards Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>Refer 10 Friends = 100% Fee Refund!</span>
              </div>
              <p className="text-[11px] text-emerald-800">
                Your Referral Code:{" "}
                <strong className="font-mono">
                  {currentUser.referralCode || `REF-${currentUser.mobile.slice(-6)}`}
                </strong>
              </p>
            </div>
            <button
              onClick={() => {
                onClose();
                onNavigateTab("refer_earn");
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <span>Open Refer Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Device Security & System Info */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs text-slate-600">
            <div className="flex items-center gap-1.5 font-bold text-slate-800">
              <Smartphone className="w-4 h-4 text-indigo-600" />
              <span>Bound Device Details:</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              Device:{" "}
              <strong className="font-mono">
                {currentUser.primaryDeviceName || "Default Device"}
              </strong>{" "}
              · ID:{" "}
              <span className="font-mono text-slate-500">
                {currentUser.primaryDeviceId.slice(0, 16)}...
              </span>
            </p>
          </div>

          {/* DPDP Privacy & Data Controls */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-black text-slate-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>My Privacy & Data Controls (DPDP Act 2023)</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateTab("privacy_policy");
                }}
                className="text-[11px] font-bold text-indigo-600 hover:underline cursor-pointer"
              >
                Privacy Policy
              </button>
            </div>

            {privacyNotice && (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-800">
                {privacyNotice}
              </div>
            )}

            {privacyError && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] font-bold text-rose-700">
                {privacyError}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExportMyData}
                className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-indigo-600" />
                <span>Download My Data (JSON)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPrivacyError(null);
                  setShowDeleteConfirm((prev) => !prev);
                }}
                className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete My Account</span>
              </button>
            </div>

            {showDeleteConfirm && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-300 space-y-3 animate-in fade-in">
                <div className="flex items-start gap-2 text-xs text-rose-900">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <strong>Permanent Action:</strong> Deleting your account removes your profile,
                    saved progress, bookmarks, and test history. Enter your password to confirm if
                    one is set.
                  </p>
                </div>

                <input
                  type="password"
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  placeholder="Enter your account password (if set)"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-rose-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setDeletePassword("");
                      setPrivacyError(null);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={handleDeleteMyAccount}
                    className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {isDeleting ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Deleting...</span>
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Confirm Delete</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onLogout}
            className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
