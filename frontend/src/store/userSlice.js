export const userSlice = {
  user: null,
  listeners: [],
  setUser(user) {
    this.user = user;
    this.listeners.forEach(l => l(user));
  },
  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }
};
