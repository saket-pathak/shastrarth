import { useEffect, useState } from 'react';
import { connectToDebate } from '../services/socketService';

export default function useSocket(debateId, onMessage) {
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!debateId) return;
    const ws = connectToDebate(debateId, onMessage, (err) => console.error(err));
    setSocket(ws);
    return () => {
      if (ws) ws.close();
    };
  }, [debateId, onMessage]);

  const send = (msg) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(msg));
    }
  };

  return { send };
}
