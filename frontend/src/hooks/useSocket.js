import { useEffect, useState, useRef } from 'react';
import { connectToDebate } from '../services/socketService';

export default function useSocket(debateId, onMessage) {
  const [socket, setSocket] = useState(null);
  const onMessageRef = useRef(onMessage);

  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  useEffect(() => {
    if (!debateId) return;
    const ws = connectToDebate(
      debateId,
      (data) => {
        if (onMessageRef.current) onMessageRef.current(data);
      },
      (err) => console.error(err)
    );
    setSocket(ws);
    return () => {
      if (ws) ws.close();
    };
  }, [debateId]);

  const send = (msg) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(msg));
    }
  };

  return { send };
}
