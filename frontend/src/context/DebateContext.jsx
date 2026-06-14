import React, { createContext, useState, useEffect } from 'react';
import { getDebates, createDebate as apiCreateDebate } from '../services/debateService';
import { request } from '../services/api';
import useAuth from '../hooks/useAuth';

export const DebateContext = createContext(null);

export function DebateProvider({ children }) {
  const [debates, setDebates] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDebates = async () => {
    try {
      const data = await getDebates();
      setDebates(data);
    } catch (e) {
      // Setup default mock debates if backend is unavailable
      setDebates([
        { id: 1, title: 'AI vs Humans in Education', description: 'Will AI systems replace human teachers, or serve as essential tools to enhance personalized learning?' },
        { id: 2, title: 'Universal Basic Income (UBI)', description: 'Is a government-backed baseline wage the best solution for widespread automation-induced job loss?' },
        { id: 3, title: 'Space Colonization Priority', description: 'Should humanity focus resources on colonizing Mars or addressing climate change on Earth?' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDebates();
  }, []);

  const addDebate = async (title, description) => {
    try {
      const newDebate = await apiCreateDebate(title, description);
      setDebates(prev => [newDebate, ...prev]);
      return newDebate;
    } catch (e) {
      // Mock creation locally if backend is down
      const mockNew = {
        id: debates.length + 1,
        title,
        description
      };
      setDebates(prev => [mockNew, ...prev]);
      return mockNew;
    }
  };

  const { user } = useAuth();
  const [playlists, setPlaylists] = useState([
    { id: 'watch-later', name: 'Watch Later', debateIds: [] }
  ]);

  useEffect(() => {
    async function loadPlaylists() {
      if (!user) {
        // Clear playlists if logged out
        setPlaylists([
          { id: 'watch-later', name: 'Watch Later', debateIds: [] }
        ]);
        return;
      }
      try {
        const data = await request('/playlists');
        if (data) {
          setPlaylists(data);
        }
      } catch (e) {
        console.error("Failed to load playlists from backend:", e);
      }
    }
    loadPlaylists();
  }, [user]);

  const createPlaylist = async (name) => {
    if (!name.trim()) return;
    const playlistId = `playlist-${Date.now()}`;
    const newPlaylist = {
      id: playlistId,
      name: name.trim(),
      debateIds: []
    };
    setPlaylists(prev => [...prev, newPlaylist]);
    
    if (user) {
      try {
        await request('/playlists', {
          method: 'POST',
          body: JSON.stringify({ id: playlistId, name: name.trim() })
        });
      } catch (e) {
        console.error("Failed to persist playlist on server:", e);
      }
    }
    return newPlaylist;
  };

  const deletePlaylist = async (playlistId) => {
    if (playlistId === 'watch-later') return; // Cannot delete default
    setPlaylists(prev => prev.filter(p => p.id !== playlistId));
    
    if (user) {
      try {
        await request(`/playlists/${playlistId}`, {
          method: 'DELETE'
        });
      } catch (e) {
        console.error("Failed to delete playlist on server:", e);
      }
    }
  };

  const toggleDebateInPlaylist = async (playlistId, debateId) => {
    const numId = Number(debateId);
    setPlaylists(prev => prev.map(p => {
      if (p.id === playlistId) {
        const exists = p.debateIds.includes(numId);
        return {
          ...p,
          debateIds: exists 
            ? p.debateIds.filter(id => id !== numId) 
            : [...p.debateIds, numId]
        };
      }
      return p;
    }));

    if (user) {
      try {
        const res = await request(`/playlists/${playlistId}/toggle`, {
          method: 'POST',
          body: JSON.stringify({ debate_id: numId })
        });
        if (res && res.debateIds) {
          setPlaylists(prev => prev.map(p => p.id === playlistId ? { ...p, debateIds: res.debateIds } : p));
        }
      } catch (e) {
        console.error("Failed to toggle playlist item on server:", e);
      }
    }
  };

  // Backwards compatibility helpers
  const watchLaterIds = playlists.find(p => p.id === 'watch-later')?.debateIds || [];
  const toggleWatchLater = (id) => toggleDebateInPlaylist('watch-later', id);

  return (
    <DebateContext.Provider value={{ 
      debates, 
      loading, 
      addDebate, 
      refreshDebates: fetchDebates,
      playlists,
      createPlaylist,
      deletePlaylist,
      toggleDebateInPlaylist,
      watchLaterIds,
      toggleWatchLater
    }}>
      {children}
    </DebateContext.Provider>
  );
}
