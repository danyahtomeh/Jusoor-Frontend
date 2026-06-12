import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { useT } from "@/lib/i18n";
import SEO from "@/components/SEO";
import logo from "@/assets/jusoor-logo.png.asset.json" ;

const LoginPage = () => {
  const { t } = useT();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const navigate = useNavigate();

  const handleLogin = () => {
    if (!email.trim() || !password.trim()) {
      toast.error(t("login.email") + " / " + t("login.password"));
      return;
    }
    const users = JSON.parse(localStorage.getItem("echo_users") || "[]");
    const user = users.find((u: any) => u.email === email && u.password === password);
    if (!user) {
      toast.error("Invalid email or password");
      return;
    }
    localStorage.setItem("echo_username", user.username);
    localStorage.setItem("echo_logged_in", "true");
    if (user.userType) {
      localStorage.setItem("echo_user_profile", JSON.stringify({ username: user.username, email: user.email, userType: user.userType }));
    }
    if (remember) localStorage.setItem("echo_remember", "true");
    toast.success(`👋 ${user.username}`);
    navigate("/dashboard");
  };

  return (
    <main className="min-h-dvh flex items-center justify-center bg-gradient-hero px-4 pt-20 pb-10">
      <SEO
        title="تسجيل الدخول — جسور"
        description="سجّل دخولك إلى حسابك على منصة جسور لبدء مكالمات الترجمة الفورية بلغة الإشارة."
        path="/login"
      />
      <div className="w-full max-w-md space-y-7 text-center bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex justify-center">
          <img src={logo.url} alt={`${t("app.name")} — شعار منصة جسور`} className="h-16 sm:h-20 w-auto" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">{t("login.title")}</h1>
          <p className="text-muted-foreground text-base sm:text-lg">{t("login.subtitle")}</p>
        </div>

        <div className="space-y-4 text-start">
          <div className="relative">
            <Mail className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("login.email")}
              aria-label={t("login.email")}
              autoComplete="email"
              className="h-14 ps-12 text-base sm:text-lg rounded-2xl"
              autoFocus
            />
          </div>

          <div className="relative">
            <Lock className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              placeholder={t("login.password")}
              aria-label={t("login.password")}
              autoComplete="current-password"
              className="h-14 ps-12 pe-12 text-base sm:text-lg rounded-2xl"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute end-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <Checkbox id="remember" checked={remember} onCheckedChange={(v) => setRemember(v === true)} />
              <label htmlFor="remember" className="text-sm text-muted-foreground cursor-pointer">
                {t("login.remember")}
              </label>
            </div>
            <Link to="/forgot-password" className="text-sm text-primary hover:underline">
              {t("login.forgot")}
            </Link>
          </div>

          <Button
            onClick={handleLogin}
            disabled={!email.trim() || !password.trim()}
            size="lg"
            className="w-full h-14 text-base sm:text-lg rounded-2xl gap-2 bg-gradient-primary"
          >
            <LogIn className="w-5 h-5" />
            {t("login.submit")}
          </Button>
        </div>

        <p className="text-sm text-muted-foreground">
          {t("login.no_account")}{" "}
          <Link to="/register" className="text-primary font-bold hover:underline">
            {t("register.title")}
          </Link>
        </p>
      </div>
    </main>
  );
};

export default LoginPage;
