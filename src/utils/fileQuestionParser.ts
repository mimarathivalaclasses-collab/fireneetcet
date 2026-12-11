import * as XLSX from "xlsx";
import { Question, ExamType, SubjectType, DifficultyLevel } from "../types";

export interface ParsedQuestionResult {
  questions: Question[];
  errors: string[];
  totalParsed: number;
}

/**
 * Intelligent parser for text copied from Word / PDF or .txt files
 */
export function parseQuestionsFromRawText(
  rawText: string,
  defaultExam: ExamType = "MHT_CET",
  defaultSubject: SubjectType = "Physics",
  defaultChapter: string = "General Mock"
): ParsedQuestionResult {
  const errors: string[] = [];
  const questions: Question[] = [];

  if (!rawText || !rawText.trim()) {
    return { questions: [], errors: ["No text content found."], totalParsed: 0 };
  }

  const text = rawText.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const questionBlocks = text.split(/(?=(?:Q(?:uestion|\.)?\s*\d+[.:)-]|\d+[.:)-]))/i);

  questionBlocks.forEach((block, index) => {
    const trimmed = block.trim();
    if (!trimmed || trimmed.length < 15) return;

    try {
      const lines = trimmed.split("\n").map((l) => l.trim()).filter(Boolean);
      if (lines.length < 4) return;

      let questionText = "";
      let optA = "";
      let optB = "";
      let optC = "";
      let optD = "";
      let correctOpt = 0;
      let explanation = "";

      const firstLine = lines[0].replace(/^(?:Q(?:uestion|\.)?\s*\d+[.:)-]|\d+[.:)-]\s*)/i, "").trim();
      questionText = firstLine;

      let lineIdx = 1;
      while (
        lineIdx < lines.length &&
        !lines[lineIdx].match(/^[(\[]?[A-Da-d1-4][)\].:-]/) &&
        !lines[lineIdx].match(/^(?:ans|answer|solution|exp|explanation)/i)
      ) {
        questionText += " " + lines[lineIdx];
        lineIdx++;
      }

      if (questionText.includes("|")) {
        const parts = questionText.split("|");
        questionText = parts[0].trim();
      }

      for (let i = lineIdx; i < lines.length; i++) {
        const line = lines[i];

        if (line.match(/^[(\[]?(?:A|a|1)[)\].:-]\s*(.*)/)) {
          optA = line.replace(/^[(\[]?(?:A|a|1)[)\].:-]\s*/, "").trim();
        } else if (line.match(/^[(\[]?(?:B|b|2)[)\].:-]\s*(.*)/)) {
          optB = line.replace(/^[(\[]?(?:B|b|2)[)\].:-]\s*/, "").trim();
        } else if (line.match(/^[(\[]?(?:C|c|3)[)\].:-]\s*(.*)/)) {
          optC = line.replace(/^[(\[]?(?:C|c|3)[)\].:-]\s*/, "").trim();
        } else if (line.match(/^[(\[]?(?:D|d|4)[)\].:-]\s*(.*)/)) {
          optD = line.replace(/^[(\[]?(?:D|d|4)[)\].:-]\s*/, "").trim();
        } else if (line.match(/^(?:ans|answer|correct)[:=\-\s]+(.*)/i)) {
          const ansMatch = line.replace(/^(?:ans|answer|correct)[:=\-\s]*/i, "").trim().toUpperCase();
          if (ansMatch.startsWith("A") || ansMatch.startsWith("1")) correctOpt = 0;
          else if (ansMatch.startsWith("B") || ansMatch.startsWith("2")) correctOpt = 1;
          else if (ansMatch.startsWith("C") || ansMatch.startsWith("3")) correctOpt = 2;
          else if (ansMatch.startsWith("D") || ansMatch.startsWith("4")) correctOpt = 3;
        } else if (line.match(/^(?:exp|explanation|sol|solution)[:=\-\s]+(.*)/i)) {
          explanation = line.replace(/^(?:exp|explanation|sol|solution)[:=\-\s]*/i, "").trim();
        }
      }

      if (!optA) optA = "Option A";
      if (!optB) optB = "Option B";
      if (!optC) optC = "Option C";
      if (!optD) optD = "Option D";
      if (!explanation) {
        explanation = `Correct Option: ${["A", "B", "C", "D"][correctOpt]}. Verified standard syllabus solution.`;
      }

      questions.push({
        id: `custom_q_${Date.now()}_${index}_${Math.random().toString(36).substring(2, 6)}`,
        exam: defaultExam,
        subject: defaultSubject,
        chapter: defaultChapter,
        difficulty: "Medium",
        questionText,
        options: [optA, optB, optC, optD],
        correctOption: correctOpt,
        explanation,
        isCustom: true,
        createdAt: Date.now(),
      });
    } catch (err: any) {
      errors.push(`Error parsing Question #${index + 1}: ${err?.message || "Format mismatch"}`);
    }
  });

  return {
    questions,
    errors,
    totalParsed: questions.length,
  };
}

/**
 * Intelligent parser for Excel (.xlsx, .xls, .csv) files
 */
export async function parseQuestionsFromExcelFile(
  file: File,
  defaultExam: ExamType = "MHT_CET",
  defaultSubject: SubjectType = "Physics"
): Promise<ParsedQuestionResult> {
  return new Promise((resolve) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        const rawJson: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

        if (!rawJson || rawJson.length === 0) {
          resolve({
            questions: [],
            errors: ["No question data found in the uploaded Excel file."],
            totalParsed: 0,
          });
          return;
        }

        const questions: Question[] = [];
        const errors: string[] = [];

        rawJson.forEach((row, idx) => {
          try {
            const getVal = (keys: string[]): string => {
              for (const k of Object.keys(row)) {
                const cleanK = k.toLowerCase().replace(/[^a-z0-9]/g, "");
                for (const target of keys) {
                  if (cleanK === target.toLowerCase().replace(/[^a-z0-9]/g, "")) {
                    return String(row[k] || "").trim();
                  }
                }
              }
              return "";
            };

            const qText = getVal(["question", "questiontext", "qtext", "questionen"]);
            const optA = getVal(["optiona", "opta", "a", "option1"]);
            const optB = getVal(["optionb", "optb", "b", "option2"]);
            const optC = getVal(["optionc", "optc", "c", "option3"]);
            const optD = getVal(["optiond", "optd", "d", "option4"]);
            const ansRaw = getVal(["correctoption", "correctanswer", "answer", "ans", "correct"]);
            const expEn = getVal(["explanation", "solution", "exp", "sol"]);
            const chapter = getVal(["chapter", "topic"]) || "General Syllabus";
            const subjectVal = getVal(["subject"]) || defaultSubject;
            const examVal = getVal(["exam", "examtype"]) || defaultExam;
            const difficultyVal = (getVal(["difficulty", "level"]) || "Medium") as DifficultyLevel;

            if (!qText) {
              return;
            }

            let correctOptionIndex = 0;
            const cleanAns = ansRaw.trim().toUpperCase();
            if (cleanAns === "A" || cleanAns === "1" || cleanAns === "OPT A") correctOptionIndex = 0;
            else if (cleanAns === "B" || cleanAns === "2" || cleanAns === "OPT B") correctOptionIndex = 1;
            else if (cleanAns === "C" || cleanAns === "3" || cleanAns === "OPT C") correctOptionIndex = 2;
            else if (cleanAns === "D" || cleanAns === "4" || cleanAns === "OPT D") correctOptionIndex = 3;
            else if (cleanAns === optA.toUpperCase()) correctOptionIndex = 0;
            else if (cleanAns === optB.toUpperCase()) correctOptionIndex = 1;
            else if (cleanAns === optC.toUpperCase()) correctOptionIndex = 2;
            else if (cleanAns === optD.toUpperCase()) correctOptionIndex = 3;

            let finalSubject: SubjectType = defaultSubject;
            if (subjectVal.toLowerCase().includes("phys")) finalSubject = "Physics";
            else if (subjectVal.toLowerCase().includes("chem")) finalSubject = "Chemistry";
            else if (subjectVal.toLowerCase().includes("math")) finalSubject = "Mathematics";
            else if (subjectVal.toLowerCase().includes("bio")) finalSubject = "Biology";

            let finalExam: ExamType = defaultExam;
            if (examVal.toUpperCase().includes("NEET")) finalExam = "NEET";
            else if (examVal.toUpperCase().includes("JEE")) finalExam = "JEE_MAIN";
            else if (examVal.toUpperCase().includes("CET")) finalExam = "MHT_CET";

            questions.push({
              id: `excel_q_${Date.now()}_${idx}_${Math.random().toString(36).substring(2, 6)}`,
              exam: finalExam,
              subject: finalSubject,
              chapter,
              difficulty: difficultyVal,
              questionText: qText,
              options: [optA || "A", optB || "B", optC || "C", optD || "D"],
              correctOption: correctOptionIndex,
              explanation: expEn || `Option ${["A", "B", "C", "D"][correctOptionIndex]} is correct.`,
              isCustom: true,
              createdAt: Date.now(),
            });
          } catch (rowErr: any) {
            errors.push(`Error reading row #${idx + 2}: ${rowErr?.message}`);
          }
        });

        resolve({
          questions,
          errors,
          totalParsed: questions.length,
        });
      } catch (err: any) {
        resolve({
          questions: [],
          errors: [`Error reading Excel file: ${err?.message || "Unknown error"}`],
          totalParsed: 0,
        });
      }
    };

    reader.onerror = () => {
      resolve({
        questions: [],
        errors: ["Could not open the file. Please verify the file format."],
        totalParsed: 0,
      });
    };

    reader.readAsArrayBuffer(file);
  });
}

/**
 * Generates and triggers download of a standardized Excel template for Questions upload
 */
export function downloadQuestionExcelTemplate() {
  const sampleData = [
    {
      Question: "What is the unit of electric field in the SI system?",
      "Option A": "V/m",
      "Option B": "N/C",
      "Option C": "Both A and B",
      "Option D": "Joule",
      "Correct Answer": "C",
      Explanation: "Electric field E = F/q (N/C) and E = -dV/dr (V/m), hence both V/m and N/C are valid SI units.",
      Subject: "Physics",
      Chapter: "Electrostatics",
      Exam: "MHT_CET",
      Difficulty: "Easy",
    },
    {
      Question: "Which of the following is an example of an ambidentate ligand?",
      "Option A": "CN- / NC-",
      "Option B": "H2O",
      "Option C": "NH3",
      "Option D": "Cl-",
      "Correct Answer": "A",
      Explanation: "Cyanide ligand can coordinate through either Carbon (C) or Nitrogen (N) donor atoms.",
      Subject: "Chemistry",
      Chapter: "Coordination Compounds",
      Exam: "MHT_CET",
      Difficulty: "Medium",
    },
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Questions_Template");

  XLSX.writeFile(workbook, "MCQ_Question_Bank_Template.xlsx");
}

/**
 * Randomized Question Pool Engine with No-Repeat Algorithm
 * Ensures questions are uniquely selected and not repeated in consecutive tests
 */
export function getNonRepeatingRandomQuestions(
  pool: Question[],
  requestedCount: number,
  studentIdOrKey?: string
): Question[] {
  if (!pool || pool.length === 0) return [];
  if (pool.length <= requestedCount) {
    return shuffleArray([...pool]);
  }

  const storageKey = `mcq_attempted_qids_${studentIdOrKey || "default"}`;
  let attemptedIds: string[] = [];

  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      attemptedIds = JSON.parse(raw);
    }
  } catch {
    attemptedIds = [];
  }

  const unattempted = pool.filter((q) => !attemptedIds.includes(q.id));
  const attempted = pool.filter((q) => attemptedIds.includes(q.id));

  let selected: Question[] = [];

  if (unattempted.length >= requestedCount) {
    selected = shuffleArray([...unattempted]).slice(0, requestedCount);
  } else {
    const shuffledAttempted = shuffleArray([...attempted]);
    const needed = requestedCount - unattempted.length;
    selected = [...unattempted, ...shuffledAttempted.slice(0, needed)];
    selected = shuffleArray(selected);
    attemptedIds = [];
  }

  try {
    const newAttemptedIds = Array.from(new Set([...attemptedIds, ...selected.map((q) => q.id)]));
    if (newAttemptedIds.length > 500) {
      newAttemptedIds.splice(0, newAttemptedIds.length - 500);
    }
    localStorage.setItem(storageKey, JSON.stringify(newAttemptedIds));
  } catch {
    // Ignore storage quota error
  }

  return selected;
}

/**
 * Fisher-Yates pure randomization shuffle
 */
export function shuffleArray<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
