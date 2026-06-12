import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Phone, PhoneOff } from "lucide-react";
import { listNotifs, markRead, removeNotif, onNotifChange, pushNotif, type Notif } from "@/lib/notifications";
import { useT } from "@/lib/i18n";
import { notify } from "@/lib/notify";
import UserAvatar from "@/components/UserAvatar";
import { currentUserKey, getUserType } from "@/lib/presence";
import { toast } from "sonner";

/** Listens for incoming_call notifs and shows an accept/decline modal. */
const IncomingCallModal = () => {
  const { lang } = useT();
  const ar = lang === "ar";
  const navigate = useNavigate();
  const [pending, setPending] = useState<Notif | null>(null);

  useEffect(() => {
    const refresh = () => {
      const me = currentUserKey();
      const ringing = listNotifs().find(
        (n) => n.kind === "incoming_call" && !n.read && (!n.to || n.to === me)
      );
      if (ringing && !pending) {
        setPending(ringing);
        notify(`${ringing.from} ${ar ? "يتصل بك" : "is calling"}`, "call");
      } else if (!ringing && pending) {
        setPending(null);
      }
    };
    refresh();
    return onNotifChange(refresh);
  }, [pending, ar]);

  if (!pending) return null;

  const accept = () => {
    // Block calls between users of the same category (deaf↔deaf or regular↔regular).
    const myKey = currentUserKey() || "";
    const myType = getUserType(myKey);
    const theirType = getUserType(pending.from);
    if (myType === theirType) {
      toast.error(
        ar
          ? "لا يمكن إجراء مكالمة مع نفس الفئة. يمكنك المحادثة نصياً بدلاً من ذلك."
          : "Calls are only between deaf and regular users. Use text chat instead."
      );
      decline();
      return;
    }
    markRead(pending.id);
    removeNotif(pending.id);
    const room = pending.roomId || pending.link.split("/").pop()!;
    localStorage.setItem("echo_call_contact", pending.from);
    localStorage.setItem("echo_auto_start_call", "1");
    setPending(null);
    navigate(`/call/${room}`);
  };

  const decline = () => {
    markRead(pending.id);
    removeNotif(pending.id);
    pushNotif({
      kind: "missed_call",
      from: pending.from,
      text: ar ? "مكالمة فائتة" : "Missed call",
      link: `/chat/${encodeURIComponent(pending.from)}`,
      roomId: pending.roomId,
    });
    setPending(null);
  };

  return (
    <Dialog open onOpenChange={(o) => !o && decline()}>
      <DialogContent dir={ar ? "rtl" : "ltr"} className="max-w-sm rounded-3xl text-center">
        <div className="flex flex-col items-center gap-4 py-2">
          <div className="animate-pulse">
            <UserAvatar identifier={pending.from} size={80} showStatus={false} />
          </div>
          <div className="space-y-1">
            <DialogTitle className="text-2xl">{pending.from}</DialogTitle>
            <DialogDescription className="text-base">
              {ar ? "مكالمة واردة..." : "Incoming call..."}
            </DialogDescription>
          </div>
          <div className="grid grid-cols-2 gap-3 w-full pt-2">
            <Button onClick={decline} variant="destructive" size="lg" className="h-14 rounded-2xl gap-2">
              <PhoneOff className="w-5 h-5" />
              {ar ? "رفض" : "Decline"}
            </Button>
            <Button onClick={accept} size="lg" className="h-14 rounded-2xl gap-2 bg-green-600 hover:bg-green-700 text-white">
              <Phone className="w-5 h-5" />
              {ar ? "قبول" : "Accept"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default IncomingCallModal;
