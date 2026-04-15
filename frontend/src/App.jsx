import { useState } from 'preact/hooks';
import { useAuthStore } from './store/useAuthStore';
import Login from './pages/Login';
import Board from './pages/Board';

// Minimal router — replace with preact-router or wouter for real routing
export default function App() {
  const { user }        = useAuthStore();
  const [roomId, setRoomId] = useState(null);

  if (!user)   return <Login onSuccess={() => {}} />;
  if (!roomId) return <RoomPicker onPick={setRoomId} />;
  return <Board roomId={roomId} />;
}

function RoomPicker({ onPick }) {
  const [id, setId] = useState('');
  const { logout }  = useAuthStore();
  return (
    <div class="min-h-screen flex items-center justify-center bg-gray-50">
      <div class="bg-white rounded-2xl shadow-md p-8 w-full max-w-sm">
        <h1 class="text-2xl font-bold mb-4">Open Board</h1>
        <input value={id} onInput={(e) => setId(e.target.value)}
          placeholder="Board Room ID" class="input w-full mb-3" />
        <button onClick={() => id && onPick(id)}
          class="w-full bg-blue-600 text-white py-2 rounded-xl hover:bg-blue-700 font-semibold">
          Join
        </button>
        <button onClick={logout} class="mt-3 text-sm text-gray-500 hover:underline w-full text-center">
          Sign out
        </button>
      </div>
    </div>
  );
}
