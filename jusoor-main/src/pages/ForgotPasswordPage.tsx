import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/lib/i18n";
import logo from "@/assets/jusoor-logo.png.asset.json";

const ForgotPasswordPage = () => {
  const { t } = useT();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");

  const handleSend = () => {
    if (!email.trim()) return;
    navigate(`/reset-password?email=${encodeURIComponent(email)}`);
  };

  return (
    <main className="min-h-dvh flex items-center justify-center bg-gradient-hero px-4 pt-20 pb-10">
      <div className="w-full max-w-md space-y-6 text-center bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex justify-center">
          <img src={logo.url} alt={t("app.name")} className="h-16 sm:h-20 w-auto" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">{t("forgot.title")}</h1>
          <p className="text-muted-foreground text-base sm:text-lg">{t("forgot.subtitle")}</p>
        </div>

        <div className="space-y-4 text-start">
          <div className="relative">
            <Mail className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder={t("login.email")}
              className="h-14 ps-12 text-base sm:text-lg rounded-2xl"
              autoFocus
            />
          </div>
          <Button onClick={handleSend} disabled={!email.trim()} size="lg" className="w-full h-14 text-base sm:text-lg rounded-2xl bg-gradient-primary">
            {t("forgot.submit")}
          </Button>
        </div>

        <Link to="/login" className="text-sm text-primary hover:underline inline-flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" />
          {t("forgot.back")}
        </Link>
      </div>
    </main>
  );
};

export default ForgotPasswordPage;
