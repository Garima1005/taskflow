import { useMemo } from 'react';
import { useTaskStore } from '../store/TaskContext';
import { usePresence } from '../hooks/usePresence';
import { Status, STATUS_COLORS } from '../types';
import TaskCard from '../components/TaskCard';

const COLUMNS: { status: Status; label: string }[] = [
  { status: 'To Do',       label: 'To Do'       },
  { status: 'In Progress', label: 'In Progress'  },
  { status: 'In Review',   label: 'In Review'    },
  { status: 'Done',        label: 'Done'         },
];

export default function KanbanView() {
  const { filteredTasks } = useTaskStore();
  const { presenceMap }   = usePresence();

  const tasksByStatus = useMemo(() => {
    const map: Record<Status, typeof filteredTasks> = {
      'To Do': [], 'In Progress': [], 'In Review': [], 'Done': [],
    };
    for (const t of filteredTasks) map[t.status].push(t);
    return map;
  }, [filteredTasks]);

  return (
    <div
      className="flex gap-4 p-5 overflow-x-auto h-full"
      style={{ minHeight: 0 }}
    >
      {COLUMNS.map(col => {
        const tasks = tasksByStatus[col.status];
        const color = STATUS_COLORS[col.status];

        return (
          <div
            key={col.status}
            data-column={col.status}
            className="flex-shrink-0 w-72 flex flex-col rounded-2xl transition-all duration-200"
            style={{
              background: 'rgba(15,15,26,0.7)',
              border:     '1px solid var(--border)',
            }}
          >
            {/* Column header */}
            <div className="flex items-center justify-between px-4 pt-4 pb-3 flex-shrink-0">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ background: color }}
                />
                <span
                  className="text-sm font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {col.label}
                </span>
              </div>
              <span
                className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                style={{
                  background: color + '18',
                  color:      color,
                  border:     `1px solid ${color}30`,
                }}
              >
                {tasks.length}
              </span>
            </div>

            <div
              className="flex-1 overflow-y-auto px-3 pb-3"
              style={{ minHeight: 0 }}
            >
              {tasks.length === 0 ? (
                <div
                  className="flex flex-col items-center justify-center h-32 rounded-xl"
                  style={{
                    border:     '1.5px dashed var(--border)',
                    color:      'var(--text-muted)',
                    fontSize:   '12px',
                  }}
                >
                  <span style={{ fontSize: '22px', marginBottom: '6px', opacity: 0.4 }}>◻</span>
                  No tasks
                </div>
              ) : (
                tasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    viewers={presenceMap[task.id] ?? []}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}