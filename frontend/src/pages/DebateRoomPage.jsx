import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import DebateRoom from '../components/debate/DebateRoom';
import { getDebate } from '../services/debateService';
import useAuth from '../hooks/useAuth';

export default function DebateRoomPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [debate, setDebate] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDebateDetail() {
      try {
        const data = await getDebate(id);
        setDebate(data);
      } catch (err) {
        const mocks = {
          1: { id: 1, title: 'AI vs Humans in Education', description: 'Will AI systems replace human teachers, or serve as essential tools to enhance personalized learning?' },
          2: { id: 2, title: 'Universal Basic Income (UBI)', description: 'Is a government-backed baseline wage the best solution for widespread automation-induced job loss?' },
          3: { id: 3, title: 'Space Colonization Priority', description: 'Should humanity focus resources on colonizing Mars or addressing climate change on Earth?' }
        };
        setDebate(mocks[id] || { id: Number(id), title: 'Custom Debate Room', description: 'Real-time structured debate room.' });
      } finally {
        setLoading(false);
      }
    }
    fetchDebateDetail();
  }, [id]);

  if (loading) return <p style={{ padding: '20px', color: 'var(--text-secondary)' }}>Loading debate room details...</p>;
  if (!debate) return <p style={{ padding: '20px', color: 'var(--text-secondary)' }}>Debate room not found.</p>;

  return (
    <div className="fade-in">
      <Link to="/topics" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', marginBottom: '20px', fontWeight: 600 }}>
        <ArrowLeft size={16} />
        Back to Rooms
      </Link>
      
      <DebateRoom debate={debate} user={user} />
    </div>
  );
}
