import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowRight, Hand, Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import UserAvatar from "@/components/UserAvatar";

interface ChatMessage {
  type: "sign" | "speech";
  text: string;
  timestamp: number;
}

const ChatHistoryPage = () => {
  const navigate = useNavigate();
  const { contactName } = useParams<{ contactName: string }>();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const decoded = decodeURIComponent(contactName || "");

  useEffect(() => {
    if (!localStorage.getItem("echo_username")) {
      navigate("/login", { replace: true });
      return;
    }
    const key = `echo_chat_${decoded}`;
    const saved = localStorage.getItem(key);
    if (saved) {
      setMessages(JSON.parse(saved));
    } else {
      setMessages([
        { type: "sign", text: "مرحبا", timestamp: Date.now() - 300000 },
        { type: "speech", text: "كيف حالك؟", timestamp: Date.now() - 240000 },
        { type: "sign", text: "أنا بخير", timestamp: Date.now() - 180000 },
        { type: "speech", text: "هل تحتاج مساعدة؟", timestamp: Date.now() - 120000 },
        { type: "sign", text: "شكرًا لك", timestamp: Date.now() - 60000 },
      ]);
    }
  }, [decoded, navigate]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="min-h-screen bg-background pt-20 pb-4 px-4 flex flex-col" dir="rtl">
      <div className="max-w-2xl mx-auto w-full flex flex-col flex-1">
        <div className="flex items-center gap-3 mb-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="rounded-xl">
            <ArrowRight className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-3">
            <UserAvatar identifier={decoded} size={40} />
            <div>
              <h1 className="text-xl font-bold text-foreground">{decoded || "سجل المحادثة"}</h1>
              <p className="text-xs text-muted-foreground">{messages.length} رسالة</p>
            </div>
          </div>
        </div>

        <ScrollArea className="flex-1 rounded-2xl border border-border bg-card p-4" style={{ height: "calc(100vh - 180px)" }}>
          <div className="space-y-3">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.type === "sign" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                    msg.type === "sign"
                      ? "bg-primary text-primary-foreground rounded-br-md"
                      : "bg-secondary text-foreground rounded-bl-md"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    {msg.type === "sign" ? <Hand className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                    <span className="text-xs opacity-70">
                      {msg.type === "sign" ? "لغة إشارة" : "صوت"}
                    </span>
                  </div>
                  <p className="text-base leading-relaxed">{msg.text}</p>
                  <p className={`text-xs mt-1 ${msg.type === "sign" ? "opacity-60" : "text-muted-foreground"}`}>
                    {formatTime(msg.timestamp)}
                  </p>
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};

export default ChatHistoryPage;
