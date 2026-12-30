import { jsPDF } from "jspdf";
import { PlatformQuestion, TestAttempt } from "../types";

// Convert common Unicode math/Greek characters to crisp ASCII-friendly text
// so jsPDF's built-in Helvetica font never prints garbled glyphs.
function cleanPdfText(input: string | number | undefined | null): string {
  return String(input ?? "")
    .replace(/\u2013|\u2014/g, "-")
    .replace(/\u2018|\u2019/g, "'")
    .replace(/\u201c|\u201d/g, '"')
    .replace(/\u00d7/g, "x")
    .replace(/\u00f7/g, "/")
    .replace(/\u00b0/g, " deg")
    .replace(/\u00b2/g, "^2")
    .replace(/\u00b3/g, "^3")
    .replace(/\u00b1/g, "+/-")
    .replace(/\u00b5|\u03bc/g, "u")
    .replace(/\u2192|\u21d2/g, "->")
    .replace(/\u2264/g, "<=")
    .replace(/\u2265/g, ">=")
    .replace(/\u2260/g, "!=")
    .replace(/\u2248/g, "~=")
    .replace(/\u221a/g, "sqrt")
    .replace(/\u221e/g, "inf")
    .replace(/\u222b/g, "int")
    .replace(/\u2212/g, "-")
    .replace(/\u207b/g, "-")
    .replace(/\u2070/g, "0")
    .replace(/\u00b9/g, "1")
    .replace(/\u2074/g, "4")
    .replace(/\u2075/g, "5")
    .replace(/\u2076/g, "6")
    .replace(/\u2077/g, "7")
    .replace(/\u2078/g, "8")
    .replace(/\u2079/g, "9")
    .replace(/\u2080/g, "0")
    .replace(/\u2081/g, "1")
    .replace(/\u2082/g, "2")
    .replace(/\u2083/g, "3")
    .replace(/\u2084/g, "4")
    .replace(/\u2085/g, "5")
    .replace(/\u2086/g, "6")
    .replace(/\u2087/g, "7")
    .replace(/\u2088/g, "8")
    .replace(/\u2089/g, "9")
    .replace(/\u0394/g, "Delta ")
    .replace(/\u03c0/g, "pi")
    .replace(/\u03c9/g, "w")
    .replace(/\u03a9/g, "ohm")
    .replace(/\u03b1/g, "alpha")
    .replace(/\u03b2/g, "beta")
    .replace(/\u03b3/g, "gamma")
    .replace(/\u03b4/g, "delta")
    .replace(/\u03b5/g, "e")
    .replace(/\u03b7/g, "eta")
    .replace(/\u03b8/g, "theta")
    .replace(/\u03bb/g, "lambda")
    .replace(/\u03bd/g, "v")
    .replace(/\u03c1/g, "rho")
    .replace(/\u03c3/g, "sigma")
    .replace(/\u03c6/g, "phi")
    .replace(/\u03c7/g, "chi")
    .replace(/\u03c8|\u03a8/g, "psi")
    .replace(/\u039b/g, "Lambda")
    .replace(/\u03a6/g, "Phi")
    .replace(/\u00b7|\u2022/g, ".")
    .replace(/\u208a|\u207a/g, "+")
    .replace(/[^\x20-\x7E\n]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds || 0));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
  return `${mins}m ${secs}s`;
}

export function downloadTestReportPdf(
  attempt: TestAttempt,
  questions: PlatformQuestion[]
): void {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let y = 16;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 14) {
      doc.addPage();
      y = 16;
    }
  };

  // Header Banner
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 0, pageWidth, 28, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Mi Marathiwala Classes", margin, 11);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text("Official Test Report, Answer Key & Detailed Solutions", margin, 18);
  doc.text(
    cleanPdfText(`Date: ${new Date(attempt.submittedAt || Date.now()).toLocaleDateString("en-IN")}`),
    pageWidth - margin,
    18,
    { align: "right" }
  );

  y = 36;
  doc.setTextColor(23, 32, 51);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  const titleLines = doc.splitTextToSize(cleanPdfText(attempt.testTitle), contentWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 5.5 + 2;

  // Summary box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 18, 2, 2, "FD");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    cleanPdfText(`Student: ${attempt.studentName || "Student"}  |  Exam: ${attempt.exam}`),
    margin + 4,
    y + 6.5
  );
  doc.setFont("helvetica", "bold");
  doc.setTextColor(37, 99, 235);
  doc.text(
    cleanPdfText(
      `Score: ${attempt.score}/${attempt.totalMarks}  |  Accuracy: ${attempt.accuracy}%  |  Correct: ${attempt.correctCount}  |  Wrong: ${attempt.incorrectCount}  |  Skipped: ${attempt.unattemptedCount}  |  Time: ${formatDuration(attempt.timeTakenSeconds)}`
    ),
    margin + 4,
    y + 13
  );
  y += 24;

  // Questions + Answers + Solutions
  const answerMap = attempt.answers || {};
  questions.forEach((q, idx) => {
    const picked = answerMap[q.id];
    const isUnattempted = picked === undefined;
    const isCorrect = picked === q.correctOption;
    const statusLabel = isUnattempted ? "Unattempted" : isCorrect ? "Correct" : "Incorrect";

    const qLines = doc.splitTextToSize(
      cleanPdfText(`Q${idx + 1}. ${q.questionText}`),
      contentWidth - 6
    );
    const optTextBlocks = (q.options || []).map((opt, optIdx) => {
      const marker =
        optIdx === q.correctOption
          ? " [ANSWER]"
          : optIdx === picked
          ? " [YOUR CHOICE]"
          : "";
      return doc.splitTextToSize(
        cleanPdfText(`${String.fromCharCode(65 + optIdx)}. ${opt}${marker}`),
        contentWidth - 10
      );
    });
    const solLines = doc.splitTextToSize(
      cleanPdfText(
        `Solution: ${q.formula ? `[Formula: ${q.formula}] ` : ""}${q.explanation || "Review the concept and formula."}`
      ),
      contentWidth - 10
    );

    const optHeight = optTextBlocks.reduce((sum, lines) => sum + lines.length * 4 + 0.8, 0);
    const cardHeight = 8 + qLines.length * 4.2 + optHeight + solLines.length * 3.8 + 7;

    ensureSpace(Math.min(cardHeight + 3, pageHeight - 30));

    // Meta line
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(124, 58, 237);
    doc.text(cleanPdfText(`${q.subject} - ${q.chapter || "General"}`), margin + 2, y + 3.5);

    if (isUnattempted) doc.setTextColor(100, 116, 139);
    else if (isCorrect) doc.setTextColor(21, 128, 61);
    else doc.setTextColor(185, 28, 28);
    doc.text(statusLabel, pageWidth - margin - 2, y + 3.5, { align: "right" });
    y += 6.5;

    // Question
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.8);
    doc.setTextColor(23, 32, 51);
    doc.text(qLines, margin + 2, y);
    y += qLines.length * 4.2 + 1.5;

    // Options
    doc.setFontSize(8.2);
    optTextBlocks.forEach((lines, optIdx) => {
      ensureSpace(lines.length * 4 + 2);
      if (optIdx === q.correctOption) {
        doc.setFont("helvetica", "bold");
        doc.setTextColor(21, 128, 61);
      } else if (optIdx === picked) {
        doc.setFont("helvetica", "bold");
        doc.setTextColor(185, 28, 28);
      } else {
        doc.setFont("helvetica", "normal");
        doc.setTextColor(51, 65, 85);
      }
      doc.text(lines, margin + 5, y);
      y += lines.length * 4 + 0.8;
    });

    // Solution box
    ensureSpace(solLines.length * 3.8 + 6);
    doc.setFillColor(239, 246, 255);
    doc.setDrawColor(191, 219, 254);
    const boxH = solLines.length * 3.8 + 4;
    doc.roundedRect(margin + 2, y + 0.5, contentWidth - 4, boxH, 1.5, 1.5, "FD");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.8);
    doc.setTextColor(30, 58, 138);
    doc.text(solLines, margin + 5, y + 4);
    y += boxH + 5;

    // Light divider
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y - 2, pageWidth - margin, y - 2);
  });

  // Footer page numbers
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Mi Marathiwala Classes  |  Page ${i} of ${totalPages}`,
      pageWidth / 2,
      pageHeight - 7,
      { align: "center" }
    );
  }

  const safeFile = cleanPdfText(attempt.testTitle)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 60);
  doc.save(`${safeFile || "test_report"}_solutions.pdf`);
}
