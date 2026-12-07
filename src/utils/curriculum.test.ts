import test from 'node:test';
import assert from 'node:assert/strict';
import {
  QUICK_TEST_TOTAL_QUESTIONS,
  QUICK_TEST_UNIT_QUOTAS,
  buildLevelMasteryQuestions,
  buildShuffledQuickTestQuestions,
  diagnoseComboMistake,
  evaluateLevelMastery,
  getLevelLabel,
  getLevelTopicTitle,
  getWarmupLessonId,
  isUnitLessonsComplete,
  scoreQuickTest,
} from './curriculum.ts';
import { ALL_LESSONS, ALL_UNITS, QUICK_TEST_14_QUESTIONS } from '../data/unitsData.ts';
import { LEVEL_MASTERY_QUESTIONS } from '../data/levelMasteryQuestions.ts';
import { SELF_CONTAINED_LESSON_RULE } from '../data/constants.ts';
import { formatMathText } from './notation.ts';
import type { ComboQuestion, LessonData, QuizQuestion, UnitData } from '../types';

const mockUnits: UnitData[] = [
  {
    id: 1,
    title: 'U1',
    subtitle: 'S1',
    lessonIds: [1, 2],
    retestQuestions: [],
    workshop: {
      title: '',
      storyIntro: '',
      combinedProblem: '',
      combinedResult: '',
      colorSteps: [],
      realWorldAssemblyTitle: '',
      realWorldAssemblyDesc: '',
    },
    comboQuestions: [],
  },
  {
    id: 2,
    title: 'U2',
    subtitle: 'S2',
    lessonIds: [3, 4],
    retestQuestions: [],
    workshop: {
      title: '',
      storyIntro: '',
      combinedProblem: '',
      combinedResult: '',
      colorSteps: [],
      realWorldAssemblyTitle: '',
      realWorldAssemblyDesc: '',
    },
    comboQuestions: [],
  },
];

const mockQuestions: QuizQuestion[] = [
  { id: 'q1', unitId: 1, lessonId: 1, prompt: 'p1', options: ['a', 'b'], correctIndex: 0, explanation: '' },
  { id: 'q2', unitId: 1, lessonId: 2, prompt: 'p2', options: ['a', 'b'], correctIndex: 1, explanation: '' },
  { id: 'q3', unitId: 2, lessonId: 3, prompt: 'p3', options: ['a', 'b'], correctIndex: 0, explanation: '' },
  { id: 'q4', unitId: 2, lessonId: 4, prompt: 'p4', options: ['a', 'b'], correctIndex: 1, explanation: '' },
];

test('scores quick test out of 100 and identifies weak vs mastered units', () => {
  const summary = scoreQuickTest({ q1: 0, q2: 1, q3: 1, q4: 1 }, mockQuestions, mockUnits);
  assert.equal(summary.scoreOutOf100, 75);
  assert.equal(summary.correctCount, 3);
  assert.deepEqual(summary.masteredUnitIds, [1]);
  assert.deepEqual(summary.weakUnitIds, [2]);
  assert.equal(summary.wrongItems.length, 1);
  assert.equal(summary.wrongItems[0].question.id, 'q3');
  assert.equal(summary.questionResults?.length, 4);
  assert.equal(summary.questionResults?.[0].isCorrect, true);
  assert.equal(summary.questionResults?.[2].isCorrect, false);
  assert.equal(getLevelLabel(1), 'المستوى الأول');
  assert.equal(getLevelTopicTitle('الوحدة 1: قصة الأعداد والحساب المرن'), 'قصة الأعداد والحساب المرن');
});

test('selects warm-up lesson safely without asking uncompleted lessons', () => {
  const lessons = [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }] as LessonData[];
  assert.equal(getWarmupLessonId(1, [], lessons), null);
  assert.equal(getWarmupLessonId(3, [], lessons), null);
  assert.equal(getWarmupLessonId(3, [1], lessons), 1);
  assert.equal(getWarmupLessonId(3, [1, 2], lessons), 2);
});

test('checks unit completion and diagnoses combo mistakes to the weak lesson', () => {
  assert.equal(isUnitLessonsComplete(mockUnits[0], [1]), false);
  assert.equal(isUnitLessonsComplete(mockUnits[0], [1, 2]), true);
  assert.equal(isUnitLessonsComplete({ ...mockUnits[1], lessonIds: [] }, []), false);

  const combo: ComboQuestion = {
    id: 'c1',
    prompt: 'combo',
    options: ['a', 'b'],
    correctIndex: 1,
    involvedLessons: [{ lessonId: 1, role: 'sign' }, { lessonId: 2, role: 'fraction' }],
    weakLessonIdOnFail: 2,
    explanation: 'e',
  };
  assert.deepEqual(diagnoseComboMistake(combo, 0), { isCorrect: false, weakLessonId: 2 });
  assert.deepEqual(diagnoseComboMistake(combo, 1), { isCorrect: true, weakLessonId: null });
});

test('builds 14-question quick test across all levels without repeating previous questions on retake', () => {
  assert.equal(QUICK_TEST_14_QUESTIONS.length, QUICK_TEST_TOTAL_QUESTIONS);
  assert.equal(QUICK_TEST_14_QUESTIONS.length, 14);

  const countByUnit = (questions: QuizQuestion[]) => {
    const counts: Record<number, number> = {};
    for (const q of questions) {
      counts[q.unitId] = (counts[q.unitId] ?? 0) + 1;
    }
    return counts;
  };

  assert.deepEqual(countByUnit(QUICK_TEST_14_QUESTIONS), QUICK_TEST_UNIT_QUOTAS);
  assert.equal(new Set(QUICK_TEST_14_QUESTIONS.map((q) => q.id)).size, 14);

  const prevIds = new Set(QUICK_TEST_14_QUESTIONS.map((q) => q.id));
  const retakeQuestions = buildShuffledQuickTestQuestions(
    ALL_LESSONS,
    QUICK_TEST_14_QUESTIONS,
    () => 0.35
  );

  assert.equal(retakeQuestions.length, 14);
  assert.deepEqual(countByUnit(retakeQuestions), QUICK_TEST_UNIT_QUOTAS);
  assert.equal(new Set(retakeQuestions.map((q) => q.id)).size, 14);

  for (const q of retakeQuestions) {
    assert.equal(prevIds.has(q.id), false);
  }

  const summary = scoreQuickTest(
    Object.fromEntries(QUICK_TEST_14_QUESTIONS.map((q, i) => [q.id, i < 7 ? q.correctIndex : (q.correctIndex + 1) % q.options.length])),
    QUICK_TEST_14_QUESTIONS,
    ALL_UNITS
  );
  assert.equal(summary.totalCount, 14);
  assert.equal(summary.correctCount, 7);
  assert.equal(summary.scoreOutOf100, 50);
});

test('builds 10 medium-to-hard questions per level and varies questions on retry', () => {
  for (const unit of ALL_UNITS) {
    const pool = LEVEL_MASTERY_QUESTIONS[unit.id];
    assert.ok(pool && pool.length >= 15);
    for (const q of pool) {
      assert.ok(q.difficulty === 'medium' || q.difficulty === 'hard');
      assert.ok(q.options.length >= 3);
      assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
    }

    const firstAttempt = buildLevelMasteryQuestions(unit.id, [], 10, () => 0.42);
    assert.equal(firstAttempt.length, 10);

    const firstIds = firstAttempt.map((q) => q.id);
    const retryAttempt = buildLevelMasteryQuestions(unit.id, firstIds, 10, () => 0.17);
    assert.equal(retryAttempt.length, 10);

    const newUnseenCount = retryAttempt.filter((q) => !firstIds.includes(q.id)).length;
    assert.equal(newUnseenCount, pool.length - 10);
  }
});

test('enforces at least 8 out of 10 (80%) to pass a level', () => {
  assert.deepEqual(evaluateLevelMastery(7, 10), {
    passed: false,
    percentage: 70,
    requiredScore: 8,
  });
  assert.deepEqual(evaluateLevelMastery(8, 10), {
    passed: true,
    percentage: 80,
    requiredScore: 8,
  });
  assert.deepEqual(evaluateLevelMastery(10, 10), {
    passed: true,
    percentage: 100,
    requiredScore: 8,
  });
});

test('every active lesson includes scientific storytelling title and 5-stage discovery journey', () => {
  assert.equal(ALL_LESSONS.length, 13);
  for (const emptyUnitId of [2, 3, 4, 5]) {
    const unit = ALL_UNITS.find((u) => u.id === emptyUnitId);
    assert.ok(unit);
    assert.deepEqual(unit.lessonIds, []);
    assert.equal(ALL_LESSONS.some((l) => l.unitId === emptyUnitId), false);
  }
  for (const lesson of ALL_LESSONS) {
    assert.ok(lesson.scientificTitle.trim().length > 0, `Lesson ${lesson.id} missing scientificTitle`);
    assert.ok(lesson.storyTitle.trim().length > 0, `Lesson ${lesson.id} missing storyTitle`);
    assert.notEqual(
      lesson.scientificTitle.trim(),
      lesson.storyTitle.trim(),
      `Lesson ${lesson.id} scientificTitle and storyTitle must be distinct`
    );
    assert.ok(lesson.hookSummary.trim().length > 0, `Lesson ${lesson.id} missing hookSummary`);

    const fields = [
      lesson.scientificTitle,
      lesson.storyTitle,
      lesson.hookSummary,
      lesson.discoveryJourney.lifeBeforeProblem,
      lesson.discoveryJourney.problemEmergence,
      lesson.discoveryJourney.earlyAttempts,
      lesson.discoveryJourney.discoveryMoment,
      lesson.discoveryJourney.conceptConnection,
    ];
    for (const val of fields) {
      assert.ok(val.trim().length > 10, `Lesson ${lesson.id} has incomplete Station 1 field`);
      for (const mode of ['EN', 'AR'] as const) {
        const formatted = formatMathText(val, mode);
        assert.equal(
          /\{[a-zA-Z]{1,4}\}/.test(formatted),
          false,
          `Lesson ${lesson.id} has unresolved token in ${mode}: ${formatted}`
        );
      }
    }
  }
});

test('enforces permanent Self-Contained Explanation Rule across all 7 lessons of Level 1', () => {
  assert.equal(SELF_CONTAINED_LESSON_RULE.id, 'self-contained-explanation-rule');
  assert.ok(SELF_CONTAINED_LESSON_RULE.requirements.length >= 4);
  assert.deepEqual([...SELF_CONTAINED_LESSON_RULE.appliedUnitIds], [1]);

  const level1Lessons = ALL_LESSONS.filter((l) => l.unitId === 1);
  assert.equal(level1Lessons.length, 7);

  for (const lesson of level1Lessons) {
    const journeyText = [
      lesson.discoveryJourney.lifeBeforeProblem,
      lesson.discoveryJourney.problemEmergence,
      lesson.discoveryJourney.earlyAttempts,
      lesson.discoveryJourney.discoveryMoment,
      lesson.discoveryJourney.conceptConnection,
    ].join(' ');

    // Must include explicit before/after comparisons in place
    assert.ok(
      journeyText.includes('قبل وبعد') || (journeyText.includes('قبل') && journeyText.includes('بعد')),
      `Level 1 Lesson ${lesson.id} missing before/after comparison in discoveryJourney`
    );

    // Must include concrete numeric examples inside discoveryJourney
    assert.ok(
      /[0-9]/.test(journeyText),
      `Level 1 Lesson ${lesson.id} missing concrete numeric examples in discoveryJourney`
    );

    // Every narrative field across the lesson must resolve cleanly in EN and AR notation
    const allTextFields = [
      lesson.hookSummary,
      lesson.discoveryJourney.lifeBeforeProblem,
      lesson.discoveryJourney.problemEmergence,
      lesson.discoveryJourney.earlyAttempts,
      lesson.discoveryJourney.discoveryMoment,
      lesson.discoveryJourney.conceptConnection,
      lesson.scientistProblem,
      lesson.twoLineSolution,
      lesson.simpleDefinition,
      ...lesson.mechanismPoints,
      lesson.proofExplanation,
      ...lesson.applications.map((a) => `${a.title} ${a.explanation}`),
    ];

    for (const field of allTextFields) {
      for (const mode of ['EN', 'AR'] as const) {
        const formatted = formatMathText(field, mode);
        assert.equal(
          /\{[a-zA-Z]{1,4}\}/.test(formatted),
          false,
          `Level 1 Lesson ${lesson.id} has unresolved token in ${mode}: ${formatted}`
        );
      }
    }
  }

  for (const l1Lesson of level1Lessons) {
    assert.ok(l1Lesson.realWorldScene, `Level 1 Lesson ${l1Lesson.id} must have realWorldScene`);
    assert.equal(l1Lesson.realWorldScene.title, 'المشهد الواقعي');
    assert.ok(
      l1Lesson.realWorldScene.imageSrc.endsWith('.gif'),
      `Level 1 Lesson ${l1Lesson.id} realWorldScene must use an animated GIF`
    );
    assert.ok(l1Lesson.realWorldScene.caption.trim().length > 10);
    assert.ok(l1Lesson.realWorldScene.challengeQuestion.trim().length > 10);
  }

  const lesson1 = level1Lessons.find((l) => l.id === 1);
  assert.equal(
    lesson1?.realWorldScene?.caption,
    'يحفر الراعي علامةً على الصخر مقابل كل شاة تمرّ أمامه.'
  );
  assert.equal(
    lesson1?.realWorldScene?.challengeQuestion,
    'إذا كان الراعي يمتلك ١٠٠٠٠ شاة، أين سيسجّلها على الصخر وكيف سيعرف فوراً إن ضاعت شاة واحدة؟'
  );
  for (const other of ALL_LESSONS.filter((l) => l.unitId !== 1)) {
    assert.equal(other.realWorldScene, undefined);
  }
});

test('Lesson 1 quick recall steps and explanation stay strictly within Lesson 1 syllabus', () => {
  const lesson1 = ALL_LESSONS.find((l) => l.id === 1);
  assert.ok(lesson1);
  assert.ok(lesson1.dryRecallSteps && lesson1.dryRecallSteps.length >= 2);
  assert.ok(lesson1.dryRecallWhyCorrect && lesson1.dryRecallWhyCorrect.trim().length > 10);

  const combined = [...lesson1.dryRecallSteps, lesson1.dryRecallWhyCorrect].join(' ');
  assert.equal(/[+\-×÷*/=]/.test(combined), false);
  for (const mode of ['EN', 'AR'] as const) {
    const formatted = formatMathText(combined, mode);
    assert.equal(/\{[a-zA-Z]{1,4}\}/.test(formatted), false);
  }
});




