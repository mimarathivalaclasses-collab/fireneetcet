import heroStudentExam from "../../assets/images/hero_student_exam_1798612555416.jpg";
import courseMhtcet from "../../assets/images/course_mhtcet_1798612555764.jpg";
import courseNeet from "../../assets/images/course_neet_1798612555357.jpg";
import courseJee from "../../assets/images/course_jee_1798612555626.jpg";

export const MEDIA_ASSETS = {
  heroStudentExam,
  courseMhtcet,
  courseNeet,
  courseJee,
};

export function getCourseImage(examCategory?: string): string {
  const key = String(examCategory || "").toUpperCase();
  if (key.includes("NEET") || key.includes("PCB")) return courseNeet;
  if (key.includes("JEE")) return courseJee;
  return courseMhtcet;
}
