import { useRef, useCallback } from 'react';
import { Status } from '../types';
import { useTaskStore } from '../store/TaskContext';

const COLUMNS: Status[] = ['To Do', 'In Progress', 'In Review', 'Done'];

interface DragState {
  taskId:         string;
  originalStatus: Status;
  ghost:          HTMLElement | null;
  placeholder:    HTMLElement | null;
  sourceEl:       HTMLElement | null;
  startX:         number;
  startY:         number;
}

export function useDragAndDrop() {
  const { dispatch }    = useTaskStore();
  const drag            = useRef<DragState | null>(null);
  const activeCol       = useRef<Status | null>(null);

  const onPointerDown = useCallback((
    e: React.PointerEvent<HTMLElement>,
    taskId: string,
    status: Status,
  ) => {
   
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.stopPropagation();

    const sourceEl = e.currentTarget as HTMLElement;
    const rect     = sourceEl.getBoundingClientRect();

    const ghost = sourceEl.cloneNode(true) as HTMLElement;
    ghost.style.cssText = `
      position:fixed;
      left:${rect.left}px;
      top:${rect.top}px;
      width:${rect.width}px;
      pointer-events:none;
      opacity:0.78;
      z-index:9999;
      box-shadow:0 20px 60px rgba(0,0,0,0.6),0 0 0 1.5px rgba(139,92,246,0.5);
      transform:rotate(1.5deg) scale(1.03);
      border-radius:12px;
      transition:transform 0.08s;
    `;
    document.body.appendChild(ghost);

    const placeholder = document.createElement('div');
    placeholder.style.cssText = `
      height:${rect.height}px;
      background:rgba(139,92,246,0.07);
      border:1.5px dashed rgba(139,92,246,0.35);
      border-radius:12px;
      margin-bottom:8px;
      flex-shrink:0;
    `;

    sourceEl.parentNode?.insertBefore(placeholder, sourceEl);
    sourceEl.style.display = 'none';

    COLUMNS.forEach(c => {
      document.querySelector(`[data-column="${c}"]`)?.classList.add('drag-target');
    });

    drag.current = {
      taskId, originalStatus: status,
      ghost, placeholder, sourceEl,
      startX: e.clientX, startY: e.clientY,
    };
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const ds = drag.current;
    if (!ds?.ghost) return;

    const dx = e.clientX - ds.startX;
    const dy = e.clientY - ds.startY;
    ds.ghost.style.left  = `${parseFloat(ds.ghost.style.left) + dx}px`;
    ds.ghost.style.top   = `${parseFloat(ds.ghost.style.top)  + dy}px`;
    ds.startX = e.clientX;
    ds.startY = e.clientY;

    ds.ghost.style.pointerEvents = 'none';
    const el = document.elementFromPoint(e.clientX, e.clientY);
    ds.ghost.style.pointerEvents = '';

    let hoveredCol: Status | null = null;
    let node = el as HTMLElement | null;
    while (node) {
      const col = node.dataset?.column as Status | undefined;
      if (col && (COLUMNS as string[]).includes(col)) { hoveredCol = col; break; }
      node = node.parentElement;
    }

    if (hoveredCol !== activeCol.current) {
      if (activeCol.current)
        document.querySelector(`[data-column="${activeCol.current}"]`)?.classList.remove('drag-over');
      if (hoveredCol)
        document.querySelector(`[data-column="${hoveredCol}"]`)?.classList.add('drag-over');
      activeCol.current = hoveredCol;
    }
  }, []);

  const onPointerUp = useCallback((_e: React.PointerEvent<HTMLElement>) => {
    const ds = drag.current;
    if (!ds) return;

    ds.ghost?.remove();
    ds.placeholder?.remove();
    if (ds.sourceEl) ds.sourceEl.style.display = '';

    COLUMNS.forEach(c => {
      const el = document.querySelector(`[data-column="${c}"]`);
      el?.classList.remove('drag-target', 'drag-over');
    });

    const dropped = activeCol.current;
    activeCol.current = null;
    drag.current      = null;

    if (dropped && dropped !== ds.originalStatus) {
      dispatch({ type: 'MOVE_TASK', id: ds.taskId, newStatus: dropped });
    }

  }, [dispatch]);

  return { onPointerDown, onPointerMove, onPointerUp };
}