import { useId } from 'react';
import type { LessonData, NotationMode } from '../types';
import { formatMathText } from '../utils/notation';

type ChalkColor = 'yellow' | 'green' | 'sky' | 'olive';

const CHALK_STYLES: Record<
  ChalkColor,
  { stroke: string; fill: string; text: string }
> = {
  yellow: {
    stroke: '#FDE047',
    fill: 'rgba(253, 224, 71, 0.09)',
    text: 'text-yellow-200',
  },
  green: {
    stroke: '#86EFAC',
    fill: 'rgba(134, 239, 172, 0.09)',
    text: 'text-emerald-200',
  },
  olive: {
    stroke: '#BEF264',
    fill: 'rgba(190, 242, 100, 0.09)',
    text: 'text-lime-200',
  },
  sky: {
    stroke: '#F9A8D4',
    fill: 'rgba(249, 168, 212, 0.09)',
    text: 'text-pink-200',
  },
};

function ChalkBadge({
  label,
  sublabel,
  color,
}: {
  label: string;
  sublabel?: string;
  color: ChalkColor;
}) {
  const palette = CHALK_STYLES[color];
  return (
    <div className="relative mx-auto flex w-full max-w-[114px] flex-col items-center justify-center px-2 py-2 text-center">
      <svg
        viewBox="0 0 140 62"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_0_3px_rgba(255,255,255,0.18)]"
      >
        <path
          d="M19,12 C32,5 52,11 71,6 C91,3 111,8 124,14 C135,20 137,33 130,43 C123,53 103,56 84,53 C64,57 40,54 22,51 C9,49 4,38 7,26 C9,18 13,14 19,12 Z"
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth="2.2"
          strokeOpacity="0.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="7 1.4 2.5 1.1"
        />
        <path
          d="M23,15 C38,9 58,13 74,10 C92,8 110,11 120,17 C129,22 130,33 124,41 C118,49 99,51 82,49 C64,51 41,49 25,47 C13,45 9,36 11,27 C12,20 16,17 23,15 Z"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="1.05"
          strokeOpacity="0.42"
          strokeLinecap="round"
          strokeDasharray="3.5 2.5"
        />
      </svg>
      <span
        className={`relative z-10 text-[11px] font-bold leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] sm:text-xs ${palette.text}`}
      >
        {label}
      </span>
      {sublabel && (
        <span
          className={`relative z-10 mt-0.5 whitespace-nowrap text-[8.5px] font-medium leading-tight opacity-90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] sm:text-[10.5px] ${palette.text}`}
        >
          {sublabel}
        </span>
      )}
    </div>
  );
}

/**
 * Extracts up to 4 ultra-short 1–3 word concept tags from a lesson's subtitle.
 * Never returns long sentences or paragraphs.
 */
function extractShortConceptTags(subtitle: string): string[] {
  const clean = subtitle.replace(/\s*\([^)]*\)/g, '').trim();
  const commaParts = clean
    .split(/[،,]/)
    .map((s) => s.trim())
    .filter(Boolean);
  const parts: string[] = [];

  for (const chunk of commaParts) {
    const words = chunk.split(/\s+/).filter(Boolean);
    if (words.length <= 3) {
      parts.push(chunk.replace(/^وأ/, 'أ').replace(/^وال/, 'ال'));
    } else {
      const subParts = chunk
        .split(/\s+و(?=\S{2,})/)
        .map((s) => s.trim())
        .filter(Boolean);
      for (const sp of subParts) {
        parts.push(sp);
      }
    }
  }

  const trailingPrepositions = new Set(['في', 'من', 'إلى', 'عن', 'على']);
  const tags: string[] = [];
  for (const p of parts) {
    const words = p.split(/\s+/).filter(Boolean).slice(0, 3);
    while (words.length > 1 && trailingPrepositions.has(words[words.length - 1])) {
      words.pop();
    }
    const short = words.join(' ');
    if (short && !tags.includes(short)) tags.push(short);
    if (tags.length >= 4) break;
  }
  return tags;
}

/**
 * Renders a symbolic math formula or mixed label+formula segment cleanly in RTL
 * without flipping mathematical operators or parentheses.
 */
function ChalkFormula({ expr, notation }: { expr: string; notation: NotationMode }) {
  const formatted = formatMathText(expr.trim(), notation);
  const hasArabic = /[\u0600-\u06FF]/.test(formatted);

  if (!hasArabic) {
    return (
      <span dir="ltr" className="inline-block font-math tabular-nums tracking-wide">
        {formatted}
      </span>
    );
  }

  return (
    <span dir="rtl" className="inline-flex flex-wrap items-center justify-center gap-1 font-math tabular-nums">
      {formatted}
    </span>
  );
}

interface ExplorationChalkboardProps {
  lesson: LessonData;
  notation: NotationMode;
}

export function ExplorationChalkboard({ lesson, notation }: ExplorationChalkboardProps) {
  const grainId = useId().replace(/:/g, '');

  const isLesson1 = lesson.id === 1;

  return (
    <div
      className={`relative pb-1 ${isLesson1 ? '-mx-1.5 sm:-mx-3' : '-mx-1 sm:-mx-2'}`}
      dir="rtl"
      aria-label={`سبورة خلاصة الاستكشاف للدرس: ${lesson.scientificTitle}`}
    >
      {/* Thick Rustic Wooden Frame */}
      <div className="wooden-chalkboard-frame relative rounded-[7px] border border-[#3a1a06] p-2.5 sm:p-3.5">
        {/* 45-degree Mitered Wooden Corner Seams */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <line x1="0" y1="0" x2="3.2" y2="5.5" stroke="rgba(30,12,2,0.55)" strokeWidth="0.45" />
          <line x1="100" y1="0" x2="96.8" y2="5.5" stroke="rgba(30,12,2,0.55)" strokeWidth="0.45" />
          <line x1="0" y1="100" x2="3.2" y2="94.5" stroke="rgba(30,12,2,0.55)" strokeWidth="0.45" />
          <line x1="100" y1="100" x2="96.8" y2="94.5" stroke="rgba(30,12,2,0.55)" strokeWidth="0.45" />
        </svg>

        {/* Inner Wooden Molding Lip */}
        <div className="rounded-[4px] border-2 border-[#3b1c07]/90 bg-[#2a1305] p-[2px] shadow-[inset_0_1px_2px_rgba(255,220,175,0.22)]">
          {/* Matte Dark Slate Surface */}
          <div className="chalkboard-surface relative overflow-hidden rounded-[2px] text-white">
            {/* Mineral Slate Noise & Faint Chalk-Dust Grain */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-[0.22] mix-blend-screen"
            >
              <filter id={`slate-${grainId}`}>
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.82"
                  numOctaves="3"
                  seed="11"
                  stitchTiles="stitch"
                />
                <feColorMatrix
                  type="matrix"
                  values="0 0 0 0 0.90  0 0 0 0 0.94  0 0 0 0 0.97  0 0 0 0.45 0"
                />
              </filter>
              <rect width="100%" height="100%" filter={`url(#slate-${grainId})`} />
            </svg>

            {/* Subtle Hand-Drawn Chalk Border Around Slate Edge */}
            <svg
              aria-hidden="true"
              viewBox="0 0 400 200"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-1.5 z-0 h-[calc(100%-12px)] w-[calc(100%-12px)]"
            >
              <path
                d="M4,4 Q120,2 210,4 T396,3 L397,196 Q240,198 150,196 T4,197 Z"
                fill="none"
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="1.1"
                strokeLinecap="round"
                strokeDasharray="11 4 4 3"
              />
            </svg>

            <div className="relative z-10">
              {isLesson1 ? (
                <Lesson1ExplorationRows lesson={lesson} notation={notation} />
              ) : (
                <GeneralExplorationRows lesson={lesson} notation={notation} />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Protruding Wooden Chalk Tray Ledge + Chalk Sticks + Felt Eraser */}
      <div className="chalk-tray relative -mx-1 flex h-5 items-center justify-between rounded-b-[6px] border-x border-b border-[#3a1a06] px-4 sm:-mx-1.5 sm:px-7">
        {/* Colored Chalk Sticks */}
        <div className="flex items-center gap-2.5 sm:gap-4">
          <span
            className="h-1.5 w-7 -rotate-1 rounded-full border-b border-slate-400/60 bg-slate-100/95 shadow-xs"
            aria-hidden="true"
          />
          <span
            className="h-1.5 w-5 rotate-2 rounded-full border-b border-amber-600/60 bg-yellow-200/95 shadow-xs"
            aria-hidden="true"
          />
          <span
            className="h-1.5 w-6 -rotate-1 rounded-full border-b border-rose-500/55 bg-pink-300/95 shadow-xs"
            aria-hidden="true"
          />
          <span
            className="h-1.5 w-6 rotate-1 rounded-full border-b border-sky-700/55 bg-sky-300/95 shadow-xs"
            aria-hidden="true"
          />
        </div>

        {/* Classic Wooden-Backed Felt Chalkboard Eraser */}
        <div
          aria-hidden="true"
          className="flex h-3 w-11 flex-col overflow-hidden rounded-[2px] border border-[#2f1606] shadow-sm sm:w-13"
        >
          <div className="h-1.5 w-full bg-gradient-to-b from-[#9e6232] to-[#6f3f1a]" />
          <div className="h-1.5 w-full bg-gradient-to-b from-slate-400 to-slate-600" />
        </div>
      </div>
    </div>
  );
}

function ChalkRow({
  badgeLabel,
  badgeSublabel,
  color,
  isLast = false,
  stackOnMobile = false,
  spacious = false,
  children,
}: {
  badgeLabel: string;
  badgeSublabel?: string;
  color: ChalkColor;
  isLast?: boolean;
  stackOnMobile?: boolean;
  spacious?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`relative flex ${
        stackOnMobile ? 'flex-col sm:flex-row sm:items-stretch' : 'items-stretch'
      } ${spacious ? 'min-h-[72px] sm:min-h-[90px]' : ''}`}
    >
      {/* Right Hand-Drawn Chalk Badge Column */}
      <div
        className={`relative flex shrink-0 items-center justify-center ${
          stackOnMobile
            ? 'w-full px-2.5 pt-2.5 pb-0.5 sm:w-[122px] sm:px-2.5 sm:py-4'
            : spacious
              ? 'w-[84px] px-1.5 py-4 sm:w-[126px] sm:px-2.5 sm:py-5'
              : 'w-[82px] px-1.5 py-3.5 sm:w-[122px] sm:px-2.5 sm:py-4.5'
        }`}
      >
        <ChalkBadge label={badgeLabel} sublabel={badgeSublabel} color={color} />
        {/* Hand-Drawn Vertical Chalk Line */}
        <svg
          viewBox="0 0 6 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-1.5 left-0 h-[calc(100%-12px)] w-1.5 ${
            stackOnMobile ? 'hidden sm:block' : ''
          }`}
        >
          <path
            d="M3,2 Q4.3,30 2.5,56 T3.4,98"
            fill="none"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="1.45"
            strokeLinecap="round"
            strokeDasharray="6 2.5 2 1.8"
          />
        </svg>
      </div>

      {/* Main Chalkboard Content Column */}
      <div
        className={`flex min-w-0 flex-1 items-center justify-center drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)] ${
          stackOnMobile
            ? 'px-2.5 pb-3.5 pt-1.5 sm:px-5 sm:py-4.5'
            : spacious
              ? 'px-3 py-4 sm:px-6 sm:py-5'
              : 'px-2.5 py-3.5 sm:px-5 sm:py-4.5'
        }`}
      >
        {children}
      </div>

      {/* Hand-Drawn Horizontal Chalk Line */}
      {!isLast && (
        <svg
          viewBox="0 0 400 6"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 bottom-0 h-1.5 w-[calc(100%-24px)]"
        >
          <path
            d="M2,3 Q115,1.6 210,3.3 T398,2.7"
            fill="none"
            stroke="rgba(255,255,255,0.26)"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeDasharray="9 3 4 2"
          />
        </svg>
      )}
    </div>
  );
}

function DigitSlotBox({
  digits,
  highlightZero = false,
  notation,
}: {
  digits: string[];
  highlightZero?: boolean;
  notation: NotationMode;
}) {
  return (
    <span className="inline-flex items-center gap-0.5 font-math text-xs font-bold tabular-nums sm:text-sm" dir="ltr">
      {digits.map((d, idx) => {
        const isZero = highlightZero && d === '0';
        return (
          <span
            key={idx}
            className={`inline-flex h-6 min-w-[20px] items-center justify-center rounded border px-1 sm:h-6.5 sm:min-w-[22px] ${
              isZero
                ? 'border-dashed border-sky-300/80 bg-sky-400/20 text-sky-200'
                : 'border-white/35 bg-white/10 text-slate-100'
            }`}
          >
            {formatMathText(d, notation)}
          </span>
        );
      })}
    </span>
  );
}

/**
 * Lesson 1 Exploration Chalkboard:
 * Derived strictly from Lesson 1's `discoveryJourney` ("الرحلة من الواقع إلى الاكتشاف"):
 * - Top: "الأعداد (النظام العشري)" with digits right-to-left "٠ ١ ٢ ٣ ٤ ٥ ٦ ٧ ٨ ٩"
 * - Middle: "القيمة المكانية" in ONE horizontal row RTL (آحاد، عشرات، مئات، ألوف)
 *   with 5 unit cubes (٥) and 5 ten-rods (٥٠) matching their displayed values
 * - Bottom: "القاعدة المكتشفة" with purely symbolic visual digit boxes (position & zero "٠")
 *   without comparison, rounding, or unlearned arithmetic operators
 */
function Lesson1ExplorationRows({
  lesson,
  notation,
}: {
  lesson: LessonData;
  notation: NotationMode;
}) {
  const discoverySource = lesson.discoveryJourney.discoveryMoment;
  const sampleDigit = /الرقم\s+(\d)/.exec(discoverySource)?.[1] ?? '5';
  const zeroMatch = /الصفر\s+في\s+(\d+)\s+يحفظ[^،.]+?(\d+)\s+أو\s+(\d[\d,]*)/.exec(discoverySource);
  const twoDigitDigits = (zeroMatch?.[2] ?? '25').replace(/,/g, '').split('');
  const threeDigitDigits = (zeroMatch?.[1] ?? '205').replace(/,/g, '').split('');
  const fourDigitDigits = (zeroMatch?.[3] ?? '2005').replace(/,/g, '').split('');

  const arabicIndicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

  return (
    <div>
      {/* Row 1: Decimal Digits right-to-left: ٠ ١ ٢ ٣ ٤ ٥ ٦ ٧ ٨ ٩ */}
      <ChalkRow badgeLabel="الأعداد" badgeSublabel="(النظام العشري)" color="olive" spacious>
        <div
          className="grid w-full grid-cols-10 gap-0.5 text-center font-math text-base font-bold drop-shadow-[0_0_4px_rgba(255,255,255,0.28)] tabular-nums sm:gap-1.5 sm:text-2xl"
          dir="rtl"
          aria-label="٠ ١ ٢ ٣ ٤ ٥ ٦ ٧ ٨ ٩"
        >
          {arabicIndicDigits.map((digit) => (
            <span
              key={digit}
              className={
                digit === '٠'
                  ? 'text-sky-200 underline decoration-sky-300/70 decoration-dashed underline-offset-4'
                  : 'text-slate-100'
              }
            >
              {digit}
            </span>
          ))}
        </div>
      </ChalkRow>

      {/* Row 2: Place Value in ONE Horizontal Row RTL (آحاد → عشرات → مئات → ألوف) */}
      <ChalkRow badgeLabel="القيمة" badgeSublabel="المكانية" color="green" spacious>
        <div className="w-full overflow-x-auto">
          <div
            className="grid min-w-[248px] grid-cols-4 divide-x divide-dashed divide-white/25 text-center"
            dir="rtl"
          >
            {/* 1. آحاد (Ones) - 5 Lavender/Purple Chalk Unit Cubes */}
            <div className="flex flex-col items-center justify-start px-1 py-1 sm:px-2 sm:py-1.5">
              <svg
                viewBox="0 0 60 40"
                className="h-9 w-13 drop-shadow-[0_0_2px_rgba(216,180,254,0.35)] sm:h-11 sm:w-16"
                fill="none"
                aria-hidden="true"
              >
                {[
                  { x: 6, y: 4 },
                  { x: 23, y: 4 },
                  { x: 40, y: 4 },
                  { x: 14, y: 21 },
                  { x: 32, y: 21 },
                ].map((pos, idx) => (
                  <g key={idx} stroke="#D8B4FE" strokeWidth="1.3" strokeLinejoin="round">
                    <rect x={pos.x} y={pos.y + 3} width="9" height="9" fill="rgba(216,180,254,0.16)" />
                    <polygon
                      points={`${pos.x},${pos.y + 3} ${pos.x + 4},${pos.y} ${pos.x + 13},${pos.y} ${pos.x + 9},${pos.y + 3}`}
                      fill="rgba(216,180,254,0.24)"
                    />
                    <polygon
                      points={`${pos.x + 9},${pos.y + 3} ${pos.x + 13},${pos.y} ${pos.x + 13},${pos.y + 9} ${pos.x + 9},${pos.y + 12}`}
                      fill="rgba(216,180,254,0.1)"
                    />
                  </g>
                ))}
              </svg>
              <span className="mt-1.5 whitespace-nowrap text-[11px] font-bold text-violet-200 sm:text-xs">آحاد</span>
              <span className="whitespace-nowrap font-math text-[10px] font-semibold text-violet-200/90 tabular-nums sm:text-xs">
                {formatMathText(`قيمته: ${sampleDigit}`, notation)}
              </span>
            </div>

            {/* 2. عشرات (Tens) - 5 Warm Orange Chalk Ten-Rods (5 × 10 = 50) */}
            <div className="flex flex-col items-center justify-start px-1 py-1 sm:px-2 sm:py-1.5">
              <svg
                viewBox="0 0 64 40"
                className="h-9 w-13 drop-shadow-[0_0_2px_rgba(253,186,116,0.35)] sm:h-11 sm:w-16"
                fill="none"
                aria-hidden="true"
              >
                {[6, 17, 28, 39, 50].map((x) => (
                  <g key={x} stroke="#FDBA74" strokeWidth="1.25" strokeLinejoin="round">
                    <rect x={x} y="4" width="6" height="32" rx="0.8" fill="rgba(253,186,116,0.16)" />
                    {[7.2, 10.4, 13.6, 16.8, 20, 23.2, 26.4, 29.6, 32.8].map((y) => (
                      <line key={y} x1={x} y1={y} x2={x + 6} y2={y} strokeOpacity="0.72" strokeWidth="0.8" />
                    ))}
                  </g>
                ))}
              </svg>
              <span className="mt-1.5 whitespace-nowrap text-[11px] font-bold text-orange-200 sm:text-xs">عشرات</span>
              <span className="whitespace-nowrap font-math text-[10px] font-semibold text-orange-200/90 tabular-nums sm:text-xs">
                {formatMathText(`قيمته: ${sampleDigit}0`, notation)}
              </span>
            </div>

            {/* 3. مئات (Hundreds) - Soft Green Chalk Hundred-Grid */}
            <div className="flex flex-col items-center justify-start px-1 py-1 sm:px-2 sm:py-1.5">
              <svg
                viewBox="0 0 60 40"
                className="h-9 w-13 drop-shadow-[0_0_2px_rgba(134,239,172,0.35)] sm:h-11 sm:w-16"
                fill="none"
                aria-hidden="true"
              >
                <rect x="14" y="4" width="32" height="32" rx="1" fill="rgba(134,239,172,0.14)" stroke="#86EFAC" strokeWidth="1.45" />
                {[20.4, 26.8, 33.2, 39.6].map((xPos, i) => {
                  const yPos = 10.4 + i * 6.4;
                  return (
                    <g key={xPos} stroke="#86EFAC" strokeOpacity="0.68" strokeWidth="0.85">
                      <line x1={xPos} y1="4" x2={xPos} y2="36" />
                      <line x1="14" y1={yPos} x2="46" y2={yPos} />
                    </g>
                  );
                })}
              </svg>
              <span className="mt-1.5 whitespace-nowrap text-[11px] font-bold text-emerald-200 sm:text-xs">مئات</span>
              <span className="whitespace-nowrap font-math text-[10px] font-semibold text-emerald-200/90 tabular-nums sm:text-xs">
                {formatMathText(`قيمته: ${sampleDigit}00`, notation)}
              </span>
            </div>

            {/* 4. ألوف (Thousands) - Sky Blue Chalk Thousand-Cube */}
            <div className="flex flex-col items-center justify-start px-1 py-1 sm:px-2 sm:py-1.5">
              <svg
                viewBox="0 0 60 40"
                className="h-9 w-13 drop-shadow-[0_0_2px_rgba(125,211,252,0.35)] sm:h-11 sm:w-16"
                fill="none"
                aria-hidden="true"
              >
                <polygon points="12,12 36,12 36,36 12,36" fill="rgba(125,211,252,0.14)" stroke="#7DD3FC" strokeWidth="1.45" strokeLinejoin="round" />
                <polygon points="12,12 22,4 46,4 36,12" fill="rgba(125,211,252,0.22)" stroke="#7DD3FC" strokeWidth="1.45" strokeLinejoin="round" />
                <polygon points="36,12 46,4 46,28 36,36" fill="rgba(125,211,252,0.1)" stroke="#7DD3FC" strokeWidth="1.45" strokeLinejoin="round" />
                {[18, 24, 30].map((x) => (
                  <line key={x} x1={x} y1="12" x2={x} y2="36" stroke="#7DD3FC" strokeOpacity="0.58" strokeWidth="0.85" />
                ))}
                {[18, 24, 30].map((y) => (
                  <line key={y} x1="12" y1={y} x2="36" y2={y} stroke="#7DD3FC" strokeOpacity="0.58" strokeWidth="0.85" />
                ))}
              </svg>
              <span className="mt-1.5 whitespace-nowrap text-[11px] font-bold text-sky-200 sm:text-xs">ألوف</span>
              <span className="whitespace-nowrap font-math text-[10px] font-semibold text-sky-200/90 tabular-nums sm:text-xs">
                {formatMathText(`قيمته: ${sampleDigit},000`, notation)}
              </span>
            </div>
          </div>
        </div>
      </ChalkRow>

      {/* Row 3: Discovered Rule — Purely Visual Digit Boxes (Position + Zero Placeholder "٠") */}
      <ChalkRow badgeLabel="القاعدة" badgeSublabel="المكتشفة" color="olive" isLast spacious>
        <div className="flex w-full flex-col items-center justify-center gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3.5">
          {/* Zero Placeholder Visual Boxes derived from discoveryMoment: [2][5] · [2][0][5] · [2][0][0][5] */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-md border border-dashed border-sky-300/45 bg-sky-300/10 px-2.5 py-2 sm:px-3">
            <DigitSlotBox digits={twoDigitDigits} notation={notation} />
            <span className="text-xs font-bold text-white/45">·</span>
            <DigitSlotBox digits={threeDigitDigits} highlightZero notation={notation} />
            <span className="text-xs font-bold text-white/45">·</span>
            <DigitSlotBox digits={fourDigitDigits} highlightZero notation={notation} />
            <span className="whitespace-nowrap text-[10.5px] font-bold text-sky-200 sm:text-xs">
              {formatMathText('0 يحفظ الخانة الفارغة', notation)}
            </span>
          </div>

          {/* Position Shifts Value Visual Boxes */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-md border border-dashed border-lime-200/40 bg-lime-200/10 px-2.5 py-2 sm:px-3">
            <span className="inline-flex items-center gap-1">
              <DigitSlotBox digits={[sampleDigit]} notation={notation} />
              <span className="text-[10.5px] font-bold text-violet-200 sm:text-xs">آحاد</span>
            </span>
            <span className="text-white/35">·</span>
            <span className="inline-flex items-center gap-1">
              <DigitSlotBox digits={[sampleDigit, '0']} highlightZero notation={notation} />
              <span className="text-[10.5px] font-bold text-orange-200 sm:text-xs">عشرات</span>
            </span>
            <span className="text-white/35">·</span>
            <span className="inline-flex items-center gap-1">
              <DigitSlotBox digits={[sampleDigit, '0', '0']} highlightZero notation={notation} />
              <span className="text-[10.5px] font-bold text-emerald-200 sm:text-xs">مئات</span>
            </span>
          </div>
        </div>
      </ChalkRow>
    </div>
  );
}

/**
 * Compact chalk SVG icon tailored to each lesson / mathematical unit.
 */
function ChalkLessonDiagram({ lesson, notation }: { lesson: LessonData; notation: NotationMode }) {
  if (lesson.id === 2) {
    return (
      <svg viewBox="0 0 88 38" className="h-8 w-20 shrink-0" fill="none" aria-hidden="true">
        <rect x="3" y="6" width="22" height="24" rx="3" stroke="#FDE047" strokeWidth="1.5" strokeDasharray="4 2" />
        <text x="14" y="22" textAnchor="middle" fill="#FEF08A" fontSize="12" fontWeight="700">( )</text>
        <path d="M29 18 H35" stroke="#CBD5E1" strokeWidth="1.3" strokeLinecap="round" />
        <rect x="36" y="6" width="22" height="24" rx="3" stroke="#86EFAC" strokeWidth="1.5" />
        <text x="47" y="22" textAnchor="middle" fill="#BBF7D0" fontSize="11" fontWeight="700">× ÷</text>
        <path d="M62 18 H68" stroke="#CBD5E1" strokeWidth="1.3" strokeLinecap="round" />
        <rect x="69" y="6" width="17" height="24" rx="3" stroke="#7DD3FC" strokeWidth="1.5" />
        <text x="77.5" y="22" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="700">+ −</text>
      </svg>
    );
  }

  if (lesson.id === 3) {
    return (
      <svg viewBox="0 0 82 38" className="h-8 w-20 shrink-0" fill="none" aria-hidden="true">
        {[0, 1, 2, 3].map((idx) => (
          <rect
            key={idx}
            x={4 + idx * 18}
            y="8"
            width="16"
            height="20"
            rx="1.5"
            fill={idx < 3 ? 'rgba(134,239,172,0.28)' : 'rgba(255,255,255,0.05)'}
            stroke="#86EFAC"
            strokeWidth="1.3"
          />
        ))}
      </svg>
    );
  }

  if (lesson.id === 4) {
    return (
      <svg viewBox="0 0 76 38" className="h-8 w-16 shrink-0" fill="none" aria-hidden="true">
        <rect x="5" y="14" width="22" height="16" rx="2" fill="rgba(253,224,71,0.16)" stroke="#FDE047" strokeWidth="1.4" />
        <rect x="31" y="6" width="22" height="24" rx="2" fill="rgba(125,211,252,0.16)" stroke="#7DD3FC" strokeWidth="1.4" />
        <text x="64" y="24" textAnchor="middle" fill="#F9A8D4" fontSize="15" fontWeight="700">%</text>
      </svg>
    );
  }

  if (lesson.id === 5) {
    return (
      <svg viewBox="0 0 96 38" className="h-8 w-22 shrink-0" fill="none" aria-hidden="true">
        <line x1="6" y1="18" x2="90" y2="18" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="24" cy="18" r="2.8" fill="#FDA4AF" />
        <circle cx="48" cy="18" r="3.4" fill="#7DD3FC" />
        <circle cx="72" cy="18" r="2.8" fill="#86EFAC" />
        <text x="24" y="32" textAnchor="middle" fill="#FDA4AF" fontSize="10" fontWeight="700">
          {formatMathText('-2', notation)}
        </text>
        <text x="48" y="32" textAnchor="middle" fill="#BAE6FD" fontSize="10" fontWeight="700">
          {formatMathText('0', notation)}
        </text>
        <text x="72" y="32" textAnchor="middle" fill="#86EFAC" fontSize="10" fontWeight="700">
          {formatMathText('+2', notation)}
        </text>
      </svg>
    );
  }

  if (lesson.id === 6) {
    return (
      <svg viewBox="0 0 82 38" className="h-8 w-20 shrink-0" fill="none" aria-hidden="true">
        <text x="16" y="27" fill="#FDE047" fontSize="17" fontWeight="700">
          {formatMathText('10', notation)}
        </text>
        <text x="36" y="15" fill="#7DD3FC" fontSize="11" fontWeight="700">
          {formatMathText('{n}', notation)}
        </text>
        <path d="M48 22 L53 28 L60 11 H76" stroke="#86EFAC" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <text x="68" y="26" textAnchor="middle" fill="#BBF7D0" fontSize="12" fontWeight="700">
          {formatMathText('{x}', notation)}
        </text>
      </svg>
    );
  }

  if (lesson.id === 7) {
    return (
      <svg viewBox="0 0 84 38" className="h-8 w-20 shrink-0" fill="none" aria-hidden="true">
        <polygon points="8,31 38,31 8,8" fill="rgba(134,239,172,0.14)" stroke="#86EFAC" strokeWidth="1.5" strokeLinejoin="round" />
        <rect x="8" y="25" width="6" height="6" stroke="#86EFAC" strokeWidth="1" />
        <circle cx="62" cy="19" r="12" fill="rgba(125,211,252,0.12)" stroke="#7DD3FC" strokeWidth="1.5" />
        <line x1="62" y1="19" x2="74" y2="19" stroke="#FDE047" strokeWidth="1.3" />
      </svg>
    );
  }

  if (lesson.unitId === 2) {
    return (
      <svg viewBox="0 0 76 38" className="h-8 w-16 shrink-0" fill="none" aria-hidden="true">
        <line x1="12" y1="14" x2="64" y2="14" stroke="#FDE047" strokeWidth="1.6" strokeLinecap="round" />
        <polygon points="38,14 33,31 43,31" stroke="#CBD5E1" strokeWidth="1.4" fill="rgba(255,255,255,0.08)" />
        <rect x="12" y="6" width="12" height="8" rx="1.5" stroke="#86EFAC" strokeWidth="1.3" />
        <rect x="52" y="6" width="12" height="8" rx="1.5" stroke="#7DD3FC" strokeWidth="1.3" />
      </svg>
    );
  }

  if (lesson.unitId === 3 || lesson.unitId === 4) {
    return (
      <svg viewBox="0 0 76 38" className="h-8 w-16 shrink-0" fill="none" aria-hidden="true">
        <line x1="10" y1="31" x2="68" y2="31" stroke="#94A3B8" strokeWidth="1.2" />
        <line x1="38" y1="5" x2="38" y2="34" stroke="#94A3B8" strokeWidth="1.2" />
        <path
          d={lesson.id >= 17 ? 'M16 10 Q38 36 60 10' : 'M14 29 L62 8'}
          stroke="#86EFAC"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (lesson.unitId === 5) {
    return (
      <svg viewBox="0 0 78 38" className="h-8 w-18 shrink-0" fill="none" aria-hidden="true">
        <circle cx="22" cy="19" r="12" stroke="#7DD3FC" strokeWidth="1.4" fill="rgba(125,211,252,0.1)" />
        <path d="M40 20 Q48 8 56 20 T72 20" stroke="#FDE047" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }

  // Unit 6 (Calculus): tangent curve + shaded integral slice
  return (
    <svg viewBox="0 0 78 38" className="h-8 w-18 shrink-0" fill="none" aria-hidden="true">
      <line x1="8" y1="32" x2="70" y2="32" stroke="#94A3B8" strokeWidth="1.2" />
      <path d="M12 29 Q36 27 64 7 L64 32 L12 32 Z" fill="rgba(134,239,172,0.16)" />
      <path d="M12 29 Q36 27 64 7" stroke="#86EFAC" strokeWidth="1.7" strokeLinecap="round" />
      <line x1="28" y1="29" x2="62" y2="10" stroke="#FDE047" strokeWidth="1.3" strokeDasharray="3 2" />
    </svg>
  );
}

/**
 * Symbol-first, zero-long-paragraph Exploration Chalkboard for Lessons 2–34:
 * - Row 1: Core symbols from `symbolGlossary` + visual chalk diagram
 * - Row 2: Symbolic rules/equations from `dryLaw`
 * - Row 3: Ultra-short 1–3 word concept tags from `drySubtitle`
 */
function GeneralExplorationRows({
  lesson,
  notation,
}: {
  lesson: LessonData;
  notation: NotationMode;
}) {
  const formulaParts = lesson.dryLaw
    .split('|')
    .map((p) => p.trim())
    .filter(Boolean)
    .slice(0, 3);

  const conceptTags = extractShortConceptTags(lesson.drySubtitle);

  return (
    <div>
      {/* Row 1: Core Symbols + Chalk Visual Diagram */}
      <ChalkRow badgeLabel="الرموز" badgeSublabel="الأساسية" color="yellow" stackOnMobile>
        <div className="flex w-full flex-wrap items-center justify-center gap-2 sm:gap-3">
          <ChalkLessonDiagram lesson={lesson} notation={notation} />
          {lesson.symbolGlossary.map((item, idx) => (
            <div
              key={idx}
              className="inline-flex items-center rounded-md border border-dashed border-yellow-200/45 bg-yellow-200/10 px-2.5 py-1 text-xs font-bold text-yellow-100 sm:text-sm"
            >
              <ChalkFormula expr={item.symbol} notation={notation} />
            </div>
          ))}
        </div>
      </ChalkRow>

      {/* Row 2: Symbolic Rules / Equations */}
      <ChalkRow badgeLabel="القانون" badgeSublabel="الرمزي" color="green" stackOnMobile>
        <div className="flex w-full flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          {formulaParts.map((part, idx) => (
            <div
              key={idx}
              className="rounded-md border border-emerald-200/35 bg-emerald-300/10 px-3 py-1.5 text-center text-xs font-bold text-emerald-100 sm:text-sm"
            >
              <ChalkFormula expr={part} notation={notation} />
            </div>
          ))}
        </div>
      </ChalkRow>

      {/* Row 3: Ultra-Short 1–3 Word Concept Tags */}
      <ChalkRow badgeLabel="المحاور" badgeSublabel="الرئيسية" color="sky" isLast stackOnMobile>
        <div className="flex w-full flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          {conceptTags.map((tag, idx) => (
            <span
              key={idx}
              className="inline-flex items-center rounded-md border border-dashed border-pink-200/45 bg-pink-200/10 px-2.5 py-1 text-[11px] font-bold text-pink-100 sm:text-xs"
            >
              {formatMathText(tag, notation)}
            </span>
          ))}
        </div>
      </ChalkRow>
    </div>
  );
}
