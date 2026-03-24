import { useState, useRef, useCallback, useMemo } from 'react';
import { useTaskStore } from '../store/TaskContext';
import { Status, Priority, SortField, PRIORITY_COLORS, STATUS_COLORS } from '../types';
import { formatDueDate } from '../utils/dateUtils';

const ROW_HEIGHT  = 52;  
const BUFFER_ROWS = 5;   

const ALL_STATUSES:   Status[]   = ['To Do', 'In Progress', 'In Review', 'Done'];

function StatusDropdown({ taskId, current }: { taskId: string; current: Status }) {
  const { dispatch } = useTaskStore();
  return (
    <select
      value={current}
      onChange={e => dispatch({ type: 'UPDATE_STATUS', id: taskId, status: e.target.value as Status })}
      onClick={e => e.stopPropagation()}
      className="text-[10px] font-semibold rounded-lg px-2 py-1 outline-none cursor-pointer"
      style={{
        background:  'var(--bg-input)',
        border:      `1px solid ${STATUS_COLORS[current]}40`,
        color:       STATUS_COLORS[current],
      }}
    >
      {ALL_STATUSES.map(s => (
        <option key={s} value={s} style={{ background: '#1a1a2e', color: STATUS_COLORS[s] }}>
          {s}
        </option>
      ))}
    </select>
  );
}

export default function ListView() {
  const { filteredTasks, state, dispatch } = useTaskStore();
  const { sort } = state;

  const [scrollTop, setScrollTop] = useState(0);
  const outerRef    = useRef<HTMLDivElement>(null);

  const totalRows   = filteredTasks.length;
  const totalHeight = totalRows * ROW_HEIGHT;

  const getContainerH = () => outerRef.current?.clientHeight ?? 600;

  const visibleStart = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER_ROWS);
  const visibleEnd   = Math.min(
    totalRows,
    Math.ceil((scrollTop + getContainerH()) / ROW_HEIGHT) + BUFFER_ROWS,
  );

  const visibleRows   = useMemo(() => filteredTasks.slice(visibleStart, visibleEnd),
    [filteredTasks, visibleStart, visibleEnd]);

  const topSpacer    = visibleStart * ROW_HEIGHT;
  const bottomSpacer = Math.max(0, (totalRows - visibleEnd) * ROW_HEIGHT);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  function handleSort(field: SortField) {
    dispatch({
      type: 'SET_SORT',
      sort: sort.field === field
        ? { field, direction: sort.direction === 'asc' ? 'desc' : 'asc' }
        : { field, direction: 'asc' },
    });
  }

  const SortArrow = ({ field }: { field: SortField }) =>
    sort.field === field ? (
      <span style={{ color: 'var(--accent)', marginLeft: '3px' }}>
        {sort.direction === 'asc' ? '↑' : '↓'}
      </span>
    ) : (
      <span style={{ opacity: 0.2, marginLeft: '3px' }}>↕</span>
    );

  const headers: { label: string; field: SortField | null; cls: string }[] = [
    { label: 'Title',    field: 'title',    cls: 'flex-[2]' },
    { label: 'Assignee', field: null,       cls: 'w-28 flex-shrink-0' },
    { label: 'Priority', field: 'priority', cls: 'w-28 flex-shrink-0' },
    { label: 'Due Date', field: 'dueDate',  cls: 'w-28 flex-shrink-0' },
    { label: 'Status',   field: null,       cls: 'w-36 flex-shrink-0' },
  ];

  return (
    <div className="flex flex-col h-full p-5" style={{ minHeight: 0 }}>

      <p className="text-[11px] mb-3 flex-shrink-0" style={{ color: 'var(--text-muted)' }}>
        Showing{' '}
        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{totalRows}</span>
        {' '}tasks
      </p>

      <div
        className="flex-1 rounded-2xl overflow-hidden flex flex-col"
        style={{ border: '1px solid var(--border)', minHeight: 0 }}
      >
        <div
          className="flex flex-shrink-0"
          style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' }}
        >
          {headers.map(h => (
            <div
              key={h.label}
              className={`${h.cls} px-4 py-3 text-[10px] font-semibold uppercase tracking-wider select-none`}
              style={{
                color:  sort.field === h.field ? 'var(--accent)' : 'var(--text-muted)',
                cursor: h.field ? 'pointer' : 'default',
              }}
              onClick={() => h.field && handleSort(h.field)}
            >
              {h.label}
              {h.field && <SortArrow field={h.field} />}
            </div>
          ))}
        </div>

        {totalRows === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3">
            <span style={{ fontSize: '32px', opacity: 0.2 }}>◻</span>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              No tasks match your filters
            </p>
            <button
              onClick={() => dispatch({ type: 'CLEAR_FILTERS' })}
              className="text-xs px-4 py-1.5 rounded-lg transition-all"
              style={{
                color:      '#c4b5fd',
                background: 'var(--accent-dim)',
                border:     '1px solid var(--border-accent)',
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div
            ref={outerRef}
            className="flex-1 overflow-y-auto"
            style={{ minHeight: 0 }}
            onScroll={handleScroll}
          >
            <div style={{ height: totalHeight, position: 'relative' }}>
              <div style={{ height: topSpacer }} />

              {visibleRows.map((task, idx) => {
                const due      = formatDueDate(task.dueDate);
                const rowIndex = visibleStart + idx;
                const pColor   = PRIORITY_COLORS[task.priority as Priority];

                const dueCls = due.isVeryOverdue
                  ? '#f87171'
                  : due.isOverdue
                    ? '#fb923c'
                    : due.isDueToday
                      ? '#fde047'
                      : 'var(--text-muted)';

                return (
                  <div
                    key={task.id}
                    className="flex items-center transition-colors duration-100"
                    style={{
                      height:       ROW_HEIGHT,
                      borderBottom: '1px solid var(--border)',
                      background:   rowIndex % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.015)',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(139,92,246,0.05)')}
                    onMouseLeave={e => (e.currentTarget.style.background = rowIndex % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.015)')}
                  >
                    <div
                      className="flex-[2] px-4 text-sm truncate"
                      style={{ color: 'var(--text-primary)' }}
                      title={task.title}
                    >
                      {task.title}
                    </div>

                    <div className="w-28 px-4 flex items-center gap-2 flex-shrink-0">
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center
                                   text-[9px] font-bold text-white flex-shrink-0"
                        style={{ background: task.assigneeColor }}
                        title={task.assigneeName}
                      >
                        {task.assignee}
                      </div>
                      <span
                        className="text-[10px] truncate hidden xl:block"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {task.assigneeName.split(' ')[0]}
                      </span>
                    </div>

                    <div className="w-28 px-4 flex-shrink-0">
                      <span
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                        style={{ color: pColor, background: pColor + '18', border: `1px solid ${pColor}30` }}
                      >
                        {task.priority}
                      </span>
                    </div>

                    <div className="w-28 px-4 flex-shrink-0">
                      <span className="text-[10px] font-semibold" style={{ color: dueCls }}>
                        {due.label}
                      </span>
                    </div>

                    <div className="w-36 px-4 flex-shrink-0">
                      <StatusDropdown taskId={task.id} current={task.status} />
                    </div>
                  </div>
                );
              })}

              <div style={{ height: bottomSpacer }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}