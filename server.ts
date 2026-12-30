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

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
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
// Admin Authentication (process.env.ADMIN_PASSCODE or one-time claim)
// ------------------------------------------------------------------
interface AdminAuthStore {
  passcodeHash: string;
  claimedAt: number;
}

const ADMIN_SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const activeAdminTokens = new Map<string, number>();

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

function issueAdminToken(): string {
  const token = crypto.randomBytes(32).toString("hex");
  activeAdminTokens.set(token, Date.now() + ADMIN_SESSION_TTL_MS);
  return token;
}

function extractBearerToken(req: Request): string | null {
  const auth = String(req.headers.authorization || "");
  if (!auth.toLowerCase().startsWith("bearer ")) return null;
  const token = auth.slice(7).trim();
  return token.length > 0 ? token : null;
}

function isTokenValid(token: string | null): boolean {
  if (!token) return false;
  const expiresAt = activeAdminTokens.get(token);
  if (!expiresAt) return false;
  if (Date.now() > expiresAt) {
    activeAdminTokens.delete(token);
    return false;
  }
  return true;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!isTokenValid(token)) {
    res.status(401).json({ success: false, error: "Admin sign-in required." });
    return;
  }
  next();
}

// ------------------------------------------------------------------
// Lightweight In-Memory Rate Limiter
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
// Student Storage Helpers (hashes passwords, strips secrets on output)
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
  if (s.role === "admin" || id === "super_admin_master") return true;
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
  return {
    ...safe,
    name: String(safe.name || "Student").replace(/\u0935\u093f\u0926\u094d\u092f\u093e\u0930\u094d\u0925\u0940/g, "Student"),
  };
}

function readServerStudents(): any[] {
  try {
    if (!fs.existsSync(STUDENTS_BACKUP_FILE)) return [];
    const raw = fs.readFileSync(STUDENTS_BACKUP_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Upgrade legacy plaintext passwords into salted scrypt hashes transparently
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
  try {
    if (!fs.existsSync(VIEW_LOGS_FILE)) return [];
    const raw = fs.readFileSync(VIEW_LOGS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeServerViewLogs(list: any[]): void {
  try {
    ensureDataDir();
    fs.writeFileSync(VIEW_LOGS_FILE, JSON.stringify(list.slice(0, 300), null, 2), "utf8");
  } catch (err) {
    console.warn("[ServerViews] Failed writing view logs:", err);
  }
}

async function startServer() {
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

  app.use(express.json({ limit: "2mb" }));

  const authRateLimit = createRateLimiter("auth", 20, 60_000);
  const studentWriteRateLimit = createRateLimiter("student_write", 30, 60_000);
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
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
    return aiClient;
  }

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // ------------------------------------------------------------------
  // ADMIN AUTH ROUTES
  // ------------------------------------------------------------------
  app.get("/api/admin/status", (req, res) => {
    const state = getAdminConfigState();
    const token = extractBearerToken(req);
    res.json({
      ...state,
      authenticated: isTokenValid(token),
    });
  });

  app.post("/api/admin/setup", authRateLimit, (req, res) => {
    const state = getAdminConfigState();
    if (state.configured) {
      res.status(409).json({
        success: false,
        error: "Admin password is already configured. Please sign in.",
      });
      return;
    }
    const passcode = String(req.body?.passcode || "").trim();
    if (passcode.length < 6 || passcode.length > 128) {
      res.status(400).json({
        success: false,
        error: "Admin password must be at least 6 characters long.",
      });
      return;
    }
    ensureDataDir();
    const record: AdminAuthStore = {
      passcodeHash: hashSecret(passcode),
      claimedAt: Date.now(),
    };
    fs.writeFileSync(ADMIN_AUTH_FILE, JSON.stringify(record, null, 2), { encoding: "utf8", flag: "wx" });
    const token = issueAdminToken();
    res.json({ success: true, token });
  });

  app.post("/api/admin/login", authRateLimit, (req, res) => {
    const passcode = String(req.body?.passcode || "").trim();
    if (!passcode) {
      res.status(400).json({ success: false, error: "Please enter the Admin password." });
      return;
    }
    const envPass = String(process.env.ADMIN_PASSCODE || "").trim();
    if (envPass.length > 0) {
      if (!verifySecret(passcode, envPass)) {
        res.status(401).json({ success: false, error: "Invalid Admin password." });
        return;
      }
      res.json({ success: true, token: issueAdminToken() });
      return;
    }
    const claimed = readClaimedAdminAuth();
    if (!claimed) {
      res.status(409).json({
        success: false,
        needsSetup: true,
        error: "Admin password is not configured yet. Please complete first-run setup.",
      });
      return;
    }
    if (!verifySecret(passcode, claimed.passcodeHash)) {
      res.status(401).json({ success: false, error: "Invalid Admin password." });
      return;
    }
    res.json({ success: true, token: issueAdminToken() });
  });

  app.post("/api/admin/logout", (req, res) => {
    const token = extractBearerToken(req);
    if (token) activeAdminTokens.delete(token);
    res.json({ success: true });
  });

  // ------------------------------------------------------------------
  // PUBLIC STUDENT REGISTRATION, LOGIN & DPDP SELF-SERVICE
  // ------------------------------------------------------------------
  app.post("/api/students/register", studentWriteRateLimit, (req, res) => {
    try {
      const input = req.body?.student || req.body || {};
      const name = String(input.name || "").trim().slice(0, 120);
      const digits = String(input.mobile || "").replace(/\D/g, "").slice(-10);
      const plainPassword = String(input.password || "").trim();
      const utr = String(input.paymentUtr || "").trim();

      if (!name || digits.length !== 10) {
        res.status(400).json({ success: false, error: "Valid name and 10-digit mobile number are required." });
        return;
      }
      if (plainPassword.length < 4 || plainPassword.length > 128) {
        res.status(400).json({ success: false, error: "Password must be at least 4 characters." });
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
      const existingMatch = existing.find((s) => normalizeStudentBackupKey(s) === key);
      if (existingMatch) {
        res.status(409).json({ success: false, error: "This mobile number is already registered. Please sign in." });
        return;
      }

      const record = {
        id: String(input.id || `student_${Date.now()}`).slice(0, 100),
        name,
        mobile: digits,
        passwordHash: hashSecret(plainPassword),
        role: "student",
        examTarget: ["NEET", "JEE_MAIN", "MHT_CET"].includes(input.examTarget) ? input.examTarget : "MHT_CET",
        ...(input.className ? { className: String(input.className).trim().slice(0, 120) } : {}),
        ...(input.coachingClass ? { coachingClass: String(input.coachingClass).trim().slice(0, 120) } : {}),
        ...(input.referredBy ? { referredBy: String(input.referredBy).trim().slice(0, 40) } : {}),
        ...(utr ? { paymentUtr: utr } : {}),
        primaryDeviceId: String(input.primaryDeviceId || "device_web").slice(0, 100),
        primaryDeviceName: String(input.primaryDeviceName || "Web Device").slice(0, 100),
        approvalStatus: "pending",
        isApproved: false,
        isFeePaid: false,
        paymentStatus: utr ? "submitted" : "unpaid",
        consentAcceptedAt: Date.now(),
        parentalConsent: Boolean(input.parentalConsent),
        privacyPolicyVersion: String(input.privacyPolicyVersion || "2026-12-v1").slice(0, 32),
        registeredAt: Date.now(),
        lastLoginAt: Date.now(),
        updatedAt: Date.now(),
      };

      existing.unshift(record);
      writeServerStudents(existing);
      res.json({ success: true, student: sanitizeStudentForOutput(record) });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || "Registration failed." });
    }
  });

  app.post("/api/students/login", authRateLimit, (req, res) => {
    try {
      const digits = String(req.body?.mobile || "").replace(/\D/g, "").slice(-10);
      const plainPassword = String(req.body?.password || "").trim();
      if (digits.length !== 10 || !plainPassword) {
        res.status(400).json({ success: false, error: "Valid mobile number and password are required." });
        return;
      }

      const list = readServerStudents();
      const idx = list.findIndex((s) => normalizeStudentBackupKey(s) === `mob_${digits}`);
      if (idx < 0) {
        res.status(404).json({ success: false, error: "Account not found." });
        return;
      }

      const record = list[idx];
      const storedHash = record.passwordHash || record.password || "";
      if (!verifySecret(plainPassword, storedHash)) {
        res.status(401).json({ success: false, error: "Incorrect password." });
        return;
      }

      list[idx] = { ...record, lastLoginAt: Date.now(), updatedAt: Date.now() };
      writeServerStudents(list);
      res.json({ success: true, student: sanitizeStudentForOutput(list[idx]) });
    } catch {
      res.status(500).json({ success: false, error: "Login failed." });
    }
  });

  app.post("/api/students/submit-utr", studentWriteRateLimit, (req, res) => {
    try {
      const digits = String(req.body?.mobile || "").replace(/\D/g, "").slice(-10);
      const utr = String(req.body?.utr || "").trim();
      if (digits.length !== 10 || !/^\d{12}$/.test(utr)) {
        res.status(400).json({ success: false, error: "Please enter a valid 12-digit numeric UTR number." });
        return;
      }
      const list = readServerStudents();
      const duplicate = list.find(
        (s) => s.paymentUtr && String(s.paymentUtr).trim() === utr && normalizeStudentBackupKey(s) !== `mob_${digits}`
      );
      if (duplicate) {
        res.status(409).json({ success: false, error: "This UTR number has already been submitted on another account." });
        return;
      }
      const idx = list.findIndex((s) => normalizeStudentBackupKey(s) === `mob_${digits}`);
      if (idx >= 0) {
        list[idx] = {
          ...list[idx],
          paymentUtr: utr,
          paymentStatus: "submitted",
          updatedAt: Date.now(),
        };
        writeServerStudents(list);
      }
      res.json({ success: true, utr });
    } catch {
      res.status(500).json({ success: false, error: "Could not verify UTR right now." });
    }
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
      const filtered = list.filter((s) => normalizeStudentBackupKey(s) !== `mob_${digits}`);
      writeServerStudents(filtered);
      res.json({ success: true, deleted: true });
    } catch {
      res.status(500).json({ success: false, error: "Could not delete account." });
    }
  });

  // ------------------------------------------------------------------
  // PROTECTED ADMIN-ONLY STUDENT VAULT ENDPOINTS
  // ------------------------------------------------------------------
  app.get("/api/students", requireAdmin, (_req, res) => {
    const raw = readServerStudents();
    const students = raw.filter((s) => !isDummyServerStudent(s));
    if (students.length !== raw.length) {
      writeServerStudents(students);
    }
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

      existing.forEach((s) => {
        if (s && typeof s === "object") {
          map.set(normalizeStudentBackupKey(s), s);
        }
      });

      incomingList.forEach((s) => {
        if (!isDummyServerStudent(s)) {
          const cleanName = String(s.name || "Student").replace(/\u0935\u093f\u0926\u094d\u092f\u093e\u0930\u094d\u0925\u0940/g, "Student").trim();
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
            ...(nextHash ? { passwordHash: nextHash } : {}),
            name: cleanName,
            updatedAt: s.updatedAt || Date.now(),
          });
        }
      });

      const merged = Array.from(map.values());
      writeServerStudents(merged);
      res.json({ success: true, count: merged.length, students: merged.map(sanitizeStudentForOutput) });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || "Failed saving students backup" });
    }
  });

  app.post("/api/admin/students/:id/reset-password", requireAdmin, (req, res) => {
    try {
      const target = decodeURIComponent(String(req.params.id || "")).trim();
      const targetDigits = target.replace(/\D/g, "").slice(-10);
      const newPassword = String(req.body?.newPassword || "").trim();
      if (newPassword.length < 4 || newPassword.length > 128) {
        res.status(400).json({ success: false, error: "New password must be at least 4 characters." });
        return;
      }
      const list = readServerStudents();
      const idx = list.findIndex((s) => {
        const sDigits = String(s?.mobile || "").replace(/\D/g, "").slice(-10);
        return s?.id === target || s?.mobile === target || (targetDigits && sDigits === targetDigits);
      });
      if (idx < 0) {
        res.status(404).json({ success: false, error: "Student not found on server backup." });
        return;
      }
      const { password: _oldPw, ...rest } = list[idx];
      list[idx] = { ...rest, passwordHash: hashSecret(newPassword), updatedAt: Date.now() };
      writeServerStudents(list);
      res.json({ success: true });
    } catch {
      res.status(500).json({ success: false, error: "Failed to reset password." });
    }
  });

  app.post("/api/students/purge-dummies", requireAdmin, (_req, res) => {
    try {
      const existing = readServerStudents();
      const cleaned = existing.filter((s) => !isDummyServerStudent(s));
      writeServerStudents(cleaned);
      res.json({
        success: true,
        removedCount: existing.length - cleaned.length,
        count: cleaned.length,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || "Failed purging dummy entries" });
    }
  });

  app.delete("/api/students/:id", requireAdmin, (req, res) => {
    try {
      const target = decodeURIComponent(String(req.params.id || "")).trim();
      const targetDigits = target.replace(/\D/g, "").slice(-10);
      const existing = readServerStudents();
      const filtered = existing.filter((s) => {
        const sDigits = String(s?.mobile || "").replace(/\D/g, "").slice(-10);
        return s?.id !== target && s?.mobile !== target && (!targetDigits || sDigits !== targetDigits);
      });
      writeServerStudents(filtered);
      res.json({ success: true, count: filtered.length });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || "Failed deleting student backup" });
    }
  });

  // ------------------------------------------------------------------
  // APP OPEN & VIEW TRACKING (Admin-read, consented append)
  // ------------------------------------------------------------------
  app.get("/api/views", requireAdmin, (_req, res) => {
    const logs = readServerViewLogs().sort((a, b) => (b.lastActiveAt || b.openedAt || 0) - (a.lastActiveAt || a.openedAt || 0));
    res.json({ success: true, count: logs.length, logs });
  });

  app.post("/api/views", studentWriteRateLimit, (req, res) => {
    try {
      const incomingLog = req.body?.log;
      const incomingList: any[] = Array.isArray(req.body?.logs)
        ? req.body.logs.slice(0, 50)
        : incomingLog
        ? [incomingLog]
        : [];

      const existing = readServerViewLogs();
      const map = new Map<string, any>();
      existing.forEach((item) => {
        if (item && typeof item === "object" && item.sessionId) {
          map.set(String(item.sessionId), item);
        }
      });

      incomingList.forEach((item) => {
        if (!item || typeof item !== "object" || !item.sessionId) return;
        const sid = String(item.sessionId).slice(0, 128);
        const prev = map.get(sid);
        const mergedViews = Array.from(
          new Set([
            ...(Array.isArray(prev?.viewsVisited) ? prev.viewsVisited : []),
            ...(Array.isArray(item.viewsVisited) ? item.viewsVisited : []),
          ])
        ).slice(0, 30);

        const prevName = String(prev?.viewerName || "");
        const nextName = String(item.viewerName || "Guest Visitor").slice(0, 120);
        const resolvedName =
          nextName && nextName !== "Guest Visitor" ? nextName : prevName || "Guest Visitor";

        const prevMobile = String(prev?.viewerMobile || "");
        const nextMobile = String(item.viewerMobile || "Guest").slice(0, 20);
        const resolvedMobile =
          nextMobile && nextMobile !== "Guest" ? nextMobile : prevMobile || "Guest";

        map.set(sid, {
          ...prev,
          ...item,
          id: sid,
          sessionId: sid,
          viewerName: resolvedName,
          viewerMobile: resolvedMobile,
          openedAt: Math.min(prev?.openedAt || Number(item.openedAt) || Date.now(), Number(item.openedAt) || Date.now()),
          lastActiveAt: Math.max(prev?.lastActiveAt || 0, Number(item.lastActiveAt) || Date.now()),
          viewsVisited: mergedViews,
          totalPageViews: Math.max(prev?.totalPageViews || 0, Number(item.totalPageViews) || mergedViews.length || 1),
        });
      });

      const sorted = Array.from(map.values())
        .sort((a, b) => (b.lastActiveAt || b.openedAt || 0) - (a.lastActiveAt || a.openedAt || 0))
        .slice(0, 300);

      writeServerViewLogs(sorted);
      res.json({ success: true, count: sorted.length });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || "Failed saving view log" });
    }
  });

  app.delete("/api/views", requireAdmin, (_req, res) => {
    writeServerViewLogs([]);
    res.json({ success: true, count: 0 });
  });

  // Rate-limit Gemini endpoints
  app.use("/api/gemini", geminiRateLimit);

  // Generate customized exam questions using Gemini API (100% English)
  app.post("/api/gemini/generate-questions", async (req, res) => {
    try {
      const ai = getAI();
      const {
        exam = "NEET",
        subject = "Physics",
        chapter = "All Chapters",
        difficulty = "Medium",
        count = 5,
        questionType = "concept_and_numerical",
      } = req.body;

      const prompt = `You are a master entrance exam question creator for Indian competitive exams (${exam} for ${subject}).
Create ${count} high-quality, authentic, non-repeated Multiple Choice Questions (MCQs) in strict, clear English for:
- Exam: ${exam} (Strictly adhere to latest NTA NEET / JEE Main / Maharashtra State MHT-CET syllabus and difficulty patterns)
- Subject: ${subject}
- Chapter/Topic: ${chapter}
- Difficulty Level: ${difficulty} (Easy, Medium, or Hard/Exam-level)
- Question Nature: ${questionType} (Include conceptual, numerical, and assertion-reason or application questions typical for this exam)
- Language Requirement: Write all questions, all 4 options, and all explanations strictly in clear English.

Ensure:
1. Exactly 4 clear options (A, B, C, D) with exactly one correct option.
2. The 'correctOption' index MUST be 0 for Option A, 1 for Option B, 2 for Option C, or 3 for Option D.
3. Detailed step-by-step solution explaining the core formula, laws, calculation steps, and why other options are incorrect.
4. Formula used clearly identified if applicable.
5. High scientific and mathematical accuracy.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          systemInstruction:
            "You are an expert professor and question setter for NEET, JEE Main, and MHT-CET. You provide precise, error-free MCQs in English with thorough step-by-step explanations.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                questionText: {
                  type: Type.STRING,
                  description: "Question statement in clear English",
                },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "4 options in English (A, B, C, D)",
                },
                correctOption: {
                  type: Type.INTEGER,
                  description: "Index of correct option (0, 1, 2, or 3)",
                },
                explanation: {
                  type: Type.STRING,
                  description: "Detailed step-by-step explanation in English",
                },
                formula: {
                  type: Type.STRING,
                  description: "Key formula or rule used (e.g., F = ma, PV = nRT, I = mr^2)",
                },
                topic: {
                  type: Type.STRING,
                  description: "Specific sub-topic within the chapter",
                },
                difficulty: {
                  type: Type.STRING,
                  description: "Easy, Medium, or Hard",
                },
              },
              required: ["questionText", "options", "correctOption", "explanation"],
            },
          },
        },
      });

      const rawJson = response.text ? response.text.trim() : "[]";
      const questionsData = JSON.parse(rawJson);

      // Add unique IDs and metadata
      const formattedQuestions = questionsData.map((q: any, index: number) => ({
        id: `ai_${Date.now()}_${index}_${Math.random().toString(36).substring(2, 7)}`,
        exam,
        subject,
        chapter: chapter === "All Chapters" ? (q.topic || "Core Syllabus") : chapter,
        topic: q.topic || chapter,
        difficulty: q.difficulty || difficulty,
        questionText: q.questionText,
        options:
          Array.isArray(q.options) && q.options.length === 4
            ? q.options
            : ["Option A", "Option B", "Option C", "Option D"],
        correctOption:
          typeof q.correctOption === "number" && q.correctOption >= 0 && q.correctOption <= 3 ? q.correctOption : 0,
        explanation: q.explanation || "No explanation provided.",
        formula: q.formula || "",
        isAiGenerated: true,
        createdAt: Date.now(),
      }));

      res.json({
        success: true,
        count: formattedQuestions.length,
        questions: formattedQuestions,
      });
    } catch (error: any) {
      console.error("Error generating questions:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Failed to generate AI questions",
      });
    }
  });

  // AI Doubt Solver / Clarification Assistant (100% English)
  app.post("/api/gemini/explain-doubt", async (req, res) => {
    try {
      const {
        questionText,
        options = [],
        correctOption = 0,
        userSelectedOption,
        studentQuery,
      } = req.body;

      const prompt = `You are a supportive, knowledgeable Indian entrance exam tutor helping a student with NEET/JEE/MHT-CET.
Question: "${questionText}"
Options:
${options.map((opt: string, i: number) => `${String.fromCharCode(65 + i)}: ${opt}`).join("\n")}

Correct Answer: Option ${String.fromCharCode(65 + correctOption)} (${options[correctOption] || ""})
Student's Chosen Option: ${
        userSelectedOption !== undefined
          ? `Option ${String.fromCharCode(65 + userSelectedOption)} (${options[userSelectedOption] || ""})`
          : "Not attempted"
      }
Student's Doubt / Request: "${studentQuery || "Explain the concept, why my chosen answer is incorrect, and give a memory tip."}"

Provide strictly in clear English:
1. Clear conceptual explanation in simple English.
2. Step-by-step breakdown of the right approach.
3. Common mistake alert (What do students commonly get wrong?).
4. Quick revision formula or shortcut trick.`;

      const ai = getAI();
      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          systemInstruction:
            "You are a friendly, encouraging entrance exam expert mentor preparing students for NEET, JEE Main, and MHT-CET. Respond strictly in English. Be concise, mathematically accurate, and provide crystal-clear insights.",
        },
      });

      res.json({
        success: true,
        explanation: response.text,
      });
    } catch (error: any) {
      console.error("Error explaining doubt:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Failed to explain doubt",
      });
    }
  });

  // Vite middleware for development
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
