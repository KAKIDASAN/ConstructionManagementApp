import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageSquare, Send, ArrowLeft, Zap } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";

export default function Messages() {
  const { user } = useAuth();
  const utils = trpc.useUtils();
  const partners = trpc.messages.partners.useQuery();
  const [selectedPartner, setSelectedPartner] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const conversation = trpc.messages.conversation.useQuery(
    { partnerId: selectedPartner! },
    { enabled: !!selectedPartner, refetchInterval: 5000 }
  );

  const sendMessage = trpc.messages.send.useMutation({
    onSuccess: () => {
      setMessage("");
      utils.messages.conversation.invalidate({ partnerId: selectedPartner! });
      utils.messages.partners.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [conversation.data]);

  const handleSend = () => {
    if (!message.trim() || !selectedPartner) return;
    sendMessage.mutate({ receiverId: selectedPartner, content: message.trim() });
  };

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Zap className="h-4 w-4 text-primary" />
          <span className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-medium">Communication</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight font-[var(--font-display)]">Messages</h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-[300px_1fr] h-[calc(100vh-220px)]">
        {/* Partners list */}
        <div className={`tesla-glass rounded-xl overflow-hidden ${selectedPartner ? "hidden lg:block" : ""}`}>
          <ScrollArea className="h-[calc(100vh-280px)]">
            {partners.isLoading ? (
              <div className="p-4 space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14" />)}</div>
            ) : !partners.data?.length ? (
              <div className="flex flex-col items-center justify-center py-12 px-4">
                <div className="h-12 w-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-3">
                  <MessageSquare className="h-6 w-6 text-primary" />
                </div>
                <p className="text-sm text-muted-foreground text-center">No conversations yet. Start by contacting a worker or supplier.</p>
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {partners.data.map((p: any) => (
                  <button
                    key={p.id}
                    className={`w-full text-left p-3 hover:bg-white/[0.03] transition-colors ${selectedPartner === p.id ? "bg-primary/5 border-l-2 border-l-primary" : ""}`}
                    onClick={() => setSelectedPartner(p.id)}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm">{p.name || `User #${p.id}`}</span>
                      {p.unreadCount > 0 && (
                        <span className="bg-primary text-primary-foreground text-[0.6rem] rounded-full h-5 min-w-5 flex items-center justify-center px-1.5 font-semibold">{p.unreadCount}</span>
                      )}
                    </div>
                    {p.lastMessage && <p className="text-xs text-muted-foreground/60 mt-0.5 line-clamp-1">{p.lastMessage}</p>}
                  </button>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Conversation */}
        <div className={`tesla-glass rounded-xl overflow-hidden ${!selectedPartner ? "hidden lg:flex lg:items-center lg:justify-center" : "flex flex-col"}`}>
          {!selectedPartner ? (
            <p className="text-muted-foreground text-sm">Select a conversation to start chatting</p>
          ) : (
            <>
              <div className="p-3 border-b border-white/5 flex items-center gap-2 bg-white/[0.02]">
                <Button variant="ghost" size="icon" className="lg:hidden h-8 w-8" onClick={() => setSelectedPartner(null)}>
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <div className="h-8 w-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <MessageSquare className="h-4 w-4 text-primary" />
                </div>
                <span className="font-medium text-sm">
                  {partners.data?.find((p: any) => p.id === selectedPartner)?.name || `User #${selectedPartner}`}
                </span>
              </div>

              <ScrollArea className="flex-1 p-4" ref={scrollRef}>
                {conversation.isLoading ? (
                  <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10" />)}</div>
                ) : !conversation.data?.length ? (
                  <p className="text-center text-sm text-muted-foreground py-8">No messages yet. Say hello!</p>
                ) : (
                  <div className="space-y-3">
                    {conversation.data.map((msg: any) => {
                      const isMine = msg.senderId === user?.id;
                      return (
                        <div key={msg.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                          <div className={`max-w-[75%] rounded-xl px-3.5 py-2.5 text-sm ${isMine ? "bg-primary/15 border border-primary/20 text-foreground" : "bg-white/[0.03] border border-white/5"}`}>
                            <p>{msg.content}</p>
                            <p className="text-[10px] mt-1 text-muted-foreground/50">
                              {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>

              <div className="p-3 border-t border-white/5 flex gap-2 bg-white/[0.02]">
                <Input
                  placeholder="Type a message..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                  className="tesla-input"
                />
                <Button size="icon" onClick={handleSend} disabled={sendMessage.isPending || !message.trim()} className="tesla-btn h-10 w-10 shrink-0 rounded-xl">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
