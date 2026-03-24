import { Task, Priority, Status } from '../types';

export const USER_POOL = [
  { initials: 'JD', name: 'Jane Doe',    color: '#8b5cf6' },
  { initials: 'MK', name: 'Mike Kim',    color: '#ec4899' },
  { initials: 'SR', name: 'Sara Ruiz',   color: '#10b981' },
  { initials: 'AL', name: 'Alex Lee',    color: '#f59e0b' },
  { initials: 'TP', name: 'Tom Park',    color: '#3b82f6' },
  { initials: 'NW', name: 'Nina Walsh',  color: '#f43f5e' },
];

const PRIORITIES: Priority[] = ['Critical', 'High', 'Medium', 'Low'];
const STATUSES:   Status[]   = ['To Do', 'In Progress', 'In Review', 'Done'];

const TASK_TITLES = [
  'Implement authentication flow',
  'Fix navigation bug on mobile',
  'Refactor API service layer',
  'Write unit tests for utils',
  'Design onboarding screens',
  'Optimize database queries',
  'Add dark mode support',
  'Review pull request',
  'Update dependencies',
  'Set up CI/CD pipeline',
  'Create reusable button component',
  'Fix memory leak in dashboard',
  'Add pagination to list view',
  'Integrate payment gateway',
  'Write API documentation',
  'Improve error handling',
  'Build notification system',
  'Performance audit and fixes',
  'Accessibility improvements',
  'Add search functionality',
  'Export to CSV feature',
  'User role management',
  'Two-factor authentication',
  'Email template redesign',
  'Migrate to TypeScript',
  'Fix layout shift on load',
  'Add keyboard shortcuts',
  'Implement undo/redo',
  'Profile page UI overhaul',
  'Settings panel redesign',
  'Logging and monitoring setup',
  'Rate limiting middleware',
  'Cache invalidation strategy',
  'WebSocket integration',
  'Offline mode support',
  'Data import wizard',
  'Bulk action support',
  'File upload component',
  'Image optimization pipeline',
  'Multi-language support',
  'Session management',
  'Analytics dashboard',
  'Customer feedback form',
  'Audit trail logging',
  'SSO integration',
  'Mobile responsiveness fixes',
  'Stale data indicator',
  'Tooltip component',
  'Modal redesign',
  'Drag-and-drop reordering',
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function isoDate(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

export function generateTasks(count = 10): Task[] {
  const tasks: Task[] = [];

  for (let i = 0; i < count; i++) {
    const user     = pick(USER_POOL);
    const priority = pick(PRIORITIES);
    const status   = pick(STATUSES);
    const titleBase = TASK_TITLES[i % TASK_TITLES.length];
    const hasStart  = Math.random() > 0.2; 

    let dueOffset: number;
    const r = Math.random();
    if (r < 0.15)       dueOffset = 0;
    else if (r < 0.35)  dueOffset = -(Math.floor(Math.random() * 30) + 8);
    else if (r < 0.50)  dueOffset = -(Math.floor(Math.random() * 7) + 1);
    else                dueOffset = Math.floor(Math.random() * 30) + 1;

    const dueDate   = isoDate(dueOffset);
    const startDate = hasStart ? isoDate(dueOffset - Math.floor(Math.random() * 14) - 1) : null;

    tasks.push({
      id:            `task-${i + 1}`,
      title:         `${titleBase} #${i + 1}`,
      assignee:      user.initials,
      assigneeName:  user.name,
      assigneeColor: user.color,
      priority,
      status,
      startDate,
      dueDate,
    });
  }

  return tasks;
}