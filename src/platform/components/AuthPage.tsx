import React, { useEffect, useState } from "react";
import { ConfirmationResult } from "firebase/auth";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  MessageCircle,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { ExamCategory, PlatformAdmin, PlatformStudent, TopView } from "../types";
import { setAdminSessionToken, setStudentSession } from "../api";
import {
  ADMIN_EMAIL,
  clearPhoneRecaptcha,
  firebaseAdminEmailSignIn,
  firebaseAdminGoogleSignIn,
  firebaseRequestPasswordReset,
  firebaseSendMobileOtp,
  firebaseStudentGoogleSignIn,
  firebaseStudentLogin,
  firebaseStudentRegister,
  firebaseVerifyMobileOtp,
} from "../firebaseBackend";
import { BrandMark } from "./BrandMark";

interface AuthPageProps {
  mode: "login" | "register" | "admin_login";
  onNavigate: (view: TopView) => void;
  onStudentSuccess: (student: PlatformStudent) => void;
  onAdminSuccess: (admin: PlatformAdmin) => void;
}

const GoogleIcon: React.FC = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </svg>
);

export const AuthPage: React.FC<AuthPageProps> = ({
  mode,
  onNavigate,
  onStudentSuccess,
  onAdminSuccess,
}) => {
  const [subMode, setSubMode] = useState<"main" | "forgot">("main");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Student form fields
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [examTarget, setExamTarget] = useState<ExamCategory>("MHT-CET");
  const [className, setClassName] = useState("12th Standard");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [parentalConsent, setParentalConsent] = useState(false);
  const [forgotNote, setForgotNote] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Student auth method states (OTP vs Password)
  const [loginMethod, setLoginMethod] = useState<"otp" | "password">("otp");
  const [otpMobile, setOtpMobile] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpConfirmation, setOtpConfirmation] = useState<ConfirmationResult | null>(null);
  const [regVerifyMethod, setRegVerifyMethod] = useState<"otp" | "password">("otp");
  const [regOtpCode, setRegOtpCode] = useState("");
  const [regOtpConfirmation, setRegOtpConfirmation] = useState<ConfirmationResult | null>(null);
  const [resendSeconds, setResendSeconds] = useState(0);

  // Admin form fields
  const [showAdminEmailForm, setShowAdminEmailForm] = useState(false);
  const [adminEmail, setAdminEmail] = useState(ADMIN_EMAIL);
  const [adminPassword, setAdminPassword] = useState("");

  useEffect(() => {
    setError(null);
    setSuccess(null);
    setOtpConfirmation(null);
    setOtpCode("");
    setRegOtpConfirmation(null);
    setRegOtpCode("");
    setResendSeconds(0);
    return () => {
      clearPhoneRecaptcha();
    };
  }, [mode]);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const id = window.setInterval(() => {
      setResendSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [resendSeconds]);

  const handleStudentGoogle = async () => {
    setError(null);
    setSuccess(null);
    setGoogleLoading(true);
    try {
      const student = await firebaseStudentGoogleSignIn();
      setStudentSession("firebase", student);
      onStudentSuccess(student);
    } catch (err: any) {
      setError(err?.message || "Google sign-in failed. Please try again.");
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const raw = identifier.trim();
    const isEmail = raw.includes("@");
    const digits = raw.replace(/\D/g, "").slice(-10);
    if ((!isEmail && digits.length !== 10) || !password.trim()) {
      setError("Please enter your 10-digit mobile number (or email) and password.");
      return;
    }
    setLoading(true);
    try {
      const student = await firebaseStudentLogin(isEmail ? raw : digits, password.trim());
      setStudentSession("firebase", student);
      onStudentSuccess(student);
    } catch (err: any) {
      setError(err?.message || "Unable to sign in. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleSendLoginOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const digits = otpMobile.replace(/\D/g, "").slice(-10);
    if (digits.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    setLoading(true);
    try {
      const conf = await firebaseSendMobileOtp(digits, "mm-recaptcha-container");
      setOtpConfirmation(conf);
      setOtpCode("");
      setResendSeconds(30);
      setSuccess(`6-digit SMS OTP sent to +91 ${digits}. Check your mobile messages.`);
    } catch (err: any) {
      setError(err?.message || "Could not send SMS OTP. Check Firebase Phone Auth settings.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyLoginOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpConfirmation) return;
    setError(null);
    const clean = otpCode.replace(/\D/g, "");
    if (clean.length !== 6) {
      setError("Please enter the 6-digit OTP received on your mobile.");
      return;
    }
    setLoading(true);
    try {
      const digits = otpMobile.replace(/\D/g, "").slice(-10);
      const student = await firebaseVerifyMobileOtp(otpConfirmation, clean, { mobile: digits });
      setStudentSession("firebase", student);
      onStudentSuccess(student);
    } catch (err: any) {
      setError(err?.message || "Invalid or expired OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleStudentRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const digits = mobile.replace(/\D/g, "").slice(-10);
    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (digits.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!consentAccepted) {
      setError("Please accept the Privacy Policy and Terms & Conditions.");
      return;
    }

    if (regVerifyMethod === "otp") {
      setLoading(true);
      try {
        if (!regOtpConfirmation) {
          const conf = await firebaseSendMobileOtp(digits, "mm-recaptcha-container");
          setRegOtpConfirmation(conf);
          setRegOtpCode("");
          setResendSeconds(30);
          setSuccess(`6-digit SMS OTP sent to +91 ${digits}. Enter it below to complete registration.`);
        } else {
          const clean = regOtpCode.replace(/\D/g, "");
          if (clean.length !== 6) {
            setError("Please enter the 6-digit OTP received on your mobile.");
            setLoading(false);
            return;
          }
          const student = await firebaseVerifyMobileOtp(regOtpConfirmation, clean, {
            name: name.trim(),
            mobile: digits,
            email: email.trim() || undefined,
            examTarget,
            className,
            parentalConsent,
          });
          setStudentSession("firebase", student);
          onStudentSuccess(student);
        }
      } catch (err: any) {
        setError(err?.message || "OTP verification failed. Please try again.");
      } finally {
        setLoading(false);
      }
      return;
    }

    if (password.trim().length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    setLoading(true);
    try {
      const student = await firebaseStudentRegister({
        name: name.trim(),
        mobile: digits,
        email: email.trim() || undefined,
        password: password.trim(),
        examTarget,
        className,
        consentAccepted,
        parentalConsent,
      });
      setStudentSession("firebase", student);
      onStudentSuccess(student);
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
    if (!identifier.trim()) {
      setError("Please enter your registered 10-digit mobile number or email.");
      return;
    }
    setLoading(true);
    try {
      const msg = await firebaseRequestPasswordReset(identifier.trim(), forgotNote.trim());
      setSuccess(msg);
      setForgotNote("");
    } catch (err: any) {
      setError(err?.message || "Could not submit reset request.");
    } finally {
      setLoading(false);
    }
  };

  const handleAdminGoogle = async () => {
    setError(null);
    setSuccess(null);
    setGoogleLoading(true);
    try {
      const admin = await firebaseAdminGoogleSignIn();
      setAdminSessionToken("firebase");
      onAdminSuccess(admin);
    } catch (err: any) {
      setError(err?.message || "Admin Google sign-in failed.");
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleAdminEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!adminEmail.trim() || !adminPassword.trim()) {
      setError("Please enter both Admin Email and Password.");
      return;
    }
    setLoading(true);
    try {
      const admin = await firebaseAdminEmailSignIn(adminEmail.trim(), adminPassword.trim());
      setAdminSessionToken("firebase");
      onAdminSuccess(admin);
    } catch (err: any) {
      setError(err?.message || "Invalid Admin email or password.");
    } finally {
      setLoading(false);
    }
  };

  const isBusy = loading || googleLoading;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] flex items-center justify-center px-4 py-12">
      <div id="mm-recaptcha-container" />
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
                  ? "Admin Sign In"
                  : subMode === "forgot"
                  ? "Forgot Password"
                  : mode === "register"
                  ? "Create Student Account"
                  : "Student Login"}
              </h1>
              <p className="text-xs text-[#64748B]">Mi Marathiwala Classes</p>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 leading-relaxed">
              {error}
            </div>
          )}

          {success && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-start gap-2 leading-relaxed">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {/* STUDENT LOGIN */}
          {mode === "login" && subMode === "main" && (
            <div className="space-y-5">
              <button
                type="button"
                disabled={isBusy}
                onClick={handleStudentGoogle}
                className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-[#172033] text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60"
              >
                {googleLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <GoogleIcon />}
                <span>Continue with Google</span>
              </button>

              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setSuccess(null);
                    setLoginMethod("otp");
                  }}
                  className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    loginMethod === "otp"
                      ? "bg-white text-[#2563EB] shadow-xs"
                      : "text-[#64748B] hover:text-[#172033]"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile OTP (SMS)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setSuccess(null);
                    setLoginMethod("password");
                  }}
                  className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    loginMethod === "password"
                      ? "bg-white text-[#2563EB] shadow-xs"
                      : "text-[#64748B] hover:text-[#172033]"
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Password</span>
                </button>
              </div>

              {loginMethod === "otp" ? (
                otpConfirmation ? (
                  <form onSubmit={handleVerifyLoginOtp} className="space-y-4">
                    <div className="flex items-center justify-between text-xs text-[#64748B] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5">
                      <span>OTP sent to +91 {otpMobile.replace(/\D/g, "").slice(-10)}</span>
                      <button
                        type="button"
                        onClick={() => {
                          clearPhoneRecaptcha();
                          setOtpConfirmation(null);
                          setOtpCode("");
                          setError(null);
                          setSuccess(null);
                        }}
                        className="text-[#2563EB] font-semibold hover:underline cursor-pointer"
                      >
                        Change
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-semibold text-[#172033]">
                          Enter 6-Digit SMS OTP
                        </label>
                        <button
                          type="button"
                          disabled={resendSeconds > 0 || isBusy}
                          onClick={handleSendLoginOtp as any}
                          className="text-xs font-medium text-[#2563EB] hover:underline disabled:text-slate-400 cursor-pointer disabled:cursor-not-allowed"
                        >
                          {resendSeconds > 0 ? `Resend in ${resendSeconds}s` : "Resend OTP"}
                        </button>
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        required
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        placeholder="● ● ● ● ● ●"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-base text-center tracking-[0.3em] font-semibold text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isBusy}
                      className="w-full py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>Verify OTP &amp; Sign In</span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleSendLoginOtp} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-[#172033]">
                        Mobile Number (SMS OTP)
                      </label>
                      <div className="flex items-center rounded-xl border border-slate-300 overflow-hidden focus-within:ring-2 focus-within:ring-[#2563EB]">
                        <span className="px-3 py-2.5 bg-slate-50 border-r border-slate-200 text-xs font-semibold text-[#64748B]">
                          +91
                        </span>
                        <input
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          required
                          value={otpMobile}
                          onChange={(e) => setOtpMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                          placeholder="10-digit mobile number"
                          className="w-full px-3 py-2.5 text-sm text-[#172033] focus:outline-none"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={isBusy}
                      className="w-full py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Smartphone className="w-4 h-4" />}
                      <span>Send SMS OTP</span>
                    </button>
                  </form>
                )
              ) : (
                <form onSubmit={handleStudentLogin} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-[#172033]">
                      Mobile Number or Email
                    </label>
                    <input
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="10-digit mobile or email"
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
                    disabled={isBusy}
                    className="w-full py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>Sign In</span>
                  </button>
                </form>
              )}

              <div className="flex items-center justify-between pt-1 text-xs text-[#64748B]">
                <span>
                  New student?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setSuccess(null);
                      onNavigate("register");
                    }}
                    className="text-[#2563EB] font-semibold hover:underline cursor-pointer"
                  >
                    Register Now
                  </button>
                </span>
                <a
                  href="https://wa.me/919307220454?text=Hello%20Mi%20Marathiwala%20Classes%2C%20I%20need%20help%20with%20student%20login."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-emerald-700 font-medium hover:underline"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp Help</span>
                </a>
              </div>
            </div>
          )}

          {/* FORGOT PASSWORD */}
          {mode === "login" && subMode === "forgot" && (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <p className="text-xs text-[#64748B] leading-relaxed">
                Enter your registered email to receive a reset link, or your 10-digit mobile number
                to send a request to Mi Marathiwala Classes.
              </p>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#172033]">
                  Mobile Number or Email
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="10-digit mobile or email"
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
                disabled={isBusy}
                className="w-full py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Send Reset Request</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setSuccess(null);
                  setSubMode("main");
                }}
                className="w-full text-xs font-medium text-[#64748B] hover:text-[#172033] cursor-pointer"
              >
                Back to Login
              </button>
            </form>
          )}

          {/* STUDENT REGISTER */}
          {mode === "register" && (
            <div className="space-y-5">
              <button
                type="button"
                disabled={isBusy}
                onClick={handleStudentGoogle}
                className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-[#172033] text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60"
              >
                {googleLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <GoogleIcon />}
                <span>Register with Google</span>
              </button>

              <div className="flex items-center gap-3 text-[11px] uppercase tracking-wider text-[#64748B]">
                <span className="h-px flex-1 bg-slate-200" />
                <span>or register with mobile</span>
                <span className="h-px flex-1 bg-slate-200" />
              </div>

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

                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setSuccess(null);
                      setRegVerifyMethod("otp");
                    }}
                    className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      regVerifyMethod === "otp"
                        ? "bg-white text-[#2563EB] shadow-xs"
                        : "text-[#64748B] hover:text-[#172033]"
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Verify with OTP</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setSuccess(null);
                      setRegOtpConfirmation(null);
                      setRegVerifyMethod("password");
                    }}
                    className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      regVerifyMethod === "password"
                        ? "bg-white text-[#2563EB] shadow-xs"
                        : "text-[#64748B] hover:text-[#172033]"
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Use Password</span>
                  </button>
                </div>

                {regVerifyMethod === "password" ? (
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
                ) : regOtpConfirmation ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-[#64748B]">
                      <label className="font-semibold text-[#172033]">Enter 6-Digit SMS OTP</label>
                      <button
                        type="button"
                        onClick={() => {
                          clearPhoneRecaptcha();
                          setRegOtpConfirmation(null);
                          setRegOtpCode("");
                        }}
                        className="text-[#2563EB] font-medium hover:underline cursor-pointer"
                      >
                        Edit number
                      </button>
                    </div>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={regOtpCode}
                      onChange={(e) => setRegOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="● ● ● ● ● ●"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-base text-center tracking-[0.3em] font-semibold text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>
                ) : null}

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
                  disabled={isBusy}
                  className="w-full py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {regVerifyMethod === "password"
                      ? "Create Account"
                      : regOtpConfirmation
                      ? "Verify OTP & Create Account"
                      : "Send SMS OTP"}
                  </span>
                </button>
              </form>

              <p className="text-xs text-center text-[#64748B]">
                Already registered?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setSuccess(null);
                    onNavigate("login");
                  }}
                  className="text-[#2563EB] font-semibold hover:underline cursor-pointer"
                >
                  Student Login
                </button>
              </p>
            </div>
          )}

          {/* ADMIN LOGIN (Firebase Google 1-click + Optional Email/Password) */}
          {mode === "admin_login" && (
            <div className="space-y-5">
              <div className="p-3.5 rounded-xl bg-violet-50 border border-violet-200 text-xs text-violet-950 flex items-start gap-2.5 leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-[#7C3AED] shrink-0 mt-0.5" />
                <span>
                  Owner-only access. Sign in with{" "}
                  <span className="font-semibold break-all">{ADMIN_EMAIL}</span> using Google.
                </span>
              </div>

              <button
                type="button"
                disabled={isBusy}
                onClick={handleAdminGoogle}
                className="w-full py-3 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-[#172033] text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60 shadow-xs"
              >
                {googleLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <GoogleIcon />}
                <span>Sign in with Google</span>
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setShowAdminEmailForm((prev) => !prev);
                  }}
                  className="text-xs font-medium text-[#64748B] hover:text-[#172033] underline cursor-pointer"
                >
                  {showAdminEmailForm ? "Hide email & password form" : "Use email & password instead"}
                </button>
              </div>

              {showAdminEmailForm && (
                <form onSubmit={handleAdminEmailLogin} className="space-y-4 pt-1">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-[#172033]">
                      Admin Email
                    </label>
                    <input
                      type="email"
                      required
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder={ADMIN_EMAIL}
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
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        placeholder="Enter Firebase password"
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
                    disabled={isBusy}
                    className="w-full py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Lock className="w-4 h-4" />
                    )}
                    <span>Sign In to Admin Panel</span>
                  </button>
                </form>
              )}

              <p className="text-xs text-center text-[#64748B]">
                Protected by Firebase Auth &amp; Firestore security rules.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
