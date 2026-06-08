import React, { createContext, useState, useEffect } from 'react';
import { getDebates, createDebate as apiCreateDebate } from '../services/debateService';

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

  const [playlists, setPlaylists] = useState(() => {
    try {
      const saved = localStorage.getItem('shastrarth_playlists');
      if (saved) {
        return JSON.parse(saved);
      }
      // Migrate from old watchLaterIds if available
      const oldSaved = localStorage.getItem('watch_later_debates');
      const initialWatchLaterIds = oldSaved ? JSON.parse(oldSaved) : [];
      return [
        { id: 'watch-later', name: 'Watch Later', debateIds: initialWatchLaterIds }
      ];
    } catch (e) {
      return [
        { id: 'watch-later', name: 'Watch Later', debateIds: [] }
      ];
    }
  });

  useEffect(() => {
    localStorage.setItem('shastrarth_playlists', JSON.stringify(playlists));
  }, [playlists]);

  const createPlaylist = (name) => {
    if (!name.trim()) return;
    const newPlaylist = {
      id: `playlist-${Date.now()}`,
      name: name.trim(),
      debateIds: []
    };
    setPlaylists(prev => [...prev, newPlaylist]);
    return newPlaylist;
  };

  const deletePlaylist = (playlistId) => {
    if (playlistId === 'watch-later') return; // Cannot delete default
    setPlaylists(prev => prev.filter(p => p.id !== playlistId));
  };

  const toggleDebateInPlaylist = (playlistId, debateId) => {
    const numId = Number(debateId);
    setPlaylists(prev => prev.map(p => {
      if (p.id === p.id && p.id === playlistId) {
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
