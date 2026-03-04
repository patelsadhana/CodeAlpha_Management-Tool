import { createContext, useState, useEffect, useContext } from 'react';
import axios from '../utils/axiosInstance';
import { SocketContext } from './SocketContext';

export const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const { socket } = useContext(SocketContext);

  useEffect(() => {
    // fetch existing notifications
    axios.get('/notifications').then((res) => setNotifications(res.data));
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on('notification', (note) => {
        setNotifications((prev) => [note, ...prev]);
      });
    }
  }, [socket]);

  const markRead = async (id) => {
    await axios.post(`/notifications/${id}/read`);
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    );
  };

  return (
    <NotificationContext.Provider value={{ notifications, markRead }}>
      {children}
    </NotificationContext.Provider>
  );
};
