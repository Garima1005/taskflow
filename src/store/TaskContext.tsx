import {
  createContext, useContext, useReducer,
  useMemo, ReactNode,
} from 'react';
import {
  Task, Status, Filters, ViewType,
  SortState, PRIORITY_ORDER,
} from '../types';
import { generateTasks } from '../data/seed';


interface AppState {
  tasks:      Task[];
  activeView: ViewType;
  filters:    Filters;
  sort:       SortState;
}

const EMPTY_FILTERS: Filters = {
  status: [], priority: [], assignee: [], dateFrom: '', dateTo: '',
};

const initialState: AppState = {
  tasks:      generateTasks(10),
  activeView: 'kanban',
  filters:    EMPTY_FILTERS,
  sort:       { field: 'dueDate', direction: 'asc' },
};


type Action =
  | { type: 'MOVE_TASK';     id: string; newStatus: Status }
  | { type: 'UPDATE_STATUS'; id: string; status: Status }
  | { type: 'SET_VIEW';      view: ViewType }
  | { type: 'SET_FILTERS';   filters: Partial<Filters> }
  | { type: 'CLEAR_FILTERS' }
  | { type: 'SET_SORT';      sort: SortState };


function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'MOVE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === action.id ? { ...t, status: action.newStatus } : t
        ),
      };
    case 'UPDATE_STATUS':
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === action.id ? { ...t, status: action.status } : t
        ),
      };
    case 'SET_VIEW':
      return { ...state, activeView: action.view };
    case 'SET_FILTERS':
      return { ...state, filters: { ...state.filters, ...action.filters } };
    case 'CLEAR_FILTERS':
      return { ...state, filters: EMPTY_FILTERS };
    case 'SET_SORT':
      return { ...state, sort: action.sort };
    default:
      return state;
  }
}


interface ContextValue {
  state:           AppState;
  dispatch:        React.Dispatch<Action>;
  filteredTasks:   Task[];
  hasActiveFilters: boolean;
}

const TaskContext = createContext<ContextValue | null>(null);


export function TaskProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const filteredTasks = useMemo(() => {
    let list = [...state.tasks];
    const { status, priority, assignee, dateFrom, dateTo } = state.filters;

    if (status.length)   list = list.filter(t => status.includes(t.status));
    if (priority.length) list = list.filter(t => priority.includes(t.priority));
    if (assignee.length) list = list.filter(t => assignee.includes(t.assignee));
    if (dateFrom)        list = list.filter(t => t.dueDate >= dateFrom);
    if (dateTo)          list = list.filter(t => t.dueDate <= dateTo);

    list.sort((a, b) => {
      const { field, direction } = state.sort;
      let cmp = 0;
      if (field === 'title')    cmp = a.title.localeCompare(b.title);
      if (field === 'priority') cmp = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      if (field === 'dueDate')  cmp = a.dueDate.localeCompare(b.dueDate);
      return direction === 'asc' ? cmp : -cmp;
    });

    return list;
  }, [state.tasks, state.filters, state.sort]);

  const hasActiveFilters = useMemo(() => {
    const f = state.filters;
    return f.status.length > 0 || f.priority.length > 0 ||
           f.assignee.length > 0 || !!f.dateFrom || !!f.dateTo;
  }, [state.filters]);

  return (
    <TaskContext.Provider value={{ state, dispatch, filteredTasks, hasActiveFilters }}>
      {children}
    </TaskContext.Provider>
  );
}


export function useTaskStore() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTaskStore must be used inside <TaskProvider>');
  return ctx;
}