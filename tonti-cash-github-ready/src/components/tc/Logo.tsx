import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  const dots = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    return { x: 16 + Math.cos(a) * 10, y: 16 + Math.sin(a) * 10, gold: i === 0 };
  });
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8", className)} aria-hidden="true">
      <circle cx="16" cy="16" r="10" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.gold ? 3.2 : 2.4} className={d.gold ? "fill-gold" : "fill-accent"} />
      ))}
      <circle cx="16" cy="16" r="3" fill="currentColor" />
    </svg>
  );
}

export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <Link to="/" className={cn("flex items-center gap-2", light ? "text-primary-foreground" : "text-primary", className)}>
      <LogoMark />
      <span className="font-display text-lg font-bold tracking-tight">
        TONTI<span className={light ? "text-gold" : "text-accent"}> CASH</span>
      </span>
    </Link>
  );
}
