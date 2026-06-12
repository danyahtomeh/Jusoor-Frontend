// In-app notification store — localStorage backed, broadcast via storage + custom events.
// Notification types:
//   message       → new chat message
//   missed_call   → an incoming call the user did not answer
//   incoming_call → live ring (auto-cleared on accept/dismiss)
//   joined_room   → contact you invited has joined your room

export type NotifKind = "message" | "missed_call" | "incoming_call" | "joined_room";

export interface Notif {
  id: string;
  kind: NotifKind;
  from: string;       // sender display name
  text: string;       // localized snippet
  link: string;       // where to navigate when clicked
  roomId?: string;    // for call notifs
  to?: string;        // recipient user key (lowercased username/email); undefined = any user in this browser
  timestamp: number;
  read: boolean;
}

const KEY = "echo_notifs";
const EVENT = "jusoor:notifs";

function readAll(): Notif[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}

function writeAll(list: Notif[]) {
  try {
    // Cap at 50 entries.
    const trimmed = list.slice(0, 50);
    localStorage.setItem(KEY, JSON.stringify(trimmed));
    window.dispatchEvent(new CustomEvent(EVENT));
  } catch { /* noop */ }
}

export function listNotifs(): Notif[] {
  return readAll().sort((a, b) => b.timestamp - a.timestamp);
}

export function unreadCount(): number {
  return readAll().filter((n) => !n.read).length;
}

export function pushNotif(n: Omit<Notif, "id" | "timestamp" | "read">): Notif {
  const item: Notif = {
    ...n,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: Date.now(),
    read: false,
  };
  const list = readAll();
  list.unshift(item);
  writeAll(list);
  return item;
}

export function markRead(id: string) {
  const list = readAll().map((n) => (n.id === id ? { ...n, read: true } : n));
  writeAll(list);
}

export function markAllRead() {
  writeAll(readAll().map((n) => ({ ...n, read: true })));
}

export function removeNotif(id: string) {
  writeAll(readAll().filter((n) => n.id !== id));
}

export function clearByKind(kind: NotifKind) {
  writeAll(readAll().filter((n) => n.kind !== kind));
}

export function onNotifChange(cb: () => void): () => void {
  const onCustom = () => cb();
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) cb(); };
  window.addEventListener(EVENT, onCustom);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, onCustom);
    window.removeEventListener("storage", onStorage);
  };
}
