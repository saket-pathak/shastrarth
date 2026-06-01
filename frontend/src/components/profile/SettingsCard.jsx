import React from 'react';
import Button from '../common/Button';

export default function SettingsCard() {
  return (
    <div className="glass-card" style={{ padding: '24px' }}>
      <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '16px', color: 'white' }}>Account Settings</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Theme Preference</label>
          <select style={{
            width: '100%', padding: '10px', background: 'var(--bg-tertiary)', border: '1px solid var(--glass-border)',
            borderRadius: '6px', color: 'white', outline: 'none'
          }}>
            <option>Deep Space Dark (Default)</option>
            <option>Cyberpunk Neon</option>
            <option>Glassmorphism Light</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Email Notifications</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <input type="checkbox" defaultChecked id="notif-1" style={{ width: 'auto' }} />
            <label htmlFor="notif-1" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Notify me when someone replies to my argument</label>
          </div>
        </div>

        <Button variant="primary" style={{ marginTop: '10px' }} onClick={() => alert('Settings saved successfully!')}>
          Save Changes
        </Button>
      </div>
    </div>
  );
}
