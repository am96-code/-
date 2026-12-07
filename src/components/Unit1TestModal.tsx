import { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Lock,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import type { MasteryQuestion, NotationMode, Unit1TestResult } from '../types';
import { formatMathText } from '../utils/notation';
import { evaluateLevelMastery } from '../utils/curriculum';

interface Unit1TestModalProps {
  isOpen: boolean;
  notation: NotationMode;
  questions: MasteryQuestion[];
  answers: Record<string, number>;
  currentIdx: number;
  showSummary: boolean;
  completedResult: Unit1TestResult | null;
  onSelectAnswer: (questionId: string, optionIdx: number) => void;
  onPrevQuestion: () => void;
  onRetake: () => void;
  onAdvanceToNextLevel: () => void;
  onClose: () => void;
}

export function Unit1TestModal({
  isOpen,
  notation,
  questions,
  answers,
  currentIdx,
  showSummary,
  completedResult,
  onSelectAnswer,
  onPrevQuestion,
  onRetake,
  onAdvanceToNextLevel,
  onClose,
}: Unit1TestModalProps) {
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || questions.length === 0) return null;

  const safeIdx = Math.max(0, Math.min(questions.length - 1, currentIdx));
  const activeQuestion = questions[safeIdx];
  const answeredCount = questions.filter((q) => typeof answers[q.id] === 'number').length;
  const computedCorrectCount = questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const displayCorrectCount =
    showSummary && completedResult && answeredCount < questions.length
      ? completedResult.correctCount
      : computedCorrectCount;
  const displayTotalCount = questions.length;
  const evalResult = evaluateLevelMastery(displayCorrectCount, displayTotalCount);
  const progressPct = Math.round(((safeIdx + 1) / questions.length) * 100);

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="unit1-test-modal-title"
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center overflow-y-auto bg-slate-900/55 p-3 sm:p-5 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl my-auto rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700">
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              <span>المستوى الأول: الأعداد والحساب</span>
            </div>
            <h2
              id="unit1-test-modal-title"
              className="font-display text-lg sm:text-xl font-bold text-slate-900"
            >
              اختبار الوحدة الأولى
            </h2>
            <p className="text-xs text-slate-600">
              {formatMathText(
                '١٠ أسئلة متوسطة إلى متقدمة تغطي مهارات الوحدة الأولى؛ يلزم إكمال جميع الأسئلة والحصول على ٨ / ١٠ على الأقل للانتقال إلى المستوى الثاني.',
                notation
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق اختبار الوحدة الأولى"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {!showSummary && activeQuestion ? (
          <div className="space-y-4">
            {/* Question Progress Bar & Counter */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold tabular-nums">
                <span className="text-slate-800">
                  {formatMathText(`السؤال ${safeIdx + 1} من ${questions.length}`, notation)}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">
                    {formatMathText(`أجبت: ${answeredCount}/${questions.length}`, notation)}
                  </span>
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${
                      activeQuestion.difficulty === 'hard'
                        ? 'border-amber-200 bg-amber-50 text-amber-800'
                        : 'border-blue-200 bg-blue-50 text-blue-700'
                    }`}
                  >
                    {activeQuestion.difficulty === 'hard' ? 'صعوبة متقدمة' : 'صعوبة متوسطة'}
                  </span>
                </div>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full bg-blue-700 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Question Card */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 sm:p-5 space-y-4">
              <div className="font-display text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
                {formatMathText(activeQuestion.prompt, notation)}
              </div>

              <div className="space-y-2.5">
                {activeQuestion.options.map((opt, idx) => {
                  const isSelected = answers[activeQuestion.id] === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onSelectAnswer(activeQuestion.id, idx)}
                      className={`flex min-h-[46px] w-full items-center justify-between rounded-xl border px-4 py-3 text-right text-sm font-medium transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50 text-blue-950 ring-2 ring-blue-600/20'
                          : 'border-slate-200 bg-white text-slate-900 hover:border-blue-600 hover:bg-blue-50/70'
                      }`}
                    >
                      <span>{formatMathText(opt, notation)}</span>
                      <ArrowLeft
                        className={`h-4 w-4 shrink-0 ${isSelected ? 'text-blue-700' : 'text-slate-400'}`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer Controls & Gate Reminder */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-800">
                <Lock className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                <span>
                  {formatMathText(
                    `الانتقال للمستوى الثاني يفتح عند إكمال ${questions.length}/${questions.length} وتحقيق ${evalResult.requiredScore}/${questions.length} على الأقل`,
                    notation
                  )}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {safeIdx > 0 && (
                  <button
                    type="button"
                    onClick={onPrevQuestion}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>السؤال السابق</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  إغلاق مؤقت
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Summary Banner */}
            <div
              className={`rounded-xl border p-5 space-y-4 ${
                evalResult.passed
                  ? 'border-emerald-200 bg-emerald-50/75'
                  : 'border-amber-300 bg-amber-50/80'
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2.5">
                  {evalResult.passed ? (
                    <Award className="h-6 w-6 text-emerald-700 shrink-0" aria-hidden="true" />
                  ) : (
                    <Lock className="h-6 w-6 text-amber-700 shrink-0" aria-hidden="true" />
                  )}
                  <div>
                    <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
                      {evalResult.passed
                        ? 'أحسنت! اجتزت اختبار الوحدة الأولى بنجاح'
                        : formatMathText(
                            `درجتك ${displayCorrectCount} من ${displayTotalCount} — لم تبلغ درجة النجاح بعد`,
                            notation
                          )}
                    </h3>
                    <p className="text-xs text-slate-700">
                      {evalResult.passed
                        ? formatMathText(
                            `حصلت على ${displayCorrectCount} / ${displayTotalCount} وتم فتح الانتقال إلى المستوى الثاني.`,
                            notation
                          )
                        : formatMathText(
                            `يلزم الحصول على ${evalResult.requiredScore} من ${displayTotalCount} على الأقل لفتح الانتقال إلى المستوى الثاني. راجع أخطاءك أدناه ثم أعد المحاولة.`,
                            notation
                          )}
                    </p>
                  </div>
                </div>

                <div
                  className={`inline-flex items-center gap-2 rounded-xl border bg-white px-3.5 py-2 text-sm font-bold tabular-nums shrink-0 ${
                    evalResult.passed
                      ? 'border-emerald-300 text-emerald-800'
                      : 'border-amber-300 text-amber-900'
                  }`}
                >
                  <span>
                    {formatMathText(`${displayCorrectCount} / ${displayTotalCount}`, notation)}
                  </span>
                  <span>({formatMathText(`${evalResult.percentage}%`, notation)})</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs font-bold tabular-nums">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-3 py-1 text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>إجابات صحيحة: {formatMathText(String(displayCorrectCount), notation)}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1 text-rose-700">
                  <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    إجابات خاطئة:{' '}
                    {formatMathText(
                      String(Math.max(0, displayTotalCount - displayCorrectCount)),
                      notation
                    )}
                  </span>
                </span>
                {evalResult.passed ? (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-3 py-1 text-emerald-700">
                    <span>{formatMathText('ناجح · المستوى الثاني مفتوح', notation)}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1 text-amber-800">
                    <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {formatMathText(
                        `المطلوب ${evalResult.requiredScore} / ${displayTotalCount} · المستوى الثاني مقفل`,
                        notation
                      )}
                    </span>
                  </span>
                )}
              </div>
            </div>

            {/* Question Review List (if current attempt answers are available) */}
            {answeredCount === questions.length && (
              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 space-y-2.5 max-h-60 overflow-y-auto">
                <div className="text-xs font-bold text-slate-800">
                  ملخص إجاباتك ({formatMathText(`${questions.length} أسئلة`, notation)}):
                </div>
                <div className="space-y-2">
                  {questions.map((q, idx) => {
                    const selectedIdx = answers[q.id];
                    const isCorrect = selectedIdx === q.correctIndex;
                    return (
                      <div
                        key={q.id}
                        className={`rounded-lg border px-3 py-2 text-xs space-y-1 ${
                          isCorrect
                            ? 'border-emerald-200 bg-white'
                            : 'border-rose-200 bg-rose-50/40'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 font-bold text-slate-900">
                          <span>
                            {formatMathText(`${idx + 1}. ${q.prompt}`, notation)}
                          </span>
                          <span
                            className={`shrink-0 font-bold ${
                              isCorrect ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {isCorrect ? 'صحيح' : 'خطأ'}
                          </span>
                        </div>
                        {!isCorrect && (
                          <div className="space-y-0.5 text-[11px]">
                            <div className="flex flex-wrap gap-x-3">
                              <span className="text-rose-700 font-medium">
                                إجابتك:{' '}
                                {typeof selectedIdx === 'number'
                                  ? formatMathText(q.options[selectedIdx], notation)
                                  : '—'}
                              </span>
                              <span className="text-emerald-700 font-semibold">
                                الصحيح: {formatMathText(q.options[q.correctIndex], notation)}
                              </span>
                            </div>
                            <p className="text-slate-600">{formatMathText(q.explanation, notation)}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Summary Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!evalResult.passed}
                  aria-disabled={!evalResult.passed}
                  onClick={evalResult.passed ? onAdvanceToNextLevel : undefined}
                  className={`min-h-[42px] inline-flex items-center gap-2 rounded-xl px-5 py-2 text-xs sm:text-sm font-bold transition-colors ${
                    evalResult.passed
                      ? 'bg-blue-700 text-white hover:bg-blue-800 cursor-pointer'
                      : 'border border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {!evalResult.passed && <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />}
                  <span>الانتقال إلى المستوى الثاني</span>
                  {evalResult.passed && <ArrowLeft className="h-4 w-4" aria-hidden="true" />}
                </button>
                <button
                  type="button"
                  onClick={onRetake}
                  className={`min-h-[42px] inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    evalResult.passed
                      ? 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                      : 'bg-blue-700 text-white hover:bg-blue-800 font-bold'
                  }`}
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>إعادة اختبار الوحدة الأولى</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
