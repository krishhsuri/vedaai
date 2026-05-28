'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Filter, Plus, ArrowLeft } from 'lucide-react';
import Topbar from '@/components/layout/Topbar';
import AssignmentCard from '@/components/assignments/AssignmentCard';
import { Assignment } from '@/types';
import api from '@/lib/api';

export default function AssignmentsPage() {
  const router = useRouter();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [filtered, setFiltered] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchAssignments = useCallback(async () => {
    try {
      const res = await api.get<{ success: boolean; data: Assignment[] }>('/api/assignments');
      setAssignments(res.data);
      setFiltered(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssignments();
  }, [fetchAssignments]);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(
      assignments.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.subject?.toLowerCase().includes(q)
      )
    );
  }, [search, assignments]);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this assignment?')) return;
    try {
      await api.delete(`/api/assignments/${id}`);
      setAssignments((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      alert('Failed to delete assignment');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
      <Topbar title="Assignment" showBack />

      {loading ? (
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div className="spinner" style={{ width: 32, height: 32 }} />
        </div>
      ) : assignments.length === 0 ? (
        /* ─── Empty State (Screen 1) ─────────────────────────────── */
        <div
          className="mobile-full-width"
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '40px 24px 100px',
          }}
        >
          {/* Illustration */}
          <div style={{ position: 'relative', marginBottom: 32 }}>
            <div
              style={{
                width: 180,
                height: 180,
                background: '#E2E2E6',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
              }}
            >
              {/* Star decorations around circle */}
              <div style={{ position: 'absolute', top: 20, left: 16, color: '#475569', fontSize: 18, transform: 'rotate(-15deg)' }}>✦</div>
              <div style={{ position: 'absolute', bottom: 30, left: 24, color: '#0EA5E9', fontSize: 14 }}>✦</div>
              <div style={{ position: 'absolute', top: 50, right: 12, color: '#3B82F6', fontSize: 12 }}>●</div>
              <div style={{ position: 'absolute', top: 10, right: 30, color: '#94A3B8', fontSize: 20 }}>✦</div>

              {/* Document Sheet */}
              <div
                style={{
                  width: 90,
                  height: 116,
                  background: 'white',
                  borderRadius: 10,
                  boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                  padding: '16px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  position: 'absolute',
                  top: '46%',
                  left: '46%',
                  transform: 'translate(-50%, -50%)',
                }}
              >
                <div style={{ height: 6, width: '40%', background: '#18181B', borderRadius: 3 }} />
                <div style={{ height: 5, width: '80%', background: '#E4E4E7', borderRadius: 2 }} />
                <div style={{ height: 5, width: '70%', background: '#E4E4E7', borderRadius: 2 }} />
                <div style={{ height: 5, width: '85%', background: '#E4E4E7', borderRadius: 2 }} />
                <div style={{ height: 5, width: '50%', background: '#E4E4E7', borderRadius: 2 }} />
              </div>

              {/* Magnifier Glass */}
              <div
                style={{
                  position: 'absolute',
                  top: '52%',
                  left: '52%',
                  width: 72,
                  height: 72,
                  borderRadius: '50%',
                  border: '5px solid #D4D4D8',
                  background: 'rgba(255, 255, 255, 0.45)',
                  backdropFilter: 'blur(1px)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 8px 16px rgba(0,0,0,0.06)',
                }}
              >
                {/* Red X Badge inside magnifying glass */}
                <div
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: '50%',
                    background: '#EF4444',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 6px rgba(239, 68, 68, 0.3)',
                  }}
                >
                  <span style={{ color: 'white', fontWeight: 800, fontSize: 13, transform: 'scale(0.85)' }}>✕</span>
                </div>
                {/* Magnifier Handle */}
                <div
                  style={{
                    width: 7,
                    height: 30,
                    background: '#D4D4D8',
                    borderRadius: 3,
                    position: 'absolute',
                    bottom: -18,
                    right: -13,
                    transform: 'rotate(-45deg)',
                  }}
                />
              </div>
            </div>
          </div>

          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8, color: '#18181B' }}>No assignments yet</h2>
          <p
            style={{
              fontSize: 14,
              color: 'var(--text-secondary)',
              textAlign: 'center',
              maxWidth: 380,
              lineHeight: 1.6,
              marginBottom: 28,
            }}
          >
            Create your first assignment to start collecting and grading student submissions. You can set up rubrics, define marking criteria, and let AI assist with grading.
          </p>

          <Link href="/assignments/create" style={{ textDecoration: 'none' }}>
            <button
              id="btn-create-first-assignment"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '12px 24px',
                background: '#18181B',
                color: 'white',
                border: 'none',
                borderRadius: 40,
                fontWeight: 600,
                fontSize: 15,
                cursor: 'pointer',
                fontFamily: 'inherit',
                transition: 'all 0.2s',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              }}
              onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.background = '#27272A')}
              onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.background = '#18181B')}
            >
              <Plus size={16} />
              Create Your First Assignment
            </button>
          </Link>
        </div>
      ) : (
        /* ─── Filled State (Screen 2) ────────────────────────────── */
        <div className="mobile-full-width" style={{ flex: 1, padding: '24px 28px 100px' }}>
          
          {/* Custom Mobile Header (Figma style) */}
          <div 
            className="mobile-only-header" 
            style={{ 
              display: 'none', 
              alignItems: 'center', 
              justifyContent: 'center', 
              position: 'relative', 
              padding: '8px 0 20px', 
              width: '100%',
              marginBottom: 12
            }}
          >
            <button
              onClick={() => router.back()}
              style={{
                position: 'absolute',
                left: 0,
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
            <h1 style={{ fontSize: 16, fontWeight: 700, color: '#18181B' }}>Assignments</h1>
          </div>

          {/* Desktop page header */}
          <div className="desktop-header-only" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: '#22C55E',
                  display: 'inline-block',
                }}
              />
              <h1 style={{ fontSize: 20, fontWeight: 700 }}>Assignments</h1>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginLeft: 18 }}>
              Manage and create assignments for your classes.
            </p>
          </div>

          {/* Filter + Search bar */}
          <div className="search-filter-container">
            <button
              id="btn-filter"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '10px 18px',
                background: 'white',
                border: '1px solid var(--border)',
                borderRadius: 24,
                fontSize: 13,
                fontWeight: 500,
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                fontFamily: 'inherit',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
              }}
            >
              <Filter size={14} />
              Filter
            </button>

            <div className="search-input-wrapper">
              <Search
                size={15}
                style={{
                  position: 'absolute',
                  left: 14,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                id="input-search-assignment"
                type="text"
                placeholder="Search Name"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px 10px 38px',
                  background: 'white',
                  border: '1px solid var(--border)',
                  borderRadius: 24,
                  fontSize: 13,
                  color: 'var(--text-primary)',
                  outline: 'none',
                  fontFamily: 'inherit',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                }}
              />
            </div>
          </div>

          {/* Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: 16,
            }}
          >
            {filtered.map((assignment) => (
              <AssignmentCard
                key={assignment._id}
                assignment={assignment}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </div>
      )}

      {/* Floating Create button FAB (Screen 1 & Screen 2) */}
      <Link href="/assignments/create" style={{ textDecoration: 'none' }}>
        <button id="btn-create-assignment-fab" className="fab-create">
          <Plus size={20} strokeWidth={2.5} />
          <span className="fab-text">Create Assignment</span>
        </button>
      </Link>

      {/* Responsive layout styles */}
      <style jsx global>{`
        .search-filter-container {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
          width: 100%;
        }
        .search-input-wrapper {
          flex: 1;
          position: relative;
          max-width: 360px;
        }
        .desktop-header-only {
          display: block;
        }
        .mobile-only-header {
          display: none;
        }

        .fab-create {
          position: fixed;
          bottom: 28px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 24px;
          background: #18181B;
          color: white;
          border: none;
          border-radius: 40px;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          box-shadow: var(--shadow-lg);
          transition: all 0.2s;
          z-index: 20;
        }
        .fab-create:hover {
          transform: translateX(-50%) scale(1.04);
          background: #27272A;
        }

        @media (max-width: 767px) {
          .desktop-header-only {
            display: none !important;
          }
          .mobile-only-header {
            display: flex !important;
          }
          .search-filter-container {
            flex-wrap: nowrap !important;
          }
          .search-input-wrapper {
            max-width: none !important;
          }

          .fab-create {
            bottom: 96px !important;
            right: 20px !important;
            left: auto !important;
            transform: none !important;
            width: 50px !important;
            height: 50px !important;
            padding: 0 !important;
            background: white !important;
            color: #F97316 !important;
            border-radius: 50% !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            box-shadow: 0 4px 16px rgba(0,0,0,0.15) !important;
            border: 1px solid rgba(0,0,0,0.05) !important;
          }
          .fab-create:hover {
            transform: scale(1.06) !important;
            background: #FAFAFA !important;
          }
          .fab-text {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
