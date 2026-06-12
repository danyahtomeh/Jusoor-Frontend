import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Keyboard, Maximize2, Minimize2, X, Send, ArrowRight, ArrowLeft, Check, CheckCheck } from "lucide-react";
import SignKeyboard from "./SignKeyboard";
import UserAvatar from "./UserAvatar";
import { appendMessage, loadMessages, markRead, markAllMyMessagesRead, updateMessageStatus, newId, type ChatMessage } from "@/lib/chatStore";
import SignChar from "./SignChar";
import { isEmoji } from "@/lib/signMap";
import { useT } from "@/lib/i18n";
import { notify } from "@/lib/notify";

/** Renders a message text by translating EVERY character to its sign-language image.
 *  Emojis pass through as-is. We intentionally do NOT condense whole words to a
 *  single pictogram — the user prefers per-letter fingerspelling. */
const SignLine = ({ text }: { text: string }) => {
  const tokens = text.split(/(\s+)/);
  return (
    <div className="flex flex-wrap items-center gap-x-1 gap-y-1 leading-none mb-1" aria-hidden="true">
      {tokens.map((tok, i) => {
        if (/^\s+$/.test(tok)) return <span key={i}>{" "}</span>;
        return (
          <span key={i} className="inline-flex items-center gap-0.5">
            {[...tok].map((c, j) =>
              isEmoji(c) ? (
                <span key={j} className="text-base leading-none">{c}</span>
              ) : (
                <SignChar key={j} ch={c} size={22} />
              )
            )}
          </span>
        );
      })}
    </div>
  );
};

interface ChatPanelProps {
  contactId: string;
  contactName: string;
  onClose?: () => void;
  onExpand?: () => void;
  expanded?: boolean;
  fullPage?: boolean; // when true (mobile route), hides expand
}

/**
 * Renders a chat thread with text+sign live preview, optional on-screen sign keyboard.
 * Persists to localStorage via chatStore.
 */
const ChatPanel = ({ contactId, contactName, onClose, onExpand, expanded, fullPage }: ChatPanelProps) => {
  const { lang, dir } = useT();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [showSignKeyboard, setShowSignKeyboard] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages(loadMessages(contactId));
    markRead(contactId);
    // Demo behavior: opening this thread marks every message I previously sent
    // here as "read", since the same user account is acting as the recipient.
    markAllMyMessagesRead(contactId);
    setMessages(loadMessages(contactId));
  }, [contactId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, draft]);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    const msg: ChatMessage = { id: newId(), from: "me", text, timestamp: Date.now(), status: "sent" };
    appendMessage(contactId, contactName, msg);
    setMessages((prev) => [...prev, msg]);
    setDraft("");
    notify(lang === "ar" ? "تم الإرسال" : "Message sent", "success");
    // Simulate progressive delivery: sent → delivered → (read on next open).
    setTimeout(() => {
      updateMessageStatus(contactId, msg.id, "delivered");
      setMessages(loadMessages(contactId));
    }, 700);
  };

  const BackIcon = lang === "ar" ? ArrowRight : ArrowLeft;

  return (
    <div className="flex flex-col h-full min-h-0 w-full max-w-full min-w-0 overflow-hidden bg-card">
      {/* Header */}
      <header className="shrink-0 flex items-center justify-between p-3 border-b border-border bg-gradient-soft sticky top-0 z-10">
        <div className="flex items-center gap-2 min-w-0">
          {fullPage && onClose && (
            <Button variant="ghost" size="icon" onClick={onClose} aria-label="Back" className="rounded-xl h-10 w-10">
              <BackIcon className="w-5 h-5" />
            </Button>
          )}
          <UserAvatar identifier={contactName} size={40} />
          <div className="min-w-0">
            <p className="font-bold text-foreground truncate">{contactName}</p>
            <p className="text-xs text-muted-foreground">{lang === "ar" ? "محادثة مباشرة" : "Live chat"}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {onExpand && !fullPage && (
            <Button variant="ghost" size="icon" onClick={onExpand} aria-label="Expand" className="rounded-xl h-9 w-9">
              {expanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </Button>
          )}
          {!fullPage && onClose && (
            <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close" className="rounded-xl h-9 w-9">
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      </header>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3" dir={dir}>
        {messages.length === 0 && (
          <div className="text-center text-sm text-muted-foreground py-12">
            {lang === "ar" ? "ابدأ المحادثة بأول رسالة" : "Start the conversation with a hello"}
          </div>
        )}
        {messages.map((m) => {
          const isAr = /[\u0600-\u06FF]/.test(m.text);
          const msgDir = isAr ? "rtl" : "ltr";
          return (
          <div key={m.id} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
            <div
              dir={msgDir}
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
                m.from === "me"
                  ? "bg-primary text-primary-foreground rounded-br-sm"
                  : "bg-secondary text-foreground rounded-bl-sm border border-border"
              }`}
            >
              {/* Sign glyph line — inherits dir so AR letters flow right-to-left */}
              <SignLine text={m.text} />
              {/* Text line */}
              <p className="text-sm leading-snug break-words">{m.text}</p>
              <div className={`flex items-center gap-1 mt-1 ${m.from === "me" ? "justify-end text-primary-foreground/70" : "text-muted-foreground"}`}>
                <span className="text-[10px]">
                  {new Date(m.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
                {m.from === "me" && (() => {
                  const status = m.status || "sent";
                  const title = status === "read"
                    ? (lang === "ar" ? "تم القراءة" : "Read")
                    : status === "delivered"
                      ? (lang === "ar" ? "تم التسليم" : "Delivered")
                      : (lang === "ar" ? "تم الإرسال" : "Sent");
                  if (status === "sent") return <Check className="w-3 h-3" aria-label={title} />;
                  return (
                    <CheckCheck
                      className={`w-3.5 h-3.5 ${status === "read" ? "text-sky-300" : ""}`}
                      aria-label={title}
                    />
                  );
                })()}
              </div>
            </div>
          </div>
          );
        })}
      </div>

      {/* Live composer with sign-glyph preview */}
      {draft && (
        <div className="shrink-0 w-full max-w-full min-w-0 overflow-hidden px-3 py-2 border-t border-border bg-secondary/40">
          <SignLine text={draft} />
          <p className="text-sm font-medium text-foreground break-words" dir="auto">{draft}</p>
        </div>
      )}

      {/* Composer */}
      <div className="shrink-0 w-full max-w-full min-w-0 border-t border-border p-2 flex items-center gap-2 bg-card safe-bottom sticky bottom-0 z-10">
        <Button
          type="button"
          variant={showSignKeyboard ? "default" : "outline"}
          size="icon"
          onClick={() => setShowSignKeyboard((v) => !v)}
          aria-label="Sign keyboard"
          className="rounded-xl h-11 w-11 shrink-0"
        >
          <Keyboard className="w-5 h-5" />
        </Button>
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); send(); } }}
          placeholder={lang === "ar" ? "اكتب رسالة..." : "Type a message..."}
          className="h-11 rounded-xl flex-1 min-w-0"
          dir="auto"
        />
        <Button onClick={send} disabled={!draft.trim()} size="icon" className="rounded-xl h-11 w-11 shrink-0">
          <Send className="w-5 h-5" />
        </Button>
      </div>

      {/* Sign keyboard — never clipped so the space/send row stays visible while typing */}
      {showSignKeyboard && (
        <div className="shrink-0 w-full min-w-0 max-h-[55vh] overflow-y-auto overflow-x-hidden border-t border-border bg-card">
          <SignKeyboard value={draft} onChange={setDraft} onSend={send} initialLang={lang} />
        </div>
      )}
    </div>
  );
};

export default ChatPanel;
