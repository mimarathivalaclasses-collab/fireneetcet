import express from "express";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const DATA_DIR = path.join(process.cwd(), ".data");
const STUDENTS_BACKUP_FILE = path.join(DATA_DIR, "students_backup.json");

function normalizeStudentBackupKey(student: any): string {
  const mobile = String(student?.mobile || "").replace(/\D/g, "");
  if (mobile.length >= 10) return `mob_${mobile.slice(-10)}`;
  if (student?.id) return `id_${String(student.id)}`;
  return `rec_${Date.now()}_${Math.random()}`;
}

function readServerStudents(): any[] {
  try {
    if (!fs.existsSync(STUDENTS_BACKUP_FILE)) return [];
    const raw = fs.readFileSync(STUDENTS_BACKUP_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.warn("[ServerBackup] Failed reading students backup:", err);
    return [];
  }
}

function writeServerStudents(list: any[]): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STUDENTS_BACKUP_FILE, JSON.stringify(list, null, 2), "utf8");
  } catch (err) {
    console.warn("[ServerBackup] Failed writing students backup:", err);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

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

  // Persistent Server-Side Student Vault Endpoints (Zero Data Loss Backup)
  app.get("/api/students", (_req, res) => {
    const raw = readServerStudents();
    const students = raw
      .filter((s) => !isDummyServerStudent(s))
      .map((s) => ({ ...s, name: String(s.name || "Student").replace(/\u0935\u093f\u0926\u094d\u092f\u093e\u0930\u094d\u0925\u0940/g, "Student") }));
    if (students.length !== raw.length) {
      writeServerStudents(students);
    }
    res.json({ success: true, count: students.length, students });
  });

  app.post("/api/students", (req, res) => {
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
          map.set(key, {
            ...prev,
            ...s,
            name: cleanName,
            updatedAt: s.updatedAt || Date.now(),
          });
        }
      });

      const merged = Array.from(map.values());
      writeServerStudents(merged);
      res.json({ success: true, count: merged.length, students: merged });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || "Failed saving students backup" });
    }
  });

  app.post("/api/students/purge-dummies", (_req, res) => {
    try {
      const existing = readServerStudents();
      const cleaned = existing
        .filter((s) => !isDummyServerStudent(s))
        .map((s) => ({ ...s, name: String(s.name || "Student").replace(/\u0935\u093f\u0926\u094d\u092f\u093e\u0930\u094d\u0925\u0940/g, "Student") }));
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

  app.delete("/api/students/:id", (req, res) => {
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

  // Persistent App Open & View Tracking Endpoints (Admin Visibility)
  const VIEW_LOGS_FILE = path.join(DATA_DIR, "visitor_logs.json");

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
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(VIEW_LOGS_FILE, JSON.stringify(list.slice(0, 300), null, 2), "utf8");
    } catch (err) {
      console.warn("[ServerViews] Failed writing view logs:", err);
    }
  }

  app.get("/api/views", (_req, res) => {
    const logs = readServerViewLogs().sort((a, b) => (b.lastActiveAt || b.openedAt || 0) - (a.lastActiveAt || a.openedAt || 0));
    res.json({ success: true, count: logs.length, logs });
  });

  app.post("/api/views", (req, res) => {
    try {
      const incomingLog = req.body?.log;
      const incomingList: any[] = Array.isArray(req.body?.logs)
        ? req.body.logs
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
      res.json({ success: true, count: sorted.length, logs: sorted });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || "Failed saving view log" });
    }
  });

  app.delete("/api/views", (_req, res) => {
    writeServerViewLogs([]);
    res.json({ success: true, count: 0 });
  });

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
