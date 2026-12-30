import React, { useEffect, useState } from "react";
import { ShieldCheck, Cookie, X } from "lucide-react";
import {
  getPrivacyConsent,
  setPrivacyConsent,
  PrivacyConsentState,
} from "../utils/privacyConsent";

interface CookieConsentBannerProps {
  onOpenCookiePolicy: () => void;
  onOpenPrivacyPolicy?: () => void;
}

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({
  onOpenCookiePolicy,
  onOpenPrivacyPolicy,
}) => {
  const [consent, setConsent] = useState<PrivacyConsentState>(() => getPrivacyConsent());
  const [isOpen, setIsOpen] = useState<boolean>(() => getPrivacyConsent() === "unset");

  useEffect(() => {
    const handleReopen = () => {
      setConsent(getPrivacyConsent());
      setIsOpen(true);
    };
    window.addEventListener("mimarathiwala_open_cookie_settings", handleReopen);
    return () => {
      window.removeEventListener("mimarathiwala_open_cookie_settings", handleReopen);
    };
  }, []);

  if (!isOpen) return null;

  const handleChoice = (choice: "accepted" | "essential_only") => {
    setPrivacyConsent(choice);
    setConsent(choice);
    setIsOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Privacy and cookie preferences"
      className="fixed bottom-16 sm:bottom-4 left-3 right-3 sm:left-auto sm:right-4 sm:max-w-lg z-[90] animate-in fade-in slide-in-from-bottom-4"
    >
      <div className="bg-slate-900/95 text-white backdrop-blur-md border border-slate-700 rounded-2xl shadow-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center shrink-0">
              <Cookie className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                <span>Privacy & Storage Notice</span>
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              </h3>
              <p className="text-[11px] text-slate-300">
                DPDP Act 2023 Compliant Consent
              </p>
            </div>
          </div>

          {consent !== "unset" && (
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close privacy banner"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          We use essential browser storage to save your login session, test progress, bookmarks, and
          offline practice notes. Optional usage analytics help us understand which study modules
          are visited most. You can change your choice at any time from the footer.
        </p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
          <button
            type="button"
            onClick={onOpenCookiePolicy}
            className="text-amber-300 hover:text-amber-200 underline underline-offset-2 font-semibold cursor-pointer"
          >
            Cookie Policy
          </button>
          {onOpenPrivacyPolicy && (
            <button
              type="button"
              onClick={onOpenPrivacyPolicy}
              className="text-amber-300 hover:text-amber-200 underline underline-offset-2 font-semibold cursor-pointer"
            >
              Privacy Policy
            </button>
          )}
          {consent !== "unset" && (
            <span className="text-slate-400">
              Current:{" "}
              <strong className="text-emerald-300">
                {consent === "accepted" ? "All Accepted" : "Essential Only"}
              </strong>
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={() => handleChoice("essential_only")}
            className="px-4 py-2 rounded-xl border border-slate-600 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold transition-colors cursor-pointer"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => handleChoice("accepted")}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black transition-colors cursor-pointer shadow-xs"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
};
