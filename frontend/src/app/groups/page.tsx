'use client';

import { useEffect, useState } from 'react';
import Topbar from '@/components/layout/Topbar';
import api from '@/lib/api';
import {
  Users, Plus, Trash2, UserPlus, ChevronDown, ChevronUp,
  GraduationCap, BookOpen, X
} from 'lucide-react';

interface Student { name: string; rollNumber: string; }
interface Group {
  _id: string; name: string; subject: string; className: string;
  school: string; students: Student[]; createdAt: string;
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '9px 12px', border: '1px solid #E4E4E7',
  borderRadius: 8, fontSize: 14, fontFamily: 'inherit',
  color: '#18181B', background: 'white', outline: 'none',
};

export default function GroupsPage() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  // Create group modal
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', subject: '', className: '' });
  const [creating, setCreating] = useState(false);

  // Add student modal
  const [addStudentGroup, setAddStudentGroup] = useState<string | null>(null);
  const [studentForm, setStudentForm] = useState({ name: '', rollNumber: '' });
  const [addingStudent, setAddingStudent] = useState(false);

  async function load() {
    try {
      const res = await api.get<{ success: boolean; data: Group[] }>('/api/groups');
      setGroups(res.data);
    } finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function createGroup() {
    if (!form.name || !form.subject || !form.className) return;
    setCreating(true);
    try {
      const res = await api.post<{ success: boolean; data: Group }>('/api/groups', form);
      setGroups(prev => [res.data, ...prev]);
      setShowCreate(false); setForm({ name: '', subject: '', className: '' });
    } finally { setCreating(false); }
  }

  async function deleteGroup(id: string) {
    if (!confirm('Delete this group?')) return;
    await api.delete(`/api/groups/${id}`);
    setGroups(prev => prev.filter(g => g._id !== id));
  }

  async function addStudent(groupId: string) {
    if (!studentForm.name || !studentForm.rollNumber) return;
    setAddingStudent(true);
    try {
      const res = await api.post<{ success: boolean; data: Group }>(`/api/groups/${groupId}/students`, studentForm);
      setGroups(prev => prev.map(g => g._id === groupId ? res.data : g));
      setStudentForm({ name: '', rollNumber: '' }); setAddStudentGroup(null);
    } finally { setAddingStudent(false); }
  }

  async function removeStudent(groupId: string, rollNumber: string) {
    await api.delete(`/api/groups/${groupId}/students/${rollNumber}`);
    setGroups(prev => prev.map(g =>
      g._id === groupId ? { ...g, students: g.students.filter(s => s.rollNumber !== rollNumber) } : g
    ));
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
      <Topbar title="My Groups" />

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
        <h1 style={{ fontSize: 16, fontWeight: 700, color: '#18181B' }}>My Groups</h1>
      </div>

      <div className="groups-content-container" style={{ flex: 1, background: '#F8F8F9', padding: '28px 32px' }}>
        {/* Header (desktop only, handled by classes) */}
        <div className="groups-page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700, color: '#18181B', marginBottom: 2 }}>My Groups</h1>
            <p style={{ fontSize: 13, color: '#71717A' }}>Manage your class groups and students</p>
          </div>
          <button id="btn-create-group" onClick={() => setShowCreate(true)} style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '9px 18px',
            background: '#18181B', color: 'white', border: 'none', borderRadius: 40,
            fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
          }}>
            <Plus size={14} /> New Group
          </button>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}>
            <div className="spinner" style={{ width: 32, height: 32 }} />
          </div>
        ) : groups.length === 0 ? (
          /* Empty state */
          <div style={{ textAlign: 'center', paddingTop: 80, paddingBottom: 100 }}>
            <div style={{ width: 64, height: 64, borderRadius: 16, background: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <Users size={28} color="#1D4ED8" />
            </div>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>No groups yet</h2>
            <p style={{ fontSize: 13, color: '#71717A', marginBottom: 20 }}>Create a group to organise your students by class or subject.</p>
            <button onClick={() => setShowCreate(true)} style={{
              padding: '9px 20px', background: '#18181B', color: 'white', border: 'none',
              borderRadius: 40, fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
            }}>Create your first group</button>
          </div>
        ) : (
          /* Groups grid */
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {groups.map(group => (
              <div key={group._id} style={{ background: 'white', borderRadius: 12, border: '1px solid #E4E4E7', overflow: 'hidden' }}>
                {/* Group header */}
                <div style={{ padding: '18px 20px', borderBottom: '1px solid #F4F4F5' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                      <div style={{ width: 40, height: 40, borderRadius: 10, background: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <GraduationCap size={18} color="#1D4ED8" />
                      </div>
                      <div>
                        <h3 style={{ fontWeight: 700, fontSize: 15, color: '#18181B', marginBottom: 2 }}>{group.name}</h3>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <span style={{ fontSize: 12, color: '#71717A', display: 'flex', alignItems: 'center', gap: 3 }}>
                            <BookOpen size={11} /> {group.subject}
                          </span>
                          <span style={{ fontSize: 12, color: '#71717A' }}>· Class {group.className}</span>
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button id={`btn-add-student-${group._id}`} onClick={() => setAddStudentGroup(group._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#71717A', padding: 4, borderRadius: 4 }} title="Add student">
                        <UserPlus size={15} />
                      </button>
                      <button onClick={() => deleteGroup(group._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#EF4444', padding: 4, borderRadius: 4 }} title="Delete group">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
                    <span style={{ fontSize: 12, background: '#F4F4F5', padding: '3px 8px', borderRadius: 10, color: '#52525B', fontWeight: 600 }}>
                      {group.students.length} student{group.students.length !== 1 ? 's' : ''}
                    </span>
                    <button onClick={() => setExpanded(expanded === group._id ? null : group._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#71717A', display: 'flex', alignItems: 'center', gap: 3, fontSize: 12, fontFamily: 'inherit' }}>
                      {expanded === group._id ? <><ChevronUp size={14} /> Hide</> : <><ChevronDown size={14} /> Students</>}
                    </button>
                  </div>
                </div>

                {/* Student list */}
                {expanded === group._id && (
                  <div style={{ maxHeight: 220, overflowY: 'auto' }}>
                    {group.students.length === 0 ? (
                      <p style={{ padding: '16px 20px', fontSize: 13, color: '#A1A1AA', textAlign: 'center' }}>No students yet. Add one above.</p>
                    ) : (
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                        <thead>
                          <tr style={{ background: '#FAFAFA' }}>
                            <th style={{ padding: '8px 20px', textAlign: 'left', fontWeight: 600, color: '#52525B', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 }}>Roll No</th>
                            <th style={{ padding: '8px 20px', textAlign: 'left', fontWeight: 600, color: '#52525B', fontSize: 11, textTransform: 'uppercase' }}>Name</th>
                            <th style={{ width: 40 }} />
                          </tr>
                        </thead>
                        <tbody>
                          {group.students.map((s, i) => (
                            <tr key={s.rollNumber} style={{ borderTop: '1px solid #F4F4F5', background: i % 2 === 0 ? 'white' : '#FAFAFA' }}>
                              <td style={{ padding: '9px 20px', fontWeight: 600, color: '#18181B' }}>{s.rollNumber}</td>
                              <td style={{ padding: '9px 20px', color: '#18181B' }}>{s.name}</td>
                              <td>
                                <button onClick={() => removeStudent(group._id, s.rollNumber)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#EF4444', padding: '4px 8px' }}>
                                  <X size={13} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Create Group Modal ── */}
      {showCreate && (
        <Modal title="Create New Group" onClose={() => setShowCreate(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { label: 'Group Name', key: 'name', placeholder: 'e.g. Physics - 10A' },
              { label: 'Subject', key: 'subject', placeholder: 'e.g. Physics' },
              { label: 'Class', key: 'className', placeholder: 'e.g. 10th' },
            ].map(({ label, key, placeholder }) => (
              <div key={key}>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#18181B', display: 'block', marginBottom: 5 }}>{label}</label>
                <input placeholder={placeholder} value={(form as never)[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))} style={inputStyle} />
              </div>
            ))}
            <button id="btn-confirm-create-group" onClick={createGroup} disabled={creating} style={{ marginTop: 6, padding: '10px', background: '#18181B', color: 'white', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 14, cursor: creating ? 'not-allowed' : 'pointer', fontFamily: 'inherit' }}>
              {creating ? 'Creating...' : 'Create Group'}
            </button>
          </div>
        </Modal>
      )}

      {/* ── Add Student Modal ── */}
      {addStudentGroup && (
        <Modal title="Add Student" onClose={() => setAddStudentGroup(null)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#18181B', display: 'block', marginBottom: 5 }}>Student Name</label>
              <input placeholder="e.g. Rahul Sharma" value={studentForm.name} onChange={e => setStudentForm(p => ({ ...p, name: e.target.value }))} style={inputStyle} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#18181B', display: 'block', marginBottom: 5 }}>Roll Number</label>
              <input placeholder="e.g. 10A-23" value={studentForm.rollNumber} onChange={e => setStudentForm(p => ({ ...p, rollNumber: e.target.value }))} style={inputStyle} />
            </div>
            <button id="btn-confirm-add-student" onClick={() => addStudent(addStudentGroup)} disabled={addingStudent} style={{ marginTop: 6, padding: '10px', background: '#18181B', color: 'white', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 14, cursor: addingStudent ? 'not-allowed' : 'pointer', fontFamily: 'inherit' }}>
              {addingStudent ? 'Adding...' : 'Add Student'}
            </button>
          </div>
        </Modal>
      )}

      {/* Responsive layout styles */}
      <style jsx global>{`
        @media (max-width: 767px) {
          .mobile-only-header {
            display: flex !important;
          }
          .groups-content-container {
            padding: 16px 12px 120px !important;
          }
          .groups-page-header {
            flex-direction: column !important;
            align-items: stretch !important;
            gap: 16px !important;
            margin-bottom: 20px !important;
          }
          .groups-page-header h1 {
            font-size: 18px !important;
          }
          .groups-page-header button {
            justify-content: center !important;
            padding: 10px !important;
          }
        }
      `}</style>
    </div>
  );
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 100 }} />
      <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', background: 'white', borderRadius: 16, padding: 24, width: '90%', maxWidth: 380, zIndex: 101, boxShadow: '0 20px 60px rgba(0,0,0,0.15)', animation: 'fadeIn 0.2s ease both' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700 }}>{title}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#71717A' }}><X size={18} /></button>
        </div>
        {children}
      </div>
    </>
  );
}
