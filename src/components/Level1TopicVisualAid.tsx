import type { NotationMode } from '../types';
import type { VisualAidKind } from '../data/level1ConceptsData';
import { formatMathText } from '../utils/notation';

export function Level1TopicVisualAid({
  kind,
  notation,
}: {
  kind: VisualAidKind;
  notation: NotationMode;
}) {
  if (kind === 'ops-meaning') {
    return (
      <div className="rounded-lg border border-blue-200/80 bg-blue-50/45 p-2">
        <svg viewBox="0 0 360 112" className="w-full h-auto max-h-[124px]" role="img" aria-label="العمليات الحسابية الأربع">
          {[
            { x: 12, title: 'الجمع (+)', sub: '5 + 3 = 8', c: '#0284c7', bg: '#e0f2fe' },
            { x: 99, title: 'الطرح (−)', sub: '8 − 3 = 5', c: '#d97706', bg: '#fef3c7' },
            { x: 186, title: 'الضرب (×)', sub: '3 × 4 = 12', c: '#7c3aed', bg: '#f3e8ff' },
            { x: 273, title: 'القسمة (÷)', sub: '12 ÷ 3 = 4', c: '#059669', bg: '#d1fae5' },
          ].map((b) => (
            <g key={b.title}>
              <rect x={b.x} y="14" width="76" height="82" rx="9" fill={b.bg} stroke={b.c} strokeWidth="1.5" />
              <text x={b.x + 38} y="44" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={b.c}>
                {formatMathText(b.title, notation)}
              </text>
              <text x={b.x + 38} y="72" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a" direction="ltr">
                {formatMathText(b.sub, notation)}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (kind === 'inverse-ops') {
    return (
      <div className="rounded-lg border border-violet-200/80 bg-violet-50/45 p-2" dir="ltr">
        <svg viewBox="0 0 360 108" className="w-full h-auto max-h-[118px]" role="img" aria-label="العمليات العكسية">
          <rect x="28" y="34" width="76" height="40" rx="8" fill="#ffffff" stroke="#7c3aed" strokeWidth="1.6" />
          <text x="66" y="59" textAnchor="middle" fontSize="14" fontWeight="800" fill="#4c1d95">
            {formatMathText('5', notation)}
          </text>
          <rect x="256" y="34" width="76" height="40" rx="8" fill="#f3e8ff" stroke="#7c3aed" strokeWidth="1.6" />
          <text x="294" y="59" textAnchor="middle" fontSize="14" fontWeight="800" fill="#4c1d95">
            {formatMathText('20', notation)}
          </text>
          <path d="M 108 38 Q 180 12 250 38" fill="none" stroke="#059669" strokeWidth="2" />
          <text x="180" y="21" textAnchor="middle" fontSize="11" fontWeight="700" fill="#047857">
            {formatMathText('× 4', notation)}
          </text>
          <path d="M 250 70 Q 180 96 108 70" fill="none" stroke="#d97706" strokeWidth="2" />
          <text x="180" y="96" textAnchor="middle" fontSize="11" fontWeight="700" fill="#b45309">
            {formatMathText('÷ 4 (عكسية)', notation)}
          </text>
        </svg>
      </div>
    );
  }

  if (kind === 'ops-properties') {
    return (
      <div className="rounded-lg border border-amber-200/80 bg-amber-50/45 p-2" dir="ltr">
        <svg viewBox="0 0 360 106" className="w-full h-auto max-h-[118px]" role="img" aria-label="خاصية التوزيع">
          <rect x="16" y="20" width="96" height="64" rx="9" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
          <text x="64" y="57" textAnchor="middle" fontSize="14" fontWeight="800" fill="#78350f">
            {formatMathText('3 × (10 + 2)', notation)}
          </text>
          <text x="130" y="58" textAnchor="middle" fontSize="16" fontWeight="800" fill="#b45309">
            =
          </text>
          <rect x="148" y="20" width="90" height="64" rx="9" fill="#ffffff" stroke="#0284c7" strokeWidth="1.5" />
          <text x="193" y="49" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0369a1">
            {formatMathText('3 × 10', notation)}
          </text>
          <text x="193" y="69" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
            {formatMathText('30', notation)}
          </text>
          <text x="250" y="57" textAnchor="middle" fontSize="15" fontWeight="800" fill="#b45309">
            +
          </text>
          <rect x="262" y="20" width="84" height="64" rx="9" fill="#ffffff" stroke="#059669" strokeWidth="1.5" />
          <text x="304" y="49" textAnchor="middle" fontSize="12" fontWeight="800" fill="#047857">
            {formatMathText('3 × 2', notation)}
          </text>
          <text x="304" y="69" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
            {formatMathText('6', notation)}
          </text>
        </svg>
      </div>
    );
  }

  if (kind === 'ops-order') {
    return (
      <div className="rounded-lg border border-sky-200/80 bg-sky-50/45 p-2">
        <svg viewBox="0 0 360 104" className="w-full h-auto max-h-[114px]" role="img" aria-label="هرم ترتيب العمليات">
          {[
            { x: 16, lbl: '١. الأقواس ()', c: '#7c3aed', bg: '#f3e8ff' },
            { x: 132, lbl: '٢. الضرب × والقسمة ÷', c: '#0284c7', bg: '#e0f2fe' },
            { x: 248, lbl: '٣. الجمع + والطرح −', c: '#059669', bg: '#d1fae5' },
          ].map((s) => (
            <g key={s.lbl}>
              <rect x={s.x} y="20" width="96" height="62" rx="9" fill={s.bg} stroke={s.c} strokeWidth="1.6" />
              <text x={s.x + 48} y="55" textAnchor="middle" fontSize="10.5" fontWeight="800" fill={s.c}>
                {formatMathText(s.lbl, notation)}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (kind === 'fraction-parts' || kind === 'fraction-equiv' || kind === 'fraction-ops' || kind === 'fraction-decimal') {
    const filled = kind === 'fraction-parts' ? 3 : kind === 'fraction-equiv' ? 2 : 3;
    const total = kind === 'fraction-equiv' ? 4 : 4;
    const label =
      kind === 'fraction-parts'
        ? 'البسط = 3 أجزاء مظللة من المقام = 4 (3/4)'
        : kind === 'fraction-equiv'
          ? '1/2 = 2/4 = 4/8 (المساحة نفسها، أجزاء أصغر)'
          : kind === 'fraction-ops'
            ? 'الجمع: توحيد المقام · الضرب: بسط × بسط · القسمة: × المقلوب'
            : '3/4 = 75/100 = 0.75 (الكسر والعشري متطابقان)';
    return (
      <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/45 p-2">
        <svg viewBox="0 0 360 108" className="w-full h-auto max-h-[118px]" role="img" aria-label={label}>
          {Array.from({ length: total }, (_, i) => (
            <rect
              key={i}
              x={36 + i * 72}
              y="18"
              width="66"
              height="44"
              rx="6"
              fill={i < filled ? '#10b981' : '#ffffff'}
              fillOpacity={i < filled ? 0.82 : 1}
              stroke="#047857"
              strokeWidth="1.6"
            />
          ))}
          <text x="180" y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill="#064e3b">
            {formatMathText(label, notation)}
          </text>
        </svg>
      </div>
    );
  }

  if (kind === 'ratio-pair' || kind === 'unit-rate' || kind === 'proportion-cross' || kind === 'percent-bar') {
    const caption =
      kind === 'ratio-pair'
        ? 'نسبة 2 : 3 تقارن مجموعتين معاً بنفس المعدل'
        : kind === 'unit-rate'
          ? 'معدل الوحدة: نقسم الكمية الكلية لنعرف نصيب الوحدة الواحدة (1)'
          : kind === 'proportion-cross'
            ? 'التناسب: ضرب تبادلي متكافئ {a}/{b} = {c}/{d} ← {a}×{d} = {b}×{c}'
            : 'النسبة المئوية: الجزء من 100 (75% = 75/100 = 0.75)';
    return (
      <div className="rounded-lg border border-amber-200/80 bg-amber-50/45 p-2" dir="ltr">
        <svg viewBox="0 0 360 104" className="w-full h-auto max-h-[114px]" role="img" aria-label={caption}>
          <rect x="24" y="20" width="312" height="32" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.4" />
          <rect x="24" y="20" width={kind === 'percent-bar' ? 234 : 180} height="32" rx="8" fill="#f59e0b" fillOpacity="0.82" />
          <text x="180" y="78" textAnchor="middle" direction="rtl" fontSize="10.5" fontWeight="700" fill="#78350f">
            {formatMathText(caption, notation)}
          </text>
        </svg>
      </div>
    );
  }

  if (kind === 'number-line-sign' || kind === 'sign-add-sub' || kind === 'sign-parens' || kind === 'number-sets') {
    if (kind === 'number-sets') {
      return (
        <div className="rounded-lg border border-indigo-200/80 bg-indigo-50/45 p-2" dir="ltr">
          <svg viewBox="0 0 360 118" className="w-full h-auto max-h-[128px]" role="img" aria-label="تدرج مجموعات الأعداد">
            <rect x="14" y="10" width="332" height="98" rx="12" fill="#e0e7ff" stroke="#4338ca" strokeWidth="1.4" />
            <text x="48" y="29" fontSize="10.5" fontWeight="800" fill="#312e81">R (الحقيقية)</text>
            <rect x="40" y="34" width="290" height="68" rx="10" fill="#ede9fe" stroke="#6d28d9" strokeWidth="1.3" />
            <text x="72" y="51" fontSize="10" fontWeight="800" fill="#4c1d95">Q (النسبية: 1/2, 0.75)</text>
            <rect x="74" y="57" width="236" height="39" rx="8" fill="#ffffff" stroke="#0284c7" strokeWidth="1.3" />
            <text x="192" y="81" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0c4a6e">
              {formatMathText('Z (الصحيحة: -3, 0, 5) ⊃ W (0, 1..) ⊃ N (1, 2..)', notation)}
            </text>
          </svg>
        </div>
      );
    }
    return (
      <div className="rounded-lg border border-sky-200/80 bg-sky-50/45 p-2" dir="ltr">
        <svg viewBox="0 0 360 108" className="w-full h-auto max-h-[118px]" role="img" aria-label="خط الأعداد الموجبة والسالبة">
          <line x1="24" y1="54" x2="336" y2="54" stroke="#334155" strokeWidth="2.2" />
          {[-4, -2, 0, 2, 4].map((v, i) => {
            const x = 44 + i * 68;
            return (
              <g key={v}>
                <line x1={x} y1="45" x2={x} y2="63" stroke={v === 0 ? '#0f172a' : v < 0 ? '#e11d48' : '#059669'} strokeWidth="2" />
                <text x={x} y="80" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={v < 0 ? '#be123c' : v === 0 ? '#0f172a' : '#047857'}>
                  {formatMathText(String(v), notation)}
                </text>
              </g>
            );
          })}
          <text x="180" y="28" textAnchor="middle" direction="rtl" fontSize="10.5" fontWeight="700" fill="#0c4a6e">
            {formatMathText(
              kind === 'sign-parens'
                ? '(-3)^2 = +9 مع الأقواس، أما -3^2 = -9 بدون أقواس!'
                : 'السالب يسار الصفر والموجب يمينه · طرح السالب يحركك يميناً (+)',
              notation
            )}
          </text>
        </svg>
      </div>
    );
  }

  if (
    kind === 'exponents-laws' ||
    kind === 'roots-meaning' ||
    kind === 'root-estimate' ||
    kind === 'rational-irrational' ||
    kind === 'sci-notation'
  ) {
    const topLabel =
      kind === 'exponents-laws'
        ? '2^3 × 2^2 = 2^5 = 32  ·  7^0 = 1  ·  3^(-2) = 1/9'
        : kind === 'roots-meaning'
          ? '√49 = 7  ·  ∛27 = 3  ·  8^(2/3) = (∛8)^2 = 4'
          : kind === 'root-estimate'
            ? '36 < 40 < 49  ←  6 < √40 < 7 (أقرب إلى 6)'
            : kind === 'rational-irrational'
              ? 'النسبي: √16 = 4, 0.25  |  غير النسبي: √2, √7, {pi}'
              : '300,000 = 3 × 10^5  ·  0.0004 = 4 × 10^(-4)';
    return (
      <div className="rounded-lg border border-purple-200/80 bg-purple-50/45 p-2" dir="ltr">
        <svg viewBox="0 0 360 96" className="w-full h-auto max-h-[106px]" role="img" aria-label={topLabel}>
          <rect x="16" y="16" width="328" height="64" rx="10" fill="#ffffff" stroke="#8b5cf6" strokeWidth="1.6" />
          <text x="180" y="54" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#4c1d95">
            {formatMathText(topLabel, notation)}
          </text>
        </svg>
      </div>
    );
  }

  if (kind === 'pythagoras-tri') {
    return (
      <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/45 p-2" dir="ltr">
        <svg viewBox="0 0 360 124" className="w-full h-auto max-h-[132px]" role="img" aria-label="مثلث فيثاغورس القائم">
          <polygon points="88,22 88,96 228,96" fill="#d1fae5" stroke="#047857" strokeWidth="2.2" />
          <rect x="88" y="84" width="12" height="12" fill="none" stroke="#047857" strokeWidth="1.6" />
          <text x="72" y="64" textAnchor="end" fontSize="12" fontWeight="800" fill="#065f46">
            {formatMathText('3', notation)}
          </text>
          <text x="158" y="114" textAnchor="middle" fontSize="12" fontWeight="800" fill="#065f46">
            {formatMathText('4', notation)}
          </text>
          <text x="172" y="54" textAnchor="start" fontSize="12" fontWeight="800" fill="#b45309">
            {formatMathText('5 (الوتر)', notation)}
          </text>
          <text x="275" y="72" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#064e3b">
            {formatMathText('3^2 + 4^2 = 5^2', notation)}
          </text>
        </svg>
      </div>
    );
  }

  // Remaining Lesson 7 geometry visual aids
  const geomText =
    kind === 'unit-convert'
      ? 'الطول: 1 م = 100 سم  |  المساحة: 1 م² = 10,000 سم²'
      : kind === 'perimeter-area-vol'
        ? 'المحيط (1D) · المساحة (2D) · الحجم = الطول × العرض × الارتفاع (3D)'
        : kind === 'angles-circle'
          ? 'مجموع زوايا المثلث 180°  |  محيط الدائرة 2{pi}{r} ومساحتها {pi}{r}^2'
          : 'المثلثات المتشابهة: تتساوى الزوايا وتُضرب الأضلاع في معامل واحد';
  return (
    <div className="rounded-lg border border-sky-200/80 bg-sky-50/45 p-2">
      <svg viewBox="0 0 360 96" className="w-full h-auto max-h-[106px]" role="img" aria-label={geomText}>
        <rect x="16" y="16" width="328" height="64" rx="10" fill="#ffffff" stroke="#0284c7" strokeWidth="1.6" />
        <text x="180" y="53" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#0c4a6e">
          {formatMathText(geomText, notation)}
        </text>
      </svg>
    </div>
  );
}
