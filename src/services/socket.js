import { io } from 'socket.io-client';

const WS_URL = import.meta.env.VITE_WS_URL || undefined;

let socketInstance = null;

export function getSocket() {
  if (!socketInstance) {
    const token = localStorage.getItem('access_token');
    const options = {
      auth: { token },
      transports: ['polling', 'websocket'],
    };
    socketInstance = WS_URL ? io(WS_URL, options) : io(options);

    socketInstance.on('connect', () => {
      console.log('Socket connected');
    });

    socketInstance.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    socketInstance.on('connect_error', (err) => {
      console.error('Socket connection error:', err.message);
    });
  }
  return socketInstance;
}

export function disconnectSocket() {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
}

export function joinTenantRoom(tenantId) {
  const socket = getSocket();
  if (socket) {
    socket.emit('join_tenant', { tenantId });
  }
}

export function leaveTenantRoom(tenantId) {
  const socket = getSocket();
  if (socket) {
    socket.emit('leave_tenant', { tenantId });
  }
}

export function onSocketEvent(event, handler) {
  const socket = getSocket();
  if (socket) {
    socket.on(event, handler);
  }
}

export function offSocketEvent(event, handler) {
  const socket = getSocket();
  if (socket) {
    socket.off(event, handler);
  }
}