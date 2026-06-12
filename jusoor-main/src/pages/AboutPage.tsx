import { Hand, Mic, Video, Cpu, PlayCircle, MousePointerClick, Camera, MessageSquare, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import SEO from "@/components/SEO";
import { startTour } from "@/components/OnboardingTour";

const AboutPage = () => {
  const { t, dir } = useT();

  const howToSteps = [
    { num: "1", text: t("about.steps.1"), Icon: MousePointerClick },
    { num: "2", text: t("about.steps.2"), Icon: Camera },
    { num: "3", text: t("about.steps.3"), Icon: Hand },
    { num: "4", text: t("about.steps.4"), Icon: MessageSquare },
  ];

  const techSteps = [
    { icon: Hand,  title: t("about.how.sign.title"),   description: t("about.how.sign.desc") },
    { icon: Mic,   title: t("about.how.speech.title"), description: t("about.how.speech.desc") },
    { icon: Video, title: t("about.how.video.title"),  description: t("about.how.video.desc") },
    { icon: Cpu,   title: t("about.how.local.title"),  description: t("about.how.local.desc") },
  ];

  return (
    <div className="min-h-dvh pt-16" dir={dir}>
      <SEO
        title="عن جسور — كيف تعمل منصة ترجمة لغة الإشارة"
        description="تعرّف على كيفية عمل جسور: ترجمة لغة الإشارة والكلام لحظياً عبر مكالمات فيديو ذكية تربط بين الصم والسامعين."
        path="/about"
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-12 sm:space-y-16">
        <div className="space-y-4 text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center"><HelpCircle className="w-8 h-8" /></div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground">{t("about.title")}</h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">{t("about.subtitle")}</p>
          <div className="pt-2">
            <Button onClick={startTour} size="lg" className="rounded-2xl gap-2 h-12 sm:h-14">
              <PlayCircle className="w-5 h-5" />
              {t("about.tour.cta")}
            </Button>
          </div>
        </div>

        <div className="p-6 sm:p-8 rounded-2xl bg-card border border-border shadow-sm space-y-6">
          <h2 className="text-xl font-bold text-foreground">{t("about.steps.title")}</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {howToSteps.map((step) => (
              <div key={step.num} className="text-center p-4 rounded-xl bg-secondary space-y-3 border border-border">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center"><step.Icon className="w-6 h-6" /></div>
                <div className="w-9 h-9 mx-auto rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                  {step.num}
                </div>
                <p className="text-xs sm:text-sm font-bold text-foreground">{step.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-foreground text-center">{t("about.how.title")}</h2>
          {techSteps.map((step, i) => (
            <div key={step.title} className="flex gap-4 sm:gap-6 animate-fade-in" style={{ animationDelay: `${i * 100}ms` }}>
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                  <step.icon className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                </div>
                {i < techSteps.length - 1 && <div className="w-px flex-1 bg-border mt-3" />}
              </div>
              <div className="pb-6 sm:pb-8">
                <h3 className="text-lg sm:text-xl font-bold text-foreground mb-1.5">{step.title}</h3>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
