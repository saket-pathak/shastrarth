const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000';

export function connectToDebate(debateId, onMessage, onError) {
  try {
    const socket = new WebSocket(`${WS_URL}/ws/debate/${debateId}`);

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        onMessage(data);
      } catch (e) {
        onMessage(event.data);
      }
    };

    socket.onerror = (error) => {
      if (onError) onError(error);
    };

    return socket;
  } catch (err) {
    if (onError) onError(err);
    return null;
  }
}
