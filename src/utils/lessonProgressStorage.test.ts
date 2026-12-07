import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clearAllLessonProgress,
  LESSON_PROGRESS_STORAGE_KEY,
  loadLessonProgress,
  saveConceptAccordionProgress,
  saveGraduatedExercisesProgress,
  saveLessonPlayerProgress,
} from './lessonProgressStorage';

function createMockWindow() {
  const store = new Map<string, string>();
  const mockLocalStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  };
  (globalThis as unknown as { window?: { localStorage: typeof mockLocalStorage } }).window = {
    localStorage: mockLocalStorage,
  };
  return mockLocalStorage;
}

test('persisted lesson unlocks never re-lock on subsequent resets or reloads', () => {
  const storage = createMockWindow();

  saveLessonPlayerProgress(1, {
    maxUnlockedStationIdx: 2,
    masteryTab: 'exercises',
    hasInteractedWithSim: true,
    conceptsSolvedCount: 5,
    conceptsTotalCount: 5,
    hasViewedMajorExample: true,
    masteryExercisesSolved: 10,
    masteryExercisesTotal: 10,
    dryRecallChoice: null,
    passedExercises: {},
  });

  // Simulate re-entering lesson at station 0 with initial default flags
  saveLessonPlayerProgress(1, {
    maxUnlockedStationIdx: 0,
    masteryTab: 'concepts',
    hasInteractedWithSim: false,
    conceptsSolvedCount: 0,
    conceptsTotalCount: 5,
    hasViewedMajorExample: false,
    masteryExercisesSolved: 0,
    masteryExercisesTotal: 10,
    dryRecallChoice: null,
    passedExercises: {},
  });

  const loaded = loadLessonProgress(1).player;
  assert.equal(loaded?.maxUnlockedStationIdx, 2);
  assert.equal(loaded?.hasInteractedWithSim, true);
  assert.equal(loaded?.conceptsSolvedCount, 5);
  assert.equal(loaded?.hasViewedMajorExample, true);
  assert.equal(loaded?.masteryExercisesSolved, 10);

  saveConceptAccordionProgress(1, {
    expandedTopics: { 0: true, 1: true },
    cuedNextIdx: null,
    selectedSymbolByTopic: {},
    selectedOptionByTopic: { 0: 1 },
    solvedTopicIndices: { 0: true },
  });
  saveConceptAccordionProgress(1, {
    expandedTopics: { 0: true, 1: true },
    cuedNextIdx: null,
    selectedSymbolByTopic: {},
    selectedOptionByTopic: {},
    solvedTopicIndices: {},
  });
  assert.equal(loadLessonProgress(1).concepts?.solvedTopicIndices?.[0], true);

  saveGraduatedExercisesProgress(1, {
    activeExerciseId: 'ex-2',
    unlockedCoreIds: { 'ex-1': true, 'ex-2': true },
    completedCoreIds: { 'ex-1': true },
    solvedIds: { 'ex-1': true },
    interactions: {},
    similarByParentId: {},
    activeVariantByParentId: {},
    extraExercises: [],
  });
  saveGraduatedExercisesProgress(1, {
    activeExerciseId: 'ex-2',
    unlockedCoreIds: {},
    completedCoreIds: {},
    solvedIds: {},
    interactions: {},
    similarByParentId: {},
    activeVariantByParentId: {},
    extraExercises: [],
  });
  assert.equal(loadLessonProgress(1).exercises?.completedCoreIds?.['ex-1'], true);
  assert.equal(loadLessonProgress(1).exercises?.unlockedCoreIds?.['ex-2'], true);
  assert.equal(loadLessonProgress(1).exercises?.activeExerciseId, 'ex-2');

  clearAllLessonProgress();
  assert.equal(storage.getItem(LESSON_PROGRESS_STORAGE_KEY), null);
});
