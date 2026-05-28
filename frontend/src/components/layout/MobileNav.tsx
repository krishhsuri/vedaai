'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  Library,
  Sparkles,
  Users,
  Settings,
  Bell,
  Menu,
  X,
} from 'lucide-react';
import api from '@/lib/api';

const bottomNavItems = [
  { label: 'Home', href: '/', icon: LayoutDashboard },
  { label: 'Assignments', href: '/assignments', icon: FileText },
  { label: 'Library', href: '/library', icon: Library },
  { label: 'AI Toolkit', href: '/toolkit', icon: Sparkles },
];

const drawerItems = [
  { label: 'Home', href: '/', icon: LayoutDashboard },
  { label: 'My Groups', href: '/groups', icon: Users },
  { label: 'Assignments', href: '/assignments', icon: FileText },
  { label: 'My Library', href: '/library', icon: Library },
  { label: "AI Teacher's Toolkit", href: '/toolkit', icon: Sparkles },
  { label: 'Settings', href: '/settings', icon: Settings },
];

export default function MobileNav() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [teacherName, setTeacherName] = useState('John Doe');

  useEffect(() => {
    api.get<{ success: boolean; data: any }>('/api/settings')
      .then((res) => {
        if (res.data?.name) setTeacherName(res.data.name);
      })
      .catch(() => {});
  }, [pathname]);

  // Close drawer on path change
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  return (
    <>
      {/* ── MOBILE HEADER ── */}
      <header
        style={{
          display: 'none', // Managed by media queries in layout
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 16px',
          background: 'white',
          position: 'fixed',
          top: 12,
          left: 12,
          right: 12,
          height: 56,
          zIndex: 50,
          borderRadius: 14,
          boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
          border: '1px solid rgba(0,0,0,0.04)',
        }}
        className="mobile-only-flex"
      >
        {/* Logo */}
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
          <div
            style={{
              width: 32,
              height: 32,
              background: '#18181B',
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 900,
              fontSize: 18,
              fontFamily: 'system-ui, sans-serif',
            }}
          >
            V
          </div>
          <span style={{ fontWeight: 800, fontSize: 17, color: 'var(--text-primary)' }}>
            VedaAI
          </span>
        </Link>

        {/* Right Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {/* Bell Icon with Dot */}
          <div style={{ position: 'relative', cursor: 'pointer', display: 'flex' }}>
            <Bell size={20} color="var(--text-primary)" strokeWidth={1.75} />
            <span
              style={{
                position: 'absolute',
                top: -1,
                right: -1,
                width: 7,
                height: 7,
                background: '#EF4444',
                borderRadius: '50%',
                border: '1.5px solid white',
              }}
            />
          </div>

          {/* User Avatar */}
          <Link href="/settings" style={{ display: 'flex' }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                overflow: 'hidden',
                border: '1.5px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #7C3AED, #4F46E5)',
              }}
            >
              <img 
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop"
                alt="Teacher Profile"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <span style={{ color: 'white', fontWeight: 700, fontSize: 10, display: 'block' }}>
                {teacherName
                  .split(' ')
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()}
              </span>
            </div>
          </Link>

          {/* Hamburger Menu Toggle */}
          <button
            id="btn-mobile-menu"
            onClick={() => setDrawerOpen(true)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 0,
              display: 'flex',
              color: 'var(--text-primary)',
            }}
          >
            <Menu size={22} strokeWidth={2} />
          </button>
        </div>
      </header>

      {/* ── BOTTOM NAVIGATION PILL BAR ── */}
      <nav
        style={{
          display: 'none', // Managed by media queries in layout
          position: 'fixed',
          bottom: 16,
          left: 16,
          right: 16,
          height: 64,
          background: '#18181B',
          borderRadius: 40,
          boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
          zIndex: 48,
          alignItems: 'center',
          justifyContent: 'space-around',
          padding: '0 10px',
        }}
        className="mobile-only-flex"
      >
        {bottomNavItems.map(({ label, href, icon: Icon }) => {
          const isActive = href === '/'
            ? pathname === '/'
            : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                textDecoration: 'none',
                color: isActive ? '#FFFFFF' : '#A1A1AA',
                fontSize: 10,
                fontWeight: isActive ? 600 : 400,
                flex: 1,
                justifyContent: 'center',
                height: '100%',
                transition: 'color 0.15s',
              }}
            >
              <Icon size={18} strokeWidth={isActive ? 2.25 : 1.75} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* ── DRAWER DRAWER OVERLAY ── */}
      {drawerOpen && (
        <>
          {/* Backdrop */}
          <div
            onClick={() => setDrawerOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.4)',
              backdropFilter: 'blur(2px)',
              zIndex: 100,
              animation: 'fadeIn 0.2s ease',
            }}
          />

          {/* Drawer Panel */}
          <div
            style={{
              position: 'fixed',
              top: 0,
              right: 0,
              bottom: 0,
              width: 260,
              background: 'white',
              zIndex: 101,
              boxShadow: '-10px 0 30px rgba(0,0,0,0.15)',
              padding: '24px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: 24,
              animation: 'slideInRight 0.25s ease both',
            }}
          >
            {/* Drawer Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 16, fontWeight: 700 }}>Menu Navigation</strong>
              <button
                onClick={() => setDrawerOpen(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-secondary)',
                  padding: 0,
                  display: 'flex',
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Drawer Links */}
            <nav style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
              {drawerItems.map(({ label, href, icon: Icon }) => {
                const isActive = href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(href);

                return (
                  <Link
                    key={href}
                    href={href}
                    style={{ textDecoration: 'none' }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-sm)',
                        background: isActive ? '#F4F4F5' : 'transparent',
                        color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                        fontWeight: isActive ? 600 : 400,
                        fontSize: 14,
                      }}
                    >
                      <Icon size={16} />
                      {label}
                    </div>
                  </Link>
                );
              })}
            </nav>

            {/* Bottom info */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16, fontSize: 11, color: 'var(--text-muted)' }}>
              Logged in as <strong>{teacherName}</strong>
            </div>
          </div>
        </>
      )}

      {/* Inject custom mobile utility styles */}
      <style jsx global>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        @media (max-width: 767px) {
          .mobile-only-flex {
            display: flex !important;
          }
        }
      `}</style>
    </>
  );
}
