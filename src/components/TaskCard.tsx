import React from 'react';
import { Task, MockUser, PRIORITY_COLORS } from '../types';
import { formatDueDate } from '../utils/dateUtils';
import { useDragAndDrop } from '../hooks/useDragAndDrop';

interface Props {
  task:    Task;
  viewers: MockUser[];
}

const MAX_VIEWERS = 2;

const TaskCard = React.memo(function TaskCard({ task, viewers }: Props) {
  const { onPointerDown, onPointerMove, onPointerUp } = useDragAndDrop();
  const due    = formatDueDate(task.dueDate);
  const pColor = PRIORITY_COLORS[task.priority];

  const dueCls = due.isVeryOverdue
    ? 'text-red-400'
    : due.isOverdue
      ? 'text-orange-400'
      : due.isDueToday
        ? 'text-yellow-300'
        : 'text-[var(--text-muted)]';

  return (
    <div
      className="rounded-xl p-3.5 mb-2 cursor-grab active:cursor-grabbing select-none
                 transition-all duration-150 group animate-fade-in"
      style={{
        background:   'var(--bg-card)',
        border:       '1px solid var(--border)',
        touchAction:  'none',
      }}
      onPointerDown={e => onPointerDown(e, task.id, task.status)}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      data-task-id={task.id}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-hover)';
        (e.currentTarget as HTMLElement).style.background  = 'var(--bg-card-hover)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
        (e.currentTarget as HTMLElement).style.background  = 'var(--bg-card)';
      }}
    >

      <p className="text-sm leading-snug mb-3" style={{ color: 'var(--text-primary)' }}>
        {task.title}
      </p>

      <div className="flex items-center justify-between gap-2 mb-3">
        <span
          className="flex items-center gap-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-full"
          style={{
            color:      pColor,
            background: pColor + '18',
            border:     `1px solid ${pColor}30`,
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
            style={{ background: pColor }}
          />
          {task.priority}
        </span>
        <span className={`text-[10px] font-medium ${dueCls}`}>
          {due.label}
        </span>
      </div>

      <div className="flex items-center justify-between">
        <div
          className="w-6 h-6 rounded-full flex items-center justify-center
                     text-[9px] font-bold text-white flex-shrink-0"
          style={{ background: task.assigneeColor }}
          title={task.assigneeName}
        >
          {task.assignee}
        </div>

        {viewers.length > 0 && (
          <div className="flex items-center -space-x-1.5">
            {viewers.slice(0, MAX_VIEWERS).map(v => (
              <div
                key={v.id}
                title={`${v.name} is viewing`}
                className="w-4 h-4 rounded-full border border-[var(--bg-card)]
                           flex items-center justify-center text-[8px] font-bold text-white"
                style={{ background: v.color }}
              >
                {v.initials[0]}
              </div>
            ))}
            {viewers.length > MAX_VIEWERS && (
              <span
                className="text-[9px] ml-1.5"
                style={{ color: 'var(--text-muted)' }}
              >
                +{viewers.length - MAX_VIEWERS}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

export default TaskCard;