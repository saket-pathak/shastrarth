import React from 'react';

export default function Footer() {
  return (
    <footer style={{
      textAlign: 'center', padding: '24px', borderTop: '1px solid var(--glass-border)',
      marginTop: 'auto', color: 'var(--text-muted)', fontSize: '0.85rem'
    }}>
      &copy; {new Date().getFullYear()} Shastrarth AI. All rights reserved. Where Ideas Compete and Knowledge Wins.
    </footer>
  );
}
