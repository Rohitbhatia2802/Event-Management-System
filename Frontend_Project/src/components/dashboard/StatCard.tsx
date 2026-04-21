import React from 'react';

interface StatCardProps {
  label: string;
  value: React.ReactNode;
  accent?: 'blue' | 'green' | 'purple' | 'orange';
  hint?: string;
}

const colorMap: Record<string, string> = {
  blue: '#2563eb',
  green: '#059669',
  purple: '#7c3aed',
  orange: '#d97706'
};

export const StatCard: React.FC<StatCardProps> = ({ label, value, accent = 'blue', hint }) => {
  const color = colorMap[accent];
  return (
    <div className="stat-card" style={{ borderTop: `4px solid ${color}` }}>
      <span className="stat-label">{label}</span>
      <div className="stat-value">{value}</div>
      {hint && <small className="stat-hint">{hint}</small>}
    </div>
  );
};
