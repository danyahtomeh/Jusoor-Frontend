import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface Props { children: ReactNode }
interface State { hasError: boolean; error?: Error }

class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // eslint-disable-next-line no-console
    console.error("[Jusoor] Uncaught error:", error, info);
  }

  reset = () => {
    this.setState({ hasError: false, error: undefined });
    window.location.href = "/";
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div role="alert" className="min-h-dvh flex items-center justify-center p-6 bg-gradient-hero" dir="rtl">
        <div className="max-w-md w-full rounded-2xl border border-border bg-card p-6 shadow-lg text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-full bg-destructive/10 flex items-center justify-center">
            <AlertTriangle className="w-7 h-7 text-destructive" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold">حدث خطأ غير متوقع</h1>
          <p className="text-sm text-muted-foreground">
            نعتذر — صار خلل بسيط. اضغط الزر تحت لإعادة تشغيل التطبيق.
          </p>
          {this.state.error?.message && (
            <pre className="text-[10px] text-left text-muted-foreground/70 bg-muted rounded-lg p-2 overflow-auto max-h-24" dir="ltr">
              {this.state.error.message}
            </pre>
          )}
          <Button onClick={this.reset} className="w-full gap-2 h-11 rounded-xl">
            <RotateCcw className="w-4 h-4" /> إعادة التشغيل
          </Button>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
