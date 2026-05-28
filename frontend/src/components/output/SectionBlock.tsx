'use client';

import { Section } from '@/types';
import DifficultyBadge from './DifficultyBadge';

interface SectionBlockProps {
  section: Section;
  showAnswers?: boolean;
}

export default function SectionBlock({ section, showAnswers = false }: SectionBlockProps) {
  return (
    <div style={{ marginBottom: 32 }}>
      {/* Section title */}
      <h3
        style={{
          fontSize: 17,
          fontWeight: 700,
          textAlign: 'center',
          marginBottom: 6,
          color: '#18181B',
        }}
      >
        {section.title}
      </h3>

      {/* Question type & instruction */}
      <div style={{ marginBottom: 14, paddingLeft: 2 }}>
        <p style={{ fontSize: 14, fontWeight: 700, color: '#18181B', marginBottom: 2 }}>
          {section.questionType}
        </p>
        <p style={{ fontSize: 13, color: '#52525B', fontStyle: 'italic' }}>
          {section.instruction}
        </p>
      </div>

      {/* Questions */}
      <ol style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {section.questions.map((q) => (
          <li
            key={q.number}
            style={{
              display: 'flex',
              gap: 10,
              marginBottom: 14,
              padding: '8px 0',
              borderBottom: '1px solid #F4F4F5',
            }}
          >
            {/* Number */}
            <span
              style={{
                fontWeight: 600,
                fontSize: 14,
                color: '#18181B',
                minWidth: 24,
                flexShrink: 0,
                paddingTop: 1,
              }}
            >
              {q.number}.
            </span>

            {/* Content */}
            <div style={{ flex: 1 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 10,
                  marginBottom: 4,
                }}
              >
                <p style={{ fontSize: 14, color: '#18181B', lineHeight: 1.6, margin: 0 }}>
                  {q.text}
                </p>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    flexShrink: 0,
                  }}
                >
                  <DifficultyBadge difficulty={q.difficulty} />
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: '#52525B',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    [{q.marks} Mark{q.marks !== 1 ? 's' : ''}]
                  </span>
                </div>
              </div>

              {/* Answer (in answer key section) */}
              {showAnswers && q.answer && (
                <div
                  style={{
                    marginTop: 6,
                    padding: '8px 12px',
                    background: '#F0FDF4',
                    borderLeft: '3px solid #22C55E',
                    borderRadius: '0 4px 4px 0',
                    fontSize: 13,
                    color: '#166534',
                    lineHeight: 1.6,
                  }}
                >
                  {q.answer}
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
