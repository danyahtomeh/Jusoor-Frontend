import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Lock, Eye, EyeOff, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/lib/i18n";
import logo from "@/assets/jusoor-logo.png.asset.json";

const ResetPasswordPage = () => {
  const { t } = useT();
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const redirectRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (redirectRef.current) window.clearTimeout(redirectRef.current);
  }, []);

  const handleSubmit = async () => {
    setError("");
    if (password.length < 8) {
      setError(t("reset.error.short"));
      return;
    }
    if (password !== confirm) {
      setError(t("reset.error.mismatch"));
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, password }),
      });
      if (res.ok) {
        setSuccess(true);
        redirectRef.current = window.setTimeout(() => navigate("/login"), 3000);
      } else {
        let msg = t("reset.error.invalid");
        try {
          const data = await res.json();
          if (data?.message) msg = data.message;
        } catch { /* noop */ }
        setError(msg);
      }
    } catch {
      setError(t("reset.error.invalid"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-dvh flex items-center justify-center bg-gradient-hero px-4 pt-20 pb-10">
      <div className="w-full max-w-md space-y-6 text-center bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex justify-center">
          <img src={logo.url} alt={t("app.name")} className="h-16 sm:h-20 w-auto" />
        </div>

        {success ? (
          <div className="space-y-6 animate-fade-in">
            <div className="flex justify-center">
              <CheckCircle className="w-16 h-16 text-primary" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">{t("reset.success.title")}</h1>
            <p className="text-muted-foreground text-base sm:text-lg">{t("reset.success.desc")}</p>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground">{t("reset.title")}</h1>
              <p className="text-muted-foreground text-base sm:text-lg">{t("reset.subtitle")}</p>
            </div>

            <div className="space-y-4 text-start">
              <Input
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder={t("reset.code.placeholder")}
                className="h-16 text-center text-2xl sm:text-3xl font-bold tracking-[0.6em] rounded-2xl"
                autoFocus
              />

              <div className="relative">
                <Lock className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("reset.password.placeholder")}
                  className="h-14 ps-12 pe-12 text-base sm:text-lg rounded-2xl"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  className="absolute end-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="toggle password"
                >
                  {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              <div className="relative">
                <Lock className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type={showConfirm ? "text" : "password"}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                  placeholder={t("reset.confirm.placeholder")}
                  className="h-14 ps-12 pe-12 text-base sm:text-lg rounded-2xl"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((s) => !s)}
                  className="absolute end-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="toggle confirm password"
                >
                  {showConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 rounded-2xl border border-destructive/30 bg-destructive/10 text-destructive text-sm text-start animate-fade-in">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <Button
                onClick={handleSubmit}
                disabled={loading || !code || !password || !confirm}
                size="lg"
                className="w-full h-14 text-base sm:text-lg rounded-2xl bg-gradient-primary"
              >
                {loading ? (
                  <><Loader2 className="w-5 h-5 animate-spin" />{t("reset.loading")}</>
                ) : (
                  t("reset.submit")
                )}
              </Button>
            </div>

            <Link to="/forgot-password" className="text-sm text-primary hover:underline inline-block">
              {t("reset.resend")}
            </Link>
          </>
        )}
      </div>
    </main>
  );
};

export default ResetPasswordPage;
