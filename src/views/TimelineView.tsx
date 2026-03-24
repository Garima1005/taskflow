import { useMemo } from 'react';
import { useTaskStore } from '../store/TaskContext';
import { PRIORITY_COLORS } from '../types';
import { getTodayISO, dateToPercent, formatShort } from '../utils/dateUtils';

export default function TimelineView() {
  const { filteredTasks } = useTaskStore();
  const todayISO = getTodayISO();

  const { monthStart, monthEnd, days, todayPct, monthLabel } = useMemo(() => {
    const now   = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end   = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const days: number[] = [];
    for (let d = 1; d <= end.getDate(); d++) days.push(d);
    const todayPct  = dateToPercent(todayISO, start, end);
    const monthLabel = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    return { monthStart: start, monthEnd: end, days, todayPct, monthLabel };
  }, [todayISO]);

  const todayDay = new Date().getDate();

  return (
    <div className="flex flex-col h-full p-5" style={{ minHeight: 0 }}>

      <div className="flex items-center gap-3 mb-4 flex-shrink-0">
        <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          {monthLabel}
        </h2>
        <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
          {filteredTasks.length} tasks
        </span>
        <div className="ml-auto flex items-center gap-4">
          {(['Critical','High','Medium','Low'] as const).map(p => (
            <div key={p} className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ background: PRIORITY_COLORS[p] }}
              />
              <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{p}</span>
            </div>
          ))}
        </div>
      </div>

      <div
        className="flex-1 rounded-2xl overflow-hidden flex flex-col"
        style={{ border: '1px solid var(--border)', minHeight: 0 }}
      >

        <div
          className="flex flex-shrink-0 overflow-x-auto"
          style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' }}
        >

          <div
            className="flex-shrink-0 px-4 py-2.5 text-[10px] font-semibold uppercase
                       tracking-wider"
            style={{
              width:       '220px',
              color:       'var(--text-muted)',
              borderRight: '1px solid var(--border)',
            }}
          >
            Task
          </div>

          <div className="flex flex-1" style={{ minWidth: '600px' }}>
            {days.map(d => (
              <div
                key={d}
                className="flex-1 text-center py-2.5"
                style={{
                  fontSize:   '10px',
                  fontWeight: d === todayDay ? 700 : 400,
                  color:      d === todayDay ? 'var(--accent)' : 'var(--text-muted)',
                  borderRight: d % 5 === 0 ? '1px solid var(--border)' : 'none',
                }}
              >
                {d}
              </div>
            ))}
          </div>
        </div>

        {filteredTasks.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3">
            <span style={{ fontSize: '32px', opacity: 0.2 }}>◻</span>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              No tasks to display
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-auto">
            <div style={{ minWidth: '820px' }}>
              {filteredTasks.map((task, i) => {
                const startISO  = task.startDate ?? task.dueDate;
                const leftPct   = dateToPercent(startISO, monthStart, monthEnd);
                const rightPct  = dateToPercent(task.dueDate, monthStart, monthEnd);
                const widthPct  = Math.max(rightPct - leftPct, 0.8);
                const isSingle  = !task.startDate;
                const barColor  = PRIORITY_COLORS[task.priority];

                return (
                  <div
                    key={task.id}
                    className="flex items-center transition-colors duration-100"
                    style={{
                      height:       40,
                      borderBottom: '1px solid var(--border)',
                      background:   i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.012)',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(139,92,246,0.04)')}
                    onMouseLeave={e => (e.currentTarget.style.background = i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.012)')}
                  >

                    <div
                      className="flex-shrink-0 px-4 flex items-center gap-2"
                      style={{
                        width:        '220px',
                        borderRight:  '1px solid var(--border)',
                        height:       '100%',
                      }}
                    >
                      <span
                        className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{ background: barColor }}
                      />
                      <span
                        className="text-[11px] truncate"
                        style={{ color: 'var(--text-secondary)' }}
                        title={task.title}
                      >
                        {task.title}
                      </span>
                    </div>

                    <div
                      className="flex-1 relative h-full"
                      style={{ minWidth: '600px' }}
                    >

                      <div
                        style={{
                          position:   'absolute',
                          left:       `${todayPct}%`,
                          top:        0,
                          bottom:     0,
                          width:      '1.5px',
                          background: 'rgba(139,92,246,0.45)',
                          zIndex:     10,
                          pointerEvents: 'none',
                        }}
                      />

                      {isSingle ? (
                        <div
                          title={`${task.title} · due ${formatShort(task.dueDate)}`}
                          style={{
                            position:   'absolute',
                            left:       `calc(${leftPct}% - 5px)`,
                            top:        '50%',
                            transform:  'translateY(-50%) rotate(45deg)',
                            width:      '10px',
                            height:     '10px',
                            background: barColor,
                            opacity:    0.85,
                            borderRadius: '2px',
                          }}
                        />
                      ) : (
                        <div
                          title={`${task.title} · ${task.startDate} → ${task.dueDate}`}
                          style={{
                            position:     'absolute',
                            left:         `${leftPct}%`,
                            width:        `${widthPct}%`,
                            top:          '50%',
                            transform:    'translateY(-50%)',
                            height:       '12px',
                            background:   barColor,
                            opacity:      0.82,
                            borderRadius: '6px',
                            cursor:       'pointer',
                            transition:   'opacity 0.15s',
                          }}
                          onMouseEnter={e => ((e.target as HTMLElement).style.opacity = '1')}
                          onMouseLeave={e => ((e.target as HTMLElement).style.opacity = '0.82')}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}