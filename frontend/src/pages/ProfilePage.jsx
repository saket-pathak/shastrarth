import React, { useState, useEffect } from 'react';
import useAuth from '../hooks/useAuth';
import ProfileCard from '../components/profile/ProfileCard';
import SettingsCard from '../components/profile/SettingsCard';
import StatCard from '../components/profile/StatCard';
import { Award, ShieldAlert, Star } from 'lucide-react';
import { DonutChart, RadarChart } from '../components/common/Charts';
import { request } from '../services/api';

export default function ProfilePage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ debates_won: 15, logic_rating: "98%", flags_received: 0 });
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const data = await request('/users/me/stats');
        if (data) {
          setStats(data);
        }
      } catch (err) {
        console.error("Failed to fetch user stats:", err);
      } finally {
        setStatsLoading(false);
      }
    }
    loadStats();
  }, []);

  return (
    <div className="fade-in" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '30px', alignItems: 'start' }}>
      <div>
        <ProfileCard user={user} />
      </div>
      <div>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '16px', color: 'white' }}>My Profile</h2>
        
        <div style={{ display: 'flex', gap: '20px', marginBottom: '30px', flexWrap: 'wrap' }}>
          <StatCard label="Debates Won" value={stats.debates_won} icon={Award} color="var(--color-success)" />
          <StatCard label="Logic Rating" value={stats.logic_rating} icon={Star} color="var(--color-warning)" />
          <StatCard label="Flags Received" value={statsLoading ? "..." : stats.flags_received} icon={ShieldAlert} color="var(--color-danger)" />
        </div>

        {/* Performance Analytics Charts */}
        <div className="glass-card" style={{ padding: '24px', marginBottom: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'white', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '8px' }}>
            Performance Analytics
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '24px',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <DonutChart
                size={140}
                strokeWidth={10}
                title="75%"
                valueSub="Win Rate"
                segments={[
                  { label: 'Wins', value: 15, color: 'var(--color-success)' },
                  { label: 'Losses', value: 4, color: 'var(--color-danger)' },
                  { label: 'Ties', value: 1, color: 'var(--color-warning)' }
                ]}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <RadarChart
                size={160}
                categories={['Logic', 'Evidence', 'Clarity', 'Persuasion']}
                series={[
                  {
                    key: 'player',
                    label: 'My Stats',
                    color: 'var(--color-accent)',
                    values: [9.8, 8.5, 9.0, 8.8]
                  },
                  {
                    key: 'community',
                    label: 'Community Avg',
                    color: 'var(--text-muted)',
                    values: [7.2, 6.8, 7.5, 7.0]
                  }
                ]}
              />
            </div>
          </div>
        </div>

        <SettingsCard />
      </div>
    </div>
  );
}
