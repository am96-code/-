import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  Lock,
  Wrench,
  Zap,
} from 'lucide-react';
import type {
  LessonData,
  MasteryQuestion,
  Unit1TestResult,
  UnitData,
  UserProfile,
} from '../types';
import { formatMathText } from '../utils/notation';
import {
  LEVEL_MASTERY_PASS_SCORE,
  LEVEL_MASTERY_QUESTION_COUNT,
  buildLevelMasteryQuestions,
  getLevelLabel,
  getLevelTopicTitle,
  isUnitLessonsComplete,
} from '../utils/curriculum';
import { LevelMasteryAssessment } from './LevelMasteryAssessment';
import { Unit1TestModal } from './Unit1TestModal';

interface CurriculumIndexScreenProps {
  user: UserProfile;
  units: UnitData[];
  lessons: LessonData[];
  completedLessonIds: number[];
  visitedLessonIds?: number[];
  masteredUnitIds: number[];
  gapUnitIds: number[];
  nextUpLessonId?: number | null;
  initialOpenUnitRetest?: boolean;
  expandedUnitId?: number;
  onExpandedUnitIdChange?: (unitId: number) => void;
  modalLessonId?: number | null;
  onOpenLessonModal?: (lessonId: number) => void;
  onCloseLessonModal?: () => void;
  retestActive?: boolean;
  assessmentLocked?: boolean;
  onOpenGapHunter?: () => void;
  onCloseGapHunter?: () => void;
  onEnterLessonDirect: (lessonId: number) => void;
  onStartLessonSkipGate: (lessonId: number) => void;
  onOpenUnitWorkshop: (unitId: number) => void;
  onCompleteUnitRetest: (unitId: number, passed: boolean) => void;
  unit1TestResult?: Unit1TestResult | null;
  onCompleteUnit1Test?: (result: Unit1TestResult) => void;
  onFinalizePlacement?: () => void;
  onBackToResults?: () => void;
  onResetUnitRetestFlag?: () => void;
}

export function CurriculumIndexScreen({
  user,
  units,
  lessons,
  completedLessonIds,
  visitedLessonIds = [],
  masteredUnitIds,
  gapUnitIds,
  nextUpLessonId = null,
  initialOpenUnitRetest = false,
  expandedUnitId: controlledExpandedUnitId,
  onExpandedUnitIdChange,
  modalLessonId: controlledModalLessonId,
  onOpenLessonModal,
  onCloseLessonModal,
  retestActive: controlledRetestActive,
  assessmentLocked = false,
  onOpenGapHunter,
  onCloseGapHunter,
  onEnterLessonDirect,
  onStartLessonSkipGate,
  onOpenUnitWorkshop,
  onCompleteUnitRetest,
  unit1TestResult,
  onCompleteUnit1Test,
  onFinalizePlacement,
  onBackToResults,
}: CurriculumIndexScreenProps) {
  const notation = user.notation;
  const [internalExpandedUnitId, setInternalExpandedUnitId] = useState<number>(units[0]?.id ?? 1);
  const [internalModalLessonId, setInternalModalLessonId] = useState<number | null>(null);
  const [highlightedLessonId, setHighlightedLessonId] = useState<number | null>(
    () => (nextUpLessonId && !completedLessonIds.includes(nextUpLessonId) ? nextUpLessonId : null)
  );
  const unitNodeRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const lessonRowRefs = useRef<Record<number, HTMLButtonElement | null>>({});

  // Level 1 lesson viewing requirement + mandatory 10-question Unit Test (8/10 to pass)
  const viewedOrCompletedIds = new Set([...completedLessonIds, ...visitedLessonIds]);
  const unit1Obj = units.find((u) => u.id === 1);
  const unit1TotalLessons = unit1Obj?.lessonIds.length ?? 0;
  const unit1ViewedCount = unit1Obj
    ? unit1Obj.lessonIds.filter((id) => viewedOrCompletedIds.has(id)).length
    : 0;
  const isUnit1AllLessonsViewed = Boolean(
    unit1Obj && unit1TotalLessons > 0 && unit1ViewedCount === unit1TotalLessons
  );

  const [internalUnit1Result, setInternalUnit1Result] = useState<Unit1TestResult | null>(null);
  const activeUnit1Result = unit1TestResult !== undefined ? unit1TestResult : internalUnit1Result;
  const isUnit1TestCompleted = Boolean(activeUnit1Result?.completed);
  const isUnit1TestPassed = Boolean(
    activeUnit1Result?.completed &&
      activeUnit1Result.totalCount >= LEVEL_MASTERY_QUESTION_COUNT &&
      activeUnit1Result.correctCount >= LEVEL_MASTERY_PASS_SCORE
  );
  const [showUnit1GateWarning, setShowUnit1GateWarning] = useState(false);
  const [unit1TestOpen, setUnit1TestOpen] = useState(false);
  const [unit1Questions, setUnit1Questions] = useState<MasteryQuestion[]>(() =>
    buildLevelMasteryQuestions(1, [], LEVEL_MASTERY_QUESTION_COUNT)
  );
  const [unit1Answers, setUnit1Answers] = useState<Record<string, number>>({});
  const [unit1CurrentIdx, setUnit1CurrentIdx] = useState(0);
  const [unit1ShowSummary, setUnit1ShowSummary] = useState(false);
  const [unit1PrevIds, setUnit1PrevIds] = useState<string[]>([]);
  const unit1AnsweredCount = unit1Questions.filter((q) => typeof unit1Answers[q.id] === 'number').length;

  // Sequential level-by-level mastery assessment state
  const [internalRetestActive, setInternalRetestActive] = useState(initialOpenUnitRetest);
  const [retestSessionKey, setRetestSessionKey] = useState(0);

  const rawExpandedUnitId =
    controlledExpandedUnitId !== undefined ? controlledExpandedUnitId : internalExpandedUnitId;
  const activeUnit = units.find((u) => u.id === rawExpandedUnitId) ?? units[0];
  const expandedUnitId = activeUnit?.id ?? (units[0]?.id ?? 1);
  const activeModalLessonId =
    controlledModalLessonId !== undefined ? controlledModalLessonId : internalModalLessonId;
  const selectedLessonModal =
    activeModalLessonId !== null ? lessons.find((l) => l.id === activeModalLessonId) ?? null : null;
  const retestActive =
    controlledRetestActive !== undefined ? controlledRetestActive : internalRetestActive;
  const wasRetestActiveRef = useRef(retestActive);

  useEffect(() => {
    if (retestActive && !wasRetestActiveRef.current) {
      setRetestSessionKey((k) => k + 1);
    }
    wasRetestActiveRef.current = retestActive;
  }, [retestActive]);

  useEffect(() => {
    if (isUnit1TestPassed) {
      setShowUnit1GateWarning(false);
    }
  }, [isUnit1TestPassed]);

  useEffect(() => {
    if (!nextUpLessonId || completedLessonIds.includes(nextUpLessonId)) return;
    const targetLesson = lessons.find((l) => l.id === nextUpLessonId);
    if (!targetLesson) return;

    setHighlightedLessonId(nextUpLessonId);
    if (expandedUnitId !== targetLesson.unitId) {
      if (onExpandedUnitIdChange) {
        onExpandedUnitIdChange(targetLesson.unitId);
      } else {
        setInternalExpandedUnitId(targetLesson.unitId);
      }
    }

    const timerId = window.setTimeout(() => {
      lessonRowRefs.current[nextUpLessonId]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 120);
    return () => window.clearTimeout(timerId);
  }, [nextUpLessonId, completedLessonIds, lessons, expandedUnitId, onExpandedUnitIdChange]);

  function setExpandedUnit(unitId: number) {
    if (onExpandedUnitIdChange) {
      onExpandedUnitIdChange(unitId);
    } else {
      setInternalExpandedUnitId(unitId);
    }
  }

  function triggerUnit1GateWarning() {
    if (expandedUnitId !== 1) {
      setExpandedUnit(1);
    }
    setShowUnit1GateWarning(true);
  }

  function openUnit1Test() {
    if (!isUnit1AllLessonsViewed) return;
    if (isUnit1TestCompleted && unit1AnsweredCount === 0) {
      setUnit1ShowSummary(true);
    }
    setUnit1TestOpen(true);
  }

  function handleStartOrRetryUnit1Test() {
    if (!isUnit1AllLessonsViewed) return;
    if (isUnit1TestCompleted && !isUnit1TestPassed) {
      handleRetakeUnit1Test();
      setUnit1TestOpen(true);
      return;
    }
    openUnit1Test();
  }

  function handleSelectUnit1Answer(questionId: string, optionIdx: number) {
    const nextAnswers = { ...unit1Answers, [questionId]: optionIdx };
    setUnit1Answers(nextAnswers);
    const nextAnsweredCount = unit1Questions.filter((q) => typeof nextAnswers[q.id] === 'number').length;

    if (unit1CurrentIdx + 1 < unit1Questions.length) {
      setUnit1CurrentIdx((i) => i + 1);
      return;
    }

    if (nextAnsweredCount >= unit1Questions.length) {
      const correctCount = unit1Questions.filter((q) => nextAnswers[q.id] === q.correctIndex).length;
      const result: Unit1TestResult = {
        completed: true,
        correctCount,
        totalCount: unit1Questions.length,
      };
      if (onCompleteUnit1Test) {
        onCompleteUnit1Test(result);
      } else {
        setInternalUnit1Result(result);
      }
      setUnit1PrevIds(unit1Questions.map((q) => q.id));
      setUnit1ShowSummary(true);
      setShowUnit1GateWarning(false);
    } else {
      const firstUnanswered = unit1Questions.findIndex((q) => typeof nextAnswers[q.id] !== 'number');
      if (firstUnanswered >= 0) {
        setUnit1CurrentIdx(firstUnanswered);
      }
    }
  }

  function handleRetakeUnit1Test() {
    const nextQuestions = buildLevelMasteryQuestions(1, unit1PrevIds, LEVEL_MASTERY_QUESTION_COUNT);
    setUnit1Questions(nextQuestions);
    setUnit1Answers({});
    setUnit1CurrentIdx(0);
    setUnit1ShowSummary(false);
  }

  function handleSelectUnitNode(unitId: number, scrollIntoCenter = false) {
    if (unitId === 2 && !isUnit1TestPassed) {
      triggerUnit1GateWarning();
      return;
    }
    setShowUnit1GateWarning(false);
    setExpandedUnit(unitId);
    setHighlightedLessonId(null);
    if (scrollIntoCenter) {
      unitNodeRefs.current[unitId]?.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }

  function handleSelectLessonNode(unitId: number, lesson: LessonData) {
    if (expandedUnitId === unitId && highlightedLessonId === lesson.id) {
      openLessonModal(lesson);
      return;
    }
    setExpandedUnit(unitId);
    setHighlightedLessonId(lesson.id);
  }

  function openLessonModal(lesson: LessonData) {
    if (onOpenLessonModal) {
      onOpenLessonModal(lesson.id);
    } else {
      setInternalModalLessonId(lesson.id);
    }
  }

  function closeLessonModal() {
    if (onCloseLessonModal) {
      onCloseLessonModal();
    } else {
      setInternalModalLessonId(null);
    }
  }

  function closeGapHunter() {
    if (onCloseGapHunter) {
      onCloseGapHunter();
    } else {
      setInternalRetestActive(false);
    }
  }

  const validLessonIds = new Set(lessons.map((l) => l.id));
  const totalCompleted = completedLessonIds.filter((id) => validLessonIds.has(id)).length;
  const progressPct = lessons.length > 0 ? Math.round((totalCompleted / lessons.length) * 100) : 0;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-8">
      {/* Top Progress Banner */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-blue-700">
            {user.name} · {user.major}
          </p>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            خريطة المحتويات والدروس
          </h1>
          <p className="text-sm text-slate-600">هدفك: {user.goal}</p>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600 tabular-nums">
            <span>التقدم الكلي في المراجعة</span>
            <span>{formatMathText(`${progressPct}%`, notation)}</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full bg-blue-700 transition-all duration-300" style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      </section>

      {/* Sequential Level-by-Level Mastery Assessment */}
      {retestActive && (
        <LevelMasteryAssessment
          key={retestSessionKey}
          notation={notation}
          units={units}
          variant="inline"
          onCompleteUnitRetest={onCompleteUnitRetest}
          onFinalizePlacement={onFinalizePlacement}
          onGoToUnitLessons={(unitId) => {
            setExpandedUnit(unitId);
            closeGapHunter();
          }}
          onBackToResults={onBackToResults}
        />
      )}

      {/* Units & Lessons Pathway (Single Continuous Connected Chain) */}
      <section className="space-y-5" aria-label="قائمة الوحدات والدروس">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 space-y-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
                خريطة المستويات والدروس
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" aria-hidden="true" />
                <span>مكتمل / متقن</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-700" aria-hidden="true" />
                <span>المستوى المحدد</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" aria-hidden="true" />
                <span>يحتاج مراجعة</span>
              </span>
            </div>
          </div>

          <div className="pathway-scrollbar overflow-x-scroll lg:overflow-x-auto pb-2.5">
            <div className="flex min-w-[1140px] w-full items-center px-6 pb-10 pt-2">
              {units.map((unit, uIdx) => {
                const unitLessons = lessons.filter((l) => unit.lessonIds.includes(l.id));
                const isMastered = masteredUnitIds.includes(unit.id);
                const isGap = gapUnitIds.includes(unit.id);
                const lessonsDoneCount = unitLessons.filter((l) =>
                  completedLessonIds.includes(l.id)
                ).length;
                const isSelectedUnit = expandedUnitId === unit.id;
                const isLastInChain = uIdx === units.length - 1;
                const unitSegmentColor =
                  isMastered || lessonsDoneCount > 0
                    ? 'bg-emerald-400'
                    : isSelectedUnit
                      ? 'bg-blue-300'
                      : 'bg-slate-200';
                const nodeWeight = unitLessons.length > 0 ? unitLessons.length : 1.5;

                return (
                  <div
                    key={unit.id}
                    className="flex items-center flex-1"
                    style={{ flexGrow: isLastInChain ? nodeWeight : nodeWeight + 0.35 }}
                  >
                    {/* Unit Level Circle + Centered Caption */}
                    <div
                      ref={(el) => {
                        unitNodeRefs.current[unit.id] = el;
                      }}
                      className="relative flex shrink-0 flex-col items-center"
                    >
                      <button
                        type="button"
                        disabled={unit.id === 2 && !isUnit1TestPassed}
                        onClick={() => handleSelectUnitNode(unit.id)}
                        aria-pressed={isSelectedUnit}
                        aria-disabled={unit.id === 2 && !isUnit1TestPassed ? true : undefined}
                        aria-label={formatMathText(`${getLevelLabel(unit.id)}: ${unit.title}`, notation)}
                        title={
                          unit.id === 2 && !isUnit1TestPassed
                            ? formatMathText('أكمل دروس المستوى الأول واجتز اختبار الوحدة الأولى (٨ / ١٠) لفتح المستوى الثاني', notation)
                            : undefined
                        }
                        className={`relative z-10 flex h-9 w-9 sm:h-10 sm:w-10 md:h-11 md:w-11 items-center justify-center rounded-full border-2 font-display text-xs sm:text-sm md:text-base font-bold tabular-nums transition-all ${
                          unit.id === 2 && !isUnit1TestPassed
                            ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                            : isSelectedUnit
                              ? isMastered
                                ? 'border-emerald-700 bg-emerald-700 text-white ring-4 ring-emerald-600/20 cursor-pointer'
                                : isGap
                                  ? 'border-amber-600 bg-amber-600 text-white ring-4 ring-amber-500/20 cursor-pointer'
                                  : 'border-blue-700 bg-blue-700 text-white ring-4 ring-blue-600/20 cursor-pointer'
                              : isMastered
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 cursor-pointer'
                                : isGap
                                  ? 'border-amber-500 bg-amber-50 text-amber-800 hover:bg-amber-100 cursor-pointer'
                                  : 'border-slate-300 bg-white text-slate-800 hover:border-blue-600 hover:text-blue-700 cursor-pointer'
                        }`}
                      >
                        {unit.id === 2 && !isUnit1TestPassed ? (
                          <Lock className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                        ) : (
                          formatMathText(String(unit.id), notation)
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={unit.id === 2 && !isUnit1TestPassed}
                        onClick={() => handleSelectUnitNode(unit.id)}
                        className={`absolute top-full mt-1.5 flex flex-col items-center whitespace-nowrap ${
                          unit.id === 2 && !isUnit1TestPassed ? 'cursor-not-allowed' : 'cursor-pointer'
                        }`}
                      >
                        <span
                          className={`text-[10px] sm:text-[11px] font-bold leading-tight ${
                            unit.id === 2 && !isUnit1TestPassed
                              ? 'text-slate-400'
                              : isSelectedUnit
                                ? 'text-blue-800'
                                : 'text-slate-700'
                          }`}
                        >
                          {getLevelLabel(unit.id)}
                        </span>
                        <span className="text-[10px] font-medium text-slate-500 tabular-nums leading-tight">
                          {formatMathText(`${lessonsDoneCount}/${unitLessons.length}`, notation)}
                        </span>
                      </button>
                    </div>

                    {/* Continuous Line + Small Lesson Dots Following This Unit Circle */}
                    <div
                      className="flex flex-1 items-center"
                      role="group"
                      aria-label={`دروس ${getLevelLabel(unit.id)}`}
                    >
                      <span aria-hidden="true" className={`h-[2px] flex-1 min-w-[6px] ${unitSegmentColor}`} />

                      {unitLessons.map((lesson, lIdx) => {
                        const lessonDone = completedLessonIds.includes(lesson.id);
                        const isDotNextUp = nextUpLessonId === lesson.id && !lessonDone;
                        const isDotHighlighted =
                          isSelectedUnit && (highlightedLessonId === lesson.id || isDotNextUp);
                        const prevDone =
                          lIdx > 0 && completedLessonIds.includes(unitLessons[lIdx - 1].id);

                        return (
                          <div key={lesson.id} className="flex flex-1 items-center">
                            {lIdx > 0 && (
                              <span
                                aria-hidden="true"
                                className={`h-[2px] flex-1 min-w-[4px] ${
                                  prevDone && lessonDone
                                    ? 'bg-emerald-400'
                                    : isSelectedUnit
                                      ? 'bg-blue-200'
                                      : 'bg-slate-200'
                                }`}
                              />
                            )}

                            <button
                              type="button"
                              onClick={() => handleSelectLessonNode(unit.id, lesson)}
                              aria-pressed={isDotHighlighted}
                              aria-label={formatMathText(
                                `الدرس ${lesson.id}: ${lesson.title}`,
                                notation
                              )}
                              title={formatMathText(
                                `الدرس ${lesson.id}: ${lesson.title}`,
                                notation
                              )}
                              className="group relative flex h-8 w-4 sm:h-9 sm:w-5 shrink-0 items-center justify-center cursor-pointer focus-visible:outline-none"
                            >
                              <span
                                aria-hidden="true"
                                className={`pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] ${
                                  lessonDone
                                    ? 'bg-emerald-400'
                                    : isSelectedUnit
                                      ? 'bg-blue-200'
                                      : 'bg-slate-200'
                                }`}
                              />
                              <span
                                className={`relative z-10 block rounded-full transition-transform duration-150 ${
                                  isDotHighlighted
                                    ? `h-3.5 w-3.5 sm:h-4 sm:w-4 ring-4 ring-blue-600/25 ${
                                        lessonDone
                                          ? 'bg-emerald-700'
                                          : isGap
                                            ? 'bg-amber-600'
                                            : 'bg-blue-700'
                                      }`
                                    : lessonDone
                                      ? 'h-2.5 w-2.5 sm:h-3 sm:w-3 bg-emerald-600 group-hover:scale-125'
                                      : isGap
                                        ? 'h-2.5 w-2.5 sm:h-3 sm:w-3 border-2 border-amber-500 bg-amber-100 group-hover:scale-125 group-hover:bg-amber-400'
                                        : isSelectedUnit
                                          ? 'h-2.5 w-2.5 sm:h-3 sm:w-3 border-2 border-blue-600 bg-white group-hover:scale-125 group-hover:bg-blue-600'
                                          : 'h-2.5 w-2.5 sm:h-3 sm:w-3 border-2 border-slate-300 bg-white group-hover:scale-125 group-hover:border-blue-600 group-hover:bg-blue-100'
                                }`}
                              />
                            </button>
                          </div>
                        );
                      })}

                      {!isLastInChain && (
                        <span
                          aria-hidden="true"
                          className={`h-[2px] flex-1 min-w-[8px] ${
                            isMastered ? 'bg-emerald-400' : 'bg-slate-200'
                          }`}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Selected Level Lessons Detail Panel */}
        {activeUnit && (() => {
          const unitLessons = lessons.filter((l) => activeUnit.lessonIds.includes(l.id));
          const isMastered = masteredUnitIds.includes(activeUnit.id);
          const isGap = gapUnitIds.includes(activeUnit.id);
          const lessonsDoneCount = unitLessons.filter((l) =>
            completedLessonIds.includes(l.id)
          ).length;
          const allLessonsDone = isUnitLessonsComplete(activeUnit, completedLessonIds);
          const activeUnitIndex = units.findIndex((u) => u.id === activeUnit.id);
          const prevUnit = activeUnitIndex > 0 ? units[activeUnitIndex - 1] : null;
          const nextUnit =
            activeUnitIndex >= 0 && activeUnitIndex + 1 < units.length
              ? units[activeUnitIndex + 1]
              : null;

          return (
            <div
              className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
              aria-live="polite"
            >
              {/* Selected Unit Header */}
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 p-5 sm:p-6">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="tabular-nums">
                      {formatMathText(`${lessonsDoneCount}/${unitLessons.length}`, notation)} دروس مكتملة
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-bold ${
                        isMastered
                          ? 'text-emerald-700'
                          : isGap
                            ? 'text-amber-700'
                            : 'text-blue-700'
                      }`}
                    >
                      {isMastered ? 'متقنة بالكامل' : isGap ? 'فجوة تحتاج تعزيز' : 'جاهزة للدراسة'}
                    </span>
                  </div>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                    {getLevelLabel(activeUnit.id)}
                  </h2>
                  <p className="text-sm text-slate-600">
                    {formatMathText(activeUnit.subtitle, notation)}
                  </p>
                </div>

                <div className="shrink-0">
                  {isMastered ? (
                    <Award className="h-6 w-6 text-emerald-700" />
                  ) : (
                    <Layers className="h-6 w-6 text-blue-700" />
                  )}
                </div>
              </div>

              {/* Unit & Lessons List of the Selected Level */}
              <div className="bg-slate-50/50 p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm sm:text-base font-bold text-slate-800">
                    {formatMathText(activeUnit.title, notation)}
                  </h3>
                </div>
                {unitLessons.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-white px-5 py-8 text-center text-sm text-slate-500">
                    لا توجد دروس مضافة في هذا المستوى حالياً.
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 gap-3">
                      {unitLessons.map((lesson) => {
                        const done = completedLessonIds.includes(lesson.id);
                        const isNextUp = nextUpLessonId === lesson.id && !done;
                        const isHighlighted = highlightedLessonId === lesson.id || isNextUp;
                        return (
                          <button
                            key={lesson.id}
                            ref={(el) => {
                              lessonRowRefs.current[lesson.id] = el;
                            }}
                            type="button"
                            onClick={() => openLessonModal(lesson)}
                            className={`flex items-center justify-between gap-4 rounded-xl border p-4 text-right transition-all cursor-pointer ${
                              isHighlighted
                                ? 'border-blue-600 bg-blue-50/75 ring-2 ring-blue-600/20 shadow-xs'
                                : 'border-slate-200 bg-white hover:border-blue-600'
                            }`}
                          >
                            <div className="flex items-start gap-3.5 min-w-0">
                              <span
                                aria-hidden="true"
                                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
                                  done
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : isHighlighted
                                      ? 'bg-blue-700 text-white'
                                      : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {formatMathText(String(lesson.id), notation)}
                              </span>
                              <div className="space-y-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                  <span>الدرس {formatMathText(String(lesson.id), notation)}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className={done ? 'font-bold text-emerald-700' : 'text-slate-500'}>
                                    {done ? 'مكتمل' : 'غير مكتمل'}
                                  </span>
                                  {isNextUp && (
                                    <span className="inline-flex items-center rounded-md bg-blue-700 px-2 py-0.5 text-[11px] font-bold text-white">
                                      التالي
                                    </span>
                                  )}
                                  {isHighlighted && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="font-bold text-blue-700">اضغط لبدء الدرس</span>
                                    </>
                                  )}
                                </div>
                                <div className="font-display text-base font-bold text-slate-900">
                                  {formatMathText(lesson.title, notation)}
                                </div>
                                <p className="text-xs text-slate-600 line-clamp-2 sm:line-clamp-1">
                                  {formatMathText(lesson.hookSummary, notation)}
                                </p>
                              </div>
                            </div>

                            <div className="shrink-0">
                              {done ? (
                                <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                              ) : (
                                <ArrowLeft className="h-5 w-5 text-blue-700" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* End-of-Unit Grand Workshop / Lesson Connection Card */}
                    {activeUnit.id === 1 ? (
                      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-slate-900">
                            <Wrench className="h-4 w-4 text-blue-700 shrink-0" aria-hidden="true" />
                            <span>ترابط الدروس</span>
                            <span className="inline-flex items-center rounded-md border border-blue-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                              قريباً✨️
                            </span>
                          </div>
                          <p className="text-xs leading-relaxed text-slate-600">
                            شاهد كيف ترتبط دروس الوحدة ببعضها، وكيف تتكامل القوانين والمفاهيم التي تعلمتها لتُستخدم معاً في حل مسألة واقعية من الحياة والتخصص الهندسي.
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled
                          aria-disabled="true"
                          className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-200/80 px-4 py-2 text-xs font-bold text-slate-500 whitespace-nowrap shrink-0 cursor-not-allowed"
                        >
                          <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>افتح ترابط الدروس</span>
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                            <Wrench className="h-4 w-4 text-blue-700" />
                            <span>نهاية الوحدة: الورشة الكبرى واختبار دمج الأدوات</span>
                          </div>
                          <p className="text-xs text-slate-600">
                            {allLessonsDone
                              ? 'أنهيت جميع دروس الوحدة! اربط أدواتها معاً الآن واجتز الاختبار التركيبي.'
                              : 'شاهد كيف تشتغل أدوات هذه الوحدة معاً في مسائل الجامعة بعد إنهاء دروسها (أو جرّبها الآن).'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenUnitWorkshop(activeUnit.id)}
                          className={`min-h-[42px] rounded-xl px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            allLessonsDone
                              ? 'bg-blue-700 text-white hover:bg-blue-800'
                              : 'border border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100'
                          }`}
                        >
                          افتح الورشة والاختبار التركيبي
                        </button>
                      </div>
                    )}

                    {/* Level 1 Mandatory 10-Question Unit Test CTA */}
                    {activeUnit.id === 1 && (
                      <div
                        className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between transition-colors ${
                          !isUnit1AllLessonsViewed
                            ? 'border-slate-200 bg-slate-100/80'
                            : isUnit1TestPassed
                              ? 'border-emerald-200 bg-emerald-50/60'
                              : isUnit1TestCompleted
                                ? 'border-amber-300 bg-amber-50/75'
                                : showUnit1GateWarning
                                  ? 'border-amber-400 bg-amber-50/75 ring-2 ring-amber-400/25'
                                  : 'border-blue-200 bg-blue-50/45'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-slate-900">
                            {!isUnit1AllLessonsViewed ? (
                              <Lock className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
                            ) : isUnit1TestPassed ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
                            ) : (
                              <ClipboardCheck className="h-4 w-4 text-blue-700 shrink-0" aria-hidden="true" />
                            )}
                            <span>اختبار الوحدة الأولى</span>
                            {!isUnit1AllLessonsViewed ? (
                              <span className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-bold text-slate-700 tabular-nums">
                                <Lock className="h-3 w-3" aria-hidden="true" />
                                <span>
                                  {formatMathText(
                                    `مقفل · استعرض الدروس (${unit1ViewedCount}/${unit1TotalLessons})`,
                                    notation
                                  )}
                                </span>
                              </span>
                            ) : isUnit1TestPassed && activeUnit1Result ? (
                              <span className="inline-flex items-center rounded-md border border-emerald-200 bg-white px-2 py-0.5 text-[11px] font-bold text-emerald-800 tabular-nums">
                                {formatMathText(
                                  `ناجح · ${activeUnit1Result.correctCount} / ${activeUnit1Result.totalCount}`,
                                  notation
                                )}
                              </span>
                            ) : isUnit1TestCompleted && activeUnit1Result ? (
                              <span className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-white px-2 py-0.5 text-[11px] font-bold text-amber-900 tabular-nums">
                                <Lock className="h-3 w-3" aria-hidden="true" />
                                <span>
                                  {formatMathText(
                                    `النتيجة: ${activeUnit1Result.correctCount} / ${activeUnit1Result.totalCount} (المطلوب ${LEVEL_MASTERY_PASS_SCORE} / ${activeUnit1Result.totalCount})`,
                                    notation
                                  )}
                                </span>
                              </span>
                            ) : unit1AnsweredCount > 0 ? (
                              <span className="inline-flex items-center rounded-md border border-blue-200 bg-white px-2 py-0.5 text-[11px] font-bold text-blue-800 tabular-nums">
                                {formatMathText(`تمت الإجابة على ${unit1AnsweredCount} من ١٠`, notation)}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-white px-2 py-0.5 text-[11px] font-bold text-blue-800">
                                <span>{formatMathText('مفتوح · ١٠ أسئلة (النجاح ٨ / ١٠)', notation)}</span>
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {!isUnit1AllLessonsViewed
                              ? formatMathText(
                                  `يلزم استعراض أو إكمال جميع دروس المستوى الأول أولاً (${unit1ViewedCount} من ${unit1TotalLessons}) لفتح اختبار الوحدة الأولى.`,
                                  notation
                                )
                              : isUnit1TestPassed && activeUnit1Result
                                ? formatMathText(
                                    `أحسنت! حصلت على ${activeUnit1Result.correctCount} من ${activeUnit1Result.totalCount} وتم فتح الانتقال إلى المستوى الثاني.`,
                                    notation
                                  )
                                : isUnit1TestCompleted && activeUnit1Result
                                  ? formatMathText(
                                      `حصلت على ${activeUnit1Result.correctCount} من ${activeUnit1Result.totalCount} — يلزم تحقيق ${LEVEL_MASTERY_PASS_SCORE} من ${activeUnit1Result.totalCount} على الأقل لفتح الانتقال إلى المستوى الثاني. يمكنك إعادة الاختبار الآن.`,
                                      notation
                                    )
                                  : formatMathText(
                                      'اختبار من ١٠ أسئلة متوسطة إلى متقدمة على مهارات المستوى الأول؛ يلزم تحقيق ٨ / ١٠ على الأقل لفتح الانتقال إلى المستوى الثاني.',
                                      notation
                                    )}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={!isUnit1AllLessonsViewed}
                          aria-disabled={!isUnit1AllLessonsViewed}
                          onClick={handleStartOrRetryUnit1Test}
                          className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
                            !isUnit1AllLessonsViewed
                              ? 'border border-slate-300 bg-slate-200 text-slate-500 cursor-not-allowed'
                              : isUnit1TestPassed
                                ? 'bg-emerald-700 text-white hover:bg-emerald-800 cursor-pointer'
                                : 'bg-blue-700 text-white hover:bg-blue-800 shadow-xs cursor-pointer'
                          }`}
                        >
                          {!isUnit1AllLessonsViewed ? (
                            <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                          ) : (
                            <ClipboardCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                          )}
                          <span>
                            {isUnit1TestCompleted && !isUnit1TestPassed && isUnit1AllLessonsViewed
                              ? 'إعادة اختبار الوحدة الأولى'
                              : 'اختبار الوحدة الأولى'}
                          </span>
                        </button>
                      </div>
                    )}
                  </>
                )}

                {/* Gate Alert Banner when attempting to advance from Level 1 before passing 8/10 */}
                {activeUnit.id === 1 && !isUnit1TestPassed && showUnit1GateWarning && (
                  <div
                    role="alert"
                    className="flex flex-col gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                      <span className="font-semibold leading-relaxed">
                        {!isUnit1AllLessonsViewed
                          ? formatMathText(
                              `لا يمكنك الانتقال إلى المستوى الثاني بعد: استعرض جميع دروس المستوى الأول أولاً (${unit1ViewedCount} / ${unit1TotalLessons}) ثم اجتز «اختبار الوحدة الأولى» بدرجة ٨ / ١٠ على الأقل.`,
                              notation
                            )
                          : isUnit1TestCompleted && activeUnit1Result
                            ? formatMathText(
                                `لا يمكنك الانتقال إلى المستوى الثاني بعد: درجتك ${activeUnit1Result.correctCount} / ${activeUnit1Result.totalCount}، ويلزم تحقيق ٨ / ١٠ على الأقل في «اختبار الوحدة الأولى».`,
                                notation
                              )
                            : formatMathText(
                                `لا يمكنك الانتقال إلى المستوى الثاني بعد: يجب إكمال جميع الأسئلة الـ ١٠ في «اختبار الوحدة الأولى» وتحقيق ٨ / ١٠ على الأقل (${unit1AnsweredCount} / ١٠).`,
                                notation
                              )}
                      </span>
                    </div>
                    {isUnit1AllLessonsViewed && (
                      <button
                        type="button"
                        onClick={handleStartOrRetryUnit1Test}
                        className="min-h-[36px] rounded-lg bg-amber-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-amber-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isUnit1TestCompleted ? 'أعد الاختبار الآن' : 'ابدأ الاختبار الآن'}
                      </button>
                    )}
                  </div>
                )}

                {/* Prev / Next Level Footer Controls */}
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    disabled={!prevUnit}
                    onClick={() => prevUnit && handleSelectUnitNode(prevUnit.id, true)}
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      prevUnit
                        ? 'text-slate-700 hover:bg-white hover:text-blue-700 cursor-pointer'
                        : 'text-slate-300 cursor-not-allowed'
                    }`}
                  >
                    <ArrowRight className="h-4 w-4" />
                    <span>{prevUnit ? getLevelLabel(prevUnit.id) : 'المستوى السابق'}</span>
                  </button>

                  {activeUnit.id === 1 && nextUnit && !isUnit1TestPassed ? (
                    <button
                      type="button"
                      disabled
                      aria-disabled="true"
                      title={formatMathText(
                        !isUnit1AllLessonsViewed
                          ? 'استعرض جميع دروس المستوى الأول ثم اجتز اختبار الوحدة الأولى (٨ / ١٠) لفتح المستوى الثاني'
                          : 'يلزم الحصول على ٨ / ١٠ على الأقل في اختبار الوحدة الأولى لفتح المستوى الثاني',
                        notation
                      )}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-3.5 py-1.5 text-xs font-semibold text-slate-400 cursor-not-allowed"
                    >
                      <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{getLevelLabel(nextUnit.id)}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!nextUnit}
                      onClick={() => nextUnit && handleSelectUnitNode(nextUnit.id, true)}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        nextUnit
                          ? 'text-slate-700 hover:bg-white hover:text-blue-700 cursor-pointer'
                          : 'text-slate-300 cursor-not-allowed'
                      }`}
                    >
                      <span>{nextUnit ? getLevelLabel(nextUnit.id) : 'المستوى التالي'}</span>
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })()}
      </section>

      {/* Lesson Entry Choice Modal (3-Question Skip Test vs Direct Lesson Entry) */}
      {selectedLessonModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lesson-entry-title"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-blue-700">
                الدرس {formatMathText(String(selectedLessonModal.id), notation)}
              </div>
              <h2 id="lesson-entry-title" className="font-display text-xl font-bold text-slate-900">
                {formatMathText(selectedLessonModal.title, notation)}
              </h2>
              <p className="text-sm text-slate-600">
                {formatMathText(selectedLessonModal.hookSummary, notation)}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <button
                type="button"
                onClick={() => {
                  const id = selectedLessonModal.id;
                  if (!onCloseLessonModal) setInternalModalLessonId(null);
                  onStartLessonSkipGate(id);
                }}
                className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-right hover:border-blue-600 hover:bg-blue-50/50 transition-colors"
              >
                <Zap className="mt-0.5 h-5 w-5 text-amber-600 shrink-0" />
                <div>
                  <div className="text-sm font-bold text-slate-900">{formatMathText('إجراء اختبار سريع (٣ أسئلة للعبور)', notation)}</div>
                  <div className="mt-0.5 text-xs text-slate-600">
                    {formatMathText('إذا أجبت على الـ ٣ أسئلة بنجاح، يُحسب الدرس مكتملاً وتنتقل للدرس التالي مباشرة.', notation)}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  const id = selectedLessonModal.id;
                  if (!onCloseLessonModal) setInternalModalLessonId(null);
                  onEnterLessonDirect(id);
                }}
                className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/60 p-4 text-right hover:border-blue-700 hover:bg-blue-50 transition-colors"
              >
                <BookOpen className="mt-0.5 h-5 w-5 text-blue-700 shrink-0" />
                <div>
                  <div className="text-sm font-bold text-slate-900">الدخول إلى محتوى الدرس مباشرة</div>
                  <div className="mt-0.5 text-xs text-slate-600">
                    قصة الاختراع، التوضيح البصري، المحاكاة التفاعلية، التمارين المتدرجة، والمرسّخ البصري.
                  </div>
                </div>
              </button>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={closeLessonModal}
                className="rounded-lg px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Level 1 Mandatory 10-Question Unit Test Modal */}
      <Unit1TestModal
        isOpen={unit1TestOpen}
        notation={notation}
        questions={unit1Questions}
        answers={unit1Answers}
        currentIdx={unit1CurrentIdx}
        showSummary={unit1ShowSummary}
        completedResult={activeUnit1Result}
        onSelectAnswer={handleSelectUnit1Answer}
        onPrevQuestion={() => setUnit1CurrentIdx((i) => Math.max(0, i - 1))}
        onRetake={handleRetakeUnit1Test}
        onAdvanceToNextLevel={() => {
          if (!isUnit1TestPassed) return;
          setUnit1TestOpen(false);
          setShowUnit1GateWarning(false);
          setExpandedUnit(2);
          setHighlightedLessonId(null);
          unitNodeRefs.current[2]?.scrollIntoView({
            behavior: 'smooth',
            inline: 'center',
            block: 'nearest',
          });
        }}
        onClose={() => setUnit1TestOpen(false)}
      />
    </main>
  );
}
