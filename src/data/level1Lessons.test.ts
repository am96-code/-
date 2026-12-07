import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS_PART_1 } from './lessonsPart1';
import {
  LEVEL_1_BLOCK_CLARIFICATIONS,
  LEVEL_1_CONCEPTS_BY_LESSON,
} from './level1ConceptsData';
import {
  LEVEL_1_LIFE_BUSINESS_TECH_EXAMPLES,
  generateOfflineParametricExampleForLevel1Lesson,
  getLevel1ExamplesForMajor,
  getLevel1MajorOverview,
} from './level1MajorExamplesData';
import {
  CORE_STAGE_CONFIG,
  generateAdaptiveSimilarExercise,
  generateExtraExerciseBatch,
  getCoreTenExercisesForLesson,
  getIllustrativeExampleForExercise,
  isExerciseAnswerMatch,
  isExerciseSafeForLesson,
  isIllustrativeExampleSafe,
} from './lesson1GraduatedExercises';
import { formatMathText } from '../utils/notation';

const TARGET_LESSON_IDS = [2, 3, 4, 5, 6, 7] as const;

test('Level 1 Lessons 2-7 concepts and 4-block clarifications are complete and notation-safe', () => {
  const expectedTopicCounts: Record<number, number> = {
    2: 4,
    3: 4,
    4: 4,
    5: 4,
    6: 5,
    7: 5,
  };

  for (const lessonId of TARGET_LESSON_IDS) {
    const topics = LEVEL_1_CONCEPTS_BY_LESSON[lessonId];
    assert.ok(Array.isArray(topics), `Missing concepts for lesson ${lessonId}`);
    assert.equal(
      topics.length,
      expectedTopicCounts[lessonId],
      `Expected ${expectedTopicCounts[lessonId]} concept topics for lesson ${lessonId}`
    );

    for (const topic of topics) {
      assert.ok(topic.title.trim().length > 0);
      assert.ok(topic.understandIdea.explanation.trim().length > 10);
      assert.ok(topic.understandIdea.visualKind, `Missing visualKind on ${topic.title}`);
      assert.ok(topic.symbols.length >= 1, `Expected symbols on ${topic.title}`);
      assert.ok(topic.learnUsage.steps.length >= 2, `Expected steps on ${topic.title}`);
      assert.ok(topic.learnUsage.examples.length >= 2, `Expected examples on ${topic.title}`);
      assert.ok(topic.benefit.trim().length > 10);
      assert.ok(topic.quickCheck.options.length >= 3);
      assert.ok(
        topic.quickCheck.correctIndex >= 0 &&
          topic.quickCheck.correctIndex < topic.quickCheck.options.length
      );

      const clarifications = LEVEL_1_BLOCK_CLARIFICATIONS[topic.title];
      assert.ok(clarifications, `Missing block clarifications for topic "${topic.title}"`);
      for (const blockId of ['understand', 'symbols', 'usage', 'benefit'] as const) {
        const list = clarifications[blockId];
        assert.ok(
          Array.isArray(list) && list.length >= 5,
          `Expected >= 5 clarifications for "${topic.title}" (${blockId})`
        );
        for (const item of list) {
          assert.ok(item.angle.trim().length > 0);
          assert.ok(item.explanation.trim().length > 10);
          for (const mode of ['EN', 'AR'] as const) {
            const formatted = formatMathText(item.explanation, mode);
            assert.equal(/\{[a-zA-Z]{1,4}\}/.test(formatted), false);
          }
        }
      }
    }
  }
});

test('Level 1 Lessons 2-7 graduated exercises follow 3+3+2+2 structure, safety rules, and adaptive variants', () => {
  const expectedStages = CORE_STAGE_CONFIG.flatMap((cfg) =>
    Array.from({ length: cfg.count }, () => cfg.id)
  );

  for (const lessonId of TARGET_LESSON_IDS) {
    const lesson = LESSONS_PART_1.find((l) => l.id === lessonId);
    assert.ok(lesson, `Missing lesson ${lessonId}`);
    const previousLessons = LESSONS_PART_1.filter((l) => l.id < lessonId);

    const coreTen = getCoreTenExercisesForLesson(lesson);
    assert.equal(coreTen.length, 10, `Expected 10 core exercises for lesson ${lessonId}`);
    assert.deepEqual(
      coreTen.map((ex) => ex.stage),
      expectedStages,
      `Stage distribution mismatch for lesson ${lessonId}`
    );

    for (const ex of coreTen) {
      assert.equal(ex.isCore, true);
      assert.equal(
        isExerciseSafeForLesson(lessonId, ex),
        true,
        `Core exercise ${ex.id} failed syllabus safety check`
      );
      assert.ok(Array.isArray(ex.options) && ex.options.length === 4, `Expected 4 options on ${ex.id}`);
      assert.equal(
        new Set(ex.options).size,
        4,
        `Expected 4 unique options on ${ex.id}: ${JSON.stringify(ex.options)}`
      );
      assert.ok(
        ex.options.includes(ex.displayAnswer),
        `Expected displayAnswer (${ex.displayAnswer}) in options for ${ex.id}`
      );
      assert.equal(
        isExerciseAnswerMatch(ex.displayAnswer, lessonId, ex.acceptableAnswers),
        true,
        `Expected displayAnswer (${ex.displayAnswer}) to match acceptableAnswers on ${ex.id}`
      );
      for (const mode of ['EN', 'AR'] as const) {
        const formattedPrompt = formatMathText(ex.prompt, mode);
        assert.equal(/\{[a-zA-Z]{1,4}\}/.test(formattedPrompt), false);
      }
    }

    const firstEx = coreTen[0];
    const avoid = new Set<string>(coreTen.map((c) => c.prompt.trim()));
    for (const outcome of ['wrong', 'correct', 'idle'] as const) {
      const sim = generateAdaptiveSimilarExercise(lesson, firstEx, avoid, {
        attemptOutcome: outcome,
        studentAnswer: outcome === 'wrong' ? firstEx.options?.[1] : firstEx.displayAnswer,
      });
      assert.equal(sim.isCore, false);
      assert.equal(sim.isSimilarVariant, true);
      assert.notEqual(sim.prompt.trim(), firstEx.prompt.trim());
      assert.equal(isExerciseSafeForLesson(lessonId, sim), true);
      assert.equal(isExerciseAnswerMatch(sim.displayAnswer, lessonId, sim.acceptableAnswers), true);
      avoid.add(sim.prompt.trim());
    }

    const batch = generateExtraExerciseBatch(lesson, avoid, 3);
    assert.equal(batch.length, 3, `Expected 3 extra exercises for lesson ${lessonId}`);
    for (const item of batch) {
      assert.equal(item.isCore, false);
      assert.equal(isExerciseSafeForLesson(lessonId, item), true);
      assert.equal(
        isExerciseAnswerMatch(item.displayAnswer, lessonId, item.acceptableAnswers),
        true
      );
    }

    const exExample = getIllustrativeExampleForExercise(lesson, firstEx, previousLessons);
    assert.equal(
      isIllustrativeExampleSafe(lessonId, exExample, firstEx),
      true,
      `Expected safe illustrative example for lesson ${lessonId}`
    );
  }
});

test('isExerciseSafeForLesson rejects unlearned future topics for Lessons 2-7', () => {
  const sampleBase = getCoreTenExercisesForLesson(LESSONS_PART_1[1])[0];

  assert.equal(
    isExerciseSafeForLesson(2, {
      ...sampleBase,
      prompt: 'احسب ناتج -5 + 3',
    }),
    false
  );
  assert.equal(
    isExerciseSafeForLesson(3, {
      ...sampleBase,
      prompt: 'احسب النسبة المئوية 25% من 200',
    }),
    false
  );
  assert.equal(
    isExerciseSafeForLesson(4, {
      ...sampleBase,
      prompt: 'أوجد الجذر التربيعي للعدد 49',
    }),
    false
  );
  assert.equal(
    isExerciseSafeForLesson(5, {
      ...sampleBase,
      prompt: 'احسب طول الوتر باستخدام نظرية فيثاغورس',
    }),
    false
  );
  assert.equal(
    isExerciseSafeForLesson(6, {
      ...sampleBase,
      prompt: 'احسب مساحة الدائرة التي نصف قطرها 5',
    }),
    false
  );
  assert.equal(
    isExerciseSafeForLesson(7, {
      ...sampleBase,
      prompt: 'أوجد قيمة sin(30) للمثلث القائم',
    }),
    false
  );
});

test('Level 1 Lessons 2-7 major/life/offline examples cover all majors and domains', () => {
  for (const lessonId of TARGET_LESSON_IDS) {
    const lifeExamples = LEVEL_1_LIFE_BUSINESS_TECH_EXAMPLES[lessonId];
    assert.ok(
      Array.isArray(lifeExamples) && lifeExamples.length >= 6,
      `Expected >= 6 life/tech/business examples for lesson ${lessonId}`
    );

    const sampleMajorNames = [
      'هندسة البرمجيات',
      'الهندسة الكهربائية',
      'الهندسة المدنية',
      'طبية حيوية',
      'تخصص عام',
    ];
    for (const major of sampleMajorNames) {
      const overview = getLevel1MajorOverview(lessonId, major);
      assert.ok(overview.whereUsed.trim().length > 10);
      assert.ok(overview.howUsed.trim().length > 10);
      assert.ok(overview.pillars.length >= 3);

      const examples = getLevel1ExamplesForMajor(lessonId, major);
      assert.ok(examples.length >= 2, `Expected >= 2 major examples for L${lessonId} / ${major}`);
      for (const ex of [...examples, ...lifeExamples]) {
        assert.ok(ex.title.trim().length > 0);
        assert.ok(ex.scenario.trim().length > 10);
        assert.ok(ex.numericalCue.trim().length > 0);
        assert.ok(ex.visual && ex.visual.kind.length > 0);
      }
    }

    for (const tile of ['specialty', 'daily', 'tech', 'business'] as const) {
      const ex1 = generateOfflineParametricExampleForLevel1Lesson(
        lessonId,
        tile,
        'هندسة البرمجيات',
        0
      );
      const ex2 = generateOfflineParametricExampleForLevel1Lesson(
        lessonId,
        tile,
        'هندسة البرمجيات',
        1
      );
      assert.notEqual(ex1.numericalCue, ex2.numericalCue);
      assert.ok(ex1.title.trim().length > 0);
      assert.ok(ex1.scenario.trim().length > 0);
    }
  }
});
