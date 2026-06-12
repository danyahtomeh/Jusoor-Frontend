import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Phone, Link2, UserPlus, Clock, User, Users, Mail, Loader2, CheckCircle, AlertCircle, Trash2, Search, Pencil, X, Check, Settings, MessageSquare, PhoneIncoming, PhoneMissed, Hand, MoreVertical, UserX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { generateRoomId } from "@/lib/room";
import { useT } from "@/lib/i18n";
import SettingsModal from "@/components/SettingsModal";
import ChatPanel from "@/components/ChatPanel";
import UserAvatar from "@/components/UserAvatar";
import { loadSummaries, type ConversationSummary } from "@/lib/chatStore";
import { listNotifs, onNotifChange, removeNotif, pushNotif } from "@/lib/notifications";
import { getStatusFor, getUserType } from "@/lib/presence";
import { toast } from "sonner";

interface Contact {
  userId: string;
  username: string;
  email: string;
  nickname?: string;
  isDeaf?: boolean;
  /** true if the email matched an existing directory entry when added; false for unknown emails. */
  registered?: boolean;
  addedAt: number;
}

const MOCK_USERS = [
  { userId: "u1", email: "user1@gmail.com", username: "Ahmad" },
  { userId: "u2", email: "user2@gmail.com", username: "Sara" },
  { userId: "u3", email: "user3@gmail.com", username: "Khaled" },
  { userId: "u4", email: "user4@gmail.com", username: "Noor" },
];

const initMockUsers = () => {
  const existing = localStorage.getItem("echo_users_directory");
  if (!existing) {
    localStorage.setItem("echo_users_directory", JSON.stringify(MOCK_USERS));
  }
};

const DashboardPage = () => {
  const navigate = useNavigate();
  const { lang } = useT();
  const ar = lang === "ar";
  const [username, setUsername] = useState(localStorage.getItem("echo_username") || "User");
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [contactEmail, setContactEmail] = useState("");
  const [contactNickname, setContactNickname] = useState("");
  const [contactIsDeaf, setContactIsDeaf] = useState(false);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [callNotifs, setCallNotifs] = useState(() => listNotifs().filter((n) => n.kind === "missed_call" || n.kind === "incoming_call"));
  const [joinCode, setJoinCode] = useState("");
  const [showJoin, setShowJoin] = useState(false);
  const [searchStatus, setSearchStatus] = useState<"idle" | "loading" | "success" | "not-found" | "duplicate" | "invalid">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [contactSearch, setContactSearch] = useState("");

  // Settings
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Chat modal (desktop)
  const [chatTarget, setChatTarget] = useState<{ id: string; name: string } | null>(null);
  const [chatExpanded, setChatExpanded] = useState(false);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<Contact | null>(null);

  // Edit contact
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const refreshConversations = () => setConversations(loadSummaries());

  const reloadContacts = () => {
    const saved = localStorage.getItem("echo_contacts");
    if (!saved) { setContacts([]); return; }
    try {
      const parsed: Contact[] = JSON.parse(saved);
      const dir: Array<{ email?: string; username?: string; userType?: "deaf" | "regular" }> =
        JSON.parse(localStorage.getItem("echo_users_directory") || "[]");
      let changed = false;
      const synced = parsed.map((c) => {
        const hit = dir.find((u) => (u.email || "").toLowerCase() === (c.email || "").toLowerCase());
        const dirDeaf = hit?.userType === "deaf";
        if (dirDeaf && !c.isDeaf) { changed = true; return { ...c, isDeaf: true }; }
        return c;
      });
      if (changed) localStorage.setItem("echo_contacts", JSON.stringify(synced));
      setContacts(synced);
    } catch { setContacts([]); }
  };

  useEffect(() => {
    initMockUsers();
    reloadContacts();
    refreshConversations();
    const onStorage = () => { refreshConversations(); reloadContacts(); };
    window.addEventListener("storage", onStorage);
    const onFocus = () => refreshConversations();
    window.addEventListener("focus", onFocus);
    const onContacts = () => reloadContacts();
    window.addEventListener("jusoor:contacts", onContacts);
    const offNotif = onNotifChange(() => setCallNotifs(listNotifs().filter((n) => n.kind === "missed_call" || n.kind === "incoming_call")));
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("jusoor:contacts", onContacts);
      offNotif();
    };
  }, []);

  // Auto-detect deaf when typed email matches a registered deaf user
  const [autoDetected, setAutoDetected] = useState(false);
  useEffect(() => {
    const email = contactEmail.trim().toLowerCase();
    if (!email) { setAutoDetected(false); return; }
    try {
      const dir: Array<{ email?: string; userType?: "deaf" | "regular" }> =
        JSON.parse(localStorage.getItem("echo_users_directory") || "[]");
      const hit = dir.find((u) => (u.email || "").toLowerCase() === email);
      if (hit?.userType === "deaf") {
        setContactIsDeaf(true);
        setAutoDetected(true);
      } else {
        setAutoDetected(false);
      }
    } catch { setAutoDetected(false); }
  }, [contactEmail]);

  const emailValid = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

  const addContact = () => {
    const email = contactEmail.trim().toLowerCase();
    if (!email) return;
    if (!emailValid(email)) {
      setSearchStatus("invalid");
      setStatusMessage(ar ? "بريد إلكتروني غير صحيح" : "Invalid email");
      setTimeout(() => setSearchStatus("idle"), 2500);
      return;
    }

    if (contacts.some((c) => c.email === email)) {
      setSearchStatus("duplicate");
      setStatusMessage(ar ? "جهة الاتصال موجودة" : "Contact already added");
      setTimeout(() => setSearchStatus("idle"), 2500);
      return;
    }

    setSearchStatus("loading");
    setStatusMessage(ar ? "جاري البحث..." : "Searching...");

    setTimeout(() => {
      const directory: Array<{ userId: string; email: string; username: string; userType?: "deaf" | "regular" }> =
        JSON.parse(localStorage.getItem("echo_users_directory") || "[]");
      const existing = directory.find((u) => u.email === email);
      const wasRegistered = !!existing;
      let found = existing;
      // Accept ANY valid email — create a synthetic directory entry
      if (!found) {
        found = { userId: `u-${Date.now()}`, email, username: contactNickname.trim() || email.split("@")[0], userType: contactIsDeaf ? "deaf" : "regular" };
        directory.push(found);
      } else if (contactIsDeaf && found.userType !== "deaf") {
        found.userType = "deaf";
      }
      localStorage.setItem("echo_users_directory", JSON.stringify(directory));

      const updated: Contact[] = [
        ...contacts,
        {
          userId: found.userId,
          username: found.username,
          email: found.email,
          nickname: contactNickname.trim() || undefined,
          isDeaf: contactIsDeaf || found.userType === "deaf",
          registered: wasRegistered,
          addedAt: Date.now(),
        },
      ];
      setContacts(updated);
      localStorage.setItem("echo_contacts", JSON.stringify(updated));
      setContactEmail("");
      setContactNickname("");
      setContactIsDeaf(false);
      setSearchStatus("success");
      setStatusMessage(`${contactNickname.trim() || found.username} ${ar ? "تمت الإضافة" : "added!"}`);
      setTimeout(() => setSearchStatus("idle"), 2500);
    }, 600);
  };

  const toggleContactDeaf = (c: Contact) => {
    const next = !c.isDeaf;
    const updated = contacts.map((x) => (x.userId === c.userId ? { ...x, isDeaf: next } : x));
    setContacts(updated);
    localStorage.setItem("echo_contacts", JSON.stringify(updated));
    // Propagate to directory so lookups everywhere see the new type
    try {
      const dir: Array<{ userId: string; email: string; username: string; userType?: "deaf" | "regular" }> =
        JSON.parse(localStorage.getItem("echo_users_directory") || "[]");
      const idx = dir.findIndex((u) => u.email === c.email || u.username === c.username);
      if (idx >= 0) {
        dir[idx].userType = next ? "deaf" : "regular";
        localStorage.setItem("echo_users_directory", JSON.stringify(dir));
      }
    } catch { /* noop */ }
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const updated = contacts.filter((c) => c.userId !== deleteTarget.userId);
    setContacts(updated);
    localStorage.setItem("echo_contacts", JSON.stringify(updated));
    setDeleteTarget(null);
  };

  const startEdit = (c: Contact) => {
    setEditingId(c.userId);
    setEditName(c.nickname || c.username);
  };

  const saveEdit = (userId: string) => {
    const name = editName.trim();
    if (!name) return;
    const updated = contacts.map((c) => (c.userId === userId ? { ...c, nickname: name } : c));
    setContacts(updated);
    localStorage.setItem("echo_contacts", JSON.stringify(updated));
    setEditingId(null);
  };

  const displayName = (c: Contact) => c.nickname || c.username;

  const filteredContacts = contacts.filter((c) => {
    const q = contactSearch.toLowerCase();
    return (
      displayName(c).toLowerCase().includes(q) ||
      (c.email || "").toLowerCase().includes(q)
    );
  });

  const startCall = (contact?: Contact | string) => {
    const contactObj = typeof contact === "object" ? contact : undefined;
    const contactName = typeof contact === "string" ? contact : contact ? displayName(contact) : undefined;

    // Calls are only allowed between users of DIFFERENT categories
    // (deaf ↔ regular). Same-category pairs may text chat instead.
    if (contactObj) {
      const myType = getUserType(username);
      const theirType = contactObj.isDeaf ? "deaf" : getUserType(contactObj.username || contactObj.email);
      if (myType === theirType) {
        toast.error(
          ar
            ? "المكالمات متاحة فقط بين مستخدم عادي وشخص من الصم والبكم. يمكنك بدء محادثة نصية بدلاً من ذلك."
            : "Calls are only allowed between a regular user and a deaf/mute user. Start a text chat instead."
        );
        return;
      }
    }

    const roomId = generateRoomId();
    if (contactName) localStorage.setItem("echo_call_contact", contactName);

    // If calling a known contact who is available, ring them directly via a targeted notification
    // and skip the "share link" lobby — go straight into the call.
    if (contactObj) {
      const recipientKey =
        (contactObj.username || "").toLowerCase() ||
        (contactObj.email || "").toLowerCase();
      const status = getStatusFor(recipientKey);
      if (recipientKey && status === "available") {
        pushNotif({
          kind: "incoming_call",
          from: username,
          to: recipientKey,
          text: ar ? "مكالمة واردة" : "Incoming call",
          link: `/call/${roomId}`,
          roomId,
        });
        localStorage.setItem("echo_auto_start_call", "1");
      }
    }

    navigate(`/call/${roomId}`);
  };

  const openChat = (name: string) => {
    if (window.matchMedia("(max-width: 767px)").matches) {
      navigate(`/chat/${encodeURIComponent(name)}`);
    } else {
      setChatTarget({ id: name, name });
      setChatExpanded(false);
    }
  };

  const closeChat = () => {
    setChatTarget(null);
    setChatExpanded(false);
    refreshConversations();
  };

  const joinRoom = () => {
    const code = joinCode.trim().toUpperCase();
    if (!code) return;
    navigate(`/call/${code}`);
  };

  const handleLogout = () => {
    localStorage.removeItem("echo_logged_in");
    localStorage.removeItem("echo_username");
    navigate("/login");
  };

  const timeAgo = (ts: number) => {
    const diff = Math.floor((Date.now() - ts) / 1000);
    if (diff < 60) return ar ? "الآن" : "just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}${ar ? "د" : "m"}`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}${ar ? "س" : "h"}`;
    return `${Math.floor(diff / 86400)}${ar ? "ي" : "d"}`;
  };

  const T = {
    hello: ar ? "أهلاً" : "Hello,",
    what: ar ? "ماذا تريد أن تفعل اليوم؟" : "What would you like to do today?",
    startCall: ar ? "ابدأ مكالمة" : "Start Call",
    join: ar ? "انضم برابط" : "Join via Link",
    roomCode: ar ? "أدخل كود الغرفة (مثل ABC123)" : "Enter room code (e.g. ABC123)",
    contacts: ar ? "جهات الاتصال" : "Contacts",
    searchContacts: ar ? "ابحث في جهات الاتصال..." : "Search contacts...",
    noContacts: ar ? "لا توجد جهات اتصال بعد" : "No contacts yet",
    noMatch: ar ? "لا توجد نتائج" : "No matching contacts",
    email: ar ? "بريد إلكتروني" : "Email",
    nicknameOpt: ar ? "اسم مستعار (اختياري)" : "Nickname (optional)",
    add: ar ? "إضافة" : "Add",
    recent: ar ? "المحادثات الأخيرة" : "Recent Conversations",
    noConv: ar ? "لا توجد محادثات بعد" : "No conversations yet",
    delete: ar ? "حذف جهة اتصال" : "Delete Contact",
    deleteDesc: ar ? "هل أنت متأكد من إزالة" : "Are you sure you want to remove",
    cancel: ar ? "إلغاء" : "Cancel",
    confirmDelete: ar ? "حذف" : "Delete",
    call: ar ? "اتصال" : "Call",
    chat: ar ? "محادثة" : "Chat",
    join2: ar ? "انضم" : "Join",
    calls: ar ? "المكالمات" : "Calls",
    noCalls: ar ? "لا توجد مكالمات بعد" : "No calls yet",
    missed: ar ? "مكالمة فائتة" : "Missed call",
    incoming: ar ? "مكالمة واردة" : "Incoming call",
    callBack: ar ? "إعادة الاتصال" : "Call back",
    answer: ar ? "رد" : "Answer",
  };

  const callBack = (n: typeof callNotifs[number]) => {
    if (n.roomId) navigate(`/call/${n.roomId}`);
    else navigate("/call");
    removeNotif(n.id);
  };

  return (
    <div className="min-h-dvh bg-background pt-20 pb-8 px-4">
      <div className="max-w-3xl mx-auto space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <UserAvatar
              identifier={localStorage.getItem("echo_username") || username}
              size={48}
              showStatus={false}
              gradient
            />
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-foreground truncate">{T.hello} {username}</h1>
              <p className="text-xs sm:text-sm text-muted-foreground">{T.what}</p>
            </div>
          </div>
          <Button variant="outline" size="icon" onClick={() => setSettingsOpen(true)} className="rounded-xl h-11 w-11 shrink-0" aria-label="Settings">
            <Settings className="w-5 h-5" />
          </Button>
        </div>

        {/* Quick action: join via link (start-call button removed — calls now begin from a contact) */}
        <div className="grid grid-cols-1 gap-3">
          <Button onClick={() => setShowJoin(!showJoin)} size="lg" className="h-16 text-base sm:text-lg rounded-2xl gap-2 sm:gap-3 bg-gradient-primary text-primary-foreground shadow-md hover:opacity-90">
            <Link2 className="w-5 h-5" />
            {T.join}
          </Button>
        </div>

        {showJoin && (
          <Card className="rounded-2xl animate-fade-in">
            <CardContent className="pt-4">
              <div className="flex gap-2">
                <Input
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  onKeyDown={(e) => e.key === "Enter" && joinRoom()}
                  placeholder={T.roomCode}
                  aria-label={T.roomCode}
                  className="h-12 rounded-xl text-center font-mono text-lg tracking-widest"
                  dir="ltr"
                  maxLength={6}
                />
                <Button onClick={joinRoom} disabled={!joinCode.trim()} className="h-12 rounded-xl px-6">
                  {T.join2}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Contacts */}
        <Card className="rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2"><Users className="w-5 h-5" /> {T.contacts}</CardTitle>
            {contacts.length > 0 && (
              <div className="relative mt-2">
                <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={contactSearch}
                  onChange={(e) => setContactSearch(e.target.value)}
                  placeholder={T.searchContacts}
                  aria-label={T.searchContacts}
                  className="h-10 rounded-xl ps-9"
                />
              </div>
            )}
          </CardHeader>
          <CardContent className="space-y-3">
            {contacts.length === 0 && (
              <p className="text-muted-foreground text-sm text-center py-4">{T.noContacts}</p>
            )}
            {contacts.length > 0 && filteredContacts.length === 0 && (
              <p className="text-muted-foreground text-sm text-center py-4">{T.noMatch}</p>
            )}
            {filteredContacts.map((c) => (
              <div key={c.userId} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-secondary/50 border border-border">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="relative shrink-0">
                    <UserAvatar identifier={c.email || c.username} size={40} />
                    {c.registered === false && (
                      <span
                        className="absolute -bottom-0.5 -end-0.5 w-5 h-5 rounded-full bg-amber-500 text-white border-2 border-card flex items-center justify-center"
                        title={ar ? "غير مسجل في جسور" : "Not registered on Jusoor"}
                      >
                        <UserX className="w-3 h-3" aria-hidden="true" />
                      </span>
                    )}
                  </div>
                  {editingId === c.userId ? (
                    <div className="flex items-center gap-2 flex-1">
                      <Input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && saveEdit(c.userId)}
                        aria-label="Edit contact name"
                        className="h-9 rounded-lg"
                        autoFocus
                      />
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => saveEdit(c.userId)}>
                        <Check className="w-4 h-4 text-accent" />
                      </Button>
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => setEditingId(null)}>
                        <X className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    </div>
                  ) : (
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-foreground block truncate">{displayName(c)}</span>
                        {c.registered === false && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 shrink-0">
                            {ar ? "غير مسجل" : "Not registered"}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground truncate block">{c.email}</span>
                    </div>
                  )}
                </div>
                {editingId !== c.userId && (
                  <>
                    {/* Desktop: inline actions */}
                    <div className="hidden sm:flex items-center gap-1.5">
                      <Button size="sm" variant="ghost" className="rounded-xl h-9 w-9 p-0" onClick={() => startEdit(c)} aria-label="Edit">
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="outline" className="rounded-xl h-9 w-9 p-0" onClick={() => openChat(displayName(c))} aria-label="Chat">
                        <MessageSquare className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="default" className="rounded-xl h-9 w-9 p-0" onClick={() => startCall(c)} aria-label="Call">
                        <Phone className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="destructive" className="rounded-xl h-9 w-9 p-0" onClick={() => setDeleteTarget(c)} aria-label="Delete">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    {/* Mobile: collapse the 4 actions into a single overflow menu so they never overlap the name */}
                    <div className="sm:hidden">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button size="sm" variant="ghost" className="rounded-xl h-9 w-9 p-0" aria-label={ar ? "خيارات" : "Options"}>
                            <MoreVertical className="w-5 h-5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-44">
                          <DropdownMenuItem onClick={() => startCall(c)}>
                            <Phone className="w-4 h-4 me-2" />
                            {T.call}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openChat(displayName(c))}>
                            <MessageSquare className="w-4 h-4 me-2" />
                            {T.chat}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => startEdit(c)}>
                            <Pencil className="w-4 h-4 me-2" />
                            {ar ? "تعديل" : "Edit"}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setDeleteTarget(c)}>
                            <Trash2 className="w-4 h-4 me-2" />
                            {T.confirmDelete}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </>
                )}
              </div>
            ))}

            {/* Add form */}
            <div className="space-y-2 pt-2">
              <div className="relative">
                <Mail className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addContact()}
                  placeholder={T.email}
                  aria-label={T.email}
                  type="email"
                  className="h-11 rounded-xl ps-9"
                />
              </div>
              <div className="flex gap-2">
                <Input
                  value={contactNickname}
                  onChange={(e) => setContactNickname(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addContact()}
                  placeholder={T.nicknameOpt}
                  aria-label={T.nicknameOpt}
                  className="h-11 rounded-xl flex-1"
                />
                <Button onClick={addContact} disabled={!contactEmail.trim() || searchStatus === "loading"} size="default" className="rounded-xl gap-1 h-11">
                  {searchStatus === "loading" ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                  {T.add}
                </Button>
              </div>
              {autoDetected && (
                <p className="flex items-center gap-2 text-xs text-accent font-semibold px-1">
                  <Hand className="w-4 h-4" />
                  {ar ? "تم التعرّف: هذا الشخص من الصم والبكم" : "Detected: this contact is deaf"}
                </p>
              )}
            </div>
            {searchStatus !== "idle" && searchStatus !== "loading" && (
              <div className={`flex items-center gap-2 text-sm px-2 py-1.5 rounded-lg ${
                searchStatus === "success" ? "text-accent bg-accent/10" :
                searchStatus === "duplicate" ? "text-yellow-600 bg-yellow-500/10" :
                "text-destructive bg-destructive/10"
              }`}>
                {searchStatus === "success" ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                {statusMessage}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Calls (incoming / missed) */}
        <Card className="rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Phone className="w-5 h-5" />
              {T.calls}
              {callNotifs.length > 0 && (
                <span className="ms-auto text-xs px-2 py-0.5 rounded-full bg-primary/15 text-primary font-bold">
                  {callNotifs.length}
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {callNotifs.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">{T.noCalls}</p>
            ) : (
              <div className="space-y-2">
                {callNotifs.map((n) => {
                  const isIncoming = n.kind === "incoming_call";
                  const Icon = isIncoming ? PhoneIncoming : PhoneMissed;
                  return (
                    <div
                      key={n.id}
                      className="flex items-center justify-between gap-2 p-3 rounded-xl border border-border hover:bg-secondary/50 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                          isIncoming ? "bg-accent/15 text-accent" : "bg-destructive/15 text-destructive"
                        }`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-foreground truncate">{n.from}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {isIncoming ? T.incoming : T.missed} · {timeAgo(n.timestamp)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Button size="sm" className="rounded-xl h-9 gap-1" onClick={() => callBack(n)}>
                          <Phone className="w-4 h-4" />
                          <span className="hidden sm:inline">{isIncoming ? T.answer : T.callBack}</span>
                        </Button>
                        <Button size="sm" variant="ghost" className="rounded-xl h-9 w-9 p-0" onClick={() => removeNotif(n.id)} aria-label="Dismiss">
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Conversations (grouped, sorted, unread badges) */}
        <Card className="rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="w-5 h-5" />
              {T.recent}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {conversations.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">{T.noConv}</p>
            ) : (
              <div className="space-y-2">
                {conversations.map((h) => {
                  const isUnread = h.unread > 0;
                  return (
                    <div
                      key={h.contactId}
                      className={`flex items-center justify-between gap-2 p-3 rounded-xl transition-colors cursor-pointer border ${
                        isUnread
                          ? "bg-primary/5 border-primary/30 hover:bg-primary/10"
                          : "border-transparent hover:bg-secondary/50 hover:border-border"
                      }`}
                      onClick={() => openChat(h.contactName)}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="relative shrink-0">
                          <UserAvatar identifier={h.contactName} size={40} />
                          {isUnread && (
                            <span className="absolute -top-1 -end-1 min-w-[20px] h-5 px-1.5 rounded-full bg-primary text-primary-foreground text-[11px] font-bold flex items-center justify-center shadow-sm">
                              {h.unread}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className={`text-foreground truncate ${isUnread ? "font-extrabold" : "font-medium"}`}>{h.contactName}</p>
                          <p className={`text-sm truncate ${isUnread ? "text-foreground font-semibold" : "text-muted-foreground"}`}>{h.lastMessage}</p>
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">{timeAgo(h.lastTime)}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="rounded-2xl max-w-sm">
          <DialogHeader>
            <DialogTitle>{T.delete}</DialogTitle>
            <DialogDescription>
              {T.deleteDesc} <span className="font-semibold text-foreground">{deleteTarget && displayName(deleteTarget)}</span>?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" className="rounded-xl" onClick={() => setDeleteTarget(null)}>{T.cancel}</Button>
            <Button variant="destructive" className="rounded-xl" onClick={confirmDelete}>
              <Trash2 className="w-4 h-4 me-1" />
              {T.confirmDelete}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Settings */}
      <SettingsModal
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        onLogout={handleLogout}
        onUsernameChange={setUsername}
      />

      {/* Chat Modal (desktop) */}
      <Dialog open={!!chatTarget} onOpenChange={(o) => !o && closeChat()}>
        <DialogContent
          className={`p-0 overflow-hidden rounded-2xl ${chatExpanded ? "max-w-[100vw] w-[100vw] h-[100vh] sm:max-w-none rounded-none" : "max-w-xl w-full h-[90vh]"}`}
        >
          {chatTarget && (
            <ChatPanel
              contactId={chatTarget.id}
              contactName={chatTarget.name}
              onClose={closeChat}
              onExpand={() => setChatExpanded((v) => !v)}
              expanded={chatExpanded}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DashboardPage;
