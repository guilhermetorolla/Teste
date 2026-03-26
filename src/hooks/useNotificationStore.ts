import { useState, useCallback, useMemo } from "react";

export interface Notification {
  id: string;
  type: "feedback_received" | "feedback_approved" | "feedback_rejected" | "prize_redeemed" | "ranking_up" | "ranking_down" | "system";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  link?: string;
}

const STORAGE_KEY = "reconhece:notifications";

const seedNotifications: Notification[] = [
  {
    id: "notif-1", type: "feedback_received",
    title: "Novo reconhecimento!",
    message: "Carlos Eduardo te reconheceu por 'Integração exemplar'",
    read: false, createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(), link: "/feedbacks",
  },
  {
    id: "notif-2", type: "feedback_approved",
    title: "Feedback aprovado",
    message: "Seu reconhecimento para Fernanda foi aprovado",
    read: false, createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(), link: "/feedbacks",
  },
  {
    id: "notif-3", type: "system",
    title: "Bem-vindo ao Reconhece!",
    message: "Comece reconhecendo um colega de trabalho",
    read: true, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), link: "/feedbacks/novo",
  },
  {
    id: "notif-4", type: "prize_redeemed",
    title: "Prêmio disponível",
    message: "Novos prêmios foram adicionados à loja. Confira!",
    read: true, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), link: "/loja",
  },
];

function loadNotifications(): Notification[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : seedNotifications;
  } catch {
    return seedNotifications;
  }
}

function saveNotifications(notifs: Notification[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notifs));
}

export function useNotificationStore() {
  const [notifications, setNotifications] = useState<Notification[]>(loadNotifications);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) => {
      const next = prev.map((n) => n.id === id ? { ...n, read: true } : n);
      saveNotifications(next);
      return next;
    });
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, read: true }));
      saveNotifications(next);
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
    saveNotifications([]);
  }, []);

  const addNotification = useCallback((notif: Omit<Notification, "id" | "createdAt" | "read">) => {
    setNotifications((prev) => {
      const newNotif: Notification = {
        ...notif,
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        read: false,
        createdAt: new Date().toISOString(),
      };
      const next = [newNotif, ...prev];
      saveNotifications(next);
      return next;
    });
  }, []);

  return { notifications, unreadCount, markAsRead, markAllAsRead, clearAll, addNotification };
}
