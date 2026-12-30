import React, { useEffect, useMemo, useState } from "react";
import {
  Bookmark,
  Download,
  FileText,
  Printer,
  Search,
  X,
} from "lucide-react";
import { ExamCategory, StudyNote, SubjectName } from "../types";
import { getBuiltInNoteDetail, SUBJECT_LIST } from "../data/catalogBridge";
import { platformApi } from "../api";
import { printTopicNotesReport } from "../../utils/pdfExport";

interface NotesLibraryProps {
  notes: StudyNote[];
  bookmarkedIds: Set<string>;
  onToggleBookmark: (note: StudyNote) => void;
  initialOpenNote?: StudyNote | null;
  onClearInitialNote?: () => void;
  compact?: boolean;
}

export const NotesLibrary: React.FC<NotesLibraryProps> = ({
  notes,
  bookmarkedIds,
  onToggleBookmark,
  initialOpenNote,
  onClearInitialNote,
  compact = false,
}) => {
  const [search, setSearch] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<SubjectName | "All">("All");
  const [selectedExam, setSelectedExam] = useState<ExamCategory | "All">("All");
  const [viewerNote, setViewerNote] = useState<StudyNote | null>(initialOpenNote || null);
  const [pdfDetail, setPdfDetail] = useState<StudyNote | null>(null);
  const [loadingPdf, setLoadingPdf] = useState(false);

  useEffect(() => {
    if (initialOpenNote) {
      void openNoteViewer(initialOpenNote);
    }
  }, [initialOpenNote?.id]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes.filter((n) => {
      if (selectedSubject !== "All" && n.subject !== selectedSubject) return false;
      if (selectedExam !== "All" && n.examCategory !== selectedExam) return false;
      if (q) {
        const hay = `${n.title} ${n.chapter} ${n.subject} ${n.examCategory} ${n.description || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [notes, search, selectedSubject, selectedExam]);

  const openNoteViewer = async (note: StudyNote) => {
    setViewerNote(note);
    setPdfDetail(null);
    if (!note.isBuiltIn) {
      setLoadingPdf(true);
      try {
        const res = await platformApi.getNoteById(note.id);
        setPdfDetail(res.note);
      } catch {
        setPdfDetail(note);
      } finally {
        setLoadingPdf(false);
      }
    }
  };

  const closeViewer = () => {
    setViewerNote(null);
    setPdfDetail(null);
    if (onClearInitialNote) onClearInitialNote();
  };

  const activeBuiltInDetail =
    viewerNote && viewerNote.isBuiltIn ? getBuiltInNoteDetail(viewerNote.id) : null;

  const activePdfSrc = pdfDetail?.pdfDataUrl || pdfDetail?.pdfUrl || viewerNote?.pdfUrl || "";

  return (
    <div className={compact ? "space-y-6" : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6"}>
      {!compact && (
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
            Notes Library
          </h1>
          <p className="text-sm text-[#64748B]">
            Chapter-wise revision notes, formulas, solved examples, and PDF materials across
            Physics, Chemistry, Mathematics, and Biology.
          </p>
        </div>
      )}

      {/* Search & Filters */}
      <div className="soft-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes by title, chapter, or keyword..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={selectedExam}
              onChange={(e) => setSelectedExam(e.target.value as ExamCategory | "All")}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              <option value="All">All Exams</option>
              <option value="MHT-CET">MHT-CET</option>
              <option value="NEET">NEET</option>
              <option value="JEE">JEE</option>
              <option value="11th">11th Standard</option>
              <option value="12th">12th Standard</option>
            </select>
          </div>
          <div className="md:col-span-3 flex items-center justify-end text-xs text-[#64748B] tabular-nums">
            Showing {filtered.length} notes
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["All", ...SUBJECT_LIST] as const).map((subj) => (
            <button
              key={subj}
              type="button"
              onClick={() => setSelectedSubject(subj)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                selectedSubject === subj
                  ? "bg-[#2563EB] text-white"
                  : "bg-slate-100 text-[#64748B] hover:text-[#172033]"
              }`}
            >
              {subj === "All" ? "All Subjects" : subj}
            </button>
          ))}
        </div>
      </div>

      {/* Notes Grid */}
      {filtered.length === 0 ? (
        <div className="soft-card rounded-2xl p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-[#172033]">No matching notes found</p>
          <p className="text-xs text-[#64748B]">Try adjusting your search or exam filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((note) => {
            const isBookmarked = bookmarkedIds.has(note.id);
            const dateText = new Date(note.uploadedAt || Date.now()).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            });
            return (
              <article
                key={note.id}
                className="soft-card soft-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-medium text-[#7C3AED]">
                      {note.subject} · {note.examCategory}
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(note)}
                      aria-label={isBookmarked ? "Remove bookmark" : "Bookmark note"}
                      className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                        isBookmarked
                          ? "text-[#F59E0B] bg-amber-50"
                          : "text-[#64748B] hover:bg-slate-100"
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${isBookmarked ? "fill-[#F59E0B]" : ""}`} />
                    </button>
                  </div>
                  <h3 className="text-base font-semibold text-[#172033] leading-snug line-clamp-2">
                    {note.title}
                  </h3>
                  <p className="text-xs text-[#64748B]">Chapter: {note.chapter}</p>
                  {note.description && (
                    <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                      {note.description}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#64748B] tabular-nums">{dateText}</span>
                  <button
                    type="button"
                    onClick={() => openNoteViewer(note)}
                    className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>{note.isBuiltIn ? "Open Notes" : "View PDF"}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Note / PDF Viewer Modal */}
      {viewerNote && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="text-xs font-medium text-[#7C3AED]">
                  {viewerNote.subject} · {viewerNote.examCategory} · {viewerNote.chapter}
                </div>
                <h2 className="text-base sm:text-lg font-bold text-[#172033] truncate">
                  {viewerNote.title}
                </h2>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {viewerNote.allowDownload && activeBuiltInDetail && (
                  <button
                    type="button"
                    onClick={() => printTopicNotesReport([activeBuiltInDetail], "Mi Marathiwala Classes")}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-[#172033] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Print / PDF</span>
                  </button>
                )}
                {viewerNote.allowDownload && activePdfSrc && (
                  <a
                    href={activePdfSrc}
                    download={viewerNote.fileName || `${viewerNote.title}.pdf`}
                    className="px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Download</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={closeViewer}
                  className="p-2 rounded-lg text-[#64748B] hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6 bg-[#F8FAFC]">
              {viewerNote.isBuiltIn && activeBuiltInDetail ? (
                <div className="space-y-6">
                  <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1.5">
                    <h3 className="text-sm font-semibold text-[#172033]">Chapter Overview</h3>
                    <p className="text-sm text-[#64748B] leading-relaxed">
                      {activeBuiltInDetail.summary}
                    </p>
                  </div>

                  {activeBuiltInDetail.sections?.map((sec, idx) => (
                    <section key={idx} className="p-5 rounded-xl bg-white border border-slate-200 space-y-3">
                      <h3 className="text-base font-semibold text-[#172033]">{sec.title}</h3>
                      <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#172033]">
                        {sec.points.map((pt, i) => (
                          <li key={i} className="leading-relaxed">
                            {pt}
                          </li>
                        ))}
                      </ul>
                      {sec.keyFormula && (
                        <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 font-mono-num text-xs text-[#2563EB]">
                          <strong>Formula:</strong> {sec.keyFormula}
                        </div>
                      )}
                      {sec.examTip && (
                        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                          <strong>Exam Tip:</strong> {sec.examTip}
                        </div>
                      )}
                    </section>
                  ))}

                  {activeBuiltInDetail.keyFormulasTable?.length > 0 && (
                    <section className="p-5 rounded-xl bg-white border border-slate-200 space-y-3">
                      <h3 className="text-base font-semibold text-[#172033]">Quick Formula Sheet</h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs sm:text-sm">
                          <thead className="bg-slate-50 border-b border-slate-200 text-[#64748B]">
                            <tr>
                              <th className="px-3 py-2 font-semibold">Concept</th>
                              <th className="px-3 py-2 font-semibold">Formula</th>
                              <th className="px-3 py-2 font-semibold">Description</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {activeBuiltInDetail.keyFormulasTable.map((f, i) => (
                              <tr key={i}>
                                <td className="px-3 py-2 font-medium text-[#172033]">{f.name}</td>
                                <td className="px-3 py-2 font-mono-num text-[#2563EB]">{f.formula}</td>
                                <td className="px-3 py-2 text-[#64748B]">{f.description}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </section>
                  )}

                  {activeBuiltInDetail.solvedExamples?.length ? (
                    <section className="p-5 rounded-xl bg-white border border-slate-200 space-y-3">
                      <h3 className="text-base font-semibold text-[#172033]">Solved Examples</h3>
                      <div className="space-y-3">
                        {activeBuiltInDetail.solvedExamples.map((ex, i) => (
                          <div key={i} className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2 text-xs sm:text-sm">
                            <div className="font-semibold text-[#172033]">{ex.title}</div>
                            <p className="text-[#172033]">{ex.problem}</p>
                            <ol className="list-decimal pl-5 space-y-1 text-[#64748B]">
                              {ex.solutionSteps.map((s, j) => (
                                <li key={j}>{s}</li>
                              ))}
                            </ol>
                            <div className="font-semibold text-emerald-700">Answer: {ex.answer}</div>
                          </div>
                        ))}
                      </div>
                    </section>
                  ) : null}
                </div>
              ) : loadingPdf ? (
                <div className="py-20 text-center text-sm text-[#64748B]">Loading PDF document...</div>
              ) : activePdfSrc ? (
                <div className="space-y-3">
                  <iframe
                    src={activePdfSrc}
                    title={viewerNote.title}
                    className="w-full h-[65vh] rounded-xl border border-slate-200 bg-white"
                  />
                  {!viewerNote.allowDownload && (
                    <p className="text-xs text-[#64748B] text-center">
                      Download is restricted for this study material by the administrator.
                    </p>
                  )}
                </div>
              ) : (
                <div className="py-16 text-center space-y-2">
                  <p className="text-sm font-semibold text-[#172033]">Document preview unavailable</p>
                  <p className="text-xs text-[#64748B]">
                    {viewerNote.description || "Contact your instructor for the PDF file."}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
