'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Download, RefreshCw, Sparkles, AlertCircle, ArrowLeft } from 'lucide-react';
import Topbar from '@/components/layout/Topbar';
import QuestionPaper from '@/components/output/QuestionPaper';
import { useWebSocket } from '@/hooks/useWebSocket';
import { useAssignmentStore } from '@/store/assignmentStore';
import { AssignmentWithPaper } from '@/types';
import api from '@/lib/api';

export default function AssignmentOutputPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [data, setData] = useState<AssignmentWithPaper | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [regenerating, setRegenerating] = useState(false);

  const { generationStatus, generationMessage, generationProgress, setPendingJob, setGenerationStatus, clearPendingJob } = useAssignmentStore();

  // WebSocket for live updates if still processing
  useWebSocket(data?.assignment.status !== 'done' ? id : null);

  async function fetchData() {
    try {
      setLoading(true);
      const res = await api.get<{ success: boolean; data: AssignmentWithPaper }>(`/api/assignments/${id}`);
      setData(res.data);

      // If still processing, subscribe via WS
      if (res.data.assignment.status === 'processing' || res.data.assignment.status === 'pending') {
        setPendingJob(res.data.assignment.jobId || id, id);
        setGenerationStatus('processing', 'Generating your question paper...', 30);
      }
    } catch (err) {
      setError('Failed to load assignment');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Re-fetch when WS says done
  useEffect(() => {
    if (generationStatus === 'done') {
      clearPendingJob();
      fetchData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [generationStatus]);

  async function handleRegenerate() {
    if (!confirm('Regenerate will replace the current question paper. Continue?')) return;
    try {
      setRegenerating(true);
      const res = await api.post<{ success: boolean; data: { assignmentId: string; jobId: string } }>(
        `/api/assignments/${id}/regenerate`
      );
      setPendingJob(res.data.jobId, id);
      setGenerationStatus('processing', 'Re-generating your question paper...', 5);
      setData(null);
    } catch {
      alert('Failed to start regeneration');
    } finally {
      setRegenerating(false);
    }
  }

  async function handleDownloadPDF() {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/assignments/${id}/pdf`);
      if (!res.ok) throw new Error('PDF generation failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `question-paper-${id}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Fallback: print
      window.print();
    }
  }

  // ─── Loading ───────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Topbar title="Assignment" showBack />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="spinner" style={{ width: 32, height: 32 }} />
        </div>
      </div>
    );
  }

  // ─── Error ─────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Topbar title="Assignment" showBack />
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
          }}
        >
          <AlertCircle size={40} color="#EF4444" />
          <p style={{ fontSize: 16, color: 'var(--text-secondary)' }}>{error}</p>
          <button
            onClick={() => router.back()}
            style={{
              padding: '8px 20px',
              background: '#18181B',
              color: 'white',
              border: 'none',
              borderRadius: 20,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // ─── Still Processing ──────────────────────────────────────────────────
  if (!data?.paper && (generationStatus === 'pending' || generationStatus === 'processing')) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Topbar title="Assignment" showBack />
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
              Generating your question paper...
            </h2>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
              {generationMessage || 'This takes 15–30 seconds'}
            </p>
          </div>
          <div style={{ width: '100%', maxWidth: 400, height: 8, background: '#E4E4E7', borderRadius: 4, overflow: 'hidden' }}>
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
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{generationProgress}% complete</p>
        </div>
      </div>
    );
  }

  // ─── Assignment has error ──────────────────────────────────────────────
  if (data?.assignment.status === 'error' && !data.paper) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Topbar title="Assignment" showBack />
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 16,
            padding: 40,
          }}
        >
          <AlertCircle size={48} color="#EF4444" />
          <h2 style={{ fontSize: 20, fontWeight: 700 }}>Generation Failed</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
            {data.assignment.errorMessage || 'Something went wrong during AI generation.'}
          </p>
          <button
            onClick={handleRegenerate}
            disabled={regenerating}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '10px 22px',
              background: '#F97316',
              color: 'white',
              border: 'none',
              borderRadius: 40,
              fontWeight: 600,
              fontSize: 14,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!data?.paper) return null;

  // ─── SUCCESS – Show Question Paper ─────────────────────────────────────
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
      <Topbar title="Create New" showBack />

      {/* AI Banner (Figma Screen 4 style) */}
      <div
        className="no-print"
        style={{
          background: '#1D1D20',
          color: 'white',
          padding: '14px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          borderBottom: '1px solid rgba(255,255,255,0.05)',
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Download size={16} color="white" />
        </div>
        <p style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.4, flex: 1, margin: 0 }}>
          <strong>Certainly, Lakshya!</strong> Here are customized Questions format for your better evaluation standard to download the paper:
        </p>
        <button
          id="btn-download-pdf"
          onClick={handleDownloadPDF}
          className="desktop-header-only"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 16px',
            background: 'white',
            color: '#18181B',
            border: 'none',
            borderRadius: 20,
            fontWeight: 600,
            fontSize: 13,
            cursor: 'pointer',
            fontFamily: 'inherit',
            flexShrink: 0,
          }}
        >
          Download PDF
        </button>
      </div>

      {/* Paper content */}
      <div
        style={{
          flex: 1,
          background: '#F8F8F9',
          padding: '28px 28px 80px',
          overflowY: 'auto',
        }}
        className="mobile-scroll-container"
      >
        <QuestionPaper paper={data.paper} />

        {/* Mobile Action Buttons (Inline so they scroll and don't block floating bottom nav) */}
        <div 
          className="mobile-only-flex" 
          style={{ 
            display: 'none', 
            justifyContent: 'center', 
            gap: 12, 
            marginTop: 24,
            padding: '0 4px'
          }}
        >
          <button
            onClick={handleRegenerate}
            disabled={regenerating}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              padding: '12px 16px',
              background: 'white',
              color: 'var(--text-primary)',
              border: '1px solid var(--border)',
              borderRadius: 24,
              fontWeight: 600,
              fontSize: 13,
              fontFamily: 'inherit',
            }}
          >
            <RefreshCw size={14} style={{ animation: regenerating ? 'spin 1s linear infinite' : 'none' }} />
            Regenerate
          </button>
          <button
            onClick={handleDownloadPDF}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              padding: '12px 16px',
              background: '#18181B',
              color: 'white',
              border: 'none',
              borderRadius: 24,
              fontWeight: 600,
              fontSize: 13,
              fontFamily: 'inherit',
            }}
          >
            <Download size={14} />
            Download PDF
          </button>
        </div>
      </div>

      {/* Action bar (Desktop) */}
      <div
        className="no-print desktop-action-bar"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 'var(--sidebar-width)',
          right: 0,
          background: 'white',
          borderTop: '1px solid var(--border)',
          padding: '14px 28px',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 10,
          zIndex: 20,
        }}
      >
        <button
          id="btn-regenerate"
          onClick={handleRegenerate}
          disabled={regenerating}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 18px',
            background: regenerating ? '#E4E4E7' : 'white',
            color: regenerating ? 'var(--text-muted)' : 'var(--text-primary)',
            border: '1px solid var(--border)',
            borderRadius: 20,
            fontWeight: 600,
            fontSize: 13,
            cursor: regenerating ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit',
          }}
        >
          <RefreshCw size={14} style={{ animation: regenerating ? 'spin 1s linear infinite' : 'none' }} />
          Regenerate
        </button>

        <button
          id="btn-download-pdf-bottom"
          onClick={handleDownloadPDF}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 18px',
            background: '#18181B',
            color: 'white',
            border: 'none',
            borderRadius: 20,
            fontWeight: 600,
            fontSize: 13,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          <Download size={14} />
          Download PDF
        </button>
      </div>

      {/* Responsive layout styles */}
      <style jsx global>{`
        .desktop-action-bar {
          display: flex;
        }

        @media (max-width: 767px) {
          .desktop-action-bar {
            display: none !important;
          }
          .desktop-header-only {
            display: none !important;
          }
          .mobile-scroll-container {
            padding: 16px 12px 120px !important;
          }
          .mobile-only-flex {
            display: flex !important;
          }
        }
      `}</style>
    </div>
  );
}
