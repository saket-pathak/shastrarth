import React from 'react';
import HeroSection from '../components/home/HeroSection';
import TopicCard from '../components/home/TopicCard';
import TrendingTopics from '../components/home/TrendingTopics';
import useDebate from '../hooks/useDebate';
import { Search } from 'lucide-react';

export default function Home() {
  const { debates, loading } = useDebate();
  const [search, setSearch] = React.useState('');

  const filtered = debates.filter(d => 
    d.title.toLowerCase().includes(search.toLowerCase()) || 
    (d.description && d.description.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="fade-in">
      <HeroSection />

      <div style={{ display: 'grid', gridTemplateColumns: '2.5fr 1fr', gap: '30px', alignItems: 'start' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Explore Topics</h2>
            
            {/* Search */}
            <div style={{ position: 'relative', width: '300px' }}>
              <input
                type="text"
                placeholder="Search debates..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field"
                style={{ paddingLeft: '40px' }}
              />
              <Search size={18} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} />
            </div>
          </div>

          {loading ? (
            <p style={{ color: 'var(--text-secondary)' }}>Loading debates...</p>
          ) : filtered.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>No debate topics match your search.</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
              {filtered.map((debate) => (
                <TopicCard key={debate.id} debate={debate} />
              ))}
            </div>
          )}
        </div>

        {/* Sidebar widgets */}
        <div>
          <TrendingTopics />
        </div>
      </div>
    </div>
  );
}
