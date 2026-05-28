import Topbar from '@/components/layout/Topbar';
import { LucideIcon } from 'lucide-react';

interface ComingSoonPageProps {
  title: string;
  description: string;
  icon: LucideIcon;
  accentColor?: string;
}

export default function ComingSoonPage({
  title,
  description,
  icon: Icon,
  accentColor = '#F97316',
}: ComingSoonPageProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Topbar title={title} />
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#F8F8F9',
          padding: 40,
          gap: 20,
        }}
      >
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: 20,
            background: `${accentColor}15`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon size={32} color={accentColor} strokeWidth={1.5} />
        </div>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#18181B', marginBottom: 8 }}>
            {title}
          </h1>
          <p style={{ fontSize: 14, color: '#71717A', maxWidth: 340, lineHeight: 1.6 }}>
            {description}
          </p>
        </div>
        <span
          style={{
            padding: '6px 14px',
            background: '#F4F4F5',
            border: '1px solid #E4E4E7',
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 600,
            color: '#71717A',
          }}
        >
          Coming Soon
        </span>
      </div>
    </div>
  );
}
