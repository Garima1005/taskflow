import { lazy, Suspense } from 'react';
import { useTaskStore } from './store/TaskContext';
import { useFilterSync } from './hooks/useFilterSync';
import { usePresence } from './hooks/usePresence';
import FilterBar from './components/FilterBar';
import PresenceBar from './components/PresenceBar';
import { ViewType } from './types';

const KanbanView   = lazy(() => import('./views/KanbanView'));
const ListView     = lazy(() => import('./views/ListView'));
const TimelineView = lazy(() => import('./views/TimelineView'));

const TABS: { id: ViewType; label: string; icon: string }[] = [
  { id: 'kanban',   label: 'Board',    icon: '⬛' },
  { id: 'list',     label: 'List',     icon: '☰'  },
  { id: 'timeline', label: 'Timeline', icon: '▬'  },
];

function AppShell() {
  const { state, dispatch } = useTaskStore();
  const { users }           = usePresence();
  useFilterSync();

  return (
    <div
      className="flex flex-col h-screen overflow-hidden"
      style={{ background: 'var(--bg-base)' }}
    >

      <header
        className="flex items-center justify-between px-5 py-3 flex-shrink-0"
        style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' }}
      >
  
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center
                       text-sm font-bold text-white flex-shrink-0"
            style={{ background: 'linear-gradient(135deg,#8b5cf6,#6366f1)' }}
          >
            V
          </div>
          <div>
            <div
              className="text-sm font-semibold leading-none"
              style={{ color: 'var(--text-primary)', fontFamily: "'DM Sans', sans-serif" }}
            >
              Velozity Tracker
            </div>
            <div
              className="text-[10px] mt-0.5"
              style={{ color: 'var(--text-muted)' }}
            >
              Project Management
            </div>
          </div>
        </div>


        <div
          className="flex items-center gap-1 p-1 rounded-xl"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)' }}
        >
          {TABS.map(tab => {
            const active = state.activeView === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => dispatch({ type: 'SET_VIEW', view: tab.id })}
                className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-semibold"
                style={{
                  background: active ? 'var(--accent)' : 'transparent',
                  color:      active ? '#fff' : 'var(--text-secondary)',
                  boxShadow:  active ? '0 4px 14px rgba(139,92,246,0.35)' : 'none',
                }}
              >
                <span style={{ fontSize: '11px' }}>{tab.icon}</span>
                {tab.label}
              </button>
            );
          })}
        </div>

        <div style={{ width: '160px' }} />
      </header>

      <PresenceBar users={users} />

      <FilterBar />

      <main className="flex-1 overflow-hidden" style={{ minHeight: 0 }}>
        <Suspense
          fallback={
            <div
              className="h-full flex items-center justify-center text-sm"
              style={{ color: 'var(--text-muted)' }}
            >
              Loading…
            </div>
          }
        >
          {state.activeView === 'kanban'   && <KanbanView />}
          {state.activeView === 'list'     && <ListView />}
          {state.activeView === 'timeline' && <TimelineView />}
        </Suspense>
      </main>
    </div>
  );
}

export default function App() {
  return <AppShell />;
}