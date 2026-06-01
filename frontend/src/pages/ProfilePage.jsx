import React from 'react';
import useAuth from '../hooks/useAuth';
import ProfileCard from '../components/profile/ProfileCard';
import SettingsCard from '../components/profile/SettingsCard';
import StatCard from '../components/profile/StatCard';
import { Award, ShieldAlert, Star } from 'lucide-react';

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <div className="fade-in" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '30px', alignItems: 'start' }}>
      <div>
        <ProfileCard user={user} />
      </div>
      <div>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '16px', color: 'white' }}>My Profile</h2>
        
        <div style={{ display: 'flex', gap: '20px', marginBottom: '30px', flexWrap: 'wrap' }}>
          <StatCard label="Debates Won" value="15" icon={Award} color="var(--color-success)" />
          <StatCard label="Logic Rating" value="98%" icon={Star} color="var(--color-warning)" />
          <StatCard label="Flags Received" value="0" icon={ShieldAlert} color="var(--color-danger)" />
        </div>

        <SettingsCard />
      </div>
    </div>
  );
}
