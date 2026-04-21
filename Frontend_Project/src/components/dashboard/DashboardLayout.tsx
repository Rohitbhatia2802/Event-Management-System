import React from 'react';
import Layout from '../Layout';

export default function DashboardLayout({
  title,
  actions,
  children
}: { title: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <Layout>
      <div className="dashboard-flex">
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '.75rem' }}>
          <h2 style={{ margin: 0 }}>{title}</h2>
          {actions && <div className="toolbar">{actions}</div>}
        </header>
        {children}
      </div>
    </Layout>
  );
}
