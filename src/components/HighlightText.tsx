import React from 'react';

interface HighlightTextProps {
  text: string;
  terms: string[];
}

/**
 * Safely highlights matched substrings using pure React nodes (no innerHTML).
 * Escapes all regex metacharacters so special user inputs never crash rendering.
 */
export function HighlightText({ text, terms }: HighlightTextProps): React.ReactElement {
  const cleanTerms = Array.from(
    new Set(
      terms
        .map((t) => t.trim())
        .filter((t) => t.length >= 2)
    )
  ).sort((a, b) => b.length - a.length);

  if (cleanTerms.length === 0 || !text) {
    return <>{text}</>;
  }

  const escaped = cleanTerms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const pattern = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(pattern);

  return (
    <>
      {parts.map((part, idx) => {
        const isMatch = cleanTerms.some(
          (term) => part.toLowerCase() === term.toLowerCase()
        );
        return isMatch ? (
          <mark key={idx} className="hl-mark">
            {part}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        );
      })}
    </>
  );
}
