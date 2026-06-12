import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, MessageSquare, PhoneIncoming, PhoneMissed, UserCheck, CheckCheck, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { listNotifs, markAllRead, markRead, onNotifChange, removeNotif, unreadCount, type Notif } from "@/lib/notifications";
import { useT } from "@/lib/i18n";

const ICON: Record<Notif["kind"], React.ElementType> = {
  message: MessageSquare,
  missed_call: PhoneMissed,
  incoming_call: PhoneIncoming,
  joined_room: UserCheck,
};

/** Localized label for a notification — overrides the stored snippet so
 *  switching site language re-renders existing notifs in the current language. */
function notifLabel(n: Notif, ar: boolean): string {
  switch (n.kind) {
    case "incoming_call": return ar ? "مكالمة واردة" : "Incoming call";
    case "missed_call": return ar ? "مكالمة فائتة" : "Missed call";
    case "joined_room": return ar ? "انضم إلى المكالمة" : "Joined the call";
    case "message": return ar ? "رسالة جديدة" : "New message";
    default: return n.text;
  }
}

const NotificationBell = () => {
  const { lang } = useT();
  const ar = lang === "ar";
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notif[]>([]);
  const [count, setCount] = useState(0);

  const refresh = () => {
    setItems(listNotifs());
    setCount(unreadCount());
  };

  useEffect(() => {
    refresh();
    return onNotifChange(refresh);
  }, []);

  const handleClick = (n: Notif) => {
    markRead(n.id);
    setOpen(false);
    navigate(n.link);
  };

  const ago = (ts: number) => {
    const d = Math.floor((Date.now() - ts) / 1000);
    if (d < 60) return ar ? "الآن" : "now";
    if (d < 3600) return `${Math.floor(d / 60)}${ar ? "د" : "m"}`;
    if (d < 86400) return `${Math.floor(d / 3600)}${ar ? "س" : "h"}`;
    return `${Math.floor(d / 86400)}${ar ? "ي" : "d"}`;
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className="relative h-11 w-11 inline-flex items-center justify-center rounded-xl bg-secondary text-foreground hover:bg-muted transition-colors"
        aria-label={ar ? "الإشعارات" : "Notifications"}
      >
        <Bell className="w-5 h-5" />
        {count > 0 && (
          <span className="absolute -top-1 -end-1 min-w-[20px] h-5 px-1 rounded-full bg-destructive text-destructive-foreground text-[11px] font-bold flex items-center justify-center shadow-sm">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[92vw] max-w-sm p-0 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-gradient-soft">
          <div className="font-bold text-foreground">{ar ? "الإشعارات" : "Notifications"}</div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              {ar ? "تم القراءة" : "Mark all read"}
            </button>
          )}
        </div>
        <div className="max-h-[60vh] overflow-y-auto">
          {items.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              {ar ? "لا توجد إشعارات بعد" : "No notifications yet"}
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {items.map((n) => {
                const Icon = ICON[n.kind];
                return (
                  <li key={n.id} className="relative">
                    <button
                      type="button"
                      onClick={() => handleClick(n)}
                      className={`w-full text-start flex items-start gap-3 p-3 pe-9 hover:bg-secondary/60 transition-colors ${n.read ? "" : "bg-primary/5"}`}
                    >
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        n.kind === "incoming_call" ? "bg-green-500/15 text-green-600"
                        : n.kind === "missed_call" ? "bg-destructive/15 text-destructive"
                        : n.kind === "joined_room" ? "bg-yellow-500/15 text-yellow-600"
                        : "bg-primary/15 text-primary"
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-foreground text-sm truncate">{n.from}</span>
                          <span className="text-[10px] text-muted-foreground shrink-0">{ago(n.timestamp)}</span>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{notifLabel(n, ar)}</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); removeNotif(n.id); }}
                      className="absolute top-2 end-2 w-6 h-6 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center"
                      aria-label={ar ? "حذف" : "Remove"}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default NotificationBell;
