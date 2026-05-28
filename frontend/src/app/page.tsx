'use client';

import { useEffect, useState } from 'react';
import Topbar from '@/components/layout/Topbar';
import api from '@/lib/api';
import { LayoutDashboard, Sparkles, FileText, Users, LogIn } from 'lucide-react';
import Link from 'next/link';

interface Stats {
  totalAssignments: number;
  generatedPapers: number;
  activeGroups: number;
  teacherName: string;
}

export default function HomePage() {
  const [stats, setStats] = useState<Stats>({
    totalAssignments: 0,
    generatedPapers: 0,
    activeGroups: 0,
    teacherName: 'Teacher',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const [assignmentsRes, groupsRes, settingsRes] = await Promise.all([
          api.get<{ success: boolean; data: any[] }>('/api/assignments').catch(() => ({ data: [] })),
          api.get<{ success: boolean; data: any[] }>('/api/groups').catch(() => ({ data: [] })),
          api.get<{ success: boolean; data: any }>('/api/settings').catch(() => ({ data: null })),
        ]);

        const assignments = assignmentsRes?.data || [];
        const groups = groupsRes?.data || [];
        const settings = settingsRes?.data || null;

        setStats({
          totalAssignments: assignments.length,
          generatedPapers: assignments.filter((a) => a.status === 'done').length,
          activeGroups: groups.length,
          teacherName: settings?.name?.split(' ')[0] || 'Teacher',
        });
      } catch (err) {
        console.error('Failed to load dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
      <Topbar title="Home" />
      <div className="home-content-container" style={{ flex: 1, background: '#F8F8F9', padding: '32px 32px' }}>
        {/* Welcome header */}
        <div style={{ marginBottom: 32 }} className="welcome-header">
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#18181B', marginBottom: 6 }}>
            Welcome back, {stats.teacherName} 👋
          </h1>
          <p style={{ fontSize: 14, color: '#71717A' }}>
            Here&apos;s what&apos;s happening in your workspace.
          </p>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
            <div className="spinner" style={{ width: 28, height: 28 }} />
          </div>
        ) : (
          <>
            {/* Quick stats */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                gap: 16,
                marginBottom: 32,
              }}
            >
              {[
                { label: 'Total Assignments', value: stats.totalAssignments, icon: FileText, color: '#F97316' },
                { label: 'Generated Papers', value: stats.generatedPapers, icon: Sparkles, color: '#7C3AED' },
                { label: 'Active Groups', value: stats.activeGroups, icon: Users, color: '#0EA5E9' },
                { label: 'Completion Rate', value: `${stats.totalAssignments ? Math.round((stats.generatedPapers / stats.totalAssignments) * 100) : 0}%`, icon: LayoutDashboard, color: '#22C55E' },
              ].map(({ label, value, icon: Icon, color }) => (
                <div
                  key={label}
                  style={{
                    background: 'white',
                    borderRadius: 12,
                    border: '1px solid #E4E4E7',
                    padding: '20px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                  }}
                >
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 10,
                      background: `${color}15`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={20} color={color} />
                  </div>
                  <div>
                    <p style={{ fontSize: 22, fontWeight: 800, color: '#18181B', lineHeight: 1 }}>{value}</p>
                    <p style={{ fontSize: 12, color: '#71717A', marginTop: 3 }}>{label}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA & Actions */}
            <div className="home-cta-grid">
              <div
                style={{
                  background: 'linear-gradient(135deg, #18181B, #27272A)',
                  borderRadius: 16,
                  padding: '32px 36px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 24,
                }}
                className="cta-banner-card"
              >
                <div>
                  <h2 style={{ fontSize: 20, fontWeight: 700, color: 'white', marginBottom: 6 }}>
                    Create your first AI question paper
                  </h2>
                  <p style={{ fontSize: 14, color: '#A1A1AA', maxWidth: 400 }}>
                    Set up an assignment and let Gemini AI generate a structured, print-ready question paper in seconds.
                  </p>
                </div>
                <Link href="/assignments/create" style={{ textDecoration: 'none', width: 'fit-content' }}>
                  <button
                    id="btn-home-create-assignment"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '12px 22px',
                      background: '#F97316',
                      color: 'white',
                      border: 'none',
                      borderRadius: 40,
                      fontWeight: 700,
                      fontSize: 14,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <Sparkles size={15} />
                    Create Assignment
                  </button>
                </Link>
              </div>

              {/* Quick links card */}
              <div
                style={{
                  background: 'white',
                  borderRadius: 16,
                  border: '1px solid #E4E4E7',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16,
                }}
              >
                <h3 style={{ fontSize: 15, fontWeight: 700, color: '#18181B' }}>Quick Navigation</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[
                    { label: 'View Assignments', href: '/assignments', icon: FileText },
                    { label: 'Manage Groups', href: '/groups', icon: Users },
                    { label: "AI Teacher's Toolkit", href: '/toolkit', icon: Sparkles },
                  ].map(({ label, href, icon: Icon }) => (
                    <Link key={label} href={href} style={{ textDecoration: 'none' }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '12px 14px',
                          borderRadius: 8,
                          background: '#F8F8F9',
                          border: '1px solid #E4E4E7',
                          color: '#18181B',
                          fontSize: 13,
                          fontWeight: 600,
                          cursor: 'pointer',
                          transition: 'all 0.15s',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = '#F4F4F5';
                          e.currentTarget.style.transform = 'translateX(2px)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = '#F8F8F9';
                          e.currentTarget.style.transform = 'none';
                        }}
                      >
                        <Icon size={16} />
                        {label}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Responsive layout styles */}
      <style jsx global>{`
        .home-cta-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 24px;
        }

        @media (max-width: 767px) {
          .home-content-container {
            padding: 16px 12px 120px !important;
          }
          .welcome-header {
            margin-bottom: 20px !important;
          }
          .welcome-header h1 {
            font-size: 20px !important;
          }
          .home-cta-grid {
            grid-template-columns: 1fr !important;
            gap: 16px !important;
          }
          .cta-banner-card {
            padding: 24px !important;
          }
          .cta-banner-card h2 {
            font-size: 17px !important;
          }
        }
      `}</style>
    </div>
  );
}
