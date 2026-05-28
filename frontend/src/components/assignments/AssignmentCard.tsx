'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MoreVertical, Eye, Trash2, Calendar, ClipboardList } from 'lucide-react';
import { Assignment } from '@/types';
import { format } from 'date-fns';

interface AssignmentCardProps {
  assignment: Assignment;
  onDelete: (id: string) => void;
}

const statusColors: Record<Assignment['status'], { bg: string; color: string; label: string }> = {
  pending: { bg: '#FEF9C3', color: '#854D0E', label: 'Pending' },
  processing: { bg: '#DBEAFE', color: '#1D4ED8', label: 'Generating...' },
  done: { bg: '#DCFCE7', color: '#166534', label: 'Ready' },
  error: { bg: '#FEE2E2', color: '#991B1B', label: 'Error' },
};

export default function AssignmentCard({ assignment, onDelete }: AssignmentCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const statusStyle = statusColors[assignment.status];

  const formatDate = (dateStr: string) => {
    try {
      return format(new Date(dateStr), 'dd-MM-yyyy');
    } catch {
      return dateStr;
    }
  };

  return (
    <div
      style={{
        background: 'var(--bg-white)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border)',
        padding: '20px 20px 16px',
        position: 'relative',
        transition: 'all 0.2s',
        cursor: 'pointer',
        animation: 'fadeIn 0.3s ease both',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--shadow-md)';
        (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
        (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
      }}
    >
      {/* Header row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <Link
          href={`/assignments/${assignment._id}`}
          style={{ textDecoration: 'none', flex: 1 }}
        >
          <h3
            style={{
              fontSize: 15,
              fontWeight: 700,
              color: 'var(--text-primary)',
              textDecoration: 'underline',
              textUnderlineOffset: 3,
              lineHeight: 1.4,
              cursor: 'pointer',
            }}
          >
            {assignment.title}
          </h3>
        </Link>

        {/* Menu */}
        <div style={{ position: 'relative', flexShrink: 0, marginLeft: 8 }}>
          <button
            id={`btn-menu-${assignment._id}`}
            onClick={() => setMenuOpen(!menuOpen)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              padding: 4,
              borderRadius: 4,
              display: 'flex',
            }}
          >
            <MoreVertical size={18} />
          </button>

          {menuOpen && (
            <>
              {/* Backdrop */}
              <div
                style={{ position: 'fixed', inset: 0, zIndex: 9 }}
                onClick={() => setMenuOpen(false)}
              />
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 30,
                  background: 'white',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border)',
                  boxShadow: 'var(--shadow-lg)',
                  zIndex: 10,
                  minWidth: 160,
                  overflow: 'hidden',
                  animation: 'fadeIn 0.15s ease both',
                }}
              >
                <Link
                  href={`/assignments/${assignment._id}`}
                  style={{ textDecoration: 'none' }}
                  onClick={() => setMenuOpen(false)}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '10px 14px',
                      fontSize: 13,
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.background = '#F4F4F5')}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.background = 'none')}
                  >
                    <Eye size={14} />
                    View Assignment
                  </div>
                </Link>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '10px 14px',
                    fontSize: 13,
                    color: '#EF4444',
                    cursor: 'pointer',
                  }}
                  onClick={() => { onDelete(assignment._id); setMenuOpen(false); }}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.background = '#FEF2F2')}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.background = 'none')}
                >
                  <Trash2 size={14} />
                  Delete
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Status badge */}
      <div style={{ marginBottom: 12 }}>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '3px 8px',
            borderRadius: 20,
            fontSize: 11,
            fontWeight: 600,
            background: statusStyle.bg,
            color: statusStyle.color,
          }}
        >
          {assignment.status === 'processing' && (
            <span style={{ marginRight: 4, display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: 'currentColor', animation: 'pulse-soft 1.5s infinite' }} />
          )}
          {statusStyle.label}
        </span>
      </div>

      {/* Dates */}
      <div 
        style={{ 
          display: 'flex', 
          flexWrap: 'wrap',
          columnGap: 16,
          rowGap: 4,
          fontSize: 12, 
          color: 'var(--text-secondary)',
          marginTop: 4,
        }}
      >
        <span>
          <strong>Assigned on :</strong> {formatDate(assignment.createdAt)}
        </span>
        {assignment.dueDate && (
          <span>
            <strong>Due :</strong> {formatDate(assignment.dueDate)}
          </span>
        )}
      </div>
    </div>
  );
}
