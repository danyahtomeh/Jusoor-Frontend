import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { X, MessageSquare, PhoneIncoming, PhoneMissed, UserCheck } from "lucide-react";
import { listNotifs, markRead, removeNotif, onNotifChange, type Notif } from "@/lib/notifications";
import { useT } from "@/lib/i18n";
import { notify } from "@/lib/notify";

const ICON: Record<Notif["kind"], React.ElementType> = {
  message: MessageSquare,
  missed_call: PhoneMissed,
  incoming_call: PhoneIncoming,
  joined_room: UserCheck,
};

/** Floating corner-stack of toasts for newly-arrived notifications. */
const NotificationToasts = () => {
  const { lang, dir } = useT();
  const ar = lang === "ar";
  const navigate = useNavigate();
  const [shown, setShown] = useState<Notif[]>([]);
  const lastSeenIds = useRef<Set<string>>(new Set());

  useEffect(() => {
    // Seed with currently-existing notifs so we never replay on mount.
    listNotifs().forEach((n) => lastSeenIds.current.add(n.id));
    return onNotifChange(() => {
      const fresh = listNotifs().filter((n) => !lastSeenIds.current.has(n.id) && !n.read && n.kind !== "incoming_call");
      if (fresh.length === 0) return;
      fresh.forEach((n) => lastSeenIds.current.add(n.id));
      setShown((prev) => [...fresh, ...prev].slice(0, 4));
      const label = labelFor(fresh[0]);
      notify(label, fresh[0].kind === "missed_call" ? "warning" : "message");
      // Auto-dismiss after 7s
      fresh.forEach((n) => {
        setTimeout(() => setShown((cur) => cur.filter((x) => x.id !== n.id)), 7000);
      });
    });
  }, [ar]);

  // Re-localize stored notifications based on the current UI language.
  const labelFor = (n: Notif): string => {
    switch (n.kind) {
      case "incoming_call": return ar ? "مكالمة واردة" : "Incoming call";
      case "missed_call": return ar ? "مكالمة فائتة" : "Missed call";
      case "joined_room": return ar ? "انضم إلى المكالمة" : "Joined the call";
      case "message": return ar ? "رسالة جديدة" : "New message";
      default: return n.text;
    }
  };

  const onClick = (n: Notif) => {
    markRead(n.id);
    setShown((cur) => cur.filter((x) => x.id !== n.id));
    navigate(n.link);
  };

  if (shown.length === 0) return null;

  return (
    <div
      className="fixed top-20 inset-x-0 z-[60] flex flex-col items-center gap-2 px-3 pointer-events-none"
      dir={dir}
      aria-live="polite"
    >
      {shown.map((n) => {
        const Icon = ICON[n.kind];
        return (
          <button
            key={n.id}
            type="button"
            onClick={() => onClick(n)}
            className="pointer-events-auto w-full max-w-md flex items-start gap-3 p-3 pe-9 rounded-2xl bg-card border border-border shadow-lg animate-slide-up text-start hover:bg-secondary/60 transition-colors relative"
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              n.kind === "missed_call" ? "bg-destructive/15 text-destructive"
              : n.kind === "joined_room" ? "bg-yellow-500/15 text-yellow-600"
              : "bg-primary/15 text-primary"
            }`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-bold text-foreground text-sm truncate">{n.from}</div>
              <p className="text-xs text-muted-foreground truncate">{labelFor(n)}</p>
            </div>
            <span
              onClick={(e) => { e.stopPropagation(); removeNotif(n.id); setShown((cur) => cur.filter((x) => x.id !== n.id)); }}
              role="button"
              tabIndex={0}
              className="absolute top-2 end-2 w-6 h-6 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center"
              aria-label={ar ? "إخفاء" : "Dismiss"}
            >
              <X className="w-3.5 h-3.5" />
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default NotificationToasts;
