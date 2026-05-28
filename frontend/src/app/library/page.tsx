'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Topbar from '@/components/layout/Topbar';
import api from '@/lib/api';
import { Assignment } from '@/types';
import { Search, FileText, Calendar, Layers, Download, Eye } from 'lucide-react';
import { format } from 'date-fns';

export default function LibraryPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [filtered, setFiltered] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterSubject, setFilterSubject] = useState('');

  useEffect(() => {
    api.get<{ success: boolean; data: Assignment[] }>('/api/assignments').then(res => {
      const done = res.data.filter(a => a.status === 'done');
      setAssignments(done);
      setFiltered(done);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let list = assignments;
    if (search) list = list.filter(a =>
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.subject?.toLowerCase().includes(search.toLowerCase())
    );
    if (filterSubject) list = list.filter(a => a.subject === filterSubject);
    setFiltered(list);
  }, [search, filterSubject, assignments]);

  const subjects = [...new Set(assignments.map(a => a.subject).filter(Boolean))];

  function fmtDate(d: string) {
    try { return format(new Date(d), 'dd MMM yyyy'); } catch { return d; }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
      <Topbar title="My Library" />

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
        <h1 style={{ fontSize: 16, fontWeight: 700, color: '#18181B' }}>My Library</h1>
      </div>

      <div className="library-content-container" style={{ flex: 1, background: '#F8F8F9', padding: '28px 32px' }}>
        {/* Header (desktop only, handled by classes) */}
        <div className="library-page-header" style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: '#18181B', marginBottom: 2 }}>My Library</h1>
          <p style={{ fontSize: 13, color: '#71717A' }}>All generated question papers in one place</p>
        </div>

        {/* Filters */}
        <div className="library-filters-row" style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
          <div className="library-search-wrapper" style={{ position: 'relative', flex: 1, maxWidth: 340 }}>
            <Search size={14} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#A1A1AA' }} />
            <input id="input-library-search" placeholder="Search by title or subject…" value={search} onChange={e => setSearch(e.target.value)} style={{ width: '100%', padding: '9px 12px 9px 32px', border: '1px solid #E4E4E7', borderRadius: 20, fontSize: 13, fontFamily: 'inherit', outline: 'none', background: 'white' }} />
          </div>
          {subjects.length > 0 && (
            <select id="select-library-subject" value={filterSubject} onChange={e => setFilterSubject(e.target.value)} style={{ padding: '9px 14px', border: '1px solid #E4E4E7', borderRadius: 20, fontSize: 13, fontFamily: 'inherit', background: 'white', color: '#18181B', cursor: 'pointer', outline: 'none' }}>
              <option value="">All Subjects</option>
              {subjects.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          )}
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 60 }}><div className="spinner" style={{ width: 32, height: 32 }} /></div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', paddingTop: 80, paddingBottom: 100 }}>
            <div style={{ width: 64, height: 64, borderRadius: 16, background: '#EDE9FE', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <FileText size={28} color="#7C3AED" />
            </div>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>
              {assignments.length === 0 ? 'No papers generated yet' : 'No results found'}
            </h2>
            <p style={{ fontSize: 13, color: '#71717A', maxWidth: 300, margin: '0 auto' }}>
              {assignments.length === 0
                ? 'Create an assignment and generate a paper — it will appear here.'
                : 'Try adjusting your search or filter.'}
            </p>
            {assignments.length === 0 && (
              <Link href="/assignments/create" style={{ textDecoration: 'none' }}>
                <button style={{ marginTop: 20, padding: '9px 20px', background: '#18181B', color: 'white', border: 'none', borderRadius: 40, fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
                  Create Assignment
                </button>
              </Link>
            )}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {filtered.map(a => (
              <div key={a._id} style={{ background: 'white', borderRadius: 12, border: '1px solid #E4E4E7', padding: '20px', transition: 'all 0.2s', cursor: 'default' }}
                onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)'; (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'; (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'; }}>
                {/* Subject tag */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <span style={{ background: '#EDE9FE', color: '#7C3AED', padding: '3px 8px', borderRadius: 10, fontSize: 11, fontWeight: 600 }}>{a.subject}</span>
                  <span style={{ fontSize: 11, color: '#71717A' }}>Class {a.className}</span>
                </div>
                {/* Title */}
                <h3 style={{ fontSize: 15, fontWeight: 700, color: '#18181B', marginBottom: 8, lineHeight: 1.4 }}>{a.title}</h3>
                {/* Metadata */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#71717A' }}>
                    <Layers size={12} />
                    <span>{a.questionTypes.map(qt => `${qt.count} ${qt.type.split(' ')[0]}`).join(', ')}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#71717A' }}>
                    <Calendar size={12} />
                    <span>Generated {fmtDate(a.createdAt)}</span>
                  </div>
                </div>
                {/* Actions */}
                <div style={{ display: 'flex', gap: 8 }}>
                  <Link href={`/assignments/${a._id}`} style={{ textDecoration: 'none', flex: 1 }}>
                    <button style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, padding: '8px', background: '#18181B', color: 'white', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
                      <Eye size={13} /> View Paper
                    </button>
                  </Link>
                  <a href={`${process.env.NEXT_PUBLIC_API_URL}/api/assignments/${a._id}/pdf`} download>
                    <button id={`btn-download-${a._id}`} title="Download PDF" style={{ padding: '8px 10px', background: 'white', color: '#18181B', border: '1px solid #E4E4E7', borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                      <Download size={13} />
                    </button>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Stats bar */}
        {!loading && assignments.length > 0 && (
          <div style={{ display: 'flex', gap: 24, marginTop: 32, padding: '16px 20px', background: 'white', borderRadius: 12, border: '1px solid #E4E4E7', flexWrap: 'wrap' }} className="library-stats-bar">
            {[
              { label: 'Total Papers', value: assignments.length },
              { label: 'Subjects', value: subjects.length },
              { label: 'Total Questions', value: assignments.reduce((s, a) => s + a.questionTypes.reduce((ss, qt) => ss + qt.count, 0), 0) },
              { label: 'Total Marks', value: assignments.reduce((s, a) => s + a.questionTypes.reduce((ss, qt) => ss + qt.count * qt.marks, 0), 0) },
            ].map(({ label, value }) => (
              <div key={label} style={{ flex: '1 1 120px' }}>
                <p style={{ fontSize: 20, fontWeight: 800, color: '#18181B' }}>{value}</p>
                <p style={{ fontSize: 12, color: '#71717A' }}>{label}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Responsive layout styles */}
      <style jsx global>{`
        @media (max-width: 767px) {
          .mobile-only-header {
            display: flex !important;
          }
          .library-content-container {
            padding: 16px 12px 120px !important;
          }
          .library-page-header {
            display: none !important;
          }
          .library-filters-row {
            flex-direction: column !important;
            align-items: stretch !important;
            gap: 10px !important;
            margin-bottom: 20px !important;
          }
          .library-search-wrapper {
            max-width: none !important;
            width: 100% !important;
          }
          .library-filters-row select {
            width: 100% !important;
          }
          .library-stats-bar {
            gap: 16px !important;
            margin-top: 24px !important;
            padding: 14px 16px !important;
          }
        }
      `}</style>
    </div>
  );
}
