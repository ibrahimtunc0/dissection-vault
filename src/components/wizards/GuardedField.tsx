import React from 'react';
import { AlertTriangle } from 'lucide-react';
import {
  detectJokerAdjectives,
  JOKER_GUARDRAIL_MESSAGE,
} from '../../utils/jokerLinter';

interface GuardedFieldProps {
  id: string;
  label: string;
  prompt?: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  rows?: number;
  multiline?: boolean;
  enableJokerLinter?: boolean;
}

export const GuardedField: React.FC<GuardedFieldProps> = ({
  id,
  label,
  prompt,
  value,
  onChange,
  placeholder,
  rows = 4,
  multiline = true,
  enableJokerLinter = true,
}) => {
  const violations = enableJokerLinter ? detectJokerAdjectives(value) : [];
  const hasViolation = violations.length > 0;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-semibold tracking-wide text-ink">
        {label}
      </label>
      {prompt && (
        <p className="text-xs text-ash leading-relaxed">{prompt}</p>
      )}

      {multiline ? (
        <textarea
          id={id}
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full editorial-input px-3 py-2.5 text-sm leading-relaxed ${
            hasViolation ? 'border-vermilion focus:border-vermilion' : ''
          }`}
        />
      ) : (
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full editorial-input px-3 py-2 text-sm ${
            hasViolation ? 'border-vermilion focus:border-vermilion' : ''
          }`}
        />
      )}

      {hasViolation && (
        <div
          role="alert"
          data-testid={`joker-alert-${id}`}
          className="border border-vermilion bg-vermilion/10 px-3 py-2 text-xs space-y-1"
        >
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-vermilion font-medium">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>YASAKLI JOKER SIFAT:</span>
            {violations.map((v) => (
              <span
                key={v.canonical}
                className="px-1.5 py-0.5 bg-vermilion text-white font-mono text-[10px]"
              >
                {v.matchedWord} ({v.canonical})
              </span>
            ))}
          </div>
          <p className="text-ink/90 leading-snug">{JOKER_GUARDRAIL_MESSAGE}</p>
        </div>
      )}
    </div>
  );
};
