import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Bell,
  CheckCircle2,
  ClipboardList,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  UserCheck,
  UserX,
  Users,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AdminAnalyticsOverview,
  AdminTab,
  Announcement,
  Course,
  Enrollment,
  ExamCategory,
  PasswordResetRequest,
  PlatformAdmin,
  PlatformMockTest,
  PlatformQuestion,
  PlatformStudent,
  StudyNote,
  SubjectName,
  TestCategory,
} from "../types";
import { getAdminToken, platformApi } from "../api";
import { EXAM_LIST, SUBJECT_LIST } from "../data/catalogBridge";
import { BrandMark } from "./BrandMark";

interface AdminDashboardProps {
  admin: PlatformAdmin;
  onLogout: () => void;
  onGoHome: () => void;
  onCatalogChanged: () => void;
}

const NAV_ITEMS: Array<{
  key: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "students", label: "Students", icon: Users },
  { key: "courses", label: "Courses", icon: GraduationCap },
  { key: "mock_tests", label: "Mock Tests", icon: ClipboardList },
  { key: "notes", label: "Notes Library", icon: FileText },
  { key: "announcements", label: "Announcements", icon: Bell },
  { key: "analytics", label: "Analytics", icon: BarChart3 },
];

const TEST_TYPES: TestCategory[] = [
  "Full-Length",
  "Subject-wise",
  "Chapter-wise",
  "Previous Year",
];

function formatDate(ts?: number): string {
  if (!ts) return "—";
  try {
    return new Date(ts).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

function csvCell(v: unknown): string {
  const raw = String(v ?? "");
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  admin,
  onLogout,
  onGoHome,
  onCatalogChanged,
}) => {
  const [tab, setTab] = useState<AdminTab>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [showChangeAdminPw, setShowChangeAdminPw] = useState(false);
  const [adminCurrPw, setAdminCurrPw] = useState("");
  const [adminNewPw, setAdminNewPw] = useState("");
  const [adminConfirmPw, setAdminConfirmPw] = useState("");

  // Core datasets
  const [analytics, setAnalytics] = useState<AdminAnalyticsOverview | null>(null);
  const [students, setStudents] = useState<PlatformStudent[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [mockTests, setMockTests] = useState<PlatformMockTest[]>([]);
  const [notes, setNotes] = useState<StudyNote[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [passwordResets, setPasswordResets] = useState<PasswordResetRequest[]>([]);

  // Inline confirm delete state
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  // Students state
  const [studentSearch, setStudentSearch] = useState("");
  const [studentFilter, setStudentFilter] = useState<"all" | "pending" | "approved" | "inactive">("all");
  const [showStudentForm, setShowStudentForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState<PlatformStudent | null>(null);
  const [stForm, setStForm] = useState({
    name: "",
    mobile: "",
    email: "",
    examTarget: "MHT-CET" as ExamCategory,
    className: "12th Standard",
    batchName: "Regular Batch",
    password: "",
  });
  const [resetTargetId, setResetTargetId] = useState<string | null>(null);
  const [resetNewPassword, setResetNewPassword] = useState("");
  const [enrollTargetId, setEnrollTargetId] = useState<string | null>(null);
  const [enrollCourseId, setEnrollCourseId] = useState("");

  // Course form state
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [cForm, setCForm] = useState({
    title: "",
    examCategory: "MHT-CET" as ExamCategory,
    batchName: "2026 Target Batch",
    description: "",
    subjects: ["Physics", "Chemistry", "Mathematics"] as SubjectName[],
    fee: 0,
    durationLabel: "Full Academic Year",
    totalLessons: 60,
    totalTests: 20,
    instructor: "Mi Marathiwala Faculty",
    isPublished: true,
  });

  // Mock test form & question builder
  const [showTestForm, setShowTestForm] = useState(false);
  const [editingTest, setEditingTest] = useState<PlatformMockTest | null>(null);
  const [tForm, setTForm] = useState({
    title: "",
    exam: "MHT-CET" as ExamCategory,
    testType: "Full-Length" as TestCategory,
    subjects: ["Physics", "Chemistry"] as SubjectName[],
    chapter: "",
    courseId: "",
    durationMinutes: 90,
    totalMarks: 100,
    positiveMarks: 4,
    negativeMarks: 1,
    description: "",
    isPublished: true,
  });
  const [selectedTestForQ, setSelectedTestForQ] = useState<PlatformMockTest | null>(null);
  const [testQuestions, setTestQuestions] = useState<PlatformQuestion[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [qForm, setQForm] = useState({
    subject: "Physics" as SubjectName,
    chapter: "General",
    difficulty: "Medium" as "Easy" | "Medium" | "Hard",
    questionText: "",
    optA: "",
    optB: "",
    optC: "",
    optD: "",
    correctOption: 0,
    explanation: "",
    formula: "",
    marks: 4,
    negativeMarks: 1,
  });

  // Notes form
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [editingNote, setEditingNote] = useState<StudyNote | null>(null);
  const [nForm, setNForm] = useState({
    title: "",
    subject: "Physics" as SubjectName,
    chapter: "",
    examCategory: "MHT-CET" as ExamCategory,
    courseId: "",
    description: "",
    pdfUrl: "",
    pdfDataUrl: "",
    fileName: "",
    allowDownload: true,
  });

  // Announcements form
  const [annForm, setAnnForm] = useState({
    title: "",
    message: "",
    audience: "all" as "all" | ExamCategory,
  });

  const notify = (type: "ok" | "err", text: string) => {
    setBanner({ type, text });
    window.setTimeout(() => {
      setBanner((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [
        analyticsRes,
        studentsRes,
        coursesRes,
        enrollRes,
        testsRes,
        catalogRes,
        resetsRes,
      ] = await Promise.all([
        platformApi.getAdminAnalytics(),
        platformApi.getAdminStudents(),
        platformApi.getAdminCourses(),
        platformApi.getEnrollments(),
        platformApi.getAdminMockTests(),
        platformApi.getPublicCatalog(),
        platformApi.getPasswordResets(),
      ]);
      setAnalytics(analyticsRes.analytics);
      setStudents(studentsRes.students || []);
      setCourses(coursesRes.courses || []);
      setEnrollments(enrollRes.enrollments || []);
      setMockTests(testsRes.mockTests || []);
      setNotes(catalogRes.notes || []);
      setAnnouncements(catalogRes.announcements || []);
      setPasswordResets(resetsRes.requests || []);
    } catch (err: any) {
      notify("err", err?.message || "Could not load admin dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const loadQuestionsForTest = async (test: PlatformMockTest) => {
    setSelectedTestForQ(test);
    setLoadingQuestions(true);
    try {
      const res = await platformApi.getMockTestQuestions(test.id);
      setTestQuestions(res.questions || []);
      setQForm((prev) => ({
        ...prev,
        subject: test.subjects?.[0] || "Physics",
        marks: test.positiveMarks || 4,
        negativeMarks: test.negativeMarks ?? 0,
      }));
    } catch (err: any) {
      notify("err", err?.message || "Failed to load questions.");
    } finally {
      setLoadingQuestions(false);
    }
  };

  const studentFilterCounts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let inactive = 0;
    for (const s of students) {
      if (s.isActive === false) inactive += 1;
      if (s.isApproved) approved += 1;
      if (s.paymentStatus === "pending_verification" || (!s.isApproved && s.paymentUtr)) {
        pending += 1;
      }
    }
    return { all: students.length, pending, approved, inactive };
  }, [students]);

  // Filtered students
  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    return students.filter((s) => {
      if (
        studentFilter === "pending" &&
        !(s.paymentStatus === "pending_verification" || (!s.isApproved && s.paymentUtr))
      ) {
        return false;
      }
      if (studentFilter === "approved" && !s.isApproved) return false;
      if (studentFilter === "inactive" && s.isActive !== false) return false;
      if (!q) return true;
      return `${s.name} ${s.mobile} ${s.email || ""} ${s.examTarget} ${s.batchName || ""} ${s.paymentUtr || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [students, studentSearch, studentFilter]);

  const pendingResets = useMemo(
    () => passwordResets.filter((r) => r.status === "pending"),
    [passwordResets]
  );

  // Enrollments count per student
  const studentEnrollmentMap = useMemo(() => {
    const map = new Map<string, Enrollment[]>();
    for (const e of enrollments) {
      const arr = map.get(e.studentId) || [];
      arr.push(e);
      map.set(e.studentId, arr);
      if (e.studentMobile) {
        const mArr = map.get(`mob_${e.studentMobile}`) || [];
        if (!mArr.some((x) => x.id === e.id)) {
          mArr.push(e);
          map.set(`mob_${e.studentMobile}`, mArr);
        }
      }
    }
    return map;
  }, [enrollments]);

  // -------------------------------------------------------
  // STUDENTS HANDLERS
  // -------------------------------------------------------
  const openAddStudent = () => {
    setEditingStudent(null);
    setStForm({
      name: "",
      mobile: "",
      email: "",
      examTarget: "MHT-CET",
      className: "12th Standard",
      batchName: "Regular Batch",
      password: "",
    });
    setShowStudentForm(true);
  };

  const openEditStudent = (s: PlatformStudent) => {
    setEditingStudent(s);
    setStForm({
      name: s.name,
      mobile: s.mobile,
      email: s.email || "",
      examTarget: s.examTarget || "MHT-CET",
      className: s.className || "12th Standard",
      batchName: s.batchName || "Regular Batch",
      password: "",
    });
    setShowStudentForm(true);
  };

  const submitStudentForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stForm.name.trim() || stForm.mobile.replace(/\D/g, "").length < 10) {
      notify("err", "Please enter a valid student name and 10-digit mobile number.");
      return;
    }
    if (!editingStudent && stForm.password.trim().length < 6) {
      notify("err", "Please set an initial password of at least 6 characters.");
      return;
    }
    setBusy(true);
    try {
      const payload: Partial<PlatformStudent> & { password?: string } = {
        ...(editingStudent ? { id: editingStudent.id } : {}),
        name: stForm.name.trim(),
        mobile: stForm.mobile.replace(/\D/g, "").slice(-10),
        email: stForm.email.trim() || undefined,
        examTarget: stForm.examTarget,
        className: stForm.className.trim(),
        batchName: stForm.batchName.trim(),
        isActive: editingStudent ? editingStudent.isActive !== false : true,
        isApproved: true,
      };
      if (stForm.password.trim().length >= 6) {
        payload.password = stForm.password.trim();
      }
      await platformApi.saveStudentAdmin(payload);
      setShowStudentForm(false);
      setEditingStudent(null);
      notify("ok", editingStudent ? "Student record updated." : "New student added.");
      await loadAll();
    } catch (err: any) {
      notify("err", err?.message || "Could not save student.");
    } finally {
      setBusy(false);
    }
  };

  const handleToggleStudentActive = async (s: PlatformStudent) => {
    setBusy(true);
    try {
      const next = s.isActive === false;
      await platformApi.toggleStudentActive(s.id, next);
      notify("ok", `${s.name} ${next ? "activated" : "deactivated"}.`);
      await loadAll();
    } catch (err: any) {
      notify("err", err?.message || "Could not update status.");
    } finally {
      setBusy(false);
    }
  };

  const handleToggleStudentApproved = async (s: PlatformStudent) => {
    setBusy(true);
    try {
      const next = s.isApproved !== true;
      await platformApi.toggleStudentApproved(s.id, next);
      notify("ok", `${s.name} marked ${next ? "Paid / Approved" : "Unpaid / Locked"}.`);
      await loadAll();
    } catch (err: any) {
      notify("err", err?.message || "Could not update approval status.");
    } finally {
      setBusy(false);
    }
  };

  const handleResetStudentPassword = async (id: string) => {
    if (resetNewPassword.trim().length < 6) {
      notify("err", "New password must be at least 6 characters.");
      return;
    }
    setBusy(true);
    try {
      await platformApi.resetStudentPasswordAdmin(id, resetNewPassword.trim());
      setResetTargetId(null);
      setResetNewPassword("");
      notify("ok", "Student password reset successfully.");
    } catch (err: any) {
      notify("err", err?.message || "Could not reset password.");
    } finally {
      setBusy(false);
    }
  };

  const handleAssignCourse = async (s: PlatformStudent) => {
    if (!enrollCourseId) {
      notify("err", "Select a course to assign.");
      return;
    }
    setBusy(true);
    try {
      await platformApi.enrollInCourse(enrollCourseId, s.id, s.mobile);
      setEnrollTargetId(null);
      setEnrollCourseId("");
      notify("ok", `Course assigned to ${s.name}.`);
      await loadAll();
    } catch (err: any) {
      notify("err", err?.message || "Could not assign course.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteStudent = async (s: PlatformStudent) => {
    setBusy(true);
    try {
      await platformApi.deleteStudentAdmin(s.id);
      setConfirmDeleteKey(null);
      notify("ok", `Deleted student ${s.name}.`);
      await loadAll();
    } catch (err: any) {
      notify("err", err?.message || "Could not delete student.");
    } finally {
      setBusy(false);
    }
  };

  const handleExportStudentsCsv = () => {
    const header = ["Name", "Mobile", "Email", "Exam Target", "Class", "Batch", "Status", "Registered"];
    const rows = students.map((s) => [
      s.name,
      s.mobile,
      s.email || "",
      s.examTarget,
      s.className || "",
      s.batchName || "",
      s.isActive === false ? "Inactive" : "Active",
      formatDate(s.registeredAt),
    ]);
    const csv = [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mimarathiwala-students-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleResolveReset = async (id: string) => {
    setBusy(true);
    try {
      await platformApi.resolvePasswordReset(id);
      notify("ok", "Password reset request marked resolved.");
      await loadAll();
    } catch (err: any) {
      notify("err", err?.message || "Failed to update request.");
    } finally {
      setBusy(false);
    }
  };

  // -------------------------------------------------------
  // COURSES HANDLERS
  // -------------------------------------------------------
  const toggleSubjectInList = (list: SubjectName[], subj: SubjectName): SubjectName[] => {
    if (list.includes(subj)) {
      return list.length > 1 ? list.filter((s) => s !== subj) : list;
    }
    return [...list, subj];
  };

  const openAddCourse = () => {
    setEditingCourse(null);
    setCForm({
      title: "",
      examCategory: "MHT-CET",
      batchName: "2026 Target Batch",
      description: "",
      subjects: ["Physics", "Chemistry", "Mathematics"],
      fee: 0,
      durationLabel: "Full Academic Year",
      totalLessons: 60,
      totalTests: 20,
      instructor: "Mi Marathiwala Faculty",
      isPublished: true,
    });
    setShowCourseForm(true);
  };

  const openEditCourse = (c: Course) => {
    setEditingCourse(c);
    setCForm({
      title: c.title,
      examCategory: c.examCategory,
      batchName: c.batchName,
      description: c.description,
      subjects: c.subjects?.length ? c.subjects : ["Physics", "Chemistry"],
      fee: c.fee || 0,
      durationLabel: c.durationLabel || "Full Academic Year",
      totalLessons: c.totalLessons || 0,
      totalTests: c.totalTests || 0,
      instructor: c.instructor || "Mi Marathiwala Faculty",
      isPublished: c.isPublished !== false,
    });
    setShowCourseForm(true);
  };

  const submitCourseForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cForm.title.trim()) {
      notify("err", "Course title is required.");
      return;
    }
    setBusy(true);
    try {
      if (editingCourse) {
        await platformApi.updateCourse(editingCourse.id, cForm);
        notify("ok", "Course updated.");
      } else {
        await platformApi.createCourse(cForm);
        notify("ok", "Course created.");
      }
      setShowCourseForm(false);
      setEditingCourse(null);
      await loadAll();
      onCatalogChanged();
    } catch (err: any) {
      notify("err", err?.message || "Failed to save course.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCourse = async (id: string) => {
    setBusy(true);
    try {
      await platformApi.deleteCourse(id);
      setConfirmDeleteKey(null);
      notify("ok", "Course removed.");
      await loadAll();
      onCatalogChanged();
    } catch (err: any) {
      notify("err", err?.message || "Failed to delete course.");
    } finally {
      setBusy(false);
    }
  };

  // -------------------------------------------------------
  // MOCK TESTS & QUESTIONS HANDLERS
  // -------------------------------------------------------
  const openAddTest = () => {
    setEditingTest(null);
    setTForm({
      title: "",
      exam: "MHT-CET",
      testType: "Full-Length",
      subjects: ["Physics", "Chemistry"],
      chapter: "",
      courseId: "",
      durationMinutes: 90,
      totalMarks: 100,
      positiveMarks: 4,
      negativeMarks: 1,
      description: "",
      isPublished: true,
    });
    setShowTestForm(true);
  };

  const openEditTest = (t: PlatformMockTest) => {
    setEditingTest(t);
    setTForm({
      title: t.title,
      exam: t.exam,
      testType: t.testType,
      subjects: t.subjects?.length ? t.subjects : ["Physics", "Chemistry"],
      chapter: t.chapter || "",
      courseId: t.courseId || "",
      durationMinutes: t.durationMinutes,
      totalMarks: t.totalMarks,
      positiveMarks: t.positiveMarks,
      negativeMarks: t.negativeMarks,
      description: t.description || "",
      isPublished: t.isPublished !== false,
    });
    setShowTestForm(true);
  };

  const submitTestForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tForm.title.trim()) {
      notify("err", "Mock test title is required.");
      return;
    }
    setBusy(true);
    try {
      if (editingTest) {
        await platformApi.updateMockTest(editingTest.id, tForm);
        notify("ok", "Mock test updated.");
      } else {
        const res = await platformApi.createMockTest(tForm);
        notify("ok", "Mock test created. Now add questions below.");
        if (res.mockTest) await loadQuestionsForTest(res.mockTest);
      }
      setShowTestForm(false);
      setEditingTest(null);
      await loadAll();
      onCatalogChanged();
    } catch (err: any) {
      notify("err", err?.message || "Could not save mock test.");
    } finally {
      setBusy(false);
    }
  };

  const handleToggleTestPublished = async (t: PlatformMockTest) => {
    setBusy(true);
    try {
      await platformApi.updateMockTest(t.id, { isPublished: !t.isPublished });
      notify("ok", `${t.title} ${!t.isPublished ? "published" : "unpublished"}.`);
      await loadAll();
      onCatalogChanged();
    } catch (err: any) {
      notify("err", err?.message || "Could not update publish status.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteTest = async (id: string) => {
    setBusy(true);
    try {
      await platformApi.deleteMockTest(id);
      setConfirmDeleteKey(null);
      if (selectedTestForQ?.id === id) {
        setSelectedTestForQ(null);
        setTestQuestions([]);
      }
      notify("ok", "Mock test deleted.");
      await loadAll();
      onCatalogChanged();
    } catch (err: any) {
      notify("err", err?.message || "Failed to delete mock test.");
    } finally {
      setBusy(false);
    }
  };

  const submitQuestionForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTestForQ) return;
    if (
      !qForm.questionText.trim() ||
      !qForm.optA.trim() ||
      !qForm.optB.trim() ||
      !qForm.optC.trim() ||
      !qForm.optD.trim()
    ) {
      notify("err", "Please enter question text and all 4 options.");
      return;
    }
    setBusy(true);
    try {
      await platformApi.addQuestionAdmin({
        testId: selectedTestForQ.id,
        exam: selectedTestForQ.exam,
        subject: qForm.subject,
        chapter: qForm.chapter.trim() || "General",
        difficulty: qForm.difficulty,
        questionText: qForm.questionText.trim(),
        options: [qForm.optA.trim(), qForm.optB.trim(), qForm.optC.trim(), qForm.optD.trim()],
        correctOption: qForm.correctOption,
        explanation: qForm.explanation.trim() || "Concept-based solution.",
        formula: qForm.formula.trim(),
        marks: qForm.marks,
        negativeMarks: qForm.negativeMarks,
      });
      setQForm((prev) => ({
        ...prev,
        questionText: "",
        optA: "",
        optB: "",
        optC: "",
        optD: "",
        explanation: "",
        formula: "",
      }));
      notify("ok", "Question added to test.");
      await loadQuestionsForTest(selectedTestForQ);
      await loadAll();
      onCatalogChanged();
    } catch (err: any) {
      notify("err", err?.message || "Failed to add question.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    if (!selectedTestForQ) return;
    setBusy(true);
    try {
      await platformApi.deleteQuestionAdmin(id);
      setConfirmDeleteKey(null);
      notify("ok", "Question deleted.");
      await loadQuestionsForTest(selectedTestForQ);
      await loadAll();
      onCatalogChanged();
    } catch (err: any) {
      notify("err", err?.message || "Failed to delete question.");
    } finally {
      setBusy(false);
    }
  };

  // -------------------------------------------------------
  // NOTES HANDLERS (with PDF File Upload)
  // -------------------------------------------------------
  const openAddNote = () => {
    setEditingNote(null);
    setNForm({
      title: "",
      subject: "Physics",
      chapter: "",
      examCategory: "MHT-CET",
      courseId: "",
      description: "",
      pdfUrl: "",
      pdfDataUrl: "",
      fileName: "",
      allowDownload: true,
    });
    setShowNoteForm(true);
  };

  const openEditNote = (n: StudyNote) => {
    setEditingNote(n);
    setNForm({
      title: n.title,
      subject: n.subject,
      chapter: n.chapter,
      examCategory: n.examCategory,
      courseId: n.courseId || "",
      description: n.description || "",
      pdfUrl: n.pdfUrl || "",
      pdfDataUrl: "",
      fileName: n.fileName || "",
      allowDownload: n.allowDownload !== false,
    });
    setShowNoteForm(true);
  };

  const handlePdfFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      notify("err", "Please select a valid PDF file (.pdf).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      notify("err", "PDF file must be under 5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (result.startsWith("data:application/pdf;base64,")) {
        setNForm((prev) => ({
          ...prev,
          pdfDataUrl: result,
          fileName: file.name,
        }));
        notify("ok", `PDF attached: ${file.name}`);
      } else {
        notify("err", "Could not read PDF file.");
      }
    };
    reader.readAsDataURL(file);
  };

  const submitNoteForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nForm.title.trim() || !nForm.chapter.trim()) {
      notify("err", "Note title and chapter name are required.");
      return;
    }
    setBusy(true);
    try {
      if (editingNote) {
        await platformApi.updateNoteAdmin(editingNote.id, {
          title: nForm.title.trim(),
          subject: nForm.subject,
          chapter: nForm.chapter.trim(),
          examCategory: nForm.examCategory,
          courseId: nForm.courseId,
          description: nForm.description.trim(),
          allowDownload: nForm.allowDownload,
        });
        notify("ok", "Note updated.");
      } else {
        await platformApi.createNoteAdmin({
          title: nForm.title.trim(),
          subject: nForm.subject,
          chapter: nForm.chapter.trim(),
          examCategory: nForm.examCategory,
          courseId: nForm.courseId,
          description: nForm.description.trim(),
          pdfUrl: nForm.pdfUrl.trim() || undefined,
          pdfDataUrl: nForm.pdfDataUrl || undefined,
          fileName: nForm.fileName || undefined,
          allowDownload: nForm.allowDownload,
        });
        notify("ok", "Study note published.");
      }
      setShowNoteForm(false);
      setEditingNote(null);
      await loadAll();
      onCatalogChanged();
    } catch (err: any) {
      notify("err", err?.message || "Failed to save note.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteNote = async (id: string) => {
    setBusy(true);
    try {
      await platformApi.deleteNoteAdmin(id);
      setConfirmDeleteKey(null);
      notify("ok", "Study note deleted.");
      await loadAll();
      onCatalogChanged();
    } catch (err: any) {
      notify("err", err?.message || "Failed to delete note.");
    } finally {
      setBusy(false);
    }
  };

  // -------------------------------------------------------
  // ANNOUNCEMENTS HANDLERS
  // -------------------------------------------------------
  const submitAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annForm.title.trim() || !annForm.message.trim()) {
      notify("err", "Announcement title and message are required.");
      return;
    }
    setBusy(true);
    try {
      await platformApi.createAnnouncement({
        title: annForm.title.trim(),
        message: annForm.message.trim(),
        audience: annForm.audience,
      });
      setAnnForm({ title: "", message: "", audience: "all" });
      notify("ok", "Announcement posted.");
      await loadAll();
      onCatalogChanged();
    } catch (err: any) {
      notify("err", err?.message || "Failed to post announcement.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    setBusy(true);
    try {
      await platformApi.deleteAnnouncement(id);
      setConfirmDeleteKey(null);
      notify("ok", "Announcement removed.");
      await loadAll();
      onCatalogChanged();
    } catch (err: any) {
      notify("err", err?.message || "Failed to remove announcement.");
    } finally {
      setBusy(false);
    }
  };

  const activeTitle = NAV_ITEMS.find((i) => i.key === tab)?.label || "Overview";

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        <div className="h-16 px-5 border-b border-slate-200 flex items-center gap-2.5">
          <BrandMark className="w-8 h-8 shrink-0" />
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#172033] truncate">Admin Console</p>
            <p className="text-[11px] text-[#64748B] truncate">
              {admin.role === "super_admin" ? "Super Admin" : "Admin"} · {admin.name}
            </p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#2563EB]/10 text-[#2563EB]"
                    : "text-[#64748B] hover:bg-slate-100 hover:text-[#172033]"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </span>
                {key === "students" && pendingResets.length > 0 && (
                  <span className="text-[11px] font-semibold text-[#B45309] bg-[#F59E0B]/15 px-1.5 py-0.5 rounded-md tabular-nums">
                    {pendingResets.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200 space-y-1">
          {getAdminToken() !== "firebase" && (
            <button
              type="button"
              onClick={() => setShowChangeAdminPw((v) => !v)}
              className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium text-[#64748B] hover:bg-slate-100 hover:text-[#172033] cursor-pointer transition-colors"
            >
              <KeyRound className="w-4 h-4" />
              <span>Change Password</span>
            </button>
          )}
          <button
            type="button"
            onClick={onGoHome}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium text-[#64748B] hover:bg-slate-100 hover:text-[#172033] cursor-pointer transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span>View Public Site</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 cursor-pointer transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] bg-white h-full border-r border-slate-200 flex flex-col">
            <div className="h-16 px-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <BrandMark className="w-7 h-7" />
                <span className="text-sm font-bold text-[#172033]">Admin Console</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-[#64748B] hover:bg-slate-100 cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setTab(key);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium cursor-pointer ${
                    tab === key
                      ? "bg-[#2563EB]/10 text-[#2563EB]"
                      : "text-[#64748B] hover:bg-slate-100"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
            <div className="p-3 border-t border-slate-200 space-y-1">
              <button
                type="button"
                onClick={onGoHome}
                className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium text-[#64748B] hover:bg-slate-100 cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span>View Public Site</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#172033] hover:bg-slate-100 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-semibold text-[#172033] truncate">{activeTitle}</h1>
          </div>
          <div className="flex items-center gap-3">
            {busy && <Loader2 className="w-4 h-4 animate-spin text-[#2563EB]" />}
            <span className="hidden sm:inline text-xs font-medium text-[#64748B]">
              {admin.email}
            </span>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 space-y-6">
          {showChangeAdminPw && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (adminNewPw.trim().length < 8) {
                  notify("err", "New password must be at least 8 characters long.");
                  return;
                }
                if (adminNewPw !== adminConfirmPw) {
                  notify("err", "New passwords do not match.");
                  return;
                }
                setBusy(true);
                try {
                  await platformApi.changeAdminPassword(adminCurrPw.trim(), adminNewPw.trim());
                  setAdminCurrPw("");
                  setAdminNewPw("");
                  setAdminConfirmPw("");
                  setShowChangeAdminPw(false);
                  notify("ok", "Admin password updated successfully.");
                } catch (err: any) {
                  notify("err", err?.message || "Could not update Admin password.");
                } finally {
                  setBusy(false);
                }
              }}
              className="soft-card rounded-2xl p-5 space-y-4 border-[#7C3AED]/30"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-[#172033]">Change Admin Password</h3>
                <button
                  type="button"
                  onClick={() => setShowChangeAdminPw(false)}
                  className="p-1 text-[#64748B] hover:text-[#172033] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  type="password"
                  required
                  placeholder="Current password"
                  value={adminCurrPw}
                  onChange={(e) => setAdminCurrPw(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="password"
                  required
                  placeholder="New password (min 8 chars)"
                  value={adminNewPw}
                  onChange={(e) => setAdminNewPw(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="password"
                  required
                  placeholder="Confirm new password"
                  value={adminConfirmPw}
                  onChange={(e) => setAdminConfirmPw(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowChangeAdminPw(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm text-[#64748B] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-medium cursor-pointer"
                >
                  Save New Password
                </button>
              </div>
            </form>
          )}
          {banner && (
            <div
              role="status"
              className={`rounded-xl px-4 py-3 text-sm font-medium flex items-center justify-between gap-3 border ${
                banner.type === "ok"
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : "bg-rose-50 text-rose-800 border-rose-200"
              }`}
            >
              <span>{banner.text}</span>
              <button
                type="button"
                onClick={() => setBanner(null)}
                className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
                aria-label="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center text-[#64748B] gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-[#2563EB]" />
              <p className="text-sm">Loading dashboard data...</p>
            </div>
          ) : (
            <>
              {/* ==================== OVERVIEW ==================== */}
              {tab === "overview" && analytics && (
                <div className="space-y-6">
                  {getAdminToken() === "firebase" && (
                    <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl px-5 py-3.5">
                      <div>
                        <p className="text-sm font-semibold text-[#172033]">
                          Cloud Catalog &amp; Student Sync
                        </p>
                        <p className="text-xs text-[#64748B]">
                          Push default courses, IMP 33, PYQ papers, notes metadata, and legacy paid students to Firestore.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          setBusy(true);
                          try {
                            const res = await platformApi.syncToFirebase(true);
                            await loadAll();
                            onCatalogChanged();
                            notify(
                              "ok",
                              res.syncedItems > 0
                                ? `Synced ${res.syncedItems} items to Firebase.`
                                : "Firebase database is already up to date."
                            );
                          } catch (err: any) {
                            notify("err", err?.message || "Could not sync to Firebase.");
                          } finally {
                            setBusy(false);
                          }
                        }}
                        className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Sync to Firebase</span>
                      </button>
                    </div>
                  )}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="soft-card rounded-2xl p-5">
                      <p className="text-xs font-medium text-[#64748B]">Total Students</p>
                      <p className="mt-2 text-2xl font-bold text-[#172033] tabular-nums">
                        {analytics.totalStudents}
                      </p>
                      <p className="mt-1 text-xs text-emerald-700 tabular-nums">
                        {analytics.activeStudents} active accounts
                      </p>
                    </div>
                    <div className="soft-card rounded-2xl p-5">
                      <p className="text-xs font-medium text-[#64748B]">Mock Tests</p>
                      <p className="mt-2 text-2xl font-bold text-[#172033] tabular-nums">
                        {analytics.totalTests}
                      </p>
                      <p className="mt-1 text-xs text-[#64748B] tabular-nums">
                        {analytics.publishedTests} published custom tests
                      </p>
                    </div>
                    <div className="soft-card rounded-2xl p-5">
                      <p className="text-xs font-medium text-[#64748B]">Uploaded Notes</p>
                      <p className="mt-2 text-2xl font-bold text-[#172033] tabular-nums">
                        {analytics.totalNotes}
                      </p>
                      <p className="mt-1 text-xs text-[#64748B] tabular-nums">
                        {analytics.totalCourses} active courses
                      </p>
                    </div>
                    <div className="soft-card rounded-2xl p-5">
                      <p className="text-xs font-medium text-[#64748B]">Average Score</p>
                      <p className="mt-2 text-2xl font-bold text-[#2563EB] tabular-nums">
                        {analytics.averageScorePercent}%
                      </p>
                      <p className="mt-1 text-xs text-[#64748B] tabular-nums">
                        {analytics.totalAttempts} submitted attempts
                      </p>
                    </div>
                  </div>

                  <div className="grid lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 soft-card rounded-2xl p-5">
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="text-base font-semibold text-[#172033]">
                          Course Enrollments
                        </h2>
                        <span className="text-xs text-[#64748B] tabular-nums">
                          {analytics.totalEnrollments} total
                        </span>
                      </div>
                      {analytics.courseStats.length > 0 ? (
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analytics.courseStats}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                              <XAxis
                                dataKey="examCategory"
                                tick={{ fill: "#64748B", fontSize: 12 }}
                              />
                              <YAxis tick={{ fill: "#64748B", fontSize: 12 }} allowDecimals={false} />
                              <Tooltip
                                contentStyle={{
                                  backgroundColor: "#FFFFFF",
                                  border: "1px solid #E2E8F0",
                                  borderRadius: "12px",
                                  fontSize: "12px",
                                }}
                              />
                              <Bar dataKey="enrolledCount" name="Enrolled" fill="#2563EB" radius={[6, 6, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      ) : (
                        <p className="text-sm text-[#64748B] py-12 text-center">
                          No course statistics available yet.
                        </p>
                      )}
                    </div>

                    <div className="soft-card rounded-2xl p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="text-base font-semibold text-[#172033]">
                          Password Reset Queue
                        </h2>
                        <span className="text-xs font-semibold text-[#B45309] tabular-nums">
                          {pendingResets.length} pending
                        </span>
                      </div>

                      {pendingResets.length === 0 ? (
                        <p className="text-sm text-[#64748B] py-6 text-center">
                          No pending password reset requests.
                        </p>
                      ) : (
                        <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                          {pendingResets.map((r) => (
                            <div
                              key={r.id}
                              className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-medium text-[#172033] truncate">
                                  {r.name || "Student"}
                                </span>
                                <span className="text-xs font-mono-num text-[#64748B]">
                                  {r.mobile}
                                </span>
                              </div>
                              {r.note && (
                                <p className="text-xs text-[#64748B]">{r.note}</p>
                              )}
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setStudentSearch(r.mobile);
                                    setTab("students");
                                  }}
                                  className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
                                >
                                  Open Student
                                </button>
                                <span className="text-slate-300">|</span>
                                <button
                                  type="button"
                                  onClick={() => handleResolveReset(r.id)}
                                  className="text-xs font-medium text-emerald-700 hover:underline cursor-pointer"
                                >
                                  Mark Resolved
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== STUDENTS ==================== */}
              {tab === "students" && (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="relative flex-1 max-w-md">
                      <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={studentSearch}
                        onChange={(e) => setStudentSearch(e.target.value)}
                        placeholder="Search by name, mobile, exam, UTR, or batch..."
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleExportStudentsCsv}
                        className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-[#172033] hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>Export CSV</span>
                      </button>
                      <button
                        type="button"
                        onClick={openAddStudent}
                        className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium flex items-center gap-2 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Student</span>
                      </button>
                    </div>
                  </div>

                  {/* Quick Student Approval Filter Tabs */}
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { key: "all" as const, label: "All Students", count: studentFilterCounts.all },
                      {
                        key: "pending" as const,
                        label: "Pending Approvals",
                        count: studentFilterCounts.pending,
                      },
                      {
                        key: "approved" as const,
                        label: "Approved / Paid",
                        count: studentFilterCounts.approved,
                      },
                      {
                        key: "inactive" as const,
                        label: "Inactive",
                        count: studentFilterCounts.inactive,
                      },
                    ].map((f) => {
                      const active = studentFilter === f.key;
                      const isPending = f.key === "pending" && f.count > 0;
                      return (
                        <button
                          key={f.key}
                          type="button"
                          onClick={() => setStudentFilter(f.key)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                            active
                              ? isPending
                                ? "bg-amber-600 border-amber-600 text-white"
                                : "bg-[#2563EB] border-[#2563EB] text-white"
                              : isPending
                              ? "bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100"
                              : "bg-white border-slate-200 text-[#64748B] hover:text-[#172033]"
                          }`}
                        >
                          <span>{f.label}</span>
                          <span className="tabular-nums opacity-85">({f.count})</span>
                        </button>
                      );
                    })}
                  </div>

                  {showStudentForm && (
                    <form
                      onSubmit={submitStudentForm}
                      className="soft-card rounded-2xl p-5 space-y-4 border-[#2563EB]/30"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-semibold text-[#172033]">
                          {editingStudent ? "Edit Student" : "Add New Student"}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setShowStudentForm(false)}
                          className="p-1 text-[#64748B] hover:text-[#172033] cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#64748B]">Full Name *</span>
                          <input
                            type="text"
                            required
                            value={stForm.name}
                            onChange={(e) => setStForm({ ...stForm, name: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#64748B]">Mobile (10 digits) *</span>
                          <input
                            type="tel"
                            required
                            maxLength={10}
                            value={stForm.mobile}
                            onChange={(e) =>
                              setStForm({ ...stForm, mobile: e.target.value.replace(/\D/g, "") })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono-num focus:outline-none focus:border-[#2563EB]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#64748B]">Email</span>
                          <input
                            type="email"
                            value={stForm.email}
                            onChange={(e) => setStForm({ ...stForm, email: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#64748B]">Exam Target</span>
                          <select
                            value={stForm.examTarget}
                            onChange={(e) =>
                              setStForm({ ...stForm, examTarget: e.target.value as ExamCategory })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#2563EB]"
                          >
                            {EXAM_LIST.map((ex) => (
                              <option key={ex} value={ex}>
                                {ex}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#64748B]">Class / Standard</span>
                          <input
                            type="text"
                            value={stForm.className}
                            onChange={(e) => setStForm({ ...stForm, className: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#64748B]">
                            {editingStudent ? "New Password (optional)" : "Password (min 6 chars) *"}
                          </span>
                          <input
                            type="password"
                            value={stForm.password}
                            onChange={(e) => setStForm({ ...stForm, password: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
                          />
                        </label>
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowStudentForm(false)}
                          className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-[#64748B] hover:bg-slate-50 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={busy}
                          className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium cursor-pointer disabled:opacity-60"
                        >
                          {editingStudent ? "Save Changes" : "Create Student"}
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="soft-card rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-[#64748B]">
                          <tr>
                            <th className="px-4 py-3">Student</th>
                            <th className="px-4 py-3">Mobile</th>
                            <th className="px-4 py-3">Exam</th>
                            <th className="px-4 py-3">Courses</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredStudents.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="px-4 py-10 text-center text-[#64748B]">
                                No matching students found.
                              </td>
                            </tr>
                          ) : (
                            filteredStudents.map((s) => {
                              const enrCount =
                                (studentEnrollmentMap.get(s.id) ||
                                  studentEnrollmentMap.get(`mob_${s.mobile}`) ||
                                  []).length;
                              const isActive = s.isActive !== false;
                              return (
                                <React.Fragment key={s.id}>
                                  <tr className="hover:bg-slate-50/70">
                                    <td className="px-4 py-3">
                                      <p className="font-medium text-[#172033]">{s.name}</p>
                                      <p className="text-xs text-[#64748B]">
                                        {s.className || "12th Standard"} · {formatDate(s.registeredAt)}
                                      </p>
                                    </td>
                                    <td className="px-4 py-3 font-mono-num text-[#172033]">
                                      {s.mobile}
                                    </td>
                                    <td className="px-4 py-3 text-[#64748B]">{s.examTarget}</td>
                                    <td className="px-4 py-3 tabular-nums text-[#64748B]">
                                      {enrCount}
                                    </td>
                                    <td className="px-4 py-3 space-y-1">
                                      <div className="flex flex-wrap items-center gap-1.5">
                                        <span
                                          className={`text-xs font-medium ${
                                            isActive ? "text-emerald-700" : "text-rose-600"
                                          }`}
                                        >
                                          {isActive ? "Active" : "Inactive"}
                                        </span>
                                        <span className="text-slate-300">·</span>
                                        <span
                                          className={`text-xs font-semibold ${
                                            s.isApproved
                                              ? "text-[#2563EB]"
                                              : s.paymentStatus === "pending_verification"
                                              ? "text-amber-700"
                                              : "text-[#64748B]"
                                          }`}
                                        >
                                          {s.isApproved
                                            ? "Paid"
                                            : s.paymentStatus === "pending_verification"
                                            ? "Pending UTR"
                                            : "Unpaid"}
                                        </span>
                                      </div>
                                      {s.paymentUtr && (
                                        <p className="text-[11px] font-mono-num text-[#64748B]">
                                          UTR: {s.paymentUtr}
                                        </p>
                                      )}
                                    </td>
                                    <td className="px-4 py-3">
                                      <div className="flex items-center justify-end gap-1.5">
                                        <button
                                          type="button"
                                          title={s.isApproved ? "Lock Paid Access" : "Approve Paid Access"}
                                          onClick={() => handleToggleStudentApproved(s)}
                                          className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                                            s.isApproved
                                              ? "bg-slate-100 text-[#64748B] hover:bg-slate-200"
                                              : "bg-emerald-600 text-white hover:bg-emerald-700"
                                          }`}
                                        >
                                          {s.isApproved ? "Paid ✓" : "Approve"}
                                        </button>
                                        <button
                                          type="button"
                                          title="Assign Course"
                                          onClick={() => {
                                            setEnrollTargetId(enrollTargetId === s.id ? null : s.id);
                                            setEnrollCourseId(courses[0]?.id || "");
                                          }}
                                          className="p-1.5 rounded-lg text-[#2563EB] hover:bg-[#2563EB]/10 cursor-pointer"
                                        >
                                          <GraduationCap className="w-4 h-4" />
                                        </button>
                                        <button
                                          type="button"
                                          title="Reset Password"
                                          onClick={() => {
                                            setResetTargetId(resetTargetId === s.id ? null : s.id);
                                            setResetNewPassword("");
                                          }}
                                          className="p-1.5 rounded-lg text-[#7C3AED] hover:bg-[#7C3AED]/10 cursor-pointer"
                                        >
                                          <KeyRound className="w-4 h-4" />
                                        </button>
                                        <button
                                          type="button"
                                          title={isActive ? "Deactivate" : "Activate"}
                                          onClick={() => handleToggleStudentActive(s)}
                                          className={`p-1.5 rounded-lg cursor-pointer ${
                                            isActive
                                              ? "text-amber-600 hover:bg-amber-50"
                                              : "text-emerald-600 hover:bg-emerald-50"
                                          }`}
                                        >
                                          {isActive ? (
                                            <UserX className="w-4 h-4" />
                                          ) : (
                                            <UserCheck className="w-4 h-4" />
                                          )}
                                        </button>
                                        <button
                                          type="button"
                                          title="Edit Student"
                                          onClick={() => openEditStudent(s)}
                                          className="p-1.5 rounded-lg text-[#64748B] hover:bg-slate-100 cursor-pointer"
                                        >
                                          <Edit3 className="w-4 h-4" />
                                        </button>
                                        {confirmDeleteKey === `st_${s.id}` ? (
                                          <div className="flex items-center gap-1 ml-1">
                                            <button
                                              type="button"
                                              onClick={() => handleDeleteStudent(s)}
                                              className="px-2 py-1 rounded-lg bg-rose-600 text-white text-xs font-medium cursor-pointer"
                                            >
                                              Confirm
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => setConfirmDeleteKey(null)}
                                              className="px-2 py-1 rounded-lg border border-slate-200 text-xs text-[#64748B] cursor-pointer"
                                            >
                                              Cancel
                                            </button>
                                          </div>
                                        ) : (
                                          <button
                                            type="button"
                                            title="Delete Student"
                                            onClick={() => setConfirmDeleteKey(`st_${s.id}`)}
                                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                                          >
                                            <Trash2 className="w-4 h-4" />
                                          </button>
                                        )}
                                      </div>
                                    </td>
                                  </tr>

                                  {resetTargetId === s.id && (
                                    <tr className="bg-slate-50/80">
                                      <td colSpan={6} className="px-4 py-3 space-y-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                          <span className="text-xs font-medium text-[#172033]">
                                            Set new password for {s.name}:
                                          </span>
                                          <input
                                            type="password"
                                            value={resetNewPassword}
                                            onChange={(e) => setResetNewPassword(e.target.value)}
                                            placeholder="Minimum 6 characters"
                                            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-sm"
                                          />
                                          <button
                                            type="button"
                                            onClick={() => handleResetStudentPassword(s.id)}
                                            className="px-3 py-1.5 rounded-lg bg-[#7C3AED] text-white text-xs font-medium cursor-pointer"
                                          >
                                            Update Password
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setResetTargetId(null)}
                                            className="px-2 py-1.5 text-xs text-[#64748B] cursor-pointer"
                                          >
                                            Cancel
                                          </button>
                                        </div>
                                        <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                                          Note: Direct password override only updates legacy server records. For Firebase Auth mobile-only student accounts, the client SDK cannot reset another user&apos;s password without Firebase Console / Admin SDK.
                                        </p>
                                      </td>
                                    </tr>
                                  )}

                                  {enrollTargetId === s.id && (
                                    <tr className="bg-slate-50/80">
                                      <td colSpan={6} className="px-4 py-3">
                                        <div className="flex flex-wrap items-center gap-2">
                                          <span className="text-xs font-medium text-[#172033]">
                                            Assign course to {s.name}:
                                          </span>
                                          <select
                                            value={enrollCourseId}
                                            onChange={(e) => setEnrollCourseId(e.target.value)}
                                            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-sm"
                                          >
                                            <option value="">Select course...</option>
                                            {courses.map((c) => (
                                              <option key={c.id} value={c.id}>
                                                {c.title} ({c.examCategory})
                                              </option>
                                            ))}
                                          </select>
                                          <button
                                            type="button"
                                            onClick={() => handleAssignCourse(s)}
                                            className="px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-medium cursor-pointer"
                                          >
                                            Assign
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setEnrollTargetId(null)}
                                            className="px-2 py-1.5 text-xs text-[#64748B] cursor-pointer"
                                          >
                                            Cancel
                                          </button>
                                        </div>
                                      </td>
                                    </tr>
                                  )}
                                </React.Fragment>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== COURSES ==================== */}
              {tab === "courses" && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-[#64748B]">
                      Manage batches, pricing, subjects, and publication status.
                    </p>
                    <button
                      type="button"
                      onClick={openAddCourse}
                      className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium flex items-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Create Course</span>
                    </button>
                  </div>

                  {showCourseForm && (
                    <form
                      onSubmit={submitCourseForm}
                      className="soft-card rounded-2xl p-5 space-y-4 border-[#2563EB]/30"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-semibold text-[#172033]">
                          {editingCourse ? "Edit Course" : "Create New Course"}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setShowCourseForm(false)}
                          className="p-1 text-[#64748B] cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <label className="block space-y-1 sm:col-span-2">
                          <span className="text-xs font-medium text-[#64748B]">Course Title *</span>
                          <input
                            type="text"
                            required
                            value={cForm.title}
                            onChange={(e) => setCForm({ ...cForm, title: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#64748B]">Exam Category</span>
                          <select
                            value={cForm.examCategory}
                            onChange={(e) =>
                              setCForm({ ...cForm, examCategory: e.target.value as ExamCategory })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                          >
                            {EXAM_LIST.map((ex) => (
                              <option key={ex} value={ex}>
                                {ex}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#64748B]">Batch Name</span>
                          <input
                            type="text"
                            value={cForm.batchName}
                            onChange={(e) => setCForm({ ...cForm, batchName: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#64748B]">Fee (INR)</span>
                          <input
                            type="number"
                            min={0}
                            value={cForm.fee}
                            onChange={(e) => setCForm({ ...cForm, fee: Number(e.target.value) })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#64748B]">Duration</span>
                          <input
                            type="text"
                            value={cForm.durationLabel}
                            onChange={(e) => setCForm({ ...cForm, durationLabel: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                          />
                        </label>
                        <label className="block space-y-1 sm:col-span-3">
                          <span className="text-xs font-medium text-[#64748B]">Description</span>
                          <textarea
                            rows={2}
                            value={cForm.description}
                            onChange={(e) => setCForm({ ...cForm, description: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                          />
                        </label>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="text-xs font-medium text-[#64748B]">Subjects:</span>
                          {SUBJECT_LIST.map((subj) => (
                            <label key={subj} className="flex items-center gap-1.5 text-sm text-[#172033]">
                              <input
                                type="checkbox"
                                checked={cForm.subjects.includes(subj)}
                                onChange={() =>
                                  setCForm({
                                    ...cForm,
                                    subjects: toggleSubjectInList(cForm.subjects, subj),
                                  })
                                }
                              />
                              <span>{subj}</span>
                            </label>
                          ))}
                        </div>
                        <label className="flex items-center gap-2 text-sm text-[#172033]">
                          <input
                            type="checkbox"
                            checked={cForm.isPublished}
                            onChange={(e) => setCForm({ ...cForm, isPublished: e.target.checked })}
                          />
                          <span>Published</span>
                        </label>
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowCourseForm(false)}
                          className="px-4 py-2 rounded-xl border border-slate-200 text-sm text-[#64748B] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={busy}
                          className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-sm font-medium cursor-pointer"
                        >
                          {editingCourse ? "Update Course" : "Save Course"}
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="grid md:grid-cols-2 gap-4">
                    {courses.map((c) => (
                      <div key={c.id} className="soft-card rounded-2xl p-5 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-medium text-[#2563EB]">
                              {c.examCategory} · {c.batchName}
                            </p>
                            <h3 className="text-base font-semibold text-[#172033] mt-0.5">
                              {c.title}
                            </h3>
                          </div>
                          <span
                            className={`text-xs font-medium ${
                              c.isPublished !== false ? "text-emerald-700" : "text-[#64748B]"
                            }`}
                          >
                            {c.isPublished !== false ? "Published" : "Draft"}
                          </span>
                        </div>
                        <p className="text-sm text-[#64748B] line-clamp-2">{c.description}</p>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-[#64748B]">
                          <span className="tabular-nums">
                            {c.fee > 0 ? `₹${c.fee.toLocaleString("en-IN")}` : "Free"} · {c.durationLabel}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditCourse(c)}
                              className="text-[#2563EB] hover:underline font-medium cursor-pointer"
                            >
                              Edit
                            </button>
                            {confirmDeleteKey === `cr_${c.id}` ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCourse(c.id)}
                                  className="text-rose-600 font-semibold cursor-pointer"
                                >
                                  Confirm Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteKey(null)}
                                  className="text-[#64748B] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteKey(`cr_${c.id}`)}
                                className="text-rose-600 hover:underline font-medium cursor-pointer"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ==================== MOCK TESTS ==================== */}
              {tab === "mock_tests" && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-[#64748B]">
                      Create custom tests, manage questions, and publish/unpublish instantly.
                    </p>
                    <button
                      type="button"
                      onClick={openAddTest}
                      className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium flex items-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Create Mock Test</span>
                    </button>
                  </div>

                  {showTestForm && (
                    <form
                      onSubmit={submitTestForm}
                      className="soft-card rounded-2xl p-5 space-y-4 border-[#2563EB]/30"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-semibold text-[#172033]">
                          {editingTest ? "Edit Mock Test" : "Create New Mock Test"}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setShowTestForm(false)}
                          className="p-1 text-[#64748B] cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <label className="block space-y-1 sm:col-span-2">
                          <span className="text-xs font-medium text-[#64748B]">Test Title *</span>
                          <input
                            type="text"
                            required
                            value={tForm.title}
                            onChange={(e) => setTForm({ ...tForm, title: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#64748B]">Exam</span>
                          <select
                            value={tForm.exam}
                            onChange={(e) =>
                              setTForm({ ...tForm, exam: e.target.value as ExamCategory })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                          >
                            {EXAM_LIST.map((ex) => (
                              <option key={ex} value={ex}>
                                {ex}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#64748B]">Category</span>
                          <select
                            value={tForm.testType}
                            onChange={(e) =>
                              setTForm({ ...tForm, testType: e.target.value as TestCategory })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                          >
                            {TEST_TYPES.map((tt) => (
                              <option key={tt} value={tt}>
                                {tt}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#64748B]">Duration (min)</span>
                          <input
                            type="number"
                            min={5}
                            max={360}
                            value={tForm.durationMinutes}
                            onChange={(e) =>
                              setTForm({ ...tForm, durationMinutes: Number(e.target.value) })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#64748B]">Total Marks</span>
                          <input
                            type="number"
                            min={1}
                            value={tForm.totalMarks}
                            onChange={(e) =>
                              setTForm({ ...tForm, totalMarks: Number(e.target.value) })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#64748B]">+Marks / Correct</span>
                          <input
                            type="number"
                            min={1}
                            value={tForm.positiveMarks}
                            onChange={(e) =>
                              setTForm({ ...tForm, positiveMarks: Number(e.target.value) })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#64748B]">-Marks / Wrong</span>
                          <input
                            type="number"
                            min={0}
                            value={tForm.negativeMarks}
                            onChange={(e) =>
                              setTForm({ ...tForm, negativeMarks: Number(e.target.value) })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#64748B]">Link Course</span>
                          <select
                            value={tForm.courseId}
                            onChange={(e) => setTForm({ ...tForm, courseId: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                          >
                            <option value="">All Students</option>
                            {courses.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.title}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="block space-y-1 sm:col-span-3">
                          <span className="text-xs font-medium text-[#64748B]">Description</span>
                          <input
                            type="text"
                            value={tForm.description}
                            onChange={(e) => setTForm({ ...tForm, description: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                          />
                        </label>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-3">
                          {SUBJECT_LIST.map((subj) => (
                            <label key={subj} className="flex items-center gap-1.5 text-sm text-[#172033]">
                              <input
                                type="checkbox"
                                checked={tForm.subjects.includes(subj)}
                                onChange={() =>
                                  setTForm({
                                    ...tForm,
                                    subjects: toggleSubjectInList(tForm.subjects, subj),
                                  })
                                }
                              />
                              <span>{subj}</span>
                            </label>
                          ))}
                        </div>
                        <label className="flex items-center gap-2 text-sm text-[#172033]">
                          <input
                            type="checkbox"
                            checked={tForm.isPublished}
                            onChange={(e) => setTForm({ ...tForm, isPublished: e.target.checked })}
                          />
                          <span>Publish immediately</span>
                        </label>
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowTestForm(false)}
                          className="px-4 py-2 rounded-xl border border-slate-200 text-sm text-[#64748B] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={busy}
                          className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-sm font-medium cursor-pointer"
                        >
                          {editingTest ? "Update Test" : "Save Test"}
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="soft-card rounded-2xl overflow-hidden">
                    {mockTests.length === 0 ? (
                      <p className="px-4 py-10 text-center text-sm text-[#64748B]">
                        No custom mock tests created yet. Built-in MHT-CET / NEET / JEE grand mocks remain available automatically to students.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-[#64748B]">
                            <tr>
                              <th className="px-4 py-3">Test Title</th>
                              <th className="px-4 py-3">Exam / Type</th>
                              <th className="px-4 py-3">Questions</th>
                              <th className="px-4 py-3">Duration</th>
                              <th className="px-4 py-3">Status</th>
                              <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {mockTests.map((t) => (
                              <tr key={t.id} className="hover:bg-slate-50/70">
                                <td className="px-4 py-3 font-medium text-[#172033]">{t.title}</td>
                                <td className="px-4 py-3 text-[#64748B]">
                                  {t.exam} · {t.testType}
                                </td>
                                <td className="px-4 py-3 tabular-nums text-[#64748B]">
                                  {t.questionCount}
                                </td>
                                <td className="px-4 py-3 tabular-nums text-[#64748B]">
                                  {t.durationMinutes} min
                                </td>
                                <td className="px-4 py-3">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleTestPublished(t)}
                                    className={`inline-flex items-center gap-1 text-xs font-medium cursor-pointer ${
                                      t.isPublished ? "text-emerald-700" : "text-[#64748B]"
                                    }`}
                                  >
                                    {t.isPublished ? (
                                      <Eye className="w-3.5 h-3.5" />
                                    ) : (
                                      <EyeOff className="w-3.5 h-3.5" />
                                    )}
                                    <span>{t.isPublished ? "Published" : "Unpublished"}</span>
                                  </button>
                                </td>
                                <td className="px-4 py-3">
                                  <div className="flex items-center justify-end gap-2">
                                    <button
                                      type="button"
                                      onClick={() => loadQuestionsForTest(t)}
                                      className="px-2.5 py-1 rounded-lg bg-[#2563EB]/10 text-[#2563EB] text-xs font-medium cursor-pointer"
                                    >
                                      Questions
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => openEditTest(t)}
                                      className="p-1.5 rounded-lg text-[#64748B] hover:bg-slate-100 cursor-pointer"
                                    >
                                      <Edit3 className="w-4 h-4" />
                                    </button>
                                    {confirmDeleteKey === `ts_${t.id}` ? (
                                      <div className="flex items-center gap-1">
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteTest(t.id)}
                                          className="px-2 py-1 rounded-lg bg-rose-600 text-white text-xs cursor-pointer"
                                        >
                                          Confirm
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setConfirmDeleteKey(null)}
                                          className="text-xs text-[#64748B] cursor-pointer"
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteKey(`ts_${t.id}`)}
                                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Question Builder */}
                  {selectedTestForQ && (
                    <div className="soft-card rounded-2xl p-5 space-y-5 border-[#7C3AED]/30">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-medium text-[#7C3AED]">Question Builder</p>
                          <h3 className="text-base font-semibold text-[#172033]">
                            {selectedTestForQ.title} ({testQuestions.length} questions)
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedTestForQ(null)}
                          className="p-1.5 rounded-lg text-[#64748B] hover:bg-slate-100 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <form onSubmit={submitQuestionForm} className="space-y-3 bg-slate-50 rounded-xl p-4 border border-slate-200">
                        <div className="grid sm:grid-cols-4 gap-3">
                          <select
                            value={qForm.subject}
                            onChange={(e) =>
                              setQForm({ ...qForm, subject: e.target.value as SubjectName })
                            }
                            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                          >
                            {SUBJECT_LIST.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            placeholder="Chapter"
                            value={qForm.chapter}
                            onChange={(e) => setQForm({ ...qForm, chapter: e.target.value })}
                            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                          />
                          <select
                            value={qForm.difficulty}
                            onChange={(e) =>
                              setQForm({
                                ...qForm,
                                difficulty: e.target.value as "Easy" | "Medium" | "Hard",
                              })
                            }
                            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                          >
                            <option value="Easy">Easy</option>
                            <option value="Medium">Medium</option>
                            <option value="Hard">Hard</option>
                          </select>
                          <select
                            value={qForm.correctOption}
                            onChange={(e) =>
                              setQForm({ ...qForm, correctOption: Number(e.target.value) })
                            }
                            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                          >
                            <option value={0}>Correct: Option A</option>
                            <option value={1}>Correct: Option B</option>
                            <option value={2}>Correct: Option C</option>
                            <option value={3}>Correct: Option D</option>
                          </select>
                        </div>
                        <textarea
                          rows={2}
                          required
                          placeholder="Enter question text..."
                          value={qForm.questionText}
                          onChange={(e) => setQForm({ ...qForm, questionText: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                        />
                        <div className="grid sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            required
                            placeholder="Option A"
                            value={qForm.optA}
                            onChange={(e) => setQForm({ ...qForm, optA: e.target.value })}
                            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                          />
                          <input
                            type="text"
                            required
                            placeholder="Option B"
                            value={qForm.optB}
                            onChange={(e) => setQForm({ ...qForm, optB: e.target.value })}
                            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                          />
                          <input
                            type="text"
                            required
                            placeholder="Option C"
                            value={qForm.optC}
                            onChange={(e) => setQForm({ ...qForm, optC: e.target.value })}
                            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                          />
                          <input
                            type="text"
                            required
                            placeholder="Option D"
                            value={qForm.optD}
                            onChange={(e) => setQForm({ ...qForm, optD: e.target.value })}
                            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                          />
                        </div>
                        <div className="grid sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            placeholder="Solution explanation"
                            value={qForm.explanation}
                            onChange={(e) => setQForm({ ...qForm, explanation: e.target.value })}
                            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                          />
                          <input
                            type="text"
                            placeholder="Key formula (optional)"
                            value={qForm.formula}
                            onChange={(e) => setQForm({ ...qForm, formula: e.target.value })}
                            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                          />
                        </div>
                        <div className="flex justify-end">
                          <button
                            type="submit"
                            disabled={busy}
                            className="px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-medium cursor-pointer"
                          >
                            Add Question
                          </button>
                        </div>
                      </form>

                      {loadingQuestions ? (
                        <p className="text-sm text-[#64748B] py-4 text-center">Loading questions...</p>
                      ) : testQuestions.length === 0 ? (
                        <p className="text-sm text-[#64748B] py-4 text-center">
                          No questions added to this test yet.
                        </p>
                      ) : (
                        <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                          {testQuestions.map((q, idx) => (
                            <div
                              key={q.id}
                              className="p-3.5 rounded-xl border border-slate-200 flex items-start justify-between gap-3"
                            >
                              <div className="space-y-1 min-w-0">
                                <p className="text-xs font-medium text-[#64748B]">
                                  Q{idx + 1} · {q.subject} · {q.chapter} · Answer:{" "}
                                  <span className="text-emerald-700">
                                    Option {["A", "B", "C", "D"][q.correctOption]}
                                  </span>
                                </p>
                                <p className="text-sm font-medium text-[#172033]">
                                  {q.questionText}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeleteQuestion(q.id)}
                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 shrink-0 cursor-pointer"
                                title="Delete Question"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ==================== NOTES LIBRARY ==================== */}
              {tab === "notes" && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-[#64748B]">
                      Upload PDF notes (up to 5 MB) or link external PDF URLs with download permissions.
                    </p>
                    <button
                      type="button"
                      onClick={openAddNote}
                      className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium flex items-center gap-2 cursor-pointer"
                    >
                      <Upload className="w-4 h-4" />
                      <span>Upload Note PDF</span>
                    </button>
                  </div>

                  {showNoteForm && (
                    <form
                      onSubmit={submitNoteForm}
                      className="soft-card rounded-2xl p-5 space-y-4 border-[#2563EB]/30"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-semibold text-[#172033]">
                          {editingNote ? "Edit Study Note" : "Upload New Study Note"}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setShowNoteForm(false)}
                          className="p-1 text-[#64748B] cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <label className="block space-y-1 sm:col-span-2">
                          <span className="text-xs font-medium text-[#64748B]">Note Title *</span>
                          <input
                            type="text"
                            required
                            value={nForm.title}
                            onChange={(e) => setNForm({ ...nForm, title: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#64748B]">Subject</span>
                          <select
                            value={nForm.subject}
                            onChange={(e) =>
                              setNForm({ ...nForm, subject: e.target.value as SubjectName })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                          >
                            {SUBJECT_LIST.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#64748B]">Chapter *</span>
                          <input
                            type="text"
                            required
                            value={nForm.chapter}
                            onChange={(e) => setNForm({ ...nForm, chapter: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#64748B]">Exam Category</span>
                          <select
                            value={nForm.examCategory}
                            onChange={(e) =>
                              setNForm({ ...nForm, examCategory: e.target.value as ExamCategory })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                          >
                            {EXAM_LIST.map((ex) => (
                              <option key={ex} value={ex}>
                                {ex}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#64748B]">Assign Course</span>
                          <select
                            value={nForm.courseId}
                            onChange={(e) => setNForm({ ...nForm, courseId: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                          >
                            <option value="">All Students</option>
                            {courses.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.title}
                              </option>
                            ))}
                          </select>
                        </label>

                        {!editingNote && (
                          <>
                            <label className="block space-y-1 sm:col-span-2">
                              <span className="text-xs font-medium text-[#64748B]">
                                PDF File Upload (max 5 MB)
                              </span>
                              <input
                                type="file"
                                accept="application/pdf,.pdf"
                                onChange={handlePdfFileSelect}
                                className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-sm bg-white file:mr-3 file:rounded-lg file:border-0 file:bg-[#2563EB]/10 file:px-3 file:py-1 file:text-xs file:font-medium file:text-[#2563EB]"
                              />
                              {nForm.fileName && (
                                <p className="text-xs text-emerald-700">Attached: {nForm.fileName}</p>
                              )}
                            </label>
                            <label className="block space-y-1">
                              <span className="text-xs font-medium text-[#64748B]">
                                Or External PDF URL
                              </span>
                              <input
                                type="url"
                                placeholder="https://..."
                                value={nForm.pdfUrl}
                                onChange={(e) => setNForm({ ...nForm, pdfUrl: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                              />
                            </label>
                          </>
                        )}

                        <label className="block space-y-1 sm:col-span-3">
                          <span className="text-xs font-medium text-[#64748B]">Short Description</span>
                          <input
                            type="text"
                            value={nForm.description}
                            onChange={(e) => setNForm({ ...nForm, description: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                          />
                        </label>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <label className="flex items-center gap-2 text-sm text-[#172033]">
                          <input
                            type="checkbox"
                            checked={nForm.allowDownload}
                            onChange={(e) =>
                              setNForm({ ...nForm, allowDownload: e.target.checked })
                            }
                          />
                          <span>Allow students to download PDF</span>
                        </label>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setShowNoteForm(false)}
                            className="px-4 py-2 rounded-xl border border-slate-200 text-sm text-[#64748B] cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={busy}
                            className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-sm font-medium cursor-pointer"
                          >
                            {editingNote ? "Update Note" : "Publish Note"}
                          </button>
                        </div>
                      </div>
                    </form>
                  )}

                  <div className="soft-card rounded-2xl overflow-hidden">
                    {notes.length === 0 ? (
                      <p className="px-4 py-10 text-center text-sm text-[#64748B]">
                        No custom PDF notes uploaded yet. 98 built-in chapter notes remain available to students in the Notes Library.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-[#64748B]">
                            <tr>
                              <th className="px-4 py-3">Title & Chapter</th>
                              <th className="px-4 py-3">Subject</th>
                              <th className="px-4 py-3">Exam</th>
                              <th className="px-4 py-3">Download</th>
                              <th className="px-4 py-3">Uploaded</th>
                              <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {notes.map((n) => (
                              <tr key={n.id} className="hover:bg-slate-50/70">
                                <td className="px-4 py-3">
                                  <p className="font-medium text-[#172033]">{n.title}</p>
                                  <p className="text-xs text-[#64748B]">{n.chapter}</p>
                                </td>
                                <td className="px-4 py-3 text-[#64748B]">{n.subject}</td>
                                <td className="px-4 py-3 text-[#64748B]">{n.examCategory}</td>
                                <td className="px-4 py-3 text-xs">
                                  <span
                                    className={
                                      n.allowDownload !== false
                                        ? "text-emerald-700 font-medium"
                                        : "text-[#64748B]"
                                    }
                                  >
                                    {n.allowDownload !== false ? "Allowed" : "View Only"}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-[#64748B]">
                                  {formatDate(n.uploadedAt)}
                                </td>
                                <td className="px-4 py-3">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => openEditNote(n)}
                                      className="p-1.5 rounded-lg text-[#64748B] hover:bg-slate-100 cursor-pointer"
                                    >
                                      <Edit3 className="w-4 h-4" />
                                    </button>
                                    {confirmDeleteKey === `nt_${n.id}` ? (
                                      <div className="flex items-center gap-1">
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteNote(n.id)}
                                          className="px-2 py-1 rounded-lg bg-rose-600 text-white text-xs cursor-pointer"
                                        >
                                          Confirm
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setConfirmDeleteKey(null)}
                                          className="text-xs text-[#64748B] cursor-pointer"
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteKey(`nt_${n.id}`)}
                                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ==================== ANNOUNCEMENTS ==================== */}
              {tab === "announcements" && (
                <div className="space-y-5">
                  <form onSubmit={submitAnnouncement} className="soft-card rounded-2xl p-5 space-y-4">
                    <h3 className="text-base font-semibold text-[#172033]">Post Announcement</h3>
                    <div className="grid sm:grid-cols-3 gap-4">
                      <input
                        type="text"
                        required
                        placeholder="Announcement title"
                        value={annForm.title}
                        onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
                        className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 text-sm"
                      />
                      <select
                        value={annForm.audience}
                        onChange={(e) =>
                          setAnnForm({
                            ...annForm,
                            audience: e.target.value as "all" | ExamCategory,
                          })
                        }
                        className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                      >
                        <option value="all">All Students</option>
                        {EXAM_LIST.map((ex) => (
                          <option key={ex} value={ex}>
                            {ex} Only
                          </option>
                        ))}
                      </select>
                    </div>
                    <textarea
                      rows={2}
                      required
                      placeholder="Write message for students..."
                      value={annForm.message}
                      onChange={(e) => setAnnForm({ ...annForm, message: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={busy}
                        className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-sm font-medium cursor-pointer"
                      >
                        Publish Announcement
                      </button>
                    </div>
                  </form>

                  <div className="space-y-3">
                    {announcements.length === 0 ? (
                      <p className="text-sm text-[#64748B] py-6 text-center">
                        No announcements posted yet.
                      </p>
                    ) : (
                      announcements.map((a) => (
                        <div
                          key={a.id}
                          className="soft-card rounded-2xl p-4 flex items-start justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-[#2563EB]">
                              {a.audience === "all" ? "All Students" : a.audience} ·{" "}
                              {formatDate(a.createdAt)}
                            </p>
                            <h4 className="text-sm font-semibold text-[#172033]">{a.title}</h4>
                            <p className="text-sm text-[#64748B]">{a.message}</p>
                          </div>
                          {confirmDeleteKey === `an_${a.id}` ? (
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleDeleteAnnouncement(a.id)}
                                className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs cursor-pointer"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteKey(null)}
                                className="text-xs text-[#64748B] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKey(`an_${a.id}`)}
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 shrink-0 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* ==================== ANALYTICS ==================== */}
              {tab === "analytics" && analytics && (
                <div className="space-y-6">
                  <div className="soft-card rounded-2xl p-5">
                    <h2 className="text-base font-semibold text-[#172033] mb-4">
                      Test Participation & Average Accuracy
                    </h2>
                    {analytics.testParticipation.length > 0 ? (
                      <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={analytics.testParticipation.slice(0, 12)}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                            <XAxis
                              dataKey="title"
                              tick={{ fill: "#64748B", fontSize: 11 }}
                              interval={0}
                              angle={-15}
                              textAnchor="end"
                              height={56}
                            />
                            <YAxis tick={{ fill: "#64748B", fontSize: 12 }} />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "#FFFFFF",
                                border: "1px solid #E2E8F0",
                                borderRadius: "12px",
                                fontSize: "12px",
                              }}
                            />
                            <Bar dataKey="attempts" name="Attempts" fill="#2563EB" radius={[6, 6, 0, 0]} />
                            <Bar dataKey="avgAccuracy" name="Avg Accuracy %" fill="#7C3AED" radius={[6, 6, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <p className="text-sm text-[#64748B] py-10 text-center">
                        No submitted test attempts recorded yet.
                      </p>
                    )}
                  </div>

                  <div className="grid lg:grid-cols-2 gap-6">
                    <div className="soft-card rounded-2xl overflow-hidden">
                      <div className="px-5 py-4 border-b border-slate-200">
                        <h3 className="text-base font-semibold text-[#172033]">
                          Student Performance Report
                        </h3>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-[#64748B]">
                            <tr>
                              <th className="px-4 py-3">Student</th>
                              <th className="px-4 py-3">Attempts</th>
                              <th className="px-4 py-3">Avg Score</th>
                              <th className="px-4 py-3">Best Accuracy</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {analytics.studentPerformance.length === 0 ? (
                              <tr>
                                <td colSpan={4} className="px-4 py-8 text-center text-[#64748B]">
                                  No performance data yet.
                                </td>
                              </tr>
                            ) : (
                              analytics.studentPerformance.map((sp) => (
                                <tr key={sp.studentId}>
                                  <td className="px-4 py-3">
                                    <p className="font-medium text-[#172033]">{sp.name}</p>
                                    <p className="text-xs text-[#64748B]">{sp.examTarget}</p>
                                  </td>
                                  <td className="px-4 py-3 tabular-nums">{sp.attempts}</td>
                                  <td className="px-4 py-3 tabular-nums text-[#2563EB] font-medium">
                                    {sp.avgScorePercent}%
                                  </td>
                                  <td className="px-4 py-3 tabular-nums text-emerald-700 font-medium">
                                    {sp.bestAccuracy}%
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="soft-card rounded-2xl overflow-hidden">
                      <div className="px-5 py-4 border-b border-slate-200">
                        <h3 className="text-base font-semibold text-[#172033]">
                          Course-wise Report
                        </h3>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-[#64748B]">
                            <tr>
                              <th className="px-4 py-3">Course</th>
                              <th className="px-4 py-3">Exam</th>
                              <th className="px-4 py-3">Enrolled</th>
                              <th className="px-4 py-3">Avg Score</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {analytics.courseStats.map((cs) => (
                              <tr key={cs.courseId}>
                                <td className="px-4 py-3 font-medium text-[#172033]">
                                  {cs.title}
                                </td>
                                <td className="px-4 py-3 text-[#64748B]">{cs.examCategory}</td>
                                <td className="px-4 py-3 tabular-nums">{cs.enrolledCount}</td>
                                <td className="px-4 py-3 tabular-nums text-[#7C3AED] font-medium">
                                  {cs.avgScorePercent}%
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};
