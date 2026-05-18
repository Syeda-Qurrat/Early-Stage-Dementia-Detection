import { generateInterpretation } from "./groq";

// ==============================
// TYPES
// ==============================

export interface AssessmentData {
  userId: string;

  name: string;

  age: number;

  cognitiveTest: {
    memoryWords: string[];

    recalledWords: string[];

    attentionAnswer: string;

    attentionCorrect?: boolean;
  };

  speechTest: {
    dayDescription: string;

    animalList: string;

    recordingDuration: number;

    wordCount?: number;

    animalCount?: number;
  };
}

export interface AssessmentResult {
  id: string;

  date: string;

  aiInterpretation: string;

  cognitiveScore: number;

  riskLevel:
    | "low"
    | "medium"
    | "high";

  features: {
    speechClarity: number;

    pauseStability: number;

    memoryScore: number;

    attentionScore: number;

    lexicalDiversity: number;

    speechComplexity: number;

    speechRate: number;

    fillerWordStability: number;
  };

  recommendations: string[];

  confidence: number;
}

export interface HistoryEntry {
  id: string;

  date: string;

  cognitiveScore: number;

  riskLevel:
    | "low"
    | "medium"
    | "high";
}

// ==============================
// UTILITIES
// ==============================

const delay = (ms: number) =>
  new Promise((res) =>
    setTimeout(res, ms)
  );

// ==============================
// MAIN AI INTERPRETATION ENGINE
// ==============================

export async function analyzeAssessment(
  data: AssessmentData
): Promise<AssessmentResult> {

  // --------------------------------
  // SIMULATED PROCESSING DELAY
  // --------------------------------

  await delay(1500);

  // --------------------------------
  // CLEANED TEXT
  // --------------------------------

  const cleanedText =
    data.speechTest.dayDescription
      .trim()
      .toLowerCase();

  // --------------------------------
  // AI INTERPRETATION
  // --------------------------------

  const aiInterpretation =
    await generateInterpretation(
      cleanedText,
      {}
    );

  // --------------------------------
  // RETURN PLACEHOLDER STRUCTURE
  // REAL SCORES ARE INJECTED
  // FROM scoring-engine.ts
  // --------------------------------

  return {
    id: `assessment-${Date.now()}`,

    date: new Date().toISOString(),

    aiInterpretation,

    cognitiveScore: 0,

    riskLevel: "medium",

    features: {
      speechClarity: 0,

      pauseStability: 0,

      memoryScore: 0,

      attentionScore: 0,

      lexicalDiversity: 0,

      speechComplexity: 0,

      speechRate: 0,

      fillerWordStability: 0,
    },

    recommendations: [
      "Maintain cognitive engagement",

      "Stay socially active",

      "Monitor changes over time",
    ],

    confidence: 85,
  };
}

// ==============================
// HISTORY
// ==============================

export async function fetchHistory(): Promise<
  HistoryEntry[]
> {

  await delay(500);

  const now = new Date();

  return [
    {
      id: "1",

      date: new Date(
        now.getTime() -
          30 * 86400000
      ).toISOString(),

      cognitiveScore: 72,

      riskLevel: "medium",
    },

    {
      id: "2",

      date: new Date(
        now.getTime() -
          60 * 86400000
      ).toISOString(),

      cognitiveScore: 65,

      riskLevel: "medium",
    },

    {
      id: "3",

      date: new Date(
        now.getTime() -
          90 * 86400000
      ).toISOString(),

      cognitiveScore: 78,

      riskLevel: "low",
    },
  ];
}

// ==============================
// REPORT GENERATION
// ==============================

export async function generateReport(
  result: AssessmentResult
): Promise<Blob> {

  await delay(300);

  const content = `
Cognitive Screening Report
--------------------------

Score:
${result.cognitiveScore}/100

Risk Level:
${result.riskLevel.toUpperCase()}

Confidence:
${result.confidence}%

--- Features ---

Memory Score:
${result.features.memoryScore.toFixed(
  1
)}%

Attention Score:
${result.features.attentionScore.toFixed(
  1
)}%

Speech Clarity:
${result.features.speechClarity.toFixed(
  1
)}%

Lexical Diversity:
${result.features.lexicalDiversity.toFixed(
  1
)}%

Speech Complexity:
${result.features.speechComplexity.toFixed(
  1
)}%

Pause Stability:
${result.features.pauseStability.toFixed(
  1
)}%

Speech Rate:
${result.features.speechRate.toFixed(
  1
)} WPM

Filler Word Stability:
${result.features.fillerWordStability.toFixed(
  1
)}%

--- AI Interpretation ---

${result.aiInterpretation}

--- Recommendations ---

${result.recommendations
  .map(
    (r, i) =>
      `${i + 1}. ${r}`
  )
  .join("\n")}
`;

  return new Blob(
    [content],
    {
      type: "text/plain",
    }
  );
}