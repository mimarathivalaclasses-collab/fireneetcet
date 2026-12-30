import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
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
import { db, auth } from "../services/firebase";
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
import { DEFAULT_COURSES } from "./data/catalogBridge";

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export const ADMIN_EMAIL = "mimarathivalaclasses@gmail.com";

export function isFirebaseAdminUser(user: User | null): boolean {
  if (!user || !user.email) return false;
  return user.email.trim().toLowerCase() === ADMIN_EMAIL && user.emailVerified !== false;
}

export function mobileToAuthEmail(mobile: string): string {
  const digits = String(mobile || "").replace(/\D/g, "").slice(-10);
  return `student.${digits}@mimarathiwalas.app`;
}

export function cleanFirestoreError(err: any): string {
  const code = String(err?.code || "").toLowerCase();
  const msg = String(err?.message || "");
  if (code.includes("auth/operation-not-allowed")) {
    return "Firebase Authentication sign-in method is not enabled yet. In Firebase Console -> Authentication -> Sign-in method, enable Email/Password and Google.";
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
  if (code.includes("permission-denied") || msg.toLowerCase().includes("insufficient permissions")) {
    return "Firestore Security Rules blocked access (permission-denied). Paste the updated firestore.rules in Firebase Console -> Firestore Database -> Rules and click Publish.";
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

export function subscribeFirebaseAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function firebaseSignOut(): Promise<void> {
  await fbSignOut(auth);
}

export async function firebaseAdminGoogleSignIn(): Promise<PlatformAdmin> {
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
}

export async function firebaseAdminEmailSignIn(
  emailInput: string,
  password: string
): Promise<PlatformAdmin> {
  const email = emailInput.trim().toLowerCase();
  if (email !== ADMIN_EMAIL) {
    throw new Error(`Only the owner email (${ADMIN_EMAIL}) has Admin access.`);
  }
  try {
    const cred = await signInWithEmailAndPassword(auth, email, password);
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
}

export async function firebaseStudentGoogleSignIn(): Promise<PlatformStudent> {
  try {
    const cred = await signInWithPopup(auth, googleProvider);
    const uid = cred.user.uid;
    const ref = doc(db, "students", uid);
    try {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data() as PlatformStudent;
        return { ...data, id: uid };
      }
    } catch {}
    const student: PlatformStudent = {
      id: uid,
      name: cred.user.displayName || "Student",
      mobile: "0000000000",
      email: cred.user.email || undefined,
      role: "student",
      examTarget: "MHT-CET",
      className: "12th Standard",
      isActive: true,
      isApproved: false,
      paymentStatus: "unpaid",
      registeredAt: Date.now(),
      lastLoginAt: Date.now(),
      consentAcceptedAt: Date.now(),
      privacyPolicyVersion: "2026-12-v1",
    };
    try {
      await setDoc(ref, stripUndefined({ ...student, ownerUid: uid, updatedAt: Date.now() }), {
        merge: true,
      });
    } catch {}
    return student;
  } catch (err: any) {
    throw new Error(cleanFirestoreError(err));
  }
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
  try {
    const cred = await createUserWithEmailAndPassword(auth, authEmail, payload.password.trim());
    const uid = cred.user.uid;
    const student: PlatformStudent = {
      id: uid,
      name: payload.name.trim(),
      mobile: digits,
      email: payload.email?.trim() || undefined,
      role: "student",
      examTarget: normalizeExam(payload.examTarget),
      className: payload.className?.trim() || "12th Standard",
      isActive: true,
      isApproved: false,
      paymentStatus: "unpaid",
      registeredAt: Date.now(),
      lastLoginAt: Date.now(),
      consentAcceptedAt: Date.now(),
      parentalConsent: Boolean(payload.parentalConsent),
      privacyPolicyVersion: "2026-12-v1",
    };
    await setDoc(doc(db, "students", uid), stripUndefined({ ...student, ownerUid: uid, updatedAt: Date.now() }));
    return student;
  } catch (err: any) {
    throw new Error(cleanFirestoreError(err));
  }
}

export async function firebaseStudentLogin(
  identifier: string,
  password: string
): Promise<PlatformStudent> {
  const raw = identifier.trim();
  const authEmail = raw.includes("@") ? raw.toLowerCase() : mobileToAuthEmail(raw);
  try {
    const cred = await signInWithEmailAndPassword(auth, authEmail, password.trim());
    const uid = cred.user.uid;
    let student: PlatformStudent = {
      id: uid,
      name: cred.user.displayName || "Student",
      mobile: raw.includes("@") ? "0000000000" : raw.replace(/\D/g, "").slice(-10),
      email: raw.includes("@") ? raw.toLowerCase() : undefined,
      role: "student",
      examTarget: "MHT-CET",
      className: "12th Standard",
      isActive: true,
      isApproved: true,
      registeredAt: Date.now(),
      lastLoginAt: Date.now(),
    };
    try {
      const snap = await getDoc(doc(db, "students", uid));
      if (snap.exists()) {
        student = { ...(snap.data() as PlatformStudent), id: uid };
      }
      if (student.isActive === false) {
        await fbSignOut(auth);
        throw new Error("Your account is deactivated. Please contact Mi Marathiwala Classes.");
      }
      await updateDoc(doc(db, "students", uid), { lastLoginAt: Date.now(), updatedAt: Date.now() }).catch(() => {});
    } catch (inner: any) {
      if (inner?.message?.includes("deactivated")) throw inner;
    }
    return student;
  } catch (err: any) {
    throw new Error(cleanFirestoreError(err));
  }
}

export async function firebaseLoadStudentProfile(user: User): Promise<PlatformStudent> {
  try {
    const snap = await getDoc(doc(db, "students", user.uid));
    if (snap.exists()) {
      return { ...(snap.data() as PlatformStudent), id: user.uid };
    }
  } catch {}
  return {
    id: user.uid,
    name: user.displayName || "Student",
    mobile: (user.email || "").startsWith("student.")
      ? (user.email || "").replace(/\D/g, "").slice(-10)
      : "0000000000",
    email: (user.email || "").includes("@mimarathiwalas.app") ? undefined : user.email || undefined,
    role: "student",
    examTarget: "MHT-CET",
    className: "12th Standard",
    isActive: true,
    isApproved: true,
    registeredAt: Date.now(),
  };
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
  try {
    await setDoc(doc(db, "password_resets", makeId("pwr")), {
      mobile: digits,
      note: note || "",
      status: "pending",
      requestedAt: Date.now(),
    });
  } catch {}
  return "Password reset request recorded. Contact +91 93072 20454 if you registered with a mobile number only.";
}

// =====================================================================
// FIRESTORE PUBLIC & STUDENT DATA HELPERS
// =====================================================================

export async function fbGetPublicCatalog(): Promise<Partial<PublicCatalog> | null> {
  try {
    const [coursesSnap, testsSnap, notesSnap, annSnap, attSnap] = await Promise.all([
      getDocs(query(collection(db, "courses"), limit(100))),
      getDocs(query(collection(db, "mock_tests"), limit(100))),
      getDocs(query(collection(db, "notes"), limit(100))),
      getDocs(query(collection(db, "announcements"), orderBy("createdAt", "desc"), limit(15))).catch(
        () => getDocs(query(collection(db, "announcements"), limit(15)))
      ),
      getDocs(query(collection(db, "test_attempts"), where("status", "==", "submitted"), limit(30))).catch(
        () => null
      ),
    ]);
    const fetchedCourses = coursesSnap.docs
      .map((d) => ({ ...(d.data() as Course), id: d.id }))
      .filter((c) => c.isPublished !== false);
    const courses = fetchedCourses.length > 0 ? fetchedCourses : DEFAULT_COURSES;
    const mockTests = testsSnap.docs
      .map((d) => ({ ...(d.data() as PlatformMockTest), id: d.id }))
      .filter((t) => t.isPublished !== false);
    const notes = notesSnap.docs.map((d) => {
      const data = d.data() as StudyNote;
      const { pdfDataUrl: _omit, ...meta } = data;
      return { ...meta, id: d.id };
    });
    const announcements = annSnap.docs
      .map((d) => ({ ...(d.data() as Announcement), id: d.id }))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const leaderboard = attSnap
      ? attSnap.docs
          .map((d) => d.data() as TestAttempt)
          .sort((a, b) => (b.accuracy || 0) - (a.accuracy || 0))
          .slice(0, 12)
          .map((a) => ({
            name: a.studentName || "Student",
            exam: a.exam || "MHT-CET",
            testTitle: a.testTitle || "Mock Test",
            score: a.score || 0,
            totalMarks: a.totalMarks || 0,
            accuracy: a.accuracy || 0,
            submittedAt: a.submittedAt || a.updatedAt || Date.now(),
          }))
      : [];
    return {
      courses,
      mockTests,
      notes,
      announcements,
      leaderboard,
      stats: {
        totalStudents: 0,
        totalCourses: courses.length,
        totalMockTests: mockTests.length,
        totalNotes: notes.length,
      },
    };
  } catch {
    return null;
  }
}

export async function fbSaveAttempt(attempt: TestAttempt): Promise<boolean> {
  const user = auth.currentUser;
  if (!user) return false;
  try {
    await setDoc(
      doc(db, "test_attempts", attempt.id),
      stripUndefined({
        ...attempt,
        studentId: user.uid,
        ownerUid: user.uid,
        updatedAt: Date.now(),
      }),
      { merge: true }
    );
    return true;
  } catch {
    return false;
  }
}

export async function fbGetMyAttempts(): Promise<TestAttempt[] | null> {
  const user = auth.currentUser;
  if (!user) return null;
  try {
    const q = isFirebaseAdminUser(user)
      ? collection(db, "test_attempts")
      : query(collection(db, "test_attempts"), where("ownerUid", "==", user.uid));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ ...(d.data() as TestAttempt), id: d.id }))
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  } catch {
    return null;
  }
}

export async function fbEnrollCourse(courseId: string, studentMobile?: string): Promise<Enrollment | null> {
  const user = auth.currentUser;
  if (!user) return null;
  const id = `${user.uid}_${courseId}`;
  const enrollment: Enrollment = {
    id,
    studentId: user.uid,
    studentMobile,
    courseId,
    enrolledAt: Date.now(),
    status: "active",
    progressPercent: 0,
  };
  await setDoc(doc(db, "enrollments", id), stripUndefined({ ...enrollment, ownerUid: user.uid }), {
    merge: true,
  });
  return enrollment;
}

export async function fbGetEnrollments(): Promise<Enrollment[] | null> {
  const user = auth.currentUser;
  if (!user) return null;
  try {
    const q = isFirebaseAdminUser(user)
      ? collection(db, "enrollments")
      : query(collection(db, "enrollments"), where("ownerUid", "==", user.uid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Enrollment), id: d.id }));
  } catch {
    return null;
  }
}

export async function fbToggleBookmark(item: {
  itemId: string;
  itemType: "note" | "question";
  title: string;
  meta: string;
}): Promise<boolean> {
  const user = auth.currentUser;
  if (!user) throw new Error("Please sign in first.");
  const id = `${user.uid}_${item.itemType}_${item.itemId}`;
  const ref = doc(db, "bookmarks", id);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    await deleteDoc(ref);
    return false;
  }
  await setDoc(ref, {
    id,
    ownerUid: user.uid,
    userId: user.uid,
    ...item,
    createdAt: Date.now(),
  });
  return true;
}

export async function fbGetBookmarks() {
  const user = auth.currentUser;
  if (!user) return null;
  try {
    const snap = await getDocs(query(collection(db, "bookmarks"), where("ownerUid", "==", user.uid)));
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
  } catch {
    return null;
  }
}

// Admin Firestore helpers
export async function fbGetAllStudents(): Promise<PlatformStudent[]> {
  const snap = await getDocs(query(collection(db, "students"), limit(500)));
  return snap.docs
    .map((d) => ({ ...(d.data() as PlatformStudent), id: d.id }))
    .sort((a, b) => (b.registeredAt || 0) - (a.registeredAt || 0));
}

export async function fbGetAdminAnalytics(): Promise<AdminAnalyticsOverview> {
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
  const id = course.id || makeId("course");
  const saved = stripUndefined({ ...course, id, updatedAt: Date.now() });
  await setDoc(doc(db, "courses", id), saved, { merge: true });
  return saved;
}

export async function fbDeleteCourse(id: string): Promise<void> {
  await deleteDoc(doc(db, "courses", id));
}

export async function fbSaveMockTest(test: PlatformMockTest): Promise<PlatformMockTest> {
  const id = test.id || makeId("test");
  const saved = stripUndefined({ ...test, id, updatedAt: Date.now() });
  await setDoc(doc(db, "mock_tests", id), saved, { merge: true });
  return saved;
}

export async function fbDeleteMockTest(id: string): Promise<void> {
  await deleteDoc(doc(db, "mock_tests", id));
}

export async function fbAddQuestion(q: Partial<PlatformQuestion>): Promise<PlatformQuestion> {
  const id = makeId("q");
  const saved: PlatformQuestion = stripUndefined({
    id,
    testId: q.testId,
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
  const snap = await getDocs(query(collection(db, "questions"), where("testId", "==", testId)));
  return snap.docs.map((d) => ({ ...(d.data() as PlatformQuestion), id: d.id }));
}

export async function fbDeleteQuestion(id: string): Promise<void> {
  await deleteDoc(doc(db, "questions", id));
}

export async function fbSaveNote(note: Partial<StudyNote>): Promise<StudyNote> {
  const id = note.id || makeId("note");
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
  await deleteDoc(doc(db, "notes", id));
}

export async function fbCreateAnnouncement(payload: {
  title: string;
  message: string;
  audience: string;
}): Promise<Announcement> {
  const id = makeId("ann");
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
  await deleteDoc(doc(db, "announcements", id));
}

export async function fbGetPasswordResets(): Promise<PasswordResetRequest[]> {
  try {
    const snap = await getDocs(collection(db, "password_resets"));
    return snap.docs
      .map((d) => ({ ...(d.data() as PasswordResetRequest), id: d.id }))
      .sort((a, b) => (b.requestedAt || 0) - (a.requestedAt || 0));
  } catch {
    return [];
  }
}

export async function fbResolvePasswordReset(id: string): Promise<void> {
  await updateDoc(doc(db, "password_resets", id), { status: "resolved", resolvedAt: Date.now() });
}

export async function fbGetNoteById(noteId: string): Promise<StudyNote | null> {
  try {
    const snap = await getDoc(doc(db, "notes", noteId));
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
  const user = auth.currentUser;
  if (!user) throw new Error("Please sign in again to update your profile.");
  const ref = doc(db, "students", user.uid);
  const patch = stripUndefined({
    name: payload.name.trim(),
    email: payload.email?.trim() || undefined,
    className: payload.className?.trim() || "12th Standard",
    examTarget: normalizeExam(payload.examTarget),
    updatedAt: Date.now(),
  });
  await setDoc(ref, stripUndefined({ ...patch, id: user.uid, ownerUid: user.uid }), { merge: true });
  return firebaseLoadStudentProfile(user);
}

export async function fbChangePassword(currentPassword: string, newPassword: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.email) throw new Error("Please sign in again.");
  const isGoogleOnly = user.providerData.some((p) => p.providerId === "google.com") &&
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
  const user = auth.currentUser;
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

const DEFAULT_SEED_COURSES: Course[] = [
  {
    id: "course_mhtcet_pcm",
    title: "MHT-CET PCM Complete Batch",
    examCategory: "MHT-CET",
    batchName: "Target Engineering 2026",
    description:
      "Structured Physics, Chemistry, and Mathematics preparation tailored to the Maharashtra CET Cell syllabus with chapter-wise notes, daily MCQs, and full-length mock tests.",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    fee: 29,
    durationLabel: "Full Academic Year",
    totalLessons: 96,
    totalTests: 25,
    instructor: "Mi Marathiwala Faculty",
    isPublished: true,
    createdAt: 1796020991619,
  },
  {
    id: "course_mhtcet_pcb",
    title: "MHT-CET PCB Pharmacy & Agri Batch",
    examCategory: "MHT-CET",
    batchName: "Target Pharmacy 2026",
    description:
      "Complete Physics, Chemistry, and Biology coverage for Pharmacy and Agriculture entrance aspirants with rapid revision sheets and high-yield PYQs.",
    subjects: ["Physics", "Chemistry", "Biology"],
    fee: 29,
    durationLabel: "Full Academic Year",
    totalLessons: 92,
    totalTests: 22,
    instructor: "Mi Marathiwala Faculty",
    isPublished: true,
    createdAt: 1796193791619,
  },
  {
    id: "course_neet_ug",
    title: "NEET UG Medical Foundation & Test Series",
    examCategory: "NEET",
    batchName: "MBBS Target Batch",
    description:
      "NCERT-aligned Biology, Physics, and Chemistry preparation featuring 180-question full mocks, accuracy tracking, and step-by-step error analysis.",
    subjects: ["Biology", "Physics", "Chemistry"],
    fee: 49,
    durationLabel: "Full Academic Year",
    totalLessons: 110,
    totalTests: 20,
    instructor: "Mi Marathiwala Faculty",
    isPublished: true,
    createdAt: 1796452991619,
  },
  {
    id: "course_jee_main",
    title: "JEE Main Concept & Speed Program",
    examCategory: "JEE",
    batchName: "NIT / IIIT Target Batch",
    description:
      "Deep conceptual clarity and numerical problem-solving drills for JEE Main Physics, Chemistry, and Mathematics with timed mock practice.",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    fee: 49,
    durationLabel: "Full Academic Year",
    totalLessons: 105,
    totalTests: 18,
    instructor: "Mi Marathiwala Faculty",
    isPublished: true,
    createdAt: 1796884991619,
  },
  {
    id: "course_11_12_boards",
    title: "11th & 12th Standard Science Mastery",
    examCategory: "12th",
    batchName: "HSC Board + CET Bridge",
    description:
      "Board-aligned theory chapters, formula booklets, solved examples, and conceptual checkpoints bridging 11th and 12th Standard smoothly.",
    subjects: ["Physics", "Chemistry", "Mathematics", "Biology"],
    fee: 29,
    durationLabel: "Annual Access",
    totalLessons: 88,
    totalTests: 16,
    instructor: "Mi Marathiwala Faculty",
    isPublished: true,
    createdAt: 1797403391619,
  },
];

let courseSeedAttempted = false;

export async function fbGetAdminCourses(): Promise<Course[]> {
  const snap = await getDocs(query(collection(db, "courses"), limit(100)));
  if (snap.empty && !courseSeedAttempted && isFirebaseAdminUser(auth.currentUser)) {
    courseSeedAttempted = true;
    try {
      await Promise.all(DEFAULT_SEED_COURSES.map((c) => setDoc(doc(db, "courses", c.id), c, { merge: true })));
      return DEFAULT_SEED_COURSES;
    } catch {}
  }
  return snap.docs.map((d) => ({ ...(d.data() as Course), id: d.id }));
}

export async function fbGetAdminMockTests(): Promise<PlatformMockTest[]> {
  const snap = await getDocs(query(collection(db, "mock_tests"), limit(100)));
  return snap.docs.map((d) => ({ ...(d.data() as PlatformMockTest), id: d.id }));
}

export async function fbSaveStudentAdmin(
  student: Partial<PlatformStudent> & { password?: string }
): Promise<PlatformStudent[]> {
  const id = student.id || makeId("student");
  const { password: _omit, ...rest } = student;
  const saved = stripUndefined({
    ...rest,
    id,
    name: String(rest.name || "Student").trim(),
    mobile: String(rest.mobile || "").replace(/\D/g, "").slice(-10),
    role: "student" as const,
    examTarget: normalizeExam(rest.examTarget),
    isActive: rest.isActive !== false,
    isApproved: Boolean(rest.isApproved),
    registeredAt: rest.registeredAt || Date.now(),
    updatedAt: Date.now(),
  });
  await setDoc(doc(db, "students", id), saved, { merge: true });
  return fbGetAllStudents();
}

export async function fbToggleStudentActive(id: string, isActive: boolean): Promise<PlatformStudent> {
  const ref = doc(db, "students", id);
  await updateDoc(ref, { isActive, updatedAt: Date.now() });
  const snap = await getDoc(ref);
  return { ...(snap.data() as PlatformStudent), id };
}

export async function fbDeleteStudentAdmin(id: string): Promise<void> {
  await deleteDoc(doc(db, "students", id));
}

export async function fbDeleteEnrollment(id: string): Promise<void> {
  await deleteDoc(doc(db, "enrollments", id));
}

export async function fbSubmitPaymentUtr(utr: string, amount: number): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error("Please sign in first.");
  const ref = doc(db, "students", user.uid);
  const existingSnap = await getDoc(ref).catch(() => null);
  if (existingSnap && existingSnap.exists()) {
    await updateDoc(ref, {
      paymentUtr: utr.trim(),
      paymentStatus: "pending_verification",
      paymentAmount: amount,
      paymentSubmittedAt: Date.now(),
      updatedAt: Date.now(),
    });
    return;
  }
  await setDoc(
    ref,
    stripUndefined({
      id: user.uid,
      ownerUid: user.uid,
      name: user.displayName || "Student",
      mobile: (user.email || "").startsWith("student.")
        ? (user.email || "").replace(/\D/g, "").slice(-10)
        : "0000000000",
      email: (user.email || "").includes("@mimarathiwalas.app") ? undefined : user.email || undefined,
      role: "student",
      examTarget: "MHT-CET",
      className: "12th Standard",
      isActive: true,
      isApproved: false,
      paymentUtr: utr.trim(),
      paymentStatus: "pending_verification",
      paymentAmount: amount,
      paymentSubmittedAt: Date.now(),
      registeredAt: Date.now(),
      updatedAt: Date.now(),
    }),
    { merge: true }
  );
}

export async function fbToggleStudentApproved(
  id: string,
  isApproved: boolean
): Promise<PlatformStudent> {
  const ref = doc(db, "students", id);
  await updateDoc(ref, {
    isApproved,
    paymentStatus: isApproved ? "paid" : "unpaid",
    approvedAt: isApproved ? Date.now() : null,
    updatedAt: Date.now(),
  });
  const snap = await getDoc(ref);
  return { ...(snap.data() as PlatformStudent), id };
}

