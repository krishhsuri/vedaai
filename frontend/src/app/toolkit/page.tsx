'use client';

import { useState } from 'react';
import Topbar from '@/components/layout/Topbar';
import api from '@/lib/api';
import {
  BookOpen, Award, HelpCircle, Loader2,
  ChevronDown, ChevronRight, CheckCircle
} from 'lucide-react';

type Tool = 'lesson-plan' | 'rubric' | 'mcq' | null;

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '9px 12px', border: '1px solid #E4E4E7',
  borderRadius: 8, fontSize: 14, fontFamily: 'inherit',
  color: '#18181B', background: 'white', outline: 'none',
};
const labelStyle: React.CSSProperties = {
  fontSize: 12, fontWeight: 600, color: '#18181B', display: 'block', marginBottom: 6,
};

// ── Types ───────────────────────────────────────────────────────────────────

interface LessonPhase { name: string; duration: string; teacherActivity: string; studentActivity: string; }
interface LessonPlan { title: string; subject: string; className: string; duration: string; objectives: string[]; materials: string[]; phases: LessonPhase[]; assessment: string; homework: string; }
interface RubricLevel { label: string; marks: number; descriptor: string; }
interface RubricCriterion { name: string; description: string; maxMarks: number; levels: RubricLevel[]; }
interface Rubric { title: string; criteria: RubricCriterion[]; }
interface MCQQuestion { number: number; question: string; options: string[]; correctIndex: number; explanation: string; difficulty: 'Easy' | 'Moderate' | 'Hard'; }
interface MCQSet { topic: string; questions: MCQQuestion[]; }

const diffColor = { Easy: '#16A34A', Moderate: '#CA8A04', Hard: '#DC2626' };
const diffBg   = { Easy: '#DCFCE7', Moderate: '#FEF9C3', Hard: '#FEE2E2' };

export default function ToolkitPage() {
  const [activeTool, setActiveTool] = useState<Tool>(null);

  // Lesson plan state
  const [lpForm, setLpForm] = useState({ subject: '', topic: '', className: '', duration: '45 minutes', objectives: '' });
  const [lpResult, setLpResult] = useState<LessonPlan | null>(null);
  const [lpLoading, setLpLoading] = useState(false);

  // Rubric state
  const [rbForm, setRbForm] = useState({ assignment: '', subject: '', totalMarks: 20, criteria: '' });
  const [rbResult, setRbResult] = useState<Rubric | null>(null);
  const [rbLoading, setRbLoading] = useState(false);

  // MCQ state
  const [mcqForm, setMcqForm] = useState({ topic: '', subject: '', className: '', count: 10 });
  const [mcqResult, setMcqResult] = useState<MCQSet | null>(null);
  const [mcqLoading, setMcqLoading] = useState(false);
  const [revealedAnswers, setRevealedAnswers] = useState<Set<number>>(new Set());

  async function generateLessonPlan() {
    if (!lpForm.subject || !lpForm.topic || !lpForm.className) return;
    setLpLoading(true); setLpResult(null);
    try {
      const res = await api.post<{ success: boolean; data: LessonPlan }>('/api/toolkit/lesson-plan', lpForm);
      setLpResult(res.data);
    } catch { alert('Failed to generate. Check your API key.'); } finally { setLpLoading(false); }
  }

  async function generateRubric() {
    if (!rbForm.assignment || !rbForm.subject) return;
    setRbLoading(true); setRbResult(null);
    try {
      const res = await api.post<{ success: boolean; data: Rubric }>('/api/toolkit/rubric', rbForm);
      setRbResult(res.data);
    } catch { alert('Failed to generate.'); } finally { setRbLoading(false); }
  }

  async function generateMCQ() {
    if (!mcqForm.topic || !mcqForm.subject || !mcqForm.className) return;
    setMcqLoading(true); setMcqResult(null); setRevealedAnswers(new Set());
    try {
      const res = await api.post<{ success: boolean; data: MCQSet }>('/api/toolkit/mcq', mcqForm);
      setMcqResult(res.data);
    } catch { alert('Failed to generate.'); } finally { setMcqLoading(false); }
  }

  const tools = [
    { id: 'lesson-plan' as Tool, icon: BookOpen, color: '#0EA5E9', bg: '#E0F2FE', label: 'Lesson Plan Generator', desc: 'Create structured lesson plans with objectives, activities, and assessment.' },
    { id: 'rubric' as Tool, icon: Award, color: '#F97316', bg: '#FFF7ED', label: 'Rubric Generator', desc: 'Generate detailed marking rubrics with criteria and performance descriptors.' },
    { id: 'mcq' as Tool, icon: HelpCircle, color: '#7C3AED', bg: '#F5F3FF', label: 'MCQ Generator', desc: 'Create multiple choice questions with answer explanations for any topic.' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
      <Topbar title="AI Teacher's Toolkit" />

      {/* Custom Mobile Header */}
      <div 
        className="mobile-only-header" 
        style={{ 
          display: 'none', 
          alignItems: 'center', 
          justifyContent: 'center', 
          position: 'relative', 
          padding: '8px 16px 12px', 
          width: '100%',
        }}
      >
        <h1 style={{ fontSize: 16, fontWeight: 700, color: '#18181B' }}>Toolkit</h1>
      </div>

      <div className="toolkit-content-container" style={{ flex: 1, background: '#F8F8F9', padding: '28px 32px' }}>
        {/* Header (desktop only, handled by classes) */}
        <div className="toolkit-page-header" style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: '#18181B', marginBottom: 2 }}>AI Teacher&apos;s Toolkit</h1>
          <p style={{ fontSize: 13, color: '#71717A' }}>AI-powered tools to save you hours every week</p>
        </div>

        {/* Tool cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16, marginBottom: 32 }}>
          {tools.map(({ id, icon: Icon, color, bg, label, desc }) => (
            <button key={id} id={`btn-tool-${id}`} onClick={() => setActiveTool(activeTool === id ? null : id)}
              style={{ background: activeTool === id ? '#18181B' : 'white', border: `2px solid ${activeTool === id ? '#18181B' : '#E4E4E7'}`, borderRadius: 12, padding: '20px', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s' }}>
              <div style={{ width: 44, height: 44, borderRadius: 10, background: activeTool === id ? 'rgba(255,255,255,0.15)' : bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                <Icon size={20} color={activeTool === id ? 'white' : color} />
              </div>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: activeTool === id ? 'white' : '#18181B', marginBottom: 6 }}>{label}</h3>
              <p style={{ fontSize: 12, color: activeTool === id ? '#A1A1AA' : '#71717A', lineHeight: 1.6 }}>{desc}</p>
            </button>
          ))}
        </div>

        {/* ── Lesson Plan ── */}
        {activeTool === 'lesson-plan' && (
          <ToolPanel title="Lesson Plan Generator" color="#0EA5E9">
            <div className="toolkit-grid-3" style={{ marginBottom: 12 }}>
              <Field label="Subject *"><input style={inputStyle} placeholder="e.g. Physics" value={lpForm.subject} onChange={e => setLpForm(p => ({ ...p, subject: e.target.value }))} /></Field>
              <Field label="Topic *"><input style={inputStyle} placeholder="e.g. Laws of Motion" value={lpForm.topic} onChange={e => setLpForm(p => ({ ...p, topic: e.target.value }))} /></Field>
              <Field label="Class *"><input style={inputStyle} placeholder="e.g. 9th" value={lpForm.className} onChange={e => setLpForm(p => ({ ...p, className: e.target.value }))} /></Field>
            </div>
            <div className="toolkit-grid-1-2" style={{ marginBottom: 16 }}>
              <Field label="Duration"><input style={inputStyle} value={lpForm.duration} onChange={e => setLpForm(p => ({ ...p, duration: e.target.value }))} /></Field>
              <Field label="Specific objectives (optional)"><input style={inputStyle} placeholder="e.g. Understand Newton's 3 laws with real-world examples" value={lpForm.objectives} onChange={e => setLpForm(p => ({ ...p, objectives: e.target.value }))} /></Field>
            </div>
            <GenerateBtn loading={lpLoading} onClick={generateLessonPlan} />

            {lpLoading && <Spinner />}
            {lpResult && (
              <div style={{ marginTop: 24, animation: 'fadeIn 0.3s ease' }} className="toolkit-result-panel">
                <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 16 }}>{lpResult.title}</h3>
                <InfoRow label="Subject" value={lpResult.subject} />
                <InfoRow label="Class" value={lpResult.className} />
                <InfoRow label="Duration" value={lpResult.duration} />
                <Section title="Learning Objectives">
                  <ul style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {lpResult.objectives.map((o, i) => <li key={i} style={{ fontSize: 13, lineHeight: 1.6, color: '#18181B' }}>{o}</li>)}
                  </ul>
                </Section>
                <Section title="Materials Required">
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {lpResult.materials.map((m, i) => <span key={i} style={{ background: '#F4F4F5', padding: '3px 10px', borderRadius: 20, fontSize: 12, color: '#52525B' }}>{m}</span>)}
                  </div>
                </Section>
                <Section title="Lesson Phases">
                  {lpResult.phases.map((phase, i) => (
                    <div key={i} style={{ marginBottom: 14, paddingLeft: 12, borderLeft: '3px solid #0EA5E9' }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                        <strong style={{ fontSize: 14, color: '#18181B' }}>{phase.name}</strong>
                        <span style={{ fontSize: 11, color: '#71717A', background: '#F4F4F5', padding: '2px 8px', borderRadius: 10 }}>{phase.duration}</span>
                      </div>
                      <p style={{ fontSize: 13, color: '#52525B', marginBottom: 3 }}><strong>Teacher:</strong> {phase.teacherActivity}</p>
                      <p style={{ fontSize: 13, color: '#52525B' }}><strong>Students:</strong> {phase.studentActivity}</p>
                    </div>
                  ))}
                </Section>
                <Section title="Assessment"><p style={{ fontSize: 13, color: '#18181B', lineHeight: 1.6 }}>{lpResult.assessment}</p></Section>
                <Section title="Homework"><p style={{ fontSize: 13, color: '#18181B', lineHeight: 1.6 }}>{lpResult.homework}</p></Section>
              </div>
            )}
          </ToolPanel>
        )}

        {/* ── Rubric ── */}
        {activeTool === 'rubric' && (
          <ToolPanel title="Rubric Generator" color="#F97316">
            <div className="toolkit-grid-rubric" style={{ marginBottom: 12 }}>
              <Field label="Assignment *"><input style={inputStyle} placeholder="e.g. Lab Report on Photosynthesis" value={rbForm.assignment} onChange={e => setRbForm(p => ({ ...p, assignment: e.target.value }))} /></Field>
              <Field label="Subject *"><input style={inputStyle} placeholder="e.g. Biology" value={rbForm.subject} onChange={e => setRbForm(p => ({ ...p, subject: e.target.value }))} /></Field>
              <Field label="Total Marks"><input style={inputStyle} type="number" min={1} max={100} value={rbForm.totalMarks} onChange={e => setRbForm(p => ({ ...p, totalMarks: parseInt(e.target.value) || 20 }))} /></Field>
            </div>
            <div style={{ marginBottom: 16 }}>
              <Field label="Special criteria (optional)"><input style={inputStyle} placeholder="e.g. Emphasise analysis and conclusion sections" value={rbForm.criteria} onChange={e => setRbForm(p => ({ ...p, criteria: e.target.value }))} /></Field>
            </div>
            <GenerateBtn loading={rbLoading} onClick={generateRubric} />

            {rbLoading && <Spinner />}
            {rbResult && (
              <div style={{ marginTop: 24, animation: 'fadeIn 0.3s ease' }}>
                <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 16 }}>{rbResult.title}</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {rbResult.criteria.map((c, ci) => (
                    <div key={ci} style={{ background: 'white', border: '1px solid #E4E4E7', borderRadius: 10, overflow: 'hidden' }}>
                      <div style={{ padding: '12px 16px', background: '#F8F8F9', borderBottom: '1px solid #E4E4E7', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                        <div>
                          <strong style={{ fontSize: 14, color: '#18181B' }}>{c.name}</strong>
                          <p style={{ fontSize: 12, color: '#71717A', marginTop: 2 }}>{c.description}</p>
                        </div>
                        <span style={{ fontWeight: 700, fontSize: 13, color: '#F97316', whiteSpace: 'nowrap' }}>{c.maxMarks} marks</span>
                      </div>
                      <div className="toolkit-rubric-levels" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 0 }}>
                        {c.levels.map((lv, li) => (
                          <div key={li} className="rubric-level-cell" style={{ padding: '10px 14px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                              <span style={{ fontSize: 11, fontWeight: 700, color: '#18181B' }}>{lv.label}</span>
                              <span style={{ fontSize: 11, color: '#71717A' }}>{lv.marks}m</span>
                            </div>
                            <p style={{ fontSize: 11, color: '#52525B', lineHeight: 1.5 }}>{lv.descriptor}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 12, textAlign: 'right', fontSize: 13, fontWeight: 700, color: '#18181B' }}>
                  Total: {rbResult.criteria.reduce((s, c) => s + c.maxMarks, 0)} / {rbForm.totalMarks} marks
                </div>
              </div>
            )}
          </ToolPanel>
        )}

        {/* ── MCQ ── */}
        {activeTool === 'mcq' && (
          <ToolPanel title="MCQ Generator" color="#7C3AED">
            <div className="toolkit-grid-mcq" style={{ marginBottom: 16 }}>
              <Field label="Topic *"><input style={inputStyle} placeholder="e.g. Photosynthesis" value={mcqForm.topic} onChange={e => setMcqForm(p => ({ ...p, topic: e.target.value }))} /></Field>
              <Field label="Subject *"><input style={inputStyle} placeholder="e.g. Biology" value={mcqForm.subject} onChange={e => setMcqForm(p => ({ ...p, subject: e.target.value }))} /></Field>
              <Field label="Class *"><input style={inputStyle} placeholder="e.g. 10th" value={mcqForm.className} onChange={e => setMcqForm(p => ({ ...p, className: e.target.value }))} /></Field>
              <Field label="# Questions"><input style={inputStyle} type="number" min={1} max={30} value={mcqForm.count} onChange={e => setMcqForm(p => ({ ...p, count: parseInt(e.target.value) || 10 }))} /></Field>
            </div>
            <GenerateBtn loading={mcqLoading} onClick={generateMCQ} />

            {mcqLoading && <Spinner />}
            {mcqResult && (
              <div style={{ marginTop: 24, animation: 'fadeIn 0.3s ease' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
                  <h3 style={{ fontSize: 17, fontWeight: 700 }}>{mcqResult.topic} — {mcqResult.questions.length} Questions</h3>
                  <button onClick={() => setRevealedAnswers(new Set(mcqResult.questions.map(q => q.number)))}
                    style={{ padding: '6px 14px', background: '#7C3AED', color: 'white', border: 'none', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                    Reveal All Answers
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {mcqResult.questions.map(q => {
                    const revealed = revealedAnswers.has(q.number);
                    return (
                      <div key={q.number} style={{ background: 'white', border: '1px solid #E4E4E7', borderRadius: 10, padding: '16px' }} className="mcq-question-card">
                        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 12 }}>
                          <span style={{ fontWeight: 700, fontSize: 14, minWidth: 22, color: '#18181B' }}>{q.number}.</span>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap-reverse' }}>
                              <p style={{ fontSize: 14, color: '#18181B', lineHeight: 1.5, margin: 0 }}>{q.question}</p>
                              <span style={{ background: diffBg[q.difficulty], color: diffColor[q.difficulty], padding: '2px 7px', borderRadius: 10, fontSize: 10, fontWeight: 700, whiteSpace: 'nowrap', height: 'fit-content' }}>{q.difficulty}</span>
                            </div>
                          </div>
                        </div>
                        <div className="toolkit-grid-mcq-options">
                          {q.options.map((opt, oi) => (
                            <div key={oi} style={{ display: 'flex', gap: 7, alignItems: 'flex-start', padding: '6px 10px', borderRadius: 6, background: revealed && oi === q.correctIndex ? '#DCFCE7' : '#F8F8F9', border: `1px solid ${revealed && oi === q.correctIndex ? '#BBF7D0' : '#E4E4E7'}` }}>
                              <span style={{ fontWeight: 700, fontSize: 12, color: revealed && oi === q.correctIndex ? '#16A34A' : '#71717A', minWidth: 16 }}>({String.fromCharCode(97 + oi)})</span>
                              <span style={{ fontSize: 13, color: '#18181B', lineHeight: 1.4 }}>{opt}</span>
                              {revealed && oi === q.correctIndex && <CheckCircle size={13} color="#16A34A" style={{ flexShrink: 0, marginLeft: 'auto' }} />}
                            </div>
                          ))}
                        </div>
                        {revealed && (
                          <div className="mcq-explanation-wrapper" style={{ paddingLeft: 32 }}>
                            <p style={{ fontSize: 12, color: '#52525B', background: '#F0FDF4', padding: '8px 10px', borderRadius: 6, borderLeft: '3px solid #22C55E', lineHeight: 1.5 }}>
                              <strong>Explanation:</strong> {q.explanation}
                            </p>
                          </div>
                        )}
                        {!revealed && (
                          <div style={{ paddingLeft: 32 }} className="mcq-reveal-btn-wrapper">
                            <button onClick={() => setRevealedAnswers(prev => new Set([...prev, q.number]))}
                              style={{ fontSize: 11, color: '#7C3AED', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', padding: 0, display: 'flex', alignItems: 'center', gap: 3 }}>
                              <ChevronRight size={12} /> Show answer
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </ToolPanel>
        )}
      </div>

      {/* Responsive layout styles */}
      <style jsx global>{`
        .toolkit-grid-3 {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 12px;
        }
        .toolkit-grid-1-2 {
          display: grid;
          grid-template-columns: 1fr 2fr;
          gap: 12px;
        }
        .toolkit-grid-rubric {
          display: grid;
          grid-template-columns: 1fr 1fr 120px;
          gap: 12px;
        }
        .toolkit-grid-mcq {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr 100px;
          gap: 12px;
        }
        .toolkit-grid-mcq-options {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 6px;
          padding-left: 32px;
          margin-bottom: 10px;
        }

        @media (max-width: 767px) {
          .mobile-only-header {
            display: flex !important;
          }
          .toolkit-content-container {
            padding: 16px 12px 120px !important;
          }
          .toolkit-page-header {
            display: none !important;
          }
          .toolkit-grid-3, 
          .toolkit-grid-1-2, 
          .toolkit-grid-rubric, 
          .toolkit-grid-mcq {
            grid-template-columns: 1fr !important;
            gap: 16px !important;
          }
          .toolkit-result-panel h3 {
            font-size: 15px !important;
          }
          .toolkit-grid-mcq-options {
            grid-template-columns: 1fr !important;
            padding-left: 0 !important;
          }
          .mcq-explanation-wrapper, 
          .mcq-reveal-btn-wrapper {
            padding-left: 0 !important;
          }
          .mcq-question-card {
            padding: 12px !important;
          }
          .rubric-level-cell {
            border-right: none !important;
            border-bottom: 1px solid #F4F4F5 !important;
          }
        }
      `}</style>
    </div>
  );
}

// ── Small helpers ────────────────────────────────────────────────────────────

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label style={labelStyle}>{label}</label>{children}</div>;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <h4 style={{ fontSize: 13, fontWeight: 700, color: '#18181B', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>{title}</h4>
      {children}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', gap: 8, fontSize: 13, marginBottom: 6 }}>
      <span style={{ color: '#71717A', minWidth: 70 }}>{label}:</span>
      <strong style={{ color: '#18181B' }}>{value}</strong>
    </div>
  );
}

function ToolPanel({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  return (
    <div style={{ background: 'white', border: '1px solid #E4E4E7', borderRadius: 12, padding: 24, borderTop: `3px solid ${color}` }}>
      <h2 style={{ fontSize: 16, fontWeight: 700, color: '#18181B', marginBottom: 20 }}>{title}</h2>
      {children}
    </div>
  );
}

function GenerateBtn({ loading, onClick }: { loading: boolean; onClick: () => void }) {
  return (
    <button id="btn-generate-toolkit" onClick={onClick} disabled={loading}
      style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 22px', background: loading ? '#A1A1AA' : '#18181B', color: 'white', border: 'none', borderRadius: 40, fontWeight: 600, fontSize: 14, cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit' }}>
      {loading ? <><Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> Generating…</> : 'Generate with AI'}
    </button>
  );
}

function Spinner() {
  return <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 32 }}><div className="spinner" style={{ width: 28, height: 28 }} /></div>;
}
