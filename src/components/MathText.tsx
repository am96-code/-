import { Fragment } from 'react';
import type { NotationMode } from '../types';
import { formatMathText } from '../utils/notation';

interface MathTextProps {
  text: string;
  notation: NotationMode;
  className?: string;
}

export function MathText({ text, notation, className = '' }: MathTextProps) {
  return <span className={className}>{formatMathText(text, notation)}</span>;
}

const MATH_TOKEN_SPLIT_REGEX = /(\u2066[^\u2069]+\u2069|[0-9٠-٩]+(?:[.,٫/][0-9٠-٩]+)*)/g;

/**
 * Renders Arabic prose containing inline numbers/digits with explicit LTR bidi isolation
 * and subtle horizontal clearance so digits (0/٠, 1/١, 2/٢, ...) never clip or crowd text.
 */
export function BidiMathText({ text, notation, className = '' }: MathTextProps) {
  const formatted = formatMathText(text, notation);
  const parts = formatted.split(MATH_TOKEN_SPLIT_REGEX);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (idx % 2 === 1) {
          const clean = part.replace(/[\u2066\u2069]/g, '');
          return (
            <bdi
              key={idx}
              dir="ltr"
              className="mx-[1.5px] inline-block px-[2px] font-math tabular-nums leading-snug"
            >
              {clean}
            </bdi>
          );
        }
        return <Fragment key={idx}>{part}</Fragment>;
      })}
    </span>
  );
}
