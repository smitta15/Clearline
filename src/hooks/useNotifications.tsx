import { useState, useEffect, useCallback } from 'react';
import { Notification } from '../types/database';
import { getUserNotifications, markNotificationAsRead, markAllNotificationsAsRead } from '../lib/api';

export function useNotifications(userId?: string) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchNotifications = useCallback(async () => {
    if (!userId) {
      setNotifications([]);
      setLoading(false);
      return;
    }
    try {
      const data = await getUserNotifications(userId);
      setNotifications(data);
    } catch (err) {
      console.error('Failed to load notifications', err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchNotifications();

    const handleUpdate = () => {
      fetchNotifications();
    };

    window.addEventListener('clearance_update', handleUpdate);
    return () => window.removeEventListener('clearance_update', handleUpdate);
  }, [fetchNotifications]);

  const markAsRead = async (notifId: string) => {
    await markNotificationAsRead(notifId);
    setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, read: true } : n)));
  };

  const markAllRead = async () => {
    if (!userId) return;
    await markAllNotificationsAsRead(userId);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllRead,
    refreshNotifications: fetchNotifications,
  };
}
