import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";

export type Lang = "ar" | "en";

type Dict = Record<string, string>;

const ar: Dict = {
  // brand
  "app.name": "جسور",
  "app.tagline": "جسر التواصل بلغة الإشارة والكلام",

  // nav
  "nav.home": "الرئيسية",
  "nav.dashboard": "لوحة التحكم",
  "nav.call": "مكالمة",
  "nav.test": "تجربة",
  "nav.about": "مساعدة",
  "nav.login": "تسجيل الدخول",
  "nav.register": "حساب جديد",
  "nav.logout": "خروج",
  "nav.menu": "القائمة",
  "nav.language": "اللغة",
  "nav.tour": "ابدأ الجولة",

  // home
  "home.title.1": "تواصل",
  "home.title.2": "بكل سهولة",
  "home.hero.tagline": "نحو تواصل بلا حواجز",
  "home.subtitle": "ترجمة لغة الإشارة والكلام في الوقت الفعلي — مرئية بالكامل وبدون تعقيد",
  "home.cta.dashboard": "اذهب إلى لوحة التحكم",
  "home.cta.login": "تسجيل الدخول",
  "home.cta.register": "إنشاء حساب",
  "home.cta.guest": "تابع كزائر",
  "home.cta.more": "للمزيد من المعلومات",
  "home.features.title": "ما الذي نقدمه",
  "home.features.sign.title": "إشارة إلى نص",
  "home.features.sign.desc": "تكتشف الكاميرا إشاراتك وتترجمها إلى نص فوراً",
  "home.features.speech.title": "كلام إلى نص",
  "home.features.speech.desc": "يحوّل الكلام المسموع إلى نص لحظياً للتواصل المتبادل",
  "home.features.visual.title": "ترجمة بصرية",
  "home.features.visual.desc": "تجربة بصرية كاملة بدون اعتماد على الصوت",
  "home.how.title": "كيف يعمل",
  "home.how.1.title": "افتح الكاميرا",
  "home.how.1.desc": "ابدأ مكالمة وفعّل الكاميرا",
  "home.how.2.title": "أشِر أو تكلم",
  "home.how.2.desc": "يكتشف النظام الإشارات والكلام تلقائياً",
  "home.how.3.title": "شاهد الترجمة",
  "home.how.3.desc": "يظهر النص فوراً للطرفين",
  "home.faq.title": "الأسئلة الشائعة",
  "home.faq.q1": "كيف أبدأ مكالمة جديدة؟",
  "home.faq.a1": "من لوحة التحكم اختر جهة الاتصال ثم اضغط زر المكالمة، ستفتح صفحة المكالمة مع الكاميرا والميكروفون.",
  "home.faq.q2": "هل تعمل ترجمة لغة الإشارة على الجوال؟",
  "home.faq.a2": "نعم، يعمل التطبيق على الجوال والكمبيوتر اللوحي والكمبيوتر، باستخدام كاميرا الجهاز مباشرة.",
  "home.faq.q3": "هل التطبيق مناسب للصم والبكم؟",
  "home.faq.a3": "صُمم التطبيق خصيصاً للأشخاص الصم والبكم: واجهة بصرية بالكامل، مؤشرات مرئية، خط كبير، وأوضاع تباين عالي.",
  "home.faq.q4": "كيف أضيف صديقاً إلى جهات الاتصال؟",
  "home.faq.a4": "من لوحة التحكم، اكتب البريد الإلكتروني للمستخدم في قسم جهات الاتصال ثم اضغط إضافة، يمكنك إعطاؤه لقباً مخصصاً.",
  "home.faq.q5": "هل أحتاج إلى حساب لاستخدام التطبيق؟",
  "home.faq.a5": "يمكنك تجربة التعرف على الإشارة والكلام كزائر، لكن المكالمات والمحادثات تتطلب إنشاء حساب.",

  // login
  "login.title": "أهلاً بعودتك",
  "login.subtitle": "سجّل دخولك للمتابعة",
  "login.email": "البريد الإلكتروني",
  "login.password": "كلمة المرور",
  "login.remember": "تذكرني",
  "login.forgot": "نسيت كلمة المرور؟",
  "login.submit": "تسجيل الدخول",
  "login.no_account": "ليس لديك حساب؟",

  // register
  "register.title": "إنشاء حساب",
  "register.subtitle": "انضم وابدأ التواصل",
  "register.username": "اسم المستخدم",
  "register.password_hint": "كلمة المرور (٦ أحرف على الأقل)",
  "register.submit": "تسجيل",
  "register.have_account": "لديك حساب؟",
  "register.type.title": "أنا...",
  "register.type.deaf": "أصم / أبكم",
  "register.type.deaf_desc": "تركيز على لغة الإشارة",
  "register.type.regular": "مستخدم عادي",
  "register.type.regular_desc": "تركيز على الصوت والنص",

  // forgot
  "forgot.title": "إعادة تعيين كلمة المرور",
  "forgot.subtitle": "أدخل بريدك لتلقي رابط الإعادة",
  "forgot.submit": "إرسال الرابط",
  "forgot.sent.title": "تم الإرسال!",
  "forgot.sent.desc": "تم إرسال رابط إعادة التعيين إلى",
  "forgot.back": "العودة لتسجيل الدخول",

  // reset password
  "reset.title": "تعيين كلمة مرور جديدة",
  "reset.subtitle": "أدخل الرمز المُرسل إلى بريدك واختر كلمة مرور جديدة",
  "reset.code.placeholder": "● ● ● ● ● ●",
  "reset.password.placeholder": "كلمة المرور الجديدة",
  "reset.confirm.placeholder": "تأكيد كلمة المرور",
  "reset.submit": "تأكيد كلمة المرور الجديدة",
  "reset.loading": "جارٍ التأكيد...",
  "reset.resend": "لم يصلك الرمز؟ ← إعادة الإرسال",
  "reset.error.mismatch": "كلمتا المرور غير متطابقتين",
  "reset.error.short": "كلمة المرور يجب أن تكون 8 أحرف على الأقل",
  "reset.error.invalid": "الرمز غير صحيح، حاول مرة أخرى",
  "reset.success.title": "تم تغيير كلمة المرور بنجاح!",
  "reset.success.desc": "سيتم تحويلك إلى صفحة تسجيل الدخول...",



  // help / about
  "about.title": "كيف تستخدم جسور؟",
  "about.subtitle": "جسر تواصل بين الصم والسامعين بالذكاء الاصطناعي",
  "about.steps.title": "خطوات الاستخدام",
  "about.steps.1": "اضغط «ابدأ مكالمة»",
  "about.steps.2": "شغّل الكاميرا والمايك",
  "about.steps.3": "استخدم الإشارة أو تكلّم",
  "about.steps.4": "الترجمة تظهر فوراً!",
  "about.how.title": "كيف يعمل النظام؟",
  "about.how.sign.title": "كشف لغة الإشارة",
  "about.how.sign.desc": "الكاميرا تكشف حركات يدك باستخدام خوارزمية ذكية تتعرف على إشارات أساسية مثل مرحبا، شكراً، نعم، لا، مساعدة.",
  "about.how.speech.title": "تحويل الكلام لنص",
  "about.how.speech.desc": "تقنية Web Speech تحول الكلام المنطوق إلى نص فوراً ويظهر مع ترجمة الإشارات في شريط موحد.",
  "about.how.video.title": "مكالمة فيديو",
  "about.how.video.desc": "واجهة مكالمة بشاشة مقسومة مع ترجمة بصرية للطرفين وكيبورد إشارة للكتابة السريعة.",
  "about.how.local.title": "معالجة محلية",
  "about.how.local.desc": "كل المعالجة تتم داخل المتصفح — بدون إرسال بيانات لأي سيرفر، وخصوصيتك محمية بالكامل.",
  "about.tour.cta": "ابدأ الجولة التعريفية",

  // tutorial / tour
  "tour.s1.title": "أهلاً بك في جسور",
  "tour.s1.body": "دعنا نأخذك في جولة قصيرة للتعرف على الموقع. لن تستغرق سوى دقيقة واحدة.",
  "tour.s2.title": "لوحة التحكم",
  "tour.s2.body": "من هنا يمكنك بدء مكالمة جديدة، أو الانضمام عبر رابط، أو إرسال رسالة إلى أيٍّ من جهات اتصالك.",
  "tour.s3.title": "جهات الاتصال والحالة",
  "tour.s3.body": "يظهر بجانب كل شخص نوعه (أيقونة اليد للصُّم، وأيقونة الشخص للمستخدمين العاديين) ومؤشّر حالته: أخضر يعني متاحاً، أحمر يعني مشغولاً، ورمادي يعني غير متصل.",
  "tour.s4.title": "جرس الإشعارات",
  "tour.s4.body": "ستجد هنا الرسائل الجديدة والمكالمات الفائتة وإشعارات الانضمام، وبالضغط على أيٍّ منها تنتقل مباشرةً إلى المكان المطلوب.",
  "tour.s5.title": "المحادثات",
  "tour.s5.body": "تظهر فوق كل رسالة صورةُ إشارتها المقابِلة، أما الرموز التعبيرية فتُعرض كما هي دون تغيير.",
  "tour.s6.title": "لوحة مفاتيح الإشارة",
  "tour.s6.body": "اضغط أيقونة لوحة المفاتيح داخل المحادثة لفتح لوحة بحرفَي العربية والإنجليزية، تظهر فوق كلِّ حرف إشارته المرئية.",
  "tour.s7.title": "المكالمات المرئية",
  "tour.s7.body": "أثناء المكالمة تظهر ترجمة فورية للطرفين بلغتها الأصلية (العربية تبقى عربية، والإنجليزية تبقى إنجليزية) مرفقةً بإشاراتها.",
  "tour.s8.title": "صفحة التجربة",
  "tour.s8.body": "جرّب الكاميرا والميكروفون في بيئة آمنة قبل الدخول في مكالمة حقيقية، وستعمل الترجمة تماماً كما في المكالمة الفعلية.",
  "tour.s9.title": "أصبحت جاهزاً!",
  "tour.s9.body": "يمكنك إعادة هذه الجولة في أي وقت من شريط التنقّل العلوي أو من صفحة المساعدة.",
  "tour.next": "التالي",
  "tour.prev": "السابق",
  "tour.skip": "تخطّي",
  "tour.done": "ابدأ الآن",
  "tour.restart": "إعادة الجولة",

  // status
  "status.available": "متاح",
  "status.busy": "مشغول",
  "status.offline": "غير متصل",

  // notifications
  "notif.title": "الإشعارات",
  "notif.empty": "لا توجد إشعارات بعد",
  "notif.markAll": "تم القراءة",
  "notif.incoming": "مكالمة واردة...",
  "notif.missed": "مكالمة فائتة",
  "notif.message": "رسالة جديدة",
  "notif.joined": "انضم إلى المكالمة",

  // dashboard
  "dash.calls.title": "المكالمات الواردة والفائتة",
  "dash.calls.empty": "لا توجد مكالمات بعد",
  "dash.calls.openChat": "افتح المحادثة",
  "dash.calls.callBack": "اتصل من جديد",

  // common
  "common.accept": "قبول",
  "common.decline": "رفض",
  "common.copy": "نسخ",
  "common.copied": "تم النسخ!",
  "common.close": "إغلاق",
};

const en: Dict = {
  "app.name": "Jusoor",
  "app.tagline": "Bridging sign language and speech",

  "nav.home": "Home",
  "nav.dashboard": "Dashboard",
  "nav.call": "Call",
  "nav.test": "Test",
  "nav.about": "Help",
  "nav.login": "Login",
  "nav.register": "Register",
  "nav.logout": "Logout",
  "nav.menu": "Menu",
  "nav.language": "Language",
  "nav.tour": "Start tour",

  "home.title.1": "Communicate",
  "home.title.2": "Easily",
  "home.hero.tagline": "Toward communication without barriers",
  "home.subtitle": "Real-time sign language and speech translation — fully visual, no complexity",
  "home.cta.dashboard": "Go to Dashboard",
  "home.cta.login": "Login",
  "home.cta.register": "Create Account",
  "home.cta.guest": "Continue as Guest",
  "home.cta.more": "Learn more",
  "home.features.title": "What We Offer",
  "home.features.sign.title": "Sign to Text",
  "home.features.sign.desc": "AI detects your sign-language gestures from the camera and converts them instantly",
  "home.features.speech.title": "Speech to Text",
  "home.features.speech.desc": "Converts spoken audio into written text in real-time for two-way communication",
  "home.features.visual.title": "Visual Translation",
  "home.features.visual.desc": "Fully visual feedback with no reliance on sound — clear and accessible",
  "home.how.title": "How It Works",
  "home.how.1.title": "Open Camera",
  "home.how.1.desc": "Start a call and enable your camera",
  "home.how.2.title": "Sign or Speak",
  "home.how.2.desc": "The system detects gestures and speech automatically",
  "home.how.3.title": "See Translation",
  "home.how.3.desc": "Text appears instantly for both parties",
  "home.faq.title": "Frequently Asked Questions",
  "home.faq.q1": "How do I start a new call?",
  "home.faq.a1": "From the Dashboard pick a contact and tap the call button — the call page opens with camera and microphone ready.",
  "home.faq.q2": "Does sign-language translation work on mobile?",
  "home.faq.a2": "Yes — Jusoor runs on phone, tablet and desktop using your device camera directly in the browser.",
  "home.faq.q3": "Is the app suitable for deaf and mute users?",
  "home.faq.a3": "Jusoor is built specifically for deaf and mute users: fully visual UI, visual indicators, large type, and high-contrast modes.",
  "home.faq.q4": "How do I add a friend to my contacts?",
  "home.faq.a4": "On the Dashboard enter the user's email under Contacts and tap Add — you can also assign a custom nickname.",
  "home.faq.q5": "Do I need an account to try the app?",
  "home.faq.a5": "You can test sign and speech recognition as a guest, but calls and chats require an account.",

  "login.title": "Welcome Back",
  "login.subtitle": "Sign in to continue",
  "login.email": "Email",
  "login.password": "Password",
  "login.remember": "Remember Me",
  "login.forgot": "Forgot Password?",
  "login.submit": "Login",
  "login.no_account": "Don't have an account?",

  "register.title": "Create Account",
  "register.subtitle": "Join and start communicating",
  "register.username": "Username",
  "register.password_hint": "Password (min 6 characters)",
  "register.submit": "Register",
  "register.have_account": "Already have an account?",
  "register.type.title": "I am a...",
  "register.type.deaf": "Deaf / Mute user",
  "register.type.deaf_desc": "Focus on sign language",
  "register.type.regular": "Regular user",
  "register.type.regular_desc": "Focus on voice and text",

  "forgot.title": "Reset Password",
  "forgot.subtitle": "Enter your email to receive a reset link",
  "forgot.submit": "Send Reset Link",
  "forgot.sent.title": "Link Sent!",
  "forgot.sent.desc": "A password reset link has been sent to",
  "forgot.back": "Back to Login",

  "reset.title": "Set New Password",
  "reset.subtitle": "Enter the code sent to your email and choose a new password",
  "reset.code.placeholder": "● ● ● ● ● ●",
  "reset.password.placeholder": "New password",
  "reset.confirm.placeholder": "Confirm password",
  "reset.submit": "Confirm New Password",
  "reset.loading": "Confirming...",
  "reset.resend": "Didn't receive the code? → Resend",
  "reset.error.mismatch": "Passwords do not match",
  "reset.error.short": "Password must be at least 8 characters",
  "reset.error.invalid": "Invalid code, please try again",
  "reset.success.title": "Password changed successfully!",
  "reset.success.desc": "Redirecting you to the login page...",



  "about.title": "How to use Jusoor?",
  "about.subtitle": "A bridge between deaf and hearing users powered by AI",
  "about.steps.title": "How to use it",
  "about.steps.1": "Tap \"Start call\"",
  "about.steps.2": "Enable camera and mic",
  "about.steps.3": "Sign or speak",
  "about.steps.4": "Translation appears instantly!",
  "about.how.title": "How the system works",
  "about.how.sign.title": "Sign-language detection",
  "about.how.sign.desc": "Your camera detects hand movements with a smart algorithm that recognizes core signs like hello, thanks, yes, no, help.",
  "about.how.speech.title": "Speech to text",
  "about.how.speech.desc": "Web Speech converts spoken audio to text instantly and shows it alongside your sign translation in one unified bar.",
  "about.how.video.title": "Video calls",
  "about.how.video.desc": "Split-screen call view with live visual translation for both parties and a sign-language keyboard for quick typing.",
  "about.how.local.title": "Local processing",
  "about.how.local.desc": "All processing runs inside your browser — no data leaves the device, so your privacy stays fully protected.",
  "about.tour.cta": "Start the guided tour",

  "tour.s1.title": "Welcome to Jusoor",
  "tour.s1.body": "Let me show you around. It only takes a minute.",
  "tour.s2.title": "Dashboard",
  "tour.s2.body": "Start a call, join via link, or message any contact — all from here.",
  "tour.s3.title": "Contacts + status",
  "tour.s3.body": "Each person shows their category (hand icon = deaf, person icon = hearing) and a status dot: green = available, red = busy, grey = offline.",
  "tour.s4.title": "Notification bell",
  "tour.s4.body": "Messages, missed calls, and join events appear here — tap to jump straight to the right screen.",
  "tour.s5.title": "Chats",
  "tour.s5.body": "Every message shows its sign-language form above the text. Emojis pass through as-is.",
  "tour.s6.title": "Sign keyboard",
  "tour.s6.body": "Tap the keyboard icon inside a chat to open the sign keyboard — Arabic + English with the sign drawn above each key.",
  "tour.s7.title": "Video calls",
  "tour.s7.body": "During a call you see live bilingual captions for both parties in their original script, with sign glyphs above each word.",
  "tour.s8.title": "Test page",
  "tour.s8.body": "Practice with your camera and mic before joining a real call — translation works exactly like in a real call.",
  "tour.s9.title": "You're all set!",
  "tour.s9.body": "Replay this tour anytime from the menu or the Help page.",
  "tour.next": "Next",
  "tour.prev": "Back",
  "tour.skip": "Skip",
  "tour.done": "Get started",
  "tour.restart": "Replay tour",

  "status.available": "Available",
  "status.busy": "Busy",
  "status.offline": "Offline",

  "notif.title": "Notifications",
  "notif.empty": "No notifications yet",
  "notif.markAll": "Mark all read",
  "notif.incoming": "Incoming call…",
  "notif.missed": "Missed call",
  "notif.message": "New message",
  "notif.joined": "joined the call",

  "dash.calls.title": "Incoming & missed calls",
  "dash.calls.empty": "No calls yet",
  "dash.calls.openChat": "Open chat",
  "dash.calls.callBack": "Call back",

  "common.accept": "Accept",
  "common.decline": "Decline",
  "common.copy": "Copy",
  "common.copied": "Copied!",
  "common.close": "Close",
};

const dictionaries: Record<Lang, Dict> = { ar, en };

interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
  dir: "rtl" | "ltr";
}

const Ctx = createContext<I18nCtx | null>(null);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<Lang>(() => {
    const stored = (typeof window !== "undefined" && localStorage.getItem("echo_lang")) as Lang | null;
    return stored === "en" || stored === "ar" ? stored : "ar";
  });

  const dir: "rtl" | "ltr" = lang === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const setLang = useCallback((l: Lang) => {
    localStorage.setItem("echo_lang", l);
    setLangState(l);
  }, []);

  const t = useCallback((key: string) => dictionaries[lang][key] ?? dictionaries.en[key] ?? key, [lang]);

  return <Ctx.Provider value={{ lang, setLang, t, dir }}>{children}</Ctx.Provider>;
};

export function useT() {
  const ctx = useContext(Ctx);
  if (ctx) return ctx;
  const lang: Lang = (typeof window !== "undefined" && (localStorage.getItem("echo_lang") as Lang)) || "ar";
  const dir: "rtl" | "ltr" = lang === "ar" ? "rtl" : "ltr";
  return {
    lang,
    dir,
    setLang: (l: Lang) => { try { localStorage.setItem("echo_lang", l); } catch { /* noop */ } },
    t: (key: string) => dictionaries[lang]?.[key] ?? dictionaries.en[key] ?? key,
  };
}
