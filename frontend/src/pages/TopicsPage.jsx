import React, { useState } from 'react';
import useDebate from '../hooks/useDebate';
import TopicCard from '../components/home/TopicCard';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Modal from '../components/common/Modal';
import { Plus } from 'lucide-react';

export default function TopicsPage() {
  const { debates, loading, addDebate } = useDebate();
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title) return;
    await addDebate(title, desc);
    setTitle('');
    setDesc('');
    setIsOpen(false);
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'white' }}>Debate Rooms</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Join ongoing discussions or propose new ones.</p>
        </div>
        
        <Button onClick={() => setIsOpen(true)}>
          <Plus size={18} />
          Create Room
        </Button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Loading rooms...</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
          {debates.map((d) => (
            <TopicCard key={d.id} debate={d} />
          ))}
        </div>
      )}

      {/* Creation Modal */}
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Create New Debate Room">
        <form onSubmit={handleCreate}>
          <Input label="Debate Title" placeholder="Example: Remote work is better than hybrid" value={title} onChange={e => setTitle(e.target.value)} required />
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Description</label>
            <textarea
              placeholder="State context and points of contention..."
              value={desc}
              onChange={e => setDesc(e.target.value)}
              style={{
                width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.15)',
                border: '1px solid var(--glass-border)', borderRadius: '6px',
                color: 'white', fontSize: '0.95rem', fontFamily: 'inherit',
                resize: 'none', height: '100px', outline: 'none'
              }}
            />
          </div>
          <Button type="submit" style={{ width: '100%', marginTop: '10px' }}>
            Launch Room
          </Button>
        </form>
      </Modal>
    </div>
  );
}
