import { initializeApp, getApps } from "firebase/app";
import {
  GoogleAuthProvider,
  RecaptchaVerifier,
  ConfirmationResult,
  getAuth,
  signInWithPopup,
  signInWithPhoneNumber,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
  deleteUser,
  signOut as fbSignOut,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
} from "firebase/firestore";
import {
  db,
  auth,
  firebaseConfig,
  handleFirestoreError,
  OperationType,
} from "../services/firebase";
export { auth };
import {
  AdminAnalyticsOverview,
  Announcement,
  Course,
  Enrollment,
  ExamCategory,
  PasswordResetRequest,
  PlatformAdmin,
  PlatformMockTest,
  PlatformQuestion,
  PlatformStudent,
  PublicCatalog,
  StudyNote,
  TestAttempt,
} from "./types";
import {
  DEFAULT_COURSES,
  buildImp33ExamTest,
  getBuiltInNotes,
  getPreviousYearPapers,
} from "./data/catalogBridge";
import { LEGACY_BACKUP_STUDENTS } from "./data/legacyStudentsSeed";

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export const ADMIN_EMAIL = "mimarathivalaclasses@gmail.com";

export function isFirebaseAdminUser(user: User | null): boolean {
  if (!user || !user.email) return false;
  return user.email.trim().toLowerCase() === ADMIN_EMAIL && user.emailVerified === true;
}

async function requireVerifiedAdmin(): Promise<User> {
  const user = await waitForAuthReady();
  if (!user || !user.email || user.email.trim().toLowerCase() !== ADMIN_EMAIL) {
    throw new Error(`Admin sign-in required (${ADMIN_EMAIL}).`);
  }
  if (!user.emailVerified) {
    throw new Error(
      `Admin email (${ADMIN_EMAIL}) is not verified yet in Firebase. Click 'Sign in with Google' with ${ADMIN_EMAIL} (or click the verification email link sent to ${ADMIN_EMAIL}) and sign in again.`
    );
  }
  return user;
}

let explicitAuthDepth = 0;

export function isExplicitAuthInFlight(): boolean {
  return explicitAuthDepth > 0;
}

async function runWithExplicitAuth<T>(fn: () => Promise<T>): Promise<T> {
  explicitAuthDepth += 1;
  try {
    return await fn();
  } finally {
    explicitAuthDepth = Math.max(0, explicitAuthDepth - 1);
  }
}

export async function waitForAuthReady(): Promise<User | null> {
  if (typeof (auth as any).authStateReady === "function") {
    await (auth as any).authStateReady();
    return auth.currentUser;
  }
  return await new Promise<User | null>((resolve) => {
    const unsub = onAuthStateChanged(auth, (u) => {
      unsub();
      resolve(u);
    });
  });
}

export function sanitizeDocId(raw: string, fallback = "doc"): string {
  const cleaned = String(raw || fallback)
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 120);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function mobileToAuthEmail(mobile: string): string {
  const digits = String(mobile || "").replace(/\D/g, "").slice(-10);
  return `student.${digits}@mimarathiwalas.app`;
}

function isPermissionError(err: any): boolean {
  const code = String(err?.code || "").toLowerCase();
  const msg = String(err?.message || "").toLowerCase();
  return code.includes("permission-denied") || msg.includes("insufficient permissions");
}

export function cleanFirestoreError(err: any): string {
  const code = String(err?.code || "").toLowerCase();
  const msg = String(err?.message || "");
  if (code.includes("auth/operation-not-allowed")) {
    if (msg.toLowerCase().includes("region")) {
      return "India (+91) SMS region is not enabled yet. In Firebase Console -> Authentication -> Settings -> SMS region policy, allow India (+91) and click Save.";
    }
    return "Firebase sign-in method is not enabled yet. In Firebase Console -> Authentication -> Sign-in method, enable Phone (for Mobile OTP), Google, and Email/Password.";
  }
  if (code.includes("auth/billing-not-enabled") || code.includes("auth/quota-exceeded")) {
    return "Firebase SMS OTP limit reached or billing not enabled for Phone Auth. Enable Phone sign-in / Blaze plan in Firebase Console (or configure Firebase Test Phone Numbers for free testing).";
  }
  if (code.includes("auth/invalid-phone-number") || code.includes("auth/missing-phone-number")) {
    return "Please enter a valid 10-digit Indian mobile number.";
  }
  if (code.includes("auth/invalid-verification-code")) {
    return "Incorrect 6-digit OTP code. Please check your SMS and try again.";
  }
  if (code.includes("auth/code-expired")) {
    return "OTP has expired. Please tap Resend OTP to get a new code.";
  }
  if (code.includes("auth/too-many-requests")) {
    return "Too many OTP attempts. Please wait a few minutes and try again.";
  }
  if (code.includes("auth/captcha-check-failed")) {
    return `reCAPTCHA verification failed for ${window.location.hostname}. Ensure this domain is added in Firebase Console -> Authentication -> Settings -> Authorized domains.`;
  }
  if (code.includes("auth/unauthorized-domain")) {
    return `This domain (${window.location.hostname}) is not authorized in Firebase. Add it under Firebase Console -> Authentication -> Settings -> Authorized domains.`;
  }
  if (code.includes("auth/popup-closed-by-user")) {
    return "Google sign-in popup was closed before finishing.";
  }
  if (code.includes("auth/popup-blocked")) {
    return "Popup was blocked by your browser. Please allow popups for this site and try again.";
  }
  if (code.includes("auth/email-already-in-use")) {
    return "This mobile number or email is already registered. Please sign in instead.";
  }
  if (
    code.includes("auth/invalid-credential") ||
    code.includes("auth/wrong-password") ||
    code.includes("auth/user-not-found")
  ) {
    return "Incorrect mobile/email or password. Please check and try again.";
  }
  if (code.includes("auth/weak-password")) {
    return "Password must be at least 6 characters long.";
  }
  if (isPermissionError(err)) {
    return "Firestore Security Rules rejected this request (permission-denied). Please sign in again or check published rules.";
  }
  return msg || "Firebase request failed.";
}

function stripUndefined<T extends Record<string, any>>(obj: T): T {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out as T;
}

function normalizeExam(exam?: string): ExamCategory {
  const s = String(exam || "").toUpperCase();
  if (s.includes("NEET")) return "NEET";
  if (s.includes("JEE")) return "JEE";
  if (s === "11TH") return "11th";
  if (s === "12TH") return "12th";
  return "MHT-CET";
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

// =====================================================================
// AUTHENTICATION (Google 1-click + Mobile/Email Password)
// =====================================================================

const profileInitLocks = new Map<string, Promise<PlatformStudent>>();

function buildNewStudentFromUser(
  user: User,
  overrides?: Partial<PlatformStudent>
): PlatformStudent {
  const emailStr = (user.email || "").trim();
  const phoneDigits = (user.phoneNumber || "").replace(/\D/g, "").slice(-10);
  const isSyntheticMobile = emailStr.startsWith("student.") && emailStr.endsWith("@mimarathiwalas.app");
  const fallbackMobile =
    phoneDigits.length === 10
      ? phoneDigits
      : isSyntheticMobile
      ? emailStr.replace(/\D/g, "").slice(-10) || "0000000000"
      : "0000000000";

  const resolvedMobile = overrides?.mobile || fallbackMobile;
  const fallbackName =
    overrides?.name ||
    user.displayName ||
    (resolvedMobile !== "0000000000" ? `Student (${resolvedMobile.slice(-4)})` : "Student");

  const safeEmail = (overrides?.email || (isSyntheticMobile ? undefined : emailStr || undefined))
    ?.trim()
    .slice(0, 120);

  return {
    id: user.uid,
    name: fallbackName.trim().slice(0, 120) || "Student",
    mobile: resolvedMobile,
    email: safeEmail || undefined,
    role: "student",
    examTarget: overrides?.examTarget ? normalizeExam(overrides.examTarget) : "MHT-CET",
    className: (overrides?.className || "12th Standard").slice(0, 150),
    isActive: true,
    isApproved: false,
    paymentStatus: "unpaid",
    registeredAt: Date.now(),
    lastLoginAt: Date.now(),
    consentAcceptedAt: Date.now(),
    privacyPolicyVersion: "2026-12-v1",
    ...(overrides || {}),
  };
}

async function ensureStudentDocInFirestore(
  user: User,
  overrides?: Partial<PlatformStudent>
): Promise<PlatformStudent> {
  const existingLock = profileInitLocks.get(user.uid);
  if (existingLock) return existingLock;

  const task = (async (): Promise<PlatformStudent> => {
    const ref = doc(db, "students", user.uid);
    let snap;
    try {
      snap = await getDoc(ref);
    } catch (err: any) {
      if (isPermissionError(err)) {
        handleFirestoreError(err, OperationType.GET, `students/${user.uid}`);
      }
      throw err;
    }

    if (snap.exists()) {
      const data = { ...(snap.data() as PlatformStudent), id: user.uid };
      if (data.isActive === false) {
        await fbSignOut(auth).catch(() => {});
        throw new Error("Your account is deactivated. Please contact Mi Marathiwala Classes.");
      }
      const now = Date.now();
      await updateDoc(ref, { lastLoginAt: now, updatedAt: now }).catch(() => {});
      return { ...data, lastLoginAt: now };
    }

    const student = buildNewStudentFromUser(user, overrides);
    const payload = stripUndefined({
      ...student,
      id: user.uid,
      ownerUid: user.uid,
      role: "student",
      isApproved: false,
      isActive: true,
      paymentStatus: "unpaid",
      updatedAt: Date.now(),
    });
    try {
      await setDoc(ref, payload);
    } catch (err: any) {
      if (isPermissionError(err)) {
        handleFirestoreError(err, OperationType.CREATE, `students/${user.uid}`);
      }
      throw err;
    }
    return student;
  })();

  profileInitLocks.set(user.uid, task);
  try {
    return await task;
  } finally {
    profileInitLocks.delete(user.uid);
  }
}

export function subscribeFirebaseAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function firebaseSignOut(): Promise<void> {
  await fbSignOut(auth);
}

export async function firebaseAdminGoogleSignIn(): Promise<PlatformAdmin> {
  return runWithExplicitAuth(async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const email = (cred.user.email || "").trim().toLowerCase();
      if (email !== ADMIN_EMAIL) {
        await fbSignOut(auth);
        throw new Error(
          `Access denied for ${email || "this account"}. Sign in with the owner email (${ADMIN_EMAIL}).`
        );
      }
      return {
        id: cred.user.uid,
        name: cred.user.displayName || "Super Admin",
        email,
        role: "super_admin",
        createdAt: Date.now(),
      };
    } catch (err: any) {
      throw new Error(cleanFirestoreError(err));
    }
  });
}

export async function firebaseAdminEmailSignIn(
  emailInput: string,
  password: string
): Promise<PlatformAdmin> {
  const email = emailInput.trim().toLowerCase();
  if (email !== ADMIN_EMAIL) {
    throw new Error(`Only the owner email (${ADMIN_EMAIL}) has Admin access.`);
  }
  return runWithExplicitAuth(async () => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      if (!cred.user.emailVerified) {
        await sendEmailVerification(cred.user).catch(() => {});
        await fbSignOut(auth).catch(() => {});
        throw new Error(
          `Admin email (${ADMIN_EMAIL}) is not verified yet in Firebase, so Firestore blocks creating/updating records. We just sent a verification link to ${ADMIN_EMAIL} — click it in Gmail once and sign in again (or use 'Sign in with Google').`
        );
      }
      return {
        id: cred.user.uid,
        name: cred.user.displayName || "Super Admin",
        email,
        role: "super_admin",
        createdAt: Date.now(),
      };
    } catch (err: any) {
      throw new Error(cleanFirestoreError(err));
    }
  });
}

export async function firebaseStudentGoogleSignIn(): Promise<PlatformStudent> {
  return runWithExplicitAuth(async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      return await ensureStudentDocInFirestore(cred.user);
    } catch (err: any) {
      throw new Error(cleanFirestoreError(err));
    }
  });
}

let activeRecaptchaVerifier: RecaptchaVerifier | null = null;

export function clearPhoneRecaptcha(containerId = "mm-recaptcha-container"): void {
  try {
    activeRecaptchaVerifier?.clear();
  } catch {}
  activeRecaptchaVerifier = null;
  if (typeof document !== "undefined") {
    const el = document.getElementById(containerId);
    if (el) el.innerHTML = "";
  }
}

export async function firebaseSendMobileOtp(
  mobile: string,
  containerId = "mm-recaptcha-container"
): Promise<ConfirmationResult> {
  const digits = String(mobile || "").replace(/\D/g, "").slice(-10);
  if (digits.length !== 10) {
    throw new Error("Please enter a valid 10-digit Indian mobile number.");
  }
  const container = typeof document !== "undefined" ? document.getElementById(containerId) : null;
  if (!container) {
    throw new Error("Verification container could not initialize. Please refresh and try again.");
  }

  clearPhoneRecaptcha(containerId);
  try {
    auth.languageCode = "en";
    const verifier = new RecaptchaVerifier(auth, container, {
      size: "invisible",
    });
    activeRecaptchaVerifier = verifier;
    await verifier.render();
    const e164Phone = `+91${digits}`;
    return await signInWithPhoneNumber(auth, e164Phone, verifier);
  } catch (err: any) {
    clearPhoneRecaptcha(containerId);
    throw new Error(cleanFirestoreError(err));
  }
}

export async function firebaseVerifyMobileOtp(
  confirmation: ConfirmationResult,
  otpCode: string,
  overrides?: {
    name?: string;
    mobile?: string;
    email?: string;
    examTarget?: ExamCategory;
    className?: string;
    parentalConsent?: boolean;
  }
): Promise<PlatformStudent> {
  const cleanCode = String(otpCode || "").replace(/\D/g, "");
  if (cleanCode.length !== 6) {
    throw new Error("Please enter the 6-digit OTP sent to your mobile number.");
  }
  return runWithExplicitAuth(async () => {
    try {
      const cred = await confirmation.confirm(cleanCode);
      clearPhoneRecaptcha();
      const cleanDigits = (cred.user.phoneNumber || overrides?.mobile || "")
        .replace(/\D/g, "")
        .slice(-10);
      return await ensureStudentDocInFirestore(cred.user, {
        ...(overrides?.name?.trim() ? { name: overrides.name.trim() } : {}),
        ...(cleanDigits.length === 10 ? { mobile: cleanDigits } : {}),
        ...(overrides?.email?.trim() ? { email: overrides.email.trim() } : {}),
        ...(overrides?.examTarget ? { examTarget: normalizeExam(overrides.examTarget) } : {}),
        ...(overrides?.className?.trim() ? { className: overrides.className.trim() } : {}),
        ...(overrides?.parentalConsent !== undefined
          ? { parentalConsent: Boolean(overrides.parentalConsent) }
          : {}),
      });
    } catch (err: any) {
      throw new Error(cleanFirestoreError(err));
    }
  });
}

export async function firebaseStudentRegister(payload: {
  name: string;
  mobile: string;
  email?: string;
  password: string;
  examTarget: ExamCategory;
  className?: string;
  consentAccepted: boolean;
  parentalConsent?: boolean;
}): Promise<PlatformStudent> {
  const digits = String(payload.mobile || "").replace(/\D/g, "").slice(-10);
  if (!payload.name.trim() || digits.length !== 10) {
    throw new Error("Please enter a valid full name and 10-digit mobile number.");
  }
  if (payload.password.trim().length < 6) {
    throw new Error("Password must be at least 6 characters long.");
  }
  if (!payload.consentAccepted) {
    throw new Error("Please accept the Privacy Policy and Terms & Conditions.");
  }
  const authEmail = mobileToAuthEmail(digits);
  return runWithExplicitAuth(async () => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, authEmail, payload.password.trim());
      return await ensureStudentDocInFirestore(cred.user, {
        name: payload.name.trim(),
        mobile: digits,
        email: payload.email?.trim() || undefined,
        examTarget: normalizeExam(payload.examTarget),
        className: payload.className?.trim() || "12th Standard",
        parentalConsent: Boolean(payload.parentalConsent),
      });
    } catch (err: any) {
      throw new Error(cleanFirestoreError(err));
    }
  });
}

export async function firebaseStudentLogin(
  identifier: string,
  password: string
): Promise<PlatformStudent> {
  const raw = identifier.trim();
  const authEmail = raw.includes("@") ? raw.toLowerCase() : mobileToAuthEmail(raw);
  return runWithExplicitAuth(async () => {
    try {
      const cred = await signInWithEmailAndPassword(auth, authEmail, password.trim());
      const digits = raw.includes("@") ? undefined : raw.replace(/\D/g, "").slice(-10);
      return await ensureStudentDocInFirestore(cred.user, {
        ...(digits ? { mobile: digits } : {}),
      });
    } catch (err: any) {
      throw new Error(cleanFirestoreError(err));
    }
  });
}

export async function firebaseLoadStudentProfile(user: User): Promise<PlatformStudent> {
  return await ensureStudentDocInFirestore(user);
}

export async function fbReloadCurrentStudent(): Promise<PlatformStudent | null> {
  const user = auth.currentUser;
  if (!user) return null;
  const ref = doc(db, "students", user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { ...(snap.data() as PlatformStudent), id: user.uid };
}

export async function firebaseRequestPasswordReset(identifier: string, note?: string): Promise<string> {
  const raw = identifier.trim();
  if (raw.includes("@")) {
    try {
      await sendPasswordResetEmail(auth, raw.toLowerCase());
      return "Password reset email sent! Please check your inbox and spam folder.";
    } catch (err: any) {
      throw new Error(cleanFirestoreError(err));
    }
  }
  const digits = raw.replace(/\D/g, "").slice(-10);
  if (digits.length !== 10) {
    throw new Error("Enter your registered 10-digit mobile number or email address.");
  }
  await setDoc(doc(db, "password_resets", sanitizeDocId(makeId("pwr"))), {
    mobile: digits,
    note: String(note || "").slice(0, 300),
    status: "pending",
    requestedAt: Date.now(),
  });
  return "Password reset request recorded. Contact +91 93072 20454 if you registered with a mobile number only.";
}

// =====================================================================
// FIRESTORE PUBLIC & STUDENT DATA HELPERS
// =====================================================================

export async function fbGetPublicCatalog(): Promise<Partial<PublicCatalog> | null> {
  try {
    const [coursesRes, testsRes, notesRes, annRes, lbRes, instRes] = await Promise.allSettled([
      getDocs(query(collection(db, "courses"), limit(100))),
      getDocs(query(collection(db, "mock_tests"), limit(100))),
      getDocs(query(collection(db, "notes"), limit(100))),
      getDocs(query(collection(db, "announcements"), orderBy("createdAt", "desc"), limit(15))).catch(
        () => getDocs(query(collection(db, "announcements"), limit(15)))
      ),
      getDocs(query(collection(db, "leaderboard"), orderBy("accuracy", "desc"), limit(20))).catch(
        () => getDocs(query(collection(db, "leaderboard"), limit(20)))
      ),
      getDoc(doc(db, "institutes", "mimarathiwala_main")),
    ]);

    const fetchedCourses =
      coursesRes.status === "fulfilled"
        ? coursesRes.value.docs
            .map((d) => ({ ...(d.data() as Course), id: d.id }))
            .filter((c) => c.isPublished !== false)
        : [];
    const courses = fetchedCourses.length > 0 ? fetchedCourses : DEFAULT_COURSES;

    const mockTests =
      testsRes.status === "fulfilled"
        ? testsRes.value.docs
            .map((d) => ({ ...(d.data() as PlatformMockTest), id: d.id }))
            .filter((t) => t.isPublished !== false)
        : [];

    const notes =
      notesRes.status === "fulfilled"
        ? notesRes.value.docs.map((d) => {
            const data = d.data() as StudyNote;
            const { pdfDataUrl: _omit, ...meta } = data;
            return { ...meta, id: d.id };
          })
        : [];

    const announcements =
      annRes.status === "fulfilled"
        ? annRes.value.docs
            .map((d) => ({ ...(d.data() as Announcement), id: d.id }))
            .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
        : [];

    const leaderboard =
      lbRes.status === "fulfilled"
        ? lbRes.value.docs
            .map((d) => d.data() as any)
            .sort((a, b) => (b.accuracy || 0) - (a.accuracy || 0) || (b.score || 0) - (a.score || 0))
            .slice(0, 12)
            .map((a) => ({
              name: String(a.name || "Student"),
              exam: normalizeExam(a.exam),
              testTitle: String(a.testTitle || "Mock Test"),
              score: Number(a.score || 0),
              totalMarks: Number(a.totalMarks || 0),
              accuracy: Number(a.accuracy || 0),
              submittedAt: Number(a.submittedAt || Date.now()),
            }))
        : [];

    const totalStudents =
      instRes.status === "fulfilled" && instRes.value.exists()
        ? Number((instRes.value.data() as any)?.totalStudents || 0)
        : 0;

    return {
      courses,
      mockTests,
      notes,
      announcements,
      leaderboard,
      stats: {
        totalStudents,
        totalCourses: courses.length,
        totalMockTests: mockTests.length,
        totalNotes: notes.length,
      },
    };
  } catch (err) {
    console.warn("fbGetPublicCatalog error:", err);
    return null;
  }
}

export async function fbSaveAttempt(attempt: TestAttempt): Promise<boolean> {
  const user = await waitForAuthReady();
  if (!user) return false;

  const safeId = sanitizeDocId(attempt.id || makeId("att"));
  const safeTestId = String(attempt.testId || "mock_test").slice(0, 128);
  const attemptPath = `test_attempts/${safeId}`;

  try {
    await setDoc(
      doc(db, "test_attempts", safeId),
      stripUndefined({
        ...attempt,
        id: safeId,
        testId: safeTestId,
        studentId: user.uid,
        ownerUid: user.uid,
        updatedAt: Date.now(),
      }),
      { merge: true }
    );

    if (attempt.status === "submitted") {
      const lbPayload = {
        id: safeId,
        ownerUid: user.uid,
        name: String(attempt.studentName || user.displayName || "Student").trim().slice(0, 120) || "Student",
        exam: String(attempt.exam || "MHT-CET").slice(0, 32),
        testId: safeTestId,
        testTitle: String(attempt.testTitle || "Mock Test").trim().slice(0, 200) || "Mock Test",
        score: Math.max(0, Number(attempt.score) || 0),
        totalMarks: Math.max(0, Number(attempt.totalMarks) || 0),
        accuracy: Math.max(0, Math.min(100, Number(attempt.accuracy) || 0)),
        submittedAt: Number(attempt.submittedAt || Date.now()),
        updatedAt: Date.now(),
      };
      await setDoc(doc(db, "leaderboard", safeId), lbPayload, { merge: true }).catch((lbErr) => {
        console.warn("Leaderboard sync warning:", lbErr);
      });
    }

    return true;
  } catch (err: any) {
    if (isPermissionError(err)) {
      handleFirestoreError(err, OperationType.WRITE, attemptPath);
    }
    throw err;
  }
}

export async function fbGetMyAttempts(): Promise<TestAttempt[] | null> {
  const user = await waitForAuthReady();
  if (!user) return null;
  try {
    const q = isFirebaseAdminUser(user)
      ? query(collection(db, "test_attempts"), limit(200))
      : query(collection(db, "test_attempts"), where("ownerUid", "==", user.uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ ...(d.data() as TestAttempt), id: d.id }))
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  } catch (err: any) {
    if (isPermissionError(err)) {
      handleFirestoreError(err, OperationType.LIST, "test_attempts");
    }
    console.warn("fbGetMyAttempts error:", err);
    return null;
  }
}

export async function fbEnrollCourse(courseId: string, studentMobile?: string): Promise<Enrollment | null> {
  const user = await waitForAuthReady();
  if (!user) return null;
  const cleanCourseId = String(courseId || "").slice(0, 128);
  const safeId = sanitizeDocId(`${user.uid}_${cleanCourseId}`);
  const enrollment: Enrollment = {
    id: safeId,
    studentId: user.uid,
    studentMobile,
    courseId: cleanCourseId,
    enrolledAt: Date.now(),
    status: "active",
    progressPercent: 0,
  };
  try {
    await setDoc(
      doc(db, "enrollments", safeId),
      stripUndefined({ ...enrollment, ownerUid: user.uid, updatedAt: Date.now() }),
      { merge: true }
    );
    return enrollment;
  } catch (err: any) {
    if (isPermissionError(err)) {
      handleFirestoreError(err, OperationType.WRITE, `enrollments/${safeId}`);
    }
    throw err;
  }
}

export async function fbGetEnrollments(): Promise<Enrollment[] | null> {
  const user = await waitForAuthReady();
  if (!user) return null;
  try {
    const q = isFirebaseAdminUser(user)
      ? query(collection(db, "enrollments"), limit(300))
      : query(collection(db, "enrollments"), where("ownerUid", "==", user.uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Enrollment), id: d.id }));
  } catch (err: any) {
    if (isPermissionError(err)) {
      handleFirestoreError(err, OperationType.LIST, "enrollments");
    }
    console.warn("fbGetEnrollments error:", err);
    return null;
  }
}

export async function fbToggleBookmark(item: {
  itemId: string;
  itemType: "note" | "question";
  title: string;
  meta: string;
}): Promise<boolean> {
  const user = await waitForAuthReady();
  if (!user) throw new Error("Please sign in first.");
  const cleanItemId = String(item.itemId || "").slice(0, 128);
  const safeId = sanitizeDocId(`${user.uid}_${item.itemType}_${cleanItemId}`);
  const ref = doc(db, "bookmarks", safeId);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await deleteDoc(ref);
      return false;
    }
    await setDoc(ref, {
      id: safeId,
      ownerUid: user.uid,
      userId: user.uid,
      itemId: cleanItemId,
      itemType: item.itemType,
      title: String(item.title || "").slice(0, 200),
      meta: String(item.meta || "").slice(0, 200),
      createdAt: Date.now(),
    });
    return true;
  } catch (err: any) {
    if (isPermissionError(err)) {
      handleFirestoreError(err, OperationType.WRITE, `bookmarks/${safeId}`);
    }
    throw err;
  }
}

export async function fbGetBookmarks() {
  const user = await waitForAuthReady();
  if (!user) return null;
  try {
    const snap = await getDocs(
      query(collection(db, "bookmarks"), where("ownerUid", "==", user.uid), limit(150))
    );
    return snap.docs.map((d) => {
      const data = d.data() as any;
      return {
        id: d.id,
        itemId: String(data.itemId || ""),
        itemType: (data.itemType === "note" ? "note" : "question") as "note" | "question",
        title: String(data.title || ""),
        meta: String(data.meta || ""),
        createdAt: Number(data.createdAt || Date.now()),
      };
    });
  } catch (err: any) {
    if (isPermissionError(err)) {
      handleFirestoreError(err, OperationType.LIST, "bookmarks");
    }
    console.warn("fbGetBookmarks error:", err);
    return null;
  }
}

// =====================================================================
// ADMIN FIRESTORE HELPERS & IDEMPOTENT SYNC
// =====================================================================

async function syncPublicInstituteStats(studentCount: number, courseCount: number): Promise<void> {
  try {
    await setDoc(
      doc(db, "institutes", "mimarathiwala_main"),
      {
        id: "mimarathiwala_main",
        name: "Mi Marathiwala Classes",
        totalStudents: studentCount,
        totalCourses: courseCount,
        updatedAt: Date.now(),
      },
      { merge: true }
    );
  } catch {}
}

let autoSeedCheckedThisSession = false;

export async function fbSyncPlatformDataToFirebase(options?: {
  forceFull?: boolean;
}): Promise<{ syncedItems: number }> {
  const user = await waitForAuthReady();
  if (!isFirebaseAdminUser(user)) {
    return { syncedItems: 0 };
  }

  let syncedItems = 0;
  const seedRef = doc(db, "system_config", "catalog_seed_v1");
  const seedSnap = await getDoc(seedRef).catch(() => null);
  const needsInitialSeed = !seedSnap || !seedSnap.exists();

  if (!needsInitialSeed && !options?.forceFull) {
    return { syncedItems: 0 };
  }

  // 1. Seed missing DEFAULT_COURSES (5 docs, non-destructive)
  const existingCoursesSnap = await getDocs(query(collection(db, "courses"), limit(100)));
  const existingCourseIds = new Set(existingCoursesSnap.docs.map((d) => d.id));
  const missingCourses = DEFAULT_COURSES.filter((c) => !existingCourseIds.has(c.id));
  if (missingCourses.length > 0) {
    await Promise.all(
      missingCourses.map((c) => setDoc(doc(db, "courses", sanitizeDocId(c.id)), c, { merge: true }))
    );
    syncedItems += missingCourses.length;
  }

  // 2. Sync legacy preserved students without overwriting existing edits (4 docs max)
  const existingStudentsSnap = await getDocs(query(collection(db, "students"), limit(500)));
  const existingStudentIds = new Set(existingStudentsSnap.docs.map((d) => d.id));
  const existingStudentMobiles = new Set(
    existingStudentsSnap.docs.map((d) => String((d.data() as any)?.mobile || ""))
  );
  const missingLegacyStudents = LEGACY_BACKUP_STUDENTS.filter(
    (s) => !existingStudentIds.has(s.id) && !existingStudentMobiles.has(s.mobile)
  );
  if (missingLegacyStudents.length > 0) {
    await Promise.all(
      missingLegacyStudents.map((s) =>
        setDoc(doc(db, "students", sanitizeDocId(s.id)), stripUndefined({ ...s }))
      )
    );
    syncedItems += missingLegacyStudents.length;
  }

  // 3. On explicit Admin Sync ("forceFull"), also push IMP 33, PYQ Paper metadata, sample notes, and announcements
  if (options?.forceFull) {
    const existingTestsSnap = await getDocs(query(collection(db, "mock_tests"), limit(100)));
    const existingTestIds = new Set(existingTestsSnap.docs.map((d) => d.id));

    const impAll = buildImp33ExamTest("ALL").test;
    const pyqPapers = getPreviousYearPapers().map((p) => p.test);
    const catalogTestsToSync = [impAll, ...pyqPapers].filter((t) => !existingTestIds.has(t.id));

    for (const t of catalogTestsToSync.slice(0, 12)) {
      const safeId = sanitizeDocId(t.id);
      await setDoc(doc(db, "mock_tests", safeId), stripUndefined({ ...t, id: safeId }), { merge: true });
      syncedItems += 1;
    }

    const existingNotesSnap = await getDocs(query(collection(db, "notes"), limit(100)));
    const existingNoteIds = new Set(existingNotesSnap.docs.map((d) => d.id));
    const builtInNotes = getBuiltInNotes()
      .filter((n) => !existingNoteIds.has(sanitizeDocId(n.id)))
      .slice(0, 12);
    for (const n of builtInNotes) {
      const safeId = sanitizeDocId(n.id);
      const { pdfDataUrl: _omit, ...lightNote } = n as any;
      await setDoc(doc(db, "notes", safeId), stripUndefined({ ...lightNote, id: safeId }), { merge: true });
      syncedItems += 1;
    }

    const existingAnnSnap = await getDocs(query(collection(db, "announcements"), limit(20)));
    if (existingAnnSnap.empty) {
      const starterAnn: Announcement[] = [
        {
          id: "ann_imp_33_launch",
          title: "IMP 33 Brand-New PYQ Exam Live",
          message:
            "Solve 33 completely new main-exam PYQs (11 MHT-CET + 11 NEET + 11 JEE) in the IMP (33 PYQs) tab inside your dashboard.",
          audience: "all",
          createdBy: "Mi Marathiwala Classes",
          createdAt: Date.now(),
        },
        {
          id: "ann_pyq_papers_ready",
          title: "2019–2025 Previous Year Question Papers Added",
          message:
            "Subject-wise Chapter Notes and full solvable Previous Year Question Papers with answer keys are now available.",
          audience: "all",
          createdBy: "Mi Marathiwala Classes",
          createdAt: Date.now() - 3600000,
        },
      ];
      await Promise.all(starterAnn.map((a) => setDoc(doc(db, "announcements", a.id), a, { merge: true })));
      syncedItems += starterAnn.length;
    }
  }

  // Update stats & sentinel doc
  const totalStudentsCount = existingStudentsSnap.size + missingLegacyStudents.length;
  const totalCoursesCount = existingCoursesSnap.size + missingCourses.length;
  await syncPublicInstituteStats(totalStudentsCount, totalCoursesCount);
  await setDoc(
    seedRef,
    {
      version: 1,
      seededAt: Date.now(),
      totalStudentsCount,
      totalCoursesCount,
    },
    { merge: true }
  );

  return { syncedItems };
}

export async function fbGetAllStudents(): Promise<PlatformStudent[]> {
  const user = await waitForAuthReady();
  if (!isFirebaseAdminUser(user)) {
    throw new Error("Admin authentication required.");
  }
  if (!autoSeedCheckedThisSession) {
    autoSeedCheckedThisSession = true;
    await fbSyncPlatformDataToFirebase().catch(() => {});
  }
  const snap = await getDocs(query(collection(db, "students"), limit(500)));
  return snap.docs
    .map((d) => ({ ...(d.data() as PlatformStudent), id: d.id }))
    .sort((a, b) => (b.registeredAt || 0) - (a.registeredAt || 0));
}

export async function fbGetAdminAnalytics(): Promise<AdminAnalyticsOverview> {
  const user = await waitForAuthReady();
  if (!isFirebaseAdminUser(user)) {
    throw new Error("Admin authentication required.");
  }
  if (!autoSeedCheckedThisSession) {
    autoSeedCheckedThisSession = true;
    await fbSyncPlatformDataToFirebase().catch(() => {});
  }
  const [studentsSnap, coursesSnap, testsSnap, notesSnap, enrSnap, attSnap, resetSnap] =
    await Promise.all([
      getDocs(query(collection(db, "students"), limit(500))),
      getDocs(query(collection(db, "courses"), limit(100))),
      getDocs(query(collection(db, "mock_tests"), limit(100))),
      getDocs(query(collection(db, "notes"), limit(200))),
      getDocs(query(collection(db, "enrollments"), limit(500))),
      getDocs(query(collection(db, "test_attempts"), limit(500))),
      getDocs(query(collection(db, "password_resets"), limit(100))).catch(() => ({ docs: [] as any[] })),
    ]);

  const students = studentsSnap.docs.map((d) => ({ ...(d.data() as PlatformStudent), id: d.id }));
  const courses = coursesSnap.docs.map((d) => ({ ...(d.data() as Course), id: d.id }));
  const tests = testsSnap.docs.map((d) => ({ ...(d.data() as PlatformMockTest), id: d.id }));
  const enrollments = enrSnap.docs.map((d) => d.data() as Enrollment);
  const attempts = attSnap.docs
    .map((d) => d.data() as TestAttempt)
    .filter((a) => a.status === "submitted");
  const pendingResets = resetSnap.docs.filter((d: any) => d.data()?.status === "pending").length;

  await syncPublicInstituteStats(students.length, courses.length);

  const avgScorePercent =
    attempts.length > 0
      ? Math.round(
          attempts.reduce(
            (sum, a) => sum + (a.totalMarks > 0 ? (a.score / a.totalMarks) * 100 : a.accuracy || 0),
            0
          ) / attempts.length
        )
      : 0;

  return {
    totalStudents: students.length,
    activeStudents: students.filter((s) => s.isActive !== false).length,
    totalCourses: courses.length,
    totalTests: tests.length,
    publishedTests: tests.filter((t) => t.isPublished !== false).length,
    totalNotes: notesSnap.docs.length,
    totalEnrollments: enrollments.length,
    totalAttempts: attempts.length,
    averageScorePercent: avgScorePercent,
    pendingPasswordResets: pendingResets,
    courseStats: courses.map((c) => ({
      courseId: c.id,
      title: c.title,
      examCategory: c.examCategory,
      enrolledCount: enrollments.filter((e) => e.courseId === c.id).length,
      avgScorePercent: 0,
    })),
    testParticipation: tests.map((t) => {
      const tAtt = attempts.filter((a) => a.testId === t.id);
      return {
        testId: t.id,
        title: t.title,
        exam: t.exam,
        attempts: tAtt.length,
        avgAccuracy:
          tAtt.length > 0
            ? Math.round(tAtt.reduce((s, a) => s + (a.accuracy || 0), 0) / tAtt.length)
            : 0,
      };
    }),
    studentPerformance: students.map((st) => {
      const stAtt = attempts.filter((a) => a.studentId === st.id);
      return {
        studentId: st.id,
        name: st.name,
        mobile: st.mobile,
        examTarget: st.examTarget,
        attempts: stAtt.length,
        avgScorePercent:
          stAtt.length > 0
            ? Math.round(
                stAtt.reduce(
                  (s, a) => s + (a.totalMarks > 0 ? (a.score / a.totalMarks) * 100 : 0),
                  0
                ) / stAtt.length
              )
            : 0,
        bestAccuracy: stAtt.length > 0 ? Math.max(...stAtt.map((a) => a.accuracy || 0)) : 0,
      };
    }),
  };
}

export async function fbSaveCourse(course: Course): Promise<Course> {
  await requireVerifiedAdmin();
  const id = sanitizeDocId(course.id || makeId("course"));
  const saved = stripUndefined({ ...course, id, updatedAt: Date.now() });
  await setDoc(doc(db, "courses", id), saved, { merge: true });
  return saved;
}

export async function fbDeleteCourse(id: string): Promise<void> {
  await requireVerifiedAdmin();
  await deleteDoc(doc(db, "courses", sanitizeDocId(id)));
}

export async function fbSaveMockTest(test: PlatformMockTest): Promise<PlatformMockTest> {
  await requireVerifiedAdmin();
  const id = sanitizeDocId(test.id || makeId("test"));
  const saved = stripUndefined({ ...test, id, updatedAt: Date.now() });
  await setDoc(doc(db, "mock_tests", id), saved, { merge: true });
  return saved;
}

export async function fbDeleteMockTest(id: string): Promise<void> {
  await requireVerifiedAdmin();
  await deleteDoc(doc(db, "mock_tests", sanitizeDocId(id)));
}

export async function fbAddQuestion(q: Partial<PlatformQuestion>): Promise<PlatformQuestion> {
  await requireVerifiedAdmin();
  const id = sanitizeDocId(makeId("q"));
  const saved: PlatformQuestion = stripUndefined({
    id,
    testId: q.testId ? sanitizeDocId(q.testId) : undefined,
    exam: normalizeExam(q.exam),
    subject: q.subject || "Physics",
    chapter: q.chapter || "General",
    difficulty: q.difficulty || "Medium",
    questionText: String(q.questionText || ""),
    options: q.options || ["A", "B", "C", "D"],
    correctOption: Number(q.correctOption) || 0,
    explanation: String(q.explanation || ""),
    formula: q.formula,
    marks: Number(q.marks) || 4,
    negativeMarks: Number(q.negativeMarks) || 0,
    createdAt: Date.now(),
  }) as PlatformQuestion;
  await setDoc(doc(db, "questions", id), saved);
  return saved;
}

export async function fbGetQuestions(testId: string): Promise<PlatformQuestion[]> {
  const snap = await getDocs(query(collection(db, "questions"), where("testId", "==", testId), limit(200)));
  return snap.docs.map((d) => ({ ...(d.data() as PlatformQuestion), id: d.id }));
}

export async function fbDeleteQuestion(id: string): Promise<void> {
  await requireVerifiedAdmin();
  await deleteDoc(doc(db, "questions", sanitizeDocId(id)));
}

export async function fbSaveNote(note: Partial<StudyNote>): Promise<StudyNote> {
  await requireVerifiedAdmin();
  const id = sanitizeDocId(note.id || makeId("note"));
  const saved = stripUndefined({
    ...note,
    id,
    uploadedAt: note.uploadedAt || Date.now(),
    updatedAt: Date.now(),
  }) as StudyNote;
  await setDoc(doc(db, "notes", id), saved, { merge: true });
  return saved;
}

export async function fbDeleteNote(id: string): Promise<void> {
  await requireVerifiedAdmin();
  await deleteDoc(doc(db, "notes", sanitizeDocId(id)));
}

export async function fbCreateAnnouncement(payload: {
  title: string;
  message: string;
  audience: string;
}): Promise<Announcement> {
  await requireVerifiedAdmin();
  const id = sanitizeDocId(makeId("ann"));
  const saved: Announcement = {
    id,
    title: payload.title,
    message: payload.message,
    audience: payload.audience === "all" ? "all" : normalizeExam(payload.audience),
    createdBy: auth.currentUser?.displayName || "Admin",
    createdAt: Date.now(),
  };
  await setDoc(doc(db, "announcements", id), saved);
  return saved;
}

export async function fbDeleteAnnouncement(id: string): Promise<void> {
  await requireVerifiedAdmin();
  await deleteDoc(doc(db, "announcements", sanitizeDocId(id)));
}

export async function fbGetPasswordResets(): Promise<PasswordResetRequest[]> {
  await waitForAuthReady();
  try {
    const snap = await getDocs(query(collection(db, "password_resets"), limit(100)));
    return snap.docs
      .map((d) => ({ ...(d.data() as PasswordResetRequest), id: d.id }))
      .sort((a, b) => (b.requestedAt || 0) - (a.requestedAt || 0));
  } catch {
    return [];
  }
}

export async function fbResolvePasswordReset(id: string): Promise<void> {
  await waitForAuthReady();
  await updateDoc(doc(db, "password_resets", sanitizeDocId(id)), {
    status: "resolved",
    resolvedAt: Date.now(),
  });
}

export async function fbGetNoteById(noteId: string): Promise<StudyNote | null> {
  try {
    const snap = await getDoc(doc(db, "notes", sanitizeDocId(noteId)));
    if (!snap.exists()) return null;
    return { ...(snap.data() as StudyNote), id: snap.id };
  } catch {
    return null;
  }
}

export async function fbUpdateStudentProfile(payload: {
  name: string;
  email?: string;
  className?: string;
  examTarget: string;
}): Promise<PlatformStudent> {
  const user = await waitForAuthReady();
  if (!user) throw new Error("Please sign in again to update your profile.");
  const ref = doc(db, "students", user.uid);
  const existingSnap = await getDoc(ref).catch(() => null);
  const patch = stripUndefined({
    name: payload.name.trim().slice(0, 120),
    email: payload.email?.trim() ? payload.email.trim().slice(0, 120) : undefined,
    className: (payload.className?.trim() || "12th Standard").slice(0, 150),
    examTarget: normalizeExam(payload.examTarget),
    updatedAt: Date.now(),
  });
  try {
    if (existingSnap && existingSnap.exists()) {
      await updateDoc(ref, patch);
    } else {
      const fresh = buildNewStudentFromUser(user, patch);
      await setDoc(
        ref,
        stripUndefined({
          ...fresh,
          id: user.uid,
          ownerUid: user.uid,
          updatedAt: Date.now(),
        })
      );
    }
    return await ensureStudentDocInFirestore(user);
  } catch (err: any) {
    if (isPermissionError(err)) {
      handleFirestoreError(err, OperationType.UPDATE, `students/${user.uid}`);
    }
    throw err;
  }
}

export async function fbChangePassword(currentPassword: string, newPassword: string): Promise<void> {
  const user = await waitForAuthReady();
  if (!user || !user.email) throw new Error("Please sign in again.");
  const isGoogleOnly =
    user.providerData.some((p) => p.providerId === "google.com") &&
    !user.providerData.some((p) => p.providerId === "password");
  if (isGoogleOnly) {
    throw new Error("You signed in with Google. Change your password from your Google Account settings.");
  }
  if (newPassword.trim().length < 6) {
    throw new Error("New password must be at least 6 characters long.");
  }
  try {
    const cred = EmailAuthProvider.credential(user.email, currentPassword);
    await reauthenticateWithCredential(user, cred);
    await updatePassword(user, newPassword.trim());
  } catch (err: any) {
    throw new Error(cleanFirestoreError(err));
  }
}

export async function fbDeleteSelfAccount(password: string): Promise<void> {
  const user = await waitForAuthReady();
  if (!user) throw new Error("Please sign in first.");
  const hasPassword = user.providerData.some((p) => p.providerId === "password");
  try {
    if (hasPassword && user.email) {
      const cred = EmailAuthProvider.credential(user.email, password);
      await reauthenticateWithCredential(user, cred);
    }
    await deleteDoc(doc(db, "students", user.uid)).catch(() => {});
    await deleteUser(user);
  } catch (err: any) {
    throw new Error(cleanFirestoreError(err));
  }
}

export async function fbGetAdminCourses(): Promise<Course[]> {
  await waitForAuthReady();
  const snap = await getDocs(query(collection(db, "courses"), limit(100)));
  return snap.docs.map((d) => ({ ...(d.data() as Course), id: d.id }));
}

export async function fbGetAdminMockTests(): Promise<PlatformMockTest[]> {
  await waitForAuthReady();
  const snap = await getDocs(query(collection(db, "mock_tests"), limit(100)));
  return snap.docs.map((d) => ({ ...(d.data() as PlatformMockTest), id: d.id }));
}

export async function fbSaveStudentAdmin(
  student: Partial<PlatformStudent> & { password?: string }
): Promise<PlatformStudent[]> {
  await requireVerifiedAdmin();
  const digits = String(student.mobile || "").replace(/\D/g, "").slice(-10);
  const { password, ...rest } = student;

  let targetId = student.id ? sanitizeDocId(student.id) : "";

  // If Admin is adding a new student with a password, provision Firebase Auth credentials
  // using an isolated secondary app instance so the Admin stays signed in.
  if (!targetId && password && password.trim().length >= 6 && digits.length === 10) {
    const workerApp =
      getApps().find((a) => a.name === "mm_admin_worker") ||
      initializeApp(firebaseConfig, "mm_admin_worker");
    const workerAuth = getAuth(workerApp);
    try {
      const cred = await createUserWithEmailAndPassword(
        workerAuth,
        mobileToAuthEmail(digits),
        password.trim()
      );
      targetId = sanitizeDocId(cred.user.uid);
    } catch (authErr: any) {
      const code = String(authErr?.code || "").toLowerCase();
      if (!code.includes("email-already-in-use")) {
        throw new Error(cleanFirestoreError(authErr));
      }
    } finally {
      await fbSignOut(workerAuth).catch(() => {});
    }
  }

  const id = targetId || makeId("student");
  const saved = stripUndefined({
    ...rest,
    id,
    ownerUid: (rest as any).ownerUid || (targetId ? id : undefined),
    name: String(rest.name || "Student").trim().slice(0, 120) || "Student",
    mobile: digits,
    email: rest.email?.trim() ? rest.email.trim().slice(0, 120) : undefined,
    className: rest.className?.trim() ? rest.className.trim().slice(0, 150) : undefined,
    role: "student" as const,
    examTarget: normalizeExam(rest.examTarget),
    isActive: rest.isActive !== false,
    isApproved: Boolean(rest.isApproved),
    paymentStatus: rest.isApproved ? ("paid" as const) : rest.paymentStatus || ("unpaid" as const),
    registeredAt: rest.registeredAt || Date.now(),
    updatedAt: Date.now(),
  });
  await setDoc(doc(db, "students", id), saved, { merge: true });
  return fbGetAllStudents();
}

export async function fbToggleStudentActive(id: string, isActive: boolean): Promise<PlatformStudent> {
  await requireVerifiedAdmin();
  const ref = doc(db, "students", sanitizeDocId(id));
  await updateDoc(ref, { isActive, updatedAt: Date.now() });
  const snap = await getDoc(ref);
  return { ...(snap.data() as PlatformStudent), id: snap.id };
}

export async function fbDeleteStudentAdmin(id: string): Promise<void> {
  await requireVerifiedAdmin();
  await deleteDoc(doc(db, "students", sanitizeDocId(id)));
}

export async function fbDeleteEnrollment(id: string): Promise<void> {
  await requireVerifiedAdmin();
  await deleteDoc(doc(db, "enrollments", sanitizeDocId(id)));
}

export async function fbSubmitPaymentUtr(utr: string, amount: number): Promise<void> {
  const user = await waitForAuthReady();
  if (!user) throw new Error("Please sign in first.");
  const ref = doc(db, "students", user.uid);
  const existingSnap = await getDoc(ref).catch(() => null);
  try {
    if (existingSnap && existingSnap.exists()) {
      await updateDoc(ref, {
        paymentUtr: utr.trim().slice(0, 64),
        paymentStatus: "pending_verification",
        paymentAmount: Number(amount) || 0,
        paymentSubmittedAt: Date.now(),
        updatedAt: Date.now(),
      });
      return;
    }
    const base = buildNewStudentFromUser(user);
    await setDoc(
      ref,
      stripUndefined({
        ...base,
        id: user.uid,
        ownerUid: user.uid,
        paymentUtr: utr.trim().slice(0, 64),
        paymentStatus: "pending_verification",
        paymentAmount: Number(amount) || 0,
        paymentSubmittedAt: Date.now(),
        updatedAt: Date.now(),
      })
    );
  } catch (err: any) {
    if (isPermissionError(err)) {
      handleFirestoreError(err, OperationType.WRITE, `students/${user.uid}`);
    }
    throw err;
  }
}

export async function fbToggleStudentApproved(
  id: string,
  isApproved: boolean
): Promise<PlatformStudent> {
  await requireVerifiedAdmin();
  const ref = doc(db, "students", sanitizeDocId(id));
  await updateDoc(ref, {
    isApproved,
    paymentStatus: isApproved ? "paid" : "unpaid",
    approvedAt: isApproved ? Date.now() : null,
    updatedAt: Date.now(),
  });
  const snap = await getDoc(ref);
  return { ...(snap.data() as PlatformStudent), id: snap.id };
}
