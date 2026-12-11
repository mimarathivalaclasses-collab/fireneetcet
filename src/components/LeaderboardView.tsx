import React, { useState, useEffect, useMemo } from "react";
import {
  Trophy,
  Flame,
  Search,
  Crown,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { ExamType, LeaderboardTopper, StudentUser } from "../types";
import { getAllStudentsFromVaults, VAULT_EVENT_NAME } from "../services/dataVault";

interface LeaderboardViewProps {
  currentExam: ExamType;
  currentUser: StudentUser | null;
  onBack?: () => void;
  onNavigateToPractice?: () => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  currentExam,
  currentUser,
  onBack,
  onNavigateToPractice,
}) => {
  const [selectedExamFilter, setSelectedExamFilter] = useState<ExamType | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [registeredStudents, setRegisteredStudents] = useState<StudentUser[]>(() =>
    getAllStudentsFromVaults()
  );

  useEffect(() => {
    const refresh = () => setRegisteredStudents(getAllStudentsFromVaults());
    refresh();
    window.addEventListener(VAULT_EVENT_NAME, refresh);
    return () => window.removeEventListener(VAULT_EVENT_NAME, refresh);
  }, []);

  const leaderboardList = useMemo<LeaderboardTopper[]>(() => {
    const combinedMap = new Map<string, StudentUser>();
    registeredStudents.forEach((s) => {
      const key = s.mobile || s.id;
      if (key) combinedMap.set(key, s);
    });
    if (currentUser && currentUser.role !== "admin" && currentUser.mobile !== "9800000000" && currentUser.mobile !== "9999999999") {
      const key = currentUser.mobile || currentUser.id;
      if (key && !combinedMap.has(key)) {
        combinedMap.set(key, currentUser);
      }
    }

    const sorted = Array.from(combinedMap.values()).sort((a, b) => {
      const scoreA = (a.totalCorrect || 0) * 10 + (a.highestScore || 0) * 2 + (a.totalTestsTaken || 0) * 5;
      const scoreB = (b.totalCorrect || 0) * 10 + (b.highestScore || 0) * 2 + (b.totalTestsTaken || 0) * 5;
      if (scoreB !== scoreA) return scoreB - scoreA;
      return (b.overallAccuracy || 0) - (a.overallAccuracy || 0);
    });

    return sorted.map((std, index) => {
      const solved = std.totalQuestionsSolved || 0;
      const correct = std.totalCorrect || 0;
      const accuracy =
        typeof std.overallAccuracy === "number"
          ? std.overallAccuracy
          : solved > 0
          ? Math.round((correct / solved) * 1000) / 10
          : 0;

      return {
        rank: index + 1,
        studentId: std.id,
        studentName: std.name,
        city: std.className || std.coachingClass || "Mi Marathiwala Classes",
        exam: std.examTarget || "MHT_CET",
        totalSolved: solved,
        totalCorrect: correct,
        accuracy,
        mockAvgScore: std.highestScore || 0,
        streakDays: Math.max(1, std.totalTestsTaken || 1),
        instituteName: std.coachingClass || std.className || "Registered Student",
        badge:
          index === 0 && (correct > 0 || (std.totalTestsTaken || 0) > 0)
            ? "Batch Rank #1"
            : std.isApproved
            ? "Verified Student"
            : undefined,
      };
    });
  }, [registeredStudents, currentUser]);

  const filteredToppers = leaderboardList.filter((item) => {
    if (selectedExamFilter !== "ALL" && item.exam !== selectedExamFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.studentName.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        (item.instituteName && item.instituteName.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-500 text-slate-950 flex items-center justify-center font-black text-sm shadow-md ring-2 ring-amber-300">
          🥇 1
        </div>
      );
    }
    if (rank === 2) {
      return (
        <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-slate-200 to-slate-400 text-slate-900 flex items-center justify-center font-black text-sm shadow-md ring-2 ring-slate-200">
          🥈 2
        </div>
      );
    }
    if (rank === 3) {
      return (
        <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-amber-700 to-orange-800 text-white flex items-center justify-center font-black text-sm shadow-md ring-2 ring-amber-600/40">
          🥉 3
        </div>
      );
    }
    return (
      <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-black font-mono-numbers text-xs border border-slate-200">
        #{rank}
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-6 animate-in fade-in">
      {/* Hero Header Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-indigo-950 via-purple-900 to-slate-950 text-white p-6 sm:p-8 shadow-xl border border-indigo-800/40 relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-56 h-56 bg-purple-500/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            {onBack && (
              <button
                onClick={onBack}
                className="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ring-1 ring-white/20 mb-1"
              >
                <span>← Back to Home</span>
              </button>
            )}

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-black border border-amber-400/30">
              <Crown className="w-4 h-4 text-amber-300 fill-amber-300" />
              <span>Mi Marathiwala Classes · Live Student Leaderboard</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Registered Students Leaderboard
            </h1>
            <p className="text-indigo-200 text-xs sm:text-sm leading-relaxed">
              Live ranking of verified registered students based on real correct answers, mock test scores, and overall accuracy.
            </p>
          </div>

          {/* Current Student Quick Rank Card */}
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 text-white space-y-1.5 min-w-[210px]">
            <div className="text-[11px] uppercase font-bold text-amber-300 flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
              <span>Your Current Status:</span>
            </div>
            <div className="text-sm font-black text-white">
              {currentUser ? currentUser.name : "Guest Student"}
            </div>
            <div className="text-xs text-slate-300 font-mono">
              Target: <strong className="text-amber-300">{currentUser ? currentUser.examTarget : currentExam}</strong>
            </div>
            {onNavigateToPractice && (
              <button
                onClick={onNavigateToPractice}
                className="w-full mt-1 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs transition-colors cursor-pointer"
              >
                Practice to Improve Rank ⚡
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Podium Cards for Top 3 Registered Students */}
      {filteredToppers.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {filteredToppers.slice(0, 3).map((topper) => (
            <div
              key={topper.studentId}
              className={`p-5 rounded-3xl border-2 transition-all relative overflow-hidden ${
                topper.rank === 1
                  ? "bg-gradient-to-b from-amber-500/10 via-white to-amber-50/50 border-amber-300 shadow-lg"
                  : topper.rank === 2
                  ? "bg-gradient-to-b from-slate-200/40 via-white to-slate-50 border-slate-300 shadow-md"
                  : "bg-gradient-to-b from-orange-500/10 via-white to-orange-50/30 border-orange-300 shadow-md"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                {getRankBadge(topper.rank)}
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-100 text-purple-800 border border-purple-200">
                  {topper.exam}
                </span>
              </div>

              <h3 className="text-base font-black text-slate-900 truncate">{topper.studentName}</h3>
              <p className="text-xs text-slate-500 font-medium truncate">{topper.city}</p>

              {topper.badge && (
                <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-black">
                  <Sparkles className="w-3 h-3 text-amber-600" />
                  <span>{topper.badge}</span>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-200/80 text-center">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block">Correct Ans</span>
                  <span className="text-sm font-black text-emerald-600 font-mono-numbers">
                    {topper.totalCorrect}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block">Accuracy</span>
                  <span className="text-sm font-black text-slate-900 font-mono-numbers">
                    {topper.accuracy}%
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block">Tests</span>
                  <span className="text-sm font-black text-orange-600 font-mono-numbers flex items-center justify-center gap-0.5">
                    <Flame className="w-3 h-3 fill-orange-500 text-orange-500" />
                    {topper.streakDays}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {(["ALL", "MHT_CET", "NEET", "JEE_MAIN"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setSelectedExamFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl font-black text-xs transition-all whitespace-nowrap cursor-pointer ${
                selectedExamFilter === tab
                  ? "bg-purple-700 text-white shadow-xs"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700"
              }`}
            >
              {tab === "ALL"
                ? "All Exams"
                : tab === "MHT_CET"
                ? "MHT-CET"
                : tab === "NEET"
                ? "NEET (UG)"
                : "JEE Main"}
            </button>
          ))}
        </div>

        <div className="relative flex-1 sm:max-w-xs min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search registered student..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold outline-none focus:border-purple-600 bg-slate-50"
          />
        </div>
      </div>

      {/* Real Registered Students Ranking List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-purple-700" />
            <h3 className="text-sm sm:text-base font-black text-slate-900">
              Registered Students Ranking ({filteredToppers.length} students)
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-bold">
            Live Registered Data Only
          </span>
        </div>

        {filteredToppers.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <Users className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-black text-slate-800">
              No matching registered students found
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Only real registered students appear on this leaderboard. Solve mock tests to climb to Rank #1!
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredToppers.map((topper) => (
              <div
                key={topper.studentId}
                className="p-3.5 sm:p-4 hover:bg-slate-50/90 transition-colors flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="shrink-0">{getRankBadge(topper.rank)}</div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs sm:text-sm font-black text-slate-900 truncate">
                        {topper.studentName}
                      </h4>
                      <span className="px-2 py-0.2 rounded-full text-[9px] font-black uppercase bg-slate-100 text-slate-700 border border-slate-200">
                        {topper.exam}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                      <span>{topper.city}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 sm:gap-6 text-right shrink-0">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block">Correct</span>
                    <span className="text-xs sm:text-sm font-black text-emerald-600 font-mono-numbers">
                      {topper.totalCorrect} / {topper.totalSolved}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block">Accuracy</span>
                    <span className="text-xs sm:text-sm font-black text-slate-900 font-mono-numbers">
                      {topper.accuracy}%
                    </span>
                  </div>

                  <div className="hidden sm:block">
                    <span className="text-[10px] text-slate-400 font-bold block">Tests</span>
                    <span className="text-xs sm:text-sm font-black text-orange-600 font-mono-numbers flex items-center justify-end gap-1">
                      <Flame className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
                      {topper.streakDays}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
