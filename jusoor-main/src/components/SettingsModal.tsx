import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { LogOut, User, Eye, Type } from "lucide-react";
import { useT } from "@/lib/i18n";
import { toast } from "sonner";

interface SettingsModalProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onLogout: () => void;
  onUsernameChange?: (name: string) => void;
}

interface A11y {
  fontScale: number;
  highContrast: boolean;
  colorblind: boolean;
}

const loadA11y = (): A11y => {
  try {
    const raw = localStorage.getItem("echo_a11y");
    if (raw) return { fontScale: 1, highContrast: false, colorblind: false, ...JSON.parse(raw) };
  } catch { /* noop */ }
  return { fontScale: 1, highContrast: false, colorblind: false };
};

const applyA11y = (a: A11y) => {
  document.documentElement.style.setProperty("--a11y-scale", String(a.fontScale));
  document.documentElement.classList.toggle("high-contrast", a.highContrast);
  document.documentElement.classList.toggle("colorblind", a.colorblind);
};

const SettingsModal = ({ open, onOpenChange, onLogout, onUsernameChange }: SettingsModalProps) => {
  const { t, lang } = useT();
  const [username, setUsername] = useState(localStorage.getItem("echo_username") || "");
  const [a11y, setA11y] = useState<A11y>(loadA11y);

  useEffect(() => {
    if (open) {
      setUsername(localStorage.getItem("echo_username") || "");
      setA11y(loadA11y());
    }
  }, [open]);

  const saveProfile = () => {
    const u = username.trim();
    if (u) {
      localStorage.setItem("echo_username", u);
      onUsernameChange?.(u);
    }
    toast.success(lang === "ar" ? "تم حفظ الملف" : "Profile saved");
  };

  const updateA11y = (next: Partial<A11y>) => {
    const merged = { ...a11y, ...next };
    setA11y(merged);
    localStorage.setItem("echo_a11y", JSON.stringify(merged));
    applyA11y(merged);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle>{lang === "ar" ? "الإعدادات" : "Settings"}</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="profile" className="w-full">
          <TabsList className="grid w-full grid-cols-3 rounded-xl">
            <TabsTrigger value="profile" className="rounded-lg gap-1"><User className="w-3.5 h-3.5" />{lang === "ar" ? "الملف" : "Profile"}</TabsTrigger>
            <TabsTrigger value="display" className="rounded-lg gap-1"><Eye className="w-3.5 h-3.5" />{lang === "ar" ? "العرض" : "Display"}</TabsTrigger>
            <TabsTrigger value="text" className="rounded-lg gap-1"><Type className="w-3.5 h-3.5" />{lang === "ar" ? "الخط" : "Text"}</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-3 pt-4">
            <div className="space-y-1.5">
              <Label>{lang === "ar" ? "اسم المستخدم" : "Username"}</Label>
              <Input value={username} onChange={(e) => setUsername(e.target.value)} className="rounded-xl h-11" />
            </div>
            <Button onClick={saveProfile} className="w-full rounded-xl">{lang === "ar" ? "حفظ" : "Save"}</Button>
          </TabsContent>

          <TabsContent value="display" className="space-y-4 pt-4">
            <div className="flex items-center justify-between p-3 rounded-xl bg-secondary/50">
              <div>
                <p className="font-bold text-sm">{lang === "ar" ? "تباين عالي" : "High contrast"}</p>
                <p className="text-xs text-muted-foreground">{lang === "ar" ? "لضعف البصر" : "For low vision"}</p>
              </div>
              <Switch checked={a11y.highContrast} onCheckedChange={(v) => updateA11y({ highContrast: v })} />
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-secondary/50">
              <div>
                <p className="font-bold text-sm">{lang === "ar" ? "وضع عمى الألوان" : "Colorblind mode"}</p>
                <p className="text-xs text-muted-foreground">{lang === "ar" ? "ألوان مميزة" : "Distinct palette"}</p>
              </div>
              <Switch checked={a11y.colorblind} onCheckedChange={(v) => updateA11y({ colorblind: v })} />
            </div>
          </TabsContent>

          <TabsContent value="text" className="space-y-4 pt-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>{lang === "ar" ? "حجم الخط" : "Font size"}</Label>
                <span className="text-sm font-bold text-primary">{Math.round(a11y.fontScale * 100)}%</span>
              </div>
              <Slider
                min={0.85}
                max={1.4}
                step={0.05}
                value={[a11y.fontScale]}
                onValueChange={(v) => updateA11y({ fontScale: v[0] })}
              />
              <p className="text-xs text-muted-foreground text-center pt-2" style={{ fontSize: `${a11y.fontScale}rem` }}>
                {lang === "ar" ? "هذا حجم الخط الذي ستراه" : "This is how text will appear"}
              </p>
            </div>
          </TabsContent>
        </Tabs>

        <div className="pt-3 border-t border-border">
          <Button variant="ghost" onClick={onLogout} className="w-full rounded-xl text-destructive hover:text-destructive hover:bg-destructive/10 gap-2">
            <LogOut className="w-4 h-4" />
            {t("nav.logout")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SettingsModal;
