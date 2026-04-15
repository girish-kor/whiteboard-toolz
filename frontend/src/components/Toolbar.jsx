import { useWhiteboardStore } from '../store/useWhiteboardStore';

const tools = [
  { id: 'pen',    label: '✏️' },
  { id: 'eraser', label: '⬜' },
  { id: 'rect',   label: '▭' },
  { id: 'circle', label: '○' },
  { id: 'text',   label: 'T' },
  { id: 'select', label: '↖' },
];
const colors = ['#1a1a1a','#e74c3c','#3498db','#2ecc71','#f39c12','#9b59b6'];

export default function Toolbar({ onUndo }) {
  const { tool, color, strokeWidth, setTool, setColor, setStrokeWidth } = useWhiteboardStore();
  return (
    <div class="absolute left-4 top-1/2 -translate-y-1/2 z-10 flex flex-col gap-2
                bg-white rounded-2xl shadow-lg border border-gray-100 p-2">
      {tools.map((t) => (
        <button
          key={t.id}
          title={t.id}
          onClick={() => setTool(t.id)}
          class={`w-9 h-9 rounded-xl flex items-center justify-center text-base transition
            ${tool === t.id ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100 text-gray-700'}`}
        >
          {t.label}
        </button>
      ))}
      <div class="border-t border-gray-100 pt-2 flex flex-col gap-1">
        {colors.map((c) => (
          <button
            key={c}
            onClick={() => setColor(c)}
            class={`w-6 h-6 rounded-full mx-auto transition ${color === c ? 'ring-2 ring-offset-1 ring-blue-400' : ''}`}
            style={{ background: c }}
          />
        ))}
      </div>
      <div class="border-t border-gray-100 pt-2">
        <input
          type="range" min="1" max="20" value={strokeWidth}
          onInput={(e) => setStrokeWidth(Number(e.target.value))}
          class="w-full accent-blue-500"
        />
      </div>
      <div class="border-t border-gray-100 pt-2">
        <button
          onClick={onUndo}
          title="Undo (Ctrl+Z)"
          class="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-gray-100"
        >↩</button>
      </div>
    </div>
  );
}
