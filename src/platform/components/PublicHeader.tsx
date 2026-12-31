import React, { useState } from "react";
import { Lock, Menu, X } from "lucide-react";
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
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[76px] flex items-center justify-between gap-3 lg:gap-5">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNav("home")}
          className="flex items-center gap-2.5 sm:gap-3 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-lg"
        >
          <BrandMark className="w-10 h-10 sm:w-11 sm:h-11 shrink-0" />
          <span className="text-xl sm:text-2xl lg:text-[27px] font-black tracking-tight text-[#172033] leading-none">
            Mi Marathiwala <span className="text-[#2563EB]">Classes</span>
          </span>
        </button>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-4">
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
  );
};
