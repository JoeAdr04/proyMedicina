import React from 'react';
import Header from './Header';

export default function ProtectedLayout({ children }) {
  return (
    <div className="protected-shell">
      <Header />
      <main className="protected-content">{children}</main>
    </div>
  );
}
