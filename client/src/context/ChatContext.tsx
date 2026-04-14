import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";
import { useAuth } from "./AuthContext";
import api from "@/api/axios";
import { io, Socket } from "socket.io-client";

export interface ChatMessage {
  id: string;
  _id?: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: string;
  isOwn?: boolean;
  msgType?: string;
  mediaUrl?: string;
  location?: { lat: number; lng: number };
}

export interface Conversation {
  id: string;
  participantId: string;
  participantName: string;
  participantRole: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  messages: ChatMessage[];
}

interface ChatContextType {
  conversations: Conversation[];
  activeConversation: Conversation | null;
  setActiveConversation: (id: string) => void;
  sendMessage: (conversationId: string, content: string, senderName: string, options?: { msgType?: string, mediaUrl?: string, location?: any }) => void;
  chatUsers: any[];
  startConversation: (userId: string) => void;
  isTyping: boolean;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

const SOCKET_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvoId, setActiveId] = useState<string | null>(null);
  const [chatUsers, setChatUsers] = useState<any[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const { user } = useAuth();
  const socketRef = useRef<Socket | null>(null);

  // Connect socket when user logs in
  useEffect(() => {
    if (!user) return;

    const socket = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('join', user.id || user._id);
    });

    socket.on('receive_message', (message: any) => {
      const senderId = message.sender;
      setConversations(prev => {
        const existing = prev.find(c => c.participantId === senderId);
        if (existing) {
          return prev.map(c =>
            c.participantId === senderId
              ? {
                  ...c,
                  messages: [...c.messages, {
                    id: message._id || `m-${Date.now()}`,
                    senderId: message.sender,
                    senderName: '',
                    content: message.content || '',
                    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                    isOwn: false,
                    msgType: message.msgType || 'text',
                    mediaUrl: message.mediaUrl,
                    location: message.location
                  }],
                  lastMessage: message.msgType === 'image' ? '🖼️ Image' : message.msgType === 'audio' ? '🎤 Voice message' : message.msgType === 'location' ? '📍 Location' : message.content,
                  lastMessageTime: 'Just now',
                  unreadCount: c.id === activeConvoId ? 0 : c.unreadCount + 1
                }
              : c
          );
        }
        return prev;
      });
    });

    socket.on('user_typing', () => setIsTyping(true));
    socket.on('user_stop_typing', () => setIsTyping(false));

    return () => {
      socket.disconnect();
    };
  }, [user]);

  // Fetch conversations and available chat users
  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        const [convoRes, usersRes] = await Promise.all([
          api.get('/messages/conversations').catch(() => ({ data: [] })),
          api.get('/messages/users').catch(() => ({ data: [] }))
        ]);

        const convos: Conversation[] = convoRes.data.map((c: any) => ({
          id: c.contact._id,
          participantId: c.contact._id,
          participantName: c.contact.name || c.contact.email,
          participantRole: c.contact.role || 'student',
          lastMessage: c.lastMessage?.content || '',
          lastMessageTime: c.lastMessage ? new Date(c.lastMessage.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : '',
          unreadCount: c.unreadCount || 0,
          messages: [] // loaded on-demand when conversation is selected
        }));

        setConversations(convos);
        setChatUsers(usersRes.data);
      } catch (err) {
        console.error("Failed to load chat data");
      }
    };
    fetchData();
  }, [user]);

  const active = conversations.find(c => c.id === activeConvoId) || null;

  const setActiveConversation = useCallback(async (id: string) => {
    setActiveId(id);

    // Fetch full message history for this conversation
    try {
      const res = await api.get(`/messages/${id}`);
      const myId = user?.id || user?._id;
      const msgs: ChatMessage[] = res.data.map((m: any) => ({
        id: m._id,
        senderId: m.sender,
        senderName: '',
        content: m.content || '',
        timestamp: new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        isOwn: m.sender === myId,
        msgType: m.msgType || 'text',
        mediaUrl: m.mediaUrl,
        location: m.location
      }));

      setConversations(prev =>
        prev.map(c => c.id === id ? { ...c, messages: msgs, unreadCount: 0 } : c)
      );
    } catch (err) {
      console.error("Failed to load messages");
    }
  }, [user]);

  const sendMessage = useCallback(async (conversationId: string, content: string, senderName: string, options: { msgType?: string, mediaUrl?: string, location?: any } = {}) => {
    try {
      const res = await api.post('/messages', {
        recipientId: conversationId,
        content: content || '',
        msgType: options.msgType || 'text',
        mediaUrl: options.mediaUrl,
        location: options.location
      });

      const newMsg: ChatMessage = {
        id: res.data._id || `m-${Date.now()}`,
        senderId: "self",
        senderName,
        content: content || '',
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        isOwn: true,
        msgType: options.msgType || 'text',
        mediaUrl: options.mediaUrl,
        location: options.location
      };

      const displayLastMsg = options.msgType === 'image' ? '🖼️ Image' : options.msgType === 'audio' ? '🎤 Voice message' : options.msgType === 'location' ? '📍 Location' : content;

      setConversations(prev =>
        prev.map(c =>
          c.id === conversationId
            ? { ...c, messages: [...c.messages, newMsg], lastMessage: displayLastMsg, lastMessageTime: "Just now" }
            : c
        )
      );

      // Emit via socket for real-time delivery
      socketRef.current?.emit('send_message', {
        recipientId: conversationId,
        message: res.data
      });
    } catch (err) {
      console.error("Failed to send message");
    }
  }, []);

  const startConversation = useCallback((userId: string) => {
    // Check if conversation already exists
    const existing = conversations.find(c => c.participantId === userId);
    if (existing) {
      setActiveConversation(existing.id);
      return;
    }

    // Find user info
    const chatUser = chatUsers.find(u => u._id === userId);
    if (!chatUser) return;

    const newConvo: Conversation = {
      id: userId,
      participantId: userId,
      participantName: chatUser.name || chatUser.email,
      participantRole: chatUser.role || 'student',
      lastMessage: '',
      lastMessageTime: '',
      unreadCount: 0,
      messages: []
    };

    setConversations(prev => [newConvo, ...prev]);
    setActiveId(userId);
  }, [conversations, chatUsers, setActiveConversation]);

  return (
    <ChatContext.Provider value={{ conversations, activeConversation: active, setActiveConversation, sendMessage, chatUsers, startConversation, isTyping }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be used within ChatProvider");
  return ctx;
};
