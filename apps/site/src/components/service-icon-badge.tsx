import {
  CalendarDays,
  GraduationCap,
  Handshake,
  MonitorPlay,
  Sprout,
  Users,
} from "lucide-react";

const SERVICE_ICONS = {
  incubation: Sprout,
  courses: GraduationCap,
  investments: Handshake,
  mentorship: Users,
  events: CalendarDays,
  elearning: MonitorPlay,
} as const;

// Always-light badge, so the icon stays legible on photos in dark mode too.
// Two sizes: "sm" for the homepage strip, "lg" for the /services list.
export function ServiceIconBadge({
  service,
  size = "sm",
}: {
  service: keyof typeof SERVICE_ICONS;
  size?: "sm" | "lg";
}) {
  const Icon = SERVICE_ICONS[service];
  const badge = size === "lg" ? "h-14 w-14" : "h-12 w-12";
  const icon = size === "lg" ? "h-7 w-7" : "h-6 w-6";
  return (
    <div
      className={`absolute bottom-3 left-3 flex ${badge} items-center justify-center rounded-xl border border-white/40 bg-white/95 backdrop-blur`}
    >
      <Icon aria-hidden className={`${icon} text-primary`} />
    </div>
  );
}
