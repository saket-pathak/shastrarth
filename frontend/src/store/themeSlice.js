export const themeSlice = {
  theme: 'dark',
  listeners: [],
  setTheme(theme) {
    this.theme = theme;
    this.listeners.forEach(l => l(theme));
  },
  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }
};
