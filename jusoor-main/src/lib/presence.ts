// User presence & status — local-only, syncs across tabs via storage events.
// Status mapping (per user):
//   "available" → green : logged in + no active call
//   "busy"      → red   : in an active call
//   "offline"   → grey  : not logged in (heuristic: no recent heartbeat)

export type UserStatus = "available" | "busy" | "offline";
export type UserType = "deaf" | "regular";

interface PresenceRecord {
  status: Exclude<UserStatus, "offline">;
  updatedAt: number;
}

const KEY = "echo_presence";
const HEARTBEAT_MS = 30_000;
const OFFLINE_AFTER_MS = 75_000;

function readAll(): Record<string, PresenceRecord> {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch { return {}; }
}

function writeAll(rec: Record<string, PresenceRecord>) {
  try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch { /* noop */ }
}

/** Set the *current* user presence and broadcast. */
export function setMyPresence(status: Exclude<UserStatus, "offline">) {
  const me = currentUserKey();
  if (!me) return;
  const all = readAll();
  all[me] = { status, updatedAt: Date.now() };
  writeAll(all);
  window.dispatchEvent(new CustomEvent("jusoor:presence", { detail: { key: me, status } }));
}

/** Identifier used to key presence — username or email (lowercased). */
export function currentUserKey(): string | null {
  try {
    const u = localStorage.getItem("echo_username");
    if (u) return u.toLowerCase();
    const profile = JSON.parse(localStorage.getItem("echo_user_profile") || "{}");
    return (profile.email || "").toLowerCase() || null;
  } catch { return null; }
}

/** Look up a user's status by any identifier (name or email). */
export function getStatusFor(idOrName: string): UserStatus {
  const k = idOrName.toLowerCase();
  const rec = readAll()[k];
  if (!rec) return "offline";
  if (Date.now() - rec.updatedAt > OFFLINE_AFTER_MS) return "offline";
  return rec.status;
}

/** Get a user's category (deaf/regular). Looks up via directory and contacts (nickname/email). */
export function getUserType(idOrName: string): UserType {
  try {
    const k = (idOrName || "").toLowerCase();
    if (!k) return "regular";

    // Highest-priority match: the currently logged-in user's own profile.
    // Avoids "User" icon showing for a deaf user whose directory entry is missing/stale.
    try {
      const profile = JSON.parse(localStorage.getItem("echo_user_profile") || "{}") as { username?: string; email?: string; userType?: UserType };
      if (profile && (profile.username?.toLowerCase() === k || profile.email?.toLowerCase() === k)) {
        if (profile.userType === "deaf") return "deaf";
        if (profile.userType === "regular") return "regular";
      }
    } catch { /* noop */ }

    const dir = JSON.parse(localStorage.getItem("echo_users_directory") || "[]") as Array<{ username?: string; email?: string; userType?: UserType }>;
    // Direct directory match (by username or email)
    const dirHit = dir.find((u) => (u.username || "").toLowerCase() === k || (u.email || "").toLowerCase() === k);
    if (dirHit?.userType) return dirHit.userType === "deaf" ? "deaf" : "regular";

    // Contacts fallback — match by nickname / username / email, then check isDeaf or chase directory
    const contacts = JSON.parse(localStorage.getItem("echo_contacts") || "[]") as Array<{
      username?: string; email?: string; nickname?: string; isDeaf?: boolean;
    }>;
    const cHit = contacts.find((c) =>
      (c.nickname || "").toLowerCase() === k ||
      (c.username || "").toLowerCase() === k ||
      (c.email || "").toLowerCase() === k
    );
    if (cHit?.isDeaf) return "deaf";
    if (cHit) {
      const chase = dir.find((u) =>
        (u.email || "").toLowerCase() === (cHit.email || "").toLowerCase() ||
        (u.username || "").toLowerCase() === (cHit.username || "").toLowerCase()
      );
      if (chase?.userType === "deaf") return "deaf";
    }
    return "regular";
  } catch { return "regular"; }
}

/** Subscribe to presence changes (own tab + other tabs). */
export function onPresenceChange(cb: () => void): () => void {
  const onCustom = () => cb();
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) cb(); };
  window.addEventListener("jusoor:presence", onCustom);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener("jusoor:presence", onCustom);
    window.removeEventListener("storage", onStorage);
  };
}

/** Start a heartbeat that keeps the current user "available" until paused. */
let heartbeatTimer: ReturnType<typeof setInterval> | undefined;
export function startHeartbeat() {
  stopHeartbeat();
  const tick = () => {
    const me = currentUserKey();
    if (!me) return;
    const all = readAll();
    // Don't downgrade busy; just refresh updatedAt
    const cur = all[me]?.status ?? "available";
    all[me] = { status: cur, updatedAt: Date.now() };
    writeAll(all);
  };
  tick();
  heartbeatTimer = setInterval(tick, HEARTBEAT_MS);
}

export function stopHeartbeat() {
  if (heartbeatTimer) clearInterval(heartbeatTimer);
  heartbeatTimer = undefined;
}

/** Set self offline (e.g. on logout). */
export function clearMyPresence() {
  const me = currentUserKey();
  if (!me) return;
  const all = readAll();
  delete all[me];
  writeAll(all);
}
