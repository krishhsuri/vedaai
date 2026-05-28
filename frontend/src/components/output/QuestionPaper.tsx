'use client';

import { useRef } from 'react';
import { GeneratedPaper } from '@/types';
import SectionBlock from './SectionBlock';

interface QuestionPaperProps {
  paper: GeneratedPaper;
}

export default function QuestionPaper({ paper }: QuestionPaperProps) {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={ref}
      className="question-paper"
      style={{
        background: 'white',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-sm)',
        padding: '40px 48px',
        maxWidth: 800,
        margin: '0 auto',
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* ─── School Header ─────────────────────────── */}
      <div style={{ textAlign: 'center', marginBottom: 28, borderBottom: '2px solid #18181B', paddingBottom: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 800, color: '#18181B', marginBottom: 4 }}>
          {paper.school}
        </h1>
        <p style={{ fontSize: 16, fontWeight: 600, marginBottom: 2 }}>
          Subject: {paper.subject}
        </p>
        <p style={{ fontSize: 15, fontWeight: 500 }}>
          Class: {paper.className}
        </p>
      </div>

      {/* ─── Time / Marks row ──────────────────────── */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 13,
          fontWeight: 600,
          marginBottom: 14,
          color: '#18181B',
        }}
      >
        <span>Time Allowed: {paper.timeAllowed}</span>
        <span>Maximum Marks: {paper.totalMarks}</span>
      </div>

      {/* ─── General instruction ───────────────────── */}
      <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 20, color: '#18181B' }}>
        All questions are compulsory unless stated otherwise.
      </p>

      {/* ─── Student Info ──────────────────────────── */}
      <div style={{ marginBottom: 32, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {[
          { label: 'Name', id: 'student-name' },
          { label: 'Roll Number', id: 'roll-number' },
          { label: `Class: ${paper.className} Section`, id: 'student-section' },
        ].map(({ label, id }) => (
          <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 500, color: '#18181B', minWidth: 120 }}>
              {label}:
            </span>
            <div
              style={{
                flex: 1,
                maxWidth: 200,
                borderBottom: '1.5px solid #18181B',
                height: 24,
              }}
            />
          </div>
        ))}
      </div>

      {/* ─── Sections ──────────────────────────────── */}
      {paper.sections.map((section, i) => (
        <SectionBlock key={i} section={section} showAnswers={false} />
      ))}

      {/* ─── End ───────────────────────────────────── */}
      <div style={{ marginTop: 24, textAlign: 'center' }}>
        <p style={{ fontSize: 13, fontWeight: 700, borderTop: '1px solid #E4E4E7', paddingTop: 16 }}>
          End of Question Paper
        </p>
      </div>

      {/* ─── Answer Key ────────────────────────────── */}
      <div
        style={{
          marginTop: 40,
          paddingTop: 24,
          borderTop: '2px dashed #E4E4E7',
        }}
      >
        <h2 style={{ fontSize: 16, fontWeight: 800, marginBottom: 20, color: '#18181B' }}>
          Answer Key:
        </h2>
        {paper.sections.map((section, i) => (
          <SectionBlock key={i} section={section} showAnswers={true} />
        ))}
      </div>
    </div>
  );
}
