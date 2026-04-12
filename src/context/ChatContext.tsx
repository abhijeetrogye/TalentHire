import React, { createContext, useContext, useState, useCallback } from "react";

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: string;
  isOwn?: boolean;
}

export interface Conversation {
  id: string;
  participantId: string;
  participantName: string;
  participantRole: "student" | "company";
  jobTitle: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  messages: ChatMessage[];
}

interface ChatContextType {
  conversations: Conversation[];
  activeConversation: Conversation | null;
  setActiveConversation: (id: string) => void;
  sendMessage: (conversationId: string, content: string, senderName: string) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

const mockConversations: Conversation[] = [
  {
    id: "conv1",
    participantId: "c1",
    participantName: "TechCorp HR",
    participantRole: "company",
    jobTitle: "Frontend Developer",
    lastMessage: "Looking forward to your interview on Monday!",
    lastMessageTime: "10:32 AM",
    unreadCount: 2,
    messages: [
      { id: "m1", senderId: "c1", senderName: "TechCorp HR", content: "Hi Alex! Thanks for applying to the Frontend Developer position. We were impressed by your profile.", timestamp: "Yesterday, 2:15 PM" },
      { id: "m2", senderId: "s1", senderName: "Alex Rivera", content: "Thank you! I'm very excited about the opportunity. When would be a good time for an interview?", timestamp: "Yesterday, 3:00 PM" },
      { id: "m3", senderId: "c1", senderName: "TechCorp HR", content: "How about Monday at 10:00 AM? We'll do a video call — I'll send you the meeting link.", timestamp: "Yesterday, 4:22 PM" },
      { id: "m4", senderId: "s1", senderName: "Alex Rivera", content: "Monday at 10 AM works perfectly for me!", timestamp: "Yesterday, 4:45 PM" },
      { id: "m5", senderId: "c1", senderName: "TechCorp HR", content: "Great! Here's the link: https://meet.example.com/techcorp-interview", timestamp: "Today, 9:10 AM" },
      { id: "m6", senderId: "c1", senderName: "TechCorp HR", content: "Looking forward to your interview on Monday!", timestamp: "Today, 10:32 AM" },
    ],
  },
  {
    id: "conv2",
    participantId: "c2",
    participantName: "CloudNine Recruiting",
    participantRole: "company",
    jobTitle: "Backend Engineer",
    lastMessage: "Congratulations! We'd like to extend an offer.",
    lastMessageTime: "Yesterday",
    unreadCount: 1,
    messages: [
      { id: "m7", senderId: "c2", senderName: "CloudNine Recruiting", content: "Hello Alex, we reviewed your application for the Backend Engineer role and your profile is a strong match!", timestamp: "3 days ago, 11:00 AM" },
      { id: "m8", senderId: "s1", senderName: "Alex Rivera", content: "That's great to hear! I'd love to learn more about the team and the tech stack.", timestamp: "3 days ago, 11:30 AM" },
      { id: "m9", senderId: "c2", senderName: "CloudNine Recruiting", content: "We use Node.js, PostgreSQL, and Docker — right up your alley. Can you do a technical interview this week?", timestamp: "2 days ago, 9:00 AM" },
      { id: "m10", senderId: "s1", senderName: "Alex Rivera", content: "Absolutely! I'm available Wednesday or Thursday afternoon.", timestamp: "2 days ago, 10:15 AM" },
      { id: "m11", senderId: "c2", senderName: "CloudNine Recruiting", content: "Congratulations! We'd like to extend an offer.", timestamp: "Yesterday, 5:00 PM" },
    ],
  },
  {
    id: "conv3",
    participantId: "c3",
    participantName: "DataFlow Inc",
    participantRole: "company",
    jobTitle: "Data Analyst Intern",
    lastMessage: "We'll get back to you within a week.",
    lastMessageTime: "3 days ago",
    unreadCount: 0,
    messages: [
      { id: "m12", senderId: "c3", senderName: "DataFlow Inc", content: "Hi Alex, thank you for your interest in our Data Analyst Intern position.", timestamp: "5 days ago, 1:00 PM" },
      { id: "m13", senderId: "s1", senderName: "Alex Rivera", content: "Thanks for considering my application! Is there anything else you need from me?", timestamp: "5 days ago, 2:00 PM" },
      { id: "m14", senderId: "c3", senderName: "DataFlow Inc", content: "We'll get back to you within a week.", timestamp: "3 days ago, 10:00 AM" },
    ],
  },
];

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [conversations, setConversations] = useState<Conversation[]>(mockConversations);
  const [activeConversation, setActiveId] = useState<string | null>(null);

  const active = conversations.find(c => c.id === activeConversation) || null;

  const setActiveConversation = useCallback((id: string) => {
    setActiveId(id);
    setConversations(prev =>
      prev.map(c => c.id === id ? { ...c, unreadCount: 0 } : c)
    );
  }, []);

  const sendMessage = useCallback((conversationId: string, content: string, senderName: string) => {
    const newMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      senderId: "self",
      senderName,
      content,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      isOwn: true,
    };

    setConversations(prev =>
      prev.map(c =>
        c.id === conversationId
          ? { ...c, messages: [...c.messages, newMsg], lastMessage: content, lastMessageTime: "Just now" }
          : c
      )
    );

    // Simulate auto-reply after 1.5s
    setTimeout(() => {
      const autoReply: ChatMessage = {
        id: `m-${Date.now() + 1}`,
        senderId: conversationId,
        senderName: conversations.find(c => c.id === conversationId)?.participantName || "Recruiter",
        content: getAutoReply(content),
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setConversations(prev =>
        prev.map(c =>
          c.id === conversationId
            ? { ...c, messages: [...c.messages, autoReply], lastMessage: autoReply.content, lastMessageTime: "Just now" }
            : c
        )
      );
    }, 1500);
  }, [conversations]);

  return (
    <ChatContext.Provider value={{ conversations, activeConversation: active, setActiveConversation, sendMessage }}>
      {children}
    </ChatContext.Provider>
  );
};

function getAutoReply(msg: string): string {
  const lower = msg.toLowerCase();
  if (lower.includes("thank")) return "You're welcome! Let me know if you have any other questions.";
  if (lower.includes("when") || lower.includes("time") || lower.includes("schedule")) return "Let me check our team's availability and get back to you shortly.";
  if (lower.includes("offer") || lower.includes("salary")) return "I'll connect you with our compensation team for more details.";
  if (lower.includes("hello") || lower.includes("hi")) return "Hi there! How can I help you today?";
  return "Thanks for your message! I'll review this and follow up soon.";
}

export const useChat = () => {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be used within ChatProvider");
  return ctx;
};
