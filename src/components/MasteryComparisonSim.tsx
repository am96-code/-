import { useState } from 'react';
import type { LessonData, NotationMode } from '../types';
import { formatMathText } from '../utils/notation';

interface ComparisonSimConfig {
  promptTitle: string;
  min: number;
  max: number;
  step?: number;
  defaultValue: number;
  rightTitle: string;
  rightSublabel: string;
  leftTitle: string;
  leftSublabel: string;
  getRightReadout: (value: number) => string;
  getMarksCount?: (value: number) => number;
  getRightBoxContent?: (value: number) => string;
  getLeftReadout: (value: number) => string;
  getLeftBreakdown: (value: number) => string;
  disclaimer: string;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function buildComparisonSimConfig(lesson: LessonData): ComparisonSimConfig {
  if (lesson.id === 1) {
    return {
      promptTitle: 'جرّب بنفسك: كيف نسجل العدد؟',
      min: 1,
      max: 999,
      defaultValue: 24,
      rightTitle: 'نظام الخطوط',
      rightSublabel: 'علامة لكل وحدة',
      leftTitle: 'نظام العد',
      leftSublabel: 'تمثيل العدد بالرموز',
      getRightReadout: (value) => `${value} علامة`,
      getMarksCount: (value) => value,
      getLeftReadout: (value) => String(value),
      getLeftBreakdown: (value) => {
        const hundreds = Math.floor(value / 100);
        const tens = Math.floor((value % 100) / 10);
        const ones = value % 10;
        const parts: string[] = [];
        if (value >= 100) parts.push(`${hundreds} مئات`);
        if (value >= 10) parts.push(`${tens} عشرات`);
        parts.push(`${ones} آحاد`);
        return parts.join(' + ');
      },
      disclaimer:
        'هذه تجربة توضيحية مبسطة لمقارنة أساليب تسجيل العدد، وليست قياساً تاريخياً للوقت أو الجهد.',
    };
  }

  if (lesson.id === 2) {
    return {
      promptTitle: 'جرّب بنفسك: الجمع المتكرر أم الضرب؟ (عدد المجموعات من 4)',
      min: 2,
      max: 12,
      defaultValue: 5,
      rightTitle: 'الجمع المتكرر',
      rightSublabel: 'تكرار العدد 4 في كل مرة',
      leftTitle: 'اختصار الضرب والأقواس',
      leftSublabel: 'العملية المباشرة مقابل القوس',
      getRightReadout: (value) => `${value} × 4`,
      getRightBoxContent: (value) => Array.from({ length: value }, () => '4').join(' + '),
      getLeftReadout: (value) => String(value * 4),
      getLeftBreakdown: (value) =>
        `مع القوس: (4 + 2) × ${value} = ${6 * value} · بدون قوس: 4 + 2 × ${value} = ${4 + 2 * value}`,
      disclaimer:
        'توضح هذه التجربة كيف يختصر الضرب الجمع المتكرر، وكيف يغيّر وجود الأقواس ترتيب الحساب والنتيجة.',
    };
  }

  if (lesson.id === 3) {
    return {
      promptTitle: 'جرّب بنفسك: العلاقة بين الكسر والعدد العشري (أجزاء من 8)',
      min: 1,
      max: 8,
      defaultValue: 6,
      rightTitle: 'الصورة الكسرية',
      rightSublabel: 'الأجزاء المأخوذة من 8',
      leftTitle: 'الصورة العشرية',
      leftSublabel: 'قيمة البسط ÷ المقام',
      getRightReadout: (value) => {
        const g = gcd(value, 8);
        const sim = g > 1 ? ` = ${value / g}/${8 / g}` : '';
        return `${value}/8${sim}`;
      },
      getRightBoxContent: (value) => '■ '.repeat(value).trim() + (value < 8 ? ' ' + '□ '.repeat(8 - value).trim() : ''),
      getLeftReadout: (value) => String(value / 8),
      getLeftBreakdown: (value) => `${value} ÷ 8 = ${value / 8} (أبسط كسر: ${value / gcd(value, 8)}/${8 / gcd(value, 8)})`,
      disclaimer:
        'توضح هذه التجربة أن الكسر الاعتيادي وتبسيطه والعدد العشري تعبّر عن الجزء نفسه من الواحد الصحيح.',
    };
  }

  if (lesson.id === 4) {
    return {
      promptTitle: 'جرّب بنفسك: المقارنة العادلة بمعدل الوحدة (عدد الأمتار)',
      min: 1,
      max: 12,
      defaultValue: 6,
      rightTitle: 'العرض الأول (9 ريالات/م)',
      rightSublabel: 'السعر يتضاعف مع الطول',
      leftTitle: 'العرض الثاني (8 ريالات/م)',
      leftSublabel: 'الأوفر عند معدل الوحدة',
      getRightReadout: (value) => `${value * 9} ريالاً`,
      getRightBoxContent: (value) => `9 × ${value} م = ${value * 9} (معدل 1 م = 9)`,
      getLeftReadout: (value) => `${value * 8} ريالاً`,
      getLeftBreakdown: (value) => `التوفير بالعرض الثاني: ${value} ريال (${value} × 1 م)`,
      disclaimer:
        'توضح هذه التجربة أن حساب معدل الوحدة (السعر لوحدة واحدة) يكشف العرض الأوفر مهما تغيرت الكمية.',
    };
  }

  if (lesson.id === 5) {
    return {
      promptTitle: 'جرّب بنفسك: الحركة على خط الأعداد وطرح السالب',
      min: -10,
      max: 10,
      defaultValue: -3,
      rightTitle: 'القيمة الابتدائية على الخط',
      rightSublabel: 'الموجب يمين الصفر والسالب يساره',
      leftTitle: 'أثر طرح السالب: القيمة − (-4)',
      leftSublabel: 'طرح السالب ينقلنا 4 خطوات يميناً',
      getRightReadout: (value) => (value > 0 ? `+${value}` : String(value)),
      getRightBoxContent: (value) =>
        value < 0
          ? `يسار الصفر بـ ${Math.abs(value)} خطوات`
          : value === 0
            ? 'عند الصفر تماماً (الفاصل)'
            : `يمين الصفر بـ ${value} خطوات`,
      getLeftReadout: (value) => (value + 4 > 0 ? `+${value + 4}` : String(value + 4)),
      getLeftBreakdown: (value) =>
        `(${value}) − (-4) = ${value} + 4 = ${value + 4}`,
      disclaimer:
        'توضح هذه التجربة موقع الأعداد حول الصفر، وكيف يتحول طرح عدد سالب إلى جمع ينقلنا نحو اليمين.',
    };
  }

  if (lesson.id === 6) {
    return {
      promptTitle: 'جرّب بنفسك: قوة الأس {n} والكتابة العلمية (3 × 10^{n})',
      min: -4,
      max: 6,
      defaultValue: 4,
      rightTitle: 'قوة العشرة (10^{n})',
      rightSublabel: 'مضاعفة بالعشرة أو قسمة عليها',
      leftTitle: 'الكتابة العلمية: 3 × 10^{n}',
      leftSublabel: 'اختصار الأصفار والفواصل بدقة',
      getRightReadout: (value) => (value < 0 ? `10^(${value})` : `10^${value}`),
      getRightBoxContent: (value) =>
        value >= 0
          ? (10 ** value).toLocaleString('en-US')
          : `1/${(10 ** Math.abs(value)).toLocaleString('en-US')}`,
      getLeftReadout: (value) =>
        value >= 0
          ? (3 * 10 ** value).toLocaleString('en-US')
          : (3 / 10 ** Math.abs(value)).toFixed(Math.abs(value)),
      getLeftBreakdown: (value) =>
        value >= 0
          ? `3 × 10^${value} (تحركت الفاصلة ${value} خانات)`
          : `3 × 10^(${value}) (أصغر من 1 بـ ${Math.abs(value)} منازل)`,
      disclaimer:
        'توضح هذه التجربة كيف يعبّر الأس الموجب عن الأعداد الكبيرة والأس السالب عن الأجزاء الصغيرة جداً.',
    };
  }

  if (lesson.id === 7) {
    return {
      promptTitle: 'جرّب بنفسك: المحيط (1D) مقابل المساحة (2D) لطول الضلع',
      min: 1,
      max: 12,
      defaultValue: 5,
      rightTitle: 'المحيط الخطي (1D)',
      rightSublabel: 'إطار المربع = 4 × طول الضلع',
      leftTitle: 'المساحة التربيعية (2D)',
      leftSublabel: 'تتضاعف بمربع الضلع (الضلع²)',
      getRightReadout: (value) => `${4 * value} سم`,
      getRightBoxContent: (value) => `${value} + ${value} + ${value} + ${value} = ${4 * value} سم`,
      getLeftReadout: (value) => `${value * value} سم²`,
      getLeftBreakdown: (value) =>
        `المربع: ${value * value} سم² · الدائرة ({r}=${value}): ${value * value}{pi} سم²`,
      disclaimer:
        'توضح هذه التجربة الفرق بين المحيط الخطي (بالسنتيمتر) والمساحة التربيعية (بالسنتيمتر المربع).',
    };
  }

  const explorationPrompt = lesson.title.replace(/^كيف\s+/, '').replace(/[؟?]+$/, '').trim();
  return {
    promptTitle: `جرّب بنفسك: ${lesson.scientificTitle}`,
    min: 1,
    max: 50,
    defaultValue: 8,
    rightTitle: explorationPrompt || 'نقطة الاستكشاف',
    rightSublabel: 'تمثيل عملي للمفهوم',
    leftTitle: lesson.scientificTitle,
    leftSublabel: lesson.drySubtitle,
    getRightReadout: (value) => `${value} وحدة`,
    getMarksCount: (value) => value,
    getLeftReadout: (value) => String(value),
    getLeftBreakdown: () => lesson.hookSummary,
    disclaimer: 'هذه تجربة توضيحية مبسطة لمقارنة المفهوم الأساسي للدرس.',
  };
}

export function MasteryComparisonSim({
  lesson,
  notation,
  onInteract,
}: {
  lesson: LessonData;
  notation: NotationMode;
  onInteract?: () => void;
}) {
  const config = buildComparisonSimConfig(lesson);
  const [selectedValue, setSelectedValue] = useState(config.defaultValue);

  const marksCount = config.getMarksCount ? config.getMarksCount(selectedValue) : 0;
  const customRightContent = config.getRightBoxContent
    ? config.getRightBoxContent(selectedValue)
    : null;
  const marksDensityClass =
    marksCount <= 24
      ? 'text-xs tracking-[0.26em] leading-snug'
      : marksCount <= 80
        ? 'text-[11px] tracking-[0.16em] leading-tight'
        : marksCount <= 300
          ? 'text-[10px] tracking-[0.1em] leading-tight'
          : 'text-[9.5px] tracking-[0.04em] leading-none';

  return (
    <div
      className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5 text-right text-slate-100 shadow-md space-y-3 sm:p-4"
      dir="rtl"
    >
      {/* Section Header & Top Control Area */}
      <div className="space-y-2">
        <div className="text-[11px] font-semibold text-slate-400">
          ثالثاً: المحاكاة التفاعلية
        </div>

        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={`mastery-sim-slider-${lesson.id}`}
            className="font-display text-sm font-bold text-white sm:text-base"
          >
            {formatMathText(config.promptTitle, notation)}
          </label>
          <span
            className="font-math text-2xl font-bold leading-none text-sky-300 tabular-nums sm:text-3xl"
            dir="ltr"
          >
            {formatMathText(String(selectedValue), notation)}
          </span>
        </div>

        <input
          id={`mastery-sim-slider-${lesson.id}`}
          type="range"
          min={config.min}
          max={config.max}
          step={config.step ?? 1}
          value={selectedValue}
          onChange={(e) => {
            setSelectedValue(Number(e.target.value));
            onInteract?.();
          }}
          className="math-slider w-full cursor-pointer"
        />

        <div className="flex items-center justify-between text-[11px] font-medium text-slate-400 tabular-nums" dir="ltr">
          <span>{formatMathText(String(config.min), notation)}</span>
          <span>{formatMathText(String(config.max), notation)}</span>
        </div>
      </div>

      {/* Two Compact Side-by-Side Comparison Cards */}
      <div className="grid grid-cols-2 items-stretch gap-2.5 sm:gap-3">
        {/* Right Card */}
        <div className="min-w-0 flex flex-col justify-between gap-2 rounded-xl border border-slate-700/80 bg-slate-800/75 p-2.5 sm:p-3.5">
          <div className="space-y-0.5">
            <h4 className="font-display text-xs font-bold leading-5 text-amber-300 sm:text-sm">
              {formatMathText(config.rightTitle, notation)}
            </h4>
            <div className="font-math text-base font-bold leading-7 text-white tabular-nums sm:text-xl" dir="ltr">
              {formatMathText(config.getRightReadout(selectedValue), notation)}
            </div>
            <div className="text-[11px] leading-4 text-slate-400">
              {formatMathText(config.rightSublabel, notation)}
            </div>
          </div>

          {customRightContent !== null ? (
            <div className="flex min-h-[44px] sm:min-h-[48px] items-center justify-center rounded-lg border border-slate-700/70 bg-slate-950/60 px-2 py-1.5 text-center font-math text-[11px] font-semibold leading-snug text-amber-200 sm:text-xs">
              {formatMathText(customRightContent, notation)}
            </div>
          ) : (
            <div
              className={`h-[44px] sm:h-[48px] overflow-y-auto overflow-x-hidden break-all rounded-lg border border-slate-700/70 bg-slate-950/60 px-2 py-1.5 font-math font-bold text-amber-300/95 select-none ${marksDensityClass}`}
              dir="ltr"
              aria-label={formatMathText(config.getRightReadout(selectedValue), notation)}
            >
              {'|'.repeat(marksCount)}
            </div>
          )}
        </div>

        {/* Left Card */}
        <div className="min-w-0 flex flex-col justify-between gap-2 rounded-xl border border-slate-700/80 bg-slate-800/75 p-2.5 sm:p-3.5">
          <div className="space-y-0.5">
            <h4 className="font-display text-xs font-bold leading-5 text-emerald-300 sm:text-sm">
              {formatMathText(config.leftTitle, notation)}
            </h4>
            <div
              className="font-math text-base font-bold leading-7 tracking-wider text-emerald-300 tabular-nums sm:text-xl"
              dir="ltr"
            >
              {formatMathText(config.getLeftReadout(selectedValue), notation)}
            </div>
            <div className="text-[11px] leading-4 text-slate-400">
              {formatMathText(config.leftSublabel, notation)}
            </div>
          </div>

          <div className="flex min-h-[44px] sm:min-h-[48px] items-center justify-center rounded-lg border border-slate-700/70 bg-slate-950/50 px-2 py-1.5 text-center text-[11px] font-semibold leading-snug text-sky-200 sm:px-3 sm:text-xs">
            {formatMathText(config.getLeftBreakdown(selectedValue), notation)}
          </div>
        </div>
      </div>

      {/* Bottom Disclaimer Note */}
      <p className="border-t border-slate-800 pt-2 text-[11px] leading-relaxed text-slate-400 sm:text-xs">
        {formatMathText(config.disclaimer, notation)}
      </p>
    </div>
  );
}
