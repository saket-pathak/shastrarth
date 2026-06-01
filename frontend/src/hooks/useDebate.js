import { useContext } from 'react';
import { DebateContext } from '../context/DebateContext';

export default function useDebate() {
  return useContext(DebateContext);
}
