import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Navbar from "@/components/Navbar";
import AuthGuard from "@/components/AuthGuard";
import ErrorBoundary from "@/components/ErrorBoundary";
import OnboardingTour from "@/components/OnboardingTour";
import NotificationToasts from "@/components/NotificationToasts";
import IncomingCallModal from "@/components/IncomingCallModal";
import { LanguageProvider } from "@/lib/i18n";
import { startHeartbeat, stopHeartbeat } from "@/lib/presence";
import Index from "./pages/Index.tsx";
import CallPage from "./pages/CallPage.tsx";
import TestPage from "./pages/TestPage.tsx";
import AboutPage from "./pages/AboutPage.tsx";
import LoginPage from "./pages/LoginPage.tsx";
import RegisterPage from "./pages/RegisterPage.tsx";
import ForgotPasswordPage from "./pages/ForgotPasswordPage.tsx";
import DashboardPage from "./pages/DashboardPage.tsx";
import ChatHistoryPage from "./pages/ChatHistoryPage.tsx";
import ChatPage from "./pages/ChatPage.tsx";
import NotFound from "./pages/NotFound.tsx";
import ResetPasswordPage from "./pages/ResetPasswordPage";


const queryClient = new QueryClient();

const A11yApplier = () => {
  useEffect(() => {
    try {
      const a11y = JSON.parse(localStorage.getItem("echo_a11y") || "{}");
      if (a11y.fontScale) document.documentElement.style.setProperty("--a11y-scale", String(a11y.fontScale));
      document.documentElement.classList.toggle("high-contrast", !!a11y.highContrast);
      document.documentElement.classList.toggle("colorblind", !!a11y.colorblind);
    } catch { /* noop */ }
  }, []);
  return null;
};

const PresenceLifecycle = () => {
  useEffect(() => {
    const isLoggedIn = localStorage.getItem("echo_logged_in") === "true";
    if (isLoggedIn) startHeartbeat();
    return () => stopHeartbeat();
  }, []);
  return null;
};

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <A11yApplier />
            <PresenceLifecycle />
            <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:right-2 focus:z-[100] focus:bg-primary focus:text-primary-foreground focus:px-4 focus:py-2 focus:rounded-lg">
              تخطي إلى المحتوى / Skip to content
            </a>
            <Navbar />
            <main id="main">
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />

                <Route path="/dashboard" element={<AuthGuard><DashboardPage /></AuthGuard>} />
                <Route path="/history/:contactName" element={<AuthGuard><ChatHistoryPage /></AuthGuard>} />
                <Route path="/chat/:contactId" element={<AuthGuard><ChatPage /></AuthGuard>} />
                <Route path="/call" element={<AuthGuard><CallPage /></AuthGuard>} />
                <Route path="/call/:roomId" element={<AuthGuard><CallPage /></AuthGuard>} />
                <Route path="/test" element={<TestPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <OnboardingTour />
            <NotificationToasts />
            <IncomingCallModal />
          </BrowserRouter>
        </TooltipProvider>
      </LanguageProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
