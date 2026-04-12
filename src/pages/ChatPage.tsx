import { useState, useRef, useEffect } from "react";
import { useChat } from "@/context/ChatContext";
import { useAuth } from "@/context/AuthContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageCircle, Send, ArrowLeft, Briefcase } from "lucide-react";
import { cn } from "@/lib/utils";

const ChatPage = () => {
  const { conversations, activeConversation, setActiveConversation, sendMessage } = useChat();
  const { user } = useAuth();
  const [input, setInput] = useState("");
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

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

  const totalUnread = conversations.reduce((s, c) => s + c.unreadCount, 0);

  return (
    <div className="container py-6">
      <div className="border rounded-xl overflow-hidden bg-card" style={{ height: "calc(100vh - 8rem)" }}>
        <div className="flex h-full">
          {/* Sidebar */}
          <div className={cn(
            "w-full md:w-80 border-r flex flex-col shrink-0",
            mobileShowChat && "hidden md:flex"
          )}>
            <div className="p-4 border-b">
              <h2 className="font-heading font-bold text-lg flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-primary" />
                Messages
                {totalUnread > 0 && (
                  <span className="ml-auto h-5 min-w-5 px-1.5 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                    {totalUnread}
                  </span>
                )}
              </h2>
            </div>
            <ScrollArea className="flex-1">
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
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Briefcase className="h-3 w-3" /> {conv.jobTitle}
                      </p>
                      <p className={cn("text-xs mt-1 truncate", conv.unreadCount > 0 ? "text-foreground" : "text-muted-foreground")}>
                        {conv.lastMessage}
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
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Briefcase className="h-3 w-3" /> {activeConversation.jobTitle}
                    </p>
                  </div>
                </div>

                {/* Messages */}
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4 max-w-2xl mx-auto">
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
                            {!isOwn && (
                              <p className="text-xs font-medium mb-1 opacity-70">{msg.senderName}</p>
                            )}
                            <p className="text-sm leading-relaxed">{msg.content}</p>
                            <p className={cn("text-[10px] mt-1", isOwn ? "text-primary-foreground/60" : "text-muted-foreground")}>
                              {msg.timestamp}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={bottomRef} />
                  </div>
                </ScrollArea>

                {/* Input */}
                <div className="p-4 border-t">
                  <form
                    onSubmit={e => { e.preventDefault(); handleSend(); }}
                    className="flex gap-2 max-w-2xl mx-auto"
                  >
                    <Input
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1"
                    />
                    <Button type="submit" size="icon" disabled={!input.trim()}>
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
