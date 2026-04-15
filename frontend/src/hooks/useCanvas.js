import { useRef, useEffect, useCallback } from 'preact/hooks';
import { v4 as uuidv4 } from 'uuid'; // add uuid to frontend deps
import { useWhiteboardStore } from '../store/useWhiteboardStore';

// Minimal canvas hook — handles pointer events → operations
// For production: replace with a canvas library (Konva, Fabric.js) for
// shape hit-testing, transforms, and multi-select
export const useCanvas = (socket, roomId) => {
  const canvasRef  = useRef(null);
  const drawing    = useRef(false);
  const currentOp  = useRef(null);
  const { tool, color, strokeWidth, applyOp, addToHistory } = useWhiteboardStore();

  const emit = useCallback((op) => {
    if (!socket || !roomId) return;
    socket.emit('op', { roomId, op });
    addToHistory(op.id);
  }, [socket, roomId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const onPointerDown = (e) => {
      drawing.current  = true;
      const id = uuidv4();
      const pt = { x: e.offsetX, y: e.offsetY };
      currentOp.current = {
        id,
        type:    'add',
        payload: { id, tool, color, strokeWidth, points: [pt] },
      };
    };

    const onPointerMove = (e) => {
      if (!drawing.current || !currentOp.current) return;
      currentOp.current.payload.points.push({ x: e.offsetX, y: e.offsetY });
      // Throttle to 60fps — emit cursor separately
      socket?.emit('cursor', { roomId, x: e.offsetX, y: e.offsetY });
    };

    const onPointerUp = () => {
      if (!drawing.current || !currentOp.current) return;
      drawing.current = false;
      emit(currentOp.current);
      currentOp.current = null;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup',   onPointerUp);
    canvas.addEventListener('pointerleave',onPointerUp);

    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup',   onPointerUp);
      canvas.removeEventListener('pointerleave',onPointerUp);
    };
  }, [tool, color, strokeWidth, emit, roomId]);

  return canvasRef;
};
