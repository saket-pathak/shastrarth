import { useState, useEffect } from 'react';
import { themeSlice } from '../store/themeSlice';

export default function useTheme() {
  const [theme, setThemeState] = useState(themeSlice.theme);

  useEffect(() => {
    return themeSlice.subscribe((newTheme) => {
      setThemeState(newTheme);
    });
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    themeSlice.setTheme(nextTheme);
  };

  return { theme, toggleTheme, setTheme: (t) => themeSlice.setTheme(t) };
}
