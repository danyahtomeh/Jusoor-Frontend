import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogHeader } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Sparkles, LayoutDashboard, Users, Bell, MessageCircle, Hand, Video, FlaskConical, PartyPopper,
  ChevronLeft, ChevronRight,
} from "lucide-react";
import { useT } from "@/lib/i18n";

const KEY = "jusoor_onboarded_v2";
export const TOUR_EVENT = "jusoor:tour-restart";

/** Fire from anywhere to (re)start the tour. */
export const startTour = () => window.dispatchEvent(new Event(TOUR_EVENT));

interface Step { icon: React.ElementType; titleKey: string; bodyKey: string }

const STEPS: Step[] = [
  { icon: Sparkles,        titleKey: "tour.s1.title", bodyKey: "tour.s1.body" },
  { icon: LayoutDashboard, titleKey: "tour.s2.title", bodyKey: "tour.s2.body" },
  { icon: Users,           titleKey: "tour.s3.title", bodyKey: "tour.s3.body" },
  { icon: Bell,            titleKey: "tour.s4.title", bodyKey: "tour.s4.body" },
  { icon: MessageCircle,   titleKey: "tour.s5.title", bodyKey: "tour.s5.body" },
  { icon: Hand,            titleKey: "tour.s6.title", bodyKey: "tour.s6.body" },
  { icon: Video,           titleKey: "tour.s7.title", bodyKey: "tour.s7.body" },
  { icon: FlaskConical,    titleKey: "tour.s8.title", bodyKey: "tour.s8.body" },
  { icon: PartyPopper,     titleKey: "tour.s9.title", bodyKey: "tour.s9.body" },
];

const OnboardingTour = () => {
  const { t, lang } = useT();
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);

  useEffect(() => {
    try { if (!localStorage.getItem(KEY)) setOpen(true); } catch { /* noop */ }
    const onRestart = () => { setI(0); setOpen(true); };
    window.addEventListener(TOUR_EVENT, onRestart);
    return () => window.removeEventListener(TOUR_EVENT, onRestart);
  }, []);

  const finish = () => {
    try { localStorage.setItem(KEY, "1"); } catch { /* noop */ }
    setOpen(false);
    setI(0);
  };

  const step = STEPS[i];
  const Icon = step.icon;
  const isLast = i === STEPS.length - 1;
  const Prev = lang === "ar" ? ChevronRight : ChevronLeft;
  const Next = lang === "ar" ? ChevronLeft : ChevronRight;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && finish()}>
      <DialogContent dir={lang === "ar" ? "rtl" : "ltr"} className="max-w-md rounded-3xl">
        <DialogHeader className="items-center text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center glow-primary">
            <Icon className="w-8 h-8 text-primary-foreground" aria-hidden="true" />
          </div>
          <DialogTitle className="text-2xl">{t(step.titleKey)}</DialogTitle>
          <DialogDescription className="text-base leading-relaxed">{t(step.bodyKey)}</DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-center gap-1.5 py-2" role="tablist" aria-label="Progress">
          {STEPS.map((_, idx) => (
            <span
              key={idx}
              className={`h-2 rounded-full transition-all ${idx === i ? "w-8 bg-primary" : "w-2 bg-muted"}`}
              aria-current={idx === i}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-2">
          <Button variant="ghost" onClick={() => setI((v) => Math.max(0, v - 1))} disabled={i === 0} className="rounded-xl">
            <Prev className="w-4 h-4 me-1" /> {t("tour.prev")}
          </Button>
          <Button variant="ghost" onClick={finish} className="rounded-xl text-muted-foreground">
            {t("tour.skip")}
          </Button>
          {isLast ? (
            <Button onClick={finish} className="rounded-xl">{t("tour.done")}</Button>
          ) : (
            <Button onClick={() => setI((v) => Math.min(STEPS.length - 1, v + 1))} className="rounded-xl">
              {t("tour.next")} <Next className="w-4 h-4 ms-1" />
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OnboardingTour;
