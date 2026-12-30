import express, { Request, Response, NextFunction } from "express";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const DATA_DIR = path.join(process.cwd(), ".data");
const STUDENTS_BACKUP_FILE = path.join(DATA_DIR, "students_backup.json");
const ADMIN_AUTH_FILE = path.join(DATA_DIR, "admin_auth.json");
const VIEW_LOGS_FILE = path.join(DATA_DIR, "visitor_logs.json");
const COURSES_FILE = path.join(DATA_DIR, "courses.json");
const ENROLLMENTS_FILE = path.join(DATA_DIR, "enrollments.json");
const MOCK_TESTS_FILE = path.join(DATA_DIR, "mock_tests.json");
const QUESTIONS_FILE = path.join(DATA_DIR, "questions.json");
const ATTEMPTS_FILE = path.join(DATA_DIR, "test_attempts.json");
const NOTES_FILE = path.join(DATA_DIR, "notes.json");
const BOOKMARKS_FILE = path.join(DATA_DIR, "bookmarks.json");
const ANNOUNCEMENTS_FILE = path.join(DATA_DIR, "announcements.json");
const PASSWORD_RESETS_FILE = path.join(DATA_DIR, "password_resets.json");
const SESSIONS_FILE = path.join(DATA_DIR, "sessions.json");

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJsonArray<T = any>(filePath: string, fallback: T[] = []): T[] {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonArray<T = any>(filePath: string, list: T[]): void {
  ensureDataDir();
  fs.writeFileSync(filePath, JSON.stringify(list, null, 2), "utf8");
}

function safeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
}

function normalizeExam(exam: any): "MHT-CET" | "NEET" | "JEE" | "11th" | "12th" {
  const s = String(exam || "").toUpperCase().replace(/_/g, "-");
  if (s.includes("NEET")) return "NEET";
  if (s.includes("JEE")) return "JEE";
  if (s === "11TH") return "11th";
  if (s === "12TH") return "12th";
  return "MHT-CET";
}

function isSafeHttpUrl(url: string): boolean {
  const u = String(url || "").trim();
  if (!u) return true;
  return u.startsWith("https://") || u.startsWith("http://") || u.startsWith("/");
}

// ------------------------------------------------------------------
// Password Hashing (salted scrypt + constant-time verification)
// ------------------------------------------------------------------
function hashSecret(plain: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(String(plain), salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

function verifySecret(plain: string, stored: string): boolean {
  if (!plain || !stored) return false;
  if (stored.startsWith("scrypt:")) {
    const parts = stored.split(":");
    if (parts.length !== 3) return false;
    const [, salt, hexHash] = parts;
    const derived = crypto.scryptSync(String(plain), salt, 64);
    const expected = Buffer.from(hexHash, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }
  const a = Buffer.from(String(plain));
  const b = Buffer.from(String(stored));
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// ------------------------------------------------------------------
// RBAC Sessions (Super Admin, Admin, Student) — in-memory Bearer tokens
// ------------------------------------------------------------------
interface SessionEntry {
  token: string;
  userId: string;
  role: "super_admin" | "admin" | "student";
  name: string;
  email?: string;
  mobile?: string;
  expiresAt: number;
}

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

function loadSessionsMap(): Map<string, SessionEntry> {
  const map = new Map<string, SessionEntry>();
  const now = Date.now();
  const list = readJsonArray<SessionEntry>(SESSIONS_FILE, []);
  for (const s of list) {
    if (s?.token && typeof s.expiresAt === "number" && s.expiresAt > now) {
      map.set(s.token, s);
    }
  }
  return map;
}

const activeSessions = loadSessionsMap();

function persistSessions(): void {
  const now = Date.now();
  const valid: SessionEntry[] = [];
  for (const [k, v] of activeSessions.entries()) {
    if (v.expiresAt > now) {
      valid.push(v);
    } else {
      activeSessions.delete(k);
    }
  }
  writeJsonArray(SESSIONS_FILE, valid.slice(-200));
}

interface AdminAuthStore {
  passcodeHash: string;
  claimedAt: number;
  name?: string;
  email?: string;
  role?: "super_admin" | "admin";
}

function readClaimedAdminAuth(): AdminAuthStore | null {
  try {
    if (!fs.existsSync(ADMIN_AUTH_FILE)) return null;
    const parsed = JSON.parse(fs.readFileSync(ADMIN_AUTH_FILE, "utf8"));
    if (parsed && typeof parsed.passcodeHash === "string" && parsed.passcodeHash.startsWith("scrypt:")) {
      return parsed as AdminAuthStore;
    }
  } catch {}
  return null;
}

function getAdminConfigState(): { configured: boolean; source: "env" | "claimed" | "none" } {
  const envPass = String(process.env.ADMIN_PASSCODE || "").trim();
  if (envPass.length > 0) return { configured: true, source: "env" };
  if (readClaimedAdminAuth()) return { configured: true, source: "claimed" };
  return { configured: false, source: "none" };
}

function issueSession(payload: Omit<SessionEntry, "token" | "expiresAt">): string {
  const token = crypto.randomBytes(32).toString("hex");
  activeSessions.set(token, {
    ...payload,
    token,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
  persistSessions();
  return token;
}

function extractBearerToken(req: Request): string | null {
  const auth = String(req.headers.authorization || "");
  if (!auth.toLowerCase().startsWith("bearer ")) return null;
  const token = auth.slice(7).trim();
  return token.length > 0 ? token : null;
}

function getSession(req: Request): SessionEntry | null {
  const token = extractBearerToken(req);
  if (!token) return null;
  const session = activeSessions.get(token);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    activeSessions.delete(token);
    persistSessions();
    return null;
  }
  return session;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const session = getSession(req);
  if (!session || (session.role !== "admin" && session.role !== "super_admin")) {
    res.status(401).json({ success: false, error: "Admin sign-in required." });
    return;
  }
  (req as any).session = session;
  next();
}

function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const session = getSession(req);
  if (!session) {
    res.status(401).json({ success: false, error: "Please sign in to continue." });
    return;
  }
  (req as any).session = session;
  next();
}

// ------------------------------------------------------------------
// Rate Limiter
// ------------------------------------------------------------------
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function createRateLimiter(bucketName: string, maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const key = `${bucketName}:${ip}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    if (bucket.count >= maxRequests) {
      res.status(429).json({ success: false, error: "Too many requests. Please try again shortly." });
      return;
    }
    bucket.count += 1;
    next();
  };
}

// ------------------------------------------------------------------
// Seed Default Academic Structure (Courses, Announcements) if empty
// Never touches or overwrites existing students_backup.json!
// ------------------------------------------------------------------
function ensureInitialCatalog(): void {
  ensureDataDir();

  if (!fs.existsSync(COURSES_FILE)) {
    const now = Date.now();
    const defaultCourses = [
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
        createdAt: now - 86400000 * 30,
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
        createdAt: now - 86400000 * 28,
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
        createdAt: now - 86400000 * 25,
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
        createdAt: now - 86400000 * 20,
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
        createdAt: now - 86400000 * 14,
      },
    ];
    writeJsonArray(COURSES_FILE, defaultCourses);
  }

  if (!fs.existsSync(ANNOUNCEMENTS_FILE)) {
    writeJsonArray(ANNOUNCEMENTS_FILE, [
      {
        id: "ann_welcome",
        title: "Welcome to the New Mi Marathiwala Classes Portal",
        message:
          "Explore structured courses, auto-saved mock tests with instant analytics, and chapter-wise study notes across Physics, Chemistry, Mathematics, and Biology.",
        audience: "all",
        createdBy: "Mi Marathiwala Classes",
        createdAt: Date.now() - 3600 * 1000 * 6,
      },
      {
        id: "ann_mock_schedule",
        title: "Weekly Full-Length Mock Test Series Active",
        message:
          "Attempt MHT-CET, NEET, and JEE mock tests under timed conditions. Your answers are automatically saved so you can resume without losing progress.",
        audience: "all",
        createdBy: "Academic Team",
        createdAt: Date.now() - 3600 * 1000 * 2,
      },
    ]);
  }
}

// ------------------------------------------------------------------
// Student Storage Helpers (preserves existing .data/students_backup.json)
// ------------------------------------------------------------------
function normalizeStudentBackupKey(student: any): string {
  const mobile = String(student?.mobile || "").replace(/\D/g, "");
  if (mobile.length >= 10) return `mob_${mobile.slice(-10)}`;
  if (student?.id) return `id_${String(student.id)}`;
  return `rec_${Date.now()}_${Math.random()}`;
}

function isDummyServerStudent(s: any): boolean {
  if (!s || typeof s !== "object") return true;
  const id = String(s.id || "").trim();
  const name = String(s.name || "").trim().toLowerCase();
  const digits = String(s.mobile || "").replace(/\D/g, "").slice(-10);
  if (s.role === "admin" || s.role === "super_admin" || id === "super_admin_master") return true;
  if (
    id.startsWith("demo_") ||
    id.startsWith("stud_inst_") ||
    id.startsWith("inst_") ||
    id.startsWith("vip-") ||
    /^stud_10\d\d$/.test(id)
  ) {
    return true;
  }
  if (digits.length < 10 || digits === "9800000000" || digits === "9999999999") return true;
  if (
    name === "demo student" ||
    name === "fast demo student" ||
    name.startsWith("free demo student") ||
    name.startsWith("vip student") ||
    name.includes("topper student") ||
    name.includes("neet aspirant") ||
    name === "amit joshi (jee main)"
  ) {
    return true;
  }
  return false;
}

function sanitizeStudentForOutput(student: any): any {
  const { password: _pw, passwordHash: _pwh, ...safe } = student || {};
  const isActive = safe.isActive !== undefined ? Boolean(safe.isActive) : true;
  return {
    ...safe,
    name: String(safe.name || "Student").trim(),
    examTarget: normalizeExam(safe.examTarget),
    isActive,
    role: "student",
    isApproved: safe.isApproved !== undefined ? Boolean(safe.isApproved) : true,
  };
}

function readServerStudents(): any[] {
  try {
    if (!fs.existsSync(STUDENTS_BACKUP_FILE)) return [];
    const raw = fs.readFileSync(STUDENTS_BACKUP_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    let upgraded = false;
    const migrated = parsed.map((s) => {
      if (s && typeof s === "object" && typeof s.password === "string" && s.password.length > 0 && !s.passwordHash) {
        upgraded = true;
        const { password, ...rest } = s;
        return {
          ...rest,
          passwordHash: password.startsWith("scrypt:") ? password : hashSecret(password),
        };
      }
      return s;
    });
    if (upgraded) {
      writeServerStudents(migrated);
    }
    return migrated;
  } catch (err) {
    console.warn("[ServerBackup] Failed reading students backup:", err);
    return [];
  }
}

function writeServerStudents(list: any[]): void {
  try {
    ensureDataDir();
    fs.writeFileSync(STUDENTS_BACKUP_FILE, JSON.stringify(list, null, 2), "utf8");
  } catch (err) {
    console.warn("[ServerBackup] Failed writing students backup:", err);
  }
}

function readServerViewLogs(): any[] {
  return readJsonArray(VIEW_LOGS_FILE, []);
}

function writeServerViewLogs(list: any[]): void {
  writeJsonArray(VIEW_LOGS_FILE, list.slice(0, 300));
}

async function startServer() {
  ensureInitialCatalog();

  const app = express();
  const PORT = 3000;

  app.disable("x-powered-by");
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    res.setHeader("X-DNS-Prefetch-Control", "off");
    next();
  });

  app.use(express.json({ limit: "10mb" }));

  const authRateLimit = createRateLimiter("auth", 25, 60_000);
  const writeRateLimit = createRateLimiter("write", 60, 60_000);
  const geminiRateLimit = createRateLimiter("gemini", 15, 60_000);

  // Lazy Initialize Gemini AI client
  let aiClient: GoogleGenAI | null = null;
  function getAI(): GoogleGenAI {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY is not configured in the environment");
      }
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } },
      });
    }
    return aiClient;
  }

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // ------------------------------------------------------------------
  // PUBLIC CATALOG (Courses, Published Mock Tests, Notes meta, Announcements, Leaderboard)
  // ------------------------------------------------------------------
  app.get("/api/public/catalog", (_req, res) => {
    const courses = readJsonArray(COURSES_FILE).filter((c: any) => c.isPublished !== false);
    const mockTests = readJsonArray(MOCK_TESTS_FILE).filter((t: any) => t.isPublished !== false);
    const rawNotes = readJsonArray(NOTES_FILE);
    const notes = rawNotes.map(({ pdfDataUrl, ...meta }: any) => ({
      ...meta,
      hasPdfFile: Boolean(pdfDataUrl || meta.pdfUrl),
    }));
    const announcements = readJsonArray(ANNOUNCEMENTS_FILE).sort(
      (a: any, b: any) => (b.createdAt || 0) - (a.createdAt || 0)
    );
    const students = readServerStudents().filter((s) => !isDummyServerStudent(s));
    const attempts = readJsonArray(ATTEMPTS_FILE).filter((a: any) => a.status === "submitted");

    const leaderboard = attempts
      .sort((a: any, b: any) => {
        const pctA = a.totalMarks > 0 ? a.score / a.totalMarks : 0;
        const pctB = b.totalMarks > 0 ? b.score / b.totalMarks : 0;
        return pctB - pctA || (b.accuracy || 0) - (a.accuracy || 0);
      })
      .slice(0, 12)
      .map((a: any) => ({
        name: String(a.studentName || "Student"),
        exam: normalizeExam(a.exam),
        testTitle: String(a.testTitle || "Mock Test"),
        score: Number(a.score || 0),
        totalMarks: Number(a.totalMarks || 0),
        accuracy: Number(a.accuracy || 0),
        submittedAt: Number(a.submittedAt || a.updatedAt || Date.now()),
      }));

    res.json({
      success: true,
      courses,
      mockTests,
      notes,
      announcements,
      leaderboard,
      stats: {
        totalStudents: students.length,
        totalCourses: courses.length,
        totalMockTests: mockTests.length,
        totalNotes: rawNotes.length,
      },
    });
  });

  // ------------------------------------------------------------------
  // ADMIN AUTH ROUTES (Super Admin / Admin)
  // ------------------------------------------------------------------
  app.get("/api/admin/status", (req, res) => {
    const state = getAdminConfigState();
    const session = getSession(req);
    const isAdmin = Boolean(session && (session.role === "admin" || session.role === "super_admin"));
    const setupAllowed =
      !state.configured && Boolean(String(process.env.ADMIN_SETUP_TOKEN || "").trim());
    res.json({
      ...state,
      setupAllowed,
      authenticated: isAdmin,
      admin: isAdmin ? { id: session!.userId, name: session!.name, role: session!.role, email: session!.email } : null,
    });
  });

  app.post("/api/admin/setup", authRateLimit, (req, res) => {
    const state = getAdminConfigState();
    if (state.configured) {
      res.status(409).json({
        success: false,
        error: "Admin account is already configured. Please sign in.",
      });
      return;
    }
    const envSetupToken = String(process.env.ADMIN_SETUP_TOKEN || "").trim();
    const providedToken = String(req.body?.setupToken || "").trim();
    if (!envSetupToken) {
      res.status(403).json({
        success: false,
        error:
          "Public Admin setup is disabled for security. Configure ADMIN_EMAIL and ADMIN_PASSCODE in server Secrets / environment variables.",
      });
      return;
    }
    if (!providedToken || !verifySecret(providedToken, envSetupToken)) {
      res.status(403).json({
        success: false,
        error: "Invalid setup token. Only the site owner with ADMIN_SETUP_TOKEN can initialize Super Admin.",
      });
      return;
    }
    const passcode = String(req.body?.passcode || "").trim();
    const name = String(req.body?.name || "Super Admin").trim().slice(0, 80);
    const email = String(req.body?.email || "mimarathivalaclasses@gmail.com")
      .trim()
      .toLowerCase()
      .slice(0, 120);
    if (!email || !email.includes("@")) {
      res.status(400).json({ success: false, error: "Please enter a valid Admin email address." });
      return;
    }
    if (passcode.length < 8 || passcode.length > 128) {
      res.status(400).json({
        success: false,
        error: "Admin password must be at least 8 characters long.",
      });
      return;
    }
    ensureDataDir();
    const record: AdminAuthStore = {
      passcodeHash: hashSecret(passcode),
      claimedAt: Date.now(),
      name,
      email,
      role: "super_admin",
    };
    fs.writeFileSync(ADMIN_AUTH_FILE, JSON.stringify(record, null, 2), { encoding: "utf8", flag: "wx" });
    const token = issueSession({
      userId: "super_admin",
      role: "super_admin",
      name,
      email,
    });
    res.json({
      success: true,
      token,
      admin: { id: "super_admin", name, email, role: "super_admin" },
    });
  });

  app.post("/api/admin/login", authRateLimit, (req, res) => {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const passcode = String(req.body?.passcode || "").trim();
    if (!email || !passcode) {
      res.status(400).json({
        success: false,
        error: "Please enter both Admin Email and Admin Password.",
      });
      return;
    }
    const envPass = String(process.env.ADMIN_PASSCODE || "").trim();
    const envEmail = String(process.env.ADMIN_EMAIL || "mimarathivalaclasses@gmail.com")
      .trim()
      .toLowerCase();
    if (envPass.length > 0) {
      if (!verifySecret(email, envEmail) || !verifySecret(passcode, envPass)) {
        res.status(401).json({ success: false, error: "Invalid Admin email or password." });
        return;
      }
      const token = issueSession({
        userId: "super_admin",
        role: "super_admin",
        name: "Super Admin",
        email: envEmail,
      });
      res.json({
        success: true,
        token,
        admin: { id: "super_admin", name: "Super Admin", email: envEmail, role: "super_admin" },
      });
      return;
    }
    const claimed = readClaimedAdminAuth();
    if (!claimed) {
      res.status(403).json({
        success: false,
        error:
          "Admin access is locked for security. Set ADMIN_EMAIL and ADMIN_PASSCODE in server Secrets / environment variables.",
      });
      return;
    }
    const expectedEmail = String(claimed.email || "mimarathivalaclasses@gmail.com")
      .trim()
      .toLowerCase();
    if (!verifySecret(email, expectedEmail) || !verifySecret(passcode, claimed.passcodeHash)) {
      res.status(401).json({ success: false, error: "Invalid Admin email or password." });
      return;
    }
    const token = issueSession({
      userId: "super_admin",
      role: claimed.role || "super_admin",
      name: claimed.name || "Super Admin",
      email: expectedEmail,
    });
    res.json({
      success: true,
      token,
      admin: {
        id: "super_admin",
        name: claimed.name || "Super Admin",
        email: expectedEmail,
        role: claimed.role || "super_admin",
      },
    });
  });

  app.post("/api/admin/logout", (req, res) => {
    const token = extractBearerToken(req);
    if (token) {
      activeSessions.delete(token);
      persistSessions();
    }
    res.json({ success: true });
  });

  app.post("/api/admin/change-password", requireAdmin, authRateLimit, (req, res) => {
    const envPass = String(process.env.ADMIN_PASSCODE || "").trim();
    if (envPass.length > 0) {
      res.status(409).json({
        success: false,
        error: "ADMIN_PASSCODE is managed by environment Secrets. Update it in your Secrets panel.",
      });
      return;
    }
    const currentPassword = String(req.body?.currentPassword || "").trim();
    const newPassword = String(req.body?.newPassword || "").trim();
    if (!currentPassword || newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({
        success: false,
        error: "Enter your current password and a new password of at least 8 characters.",
      });
      return;
    }
    const claimed = readClaimedAdminAuth();
    if (!claimed) {
      res.status(404).json({ success: false, error: "Admin account record not found." });
      return;
    }
    if (!verifySecret(currentPassword, claimed.passcodeHash)) {
      res.status(401).json({ success: false, error: "Current password is incorrect." });
      return;
    }
    ensureDataDir();
    const updated: AdminAuthStore = {
      ...claimed,
      passcodeHash: hashSecret(newPassword),
    };
    fs.writeFileSync(ADMIN_AUTH_FILE, JSON.stringify(updated, null, 2), "utf8");
    res.json({ success: true });
  });

  // ------------------------------------------------------------------
  // STUDENT AUTH, PROFILE, FORGOT PASSWORD & DPDP SELF-SERVICE
  // ------------------------------------------------------------------
  app.post("/api/students/register", writeRateLimit, (req, res) => {
    try {
      const input = req.body?.student || req.body || {};
      const name = String(input.name || "").trim().slice(0, 120);
      const digits = String(input.mobile || "").replace(/\D/g, "").slice(-10);
      const email = String(input.email || "").trim().slice(0, 120);
      const plainPassword = String(input.password || "").trim();
      const utr = String(input.paymentUtr || "").trim();

      if (!name || digits.length !== 10) {
        res.status(400).json({ success: false, error: "Please enter a valid full name and 10-digit mobile number." });
        return;
      }
      if (plainPassword.length < 6 || plainPassword.length > 128) {
        res.status(400).json({ success: false, error: "Password must be at least 6 characters long." });
        return;
      }
      if (input.consentAccepted !== true) {
        res.status(400).json({ success: false, error: "Please accept the Privacy Policy and Terms to register." });
        return;
      }
      if (utr && !/^\d{12}$/.test(utr)) {
        res.status(400).json({ success: false, error: "UTR number must be exactly 12 numeric digits." });
        return;
      }

      const existing = readServerStudents().filter((s) => !isDummyServerStudent(s));
      if (utr && existing.some((s) => s.paymentUtr && String(s.paymentUtr).trim() === utr)) {
        res.status(409).json({ success: false, error: "This 12-digit UTR number is already used on another account." });
        return;
      }

      const key = `mob_${digits}`;
      if (existing.some((s) => normalizeStudentBackupKey(s) === key)) {
        res.status(409).json({ success: false, error: "This mobile number is already registered. Please sign in." });
        return;
      }

      const id = safeId("student");
      const record = {
        id,
        name,
        mobile: digits,
        ...(email ? { email } : {}),
        passwordHash: hashSecret(plainPassword),
        role: "student",
        examTarget: normalizeExam(input.examTarget),
        className: String(input.className || "12th Standard").trim().slice(0, 120),
        batchName: String(input.batchName || "Regular Batch").trim().slice(0, 120),
        ...(utr ? { paymentUtr: utr } : {}),
        isActive: true,
        isApproved: true,
        approvalStatus: "approved",
        paymentStatus: utr ? "submitted" : "unpaid",
        enrolledCourseIds: Array.isArray(input.enrolledCourseIds) ? input.enrolledCourseIds : [],
        consentAcceptedAt: Date.now(),
        parentalConsent: Boolean(input.parentalConsent),
        privacyPolicyVersion: String(input.privacyPolicyVersion || "2026-12-v1").slice(0, 32),
        registeredAt: Date.now(),
        lastLoginAt: Date.now(),
        updatedAt: Date.now(),
      };

      existing.unshift(record);
      writeServerStudents(existing);

      const token = issueSession({
        userId: id,
        role: "student",
        name,
        mobile: digits,
        email,
      });

      res.json({ success: true, token, student: sanitizeStudentForOutput(record) });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || "Registration failed." });
    }
  });

  app.post("/api/students/login", authRateLimit, (req, res) => {
    try {
      const digits = String(req.body?.mobile || "").replace(/\D/g, "").slice(-10);
      const plainPassword = String(req.body?.password || "").trim();
      if (digits.length !== 10 || !plainPassword) {
        res.status(400).json({ success: false, error: "Valid 10-digit mobile number and password are required." });
        return;
      }

      const list = readServerStudents();
      const idx = list.findIndex((s) => normalizeStudentBackupKey(s) === `mob_${digits}`);
      if (idx < 0) {
        res.status(404).json({ success: false, error: "No student account found with this mobile number." });
        return;
      }

      const record = list[idx];
      if (record.isActive === false) {
        res.status(403).json({
          success: false,
          error: "Your account is currently deactivated. Please contact Mi Marathiwala Classes.",
        });
        return;
      }

      const storedHash = record.passwordHash || record.password || "";
      if (!verifySecret(plainPassword, storedHash)) {
        res.status(401).json({ success: false, error: "Incorrect password. Please try again." });
        return;
      }

      list[idx] = { ...record, lastLoginAt: Date.now(), updatedAt: Date.now() };
      writeServerStudents(list);

      const studentOut = sanitizeStudentForOutput(list[idx]);
      const token = issueSession({
        userId: studentOut.id,
        role: "student",
        name: studentOut.name,
        mobile: studentOut.mobile,
        email: studentOut.email,
      });

      res.json({ success: true, token, student: studentOut });
    } catch {
      res.status(500).json({ success: false, error: "Login failed." });
    }
  });

  app.post("/api/students/forgot-password", authRateLimit, (req, res) => {
    const digits = String(req.body?.mobile || "").replace(/\D/g, "").slice(-10);
    const note = String(req.body?.note || "").trim().slice(0, 200);
    if (digits.length !== 10) {
      res.status(400).json({ success: false, error: "Please enter your registered 10-digit mobile number." });
      return;
    }
    const list = readServerStudents();
    const match = list.find((s) => normalizeStudentBackupKey(s) === `mob_${digits}`);
    const requests = readJsonArray(PASSWORD_RESETS_FILE);
    requests.unshift({
      id: safeId("pwr"),
      mobile: digits,
      name: match?.name || "Unverified Visitor",
      note,
      status: "pending",
      requestedAt: Date.now(),
    });
    writeJsonArray(PASSWORD_RESETS_FILE, requests.slice(0, 100));
    res.json({
      success: true,
      message:
        "Password reset request submitted. Our admin team will verify your identity and reset your password shortly (or contact +91 93072 20454).",
    });
  });

  app.put("/api/students/profile", requireAuth, (req, res) => {
    const session: SessionEntry = (req as any).session;
    if (session.role !== "student") {
      res.status(403).json({ success: false, error: "Student account required." });
      return;
    }
    const list = readServerStudents();
    const idx = list.findIndex(
      (s) => s.id === session.userId || normalizeStudentBackupKey(s) === `mob_${session.mobile}`
    );
    if (idx < 0) {
      res.status(404).json({ success: false, error: "Student profile not found." });
      return;
    }
    const name = String(req.body?.name || list[idx].name).trim().slice(0, 120);
    const email = String(req.body?.email ?? list[idx].email ?? "").trim().slice(0, 120);
    const className = String(req.body?.className ?? list[idx].className ?? "").trim().slice(0, 120);
    const examTarget = req.body?.examTarget ? normalizeExam(req.body.examTarget) : list[idx].examTarget;

    list[idx] = {
      ...list[idx],
      name,
      ...(email ? { email } : {}),
      className,
      examTarget,
      updatedAt: Date.now(),
    };
    writeServerStudents(list);
    res.json({ success: true, student: sanitizeStudentForOutput(list[idx]) });
  });

  app.post("/api/students/change-password", requireAuth, (req, res) => {
    const session: SessionEntry = (req as any).session;
    if (session.role !== "student") {
      res.status(403).json({ success: false, error: "Student account required." });
      return;
    }
    const currentPassword = String(req.body?.currentPassword || "").trim();
    const newPassword = String(req.body?.newPassword || "").trim();
    if (newPassword.length < 6 || newPassword.length > 128) {
      res.status(400).json({ success: false, error: "New password must be at least 6 characters long." });
      return;
    }
    const list = readServerStudents();
    const idx = list.findIndex(
      (s) => s.id === session.userId || normalizeStudentBackupKey(s) === `mob_${session.mobile}`
    );
    if (idx < 0) {
      res.status(404).json({ success: false, error: "Account not found." });
      return;
    }
    const storedHash = list[idx].passwordHash || list[idx].password || "";
    if (storedHash && !verifySecret(currentPassword, storedHash)) {
      res.status(401).json({ success: false, error: "Current password is incorrect." });
      return;
    }
    const { password: _oldPw, ...rest } = list[idx];
    list[idx] = { ...rest, passwordHash: hashSecret(newPassword), updatedAt: Date.now() };
    writeServerStudents(list);
    res.json({ success: true });
  });

  app.post("/api/students/delete-self", authRateLimit, (req, res) => {
    try {
      const digits = String(req.body?.mobile || "").replace(/\D/g, "").slice(-10);
      const plainPassword = String(req.body?.password || "").trim();
      if (digits.length !== 10) {
        res.status(400).json({ success: false, error: "Valid mobile number required." });
        return;
      }
      const list = readServerStudents();
      const match = list.find((s) => normalizeStudentBackupKey(s) === `mob_${digits}`);
      if (!match) {
        res.json({ success: true, deleted: false });
        return;
      }
      const storedHash = match.passwordHash || match.password || "";
      if (storedHash && (!plainPassword || !verifySecret(plainPassword, storedHash))) {
        res.status(401).json({ success: false, error: "Please confirm your current password to delete your account." });
        return;
      }
      writeServerStudents(list.filter((s) => normalizeStudentBackupKey(s) !== `mob_${digits}`));
      res.json({ success: true, deleted: true });
    } catch {
      res.status(500).json({ success: false, error: "Could not delete account." });
    }
  });

  // ------------------------------------------------------------------
  // COURSES & ENROLLMENTS
  // ------------------------------------------------------------------
  app.get("/api/courses", (_req, res) => {
    res.json({ success: true, courses: readJsonArray(COURSES_FILE) });
  });

  app.post("/api/admin/courses", requireAdmin, (req, res) => {
    const b = req.body || {};
    const title = String(b.title || "").trim().slice(0, 140);
    if (!title) {
      res.status(400).json({ success: false, error: "Course title is required." });
      return;
    }
    const list = readJsonArray(COURSES_FILE);
    const course = {
      id: safeId("course"),
      title,
      examCategory: normalizeExam(b.examCategory),
      batchName: String(b.batchName || "Standard Batch").trim().slice(0, 100),
      description: String(b.description || "").trim().slice(0, 800),
      subjects: Array.isArray(b.subjects) && b.subjects.length > 0 ? b.subjects : ["Physics", "Chemistry"],
      fee: Number(b.fee) >= 0 ? Number(b.fee) : 0,
      durationLabel: String(b.durationLabel || "Full Academic Year").trim().slice(0, 60),
      totalLessons: Math.max(0, Number(b.totalLessons) || 0),
      totalTests: Math.max(0, Number(b.totalTests) || 0),
      instructor: String(b.instructor || "Mi Marathiwala Faculty").trim().slice(0, 100),
      isPublished: b.isPublished !== false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    list.unshift(course);
    writeJsonArray(COURSES_FILE, list);
    res.json({ success: true, course });
  });

  app.put("/api/admin/courses/:id", requireAdmin, (req, res) => {
    const id = req.params.id;
    const list = readJsonArray(COURSES_FILE);
    const idx = list.findIndex((c: any) => c.id === id);
    if (idx < 0) {
      res.status(404).json({ success: false, error: "Course not found." });
      return;
    }
    const b = req.body || {};
    list[idx] = {
      ...list[idx],
      ...(b.title ? { title: String(b.title).trim().slice(0, 140) } : {}),
      ...(b.examCategory ? { examCategory: normalizeExam(b.examCategory) } : {}),
      ...(b.batchName !== undefined ? { batchName: String(b.batchName).trim().slice(0, 100) } : {}),
      ...(b.description !== undefined ? { description: String(b.description).trim().slice(0, 800) } : {}),
      ...(Array.isArray(b.subjects) ? { subjects: b.subjects } : {}),
      ...(b.fee !== undefined ? { fee: Math.max(0, Number(b.fee) || 0) } : {}),
      ...(b.durationLabel !== undefined ? { durationLabel: String(b.durationLabel).trim().slice(0, 60) } : {}),
      ...(b.totalLessons !== undefined ? { totalLessons: Math.max(0, Number(b.totalLessons) || 0) } : {}),
      ...(b.totalTests !== undefined ? { totalTests: Math.max(0, Number(b.totalTests) || 0) } : {}),
      ...(b.instructor !== undefined ? { instructor: String(b.instructor).trim().slice(0, 100) } : {}),
      ...(b.isPublished !== undefined ? { isPublished: Boolean(b.isPublished) } : {}),
      updatedAt: Date.now(),
    };
    writeJsonArray(COURSES_FILE, list);
    res.json({ success: true, course: list[idx] });
  });

  app.delete("/api/admin/courses/:id", requireAdmin, (req, res) => {
    const list = readJsonArray(COURSES_FILE).filter((c: any) => c.id !== req.params.id);
    writeJsonArray(COURSES_FILE, list);
    res.json({ success: true });
  });

  app.get("/api/enrollments", requireAuth, (req, res) => {
    const session: SessionEntry = (req as any).session;
    const all = readJsonArray(ENROLLMENTS_FILE);
    if (session.role === "admin" || session.role === "super_admin") {
      res.json({ success: true, enrollments: all });
      return;
    }
    const mine = all.filter(
      (e: any) => e.studentId === session.userId || (session.mobile && e.studentMobile === session.mobile)
    );
    res.json({ success: true, enrollments: mine });
  });

  app.post("/api/enrollments", requireAuth, writeRateLimit, (req, res) => {
    const session: SessionEntry = (req as any).session;
    const courseId = String(req.body?.courseId || "").trim();
    const targetStudentId =
      session.role === "student" ? session.userId : String(req.body?.studentId || "").trim();
    const targetMobile =
      session.role === "student" ? session.mobile : String(req.body?.studentMobile || "").trim();

    if (!courseId || !targetStudentId) {
      res.status(400).json({ success: false, error: "Course and student are required." });
      return;
    }

    const list = readJsonArray(ENROLLMENTS_FILE);
    const exists = list.find(
      (e: any) => e.courseId === courseId && (e.studentId === targetStudentId || (targetMobile && e.studentMobile === targetMobile))
    );
    if (exists) {
      res.json({ success: true, enrollment: exists, alreadyEnrolled: true });
      return;
    }

    const enrollment = {
      id: safeId("enr"),
      studentId: targetStudentId,
      studentMobile: targetMobile || "",
      courseId,
      enrolledAt: Date.now(),
      status: "active",
      progressPercent: 0,
    };
    list.unshift(enrollment);
    writeJsonArray(ENROLLMENTS_FILE, list);
    res.json({ success: true, enrollment });
  });

  app.delete("/api/admin/enrollments/:id", requireAdmin, (req, res) => {
    const list = readJsonArray(ENROLLMENTS_FILE).filter((e: any) => e.id !== req.params.id);
    writeJsonArray(ENROLLMENTS_FILE, list);
    res.json({ success: true });
  });

  // ------------------------------------------------------------------
  // MOCK TESTS & QUESTIONS
  // ------------------------------------------------------------------
  app.get("/api/mock-tests", (req, res) => {
    const session = getSession(req);
    const isAdmin = Boolean(session && (session.role === "admin" || session.role === "super_admin"));
    const all = readJsonArray(MOCK_TESTS_FILE);
    res.json({
      success: true,
      mockTests: isAdmin ? all : all.filter((t: any) => t.isPublished !== false),
    });
  });

  app.get("/api/mock-tests/:id/questions", (req, res) => {
    const testId = req.params.id;
    const questions = readJsonArray(QUESTIONS_FILE).filter((q: any) => q.testId === testId);
    res.json({ success: true, questions });
  });

  app.post("/api/admin/mock-tests", requireAdmin, (req, res) => {
    const b = req.body || {};
    const title = String(b.title || "").trim().slice(0, 160);
    if (!title) {
      res.status(400).json({ success: false, error: "Test title is required." });
      return;
    }
    const list = readJsonArray(MOCK_TESTS_FILE);
    const test = {
      id: safeId("test"),
      title,
      exam: normalizeExam(b.exam),
      testType: String(b.testType || "Full-Length"),
      subjects: Array.isArray(b.subjects) && b.subjects.length > 0 ? b.subjects : ["Physics", "Chemistry"],
      chapter: b.chapter ? String(b.chapter).trim().slice(0, 120) : "",
      courseId: b.courseId ? String(b.courseId).trim() : "",
      durationMinutes: Math.max(5, Math.min(360, Number(b.durationMinutes) || 60)),
      totalMarks: Math.max(1, Number(b.totalMarks) || 100),
      positiveMarks: Number(b.positiveMarks) > 0 ? Number(b.positiveMarks) : 4,
      negativeMarks: Number(b.negativeMarks) >= 0 ? Number(b.negativeMarks) : 0,
      questionCount: 0,
      isPublished: Boolean(b.isPublished),
      description: String(b.description || "").trim().slice(0, 500),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    list.unshift(test);
    writeJsonArray(MOCK_TESTS_FILE, list);
    res.json({ success: true, mockTest: test });
  });

  app.put("/api/admin/mock-tests/:id", requireAdmin, (req, res) => {
    const list = readJsonArray(MOCK_TESTS_FILE);
    const idx = list.findIndex((t: any) => t.id === req.params.id);
    if (idx < 0) {
      res.status(404).json({ success: false, error: "Mock test not found." });
      return;
    }
    const b = req.body || {};
    list[idx] = {
      ...list[idx],
      ...(b.title ? { title: String(b.title).trim().slice(0, 160) } : {}),
      ...(b.exam ? { exam: normalizeExam(b.exam) } : {}),
      ...(b.testType ? { testType: String(b.testType) } : {}),
      ...(Array.isArray(b.subjects) ? { subjects: b.subjects } : {}),
      ...(b.chapter !== undefined ? { chapter: String(b.chapter).trim().slice(0, 120) } : {}),
      ...(b.courseId !== undefined ? { courseId: String(b.courseId).trim() } : {}),
      ...(b.durationMinutes !== undefined ? { durationMinutes: Math.max(5, Number(b.durationMinutes) || 60) } : {}),
      ...(b.totalMarks !== undefined ? { totalMarks: Math.max(1, Number(b.totalMarks) || 100) } : {}),
      ...(b.positiveMarks !== undefined ? { positiveMarks: Math.max(1, Number(b.positiveMarks) || 1) } : {}),
      ...(b.negativeMarks !== undefined ? { negativeMarks: Math.max(0, Number(b.negativeMarks) || 0) } : {}),
      ...(b.isPublished !== undefined ? { isPublished: Boolean(b.isPublished) } : {}),
      ...(b.description !== undefined ? { description: String(b.description).trim().slice(0, 500) } : {}),
      updatedAt: Date.now(),
    };
    writeJsonArray(MOCK_TESTS_FILE, list);
    res.json({ success: true, mockTest: list[idx] });
  });

  app.delete("/api/admin/mock-tests/:id", requireAdmin, (req, res) => {
    const id = req.params.id;
    writeJsonArray(MOCK_TESTS_FILE, readJsonArray(MOCK_TESTS_FILE).filter((t: any) => t.id !== id));
    writeJsonArray(QUESTIONS_FILE, readJsonArray(QUESTIONS_FILE).filter((q: any) => q.testId !== id));
    res.json({ success: true });
  });

  app.post("/api/admin/questions", requireAdmin, (req, res) => {
    const b = req.body || {};
    const questionText = String(b.questionText || "").trim();
    const options = Array.isArray(b.options) ? b.options.map((o: any) => String(o || "").trim()) : [];
    const correctOption = Number(b.correctOption);
    if (!questionText || options.length !== 4 || options.some((o: string) => !o)) {
      res.status(400).json({ success: false, error: "Question text and all 4 options are required." });
      return;
    }
    if (isNaN(correctOption) || correctOption < 0 || correctOption > 3) {
      res.status(400).json({ success: false, error: "Select a valid correct option (A, B, C, or D)." });
      return;
    }
    const questions = readJsonArray(QUESTIONS_FILE);
    const question = {
      id: safeId("q"),
      testId: String(b.testId || "").trim(),
      exam: normalizeExam(b.exam),
      subject: String(b.subject || "Physics"),
      chapter: String(b.chapter || "General").trim().slice(0, 120),
      difficulty: ["Easy", "Medium", "Hard"].includes(b.difficulty) ? b.difficulty : "Medium",
      questionText,
      options,
      correctOption,
      explanation: String(b.explanation || "Explanation will be updated soon.").trim(),
      formula: String(b.formula || "").trim(),
      marks: Number(b.marks) > 0 ? Number(b.marks) : 4,
      negativeMarks: Number(b.negativeMarks) >= 0 ? Number(b.negativeMarks) : 0,
      createdAt: Date.now(),
    };
    questions.push(question);
    writeJsonArray(QUESTIONS_FILE, questions);

    // Update parent test questionCount
    if (question.testId) {
      const tests = readJsonArray(MOCK_TESTS_FILE);
      const tIdx = tests.findIndex((t: any) => t.id === question.testId);
      if (tIdx >= 0) {
        tests[tIdx].questionCount = questions.filter((q: any) => q.testId === question.testId).length;
        tests[tIdx].updatedAt = Date.now();
        writeJsonArray(MOCK_TESTS_FILE, tests);
      }
    }
    res.json({ success: true, question });
  });

  app.delete("/api/admin/questions/:id", requireAdmin, (req, res) => {
    const questions = readJsonArray(QUESTIONS_FILE);
    const target = questions.find((q: any) => q.id === req.params.id);
    const next = questions.filter((q: any) => q.id !== req.params.id);
    writeJsonArray(QUESTIONS_FILE, next);
    if (target?.testId) {
      const tests = readJsonArray(MOCK_TESTS_FILE);
      const tIdx = tests.findIndex((t: any) => t.id === target.testId);
      if (tIdx >= 0) {
        tests[tIdx].questionCount = next.filter((q: any) => q.testId === target.testId).length;
        writeJsonArray(MOCK_TESTS_FILE, tests);
      }
    }
    res.json({ success: true });
  });

  // ------------------------------------------------------------------
  // TEST ATTEMPTS (Auto-save draft + Submit + History)
  // ------------------------------------------------------------------
  app.get("/api/attempts", requireAuth, (req, res) => {
    const session: SessionEntry = (req as any).session;
    const all = readJsonArray(ATTEMPTS_FILE);
    if (session.role === "admin" || session.role === "super_admin") {
      res.json({
        success: true,
        attempts: all.sort((a: any, b: any) => (b.updatedAt || 0) - (a.updatedAt || 0)),
      });
      return;
    }
    const mine = all
      .filter(
        (a: any) =>
          a.studentId === session.userId || (session.mobile && a.studentMobile === session.mobile)
      )
      .sort((a: any, b: any) => (b.updatedAt || 0) - (a.updatedAt || 0));
    res.json({ success: true, attempts: mine });
  });

  app.post("/api/attempts/save", requireAuth, writeRateLimit, (req, res) => {
    const session: SessionEntry = (req as any).session;
    const b = req.body?.attempt || req.body || {};
    if (!b.testId) {
      res.status(400).json({ success: false, error: "testId is required." });
      return;
    }
    const all = readJsonArray(ATTEMPTS_FILE);
    const id = String(b.id || safeId("att"));
    const idx = all.findIndex((a: any) => a.id === id);

    const record = {
      id,
      testId: String(b.testId),
      testTitle: String(b.testTitle || "Mock Test").slice(0, 160),
      exam: normalizeExam(b.exam),
      studentId: session.userId,
      studentName: session.name,
      studentMobile: session.mobile || "",
      status: b.status === "submitted" ? "submitted" : "in_progress",
      answers: b.answers && typeof b.answers === "object" ? b.answers : {},
      markedForReview: Array.isArray(b.markedForReview) ? b.markedForReview : [],
      currentQuestionIndex: Number(b.currentQuestionIndex) || 0,
      remainingSeconds: Math.max(0, Number(b.remainingSeconds) || 0),
      timeTakenSeconds: Math.max(0, Number(b.timeTakenSeconds) || 0),
      totalQuestions: Number(b.totalQuestions) || 0,
      correctCount: Number(b.correctCount) || 0,
      incorrectCount: Number(b.incorrectCount) || 0,
      unattemptedCount: Number(b.unattemptedCount) || 0,
      score: Number(b.score) || 0,
      totalMarks: Number(b.totalMarks) || 0,
      accuracy: Number(b.accuracy) || 0,
      subjectBreakdown: Array.isArray(b.subjectBreakdown) ? b.subjectBreakdown : [],
      startedAt: idx >= 0 ? all[idx].startedAt : Number(b.startedAt) || Date.now(),
      updatedAt: Date.now(),
      ...(b.status === "submitted" ? { submittedAt: Date.now() } : {}),
    };

    if (idx >= 0) {
      all[idx] = record;
    } else {
      all.unshift(record);
    }
    writeJsonArray(ATTEMPTS_FILE, all.slice(0, 1000));
    res.json({ success: true, attempt: record });
  });

  // ------------------------------------------------------------------
  // NOTES LIBRARY (with base64 PDF upload + download permission)
  // ------------------------------------------------------------------
  app.get("/api/notes", (_req, res) => {
    const raw = readJsonArray(NOTES_FILE).sort((a: any, b: any) => (b.uploadedAt || 0) - (a.uploadedAt || 0));
    const list = raw.map(({ pdfDataUrl, ...meta }: any) => ({
      ...meta,
      hasPdfFile: Boolean(pdfDataUrl || meta.pdfUrl),
    }));
    res.json({ success: true, notes: list });
  });

  app.get("/api/notes/:id", (req, res) => {
    const note = readJsonArray(NOTES_FILE).find((n: any) => n.id === req.params.id);
    if (!note) {
      res.status(404).json({ success: false, error: "Note not found." });
      return;
    }
    res.json({ success: true, note });
  });

  app.post("/api/admin/notes", requireAdmin, (req, res) => {
    const b = req.body || {};
    const title = String(b.title || "").trim().slice(0, 160);
    const chapter = String(b.chapter || "").trim().slice(0, 140);
    if (!title || !chapter) {
      res.status(400).json({ success: false, error: "Note title and chapter name are required." });
      return;
    }
    const pdfUrl = String(b.pdfUrl || "").trim();
    if (pdfUrl && !isSafeHttpUrl(pdfUrl)) {
      res.status(400).json({ success: false, error: "PDF URL must start with https:// or http://." });
      return;
    }
    const pdfDataUrl = String(b.pdfDataUrl || "").trim();
    if (pdfDataUrl) {
      if (!pdfDataUrl.startsWith("data:application/pdf;base64,")) {
        res.status(400).json({ success: false, error: "Uploaded file must be a valid PDF." });
        return;
      }
      if (pdfDataUrl.length > 7_500_000) {
        res.status(400).json({ success: false, error: "PDF file must be under 5 MB." });
        return;
      }
    }

    const list = readJsonArray(NOTES_FILE);
    const note = {
      id: safeId("note"),
      title,
      subject: String(b.subject || "Physics"),
      chapter,
      examCategory: normalizeExam(b.examCategory),
      courseId: String(b.courseId || "").trim(),
      description: String(b.description || "").trim().slice(0, 600),
      ...(pdfUrl ? { pdfUrl } : {}),
      ...(pdfDataUrl ? { pdfDataUrl } : {}),
      ...(b.fileName ? { fileName: String(b.fileName).trim().slice(0, 160) } : {}),
      allowDownload: b.allowDownload !== false,
      uploadedAt: Date.now(),
      updatedAt: Date.now(),
    };
    list.unshift(note);
    writeJsonArray(NOTES_FILE, list);
    const { pdfDataUrl: _omit, ...meta } = note as any;
    res.json({ success: true, note: { ...meta, hasPdfFile: Boolean(pdfDataUrl || pdfUrl) } });
  });

  app.put("/api/admin/notes/:id", requireAdmin, (req, res) => {
    const list = readJsonArray(NOTES_FILE);
    const idx = list.findIndex((n: any) => n.id === req.params.id);
    if (idx < 0) {
      res.status(404).json({ success: false, error: "Note not found." });
      return;
    }
    const b = req.body || {};
    list[idx] = {
      ...list[idx],
      ...(b.title ? { title: String(b.title).trim().slice(0, 160) } : {}),
      ...(b.subject ? { subject: String(b.subject) } : {}),
      ...(b.chapter ? { chapter: String(b.chapter).trim().slice(0, 140) } : {}),
      ...(b.examCategory ? { examCategory: normalizeExam(b.examCategory) } : {}),
      ...(b.courseId !== undefined ? { courseId: String(b.courseId).trim() } : {}),
      ...(b.description !== undefined ? { description: String(b.description).trim().slice(0, 600) } : {}),
      ...(b.allowDownload !== undefined ? { allowDownload: Boolean(b.allowDownload) } : {}),
      updatedAt: Date.now(),
    };
    writeJsonArray(NOTES_FILE, list);
    const { pdfDataUrl: _omit, ...meta } = list[idx];
    res.json({ success: true, note: { ...meta, hasPdfFile: Boolean(list[idx].pdfDataUrl || list[idx].pdfUrl) } });
  });

  app.delete("/api/admin/notes/:id", requireAdmin, (req, res) => {
    writeJsonArray(NOTES_FILE, readJsonArray(NOTES_FILE).filter((n: any) => n.id !== req.params.id));
    res.json({ success: true });
  });

  // ------------------------------------------------------------------
  // BOOKMARKS (per-student persisted)
  // ------------------------------------------------------------------
  app.get("/api/bookmarks", requireAuth, (req, res) => {
    const session: SessionEntry = (req as any).session;
    const mine = readJsonArray(BOOKMARKS_FILE).filter((b: any) => b.userId === session.userId);
    res.json({ success: true, bookmarks: mine });
  });

  app.post("/api/bookmarks/toggle", requireAuth, writeRateLimit, (req, res) => {
    const session: SessionEntry = (req as any).session;
    const itemId = String(req.body?.itemId || "").trim();
    const itemType = req.body?.itemType === "note" ? "note" : "question";
    const title = String(req.body?.title || "").trim().slice(0, 200);
    const meta = String(req.body?.meta || "").trim().slice(0, 120);
    if (!itemId) {
      res.status(400).json({ success: false, error: "itemId is required." });
      return;
    }
    const all = readJsonArray(BOOKMARKS_FILE);
    const idx = all.findIndex(
      (b: any) => b.userId === session.userId && b.itemId === itemId && b.itemType === itemType
    );
    if (idx >= 0) {
      all.splice(idx, 1);
      writeJsonArray(BOOKMARKS_FILE, all);
      res.json({ success: true, bookmarked: false });
      return;
    }
    all.unshift({
      id: safeId("bm"),
      userId: session.userId,
      itemId,
      itemType,
      title,
      meta,
      createdAt: Date.now(),
    });
    writeJsonArray(BOOKMARKS_FILE, all);
    res.json({ success: true, bookmarked: true });
  });

  // ------------------------------------------------------------------
  // ANNOUNCEMENTS
  // ------------------------------------------------------------------
  app.get("/api/announcements", (_req, res) => {
    const list = readJsonArray(ANNOUNCEMENTS_FILE).sort(
      (a: any, b: any) => (b.createdAt || 0) - (a.createdAt || 0)
    );
    res.json({ success: true, announcements: list });
  });

  app.post("/api/admin/announcements", requireAdmin, (req, res) => {
    const session: SessionEntry = (req as any).session;
    const title = String(req.body?.title || "").trim().slice(0, 140);
    const message = String(req.body?.message || "").trim().slice(0, 600);
    if (!title || !message) {
      res.status(400).json({ success: false, error: "Title and message are required." });
      return;
    }
    const list = readJsonArray(ANNOUNCEMENTS_FILE);
    const item = {
      id: safeId("ann"),
      title,
      message,
      audience: req.body?.audience === "all" || !req.body?.audience ? "all" : normalizeExam(req.body.audience),
      createdBy: session.name || "Admin",
      createdAt: Date.now(),
    };
    list.unshift(item);
    writeJsonArray(ANNOUNCEMENTS_FILE, list.slice(0, 50));
    res.json({ success: true, announcement: item });
  });

  app.delete("/api/admin/announcements/:id", requireAdmin, (req, res) => {
    writeJsonArray(
      ANNOUNCEMENTS_FILE,
      readJsonArray(ANNOUNCEMENTS_FILE).filter((a: any) => a.id !== req.params.id)
    );
    res.json({ success: true });
  });

  // ------------------------------------------------------------------
  // ADMIN ANALYTICS & PASSWORD RESET QUEUE
  // ------------------------------------------------------------------
  app.get("/api/admin/password-resets", requireAdmin, (_req, res) => {
    res.json({ success: true, requests: readJsonArray(PASSWORD_RESETS_FILE) });
  });

  app.post("/api/admin/password-resets/:id/resolve", requireAdmin, (req, res) => {
    const list = readJsonArray(PASSWORD_RESETS_FILE);
    const idx = list.findIndex((r: any) => r.id === req.params.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], status: "resolved", resolvedAt: Date.now() };
      writeJsonArray(PASSWORD_RESETS_FILE, list);
    }
    res.json({ success: true });
  });

  app.get("/api/admin/analytics", requireAdmin, (_req, res) => {
    const students = readServerStudents().filter((s) => !isDummyServerStudent(s));
    const courses = readJsonArray(COURSES_FILE);
    const tests = readJsonArray(MOCK_TESTS_FILE);
    const notes = readJsonArray(NOTES_FILE);
    const enrollments = readJsonArray(ENROLLMENTS_FILE);
    const attempts = readJsonArray(ATTEMPTS_FILE).filter((a: any) => a.status === "submitted");
    const resets = readJsonArray(PASSWORD_RESETS_FILE).filter((r: any) => r.status === "pending");

    const avgScorePercent =
      attempts.length > 0
        ? Math.round(
            attempts.reduce((sum: number, a: any) => {
              const pct = a.totalMarks > 0 ? (a.score / a.totalMarks) * 100 : a.accuracy || 0;
              return sum + pct;
            }, 0) / attempts.length
          )
        : 0;

    const courseStats = courses.map((c: any) => {
      const enr = enrollments.filter((e: any) => e.courseId === c.id);
      const courseTests = tests.filter((t: any) => t.courseId === c.id).map((t: any) => t.id);
      const cAttempts = attempts.filter((a: any) => courseTests.includes(a.testId));
      const cAvg =
        cAttempts.length > 0
          ? Math.round(
              cAttempts.reduce(
                (s: number, a: any) => s + (a.totalMarks > 0 ? (a.score / a.totalMarks) * 100 : 0),
                0
              ) / cAttempts.length
            )
          : 0;
      return {
        courseId: c.id,
        title: c.title,
        examCategory: c.examCategory,
        enrolledCount: enr.length,
        avgScorePercent: cAvg,
      };
    });

    const testParticipationMap = new Map<string, { title: string; exam: any; count: number; accSum: number }>();
    attempts.forEach((a: any) => {
      const prev = testParticipationMap.get(a.testId) || {
        title: a.testTitle,
        exam: a.exam,
        count: 0,
        accSum: 0,
      };
      testParticipationMap.set(a.testId, {
        title: a.testTitle || prev.title,
        exam: a.exam || prev.exam,
        count: prev.count + 1,
        accSum: prev.accSum + Number(a.accuracy || 0),
      });
    });

    const testParticipation = Array.from(testParticipationMap.entries()).map(([testId, v]) => ({
      testId,
      title: v.title,
      exam: v.exam,
      attempts: v.count,
      avgAccuracy: v.count > 0 ? Math.round(v.accSum / v.count) : 0,
    }));

    const studentPerformance = students.map((s) => {
      const sAtt = attempts.filter(
        (a: any) => a.studentId === s.id || (s.mobile && a.studentMobile === s.mobile)
      );
      const avgPct =
        sAtt.length > 0
          ? Math.round(
              sAtt.reduce(
                (sum: number, a: any) => sum + (a.totalMarks > 0 ? (a.score / a.totalMarks) * 100 : 0),
                0
              ) / sAtt.length
            )
          : 0;
      const bestAcc =
        sAtt.length > 0 ? Math.max(...sAtt.map((a: any) => Number(a.accuracy || 0))) : 0;
      return {
        studentId: s.id,
        name: s.name,
        mobile: s.mobile,
        examTarget: normalizeExam(s.examTarget),
        attempts: sAtt.length,
        avgScorePercent: avgPct,
        bestAccuracy: bestAcc,
      };
    });

    res.json({
      success: true,
      analytics: {
        totalStudents: students.length,
        activeStudents: students.filter((s) => s.isActive !== false).length,
        totalCourses: courses.length,
        totalTests: tests.length,
        publishedTests: tests.filter((t: any) => t.isPublished !== false).length,
        totalNotes: notes.length,
        totalEnrollments: enrollments.length,
        totalAttempts: attempts.length,
        averageScorePercent: avgScorePercent,
        pendingPasswordResets: resets.length,
        courseStats,
        testParticipation,
        studentPerformance,
      },
    });
  });

  // ------------------------------------------------------------------
  // PROTECTED ADMIN STUDENT MANAGEMENT (preserves .data/students_backup.json)
  // ------------------------------------------------------------------
  app.get("/api/students", requireAdmin, (_req, res) => {
    const raw = readServerStudents();
    const students = raw.filter((s) => !isDummyServerStudent(s));
    res.json({
      success: true,
      count: students.length,
      students: students.map(sanitizeStudentForOutput),
    });
  });

  app.post("/api/students", requireAdmin, (req, res) => {
    try {
      const incomingList: any[] = Array.isArray(req.body?.students)
        ? req.body.students
        : req.body?.student
        ? [req.body.student]
        : [];

      const existing = readServerStudents().filter((s) => !isDummyServerStudent(s));
      const map = new Map<string, any>();
      existing.forEach((s) => map.set(normalizeStudentBackupKey(s), s));

      incomingList.forEach((s) => {
        if (!isDummyServerStudent(s)) {
          const key = normalizeStudentBackupKey(s);
          const prev = map.get(key) || {};
          const { password, ...rest } = s;
          const nextHash =
            typeof password === "string" && password.trim().length > 0
              ? hashSecret(password.trim())
              : prev.passwordHash;
          map.set(key, {
            ...prev,
            ...rest,
            id: rest.id || prev.id || safeId("student"),
            ...(nextHash ? { passwordHash: nextHash } : {}),
            name: String(s.name || prev.name || "Student").trim(),
            examTarget: normalizeExam(s.examTarget || prev.examTarget),
            isActive: s.isActive !== undefined ? Boolean(s.isActive) : prev.isActive !== false,
            updatedAt: Date.now(),
          });
        }
      });

      const merged = Array.from(map.values());
      writeServerStudents(merged);
      res.json({ success: true, count: merged.length, students: merged.map(sanitizeStudentForOutput) });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || "Failed saving student" });
    }
  });

  app.post("/api/admin/students/:id/toggle-active", requireAdmin, (req, res) => {
    const target = decodeURIComponent(String(req.params.id || "")).trim();
    const targetDigits = target.replace(/\D/g, "").slice(-10);
    const list = readServerStudents();
    const idx = list.findIndex((s) => {
      const sDigits = String(s?.mobile || "").replace(/\D/g, "").slice(-10);
      return s?.id === target || s?.mobile === target || (targetDigits && sDigits === targetDigits);
    });
    if (idx < 0) {
      res.status(404).json({ success: false, error: "Student not found." });
      return;
    }
    const nextActive = req.body?.isActive !== undefined ? Boolean(req.body.isActive) : list[idx].isActive === false;
    list[idx] = { ...list[idx], isActive: nextActive, updatedAt: Date.now() };
    writeServerStudents(list);
    res.json({ success: true, student: sanitizeStudentForOutput(list[idx]) });
  });

  app.post("/api/students/payment-utr", requireAuth, (req, res) => {
    const session: SessionEntry = (req as any).session;
    if (session.role !== "student") {
      res.status(403).json({ success: false, error: "Student account required." });
      return;
    }
    const utr = String(req.body?.utr || "").trim();
    const amount = Number(req.body?.amount) || 29;
    if (utr.length < 6 || utr.length > 64) {
      res.status(400).json({ success: false, error: "Please enter a valid UTR number." });
      return;
    }
    const list = readServerStudents();
    const idx = list.findIndex(
      (s) => s?.id === session.userId || normalizeStudentBackupKey(s) === `mob_${session.mobile}`
    );
    if (idx < 0) {
      res.status(404).json({ success: false, error: "Student not found." });
      return;
    }
    list[idx] = {
      ...list[idx],
      paymentUtr: utr,
      paymentStatus: "pending_verification",
      paymentAmount: amount,
      paymentSubmittedAt: Date.now(),
      updatedAt: Date.now(),
    };
    writeServerStudents(list);
    res.json({ success: true, student: sanitizeStudentForOutput(list[idx]) });
  });

  app.post("/api/admin/students/:id/toggle-approved", requireAdmin, (req, res) => {
    const target = decodeURIComponent(String(req.params.id || "")).trim();
    const targetDigits = target.replace(/\D/g, "").slice(-10);
    const list = readServerStudents();
    const idx = list.findIndex((s) => {
      const sDigits = String(s?.mobile || "").replace(/\D/g, "").slice(-10);
      return s?.id === target || s?.mobile === target || (targetDigits && sDigits === targetDigits);
    });
    if (idx < 0) {
      res.status(404).json({ success: false, error: "Student not found." });
      return;
    }
    const nextApproved =
      req.body?.isApproved !== undefined ? Boolean(req.body.isApproved) : list[idx].isApproved !== true;
    list[idx] = {
      ...list[idx],
      isApproved: nextApproved,
      paymentStatus: nextApproved ? "paid" : "unpaid",
      approvedAt: nextApproved ? Date.now() : null,
      updatedAt: Date.now(),
    };
    writeServerStudents(list);
    res.json({ success: true, student: sanitizeStudentForOutput(list[idx]) });
  });

  app.post("/api/admin/students/:id/reset-password", requireAdmin, (req, res) => {
    const target = decodeURIComponent(String(req.params.id || "")).trim();
    const targetDigits = target.replace(/\D/g, "").slice(-10);
    const newPassword = String(req.body?.newPassword || "").trim();
    if (newPassword.length < 6 || newPassword.length > 128) {
      res.status(400).json({ success: false, error: "New password must be at least 6 characters." });
      return;
    }
    const list = readServerStudents();
    const idx = list.findIndex((s) => {
      const sDigits = String(s?.mobile || "").replace(/\D/g, "").slice(-10);
      return s?.id === target || s?.mobile === target || (targetDigits && sDigits === targetDigits);
    });
    if (idx < 0) {
      res.status(404).json({ success: false, error: "Student not found." });
      return;
    }
    const { password: _oldPw, ...rest } = list[idx];
    list[idx] = { ...rest, passwordHash: hashSecret(newPassword), updatedAt: Date.now() };
    writeServerStudents(list);
    res.json({ success: true });
  });

  app.delete("/api/students/:id", requireAdmin, (req, res) => {
    const target = decodeURIComponent(String(req.params.id || "")).trim();
    const targetDigits = target.replace(/\D/g, "").slice(-10);
    const filtered = readServerStudents().filter((s) => {
      const sDigits = String(s?.mobile || "").replace(/\D/g, "").slice(-10);
      return s?.id !== target && s?.mobile !== target && (!targetDigits || sDigits !== targetDigits);
    });
    writeServerStudents(filtered);
    res.json({ success: true, count: filtered.length });
  });

  // ------------------------------------------------------------------
  // APP VIEW LOGS (Consented append, admin read)
  // ------------------------------------------------------------------
  app.get("/api/views", requireAdmin, (_req, res) => {
    const logs = readServerViewLogs().sort(
      (a, b) => (b.lastActiveAt || b.openedAt || 0) - (a.lastActiveAt || a.openedAt || 0)
    );
    res.json({ success: true, count: logs.length, logs });
  });

  app.post("/api/views", writeRateLimit, (req, res) => {
    try {
      const incomingLog = req.body?.log;
      const incomingList: any[] = Array.isArray(req.body?.logs)
        ? req.body.logs.slice(0, 50)
        : incomingLog
        ? [incomingLog]
        : [];
      const existing = readServerViewLogs();
      const map = new Map<string, any>();
      existing.forEach((item) => item?.sessionId && map.set(String(item.sessionId), item));
      incomingList.forEach((item) => {
        if (!item?.sessionId) return;
        const sid = String(item.sessionId).slice(0, 128);
        map.set(sid, { ...map.get(sid), ...item, id: sid, sessionId: sid });
      });
      const sorted = Array.from(map.values())
        .sort((a, b) => (b.lastActiveAt || b.openedAt || 0) - (a.lastActiveAt || a.openedAt || 0))
        .slice(0, 300);
      writeServerViewLogs(sorted);
      res.json({ success: true, count: sorted.length });
    } catch {
      res.status(500).json({ success: false });
    }
  });

  app.delete("/api/views", requireAdmin, (_req, res) => {
    writeServerViewLogs([]);
    res.json({ success: true, count: 0 });
  });

  // Optional Gemini Question Helper (kept intact)
  app.use("/api/gemini", geminiRateLimit);
  app.post("/api/gemini/explain-doubt", async (req, res) => {
    try {
      const ai = getAI();
      const { questionText, options = [], correctOption = 0, studentQuery } = req.body;
      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: `Question: "${questionText}"\nOptions: ${options.join(", ")}\nCorrect: ${options[correctOption] || ""}\nDoubt: ${studentQuery || "Explain clearly step by step."}`,
      });
      res.json({ success: true, explanation: response.text });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || "Failed to explain doubt" });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Mi Marathiwala Classes server running on http://localhost:${PORT}`);
  });
}

startServer();
