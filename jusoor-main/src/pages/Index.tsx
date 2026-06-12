import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Hand, Mic, Eye, LogIn, UserPlus, ArrowRight, Video, MessageSquare } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useT } from "@/lib/i18n";
import SEO from "@/components/SEO";
import logo from "@/assets/jusoor-logo.png.asset.json";
import heroPhones from "@/assets/hero-phones.png.asset.json";

const HomePage = () => {
  const { t } = useT();
  const isLoggedIn = localStorage.getItem("echo_logged_in") === "true";

  const features = [
    { icon: Hand, title: t("home.features.sign.title"), desc: t("home.features.sign.desc") },
    { icon: Mic, title: t("home.features.speech.title"), desc: t("home.features.speech.desc") },
    { icon: Eye, title: t("home.features.visual.title"), desc: t("home.features.visual.desc") },
  ];

  const steps = [
    { num: "1", icon: Video, title: t("home.how.1.title"), desc: t("home.how.1.desc") },
    { num: "2", icon: Hand, title: t("home.how.2.title"), desc: t("home.how.2.desc") },
    { num: "3", icon: MessageSquare, title: t("home.how.3.title"), desc: t("home.how.3.desc") },
  ];

  const faqs = [
    { q: t("home.faq.q1"), a: t("home.faq.a1") },
    { q: t("home.faq.q2"), a: t("home.faq.a2") },
    { q: t("home.faq.q3"), a: t("home.faq.a3") },
    { q: t("home.faq.q4"), a: t("home.faq.a4") },
    { q: t("home.faq.q5"), a: t("home.faq.a5") },
  ];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <main className="min-h-dvh pt-16">
      <SEO
        title="Jusoor — جسور للتواصل بلغة الإشارة"
        description="منصة جسور لترجمة لغة الإشارة والكلام في الوقت الفعلي بين الصم والسامعين عبر مكالمات فيديو ذكية."
        path="/"
        jsonLd={faqJsonLd}
      />
      {/* Hero */}
      <section className="relative px-4 sm:px-6 py-12 sm:py-16 lg:py-20 bg-gradient-hero overflow-hidden">
        {/* Diagonal stripes background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: "repeating-linear-gradient(135deg, hsl(var(--primary)) 0 2px, transparent 2px 28px)",
          }}
        />

        <div className="relative max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 items-center">
          {/* Image side (above text on mobile, left on desktop) */}
          <div className="order-1 lg:order-2 flex justify-center animate-fade-in">
            <img
              src={heroPhones.url}
              alt="هاتفان يعرضان تطبيق جسور لترجمة لغة الإشارة والكلام في مكالمة مباشرة"
              width={1024}
              height={1024}
              fetchPriority="high"
              decoding="async"
              className="w-full max-w-[18rem] sm:max-w-md lg:max-w-2xl h-auto"
            />
          </div>

          {/* Text side (right in RTL) */}
          <div className="order-2 lg:order-1 text-center lg:text-start space-y-4 sm:space-y-6 lg:space-y-8 animate-slide-up">
            <h1 className="font-extrabold leading-none text-primary text-6xl sm:text-7xl lg:text-9xl">
              {t("app.name")}
            </h1>

            <p className="text-base sm:text-xl lg:text-3xl font-extrabold text-accent">{t("home.hero.tagline")}</p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 sm:gap-4 pt-2 sm:pt-4">
              {isLoggedIn ? (
                <Button
                  size="lg"
                  asChild
                  className="h-12 sm:h-14 text-sm sm:text-lg rounded-full gap-2 px-6 sm:px-8 bg-accent hover:bg-accent/90 text-accent-foreground"
                >
                  <Link to="/dashboard">
                    {t("home.cta.dashboard")}
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </Button>
              ) : (
                <>
                  <Button
                    size="lg"
                    asChild
                    className="h-12 sm:h-14 text-sm sm:text-lg rounded-full gap-2 px-6 sm:px-8 bg-accent hover:bg-accent/90 text-accent-foreground"
                  >
                    <Link to="/about">{t("home.cta.more")}</Link>
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    asChild
                    className="h-12 sm:h-14 text-sm sm:text-lg rounded-full gap-2 px-6 border-primary/40 text-primary hover:bg-primary/10"
                  >
                    <Link to="/login">
                      <LogIn className="w-5 h-5" />
                      {t("home.cta.login")}
                    </Link>
                  </Button>
                </>
              )}
            </div>

            {!isLoggedIn && (
              <div>
                <Button variant="ghost" asChild className="text-muted-foreground hover:text-foreground">
                  <Link to="/test">{t("home.cta.guest")} →</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-4 sm:px-6 py-12 sm:py-16 bg-secondary/40">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-foreground mb-8 sm:mb-12">
            {t("home.features.title")}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {features.map((f, i) => (
              <div
                key={f.title}
                className="p-6 rounded-2xl bg-card border border-border text-center space-y-4 shadow-sm hover:shadow-md transition-shadow animate-fade-in"
                style={{ animationDelay: `${i * 120}ms` }}
              >
                <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-soft border border-primary/15 flex items-center justify-center text-primary">
                  <f.icon className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-foreground">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-4 sm:px-6 py-12 sm:py-16">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-foreground mb-8 sm:mb-12">
            {t("home.how.title")}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {steps.map((s, i) => (
              <div
                key={s.num}
                className="p-6 rounded-2xl bg-card border border-border text-center space-y-4 shadow-sm animate-fade-in"
                style={{ animationDelay: `${i * 120}ms` }}
              >
                <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                  <s.icon className="w-7 h-7" />
                </div>
                <div className="w-10 h-10 mx-auto rounded-full bg-gradient-primary text-primary-foreground flex items-center justify-center text-base font-bold">
                  {s.num}
                </div>
                <h3 className="text-lg font-bold text-foreground">{s.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-4 sm:px-6 py-12 sm:py-16 bg-secondary/40">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-foreground mb-8 sm:mb-12">
            {t("home.faq.title")}
          </h2>
          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((f, i) => (
              <AccordionItem
                key={i}
                value={`q${i}`}
                className="bg-card border border-border rounded-2xl px-4 sm:px-6 shadow-sm"
              >
                <AccordionTrigger className="text-start text-base sm:text-lg font-bold hover:no-underline py-5">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm sm:text-base text-muted-foreground leading-relaxed pb-5">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </main>
  );
};

export default HomePage;
