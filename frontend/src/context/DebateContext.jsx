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

  return (
    <DebateContext.Provider value={{ debates, loading, addDebate, refreshDebates: fetchDebates }}>
      {children}
    </DebateContext.Provider>
  );
}
