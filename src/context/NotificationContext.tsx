import React, { createContext, useContext, useState, useCallback } from "react";
import { useAuth } from "./AuthContext";

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: "application" | "interview" | "match" | "system";
  read: boolean;
  createdAt: string;
  link?: string;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  addNotification: (n: Omit<Notification, "id" | "read" | "createdAt">) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const initialNotifications: Notification[] = [
  { id: "n1", title: "Application Update", message: "TechCorp has moved your application for Frontend Developer to the interview stage.", type: "application", read: false, createdAt: "2 hours ago", link: "/student/applications" },
  { id: "n2", title: "New Job Match", message: "A new ML Engineer position at AI Labs matches your profile with 92% compatibility.", type: "match", read: false, createdAt: "5 hours ago", link: "/student/jobs" },
  { id: "n3", title: "Interview Scheduled", message: "Your interview with CloudNine for Backend Engineer is scheduled for Jan 20 at 2:00 PM.", type: "interview", read: false, createdAt: "1 day ago", link: "/student/applications" },
  { id: "n4", title: "New Applicant", message: "Sarah Chen applied to your Frontend Developer position with a 95% AI match score.", type: "application", read: false, createdAt: "3 hours ago", link: "/company/applicants" },
  { id: "n5", title: "Application Accepted", message: "Congratulations! Your application for Backend Engineer at CloudNine has been accepted.", type: "application", read: true, createdAt: "2 days ago", link: "/student/applications" },
  { id: "n6", title: "Profile Tip", message: "Adding more skills to your profile can improve your AI placement score by up to 15%.", type: "system", read: true, createdAt: "3 days ago", link: "/student/profile" },
];

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const addNotification = useCallback((n: Omit<Notification, "id" | "read" | "createdAt">) => {
    setNotifications(prev => [{ ...n, id: `n-${Date.now()}`, read: false, createdAt: "Just now" }, ...prev]);
  }, []);

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, markAsRead, markAllAsRead, addNotification }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationProvider");
  return ctx;
};
