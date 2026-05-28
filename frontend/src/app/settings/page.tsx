'use client';

import { useEffect, useState } from 'react';
import Topbar from '@/components/layout/Topbar';
import api from '@/lib/api';
import { Save, User, School, Bell, Palette, Plus, X, CheckCircle } from 'lucide-react';

interface Settings {
  name: string; email: string; school: string; designation: string;
  subjects: string[]; defaultClass: string; theme: string;
  emailNotifications: boolean; autoSave: boolean;
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 12px', border: '1px solid #E4E4E7',
  borderRadius: 8, fontSize: 14, fontFamily: 'inherit', color: '#18181B',
  background: 'white', outline: 'none',
};
const labelStyle: React.CSSProperties = {
  fontSize: 12, fontWeight: 600, color: '#18181B', display: 'block', marginBottom: 6,
};

const SECTIONS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'school', label: 'School', icon: School },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Appearance', icon: Palette },
];

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeSection, setActiveSection] = useState('profile');
  const [newSubject, setNewSubject] = useState('');

  useEffect(() => {
    api.get<{ success: boolean; data: Settings }>('/api/settings')
      .then(res => setSettings(res.data))
      .finally(() => setLoading(false));
  }, []);

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSettings(prev => prev ? { ...prev, [key]: value } : prev);
  }

  async function save() {
    if (!settings) return;
    setSaving(true);
    try {
      const res = await api.post<{ success: boolean; data: Settings }>('/api/settings', settings);
      setSettings(res.data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally { setSaving(false); }
  }

  function addSubject() {
    if (!newSubject.trim() || !settings) return;
    update('subjects', [...settings.subjects, newSubject.trim()]);
    setNewSubject('');
  }

  function removeSubject(s: string) {
    if (!settings) return;
    update('subjects', settings.subjects.filter(x => x !== s));
  }

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Topbar title="Settings" />
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner" style={{ width: 32, height: 32 }} />
      </div>
    </div>
  );

  if (!settings) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
      <Topbar title="Settings" />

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
        <h1 style={{ fontSize: 16, fontWeight: 700, color: '#18181B' }}>Settings</h1>
      </div>

      <div className="settings-content-container" style={{ flex: 1, background: '#F8F8F9', padding: '28px 32px' }}>
        <div className="settings-layout-wrapper" style={{ display: 'flex', gap: 24, maxWidth: 900 }}>
 
          {/* Sidebar nav (converted to tabs row on mobile) */}
          <div className="settings-nav-sidebar" style={{ width: 180, flexShrink: 0 }}>
            <nav className="settings-nav-pill-list" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {SECTIONS.map(({ id, label, icon: Icon }) => (
                <button key={id} id={`btn-settings-${id}`} onClick={() => setActiveSection(id)}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 8, border: 'none', background: activeSection === id ? '#18181B' : 'transparent', color: activeSection === id ? 'white' : '#52525B', fontSize: 13, fontWeight: activeSection === id ? 600 : 400, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left', width: '100%', whiteSpace: 'nowrap' }}>
                  <Icon size={15} />
                  {label}
                </button>
              ))}
            </nav>
          </div>
 
          {/* Content */}
          <div style={{ flex: 1 }} className="settings-content-panel">
            {/* Profile */}
            {activeSection === 'profile' && (
              <Card title="Profile Information" subtitle="Update your personal details">
                <div className="settings-grid-2" style={{ marginBottom: 16 }}>
                  <div>
                    <label style={labelStyle}>Full Name</label>
                    <input style={inputStyle} value={settings.name} onChange={e => update('name', e.target.value)} />
                  </div>
                  <div>
                    <label style={labelStyle}>Email Address</label>
                    <input style={inputStyle} type="email" value={settings.email} onChange={e => update('email', e.target.value)} />
                  </div>
                </div>
                <div className="settings-grid-2" style={{ marginBottom: 16 }}>
                  <div>
                    <label style={labelStyle}>Designation</label>
                    <input style={inputStyle} placeholder="e.g. Senior Teacher" value={settings.designation} onChange={e => update('designation', e.target.value)} />
                  </div>
                  <div>
                    <label style={labelStyle}>Default Class</label>
                    <input style={inputStyle} placeholder="e.g. 10th" value={settings.defaultClass} onChange={e => update('defaultClass', e.target.value)} />
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>Subjects You Teach</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                    {settings.subjects.map(s => (
                      <span key={s} style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#F4F4F5', border: '1px solid #E4E4E7', padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500 }}>
                        {s}
                        <button onClick={() => removeSubject(s)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#71717A', padding: 0, display: 'flex' }}><X size={12} /></button>
                      </span>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input style={{ ...inputStyle, flex: 1 }} placeholder="Add subject…" value={newSubject}
                      onChange={e => setNewSubject(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && addSubject()} />
                    <button id="btn-add-subject" onClick={addSubject} style={{ padding: '0 14px', background: '#18181B', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                      <Plus size={15} />
                    </button>
                  </div>
                </div>
              </Card>
            )}
 
            {/* School */}
            {activeSection === 'school' && (
              <Card title="School Information" subtitle="Your school's details used on question papers">
                <div style={{ marginBottom: 16 }}>
                  <label style={labelStyle}>School Name</label>
                  <input style={inputStyle} value={settings.school} onChange={e => update('school', e.target.value)} />
                  <p style={{ fontSize: 11, color: '#71717A', marginTop: 5 }}>This appears on all generated question papers.</p>
                </div>
                <div style={{ padding: '16px', background: '#F8F8F9', borderRadius: 8, border: '1px solid #E4E4E7' }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: '#18181B', marginBottom: 4 }}>Preview on question paper</p>
                  <div style={{ background: 'white', border: '1px solid #E4E4E7', borderRadius: 6, padding: '14px', textAlign: 'center' }}>
                    <p style={{ fontSize: 15, fontWeight: 800, color: '#18181B' }}>{settings.school}</p>
                    <p style={{ fontSize: 12, color: '#71717A', marginTop: 2 }}>Subject: {settings.subjects[0] || 'Physics'} | Class: {settings.defaultClass || '10th'}</p>
                  </div>
                </div>
              </Card>
            )}
 
            {/* Notifications */}
            {activeSection === 'notifications' && (
              <Card title="Notification Preferences" subtitle="Control how you receive updates">
                <Toggle
                  id="toggle-email-notifications"
                  label="Email Notifications"
                  description="Get notified when your AI paper generation completes"
                  value={settings.emailNotifications}
                  onChange={v => update('emailNotifications', v)}
                />
                <Toggle
                  id="toggle-auto-save"
                  label="Auto Save"
                  description="Automatically save form progress while creating assignments"
                  value={settings.autoSave}
                  onChange={v => update('autoSave', v)}
                />
              </Card>
            )}
 
            {/* Appearance */}
            {activeSection === 'appearance' && (
              <Card title="Appearance" subtitle="Customise how VedaAI looks">
                <label style={labelStyle}>Theme</label>
                <div style={{ display: 'flex', gap: 10 }}>
                  {(['light', 'dark', 'system'] as const).map(t => (
                    <button key={t} id={`btn-theme-${t}`} onClick={() => update('theme', t)}
                      style={{ flex: 1, padding: '14px', border: `2px solid ${settings.theme === t ? '#18181B' : '#E4E4E7'}`, borderRadius: 10, background: settings.theme === t ? '#18181B' : 'white', color: settings.theme === t ? 'white' : '#18181B', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', textTransform: 'capitalize' }}>
                      {t === 'light' ? '☀️' : t === 'dark' ? '🌙' : '💻'} {t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                  ))}
                </div>
                <p style={{ fontSize: 11, color: '#71717A', marginTop: 8 }}>Note: Dark mode coming soon. Currently only Light is active.</p>
              </Card>
            )}
 
            {/* Save button */}
            <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 12 }}>
              {saved && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#16A34A', animation: 'fadeIn 0.2s ease' }}>
                  <CheckCircle size={15} /> Settings saved
                </span>
              )}
              <button id="btn-save-settings" onClick={save} disabled={saving}
                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 22px', background: saving ? '#A1A1AA' : '#18181B', color: 'white', border: 'none', borderRadius: 40, fontWeight: 600, fontSize: 14, cursor: saving ? 'not-allowed' : 'pointer', fontFamily: 'inherit' }}>
                <Save size={14} />
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Styled JSX responsive overrides */}
      <style jsx global>{`
        .settings-grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        @media (max-width: 767px) {
          .mobile-only-header {
            display: flex !important;
          }
          .settings-content-container {
            padding: 16px 12px 120px !important;
          }
          .settings-layout-wrapper {
            flex-direction: column !important;
            gap: 16px !important;
          }
          .settings-nav-sidebar {
            width: 100% !important;
          }
          .settings-nav-pill-list {
            flex-direction: row !important;
            overflow-x: auto !important;
            padding-bottom: 8px !important;
            -webkit-overflow-scrolling: touch;
          }
          .settings-nav-pill-list::-webkit-scrollbar {
            height: 4px;
          }
          .settings-nav-pill-list button {
            width: auto !important;
            padding: 8px 16px !important;
          }
          .settings-grid-2 {
            grid-template-columns: 1fr !important;
            gap: 12px !important;
          }
        }
      `}</style>
    </div>
  );
}

function Card({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div style={{ background: 'white', border: '1px solid #E4E4E7', borderRadius: 12, padding: 24, marginBottom: 16 }}>
      <h2 style={{ fontSize: 16, fontWeight: 700, color: '#18181B', marginBottom: 4 }}>{title}</h2>
      <p style={{ fontSize: 13, color: '#71717A', marginBottom: 20 }}>{subtitle}</p>
      {children}
    </div>
  );
}

function Toggle({ id, label, description, value, onChange }: { id: string; label: string; description: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid #F4F4F5' }}>
      <div>
        <p style={{ fontSize: 14, fontWeight: 600, color: '#18181B', marginBottom: 3 }}>{label}</p>
        <p style={{ fontSize: 12, color: '#71717A' }}>{description}</p>
      </div>
      <button id={id} onClick={() => onChange(!value)}
        style={{ width: 44, height: 24, borderRadius: 12, background: value ? '#18181B' : '#E4E4E7', border: 'none', cursor: 'pointer', position: 'relative', transition: 'background 0.2s' }}>
        <span style={{ position: 'absolute', width: 18, height: 18, borderRadius: '50%', background: 'white', top: 3, left: value ? 23 : 3, transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
      </button>
    </div>
  );
}
