import { Question, ExamType, SubjectType, DifficultyLevel } from "../types";

export function generateProceduralQuestions(
  exam: ExamType,
  subject: SubjectType,
  count: number = 10,
  difficulty: DifficultyLevel = "Medium"
): Question[] {
  const generated: Question[] = [];
  const now = Date.now();

  const physicsTemplates = [
    {
      chapter: "Rotational Dynamics",
      gen: (i: number) => {
        const r = 2 + (i % 8);
        const m = 1 + (i % 5);
        const v = 10 + i * 2;
        const correctVal = ((m * v * v) / r).toFixed(1);
        const w1 = ((m * v) / r).toFixed(1);
        const w2 = ((m * v * v) / (2 * r)).toFixed(1);
        const w3 = ((m * v * v * 2) / r).toFixed(1);
        return {
          textEn: `A particle of mass ${m} kg is revolving in a circular path of radius ${r} m with a uniform speed of ${v} m/s. What is the centripetal force acting on it?`,
          options: [`${correctVal} N`, `${w1} N`, `${w2} N`, `${w3} N`],
          correct: 0,
          formula: "F = (m * v^2) / r",
          explanationEn: `Centripetal force is given by F = (m * v^2) / r = (${m} * ${v}^2) / ${r} = ${correctVal} N.`,
        };
      },
    },
    {
      chapter: "Current Electricity",
      gen: (i: number) => {
        const r1 = 3 + (i % 6);
        const r2 = 6 + (i % 6);
        const rEq = ((r1 * r2) / (r1 + r2)).toFixed(2);
        const w1 = (r1 + r2).toFixed(2);
        const w2 = (r1 * r2).toFixed(2);
        const w3 = ((r1 + r2) / 2).toFixed(2);
        return {
          textEn: `Two resistors of resistance ${r1} Ω and ${r2} Ω are connected in parallel. What is the equivalent resistance of the combination?`,
          options: [`${rEq} Ω`, `${w1} Ω`, `${w2} Ω`, `${w3} Ω`],
          correct: 0,
          formula: "1/R = 1/R1 + 1/R2 => R = (R1 * R2) / (R1 + R2)",
          explanationEn: `Parallel combination formula: R_eq = (R1 * R2) / (R1 + R2) = (${r1} * ${r2}) / (${r1} + ${r2}) = ${rEq} Ω.`,
        };
      },
    },
  ];

  const chemistryTemplates = [
    {
      chapter: "Chemical Thermodynamics",
      gen: (i: number) => {
        const q = 200 + i * 50;
        const w = 80 + i * 20;
        const du = q - w;
        return {
          textEn: `A system absorbs ${q} J of heat and performs ${w} J of work on the surroundings. The change in internal energy (ΔU) is:`,
          options: [`+${du} J`, `+${q + w} J`, `-${du} J`, `-${q + w} J`],
          correct: 0,
          formula: "ΔU = q + w (by IUPAC convention, w is negative for work done by system)",
          explanationEn: `First Law of Thermodynamics: ΔU = q - w = ${q} - ${w} = +${du} J.`,
        };
      },
    },
    {
      chapter: "Solutions",
      gen: (i: number) => {
        const mol = (0.5 + (i % 4) * 0.5).toFixed(1);
        const vol = 2;
        const molarity = (parseFloat(mol) / vol).toFixed(2);
        return {
          textEn: `What is the molarity of a solution containing ${mol} moles of solute dissolved in ${vol} L of solution?`,
          options: [
            `${molarity} M`,
            `${(parseFloat(mol) * vol).toFixed(2)} M`,
            `${(parseFloat(mol) + vol).toFixed(2)} M`,
            `0.10 M`,
          ],
          correct: 0,
          formula: "M = n / V (L)",
          explanationEn: `Molarity = Moles of solute / Volume in L = ${mol} / ${vol} = ${molarity} M.`,
        };
      },
    },
  ];

  const mathTemplates = [
    {
      chapter: "Matrices",
      gen: (i: number) => {
        const a = 2 + (i % 4);
        const b = 3 + (i % 3);
        const c = 1 + (i % 5);
        const d = 4 + (i % 4);
        const det = a * d - b * c;
        return {
          textEn: `Find the determinant of matrix A = [[${a}, ${b}], [${c}, ${d}]]:`,
          options: [`${det}`, `${det + 2}`, `${det - 3}`, `${a * d + b * c}`],
          correct: 0,
          formula: "|A| = ad - bc",
          explanationEn: `|A| = (${a})(${d}) - (${b})(${c}) = ${a * d} - ${b * c} = ${det}.`,
        };
      },
    },
  ];

  const bioTemplates = [
    {
      chapter: "Reproduction in Lower and Higher Plants",
      gen: () => {
        return {
          textEn: `The transfer of pollen grains from the anther to the stigma of the same flower is known as:`,
          options: ["Autogamy", "Geitonogamy", "Xenogamy", "Apomixis"],
          correct: 0,
          formula: "Self-pollination within the same flower = Autogamy",
          explanationEn: `Autogamy is the type of self-pollination in which pollen transfer occurs within the same flower.`,
        };
      },
    },
  ];

  const templates =
    subject === "Physics"
      ? physicsTemplates
      : subject === "Chemistry"
      ? chemistryTemplates
      : subject === "Mathematics"
      ? mathTemplates
      : bioTemplates;

  for (let i = 0; i < count; i++) {
    const tIndex = (i + Math.floor(Math.random() * templates.length)) % templates.length;
    const t = templates[tIndex];
    const randomSeed = Math.floor(Math.random() * 50) + i * 3 + 1;
    const data = t.gen(randomSeed);

    const indices = [0, 1, 2, 3];
    for (let s = indices.length - 1; s > 0; s--) {
      const j = Math.floor(Math.random() * (s + 1));
      [indices[s], indices[j]] = [indices[j], indices[s]];
    }

    const shuffledEn = indices.map((idx) => data.options[idx]) as [string, string, string, string];
    const correctOptionIdx = indices.indexOf(data.correct);

    generated.push({
      id: `auto_${subject.toLowerCase()}_${now}_${i + 1}_${Math.random().toString(36).substring(2, 6)}`,
      exam,
      subject,
      chapter: t.chapter,
      topic: `${t.chapter} Practice Set`,
      difficulty,
      questionText: data.textEn,
      options: shuffledEn,
      correctOption: correctOptionIdx,
      explanation: data.explanationEn,
      formula: data.formula,
      isCustom: true,
      isAiGenerated: true,
    });
  }

  return generated;
}
