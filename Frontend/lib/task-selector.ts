import {
  TASK_BANK,
  CognitiveTask,
} from "./tasks";

// ==============================
// SHUFFLE ARRAY
// ==============================

function shuffle<T>(
  array: T[]
): T[] {
  return [...array].sort(
    () => Math.random() - 0.5
  );
}

// ==============================
// GET TASKS BY TYPE
// ==============================

function getTasksByType(
  type: string
): CognitiveTask[] {
  return TASK_BANK.filter(
    (task) => task.type === type
  );
}

// ==============================
// SELECT ASSESSMENT TASKS
// ==============================

export function generateAssessmentTasks(): CognitiveTask[] {
  const selected: CognitiveTask[] = [];

  // ------------------------------
  // REQUIRED DOMAINS
  // ------------------------------

  const memoryTasks =
    getTasksByType("memory");

  const fluencyTasks =
    getTasksByType("fluency");

  const languageTasks =
    getTasksByType("language");

  const attentionTasks =
    getTasksByType("attention");

  const executiveTasks =
    getTasksByType("executive");

  // ------------------------------
  // PICK ONE FROM EACH CORE DOMAIN
  // ------------------------------

  selected.push(
    shuffle(memoryTasks)[0]
  );

  selected.push(
    shuffle(fluencyTasks)[0]
  );

  selected.push(
    shuffle(languageTasks)[0]
  );

  // ------------------------------
  // RANDOMLY ADD EXTRA DOMAIN
  // ------------------------------

  const optionalPools = [
    attentionTasks,
    executiveTasks,
  ];

  const randomPool =
    shuffle(optionalPools)[0];

  selected.push(
    shuffle(randomPool)[0]
  );

  // ------------------------------
  // FINAL SHUFFLE
  // ------------------------------

  return shuffle(selected);
}