import { useState, useEffect, useRef } from 'react';
import { MockUser } from '../types';
import { useTaskStore } from '../store/TaskContext';

const BASE_USERS: Omit<MockUser, 'currentTaskId'>[] = [
  { id: 'mu1', name: 'Alex K.',  initials: 'AK', color: '#e11d48' },
  { id: 'mu2', name: 'Sam R.',   initials: 'SR', color: '#0ea5e9' },
  { id: 'mu3', name: 'Priya M.', initials: 'PM', color: '#f97316' },
  { id: 'mu4', name: 'Chris L.', initials: 'CL', color: '#a855f7' },
];

export function usePresence() {
  const { filteredTasks } = useTaskStore();
  const tasksRef = useRef(filteredTasks);
  tasksRef.current = filteredTasks;

  const [users, setUsers] = useState<MockUser[]>(() =>
    BASE_USERS.map(u => ({ ...u, currentTaskId: null }))
  );

  useEffect(() => {
    setUsers(prev => prev.map(u => ({
      ...u,
      currentTaskId: tasksRef.current.length > 0
        ? tasksRef.current[Math.floor(Math.random() * Math.min(25, tasksRef.current.length))].id
        : null,
    })));
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setUsers(prev => prev.map(u => {
        if (Math.random() < 0.45 && tasksRef.current.length > 0) {
          const pool = tasksRef.current.slice(0, Math.min(30, tasksRef.current.length));
          return { ...u, currentTaskId: pool[Math.floor(Math.random() * pool.length)].id };
        }
        return u;
      }));
    }, 3500);
    return () => clearInterval(id);
  }, []);

  const presenceMap: Record<string, MockUser[]> = {};
  for (const u of users) {
    if (u.currentTaskId) {
      presenceMap[u.currentTaskId] ??= [];
      presenceMap[u.currentTaskId].push(u);
    }
  }

  return { users, presenceMap };
}