import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Video, FlaskConical, HelpCircle, LogIn, LayoutDashboard, UserPlus, LogOut, Menu, Home, Globe, PlayCircle } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { useT, type Lang } from "@/lib/i18n";
import { clearMyPresence } from "@/lib/presence";
import NotificationBell from "@/components/NotificationBell";
import { startTour } from "@/components/OnboardingTour";
import logo from "@/assets/jusoor-logo.png.asset.json" 

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, lang, setLang } = useT();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isLoggedIn = localStorage.getItem("echo_logged_in") === "true";

  const handleLogout = () => {
    clearMyPresence();
    localStorage.removeItem("echo_logged_in");
    localStorage.removeItem("echo_username");
    localStorage.removeItem("echo_remember");
    setMobileOpen(false);
    navigate("/login");
  };

  const navItems = isLoggedIn
    ? [
        { path: "/", label: t("nav.home"), icon: Home },
        { path: "/dashboard", label: t("nav.dashboard"), icon: LayoutDashboard },
        // Direct "/call" entry removed — calls always start from a contact in the dashboard.
        { path: "/test", label: t("nav.test"), icon: FlaskConical },
        { path: "/about", label: t("nav.about"), icon: HelpCircle },
      ]
    : [
        { path: "/", label: t("nav.home"), icon: Home },
        { path: "/login", label: t("nav.login"), icon: LogIn },
        { path: "/register", label: t("nav.register"), icon: UserPlus },
        { path: "/test", label: t("nav.test"), icon: FlaskConical },
        { path: "/about", label: t("nav.about"), icon: HelpCircle },
      ];

  const LangSwitch = ({ className = "" }: { className?: string }) => (
    <div className={`inline-flex items-center rounded-xl bg-secondary p-1 ${className}`}>
      {(["ar", "en"] as Lang[]).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
            lang === l ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          }`}
          aria-label={l === "ar" ? "العربية" : "English"}
        >
          {l === "ar" ? "AR" : "EN"}
        </button>
      ))}
    </div>
  );

  return (
    <nav className="fixed top-0 inset-x-0 z-50 bg-card/90 backdrop-blur-xl border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        <Link to="/" className="flex items-center gap-2 group min-w-0" aria-label={`${t("app.name")} — ${t("nav.home")}`}>
          <img src={logo.url} alt={`${t("app.name")} — شعار منصة جسور`} className="h-12 sm:h-14 w-auto object-contain" />
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {navItems.map(({ path, label, icon: Icon }) => {
            const isActive = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className={`flex items-center gap-2 px-3 lg:px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
                  isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </Link>
            );
          })}
          <button
            onClick={startTour}
            className="flex items-center gap-2 px-3 lg:px-4 py-2 rounded-xl text-sm font-bold text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            aria-label={t("nav.tour")}
          >
            <PlayCircle className="w-4 h-4" />
            <span className="hidden lg:inline">{t("nav.tour")}</span>
          </button>
          {isLoggedIn && (
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 lg:px-4 py-2 rounded-xl text-sm font-bold text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              aria-label={t("nav.logout")}
            >
              <LogOut className="w-4 h-4" />
              <span>{t("nav.logout")}</span>
            </button>
          )}
          {isLoggedIn && <NotificationBell />}
          <LangSwitch className="ms-2" />
        </div>

        {/* Mobile */}
        <div className="flex md:hidden items-center gap-1.5">
          {isLoggedIn && <NotificationBell />}
          <LangSwitch />
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              className="h-11 w-11 inline-flex items-center justify-center rounded-xl bg-secondary text-foreground hover:bg-muted transition-colors"
              aria-label={t("nav.menu")}
            >
              <Menu className="w-6 h-6" />
            </SheetTrigger>
            <SheetContent side={lang === "ar" ? "right" : "left"} className="w-[85vw] max-w-sm p-0">
              <div className="flex items-center gap-3 p-5 border-b border-border">
                <img src={logo.url} alt={`${t("app.name")} — شعار منصة جسور`} className="h-12 w-auto" />
                <SheetTitle className="sr-only">{t("nav.menu")}</SheetTitle>
              </div>
              <div className="p-4 space-y-1">
                {navItems.map(({ path, label, icon: Icon }) => {
                  const isActive = location.pathname === path;
                  return (
                    <Link
                      key={path}
                      to={path}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-base font-bold transition-colors ${
                        isActive ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-secondary"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{label}</span>
                    </Link>
                  );
                })}
                <button
                  onClick={() => { setMobileOpen(false); startTour(); }}
                  className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-base font-bold text-foreground hover:bg-secondary transition-colors"
                >
                  <PlayCircle className="w-5 h-5" />
                  <span>{t("nav.tour")}</span>
                </button>
                {isLoggedIn && (
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-base font-bold text-destructive hover:bg-destructive/10 transition-colors"
                  >
                    <LogOut className="w-5 h-5" />
                    <span>{t("nav.logout")}</span>
                  </button>
                )}
              </div>
              <div className="p-4 border-t border-border mt-2">
                <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground mb-2">
                  <Globe className="w-4 h-4" />
                  {t("nav.language")}
                </div>
                <LangSwitch />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
