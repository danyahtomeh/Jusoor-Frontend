import { getStatusFor, getUserType, onPresenceChange, type UserStatus } from "@/lib/presence";
import { useEffect, useState, type ReactNode } from "react";
import { Hand, User } from "lucide-react";

interface Props {
  /** Identifier used to look up status and category (username or email). */
  identifier: string;
  /** When true, show the colored status dot. Default true. */
  showStatus?: boolean;
  /** Size in px (square). Default 40. */
  size?: number;
  /** Override the rendered icon (e.g. for self avatar in dashboard header). */
  forceIcon?: ReactNode;
  /** Hide category-based icon and use neutral person glyph. */
  neutral?: boolean;
  /** Use a primary gradient background (for the logged-in user's own avatar). */
  gradient?: boolean;
  className?: string;
}

const STATUS_COLOR: Record<UserStatus, string> = {
  available: "bg-green-500",
  busy: "bg-red-500",
  offline: "bg-muted-foreground/50",
};

const STATUS_LABEL_AR: Record<UserStatus, string> = {
  available: "متاح",
  busy: "مشغول",
  offline: "غير متصل",
};

/** Avatar showing per-user category icon (deaf → Hand, regular → User) + status dot. */
const UserAvatar = ({
  identifier,
  showStatus = true,
  size = 40,
  forceIcon,
  neutral,
  gradient,
  className = "",
}: Props) => {
  const [, force] = useState(0);

  useEffect(() => {
    if (!showStatus) return;
    return onPresenceChange(() => force((n) => n + 1));
  }, [showStatus]);

  const type = getUserType(identifier);
  const status = showStatus ? getStatusFor(identifier) : "offline";
  const dot = Math.max(10, Math.round(size * 0.28));
  const iconPx = Math.round(size * 0.55);

  const renderedIcon =
    forceIcon ??
    (neutral || type !== "deaf" ? (
      <User style={{ width: iconPx, height: iconPx }} aria-hidden="true" />
    ) : (
      <Hand style={{ width: iconPx, height: iconPx }} aria-hidden="true" />
    ));

  return (
    <div
      className={`relative shrink-0 ${className}`}
      style={{ width: size, height: size }}
      title={showStatus ? STATUS_LABEL_AR[status] : undefined}
    >
      <div
        className={`w-full h-full rounded-full flex items-center justify-center ${
          gradient
            ? "bg-gradient-primary text-primary-foreground"
            : "bg-primary/10 text-primary"
        }`}
      >
        {renderedIcon}
      </div>
      {showStatus && (
        <span
          className={`absolute bottom-0 end-0 rounded-full ring-2 ring-card ${STATUS_COLOR[status]}`}
          style={{ width: dot, height: dot }}
          aria-label={STATUS_LABEL_AR[status]}
        />
      )}
    </div>
  );
};

export default UserAvatar;
