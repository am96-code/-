import type { SmartExerciseItem } from '../types';

export const LESSON_PROGRESS_STORAGE_KEY = 'math_bridge_lesson_progress_v1';

export type PersistedMasteryTab = 'concepts' | 'major' | 'exercises';
export type PersistedDomainTileId = 'specialty' | 'daily' | 'tech' | 'business';

export interface PersistedLessonPlayerProgress {
  maxUnlockedStationIdx: number;
  masteryTab: PersistedMasteryTab;
  hasInteractedWithSim: boolean;
  conceptsSolvedCount: number;
  conceptsTotalCount: number;
  hasViewedMajorExample: boolean;
  masteryExercisesSolved: number;
  masteryExercisesTotal: number;
  dryRecallChoice: number | null;
  passedExercises: Record<string, boolean>;
}

export interface PersistedConceptAccordionProgress {
  expandedTopics: Record<number, boolean>;
  cuedNextIdx: number | null;
  selectedSymbolByTopic: Record<number, number | null>;
  selectedOptionByTopic: Record<number, number | null>;
  solvedTopicIndices: Record<number, boolean>;
}

export interface PersistedMajorExamplesProgress {
  activeDomain: PersistedDomainTileId | null;
  activeIndexByDomain: Record<PersistedDomainTileId, number>;
}

export interface PersistedExerciseInteractionState {
  selectedAnswer: string;
  status: 'idle' | 'correct' | 'wrong';
  checkedAnswer: string;
  hasChecked: boolean;
  showHint: boolean;
  showFirstStepHint: boolean;
  emptyWarning: boolean;
}

export interface PersistedGraduatedExercisesProgress {
  activeExerciseId?: string | null;
  expandedIds?: Record<string, boolean>;
  unlockedCoreIds?: Record<string, boolean>;
  completedCoreIds: Record<string, boolean>;
  solvedIds: Record<string, boolean>;
  interactions: Record<string, PersistedExerciseInteractionState>;
  similarByParentId: Record<string, SmartExerciseItem[]>;
  activeVariantByParentId: Record<string, string>;
  extraExercises: SmartExerciseItem[];
}

export interface LessonProgressRecord {
  player?: Partial<PersistedLessonPlayerProgress>;
  concepts?: Partial<PersistedConceptAccordionProgress>;
  major?: Partial<PersistedMajorExamplesProgress>;
  exercises?: Partial<PersistedGraduatedExercisesProgress>;
}

function readStore(): Record<string, LessonProgressRecord> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LESSON_PROGRESS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Record<string, LessonProgressRecord>;
  } catch {
    return {};
  }
}

function writeStore(store: Record<string, LessonProgressRecord>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LESSON_PROGRESS_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function clearAllLessonProgress(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LESSON_PROGRESS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadLessonProgress(lessonId: number): LessonProgressRecord {
  const store = readStore();
  return store[String(lessonId)] ?? {};
}

export function saveLessonPlayerProgress(
  lessonId: number,
  next: PersistedLessonPlayerProgress
): void {
  const store = readStore();
  const key = String(lessonId);
  const existingRecord = store[key] ?? {};
  const prev = existingRecord.player;

  const merged: PersistedLessonPlayerProgress = {
    maxUnlockedStationIdx: Math.max(
      prev?.maxUnlockedStationIdx ?? 0,
      next.maxUnlockedStationIdx
    ),
    masteryTab: next.masteryTab,
    hasInteractedWithSim: Boolean(prev?.hasInteractedWithSim || next.hasInteractedWithSim),
    conceptsSolvedCount: Math.max(prev?.conceptsSolvedCount ?? 0, next.conceptsSolvedCount),
    conceptsTotalCount: next.conceptsTotalCount || prev?.conceptsTotalCount || 5,
    hasViewedMajorExample: Boolean(prev?.hasViewedMajorExample || next.hasViewedMajorExample),
    masteryExercisesSolved: Math.max(
      prev?.masteryExercisesSolved ?? 0,
      next.masteryExercisesSolved
    ),
    masteryExercisesTotal: next.masteryExercisesTotal || prev?.masteryExercisesTotal || 10,
    dryRecallChoice: next.dryRecallChoice !== null ? next.dryRecallChoice : (prev?.dryRecallChoice ?? null),
    passedExercises: {
      ...(prev?.passedExercises ?? {}),
      ...next.passedExercises,
    },
  };

  store[key] = {
    ...existingRecord,
    player: merged,
  };
  writeStore(store);
}

export function saveConceptAccordionProgress(
  lessonId: number,
  next: PersistedConceptAccordionProgress
): void {
  const store = readStore();
  const key = String(lessonId);
  const existingRecord = store[key] ?? {};
  const prev = existingRecord.concepts;

  const mergedSolved: Record<number, boolean> = { ...(prev?.solvedTopicIndices ?? {}) };
  for (const [k, v] of Object.entries(next.solvedTopicIndices)) {
    if (v) mergedSolved[Number(k)] = true;
  }

  store[key] = {
    ...existingRecord,
    concepts: {
      expandedTopics: next.expandedTopics,
      cuedNextIdx: next.cuedNextIdx,
      selectedSymbolByTopic: next.selectedSymbolByTopic,
      selectedOptionByTopic: next.selectedOptionByTopic,
      solvedTopicIndices: mergedSolved,
    },
  };
  writeStore(store);
}

export function saveMajorExamplesProgress(
  lessonId: number,
  next: PersistedMajorExamplesProgress
): void {
  const store = readStore();
  const key = String(lessonId);
  const existingRecord = store[key] ?? {};
  store[key] = {
    ...existingRecord,
    major: next,
  };
  writeStore(store);
}

export function saveGraduatedExercisesProgress(
  lessonId: number,
  next: PersistedGraduatedExercisesProgress
): void {
  const store = readStore();
  const key = String(lessonId);
  const existingRecord = store[key] ?? {};
  const prev = existingRecord.exercises;

  const mergedUnlocked: Record<string, boolean> = { ...(prev?.unlockedCoreIds ?? {}) };
  for (const [k, v] of Object.entries(next.unlockedCoreIds ?? {})) {
    if (v) mergedUnlocked[k] = true;
  }

  const mergedCompleted: Record<string, boolean> = { ...(prev?.completedCoreIds ?? {}) };
  for (const [k, v] of Object.entries(next.completedCoreIds)) {
    if (v) mergedCompleted[k] = true;
  }

  const mergedSolved: Record<string, boolean> = { ...(prev?.solvedIds ?? {}) };
  for (const [k, v] of Object.entries(next.solvedIds)) {
    if (v) mergedSolved[k] = true;
  }

  store[key] = {
    ...existingRecord,
    exercises: {
      activeExerciseId: next.activeExerciseId ?? null,
      unlockedCoreIds: mergedUnlocked,
      completedCoreIds: mergedCompleted,
      solvedIds: mergedSolved,
      interactions: next.interactions,
      similarByParentId: next.similarByParentId,
      activeVariantByParentId: next.activeVariantByParentId,
      extraExercises: next.extraExercises,
    },
  };
  writeStore(store);
}
