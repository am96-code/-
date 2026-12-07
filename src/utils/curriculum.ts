import type {
  ComboQuestion,
  LessonData,
  MasteryQuestion,
  QuickTestQuestionResult,
  QuickTestSummary,
  QuizQuestion,
  UnitData,
  UnitStatus,
} from '../types';
import {
  LEVEL_MASTERY_PASS_SCORE,
  LEVEL_MASTERY_QUESTION_COUNT,
  LEVEL_MASTERY_QUESTIONS,
} from '../data/levelMasteryQuestions';

export { LEVEL_MASTERY_PASS_SCORE, LEVEL_MASTERY_QUESTION_COUNT };

const LEVEL_ORDINAL_NAMES: Record<number, string> = {
  1: 'المستوى الأول',
  2: 'المستوى الثاني',
  3: 'المستوى الثالث',
  4: 'المستوى الرابع',
  5: 'المستوى الخامس',
  6: 'المستوى السادس',
};

export function getLevelLabel(levelId: number): string {
  return LEVEL_ORDINAL_NAMES[levelId] ?? `المستوى ${levelId}`;
}

export function getLevelTopicTitle(unitTitle: string): string {
  return unitTitle.replace(/^الوحدة\s*[0-9٠-٩]+\s*[:：\-—]\s*/u, '').trim();
}

export function scoreQuickTest(
  answers: Record<string, number>,
  questions: QuizQuestion[],
  units: UnitData[]
): QuickTestSummary {
  const totalCount = questions.length;
  let correctCount = 0;
  const wrongItems: { question: QuizQuestion; selectedIndex: number }[] = [];
  const questionResults: QuickTestQuestionResult[] = [];
  const unitWrongCounts: Record<number, number> = {};

  for (const q of questions) {
    const rawSelected = answers[q.id];
    const selectedIndex = typeof rawSelected === 'number' ? rawSelected : -1;
    const isCorrect = selectedIndex === q.correctIndex;
    questionResults.push({
      question: q,
      selectedIndex,
      isCorrect,
    });
    if (isCorrect) {
      correctCount += 1;
    } else {
      wrongItems.push({
        question: q,
        selectedIndex,
      });
      unitWrongCounts[q.unitId] = (unitWrongCounts[q.unitId] ?? 0) + 1;
    }
  }

  const scoreOutOf100 = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  const weakUnitIds: number[] = [];
  const masteredUnitIds: number[] = [];

  for (const unit of units) {
    if ((unitWrongCounts[unit.id] ?? 0) > 0) {
      weakUnitIds.push(unit.id);
    } else {
      masteredUnitIds.push(unit.id);
    }
  }

  return {
    scoreOutOf100,
    correctCount,
    totalCount,
    weakUnitIds,
    masteredUnitIds,
    wrongItems,
    questionResults,
  };
}

export const QUICK_TEST_TOTAL_QUESTIONS = 14;

export const QUICK_TEST_UNIT_QUOTAS: Record<number, number> = {
  1: 4,
  2: 2,
  3: 2,
  4: 2,
  5: 2,
  6: 2,
};

interface QuickTestCandidate {
  unitId: number;
  lessonId: number;
  label: string;
  question: QuizQuestion;
}

function getUnitQuickTestCandidates(
  unitId: number,
  allLessons: LessonData[]
): QuickTestCandidate[] {
  const unitLessons = allLessons
    .filter((l) => l.unitId === unitId)
    .sort((a, b) => a.id - b.id);

  const lessonById = new Map(unitLessons.map((l) => [l.id, l]));
  const candidates: QuickTestCandidate[] = [];
  const seenPrompts = new Set<string>();

  const pushUnique = (lesson: LessonData | undefined, question: QuizQuestion) => {
    const key = question.prompt.trim();
    if (seenPrompts.has(key)) return;
    seenPrompts.add(key);
    candidates.push({
      unitId,
      lessonId: lesson?.id ?? question.lessonId,
      label: lesson ? lesson.title.split(':')[0] : getLevelLabel(unitId),
      question,
    });
  };

  // Round-robin through skipQuestions so every lesson in the unit is represented evenly first
  const maxSkipLen = Math.max(...unitLessons.map((l) => l.skipQuestions.length), 0);
  for (let i = 0; i < maxSkipLen; i++) {
    for (const lesson of unitLessons) {
      const q = lesson.skipQuestions[i];
      if (q) pushUnique(lesson, q);
    }
  }

  // Append level mastery questions mapped to their unit lessons (or level label if unit has no lessons)
  const masteryPool = LEVEL_MASTERY_QUESTIONS[unitId] ?? [];
  for (const mq of masteryPool) {
    const lesson = lessonById.get(mq.lessonId) ?? unitLessons[0];
    pushUnique(lesson, {
      id: mq.id,
      unitId: mq.unitId,
      lessonId: mq.lessonId,
      prompt: mq.prompt,
      options: mq.options,
      correctIndex: mq.correctIndex,
      explanation: mq.explanation,
    });
  }

  return candidates;
}

export function buildInitialQuickTestQuestions(allLessons: LessonData[]): QuizQuestion[] {
  const orderedUnits = Object.keys(QUICK_TEST_UNIT_QUOTAS)
    .map(Number)
    .sort((a, b) => a - b);

  const picked: QuickTestCandidate[] = [];

  for (const unitId of orderedUnits) {
    const quota = QUICK_TEST_UNIT_QUOTAS[unitId] ?? 0;
    const candidates = getUnitQuickTestCandidates(unitId, allLessons);
    const chosen = candidates.slice(0, quota).sort((a, b) => a.lessonId - b.lessonId);
    picked.push(...chosen);
  }

  return picked.map(({ unitId, lessonId, label, question }, idx) => ({
    id: `qt-${question.id}`,
    unitId,
    lessonId,
    prompt: `س${idx + 1} (${label}): ${question.prompt}`,
    options: question.options,
    correctIndex: question.correctIndex,
    explanation: question.explanation,
  }));
}

export function buildShuffledQuickTestQuestions(
  allLessons: LessonData[],
  previousQuestions: QuizQuestion[] = [],
  rng: () => number = Math.random
): QuizQuestion[] {
  const orderedUnits = Object.keys(QUICK_TEST_UNIT_QUOTAS)
    .map(Number)
    .sort((a, b) => a - b);

  const prevIds = new Set(previousQuestions.map((q) => q.id));
  const picked: QuickTestCandidate[] = [];

  for (const unitId of orderedUnits) {
    const quota = QUICK_TEST_UNIT_QUOTAS[unitId] ?? 0;
    const candidates = getUnitQuickTestCandidates(unitId, allLessons);
    const unseen = shuffleWithRng(
      candidates.filter(
        ({ question }) =>
          !prevIds.has(`qt-${question.id}`) &&
          !previousQuestions.some((prev) => prev.prompt.includes(question.prompt))
      ),
      rng
    );
    const seen = shuffleWithRng(
      candidates.filter(
        ({ question }) =>
          prevIds.has(`qt-${question.id}`) ||
          previousQuestions.some((prev) => prev.prompt.includes(question.prompt))
      ),
      rng
    );
    const chosen = [...unseen, ...seen].slice(0, quota);
    picked.push(...chosen);
  }

  const shuffled = shuffleWithRng(picked, rng);

  return shuffled.map(({ unitId, lessonId, label, question }, idx) => ({
    id: `qt-${question.id}`,
    unitId,
    lessonId,
    prompt: `س${idx + 1} (${label}): ${question.prompt}`,
    options: question.options,
    correctIndex: question.correctIndex,
    explanation: question.explanation,
  }));
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function buildLevelMasteryQuestions(
  unitId: number,
  previousQuestionIds: string[] = [],
  count: number = LEVEL_MASTERY_QUESTION_COUNT,
  rng: () => number = Math.random
): MasteryQuestion[] {
  const pool = LEVEL_MASTERY_QUESTIONS[unitId] ?? [];
  if (pool.length === 0) return [];

  const prevSet = new Set(previousQuestionIds);
  const unseen = shuffleWithRng(
    pool.filter((q) => !prevSet.has(q.id)),
    rng
  );
  const seen = shuffleWithRng(
    pool.filter((q) => prevSet.has(q.id)),
    rng
  );

  const selected = [...unseen, ...seen].slice(0, Math.min(count, pool.length));
  return shuffleWithRng(selected, rng);
}

export function evaluateLevelMastery(
  correctCount: number,
  totalCount: number = LEVEL_MASTERY_QUESTION_COUNT
): { passed: boolean; percentage: number; requiredScore: number } {
  const safeTotal = Math.max(1, totalCount);
  const requiredScore = Math.min(safeTotal, LEVEL_MASTERY_PASS_SCORE);
  const percentage = Math.round((correctCount / safeTotal) * 100);
  return {
    passed: correctCount >= requiredScore,
    percentage,
    requiredScore,
  };
}

/**
 * Safeguard for warm-up review:
 * - Never triggers on Lesson 1.
 * - If user entered directly or jumped ahead via Quick Test, prefers L-1 if completed,
 *   otherwise falls back to the most recently completed lesson prior to L,
 *   or skips cleanly if no prior lesson has been completed yet.
 */
export function getWarmupLessonId(
  currentLessonId: number,
  completedLessonIds: number[],
  allLessons: LessonData[]
): number | null {
  if (currentLessonId <= 1) return null;
  const currentIndex = allLessons.findIndex((l) => l.id === currentLessonId);
  if (currentIndex <= 0) return null;

  const prevLesson = allLessons[currentIndex - 1];
  if (completedLessonIds.includes(prevLesson.id)) {
    return prevLesson.id;
  }

  // Fallback to most recently completed earlier lesson if user jumped via placement test
  const priorCompleted = completedLessonIds.filter((id) => id < currentLessonId);
  if (priorCompleted.length > 0) {
    return priorCompleted[priorCompleted.length - 1];
  }

  return null;
}

export function isUnitLessonsComplete(unit: UnitData, completedLessonIds: number[]): boolean {
  return unit.lessonIds.length > 0 && unit.lessonIds.every((id) => completedLessonIds.includes(id));
}

export function deriveUnitStatus(
  unit: UnitData,
  completedLessonIds: number[],
  masteredUnitIds: number[],
  gapUnitIds: number[]
): UnitStatus {
  if (masteredUnitIds.includes(unit.id)) return 'mastered';
  if (gapUnitIds.includes(unit.id)) return 'gap';
  if (isUnitLessonsComplete(unit, completedLessonIds)) return 'pending';
  return 'pending';
}

export function diagnoseComboMistake(
  question: ComboQuestion,
  selectedIndex: number
): { isCorrect: boolean; weakLessonId: number | null } {
  if (selectedIndex === question.correctIndex) {
    return { isCorrect: true, weakLessonId: null };
  }
  return {
    isCorrect: false,
    weakLessonId: question.weakLessonIdOnFail,
  };
}
