import { useEffect, useRef } from 'preact/hooks';
import { useWhiteboardStore } from '../store/useWhiteboardStore';
import { useCanvas } from '../hooks/useCanvas';
import CursorPresence from './CursorPresence';

// Redraws the canvas whenever elements change
// Production note: use requestAnimationFrame + dirty-region tracking for perf
const redraw = (canvas, elements) => {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const el of Object.values(elements)) {
    if (el.tool === 'pen' && el.points?.length > 1) {
      ctx.beginPath();
      ctx.strokeStyle = el.color;
      ctx.lineWidth   = el.strokeWidth;
      ctx.lineCap     = 'round';
      ctx.lineJoin    = 'round';
      ctx.moveTo(el.points[0].x, el.points[0].y);
      for (let i = 1; i < el.points.length; i++) {
        ctx.lineTo(el.points[i].x, el.points[i].y);
      }
      ctx.stroke();
    }
  }
};

export default function Canvas({ socket, roomId }) {
  const elements  = useWhiteboardStore((s) => s.elements);
  const canvasRef = useCanvas(socket, roomId);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) redraw(canvas, elements);
  }, [elements]);

  return (
    <div class="relative w-full h-full overflow-hidden bg-white">
      <canvas
        ref={canvasRef}
        width={window.innerWidth}
        height={window.innerHeight}
        class="absolute inset-0 touch-none"
        style="cursor: crosshair"
      />
      <CursorPresence />
    </div>
  );
}
