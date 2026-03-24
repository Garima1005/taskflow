export type Priority = 'Critical' | 'High' | 'Medium' | 'Low';
export type Status   = 'To Do' | 'In Progress' | 'In Review' | 'Done';
export type ViewType = 'kanban' | 'list' | 'timeline';
export type SortField     = 'title' | 'priority' | 'dueDate';
export type SortDirection = 'asc' | 'desc';

export interface Task {
  id:            string;
  title:         string;
  assignee:      string;       
  assigneeName:  string;
  assigneeColor: string;       
  priority:      Priority;
  status:        Status;
  startDate:     string | null;
  dueDate:       string;        
}

export interface Filters {
  status:   Status[];
  priority: Priority[];
  assignee: string[];   
  dateFrom: string;
  dateTo:   string;
}

export interface SortState {
  field:     SortField;
  direction: SortDirection;
}

export interface MockUser {
  id:            string;
  name:          string;
  initials:      string;
  color:         string;
  currentTaskId: string | null;
}

export const PRIORITY_ORDER: Record<Priority, number> = {
  Critical: 0, High: 1, Medium: 2, Low: 3,
};

export const STATUS_COLORS: Record<Status, string> = {
  'To Do':       '#6366f1',
  'In Progress': '#f59e0b',
  'In Review':   '#3b82f6',
  'Done':        '#10b981',
};

export const PRIORITY_COLORS: Record<Priority, string> = {
  Critical: '#ef4444',
  High:     '#f97316',
  Medium:   '#eab308',
  Low:      '#22c55e',
};