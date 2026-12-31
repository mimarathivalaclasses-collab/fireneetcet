import React, { useState } from "react";
import { BookOpen, ClipboardList, GraduationCap, Home, Lock, Menu, User, X } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { PlatformStudent, TopView } from "../types";

interface PublicHeaderProps {
  activeView: TopView;
  student: PlatformStudent | null;
  isStudentPaid?: boolean;
  onNavigate: (view: TopView) => void;
}

const NAV_ITEMS: Array<{ label: string; view: TopView }> = [
  { label: "Home", view: "home" },
  { label: "Courses", view: "courses" },
  { label: "Mock Tests", view: "mock_tests" },
  { label: "Notes", view: "notes" },
  { label: "Results", view: "results" },
  { label: "About Us", view: "about_us" },
];

export const PublicHeader: React.FC<PublicHeaderProps> = ({
  activeView,
  student,
  isStudentPaid = false,
  onNavigate,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: TopView) => {
    setMobileOpen(false);
    onNavigate(view);
  };

  return (
    <>
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 w-full">
      <div className="w-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-12 h-[64px] lg:h-[76px] flex items-center justify-between gap-2 lg:gap-5">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNav("home")}
          className="flex items-center gap-2 sm:gap-3 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-lg min-w-0"
        >
          <BrandMark className="w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11 shrink-0" />
          <span className="text-[19px] sm:text-2xl lg:text-[23px] xl:text-[28px] font-black tracking-tight text-[#172033] leading-none truncate">
            Mi Marathiwala <span className="text-[#2563EB]">Classes</span>
          </span>
        </button>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-3.5 xl:gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNav(item.view)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b-2 ${
                  isActive
                    ? "text-[#2563EB] border-[#2563EB]"
                    : "text-[#64748B] border-transparent hover:text-[#172033]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          {student ? (
            <button
              type="button"
              onClick={() => handleNav("student_dashboard")}
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-xs ${
                isStudentPaid
                  ? "bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
                  : "bg-amber-500 hover:bg-amber-600 text-white animate-pulse"
              }`}
              title={isStudentPaid ? "Go to Dashboard" : "पेमेंट व खाते मंजुरी (₹29)"}
            >
              {!isStudentPaid && <Lock className="w-3.5 h-3.5" />}
              <span>{isStudentPaid ? "Dashboard" : "पेमेंट व खाते मंजुरी (₹29)"}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleNav("admin_login")}
                className="px-3 py-2 rounded-lg text-xs font-semibold text-[#7C3AED] hover:bg-violet-50 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => handleNav("login")}
                className="px-3.5 py-2 rounded-lg text-sm font-medium text-[#172033] hover:text-[#2563EB] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                Student Login
              </button>
              <button
                type="button"
                onClick={() => handleNav("register")}
                className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                Register Now
              </button>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="lg:hidden p-2 rounded-lg text-[#172033] hover:bg-slate-100 transition-colors cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-sm">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNav(item.view)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive ? "bg-blue-50 text-[#2563EB]" : "text-[#172033] hover:bg-slate-50"
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-3 mt-2 border-t border-slate-100 flex flex-col gap-2">
            {student ? (
              <button
                type="button"
                onClick={() => handleNav("student_dashboard")}
                className={`w-full py-2.5 rounded-lg text-white text-sm font-semibold cursor-pointer inline-flex items-center justify-center gap-2 ${
                  isStudentPaid ? "bg-[#2563EB]" : "bg-amber-500"
                }`}
              >
                {!isStudentPaid && <Lock className="w-4 h-4" />}
                <span>{isStudentPaid ? "Go to Dashboard" : "पेमेंट व खाते मंजुरी (₹29 Scanner)"}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleNav("login")}
                  className="w-full py-2.5 rounded-lg border border-slate-200 text-[#172033] text-sm font-medium cursor-pointer"
                >
                  Student Login
                </button>
                <button
                  type="button"
                  onClick={() => handleNav("register")}
                  className="w-full py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-medium cursor-pointer"
                >
                  Register Now
                </button>
                <button
                  type="button"
                  onClick={() => handleNav("admin_login")}
                  className="w-full py-2 rounded-lg text-xs font-semibold text-[#7C3AED] hover:bg-violet-50 cursor-pointer"
                >
                  Admin Sign In
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>

    {/* Mobile App-Style Bottom Navigation */}
    <nav
      aria-label="Mobile quick navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5 h-16 safe-area-bottom shadow-[0_-4px_16px_rgba(15,23,42,0.06)]"
    >
      {[
        { label: "Home", view: "home" as TopView, icon: Home },
        { label: "Courses", view: "courses" as TopView, icon: GraduationCap },
        { label: "Mocks", view: "mock_tests" as TopView, icon: ClipboardList },
        { label: "Notes", view: "notes" as TopView, icon: BookOpen },
        {
          label: student ? "Dashboard" : "Login",
          view: (student ? "student_dashboard" : "login") as TopView,
          icon: User,
        },
      ].map((item) => {
        const Icon = item.icon;
        const isActive = activeView === item.view;
        return (
          <button
            key={item.label}
            type="button"
            onClick={() => handleNav(item.view)}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer transition-colors ${
              isActive ? "text-[#2563EB]" : "text-[#64748B]"
            }`}
          >
            <Icon className="w-5 h-5" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
    </>
  );
};
