export const debateSlice = {
  debates: [],
  listeners: [],
  setDebates(debates) {
    this.debates = debates;
    this.listeners.forEach(l => l(debates));
  },
  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }
};
