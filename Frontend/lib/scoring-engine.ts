import type {
  CognitiveTask,
} from "./tasks";

// ==============================
// TYPES
// ==============================

export interface TaskResponse {
  task: CognitiveTask;

  response: string;
}

export interface ScoringResult {
  memory_score: number;

  attention_score: number;

  speech_clarity: number;

  lexical_diversity: number;

  speech_complexity: number;

  speech_rate: number;

  filler_word_stability: number;

  pause_stability: number;

  risk_score: number;

  risk_level:
    | "low"
    | "medium"
    | "high";
}

// ==============================
// UTILITIES
// ==============================

const clamp = (
  num: number,
  min = 0,
  max = 100
) =>
  Math.max(
    min,
    Math.min(max, num)
  );

const normalize = (
  text: string
) =>
  text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

// ==============================
// NLP FEATURES
// ==============================

function lexicalDiversity(
  text: string
) {
  const words = text
    .split(" ")
    .filter(Boolean);

  const unique = new Set(words);

  if (words.length === 0)
    return 0;

  return clamp(
    (unique.size /
      words.length) *
      55,
    20,
    85
  );
}

function speechComplexity(
  text: string
) {
  const sentences = text
    .split(/[.!?]/)
    .filter(Boolean);

  const words = text
    .split(" ")
    .filter(Boolean).length;

  if (sentences.length === 0)
    return 20;

  return clamp(
    (words /
      sentences.length) *
      4,
    20,
    85
  );
}

function fillerWordCount(
  text: string
) {
  const fillers = [
    "um",
    "uh",
    "like",
    "basically",
    "actually",
    "hmm",
  ];

  let count = 0;

  fillers.forEach((filler) => {
    const regex = new RegExp(
      `\\b${filler}\\b`,
      "gi"
    );

    const matches =
      text.match(regex);

    if (matches) {
      count += matches.length;
    }
  });

  return count;
}

function speechRate(
  text: string
) {
  const words = text
    .split(" ")
    .filter(Boolean).length;

  return clamp(
    70 + words * 0.8,
    60,
    140
  );
}

// ==============================
// TASK ANALYSIS
// ==============================

function analyzeTask(
  task: CognitiveTask,
  response: string
) {
  const cleaned =
    normalize(response);

  const diversity =
    lexicalDiversity(cleaned);

  const complexity =
    speechComplexity(cleaned);

  const fillers =
    fillerWordCount(cleaned);

  const rate =
    speechRate(cleaned);

  // --------------------------
  // DEFAULT FEATURES
  // --------------------------

  let memory = 50;

  let attention = 50;

  let clarity = 60;

  // ==========================
  // TASK-SPECIFIC LOGIC
  // ==========================

  switch (task.type) {
    // ------------------------
    // MEMORY
    // ------------------------

    case "memory":
      memory = clamp(
        response.length * 1.5,
        30,
        95
      );

      attention = 65;

      break;

    // ------------------------
    // FLUENCY
    // ------------------------

    case "fluency":
      memory = 60;

      attention = 70;

      clarity = clamp(
        diversity * 0.8,
        40,
        90
      );

      break;

    // ------------------------
    // ATTENTION
    // ------------------------

    case "attention":
      attention = clamp(
        response.length * 2,
        30,
        95
      );

      memory = 55;

      break;

    // ------------------------
    // LANGUAGE
    // ------------------------

    case "language":
      clarity = clamp(
        diversity * 0.5 +
          complexity * 0.4,
        40,
        95
      );

      break;

    // ------------------------
    // EXECUTIVE
    // ------------------------

    case "executive":
      attention = clamp(
        complexity * 0.8,
        40,
        90
      );

      clarity = clamp(
        diversity * 0.5 +
          complexity * 0.3,
        40,
        90
      );

      break;
  }

  // ==========================
  // FINAL FEATURES
  // ==========================

  return {
    memory_score: memory,

    attention_score:
      attention,

    speech_clarity:
      clarity,

    lexical_diversity:
      diversity,

    speech_complexity:
      complexity,

    speech_rate: rate,

    filler_word_stability:
      clamp(
        85 - fillers * 6,
        30,
        90
      ),

    pause_stability:
      clamp(
        75 -
          fillers * 4 +
          diversity * 0.15,
        30,
        90
      ),
  };
}

// ==============================
// MAIN SCORING ENGINE
// ==============================

export function scoreAssessment(
  responses: TaskResponse[]
): ScoringResult {
  const taskResults =
    responses.map((r) =>
      analyzeTask(
        r.task,
        r.response
      )
    );

  // --------------------------
  // AVERAGE FEATURES
  // --------------------------

  const average = (
    key: keyof ReturnType<
      typeof analyzeTask
    >
  ) =>
    taskResults.reduce(
      (sum, item) =>
        sum + item[key],
      0
    ) / taskResults.length;

  const memory_score =
    average("memory_score");

  const attention_score =
    average(
      "attention_score"
    );

  const speech_clarity =
    average(
      "speech_clarity"
    );

  const lexical_diversity =
    average(
      "lexical_diversity"
    );

  const speech_complexity =
    average(
      "speech_complexity"
    );

  const speech_rate =
    average("speech_rate");

  const filler_word_stability =
    average(
      "filler_word_stability"
    );

  const pause_stability =
    average(
      "pause_stability"
    );

  // --------------------------
  // FINAL RISK SCORE
  // --------------------------

  const risk_score = Math.round(
    memory_score * 0.25 +
      attention_score * 0.20 +
      speech_clarity * 0.20 +
      lexical_diversity * 0.10 +
      speech_complexity * 0.10 +
      filler_word_stability *
        0.10 +
      pause_stability * 0.05
  );

  // --------------------------
  // RISK LEVEL
  // --------------------------

  let risk_level:
    | "low"
    | "medium"
    | "high";

  if (risk_score >= 75) {
    risk_level = "low";
  } else if (
    risk_score >= 50
  ) {
    risk_level = "medium";
  } else {
    risk_level = "high";
  }

  // ==========================
  // RETURN
  // ==========================

  return {
    memory_score,

    attention_score,

    speech_clarity,

    lexical_diversity,

    speech_complexity,

    speech_rate,

    filler_word_stability,

    pause_stability,

    risk_score,

    risk_level,
  };
}