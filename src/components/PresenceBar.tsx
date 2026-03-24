import { MockUser } from '../types';

interface Props { users: MockUser[] }

export default function PresenceBar({ users }: Props) {
  const active = users.filter(u => u.currentTaskId !== null);
  return (
    <div
      className="flex items-center gap-3 px-5 py-2 flex-shrink-0"
      style={{
        background:   'var(--bg-surface)',
        borderBottom: '1px solid var(--border)',
        fontSize:     '11px',
        color:        'var(--text-muted)',
      }}
    >
        
      <div className="flex -space-x-2 items-center">
        {active.map(u => (
          <div
            key={u.id}
            title={u.name}
            className="w-6 h-6 rounded-full border-2 flex items-center justify-center
                       text-[9px] font-bold text-white"
            style={{ background: u.color, borderColor: 'var(--bg-surface)' }}
          >
            {u.initials}
          </div>
        ))}
      </div>
      <span style={{ color: 'var(--text-secondary)' }}>
        <span className="font-semibold" style={{ color: '#4ade80' }}>{active.length}</span>
        {' '}{active.length === 1 ? 'person is' : 'people are'} viewing this board
      </span>
      <div className="ml-auto flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-green-400 live-pulse inline-block" />
        <span style={{ color: '#4ade80', fontSize: '10px' }}>Live</span>
      </div>
    </div>
  );
}