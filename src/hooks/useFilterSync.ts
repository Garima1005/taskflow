import { useEffect } from 'react';
import { useTaskStore } from '../store/TaskContext';
import { Filters, Priority, Status } from '../types';

function filtersToParams(f: Filters): string {
  const p = new URLSearchParams();
  if (f.status.length)   p.set('status',   f.status.join(','));
  if (f.priority.length) p.set('priority', f.priority.join(','));
  if (f.assignee.length) p.set('assignee', f.assignee.join(','));
  if (f.dateFrom)        p.set('dateFrom', f.dateFrom);
  if (f.dateTo)          p.set('dateTo',   f.dateTo);
  return p.toString();
}

function paramsToFilters(search: string): Partial<Filters> {
  const p   = new URLSearchParams(search);
  const out: Partial<Filters> = {};
  const status   = p.get('status');
  const priority = p.get('priority');
  const assignee = p.get('assignee');
  const dateFrom = p.get('dateFrom');
  const dateTo   = p.get('dateTo');
  if (status)   out.status   = status.split(',') as Status[];
  if (priority) out.priority = priority.split(',') as Priority[];
  if (assignee) out.assignee = assignee.split(',');
  if (dateFrom) out.dateFrom = dateFrom;
  if (dateTo)   out.dateTo   = dateTo;
  return out;
}

export function useFilterSync() {
  const { state, dispatch } = useTaskStore();

  useEffect(() => {
    const parsed = paramsToFilters(window.location.search);
    if (Object.keys(parsed).length > 0) {
      dispatch({ type: 'SET_FILTERS', filters: parsed });
    }
  }, []);

  useEffect(() => {
    const qs  = filtersToParams(state.filters);
    const url = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, '', url);
  }, [state.filters]);
}