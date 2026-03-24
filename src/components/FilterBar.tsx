import { useState, useRef, useEffect } from 'react';
import { useTaskStore } from '../store/TaskContext';
import { Priority, Status, PRIORITY_COLORS, STATUS_COLORS } from '../types';
import { USER_POOL } from '../data/seed';

const STATUSES:   Status[]   = ['To Do', 'In Progress', 'In Review', 'Done'];
const PRIORITIES: Priority[] = ['Critical', 'High', 'Medium', 'Low'];

interface MultiSelectProps<T extends string> {
  label:        string;
  options:      T[];
  selected:     T[];
  onChange:     (v: T[]) => void;
  renderOption?: (o: T) => React.ReactNode;
}

function MultiSelect<T extends string>({
  label, options, selected, onChange, renderOption,
}: MultiSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggle = (opt: T) => {
    onChange(selected.includes(opt)
      ? selected.filter(s => s !== opt)
      : [...selected, opt]);
  };

  const isActive = selected.length > 0;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
                   transition-all duration-150"
        style={{
          background:  isActive ? 'var(--accent-dim)' : 'var(--bg-input)',
          border:      `1px solid ${isActive ? 'var(--border-accent)' : 'var(--border)'}`,
          color:       isActive ? '#c4b5fd' : 'var(--text-secondary)',
        }}
      >
        {label}
        {isActive && (
          <span
            className="text-[9px] font-bold px-1.5 py-0.5 rounded-full"
            style={{ background: 'rgba(139,92,246,0.25)', color: '#c4b5fd' }}
          >
            {selected.length}
          </span>
        )}
        <span style={{ opacity: 0.5, fontSize: '8px' }}>{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div
          className="absolute top-full mt-1 left-0 z-50 rounded-xl py-1 min-w-[170px]"
          style={{
            background: '#1a1a2e',
            border:     '1px solid var(--border-hover)',
            boxShadow:  '0 20px 60px rgba(0,0,0,0.5)',
          }}
        >
          {options.map(opt => (
            <label
              key={opt}
              className="flex items-center gap-2.5 px-3 py-2 cursor-pointer text-xs transition-colors"
              style={{ color: 'var(--text-secondary)' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.04)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <input
                type="checkbox"
                checked={selected.includes(opt)}
                onChange={() => toggle(opt)}
                className="w-3.5 h-3.5 rounded"
                style={{ accentColor: 'var(--accent)' }}
              />
              {renderOption ? renderOption(opt) : opt}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

export default function FilterBar() {
  const { state, dispatch, hasActiveFilters } = useTaskStore();
  const { filters } = state;

  return (
    <div
      className="flex items-center gap-2.5 flex-wrap px-5 py-2.5 flex-shrink-0"
      style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' }}
    >

      <MultiSelect
        label="Status"
        options={STATUSES}
        selected={filters.status}
        onChange={v => dispatch({ type: 'SET_FILTERS', filters: { status: v } })}
        renderOption={opt => (
          <span className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{ background: STATUS_COLORS[opt as Status] }}
            />
            {opt}
          </span>
        )}
      />

      <MultiSelect
        label="Priority"
        options={PRIORITIES}
        selected={filters.priority}
        onChange={v => dispatch({ type: 'SET_FILTERS', filters: { priority: v } })}
        renderOption={opt => (
          <span className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{ background: PRIORITY_COLORS[opt as Priority] }}
            />
            {opt}
          </span>
        )}
      />

      <MultiSelect
        label="Assignee"
        options={USER_POOL.map(u => u.initials)}
        selected={filters.assignee}
        onChange={v => dispatch({ type: 'SET_FILTERS', filters: { assignee: v } })}
        renderOption={opt => {
          const user = USER_POOL.find(u => u.initials === opt)!;
          return (
            <span className="flex items-center gap-2">
              <span
                className="w-5 h-5 rounded-full flex items-center justify-center
                           text-[8px] font-bold text-white flex-shrink-0"
                style={{ background: user.color }}
              >
                {opt}
              </span>
              <span style={{ color: 'var(--text-primary)' }}>{user.name}</span>
            </span>
          );
        }}
      />

      {/* Date range */}
      <div className="flex items-center gap-2">
        <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>From</span>
        <input
          type="date"
          value={filters.dateFrom}
          onChange={e => dispatch({ type: 'SET_FILTERS', filters: { dateFrom: e.target.value } })}
          className="text-[10px] rounded-lg px-2 py-1 outline-none"
          style={{
            background: 'var(--bg-input)',
            border:     '1px solid var(--border)',
            color:      'var(--text-secondary)',
          }}
        />
        <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>To</span>
        <input
          type="date"
          value={filters.dateTo}
          onChange={e => dispatch({ type: 'SET_FILTERS', filters: { dateTo: e.target.value } })}
          className="text-[10px] rounded-lg px-2 py-1 outline-none"
          style={{
            background: 'var(--bg-input)',
            border:     '1px solid var(--border)',
            color:      'var(--text-secondary)',
          }}
        />
      </div>

      {hasActiveFilters && (
        <button
          onClick={() => dispatch({ type: 'CLEAR_FILTERS' })}
          className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs
                     font-medium transition-all duration-150"
          style={{
            color:      '#f87171',
            background: 'rgba(239,68,68,0.08)',
            border:     '1px solid rgba(239,68,68,0.25)',
          }}
        >
          ✕ Clear filters
        </button>
      )}
    </div>
  );
}