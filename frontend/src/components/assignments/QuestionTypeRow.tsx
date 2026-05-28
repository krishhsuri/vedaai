'use client';

import { ChevronDown, X, Minus, Plus } from 'lucide-react';
import { QuestionType } from '@/types';

const QUESTION_TYPE_OPTIONS = [
  'Multiple Choice Questions',
  'Short Questions',
  'Long Questions',
  'Diagram/Graph-Based Questions',
  'Numerical Problems',
  'Fill in the Blanks',
  'True/False Questions',
  'Match the Following',
  'Assertion & Reason',
  'Case-Based Questions',
];

interface QuestionTypeRowProps {
  questionType: QuestionType;
  index: number;
  onUpdate: (data: Partial<QuestionType>) => void;
  onRemove: () => void;
  canRemove: boolean;
}

export default function QuestionTypeRow({
  questionType,
  index,
  onUpdate,
  onRemove,
  canRemove,
}: QuestionTypeRowProps) {
  const { type, count, marks } = questionType;

  return (
    <>
      {/* Desktop view (Grid row) */}
      <div
        className="desktop-row-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto auto auto',
          gap: 10,
          alignItems: 'center',
          animation: 'fadeIn 0.2s ease both',
        }}
      >
        {/* Type dropdown */}
        <div style={{ position: 'relative' }}>
          <select
            id={`select-question-type-${index}`}
            value={type}
            onChange={(e) => onUpdate({ type: e.target.value })}
            style={{
              width: '100%',
              padding: '10px 36px 10px 14px',
              background: 'white',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              fontSize: 14,
              color: 'var(--text-primary)',
              appearance: 'none',
              cursor: 'pointer',
              fontFamily: 'inherit',
              outline: 'none',
            }}
          >
            {QUESTION_TYPE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
          <ChevronDown
            size={14}
            style={{
              position: 'absolute',
              right: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* Remove button */}
        {canRemove && (
          <button
            id={`btn-remove-question-type-${index}`}
            onClick={onRemove}
            type="button"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              display: 'flex',
              padding: 4,
            }}
          >
            <X size={16} />
          </button>
        )}

        {/* No. of Questions */}
        <CounterInput
          id={`counter-questions-${index}`}
          value={count}
          min={1}
          max={50}
          onChange={(v) => onUpdate({ count: v })}
        />

        {/* Marks */}
        <CounterInput
          id={`counter-marks-${index}`}
          value={marks}
          min={1}
          max={20}
          onChange={(v) => onUpdate({ marks: v })}
        />
      </div>

      {/* Mobile view (Stacked Card Block) */}
      <div
        className="mobile-card-block"
        style={{
          display: 'none',
          flexDirection: 'column',
          gap: 10,
          background: 'white',
          border: '1px solid var(--border)',
          borderRadius: 12,
          padding: 12,
          position: 'relative',
        }}
      >
        {/* Dropdown + remove cross in a row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* Select dropdown */}
          <div style={{ flex: 1, position: 'relative' }}>
            <select
              id={`select-question-type-mob-${index}`}
              value={type}
              onChange={(e) => onUpdate({ type: e.target.value })}
              style={{
                width: '100%',
                padding: '8px 28px 8px 10px',
                background: 'white',
                border: '1px solid var(--border)',
                borderRadius: 8,
                fontSize: 13,
                color: 'var(--text-primary)',
                appearance: 'none',
                cursor: 'pointer',
                fontFamily: 'inherit',
                outline: 'none',
              }}
            >
              {QUESTION_TYPE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
            <ChevronDown
              size={13}
              style={{
                position: 'absolute',
                right: 8,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
                pointerEvents: 'none',
              }}
            />
          </div>

          {/* Remove cross icon */}
          {canRemove && (
            <button
              id={`btn-remove-question-type-mob-${index}`}
              onClick={onRemove}
              type="button"
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text-secondary)',
                display: 'flex',
                padding: 4,
              }}
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Gray pill container for counters */}
        <div
          style={{
            background: '#F4F4F5',
            borderRadius: 10,
            padding: '8px 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          {/* Questions Column */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)' }}>
              No. of Questions
            </span>
            <CounterInputMobile
              id={`counter-questions-mob-${index}`}
              value={count}
              min={1}
              max={50}
              onChange={(v) => onUpdate({ count: v })}
            />
          </div>

          {/* Vertical divider */}
          <div style={{ width: 1, height: 28, background: 'var(--border)' }} />

          {/* Marks Column */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)' }}>
              Marks
            </span>
            <CounterInputMobile
              id={`counter-marks-mob-${index}`}
              value={marks}
              min={1}
              max={20}
              onChange={(v) => onUpdate({ marks: v })}
            />
          </div>
        </div>
      </div>

      {/* Media query styling */}
      <style jsx>{`
        @media (max-width: 767px) {
          .desktop-row-grid {
            display: none !important;
          }
          .mobile-card-block {
            display: flex !important;
          }
        }
      `}</style>
    </>
  );
}

function CounterInput({
  value,
  min,
  max,
  onChange,
  id,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  id: string;
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        background: 'white',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-sm)',
        padding: '6px 10px',
        minWidth: 90,
      }}
    >
      <button
        id={`${id}-dec`}
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        style={{
          background: 'none',
          border: 'none',
          cursor: value <= min ? 'default' : 'pointer',
          color: value <= min ? 'var(--text-muted)' : 'var(--text-primary)',
          display: 'flex',
          padding: 0,
        }}
      >
        <Minus size={14} />
      </button>
      <span style={{ flex: 1, textAlign: 'center', fontSize: 14, fontWeight: 600, userSelect: 'none' }}>
        {value}
      </span>
      <button
        id={`${id}-inc`}
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        style={{
          background: 'none',
          border: 'none',
          cursor: value >= max ? 'default' : 'pointer',
          color: value >= max ? 'var(--text-muted)' : 'var(--text-primary)',
          display: 'flex',
          padding: 0,
        }}
      >
        <Plus size={14} />
      </button>
    </div>
  );
}

function CounterInputMobile({
  value,
  min,
  max,
  onChange,
  id,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  id: string;
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        background: 'white',
        borderRadius: 20,
        padding: '4px 8px',
        width: '100%',
        maxWidth: 100,
        boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
      }}
    >
      <button
        id={`${id}-dec`}
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        style={{
          background: 'none',
          border: 'none',
          cursor: value <= min ? 'default' : 'pointer',
          color: value <= min ? 'var(--text-muted)' : 'var(--text-primary)',
          display: 'flex',
          padding: 2,
        }}
      >
        <Minus size={12} />
      </button>
      <span style={{ flex: 1, textAlign: 'center', fontSize: 12, fontWeight: 600, userSelect: 'none' }}>
        {value}
      </span>
      <button
        id={`${id}-inc`}
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        style={{
          background: 'none',
          border: 'none',
          cursor: value >= max ? 'default' : 'pointer',
          color: value >= max ? 'var(--text-muted)' : 'var(--text-primary)',
          display: 'flex',
          padding: 2,
        }}
      >
        <Plus size={12} />
      </button>
    </div>
  );
}
