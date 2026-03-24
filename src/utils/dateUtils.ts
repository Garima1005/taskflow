export interface DueDateInfo {
  label:        string;
  isOverdue:    boolean;
  isDueToday:   boolean;
  isVeryOverdue: boolean; 
}

export function formatDueDate(dueDate: string): DueDateInfo {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);

  const diffDays = Math.round((today.getTime() - due.getTime()) / 86_400_000);

  if (diffDays === 0)
    return { label: 'Due Today', isOverdue: false, isDueToday: true,  isVeryOverdue: false };
  if (diffDays > 7)
    return { label: `${diffDays}d overdue`, isOverdue: true, isDueToday: false, isVeryOverdue: true };
  if (diffDays > 0)
    return { label: formatShort(dueDate), isOverdue: true, isDueToday: false, isVeryOverdue: false };

  return { label: formatShort(dueDate), isOverdue: false, isDueToday: false, isVeryOverdue: false };
}

export function formatShort(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function getTodayISO(): string {
  return new Date().toISOString().split('T')[0];
}

export function dateToPercent(iso: string, monthStart: Date, monthEnd: Date): number {
  const t       = new Date(iso).getTime();
  const start   = monthStart.getTime();
  const end     = monthEnd.getTime();
  const clamped = Math.max(start, Math.min(end, t));
  return ((clamped - start) / (end - start)) * 100;
}