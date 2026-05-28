'use client';

interface DifficultyBadgeProps {
  difficulty: 'Easy' | 'Moderate' | 'Hard';
}

const styles: Record<string, React.CSSProperties> = {
  Easy: {
    background: '#DCFCE7',
    color: '#16A34A',
    border: '1px solid #BBF7D0',
  },
  Moderate: {
    background: '#FEF9C3',
    color: '#A16207',
    border: '1px solid #FEF08A',
  },
  Hard: {
    background: '#FEE2E2',
    color: '#DC2626',
    border: '1px solid #FECACA',
  },
};

export default function DifficultyBadge({ difficulty }: DifficultyBadgeProps) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '2px 8px',
        borderRadius: 12,
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: 0.2,
        ...styles[difficulty],
      }}
    >
      {difficulty}
    </span>
  );
}
