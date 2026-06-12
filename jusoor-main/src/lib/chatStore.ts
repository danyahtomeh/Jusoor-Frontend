// Chat persistence helpers — all data lives in localStorage.

export type MessageStatus = "sent" | "delivered" | "read";

export interface ChatMessage {
  id: string;
  from: "me" | "them";
  text: string;
  timestamp: number;
  /** Delivery status for outgoing messages (from === "me"). Optional for legacy data. */
  status?: MessageStatus;
}

export interface ConversationSummary {
  contactId: string;     // stable: username or userId
  contactName: string;
  lastMessage: string;
  lastTime: number;
  unread: number;
}

const CHAT_KEY = (id: string) => `echo_chat_${id}`;
const SUMMARY_KEY = "echo_conversations";

export function loadMessages(contactId: string): ChatMessage[] {
  try {
    const raw = localStorage.getItem(CHAT_KEY(contactId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMessages(contactId: string, msgs: ChatMessage[]) {
  try {
    localStorage.setItem(CHAT_KEY(contactId), JSON.stringify(msgs));
  } catch { /* noop */ }
}

export function appendMessage(contactId: string, contactName: string, msg: ChatMessage) {
  const msgs = loadMessages(contactId);
  msgs.push(msg);
  saveMessages(contactId, msgs);
  // update summary
  const summaries = loadSummaries();
  const idx = summaries.findIndex((s) => s.contactId === contactId);
  const next: ConversationSummary = {
    contactId,
    contactName,
    lastMessage: msg.text,
    lastTime: msg.timestamp,
    unread: msg.from === "them" ? (idx >= 0 ? summaries[idx].unread + 1 : 1) : (idx >= 0 ? summaries[idx].unread : 0),
  };
  if (idx >= 0) summaries[idx] = next; else summaries.unshift(next);
  // sort by lastTime desc
  summaries.sort((a, b) => b.lastTime - a.lastTime);
  localStorage.setItem(SUMMARY_KEY, JSON.stringify(summaries));
}

export function loadSummaries(): ConversationSummary[] {
  try {
    const raw = localStorage.getItem(SUMMARY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function markRead(contactId: string) {
  const summaries = loadSummaries();
  const idx = summaries.findIndex((s) => s.contactId === contactId);
  if (idx >= 0 && summaries[idx].unread > 0) {
    summaries[idx] = { ...summaries[idx], unread: 0 };
    localStorage.setItem(SUMMARY_KEY, JSON.stringify(summaries));
  }
}

export function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Update the delivery status of a specific outgoing message. */
export function updateMessageStatus(contactId: string, messageId: string, status: MessageStatus) {
  const msgs = loadMessages(contactId);
  let changed = false;
  const next = msgs.map((m) => {
    if (m.id !== messageId || m.from !== "me") return m;
    const order: MessageStatus[] = ["sent", "delivered", "read"];
    if (order.indexOf(status) <= order.indexOf(m.status || "sent")) return m;
    changed = true;
    return { ...m, status };
  });
  if (changed) saveMessages(contactId, next);
}

/** Mark every outgoing message in this thread as "read" — called when the recipient opens it. */
export function markAllMyMessagesRead(contactId: string) {
  const msgs = loadMessages(contactId);
  let changed = false;
  const next = msgs.map((m) => {
    if (m.from === "me" && m.status !== "read") { changed = true; return { ...m, status: "read" as const }; }
    return m;
  });
  if (changed) saveMessages(contactId, next);
}

