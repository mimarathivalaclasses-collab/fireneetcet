import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  ChevronRight,
  Download,
  FileText,
  FolderOpen,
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

const SUBJECT_ACCENTS: Record<SubjectName, { bg: string; border: string; text: string }> = {
  Physics: { bg: "bg-blue-50", border: "border-blue-200", text: "text-[#2563EB]" },
  Chemistry: { bg: "bg-violet-50", border: "border-violet-200", text: "text-[#7C3AED]" },
  Mathematics: { bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-700" },
  Biology: { bg: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-700" },
};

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
  const [selectedChapter, setSelectedChapter] = useState<string | null>(null);
  const [selectedExam, setSelectedExam] = useState<ExamCategory | "All">("All");
  const [viewerNote, setViewerNote] = useState<StudyNote | null>(initialOpenNote || null);
  const [pdfDetail, setPdfDetail] = useState<StudyNote | null>(null);
  const [loadingPdf, setLoadingPdf] = useState(false);

  useEffect(() => {
    if (initialOpenNote) {
      setSelectedSubject(initialOpenNote.subject);
      setSelectedChapter(initialOpenNote.chapter || "General");
      void openNoteViewer(initialOpenNote);
    }
  }, [initialOpenNote?.id]);

  // Step 1 filter by Exam & Search
  const examAndSearchFiltered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes.filter((n) => {
      if (selectedExam !== "All" && n.examCategory !== selectedExam) return false;
      if (q) {
        const hay = `${n.title} ${n.chapter} ${n.subject} ${n.examCategory} ${n.description || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [notes, search, selectedExam]);

  // Subject -> Chapters index
  const subjectStats = useMemo(() => {
    return SUBJECT_LIST.map((subj) => {
      const subjNotes = examAndSearchFiltered.filter((n) => n.subject === subj);
      const chapterMap = new Map<string, StudyNote[]>();
      for (const n of subjNotes) {
        const ch = (n.chapter || "General").trim();
        const arr = chapterMap.get(ch) || [];
        arr.push(n);
        chapterMap.set(ch, arr);
      }
      const chapters = Array.from(chapterMap.entries()).map(([chapter, items]) => ({
        chapter,
        subject: subj,
        notes: items,
        exams: Array.from(new Set(items.map((i) => i.examCategory))),
      }));
      return {
        subject: subj,
        chapters,
        notesCount: subjNotes.length,
      };
    });
  }, [examAndSearchFiltered]);

  // Chapters currently visible when a subject is selected
  const visibleChapters = useMemo(() => {
    if (selectedSubject === "All") {
      return subjectStats.flatMap((s) => s.chapters);
    }
    return subjectStats.find((s) => s.subject === selectedSubject)?.chapters || [];
  }, [subjectStats, selectedSubject]);

  // Notes inside selected Chapter (or flat filtered when searching)
  const visibleNotes = useMemo(() => {
    if (search.trim()) {
      return examAndSearchFiltered.filter(
        (n) =>
          (selectedSubject === "All" || n.subject === selectedSubject) &&
          (!selectedChapter || (n.chapter || "General").trim() === selectedChapter)
      );
    }
    if (!selectedChapter) return [];
    return examAndSearchFiltered.filter((n) => {
      if (selectedSubject !== "All" && n.subject !== selectedSubject) return false;
      return (n.chapter || "General").trim() === selectedChapter;
    });
  }, [examAndSearchFiltered, search, selectedSubject, selectedChapter]);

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

  const handleSelectSubject = (subj: SubjectName | "All") => {
    setSelectedSubject(subj);
    setSelectedChapter(null);
  };

  const activeBuiltInDetail =
    viewerNote && viewerNote.isBuiltIn ? getBuiltInNoteDetail(viewerNote.id) : null;

  const activePdfSrc = pdfDetail?.pdfDataUrl || pdfDetail?.pdfUrl || viewerNote?.pdfUrl || "";

  const isSearchMode = Boolean(search.trim());

  const renderNoteCard = (note: StudyNote) => {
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
            <div className="text-xs font-semibold text-[#7C3AED]">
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
          <p className="text-xs font-medium text-[#2563EB]">Chapter: {note.chapter}</p>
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
  };

  return (
    <div className={compact ? "space-y-6 w-full" : "w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-10 pb-24 lg:pb-12 space-y-6"}>
      {!compact && (
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
            Notes Library (Subject → Chapter → Notes)
          </h1>
          <p className="text-sm text-[#64748B]">
            Select your Subject, pick a Chapter, and open structured revision notes, formulas,
            solved examples, and downloadable PDFs.
          </p>
        </div>
      )}

      {/* Search, Exam Filter & Subject Tabs */}
      <div className="soft-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search subject, chapter, or note topic..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={selectedExam}
              onChange={(e) => {
                setSelectedExam(e.target.value as ExamCategory | "All");
                setSelectedChapter(null);
              }}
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
          <div className="md:col-span-3 flex items-center justify-end text-xs font-medium text-[#64748B] tabular-nums">
            {examAndSearchFiltered.length} notes available
          </div>
        </div>

        {/* Subject Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleSelectSubject("All")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              selectedSubject === "All"
                ? "bg-[#2563EB] text-white"
                : "bg-slate-100 text-[#64748B] hover:text-[#172033]"
            }`}
          >
            All Subjects ({examAndSearchFiltered.length})
          </button>
          {subjectStats.map((s) => (
            <button
              key={s.subject}
              type="button"
              onClick={() => handleSelectSubject(s.subject)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                selectedSubject === s.subject
                  ? "bg-[#2563EB] text-white"
                  : "bg-slate-100 text-[#64748B] hover:text-[#172033]"
              }`}
            >
              {s.subject} ({s.chapters.length} Ch · {s.notesCount})
            </button>
          ))}
        </div>

        {/* Breadcrumb Navigation: Subject -> Chapter -> Notes */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5 font-medium text-[#64748B]">
            <button
              type="button"
              onClick={() => {
                setSelectedSubject("All");
                setSelectedChapter(null);
              }}
              className={`hover:text-[#2563EB] cursor-pointer ${
                selectedSubject === "All" && !selectedChapter ? "text-[#172033] font-bold" : ""
              }`}
            >
              Subjects
            </button>
            {selectedSubject !== "All" && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                <button
                  type="button"
                  onClick={() => setSelectedChapter(null)}
                  className={`hover:text-[#2563EB] cursor-pointer ${
                    !selectedChapter ? "text-[#2563EB] font-bold" : ""
                  }`}
                >
                  {selectedSubject}
                </button>
              </>
            )}
            {selectedChapter && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-[#172033] font-bold">{selectedChapter}</span>
              </>
            )}
          </div>

          {selectedChapter && (
            <button
              type="button"
              onClick={() => setSelectedChapter(null)}
              className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#172033] font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Chapters</span>
            </button>
          )}
        </div>
      </div>

      {/* LEVEL 1: ALL SUBJECTS + CHAPTER DIRECTORY */}
      {!isSearchMode && selectedSubject === "All" && !selectedChapter && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {subjectStats.map((s) => {
              const acc = SUBJECT_ACCENTS[s.subject];
              return (
                <button
                  key={s.subject}
                  type="button"
                  onClick={() => handleSelectSubject(s.subject)}
                  className="soft-card soft-card-hover rounded-2xl p-5 text-left space-y-3 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`w-10 h-10 rounded-xl ${acc.bg} border ${acc.border} ${acc.text} flex items-center justify-center`}
                    >
                      <FolderOpen className="w-5 h-5" />
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#64748B]" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#172033]">{s.subject}</h3>
                    <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">
                      {s.chapters.length} Chapters · {s.notesCount} Notes
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* All Chapters grouped by Subject so user can jump straight to Sub -> Chapter */}
          <div className="space-y-5">
            {subjectStats
              .filter((s) => s.chapters.length > 0)
              .map((s) => {
                const acc = SUBJECT_ACCENTS[s.subject];
                return (
                  <div key={s.subject} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-bold text-[#172033] flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-md text-xs ${acc.bg} ${acc.text}`}>
                          {s.subject}
                        </span>
                        <span className="text-xs font-normal text-[#64748B]">
                          ({s.chapters.length} chapters)
                        </span>
                      </h2>
                      <button
                        type="button"
                        onClick={() => handleSelectSubject(s.subject)}
                        className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                      >
                        View {s.subject} Chapters →
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                      {s.chapters.map((ch) => (
                        <button
                          key={`${s.subject}_${ch.chapter}`}
                          type="button"
                          onClick={() => {
                            setSelectedSubject(s.subject);
                            setSelectedChapter(ch.chapter);
                          }}
                          className="soft-card soft-card-hover rounded-xl p-4 text-left flex items-center justify-between gap-3 cursor-pointer"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="text-[11px] font-semibold text-[#7C3AED]">
                              {ch.subject} · {ch.exams.join(", ")}
                            </div>
                            <div className="text-sm font-semibold text-[#172033] truncate">
                              {ch.chapter}
                            </div>
                            <div className="text-xs text-[#64748B] tabular-nums">
                              {ch.notes.length} {ch.notes.length === 1 ? "Note" : "Notes"} inside
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* LEVEL 2: SELECTED SUBJECT -> CHAPTER CARDS */}
      {!isSearchMode && selectedSubject !== "All" && !selectedChapter && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#172033]">
              {selectedSubject} — Select a Chapter
            </h2>
            <span className="text-xs text-[#64748B] tabular-nums">
              {visibleChapters.length} chapters
            </span>
          </div>
          {visibleChapters.length === 0 ? (
            <div className="soft-card rounded-2xl p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-[#172033]">No chapters available</p>
              <p className="text-xs text-[#64748B]">Try changing the exam filter above.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleChapters.map((ch) => (
                <button
                  key={ch.chapter}
                  type="button"
                  onClick={() => setSelectedChapter(ch.chapter)}
                  className="soft-card soft-card-hover rounded-2xl p-5 text-left flex flex-col justify-between gap-3 cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#7C3AED]">
                        {ch.subject} · {ch.exams.join(", ")}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-blue-50 text-[#2563EB] tabular-nums">
                        {ch.notes.length} {ch.notes.length === 1 ? "Note" : "Notes"}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#172033]">{ch.chapter}</h3>
                    <p className="text-xs text-[#64748B] line-clamp-2">
                      {ch.notes[0]?.description || "Chapter notes, formula sheets, and solved examples."}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#2563EB]">
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      Open Chapter Notes
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* LEVEL 3: NOTES INSIDE CHAPTER (OR SEARCH RESULTS) */}
      {(isSearchMode || selectedChapter) && (
        <div className="space-y-4">
          {selectedChapter && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#2563EB]">
                  {selectedSubject !== "All" ? selectedSubject : visibleNotes[0]?.subject} · Chapter Notes
                </p>
                <h2 className="text-lg font-bold text-[#172033]">{selectedChapter}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedChapter(null)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#172033] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Chapters</span>
              </button>
            </div>
          )}

          {visibleNotes.length === 0 ? (
            <div className="soft-card rounded-2xl p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-[#172033]">No matching notes found</p>
              <p className="text-xs text-[#64748B]">Try adjusting your search or exam filter.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {visibleNotes.map(renderNoteCard)}
            </div>
          )}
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
