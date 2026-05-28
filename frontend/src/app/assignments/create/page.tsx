'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Plus, Mic, Sparkles } from 'lucide-react';
import Topbar from '@/components/layout/Topbar';
import FileUpload from '@/components/assignments/FileUpload';
import QuestionTypeRow from '@/components/assignments/QuestionTypeRow';
import { useAssignmentStore } from '@/store/assignmentStore';
import { useWebSocket } from '@/hooks/useWebSocket';
import api from '@/lib/api';

function inputStyle(hasError?: boolean): React.CSSProperties {
  return {
    width: '100%',
    padding: '10px 14px',
    background: 'white',
    border: `1px solid ${hasError ? '#EF4444' : 'var(--border)'}`,
    borderRadius: 'var(--radius-sm)',
    fontSize: 14,
    color: 'var(--text-primary)',
    outline: 'none',
    fontFamily: 'inherit',
    transition: 'border-color 0.15s',
  };
}

function labelStyle(): React.CSSProperties {
  return {
    display: 'block',
    fontSize: 13,
    fontWeight: 600,
    color: 'var(--text-primary)',
    marginBottom: 6,
  };
}

export default function CreateAssignmentPage() {
  const router = useRouter();
  const {
    formData,
    updateFormField,
    addQuestionType,
    removeQuestionType,
    updateQuestionType,
    setPendingJob,
    setGenerationStatus,
    generationStatus,
    generationMessage,
    generationProgress,
    pendingAssignmentId,
    clearPendingJob,
  } = useAssignmentStore();

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  // WebSocket for real-time updates
  useWebSocket(pendingAssignmentId);

  // When generation completes, navigate to output
  if (generationStatus === 'done' && pendingAssignmentId) {
    clearPendingJob();
    router.push(`/assignments/${pendingAssignmentId}`);
  }

  const totalQuestions = formData.questionTypes.reduce((s, qt) => s + qt.count, 0);
  const totalMarks = formData.questionTypes.reduce((s, qt) => s + qt.count * qt.marks, 0);

  function validate(): boolean {
    const errs: Record<string, string> = {};
    if (!formData.title.trim()) errs.title = 'Title is required';
    if (!formData.subject.trim()) errs.subject = 'Subject is required';
    if (!formData.className.trim()) errs.className = 'Class is required';
    if (!formData.dueDate) errs.dueDate = 'Due date is required';
    if (formData.questionTypes.length === 0) errs.questionTypes = 'Add at least one question type';
    formData.questionTypes.forEach((qt, i) => {
      if (!qt.type) errs[`qt_type_${i}`] = 'Type required';
      if (qt.count < 1) errs[`qt_count_${i}`] = 'Min 1 question';
      if (qt.marks < 1) errs[`qt_marks_${i}`] = 'Min 1 mark';
    });
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);

    try {
      const fd = new FormData();
      fd.append('title', formData.title);
      fd.append('subject', formData.subject);
      fd.append('className', formData.className);
      fd.append('school', formData.school);
      fd.append('dueDate', formData.dueDate);
      fd.append('questionTypes', JSON.stringify(formData.questionTypes));
      fd.append('additionalInstructions', formData.additionalInstructions);
      if (formData.file) fd.append('file', formData.file);

      const res = await api.postForm<{
        success: boolean;
        data: { assignmentId: string; jobId: string };
      }>('/api/assignments', fd);

      setPendingJob(res.data.jobId, res.data.assignmentId);
      setGenerationStatus('pending', 'Assignment created, queuing AI generation...', 5);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to create assignment');
      setSubmitting(false);
    }
  }

  // Show generation progress overlay
  if (generationStatus !== 'idle' && generationStatus !== 'error') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Topbar title="Create Assignment" showBack />
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 24,
            background: '#F8F8F9',
            padding: 40,
          }}
        >
          {/* Animated Icon */}
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #F97316, #EA580C)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              animation: 'pulse-soft 1.5s ease infinite',
            }}
          >
            <Sparkles size={36} color="white" />
          </div>

          <div style={{ textAlign: 'center' }}>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>
              AI is generating your question paper...
            </h2>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
              {generationMessage || 'This usually takes 15-30 seconds'}
            </p>
          </div>

          {/* Progress bar */}
          <div
            style={{
              width: '100%',
              maxWidth: 400,
              height: 8,
              background: '#E4E4E7',
              borderRadius: 4,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${generationProgress}%`,
                background: 'linear-gradient(90deg, #F97316, #EA580C)',
                borderRadius: 4,
                transition: 'width 0.5s ease',
              }}
            />
          </div>

          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            {generationProgress}% complete
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
      <Topbar title="Assignment" showBack />

      {/* Custom Mobile Header (Figma style) */}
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
        <button
          type="button"
          onClick={() => router.back()}
          style={{
            position: 'absolute',
            left: 16,
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: 'white',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: '#18181B',
            boxShadow: '0 2px 6px rgba(0,0,0,0.05)'
          }}
        >
          <ArrowLeft size={18} />
        </button>
        <h1 style={{ fontSize: 16, fontWeight: 700, color: '#18181B' }}>Create Assignment</h1>
      </div>

      {/* Page Header (Desktop) */}
      <div className="desktop-header-only" style={{ padding: '20px 28px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#22C55E', display: 'inline-block' }} />
          <h1 style={{ fontSize: 18, fontWeight: 700 }}>Create Assignment</h1>
        </div>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginLeft: 18, marginBottom: 16 }}>
          Set up a new assignment for your students
        </p>
      </div>

      {/* Progress stepper (shared) */}
      <div style={{ width: '100%', maxWidth: 700, margin: '0 auto', padding: '0 28px', marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 4 }}>
          <div style={{ flex: 1, height: 4, borderRadius: 2, background: '#18181B' }} />
          <div style={{ flex: 1, height: 4, borderRadius: 2, background: '#E4E4E7' }} />
        </div>
      </div>

      {/* Form */}
      <div style={{ flex: 1, paddingBottom: 100 }}>
        <form onSubmit={handleSubmit} className="form-container" style={{ maxWidth: 700, margin: '0 auto' }}>
          <div className="form-card"
            style={{
              background: 'white',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 4, color: '#18181B' }}>Assignment Details</h2>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 24 }}>
              Basic information about your assignment
            </p>

            {/* Title + Subject + Class grid (stacked on mobile) */}
            <div className="form-grid-3">
              <div>
                <label htmlFor="input-title" style={labelStyle()}>Title *</label>
                <input
                  id="input-title"
                  type="text"
                  placeholder="e.g. Quiz on Electricity"
                  value={formData.title}
                  onChange={(e) => updateFormField('title', e.target.value)}
                  style={inputStyle(!!errors.title)}
                />
                {errors.title && <p style={{ fontSize: 11, color: '#EF4444', marginTop: 4 }}>{errors.title}</p>}
              </div>
              <div>
                <label htmlFor="input-subject" style={labelStyle()}>Subject *</label>
                <input
                  id="input-subject"
                  type="text"
                  placeholder="e.g. Science"
                  value={formData.subject}
                  onChange={(e) => updateFormField('subject', e.target.value)}
                  style={inputStyle(!!errors.subject)}
                />
                {errors.subject && <p style={{ fontSize: 11, color: '#EF4444', marginTop: 4 }}>{errors.subject}</p>}
              </div>
              <div>
                <label htmlFor="input-class" style={labelStyle()}>Class *</label>
                <input
                  id="input-class"
                  type="text"
                  placeholder="e.g. 8th"
                  value={formData.className}
                  onChange={(e) => updateFormField('className', e.target.value)}
                  style={inputStyle(!!errors.className)}
                />
                {errors.className && <p style={{ fontSize: 11, color: '#EF4444', marginTop: 4 }}>{errors.className}</p>}
              </div>
            </div>

            {/* File Upload */}
            <div style={{ marginBottom: 20 }}>
              <label style={labelStyle()}>Upload Material <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(Optional)</span></label>
              <FileUpload
                file={formData.file || null}
                onFileChange={(f) => updateFormField('file', f)}
              />
            </div>

            {/* Due Date */}
            <div style={{ marginBottom: 24 }}>
              <label htmlFor="input-due-date" style={labelStyle()}>Due Date *</label>
              <input
                id="input-due-date"
                type="date"
                value={formData.dueDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => updateFormField('dueDate', e.target.value)}
                style={inputStyle(!!errors.dueDate)}
              />
              {errors.dueDate && <p style={{ fontSize: 11, color: '#EF4444', marginTop: 4 }}>{errors.dueDate}</p>}
            </div>

            {/* Question Types */}
            <div style={{ marginBottom: 24 }}>
              {/* Column headers (Desktop only) */}
              <div
                className="desktop-header-only"
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto auto auto',
                  gap: 10,
                  marginBottom: 10,
                  padding: '0 2px',
                }}
              >
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>
                  Question Type
                </span>
                <span style={{ width: 20 }} />
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)', textAlign: 'center', minWidth: 90 }}>
                  No. of Questions
                </span>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)', textAlign: 'center', minWidth: 90 }}>
                  Marks
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {formData.questionTypes.map((qt, i) => (
                  <QuestionTypeRow
                    key={i}
                    index={i}
                    questionType={qt}
                    onUpdate={(data) => updateQuestionType(i, data)}
                    onRemove={() => removeQuestionType(i)}
                    canRemove={formData.questionTypes.length > 1}
                  />
                ))}
              </div>

              {errors.questionTypes && (
                <p style={{ fontSize: 11, color: '#EF4444', marginTop: 6 }}>{errors.questionTypes}</p>
              )}

              {/* Add question type */}
              <button
                id="btn-add-question-type"
                type="button"
                onClick={addQuestionType}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  marginTop: 16,
                  padding: '8px 12px',
                  background: '#18181B',
                  color: 'white',
                  border: 'none',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  fontSize: 22,
                  fontWeight: 700,
                  lineHeight: 1,
                  width: 36,
                  height: 36,
                  justifyContent: 'center',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                }}
              >
                <Plus size={16} />
              </button>

              {/* Totals */}
              <div style={{ marginTop: 20, textAlign: 'right', fontSize: 13, color: 'var(--text-secondary)' }}>
                <div style={{ fontWeight: 600 }}>Total Questions : <strong style={{ color: 'var(--text-primary)' }}>{totalQuestions}</strong></div>
                <div style={{ fontWeight: 600, marginTop: 4 }}>Total Marks : <strong style={{ color: 'var(--text-primary)' }}>{totalMarks}</strong></div>
              </div>
            </div>

            {/* Additional Instructions */}
            <div>
              <label htmlFor="textarea-instructions" style={labelStyle()}>
                Additional Information <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(For better output)</span>
              </label>
              <div style={{ position: 'relative' }}>
                <textarea
                  id="textarea-instructions"
                  rows={4}
                  placeholder="e.g. Generate a question paper for 3 hour exam duration..."
                  value={formData.additionalInstructions}
                  onChange={(e) => updateFormField('additionalInstructions', e.target.value)}
                  style={{
                    ...inputStyle(),
                    resize: 'vertical',
                    minHeight: 100,
                    paddingBottom: 36,
                  }}
                />
                <button
                  type="button"
                  id="btn-voice-input"
                  style={{
                    position: 'absolute',
                    bottom: 10,
                    right: 12,
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-muted)',
                    display: 'flex',
                  }}
                >
                  <Mic size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* Navigation buttons */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: 24,
              padding: '0 16px',
            }}
          >
            <button
              id="btn-prev"
              type="button"
              onClick={() => router.back()}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '10px 22px',
                background: 'white',
                border: '1px solid var(--border)',
                borderRadius: 40,
                fontWeight: 600,
                fontSize: 14,
                cursor: 'pointer',
                fontFamily: 'inherit',
                color: 'var(--text-primary)',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
              }}
            >
              <ArrowLeft size={15} />
              Previous
            </button>

            <button
              id="btn-generate-paper"
              type="submit"
              disabled={submitting}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '10px 24px',
                background: submitting ? '#A1A1AA' : '#18181B',
                color: 'white',
                border: 'none',
                borderRadius: 40,
                fontWeight: 600,
                fontSize: 14,
                cursor: submitting ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit',
                transition: 'all 0.2s',
                boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
              }}
            >
              {submitting ? (
                <>
                  <span className="spinner" style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white' }} />
                  Creating...
                </>
              ) : (
                <>
                  Generate Paper
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </div>

          {/* Error state */}
          {generationStatus === 'error' && (
            <div
              style={{
                margin: '16px 16px 0',
                padding: '12px 16px',
                background: '#FEF2F2',
                border: '1px solid #FECACA',
                borderRadius: 'var(--radius-sm)',
                color: '#991B1B',
                fontSize: 13,
              }}
            >
              ❌ Generation failed: {generationMessage}. Please try again.
            </div>
          )}
        </form>
      </div>

      {/* Stepper responsive styles */}
      <style jsx global>{`
        .form-container {
          padding: 0 28px;
        }
        .form-card {
          padding: 28px;
        }
        .form-grid-3 {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 12px;
          margin-bottom: 20px;
        }
        .desktop-header-only {
          display: block;
        }
        .mobile-only-header {
          display: none;
        }

        @media (max-width: 767px) {
          .form-container {
            padding: 0 16px !important;
          }
          .form-card {
            padding: 20px !important;
            border-radius: 16px !important;
          }
          .form-grid-3 {
            grid-template-columns: 1fr !important;
            gap: 16px !important;
          }
          .desktop-header-only {
            display: none !important;
          }
          .mobile-only-header {
            display: flex !important;
          }
        }
      `}</style>
    </div>
  );
}
