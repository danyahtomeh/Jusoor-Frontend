import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Lock, Eye, EyeOff, UserPlus, Check, Hand, ShieldCheck, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useT } from "@/lib/i18n";
import SEO from "@/components/SEO";
import logo from "@/assets/jusoor-logo.png.asset.json" ;

type UserType = "deaf" | "regular";
type Step = "form" | "verify";

const RegisterPage = () => {
  const { t, lang } = useT();
  const ar = lang === "ar";
  const [step, setStep] = useState<Step>("form");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [userType, setUserType] = useState<UserType>("regular");
  const [sentCode, setSentCode] = useState<string>("");
  const [enteredCode, setEnteredCode] = useState("");
  const navigate = useNavigate();

  // Step 1: validate form and "send" a 6-digit code to the email (front-end only simulation).
  const handleRequestCode = () => {
    if (!username.trim() || !email.trim() || !password.trim()) {
      toast.error(ar ? "يرجى تعبئة جميع الحقول" : "Please fill in all fields");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error(ar ? "صيغة الإيميل غير صحيحة" : "Invalid email format");
      return;
    }
    if (password.length < 6) {
      toast.error(ar ? "كلمة المرور 6 أحرف على الأقل" : "Password must be at least 6 characters");
      return;
    }
    const users = JSON.parse(localStorage.getItem("echo_users") || "[]");
    if (users.some((u: any) => u.email === email)) {
      toast.error(ar ? "هذا الإيميل مسجّل مسبقاً" : "Email already registered");
      return;
    }
    // Fixed code for the front-end demo — real codes are issued by the backend.
    const code = "123456";
    setSentCode(code);
    setEnteredCode("");
    setStep("verify");
    toast.success(
      ar ? `تم إرسال رمز التحقق إلى ${email}` : `Verification code sent to ${email}`,
      { description: ar ? `رمز التجربة: ${code}` : `Demo code: ${code}`, duration: 10000 }
    );
  };

  // Step 2: confirm the code and finalize account creation.
  const handleVerify = () => {
    if (enteredCode.trim() !== sentCode) {
      toast.error(ar ? "رمز التحقق غير صحيح" : "Incorrect verification code");
      return;
    }
    const users = JSON.parse(localStorage.getItem("echo_users") || "[]");
    const profile = { username: username.trim(), email, password, userType, emailVerified: true };
    users.push(profile);
    localStorage.setItem("echo_users", JSON.stringify(users));
    const dir = JSON.parse(localStorage.getItem("echo_users_directory") || "[]");
    if (!dir.some((u: any) => u.email === email)) {
      dir.push({ userId: crypto.randomUUID(), username: profile.username, email, userType });
      localStorage.setItem("echo_users_directory", JSON.stringify(dir));
    }
    localStorage.setItem("echo_username", username.trim());
    localStorage.setItem("echo_logged_in", "true");
    localStorage.setItem("echo_user_profile", JSON.stringify({ username: profile.username, email, userType, emailVerified: true }));
    toast.success(ar ? "تم التحقق من الإيميل ✓" : "Email verified ✓");
    navigate("/dashboard");
  };

  const handleResend = () => {
    const code = "123456";
    setSentCode(code);
    toast.success(
      ar ? `أُعيد إرسال الرمز إلى ${email}` : `Code re-sent to ${email}`,
      { description: ar ? `رمز التجربة: ${code}` : `Demo code: ${code}`, duration: 10000 }
    );
  };

  const typeOptions: { value: UserType; Icon: typeof User; label: string; desc: string }[] = [
    { value: "deaf", Icon: Hand, label: t("register.type.deaf"), desc: t("register.type.deaf_desc") },
    { value: "regular", Icon: User, label: t("register.type.regular"), desc: t("register.type.regular_desc") },
  ];

  return (
    <main className="min-h-dvh flex items-center justify-center bg-gradient-hero px-4 pt-20 pb-10">
      <SEO
        title="إنشاء حساب — جسور"
        description="أنشئ حساباً جديداً على جسور وابدأ التواصل الفوري بلغة الإشارة والكلام مع الصم والسامعين."
        path="/register"
      />
      <div className="w-full max-w-md space-y-6 text-center bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex justify-center">
          <img src={logo.url} alt={`${t("app.name")} — شعار منصة جسور`} className="h-16 sm:h-20 w-auto" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">{t("register.title")}</h1>
          <p className="text-muted-foreground text-base sm:text-lg">{t("register.subtitle")}</p>
        </div>

        {step === "form" ? (
          <>
            {/* User type selector */}
            <div className="space-y-3 text-start">
              <p className="text-sm font-bold text-foreground">{t("register.type.title")}</p>
              <div className="grid grid-cols-2 gap-3">
                {typeOptions.map((opt) => {
                  const active = userType === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setUserType(opt.value)}
                      className={`relative p-4 rounded-2xl border-2 transition-all text-start ${
                        active
                          ? "border-primary bg-gradient-soft shadow-sm"
                          : "border-border bg-card hover:border-primary/40"
                      }`}
                      aria-pressed={active}
                    >
                      {active && (
                        <div className="absolute top-2 end-2 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                          <Check className="w-4 h-4" />
                        </div>
                      )}
                      <div className={`w-12 h-12 mb-2 rounded-2xl flex items-center justify-center ${active ? "bg-gradient-primary text-primary-foreground" : "bg-primary/10 text-primary"}`}><opt.Icon className="w-6 h-6" /></div>
                      <div className="text-sm font-bold text-foreground leading-tight">{opt.label}</div>
                      <div className="text-xs text-muted-foreground mt-1 leading-snug">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4 text-start">
              <div className="relative">
                <User className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  id="register-username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={t("register.username")}
                  aria-label={t("register.username")}
                  autoComplete="username"
                  className="h-14 ps-12 text-base sm:text-lg rounded-2xl"
                />
              </div>
              <div className="relative">
                <Mail className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  id="register-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("login.email")}
                  aria-label={t("login.email")}
                  autoComplete="email"
                  className="h-14 ps-12 text-base sm:text-lg rounded-2xl"
                />
              </div>
              <div className="relative">
                <Lock className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleRequestCode()}
                  placeholder={t("register.password_hint")}
                  aria-label={t("register.password_hint")}
                  autoComplete="new-password"
                  className="h-14 ps-12 pe-12 text-base sm:text-lg rounded-2xl"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute end-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              <Button
                onClick={handleRequestCode}
                disabled={!username.trim() || !email.trim() || !password.trim()}
                size="lg"
                className="w-full h-14 text-base sm:text-lg rounded-2xl gap-2 bg-gradient-primary"
              >
                <UserPlus className="w-5 h-5" />
                {t("register.submit")}
              </Button>
            </div>
          </>
        ) : (
          /* Email verification step */
          <div className="space-y-5 text-start animate-fade-in">
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-foreground">
                  {ar ? "تحقّق من بريدك الإلكتروني" : "Verify your email"}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {ar ? `أدخل الرمز المؤلّف من 6 أرقام الذي أرسلناه إلى ${email}` : `Enter the 6-digit code we sent to ${email}`}
                </p>
              </div>
            </div>

            <Input
              id="verify-code"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              value={enteredCode}
              onChange={(e) => setEnteredCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              onKeyDown={(e) => e.key === "Enter" && handleVerify()}
              placeholder="••••••"
              aria-label={ar ? "رمز التحقق" : "Verification code"}
              className="h-16 text-center text-3xl tracking-[0.5em] font-mono rounded-2xl"
              dir="ltr"
              autoFocus
            />

            <Button
              onClick={handleVerify}
              disabled={enteredCode.length !== 6}
              size="lg"
              className="w-full h-14 text-base sm:text-lg rounded-2xl gap-2 bg-gradient-primary"
            >
              <ShieldCheck className="w-5 h-5" />
              {ar ? "تأكيد وإكمال التسجيل" : "Verify & finish sign-up"}
            </Button>

            <div className="flex items-center justify-between gap-2 text-sm">
              <button type="button" onClick={() => setStep("form")} className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
                <ArrowLeft className="w-4 h-4" />
                {ar ? "تعديل البيانات" : "Edit details"}
              </button>
              <button type="button" onClick={handleResend} className="text-primary font-bold hover:underline">
                {ar ? "إعادة إرسال الرمز" : "Resend code"}
              </button>
            </div>
          </div>
        )}

        <p className="text-sm text-muted-foreground">
          {t("register.have_account")}{" "}
          <Link to="/login" className="text-primary font-bold hover:underline">
            {t("login.submit")}
          </Link>
        </p>
      </div>
    </main>
  );
};

export default RegisterPage;
