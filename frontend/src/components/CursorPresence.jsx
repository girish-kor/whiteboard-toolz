import { useWhiteboardStore } from '../store/useWhiteboardStore';

const COLORS = ['#e74c3c','#3498db','#2ecc71','#f39c12','#9b59b6'];
const colorFor = (id) => COLORS[id.charCodeAt(0) % COLORS.length];

export default function CursorPresence() {
  const cursors = useWhiteboardStore((s) => s.cursors);
  return (
    <>
      {Object.entries(cursors).map(([socketId, { userId, x, y }]) => (
        <div
          key={socketId}
          class="pointer-events-none absolute flex items-center gap-1 text-xs font-semibold"
          style={{ left: x, top: y, transform: 'translate(8px, 8px)', color: colorFor(userId) }}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill={colorFor(userId)}>
            <path d="M0 0 L0 10 L3.5 7 L5.5 11 L7 10.5 L5 6.5 L9 6.5 Z"/>
          </svg>
          <span class="bg-white/80 px-1 rounded shadow">{userId.slice(-4)}</span>
        </div>
      ))}
    </>
  );
}
