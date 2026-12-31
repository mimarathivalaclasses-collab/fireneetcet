import { TopicNote } from "../types";
import { PHYSICS_NOTES } from "./notes/physicsNotes";
import { PHYSICS_NOTES_ADDED } from "./notes/physicsNotesAdded";
import { PHYSICS_JEE_CET_EXTRA_NOTES } from "./notes/physicsJeeCetExtraNotes";
import { CHEMISTRY_NOTES } from "./notes/chemistryNotes";
import { CHEMISTRY_NOTES_ADDED } from "./notes/chemistryNotesAdded";
import { CHEMISTRY_JEE_CET_EXTRA_NOTES } from "./notes/chemistryJeeCetExtraNotes";
import { MATHS_NOTES } from "./notes/mathsNotes";
import { MATHS_NOTES_ADDED } from "./notes/mathsNotesAdded";
import { MATHS_JEE_CET_EXTRA_NOTES } from "./notes/mathsJeeCetExtraNotes";
import { BIOLOGY_NOTES } from "./notes/biologyNotes";
import { BIOLOGY_NOTES_ADDED } from "./notes/biologyNotesAdded";
import { NEET_BIOLOGY_EXTRA_NOTES } from "./notes/neetBiologyExtraNotes";
import { EXTRA_CHAPTERS_PHY_CHEM } from "./notes/extraChaptersPhyChem";
import { EXTRA_CHAPTERS_BIO_MATH } from "./notes/extraChaptersBioMath";
import { MISSING_SYLLABUS_NOTES } from "./notes/missingSyllabusNotes";
import { enrichAllTopicNotes } from "./notes/points100Manager";
import { enrichAllFullChapterNotes } from "./notes/fullChapterNotesEnricher";

const EXTRA_PHYSICS_NOTES = [
  ...EXTRA_CHAPTERS_PHY_CHEM.filter((n) => n.subject === "Physics"),
  ...MISSING_SYLLABUS_NOTES.filter((n) => n.subject === "Physics"),
];
const EXTRA_CHEMISTRY_NOTES = [
  ...EXTRA_CHAPTERS_PHY_CHEM.filter((n) => n.subject === "Chemistry"),
  ...MISSING_SYLLABUS_NOTES.filter((n) => n.subject === "Chemistry"),
];
const EXTRA_MATHS_NOTES = EXTRA_CHAPTERS_BIO_MATH.filter((n) => n.subject === "Mathematics");
const EXTRA_BIOLOGY_NOTES = [
  ...EXTRA_CHAPTERS_BIO_MATH.filter((n) => n.subject === "Biology"),
  ...MISSING_SYLLABUS_NOTES.filter((n) => n.subject === "Biology"),
];

const ALL_PHYSICS_NOTES = [
  ...PHYSICS_NOTES,
  ...PHYSICS_NOTES_ADDED,
  ...PHYSICS_JEE_CET_EXTRA_NOTES,
  ...EXTRA_PHYSICS_NOTES,
];
const ALL_CHEMISTRY_NOTES = [
  ...CHEMISTRY_NOTES,
  ...CHEMISTRY_NOTES_ADDED,
  ...CHEMISTRY_JEE_CET_EXTRA_NOTES,
  ...EXTRA_CHEMISTRY_NOTES,
];
const ALL_MATHS_NOTES = [
  ...MATHS_NOTES,
  ...MATHS_NOTES_ADDED,
  ...MATHS_JEE_CET_EXTRA_NOTES,
  ...EXTRA_MATHS_NOTES,
];
const ALL_BIOLOGY_NOTES = [
  ...BIOLOGY_NOTES,
  ...BIOLOGY_NOTES_ADDED,
  ...NEET_BIOLOGY_EXTRA_NOTES,
  ...EXTRA_BIOLOGY_NOTES,
];

const RAW_NOTES: TopicNote[] = [
  ...ALL_PHYSICS_NOTES,
  ...ALL_CHEMISTRY_NOTES,
  ...ALL_MATHS_NOTES,
  ...ALL_BIOLOGY_NOTES,
];

// All 108 topic notes enriched with full theory, solved examples, formulas, and 200 non-repeating high-yield points
export const TOPIC_NOTES_DATA: TopicNote[] = enrichAllTopicNotes(
  enrichAllFullChapterNotes(RAW_NOTES)
);

export {
  ALL_PHYSICS_NOTES as PHYSICS_NOTES,
  ALL_CHEMISTRY_NOTES as CHEMISTRY_NOTES,
  ALL_MATHS_NOTES as MATHS_NOTES,
  ALL_BIOLOGY_NOTES as BIOLOGY_NOTES,
};
