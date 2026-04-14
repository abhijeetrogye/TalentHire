import { useState, useRef, useEffect } from "react";
import { useChat } from "@/context/ChatContext";
import { useAuth } from "@/context/AuthContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageCircle, Send, ArrowLeft, Plus, Search, Paperclip, Mic, Square, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import api from "@/api/axios";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const ChatPage = () => {
  const { conversations, activeConversation, setActiveConversation, sendMessage, chatUsers, startConversation, isTyping } = useChat();
  const { user } = useAuth();
  const [input, setInput] = useState("");
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConversation?.messages.length]);

  const handleSend = () => {
    if (!input.trim() || !activeConversation) return;
    sendMessage(activeConversation.id, input.trim(), user?.name || "You");
    setInput("");
  };

  const handleSelectConvo = (id: string) => {
    setActiveConversation(id);
    setMobileShowChat(true);
  };

  const handleStartNewChat = (userId: string) => {
    startConversation(userId);
    setNewChatOpen(false);
    setMobileShowChat(true);
  };

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeConversation) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await api.post("/messages/upload", formData);
      const isImage = file.type.startsWith("image/");
      sendMessage(activeConversation.id, "", user?.name || "You", {
        msgType: isImage ? "image" : "audio",
        mediaUrl: res.data.mediaUrl
      });
    } catch (err) {
      console.error("Upload failed", err);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = event => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const formData = new FormData();
        formData.append("file", audioBlob, "voice_message.webm");

        try {
          const res = await api.post("/messages/upload", formData);
          sendMessage(activeConversation!.id, "", user?.name || "You", {
            msgType: "audio",
            mediaUrl: res.data.mediaUrl
          });
        } catch (err) {
          console.error("Audio upload failed", err);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Mic error", err);
      alert("Failed to access microphone. Please check permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(t => t.stop());
      setIsRecording(false);
    }
  };

  const sendLocation = () => {
    if (!navigator.geolocation) return alert("Geolocation not supported");
    navigator.geolocation.getCurrentPosition(pos => {
      sendMessage(activeConversation!.id, "Shared Location", user?.name || "You", {
        msgType: "location",
        location: { lat: pos.coords.latitude, lng: pos.coords.longitude }
      });
    }, () => alert("Failed to fetch location"));
  };

  const totalUnread = conversations.reduce((s, c) => s + c.unreadCount, 0);

  const filteredUsers = chatUsers.filter(u =>
    u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="container py-6">
      <div className="border rounded-xl overflow-hidden bg-card" style={{ height: "calc(100vh - 8rem)" }}>
        <div className="flex h-full">
          {/* Sidebar */}
          <div className={cn(
            "w-full md:w-80 border-r flex flex-col shrink-0",
            mobileShowChat && "hidden md:flex"
          )}>
            <div className="p-4 border-b flex items-center justify-between">
              <h2 className="font-heading font-bold text-lg flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-primary" />
                Messages
                {totalUnread > 0 && (
                  <span className="ml-auto h-5 min-w-5 px-1.5 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                    {totalUnread}
                  </span>
                )}
              </h2>

              <Dialog open={newChatOpen} onOpenChange={setNewChatOpen}>
                <DialogTrigger asChild>
                  <Button size="icon" variant="ghost" className="h-8 w-8">
                    <Plus className="h-4 w-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle className="font-heading">Start New Conversation</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-3 mt-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search users..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="pl-9"
                      />
                    </div>
                    <ScrollArea className="max-h-60">
                      {filteredUsers.map(u => (
                        <button
                          key={u._id}
                          onClick={() => handleStartNewChat(u._id)}
                          className="w-full text-left p-3 rounded-lg hover:bg-muted/50 transition-colors flex items-center justify-between"
                        >
                          <div>
                            <p className="font-medium text-sm">{u.name || u.email}</p>
                            <p className="text-xs text-muted-foreground capitalize">{u.role}</p>
                          </div>
                        </button>
                      ))}
                      {filteredUsers.length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-4">No users found</p>
                      )}
                    </ScrollArea>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <ScrollArea className="flex-1">
              {conversations.length === 0 && (
                <div className="p-6 text-center text-muted-foreground text-sm">
                  No conversations yet. Click <Plus className="inline h-4 w-4" /> to start one.
                </div>
              )}
              {conversations.map(conv => (
                <button
                  key={conv.id}
                  onClick={() => handleSelectConvo(conv.id)}
                  className={cn(
                    "w-full text-left p-4 border-b hover:bg-muted/50 transition-colors",
                    activeConversation?.id === conv.id && "bg-muted/70"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className={cn("font-heading text-sm truncate", conv.unreadCount > 0 && "font-bold")}>
                          {conv.participantName}
                        </p>
                        {conv.unreadCount > 0 && (
                          <span className="h-2 w-2 rounded-full bg-primary shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground capitalize mt-0.5">{conv.participantRole}</p>
                      <p className={cn("text-xs mt-1 truncate", conv.unreadCount > 0 ? "text-foreground" : "text-muted-foreground")}>
                        {conv.lastMessage || 'No messages yet'}
                      </p>
                    </div>
                    <span className="text-[10px] text-muted-foreground shrink-0 mt-0.5">{conv.lastMessageTime}</span>
                  </div>
                </button>
              ))}
            </ScrollArea>
          </div>

          {/* Chat area */}
          <div className={cn(
            "flex-1 flex flex-col",
            !mobileShowChat && "hidden md:flex"
          )}>
            {activeConversation ? (
              <>
                {/* Header */}
                <div className="p-4 border-b flex items-center gap-3">
                  <button className="md:hidden" onClick={() => setMobileShowChat(false)}>
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  <div>
                    <p className="font-heading font-semibold">{activeConversation.participantName}</p>
                    <p className="text-xs text-muted-foreground capitalize">{activeConversation.participantRole}</p>
                  </div>
                </div>

                {/* Messages */}
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4 max-w-2xl mx-auto">
                    {activeConversation.messages.length === 0 && (
                      <p className="text-center text-muted-foreground text-sm py-8">
                        Start the conversation by sending a message below.
                      </p>
                    )}
                    {activeConversation.messages.map(msg => {
                      const isOwn = msg.senderId === "self" || msg.isOwn;
                      return (
                        <div key={msg.id} className={cn("flex", isOwn ? "justify-end" : "justify-start")}>
                          <div className={cn(
                            "max-w-[75%] rounded-2xl px-4 py-2.5",
                            isOwn
                              ? "bg-primary text-primary-foreground rounded-br-md"
                              : "bg-muted rounded-bl-md"
                          )}>
                            <>
                              {msg.msgType === 'image' && msg.mediaUrl ? (
                                <img src={`http://localhost:5000${msg.mediaUrl}`} alt="Sent Image" className="max-w-[200px] sm:max-w-xs rounded-lg mt-1 mb-2 shadow-sm" />
                              ) : msg.msgType === 'audio' && msg.mediaUrl ? (
                                <audio controls src={`http://localhost:5000${msg.mediaUrl}`} className="max-w-[200px] sm:max-w-xs h-10 mt-1 mb-2" />
                              ) : msg.msgType === 'location' && msg.location ? (
                                <a href={`https://www.google.com/maps/search/?api=1&query=${msg.location.lat},${msg.location.lng}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-3 bg-white/10 rounded-lg hover:bg-white/20 transition-colors mt-1 mb-2">
                                  <div className="h-8 w-8 bg-blue-500 rounded-full flex items-center justify-center shrink-0">
                                    <MapPin className="h-4 w-4 text-white" />
                                  </div>
                                  <div className="text-left text-sm leading-tight text-white px-2">
                                    <span className="font-semibold block">📍 Location Pin</span>
                                    <span className="underline opacity-90 text-xs text-blue-200">View on Google Maps</span>
                                  </div>
                                </a>
                              ) : (
                                <p className="text-sm leading-relaxed">{msg.content}</p>
                              )}
                            </>
                            <p className={cn("text-[10px] mt-1", isOwn ? "text-primary-foreground/60" : "text-muted-foreground")}>
                              {msg.timestamp}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    {isTyping && (
                      <div className="flex justify-start">
                        <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-2.5">
                          <p className="text-sm text-muted-foreground italic">typing...</p>
                        </div>
                      </div>
                    )}
                    <div ref={bottomRef} />
                  </div>
                </ScrollArea>

                {/* Input */}
                <div className="p-4 border-t bg-card">
                  <form
                    onSubmit={e => { e.preventDefault(); handleSend(); }}
                    className="flex gap-2 max-w-2xl mx-auto items-center"
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      className="hidden"
                      accept="image/*,audio/*,video/*"
                      onChange={handleMediaUpload}
                    />
                    <div className="flex gap-1 shrink-0">
                      <Button type="button" variant="ghost" size="icon" onClick={() => fileInputRef.current?.click()} className="text-muted-foreground hover:text-foreground">
                        <Paperclip className="h-5 w-5" />
                      </Button>
                      <Button type="button" variant="ghost" size="icon" onClick={sendLocation} className="text-muted-foreground hover:text-foreground">
                        <MapPin className="h-5 w-5" />
                      </Button>
                      {isRecording ? (
                        <Button type="button" variant="destructive" size="icon" onClick={stopRecording} className="animate-pulse">
                          <Square className="h-4 w-4 fill-current" />
                        </Button>
                      ) : (
                        <Button type="button" variant="ghost" size="icon" onClick={startRecording} className="text-muted-foreground hover:text-foreground">
                          <Mic className="h-5 w-5" />
                        </Button>
                      )}
                    </div>

                    <Input
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      placeholder={isRecording ? "Recording audio..." : "Type a message..."}
                      disabled={isRecording}
                      className="flex-1 rounded-full px-4"
                    />
                    <Button type="submit" size="icon" className="rounded-full shrink-0" disabled={!input.trim() || isRecording}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-20" />
                  <p className="font-heading font-medium">Select a conversation</p>
                  <p className="text-sm mt-1">Choose a chat from the sidebar to start messaging</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
