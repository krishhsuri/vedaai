'use client';

import { ArrowLeft, Bell, ChevronDown, LayoutGrid } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface TopbarProps {
  title?: string;
  showBack?: boolean;
}

export default function Topbar({ title = 'Assignment', showBack = false }: TopbarProps) {
  const router = useRouter();

  return (
    <header
      className="desktop-topbar"
      style={{
        height: 'var(--topbar-height)',
        background: 'var(--bg-white)',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        position: 'sticky',
        top: 0,
        zIndex: 30,
      }}
    >
      {/* Left */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {showBack && (
          <button
            id="btn-topbar-back"
            onClick={() => router.back()}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              padding: 4,
              borderRadius: 6,
              transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.background = '#F4F4F5')}
            onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.background = 'none')}
          >
            <ArrowLeft size={18} />
          </button>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)' }}>
          <LayoutGrid size={16} />
          <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>{title}</span>
        </div>
      </div>

      {/* Right */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {/* Notification bell */}
        <div style={{ position: 'relative' }}>
          <button
            id="btn-notifications"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              display: 'flex',
              padding: 4,
            }}
          >
            <Bell size={20} />
          </button>
          <span
            style={{
              position: 'absolute',
              top: 2,
              right: 2,
              width: 8,
              height: 8,
              background: '#EF4444',
              borderRadius: '50%',
              border: '2px solid white',
            }}
          />
        </div>

        {/* User */}
        <button
          id="btn-user-menu"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #F97316, #7C3AED)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 700,
              fontSize: 12,
            }}
          >
            JD
          </div>
          <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>John Doe</span>
          <ChevronDown size={14} color="var(--text-secondary)" />
        </button>
      </div>
    </header>
  );
}
