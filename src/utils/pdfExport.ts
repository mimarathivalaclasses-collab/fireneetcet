import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { TestResultData, LanguageMode, Question, TopicNote } from "../types";
import { escapeHtml } from "./htmlEscape";

export const formatTimeDisplay = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
};

export const printTestResultReport = (result: TestResultData, _language: LanguageMode = "en") => {
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    window.print();
    return;
  }

  const examLabel =
    result.exam === "NEET"
      ? "NEET (National Eligibility cum Entrance Test)"
      : result.exam === "JEE_MAIN"
      ? "JEE Main (Joint Entrance Examination)"
      : "MHT-CET (Maharashtra Common Entrance Test)";

  const dateStr = new Date(result.completedAt || Date.now()).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const subjectRows = result.subjectBreakdown
    .map(
      (sub) => `
      <tr>
        <td style="padding: 8px 10px; border: 1px solid #cbd5e1; font-weight: 700; color: #0f172a;">${escapeHtml(sub.subject)}</td>
        <td style="padding: 8px 10px; border: 1px solid #cbd5e1; text-align: center;">${sub.totalQuestions}</td>
        <td style="padding: 8px 10px; border: 1px solid #cbd5e1; text-align: center; color: #16a34a; font-weight: 700;">${sub.correct}</td>
        <td style="padding: 8px 10px; border: 1px solid #cbd5e1; text-align: center; color: #dc2626; font-weight: 700;">${sub.wrong}</td>
        <td style="padding: 8px 10px; border: 1px solid #cbd5e1; text-align: center; color: #64748b;">${sub.unattempted}</td>
        <td style="padding: 8px 10px; border: 1px solid #cbd5e1; text-align: center; font-weight: 700; color: #2563eb;">${sub.score} / ${sub.maxScore}</td>
        <td style="padding: 8px 10px; border: 1px solid #cbd5e1; text-align: center; font-weight: 700; color: ${
          sub.accuracy >= 70 ? "#16a34a" : sub.accuracy >= 40 ? "#d97706" : "#dc2626"
        };">${sub.accuracy}%</td>
      </tr>
    `
    )
    .join("");

  const questionCards = result.questions
    .map((q, idx) => {
      const userAns = result.userAnswers[q.id];
      const isCorrect = userAns === q.correctOption;
      const isUnattempted = userAns === undefined;
      const optLetters = ["A", "B", "C", "D"];

      const statusBadge = isCorrect
        ? '<span style="background: #dcfce7; color: #15803d; border: 1px solid #86efac; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 700;">Correct</span>'
        : isUnattempted
        ? '<span style="background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 700;">Skipped</span>'
        : '<span style="background: #fee2e2; color: #b91c1c; border: 1px solid #fca5a5; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 700;">Incorrect</span>';

      const optionsHtml = q.options
        .map((opt, optI) => {
          const letter = optLetters[optI];
          const isRightOpt = optI === q.correctOption;
          const isUserChoice = userAns === optI;

          let bg = "#f8fafc";
          let border = "#e2e8f0";
          let color = "#334155";
          let tag = "";

          if (isRightOpt) {
            bg = "#f0fdf4";
            border = "#86efac";
            color = "#166534";
            tag = ' <strong style="color: #15803d; font-size: 11px; margin-left: 6px;">[Correct Answer]</strong>';
          }
          if (isUserChoice && !isRightOpt) {
            bg = "#fef2f2";
            border = "#fca5a5";
            color = "#991b1b";
            tag = ' <strong style="color: #b91c1c; font-size: 11px; margin-left: 6px;">[Your Choice]</strong>';
          }

          return `
            <div style="background: ${bg}; border: 1px solid ${border}; color: ${color}; padding: 7px 10px; border-radius: 6px; font-size: 12px; margin-bottom: 5px;">
              <strong>${letter}.</strong> ${escapeHtml(opt)} ${tag}
            </div>
          `;
        })
        .join("");

      return `
        <div style="page-break-inside: avoid; break-inside: avoid; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px 14px; margin-bottom: 14px; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #f1f5f9; padding-bottom: 6px; margin-bottom: 8px;">
            <div>
              <strong style="font-size: 13px; color: #0f172a;">Question #${idx + 1}</strong>
              <span style="background: #e0e7ff; color: #3730a3; padding: 2px 6px; border-radius: 4px; font-size: 11px; margin-left: 8px; font-weight: 700;">${escapeHtml(q.subject)}</span>
              <span style="color: #64748b; font-size: 11px; margin-left: 6px;">• ${escapeHtml(q.chapter)}</span>
            </div>
            <div>${statusBadge}</div>
          </div>

          <div style="font-size: 13px; font-weight: 600; color: #0f172a; line-height: 1.5; margin-bottom: 8px;">
            ${escapeHtml(q.questionText)}
          </div>

          <div style="margin-bottom: 8px;">
            ${optionsHtml}
          </div>

          <div style="background: #f8fafc; border-left: 3px solid #6366f1; padding: 8px 10px; border-radius: 4px; font-size: 11.5px; color: #1e293b;">
            <div style="font-weight: 700; color: #4338ca; margin-bottom: 3px;">Step-by-step Solution:</div>
            ${
              q.formula
                ? `<div style="background: #eef2ff; border: 1px solid #c7d2fe; padding: 3px 6px; border-radius: 4px; font-family: monospace; font-size: 11px; color: #312e81; margin-bottom: 4px;">
                    <strong>Formula:</strong> ${escapeHtml(q.formula)}
                  </div>`
                : ""
            }
            <div style="line-height: 1.5;">${escapeHtml(q.explanation)}</div>
          </div>
        </div>
      `;
    })
    .join("");

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>${result.exam}_Mock_Test_Result_${Date.now()}</title>
      <style>
        @page {
          size: A4 portrait;
          margin: 12mm 10mm;
        }
        * {
          box-sizing: border-box;
          font-family: 'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        body {
          background-color: #ffffff;
          color: #0f172a;
          margin: 0;
          padding: 16px;
          font-size: 12px;
          line-height: 1.4;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .header-box {
          border-bottom: 2px solid #0f172a;
          padding-bottom: 12px;
          margin-bottom: 14px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }
        .header-title {
          font-size: 18px;
          font-weight: 800;
          color: #0f172a;
          letter-spacing: -0.5px;
        }
        .header-sub {
          font-size: 12px;
          color: #475569;
          margin-top: 2px;
        }
        .score-box {
          display: flex;
          gap: 10px;
          margin-bottom: 14px;
        }
        .score-card {
          flex: 1;
          padding: 10px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          background: #f8fafc;
          text-align: center;
        }
        .score-card .val {
          font-size: 18px;
          font-weight: 800;
          color: #0f172a;
        }
        .score-card .lbl {
          font-size: 10.5px;
          color: #64748b;
          margin-top: 2px;
          font-weight: 600;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 16px;
          font-size: 11.5px;
        }
        th {
          background: #f1f5f9;
          color: #0f172a;
          padding: 7px 10px;
          border: 1px solid #cbd5e1;
          text-align: left;
          font-weight: 700;
        }
        .no-print {
          margin-bottom: 15px;
          padding: 10px 14px;
          background: #e0f2fe;
          border: 1px solid #bae6fd;
          border-radius: 8px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        @media print {
          body { padding: 0; }
          .no-print { display: none !important; }
        }
      </style>
    </head>
    <body>
      <div class="no-print">
        <span style="font-size: 12.5px; font-weight: 700; color: #0369a1;">
          NEET • JEE • MHT-CET Mock Test Result & Solution Report PDF
        </span>
        <button onclick="window.print()" style="background: #0284c7; color: #ffffff; border: none; padding: 7px 14px; border-radius: 6px; font-weight: 700; cursor: pointer; font-size: 12px;">
          Save as PDF / Print
        </button>
      </div>

      <div class="header-box" style="border-bottom: 3px solid #ea580c;">
        <div>
          <div style="font-size: 20px; font-weight: 900; color: #c2410c; letter-spacing: -0.5px; margin-bottom: 3px;">Mi Marathiwala Classes, Ambad</div>
          <div class="header-title">${examLabel} — Official Scorecard & Analysis</div>
          <div class="header-sub">${escapeHtml(result.title)}</div>
          <div style="font-size: 11px; color: #64748b; margin-top: 3px;">Date: ${dateStr} • Time Taken: ${formatTimeDisplay(result.timeTakenSeconds)}</div>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 10.5px; font-weight: 700; color: #64748b;">Total Score</div>
          <div style="font-size: 22px; font-weight: 800; color: #ea580c;">${result.score} <span style="font-size: 13px; color: #64748b; font-weight: normal;">/ ${result.maxMarks}</span></div>
          <div style="font-size: 10.5px; font-weight: 700; color: #16a34a;">Percentage: ${result.percentage}% • Accuracy: ${result.accuracy}%</div>
        </div>
      </div>

      <div class="score-box">
        <div class="score-card">
          <div class="val" style="color: #16a34a;">${result.correct} / ${result.totalQuestions}</div>
          <div class="lbl">Correct</div>
        </div>
        <div class="score-card">
          <div class="val" style="color: #dc2626;">${result.wrong}</div>
          <div class="lbl">Incorrect</div>
        </div>
        <div class="score-card">
          <div class="val" style="color: #64748b;">${result.unattempted}</div>
          <div class="lbl">Skipped</div>
        </div>
        <div class="score-card">
          <div class="val" style="color: #2563eb;">${formatTimeDisplay(result.timeTakenSeconds)}</div>
          <div class="lbl">Time Taken</div>
        </div>
      </div>

      <h3 style="font-size: 12.5px; font-weight: 800; text-transform: uppercase; color: #0f172a; margin-bottom: 6px; border-left: 3px solid #2563eb; padding-left: 8px;">
        Subject-wise Score Analysis
      </h3>
      <table>
        <thead>
          <tr>
            <th>Subject</th>
            <th style="text-align: center;">Questions</th>
            <th style="text-align: center;">Correct</th>
            <th style="text-align: center;">Wrong</th>
            <th style="text-align: center;">Skipped</th>
            <th style="text-align: center;">Score</th>
            <th style="text-align: center;">Accuracy %</th>
          </tr>
        </thead>
        <tbody>
          ${subjectRows}
        </tbody>
      </table>

      <h3 style="font-size: 12.5px; font-weight: 800; text-transform: uppercase; color: #0f172a; margin-top: 18px; margin-bottom: 10px; border-left: 3px solid #16a34a; padding-left: 8px;">
        Questions & Detailed Step Solutions
      </h3>

      ${questionCards}

      <div style="margin-top: 24px; padding-top: 8px; border-top: 1px solid #ea580c; text-align: center; font-size: 11px; color: #64748b; font-weight: bold;">
        Mi Marathiwala Classes, Ambad • MHT-CET • NEET • JEE Main Practice & Test Analytics
      </div>

      <script>
        window.addEventListener('load', () => {
          setTimeout(() => { window.print(); }, 350);
        });
      </script>
    </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(htmlContent);
  printWindow.document.close();
};

export const downloadTestResultDirectPDF = async (
  elementId: string,
  fileName: string = "Mock_Test_Report.pdf",
  onProgress?: (msg: string) => void
): Promise<void> => {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error("Report element not found");
  }

  if (onProgress) onProgress("Generating PDF, please wait...");

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: "#ffffff",
    windowWidth: element.scrollWidth,
  });

  const imgData = canvas.toDataURL("image/jpeg", 0.95);
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();
  const imgWidth = pdfWidth - 10;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  let heightLeft = imgHeight;
  let position = 5;

  pdf.addImage(imgData, "JPEG", 5, position, imgWidth, imgHeight);
  heightLeft -= pdfHeight;

  while (heightLeft > 0) {
    position = heightLeft - imgHeight + 5;
    pdf.addPage();
    pdf.addImage(imgData, "JPEG", 5, position, imgWidth, imgHeight);
    heightLeft -= pdfHeight;
  }

  pdf.save(fileName);
};

export const printQuestionsBankReport = (
  questions: Question[],
  examTitle: string = "All Exams Question Bank",
  _language: LanguageMode = "en"
) => {
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    window.print();
    return;
  }

  const dateStr = new Date().toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const questionCards = questions
    .map((q, idx) => {
      const optLetters = ["A", "B", "C", "D"];

      const optionsHtml = q.options
        .map((opt, optI) => {
          const letter = optLetters[optI];
          const isRightOpt = optI === q.correctOption;
          const bg = isRightOpt ? "#f0fdf4" : "#f8fafc";
          const border = isRightOpt ? "#86efac" : "#e2e8f0";
          const color = isRightOpt ? "#166534" : "#334155";
          const tag = isRightOpt
            ? ' <strong style="color: #15803d; font-size: 11px; margin-left: 6px;">[Correct Answer]</strong>'
            : "";

          return `
            <div style="background: ${bg}; border: 1px solid ${border}; color: ${color}; padding: 6px 10px; border-radius: 6px; font-size: 12px; margin-bottom: 4px;">
              <strong>${letter}.</strong> ${escapeHtml(opt)} ${tag}
            </div>
          `;
        })
        .join("");

      return `
        <div style="page-break-inside: avoid; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; margin-bottom: 12px; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; border-bottom: 1px solid #f1f5f9; padding-bottom: 6px;">
            <div style="font-size: 12px; font-weight: 800; color: #1e293b;">
              Question #${idx + 1} • <span style="color: #2563eb;">${escapeHtml(q.subject)}</span> • <span style="color: #475569;">${escapeHtml(q.chapter)}</span>
            </div>
            <div style="font-size: 10.5px; font-weight: 700; color: #64748b;">
              ${escapeHtml(q.exam)} | ${escapeHtml(q.difficulty)} ${q.pyqYear ? `• [${escapeHtml(q.pyqYear)}]` : ""}
            </div>
          </div>

          <div style="font-size: 13px; color: #0f172a; font-weight: 700; margin-bottom: 8px; line-height: 1.5;">
            ${escapeHtml(q.questionText)}
          </div>

          <div style="margin-top: 8px;">
            ${optionsHtml}
          </div>

          ${
            q.formula
              ? `<div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 6px; padding: 6px 10px; margin-top: 8px; font-size: 11.5px; color: #1e40af;">
                  <strong>Formula:</strong> <code style="font-family: monospace; font-weight: 700;">${escapeHtml(q.formula)}</code>
                </div>`
              : ""
          }

          ${
            q.explanation
              ? `<div style="background: #f8fafc; border-left: 3px solid #6366f1; padding: 8px 10px; margin-top: 6px; font-size: 11.5px; color: #334155; line-height: 1.45;">
                  <div><strong style="color: #1e293b;">Explanation:</strong> ${escapeHtml(q.explanation)}</div>
                </div>`
              : ""
          }
        </div>
      `;
    })
    .join("");

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>${escapeHtml(examTitle)}_Question_Bank_${Date.now()}</title>
      <style>
        @page { size: A4 portrait; margin: 12mm 10mm; }
        * { box-sizing: border-box; font-family: 'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
        body { background-color: #ffffff; color: #0f172a; margin: 0; padding: 16px; font-size: 12px; line-height: 1.4; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .header-title { font-size: 18px; font-weight: 800; color: #0f172a; letter-spacing: -0.5px; }
        .header-sub { font-size: 12px; color: #475569; margin-top: 2px; }
        .meta-badge { background: #f1f5f9; border: 1px solid #cbd5e1; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 700; color: #334155; text-align: right; }
      </style>
    </head>
    <body>
      <div style="border-bottom: 3px solid #ea580c; padding-bottom: 12px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: flex-start;">
        <div>
          <div style="font-size: 20px; font-weight: 900; color: #c2410c; letter-spacing: -0.5px; margin-bottom: 3px;">Mi Marathiwala Classes, Ambad</div>
          <div class="header-title">${escapeHtml(examTitle)} — Official Question Bank & Solutions</div>
          <div class="header-sub">MHT-CET • NEET • JEE Main Practice Questions, Answer Key & Step-by-step Explanations</div>
        </div>
        <div class="meta-badge">
          <div>Total Questions: <strong>${questions.length}</strong></div>
          <div>Date: ${dateStr}</div>
        </div>
      </div>

      <div style="margin-bottom: 14px;">
        ${questionCards}
      </div>

      <div style="margin-top: 24px; padding-top: 8px; border-top: 1px solid #ea580c; text-align: center; font-size: 11px; color: #64748b; font-weight: bold;">
        Mi Marathiwala Classes, Ambad • MHT-CET • NEET • JEE Main Official Syllabus & Question Bank
      </div>

      <script>
        window.addEventListener('load', () => {
          setTimeout(() => { window.print(); }, 350);
        });
      </script>
    </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(htmlContent);
  printWindow.document.close();
};

export const printTopicNotesReport = (
  notes: TopicNote[],
  instituteName: string = "Mi Marathiwala Classes, Ambad",
  _language: LanguageMode = "en"
) => {
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    window.print();
    return;
  }

  const dateStr = new Date().toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const escapePrintText = (str: string): string =>
    String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const notesHtml = notes
    .map((note) => {
      const coreTheoryHtml =
        note.coreTheoryOverview && note.coreTheoryOverview.length > 0
          ? `
            <div style="background: #eef2ff; border: 1px solid #c7d2fe; border-radius: 8px; padding: 10px 12px; margin-bottom: 12px;">
              <h4 style="margin: 0 0 6px 0; font-size: 12.5px; font-weight: 800; color: #312e81;">
                Core Theory & Conceptual Overview
              </h4>
              <ol style="margin: 0; padding-left: 18px; font-size: 11px; color: #1e293b;">
                ${note.coreTheoryOverview
                  .map(
                    (item) => `<li style="margin-bottom: 4px; line-height: 1.45;">${escapePrintText(item)}</li>`
                  )
                  .join("")}
              </ol>
            </div>
          `
          : "";

      const solvedExamplesHtml =
        note.solvedExamples && note.solvedExamples.length > 0
          ? `
            <div style="margin-top: 14px; margin-bottom: 14px; background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; padding: 12px;">
              <h4 style="margin: 0 0 8px 0; font-size: 12.5px; font-weight: 800; color: #065f46; border-bottom: 1px solid #a7f3d0; padding-bottom: 4px;">
                Worked Solved Examples (${note.solvedExamples.length})
              </h4>
              ${note.solvedExamples
                .map(
                  (ex) => `
                <div style="background: #ffffff; border: 1px solid #d1fae5; border-radius: 6px; padding: 8px 10px; margin-bottom: 8px; font-size: 11px;">
                  <div style="font-weight: 800; color: #047857; margin-bottom: 3px;">${escapePrintText(ex.title)}</div>
                  <div style="font-weight: 700; color: #0f172a; margin-bottom: 4px;">${escapePrintText(ex.problem)}</div>
                  <ol style="margin: 0 0 4px 0; padding-left: 16px; color: #334155;">
                    ${ex.solutionSteps
                      .map((s) => `<li style="margin-bottom: 2px;">${escapePrintText(s)}</li>`)
                      .join("")}
                  </ol>
                  <div style="font-weight: 800; color: #065f46;">Final Answer: ${escapePrintText(ex.answer)}</div>
                </div>
              `
                )
                .join("")}
            </div>
          `
          : "";

      const sectionsHtml = note.sections
        .map((sec) => {
          const pointsListHtml = sec.points
            .map(
              (pt) => `
                <li style="margin-bottom: 6px; line-height: 1.5; color: #1e293b;">
                  <div style="color: #0f172a; font-size: 11.5px;">${escapePrintText(pt)}</div>
                </li>
              `
            )
            .join("");

          return `
            <div style="margin-bottom: 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px;">
              <h3 style="margin: 0 0 8px 0; font-size: 13.5px; font-weight: 800; color: #1e293b; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px;">
                ${escapePrintText(sec.title)}
              </h3>

              <ul style="margin: 0 0 8px 0; padding-left: 18px; font-size: 12px;">
                ${pointsListHtml}
              </ul>

              ${
                sec.keyFormula
                  ? `<div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 6px; padding: 6px 10px; margin-top: 6px; font-size: 11.5px; color: #1e40af;">
                      <strong>Key Formula:</strong> <code style="font-family: monospace; font-weight: 700; color: #1d4ed8;">${escapePrintText(sec.keyFormula)}</code>
                    </div>`
                  : ""
              }

              ${
                sec.keyMnemonic
                  ? `<div style="background: #fdf4ff; border: 1px solid #f0abfc; border-radius: 6px; padding: 6px 10px; margin-top: 6px; font-size: 11.5px; color: #86198f;">
                      <strong>Memory Trick:</strong> ${escapePrintText(sec.keyMnemonic)}
                    </div>`
                  : ""
              }

              ${
                sec.examTip
                  ? `<div style="background: #fefce8; border: 1px solid #fef08a; border-radius: 6px; padding: 6px 10px; margin-top: 6px; font-size: 11px; color: #854d0e;">
                      <strong>Exam Tip:</strong> ${escapePrintText(sec.examTip)}
                    </div>`
                  : ""
              }
            </div>
          `;
        })
        .join("");

      const formulasTableRows = note.keyFormulasTable
        .map(
          (f) => `
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 6px 10px; font-weight: 700; color: #1e293b; font-size: 11.5px;">${escapePrintText(f.name)}</td>
            <td style="padding: 6px 10px; font-family: monospace; font-weight: 700; color: #2563eb; font-size: 11.5px;">${escapePrintText(f.formula)}</td>
            <td style="padding: 6px 10px; color: #475569; font-size: 11px;">${escapePrintText(f.description)}</td>
          </tr>
        `
        )
        .join("");

      const mistakesRows = note.commonMistakesToAvoid
        .map(
          (m) => `
          <div style="background: #fff1f2; border-left: 3px solid #e11d48; padding: 6px 10px; border-radius: 4px; margin-bottom: 6px; font-size: 11px;">
            <div style="color: #9f1239; font-weight: 700;">Common Mistake: ${escapePrintText(m.mistake)}</div>
            <div style="color: #15803d; font-weight: 700; margin-top: 2px;">Correction: ${escapePrintText(m.correction)}</div>
          </div>
        `
        )
        .join("");

      return `
        <div style="page-break-inside: avoid; border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 16px; margin-bottom: 24px; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 12px;">
            <div>
              <span style="background: #e0e7ff; color: #3730a3; font-weight: 800; font-size: 10.5px; padding: 2px 8px; border-radius: 4px;">
                ${escapePrintText(note.subject)}
              </span>
              <span style="background: #fee2e2; color: #991b1b; font-weight: 800; font-size: 10.5px; padding: 2px 8px; border-radius: 4px; margin-left: 6px;">
                ${escapePrintText(note.highYieldWeightage)} Weightage
              </span>
              <h2 style="margin: 6px 0 2px 0; font-size: 16px; font-weight: 800; color: #0f172a;">
                ${escapePrintText(note.chapter)}
              </h2>
              <div style="font-size: 12px; color: #475569;">
                ${escapePrintText(note.title)}
              </div>
            </div>
            <div style="text-align: right; font-size: 11px; font-weight: 700; color: #64748b;">
              Exams: ${escapePrintText(note.exams.join(", "))}
            </div>
          </div>

          <div style="background: #f1f5f9; border-radius: 6px; padding: 8px 12px; margin-bottom: 12px; font-size: 12px; color: #334155;">
            <strong>Chapter Summary:</strong> ${escapePrintText(note.summary)}
          </div>

          ${coreTheoryHtml}

          <div>
            ${sectionsHtml}
          </div>

          ${solvedExamplesHtml}

          ${
            note.points100 && note.points100.length > 0
              ? `
              <div style="margin-top: 14px; margin-bottom: 14px; background: #faf5ff; border: 1.5px solid #d8b4fe; border-radius: 8px; padding: 12px;">
                <h4 style="margin: 0 0 8px 0; font-size: 13px; font-weight: 800; color: #6b21a8; border-bottom: 1px solid #e9d5ff; padding-bottom: 4px;">
                  ${note.points100.length} High-Yield Exam Revision Points
                </h4>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                  ${note.points100
                    .map(
                      (p) => `
                    <div style="background: #ffffff; border: 1px solid #f3e8ff; border-radius: 6px; padding: 6px 8px; font-size: 10.5px; line-height: 1.4;">
                      <div style="font-weight: 700; color: #581c87;">
                        <span style="background: #e9d5ff; color: #581c87; border-radius: 3px; padding: 1px 4px; margin-right: 4px; font-size: 10px;">#${escapeHtml(p.id)}</span>
                        ${escapeHtml(p.point)}
                      </div>
                      ${
                        p.formula
                          ? `<div style="font-family: monospace; font-weight: 700; color: #2563eb; margin-top: 2px; font-size: 10px;">Formula: ${escapeHtml(p.formula)}</div>`
                          : ""
                      }
                    </div>
                  `
                    )
                    .join("")}
                </div>
              </div>
            `
              : ""
          }

          ${
            note.keyFormulasTable.length > 0
              ? `
              <div style="margin-top: 12px; margin-bottom: 12px;">
                <h4 style="margin: 0 0 6px 0; font-size: 12.5px; font-weight: 800; color: #0f172a;">
                  Quick Formula Reference Table
                </h4>
                <table style="width: 100%; border-collapse: collapse; border: 1px solid #e2e8f0; background: #ffffff;">
                  <thead>
                    <tr style="background: #f8fafc; border-bottom: 2px solid #cbd5e1; text-align: left;">
                      <th style="padding: 6px 10px; font-size: 11px; color: #475569;">Concept</th>
                      <th style="padding: 6px 10px; font-size: 11px; color: #475569;">Formula</th>
                      <th style="padding: 6px 10px; font-size: 11px; color: #475569;">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${formulasTableRows}
                  </tbody>
                </table>
              </div>
            `
              : ""
          }

          ${
            note.commonMistakesToAvoid.length > 0
              ? `
              <div style="margin-top: 12px;">
                <h4 style="margin: 0 0 6px 0; font-size: 12px; font-weight: 800; color: #9f1239;">
                  Common Exam Mistakes & Corrections
                </h4>
                ${mistakesRows}
              </div>
            `
              : ""
          }
        </div>
      `;
    })
    .join("");

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Quick_Revision_Topic_Notes_${Date.now()}</title>
      <style>
        @page { size: A4 portrait; margin: 12mm 10mm; }
        * { box-sizing: border-box; font-family: 'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
        body { background-color: #ffffff; color: #0f172a; margin: 0; padding: 16px; font-size: 12px; line-height: 1.4; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .header-box { border-bottom: 3px solid #ea580c; padding-bottom: 12px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: flex-start; }
        .inst-name { font-size: 20px; font-weight: 900; color: #c2410c; letter-spacing: -0.5px; }
        .header-title { font-size: 14px; font-weight: 800; color: #0f172a; margin-top: 2px; }
        .header-sub { font-size: 11.5px; color: #64748b; margin-top: 2px; }
        .meta-badge { background: #f8fafc; border: 1px solid #cbd5e1; padding: 6px 12px; border-radius: 8px; font-size: 11px; font-weight: 700; color: #334155; text-align: right; }
      </style>
    </head>
    <body>
      <div class="header-box">
        <div>
          <div class="inst-name">${escapeHtml(instituteName)}</div>
          <div class="header-title">Chapter-wise Quick Revision Notes & 200-Point Sheets</div>
          <div class="header-sub">MHT-CET • NEET • JEE Main High-Yield Rules, Formulas, Memory Tricks & Solved Insights</div>
        </div>
        <div class="meta-badge">
          <div>Total Chapters: <strong>${notes.length}</strong></div>
          <div>Date: ${dateStr}</div>
        </div>
      </div>

      <div style="margin-bottom: 16px;">
        ${notesHtml}
      </div>

      <div style="margin-top: 24px; padding-top: 10px; border-top: 1px solid #ea580c; text-align: center; font-size: 11px; color: #64748b; font-weight: bold;">
        ${escapeHtml(instituteName)} • MHT-CET / NEET / JEE Main Official Study Notes • All Rights Reserved
      </div>

      <script>
        window.addEventListener('load', () => {
          setTimeout(() => { window.print(); }, 350);
        });
      </script>
    </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(htmlContent);
  printWindow.document.close();
};
