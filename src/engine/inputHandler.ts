import {
  CELL_H,
  CELL_W,
  GRID_COLS,
  GRID_ROWS,
  GRID_X,
  GRID_Y,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
} from '../types';

export interface CanvasTransform {
  width: number;
  height: number;
  scale: number;
  offsetX: number;
  offsetY: number;
  dpr: number;
}

export interface InputCallbacks {
  onTapLogical: (x: number, y: number) => void;
  onMoveLogical: (x: number, y: number) => void;
  onFirstInteraction: () => void;
}

export function computeCanvasTransform(cssWidth: number, cssHeight: number): CanvasTransform {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const scale = Math.min(cssWidth / LOGICAL_WIDTH, cssHeight / LOGICAL_HEIGHT);
  const offsetX = (cssWidth - LOGICAL_WIDTH * scale) / 2;
  const offsetY = (cssHeight - LOGICAL_HEIGHT * scale) / 2;
  return { width: cssWidth, height: cssHeight, scale, offsetX, offsetY, dpr };
}

export function screenToLogical(
  clientX: number,
  clientY: number,
  rect: DOMRect,
  transform: CanvasTransform
): { x: number; y: number } {
  const cssX = clientX - rect.left;
  const cssY = clientY - rect.top;
  return {
    x: (cssX - transform.offsetX) / transform.scale,
    y: (cssY - transform.offsetY) / transform.scale,
  };
}

export function logicalToGrid(lx: number, ly: number): { row: number; col: number } | null {
  if (lx < GRID_X || ly < GRID_Y) return null;
  const col = Math.floor((lx - GRID_X) / CELL_W);
  const row = Math.floor((ly - GRID_Y) / CELL_H);
  if (row < 0 || row >= GRID_ROWS || col < 0 || col >= GRID_COLS) return null;
  return { row, col };
}

export class InputHandler {
  private canvas: HTMLCanvasElement;
  private getTransform: () => CanvasTransform;
  private callbacks: InputCallbacks;
  private lastTouchTimestamp = 0;

  constructor(
    canvas: HTMLCanvasElement,
    getTransform: () => CanvasTransform,
    callbacks: InputCallbacks
  ) {
    this.canvas = canvas;
    this.getTransform = getTransform;
    this.callbacks = callbacks;

    this.canvas.addEventListener('touchstart', this.handleTouchStart, { passive: false });
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
  }

  private handleTouchStart = (e: TouchEvent): void => {
    e.preventDefault();
    this.lastTouchTimestamp = performance.now();
    this.callbacks.onFirstInteraction();
    const rect = this.canvas.getBoundingClientRect();
    const transform = this.getTransform();

    // Multi-touch support: process EVERY simultaneous finger touch!
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      const pt = screenToLogical(touch.clientX, touch.clientY, rect, transform);
      this.callbacks.onTapLogical(pt.x, pt.y);
    }
  };

  private handlePointerDown = (e: PointerEvent): void => {
    // Avoid double-handling touch events already handled by touchstart
    if (e.pointerType === 'touch' && performance.now() - this.lastTouchTimestamp < 450) {
      return;
    }
    this.callbacks.onFirstInteraction();
    const rect = this.canvas.getBoundingClientRect();
    const pt = screenToLogical(e.clientX, e.clientY, rect, this.getTransform());
    this.callbacks.onTapLogical(pt.x, pt.y);
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (e.pointerType === 'touch') return;
    const rect = this.canvas.getBoundingClientRect();
    const pt = screenToLogical(e.clientX, e.clientY, rect, this.getTransform());
    this.callbacks.onMoveLogical(pt.x, pt.y);
  };

  public destroy(): void {
    this.canvas.removeEventListener('touchstart', this.handleTouchStart);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
  }
}
