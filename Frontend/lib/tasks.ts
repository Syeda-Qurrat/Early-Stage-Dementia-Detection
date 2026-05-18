export type CognitiveTaskType =
  | "memory"
  | "fluency"
  | "attention"
  | "language"
  | "executive";

export interface CognitiveTask {
  id: string;

  type: CognitiveTaskType;

  title: string;

  instruction: string;

  expectedFormat:
    | "speech"
    | "text"
    | "list";

  difficulty:
    | "easy"
    | "medium"
    | "hard";

  scoringWeight: number;
}

export const TASK_BANK: CognitiveTask[] = [
  // =========================
  // MEMORY TASKS
  // =========================

  {
    id: "memory_words",

    type: "memory",

    title: "Word Recall",

    instruction:
      "Remember these words: Apple, River, Chair, Garden, Clock. You will recall them later.",

    expectedFormat: "speech",

    difficulty: "easy",

    scoringWeight: 1.2,
  },

  {
    id: "story_memory",

    type: "memory",

    title: "Story Recall",

    instruction:
      "Listen carefully and summarize what happened in your morning today.",

    expectedFormat: "speech",

    difficulty: "medium",

    scoringWeight: 1.5,
  },

  // =========================
  // VERBAL FLUENCY
  // =========================

  {
    id: "animal_fluency",

    type: "fluency",

    title: "Animal Naming",

    instruction:
      "Name as many animals as you can.",

    expectedFormat: "list",

    difficulty: "easy",

    scoringWeight: 1.0,
  },

  {
    id: "fruit_fluency",

    type: "fluency",

    title: "Fruit Naming",

    instruction:
      "Name as many fruits as possible.",

    expectedFormat: "list",

    difficulty: "easy",

    scoringWeight: 1.0,
  },

  // =========================
  // ATTENTION
  // =========================

  {
    id: "reverse_numbers",

    type: "attention",

    title: "Reverse Digits",

    instruction:
      "Repeat these numbers backwards: 7 2 9",

    expectedFormat: "speech",

    difficulty: "medium",

    scoringWeight: 1.4,
  },

  {
    id: "serial_subtraction",

    type: "attention",

    title: "Serial Subtraction",

    instruction:
      "Subtract 7 continuously starting from 100.",

    expectedFormat: "speech",

    difficulty: "hard",

    scoringWeight: 1.8,
  },

  // =========================
  // LANGUAGE
  // =========================

  {
    id: "describe_day",

    type: "language",

    title: "Daily Narrative",

    instruction:
      "Describe your day in detail.",

    expectedFormat: "speech",

    difficulty: "easy",

    scoringWeight: 1.2,
  },

  {
    id: "picture_description",

    type: "language",

    title: "Scene Description",

    instruction:
      "Describe what is happening around you right now.",

    expectedFormat: "speech",

    difficulty: "medium",

    scoringWeight: 1.4,
  },

  // =========================
  // EXECUTIVE FUNCTION
  // =========================

  {
    id: "similarities",

    type: "executive",

    title: "Concept Similarity",

    instruction:
      "How are a train and a bicycle similar?",

    expectedFormat: "speech",

    difficulty: "medium",

    scoringWeight: 1.5,
  },

  {
    id: "decision_reasoning",

    type: "executive",

    title: "Decision Making",

    instruction:
      "What would you do if you lost your wallet?",

    expectedFormat: "speech",

    difficulty: "medium",

    scoringWeight: 1.6,
  },
];