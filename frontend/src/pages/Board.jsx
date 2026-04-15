import { useEffect } from 'preact/hooks';
import { useWhiteboardStore } from '../store/useWhiteboardStore';
import { useAuthStore }       from '../store/useAuthStore';
import { getSocket, disconnectSocket } from '../utils/socket';
import Canvas  from '../components/Canvas';
import Toolbar from '../components/Toolbar';

export default function Board({ roomId }) {
  const { accessToken }                              = useAuthStore();
  const { applyOp, updateCursor, removeCursor, seq } = useWhiteboardStore();

  const socket = accessToken ? getSocket(accessToken) : null;

  useEffect(() => {
    if (!socket || !roomId) return;

    socket.emit('join-room', { roomId });

    socket.on('op',       applyOp);
    socket.on('cursor',   ({ socketId, userId, x, y }) => updateCursor(socketId, userId, x, y));
    socket.on('peer-left',({ socketId }) => removeCursor(socketId));
    socket.on('error',    ({ message }) => console.error('[ws error]', message));

    return () => {
      socket.off('op');
      socket.off('cursor');
      socket.off('peer-left');
      socket.off('error');
    };
  }, [socket, roomId]);

  // Keyboard shortcut: Ctrl+Z → undo
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        socket?.emit('undo', { roomId });
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [socket, roomId]);

  return (
    <div class="w-screen h-screen relative overflow-hidden">
      <Canvas socket={socket} roomId={roomId} />
      <Toolbar onUndo={() => socket?.emit('undo', { roomId })} />
    </div>
  );
}
