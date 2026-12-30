import React, { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2, Lock, ShieldCheck } from "lucide-react";
import { ExamCategory, PlatformAdmin, PlatformStudent, TopView } from "../types";
import { ApiError, platformApi, setAdminSessionToken, setStudentSession } from "../api";
import { BrandMark } from "./BrandMark";

interface AuthPageProps {
  mode: "login" | "register" | "admin_login";
  onNavigate: (view: TopView) => void;
  onStudentSuccess: (student: PlatformStudent) => void;
  onAdminSuccess: (admin: PlatformAdmin) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  mode,
  onNavigate,
  onStudentSuccess,
  onAdminSuccess,
}) => {
  const [subMode, setSubMode] = useState<"main" | "forgot">("main");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Student form fields
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [examTarget, setExamTarget] = useState<ExamCategory>("MHT-CET");
  const [className, setClassName] = useState("12th Standard");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [parentalConsent, setParentalConsent] = useState(false);
  const [forgotNote, setForgotNote] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Admin state
  const [adminConfigured, setAdminConfigured] = useState<boolean | null>(null);
  const [setupAllowed, setSetupAllowed] = useState(false);
  const [staticMode, setStaticMode] = useState(false);
  const [adminName, setAdminName] = useState("Super Admin");
  const [adminEmail, setAdminEmail] = useState("mimarathivalaclasses@gmail.com");
  const [adminPasscode, setAdminPasscode] = useState("");
  const [adminConfirmPasscode, setAdminConfirmPasscode] = useState("");
  const [setupToken, setSetupToken] = useState("");

  useEffect(() => {
    setError(null);
    setSuccess(null);
    setSubMode("main");
    if (mode === "admin_login") {
      setAdminConfigured(null);
      platformApi
        .getAdminStatus()
        .then((status) => {
          setAdminConfigured(status.configured);
          setSetupAllowed(Boolean(status.setupAllowed));
          setStaticMode(Boolean(status.staticMode));
          if (status.authenticated && status.admin) {
            onAdminSuccess(status.admin);
          }
        })
        .catch(() => {
          setAdminConfigured(false);
          setSetupAllowed(false);
        });
    }
  }, [mode]);

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const digits = mobile.replace(/\D/g, "").slice(-10);
    if (digits.length !== 10 || !password.trim()) {
      setError("Please enter your 10-digit mobile number and password.");
      return;
    }
    setLoading(true);
    try {
      const res = await platformApi.loginStudent(digits, password);
      setStudentSession(res.token, res.student);
      onStudentSuccess(res.student);
    } catch (err: any) {
      setError(err?.message || "Unable to sign in. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleStudentRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const digits = mobile.replace(/\D/g, "").slice(-10);
    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (digits.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (password.trim().length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (!consentAccepted) {
      setError("Please accept the Privacy Policy and Terms & Conditions.");
      return;
    }
    setLoading(true);
    try {
      const res = await platformApi.registerStudent({
        name: name.trim(),
        mobile: digits,
        email: email.trim() || undefined,
        password: password.trim(),
        examTarget,
        className,
        consentAccepted,
        parentalConsent,
      });
      setStudentSession(res.token, res.student);
      onStudentSuccess(res.student);
    } catch (err: any) {
      setError(err?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const digits = mobile.replace(/\D/g, "").slice(-10);
    if (digits.length !== 10) {
      setError("Please enter your registered 10-digit mobile number.");
      return;
    }
    setLoading(true);
    try {
      const res = await platformApi.requestPasswordReset(digits, forgotNote.trim());
      setSuccess(res.message);
      setForgotNote("");
    } catch (err: any) {
      setError(err?.message || "Could not submit reset request.");
    } finally {
      setLoading(false);
    }
  };

  const handleAdminSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!setupToken.trim()) {
      setError("Please enter the one-time server ADMIN_SETUP_TOKEN.");
      return;
    }
    if (adminPasscode.trim().length < 8) {
      setError("Admin password must be at least 8 characters long.");
      return;
    }
    if (adminPasscode !== adminConfirmPasscode) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await platformApi.setupAdmin(
        adminName.trim() || "Super Admin",
        adminEmail.trim(),
        adminPasscode.trim(),
        setupToken.trim()
      );
      setAdminSessionToken(res.token);
      onAdminSuccess(res.admin);
    } catch (err: any) {
      setError(err?.message || "Admin setup failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!adminEmail.trim() || !adminPasscode.trim()) {
      setError("Please enter both Admin Email and Admin Password.");
      return;
    }
    setLoading(true);
    try {
      const res = await platformApi.loginAdmin(adminEmail.trim(), adminPasscode.trim());
      setAdminSessionToken(res.token);
      onAdminSuccess(res.admin);
    } catch (err: any) {
      if (err instanceof ApiError && err.needsSetup) {
        setAdminConfigured(false);
      }
      setError(err?.message || "Invalid Admin email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-5">
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#172033] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div className="soft-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <BrandMark className="w-10 h-10 shrink-0" />
            <div>
              <h1 className="text-xl font-bold text-[#172033]">
                {mode === "admin_login"
                  ? adminConfigured === false
                    ? setupAllowed
                      ? "Owner Admin Setup"
                      : "Admin Access Locked"
                    : "Admin Sign In"
                  : subMode === "forgot"
                  ? "Forgot Password"
                  : mode === "register"
                  ? "Create Student Account"
                  : "Student Login"}
              </h1>
              <p className="text-xs text-[#64748B]">Mi Marathiwala Classes</p>
            </div>
          </div>

          {staticMode && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              No backend server detected on this host URL (API 404). Accounts and setup will be
              stored locally in this browser only.
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {/* STUDENT LOGIN */}
          {mode === "login" && subMode === "main" && (
            <form onSubmit={handleStudentLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#172033]">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-[#172033]">Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setSubMode("forgot");
                    }}
                    className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#64748B] hover:text-[#172033] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Sign In</span>
              </button>

              <p className="text-xs text-center text-[#64748B]">
                New student?{" "}
                <button
                  type="button"
                  onClick={() => onNavigate("register")}
                  className="text-[#2563EB] font-semibold hover:underline cursor-pointer"
                >
                  Register Now
                </button>
              </p>
            </form>
          )}

          {/* FORGOT PASSWORD */}
          {mode === "login" && subMode === "forgot" && (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <p className="text-xs text-[#64748B] leading-relaxed">
                Enter your registered mobile number to send a verified password reset request to the
                Mi Marathiwala Classes administrator.
              </p>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#172033]">
                  Registered Mobile Number
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#172033]">
                  Note (optional)
                </label>
                <input
                  type="text"
                  value={forgotNote}
                  onChange={(e) => setForgotNote(e.target.value)}
                  placeholder="Batch or preferred contact time"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Request Password Reset</span>
              </button>
              <button
                type="button"
                onClick={() => setSubMode("main")}
                className="w-full text-xs font-medium text-[#64748B] hover:text-[#172033] cursor-pointer"
              >
                Back to Login
              </button>
            </form>
          )}

          {/* STUDENT REGISTER */}
          {mode === "register" && (
            <form onSubmit={handleStudentRegister} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#172033]">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#172033]">Mobile</label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="10-digit number"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#172033]">
                    Target Exam
                  </label>
                  <select
                    value={examTarget}
                    onChange={(e) => setExamTarget(e.target.value as ExamCategory)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#172033] bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  >
                    <option value="MHT-CET">MHT-CET</option>
                    <option value="NEET">NEET</option>
                    <option value="JEE">JEE</option>
                    <option value="11th">11th Standard</option>
                    <option value="12th">12th Standard</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#172033]">
                    Email (optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#172033]">Standard</label>
                  <input
                    type="text"
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    placeholder="11th / 12th"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#172033]">
                  Create Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#64748B] hover:text-[#172033] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2.5 pt-1 text-xs text-[#64748B]">
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentAccepted}
                    onChange={(e) => setConsentAccepted(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-[#2563EB]"
                  />
                  <span>
                    I agree to the{" "}
                    <button
                      type="button"
                      onClick={() => onNavigate("privacy_policy")}
                      className="text-[#2563EB] underline cursor-pointer"
                    >
                      Privacy Policy
                    </button>{" "}
                    and{" "}
                    <button
                      type="button"
                      onClick={() => onNavigate("terms_conditions")}
                      className="text-[#2563EB] underline cursor-pointer"
                    >
                      Terms &amp; Conditions
                    </button>
                    .
                  </span>
                </label>
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={parentalConsent}
                    onChange={(e) => setParentalConsent(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-[#2563EB]"
                  />
                  <span>
                    If I am under 18 years old, I have obtained parent or guardian consent.
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Create Account</span>
              </button>

              <p className="text-xs text-center text-[#64748B]">
                Already registered?{" "}
                <button
                  type="button"
                  onClick={() => onNavigate("login")}
                  className="text-[#2563EB] font-semibold hover:underline cursor-pointer"
                >
                  Student Login
                </button>
              </p>
            </form>
          )}

          {/* ADMIN SETUP / LOGIN */}
          {mode === "admin_login" && adminConfigured === null && (
            <div className="py-6 flex items-center justify-center gap-2 text-sm text-[#64748B]">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Checking admin security status...</span>
            </div>
          )}

          {mode === "admin_login" && adminConfigured === false && !setupAllowed && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-2 leading-relaxed">
                <div className="flex items-center gap-2 font-semibold">
                  <Lock className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>Protected: Public Admin Setup Disabled</span>
                </div>
                <p>
                  For your security, random visitors cannot create a Super Admin account from the
                  browser.
                </p>
                <p>
                  As the owner, add <code className="font-mono-num font-semibold">ADMIN_EMAIL</code>{" "}
                  and <code className="font-mono-num font-semibold">ADMIN_PASSCODE</code> in your
                  server <strong>Secrets / Environment Variables</strong> panel, then restart the
                  server to unlock Admin Sign In.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("home")}
                className="w-full py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-[#172033] hover:bg-slate-50 cursor-pointer"
              >
                Return to Home
              </button>
            </div>
          )}

          {mode === "admin_login" && adminConfigured === false && setupAllowed && (
            <form onSubmit={handleAdminSetup} className="space-y-4">
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                <span>
                  Owner-only setup: enter your server <code className="font-mono-num">ADMIN_SETUP_TOKEN</code>{" "}
                  to initialize Super Admin once.
                </span>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#172033]">
                  Server Setup Token
                </label>
                <input
                  type="password"
                  required
                  value={setupToken}
                  onChange={(e) => setSetupToken(e.target.value)}
                  placeholder="Enter ADMIN_SETUP_TOKEN"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#172033]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#172033]">Admin Name</label>
                <input
                  type="text"
                  required
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#172033]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#172033]">Admin Email</label>
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#172033]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#172033]">New Password</label>
                <input
                  type="password"
                  required
                  value={adminPasscode}
                  onChange={(e) => setAdminPasscode(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#172033]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#172033]">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  value={adminConfirmPasscode}
                  onChange={(e) => setAdminConfirmPasscode(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#172033]"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Initialize Super Admin</span>
              </button>
            </form>
          )}

          {mode === "admin_login" && adminConfigured === true && (
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#172033]">Admin Email</label>
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="mimarathivalaclasses@gmail.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#172033]">
                  Admin Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={adminPasscode}
                    onChange={(e) => setAdminPasscode(e.target.value)}
                    placeholder="Enter Admin / Super Admin password"
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#64748B] hover:text-[#172033] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                <span>Sign In to Admin Panel</span>
              </button>
              <p className="text-xs text-center text-[#64748B]">
                Protected role-based session · email &amp; password verified server-side.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
