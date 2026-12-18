import { useRef, useState, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useMotionValueEvent,
} from "framer-motion";
import type { HireProcessStep, HireService } from "@/data/hireData";

/**
 * 1. Tactile Stamp / Spring Physics Entrance
 */
export function StampIn({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 24,
        delay,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 2. Magnetic Cursor-Tracking Pill for Project Screenshots
 */
export function MagneticPreview({
  children,
  label = "ZOOM PREVIEW ↗",
  onClick,
  className = "",
}: {
  children: ReactNode;
  label?: string;
  onClick?: () => void;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 360, damping: 28 });
  const springY = useSpring(mouseY, { stiffness: 360, damping: 28 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseMove={handleMouseMove}
      onClick={onClick}
      className={`relative overflow-hidden cursor-pointer group ${className}`}
    >
      {children}

      {/* Floating magnetic cursor tag (desktop pointer devices) */}
      <motion.div
        style={{
          x: springX,
          y: springY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          opacity: hovered ? 1 : 0,
          scale: hovered ? 1 : 0.75,
        }}
        transition={{ type: "spring", stiffness: 400, damping: 26 }}
        className="hidden md:flex pointer-events-none absolute top-0 left-0 z-20 items-center gap-1.5 px-3 py-1.5 bg-[#ff6633] text-black border-2 border-foreground shadow-[3px_3px_0px_0px_var(--foreground)] font-mono text-[10px] font-black uppercase tracking-wider whitespace-nowrap"
      >
        <span>{label}</span>
      </motion.div>
    </div>
  );
}

/**
 * 3. Infinite Kinetic Marquee
 */
const MARQUEE_ITEMS = [
  { text: "A → Z", accent: true },
  { text: "DOMAIN", filled: false },
  { text: "DESIGN", filled: true },
  { text: "BUILD", filled: false },
  { text: "HOSTING", filled: true },
  { text: "WEB APPS", filled: false },
  { text: "AI WORKFLOWS", filled: true },
  { text: "SEO", filled: false },
  { text: "3D WEB", filled: true },
  { text: "MAINTENANCE", filled: false },
];

export function KineticMarquee() {
  const renderRow = (prefix: string) =>
    MARQUEE_ITEMS.map((item, idx) => (
      <div
        key={`${prefix}-${idx}`}
        className="flex items-center gap-3 pr-3 shrink-0"
      >
        <span
          className={`px-3 py-1 border-2 border-foreground font-mono text-[11px] sm:text-xs font-black tracking-widest uppercase select-none ${
            item.accent
              ? "bg-[#ff6633] text-black shadow-[2px_2px_0px_0px_var(--foreground)]"
              : item.filled
              ? "bg-foreground text-background"
              : "bg-background text-foreground"
          }`}
        >
          {item.text}
        </span>
        <span className="font-mono text-xs font-black text-muted-foreground select-none">
          ✦
        </span>
      </div>
    ));

  return (
    <div className="border-y-3 border-foreground bg-card py-3.5 overflow-hidden relative">
      <div className="animate-kinetic-marquee">
        <div className="flex items-center shrink-0">{renderRow("a")}</div>
        <div className="flex items-center shrink-0" aria-hidden="true">
          {renderRow("b")}
        </div>
      </div>
    </div>
  );
}

/**
 * 4. Asymmetric Bento Grid with Mini-UI Widgets for Services
 */
function ServiceMiniWidget({ index }: { index: number }) {
  if (index === 0) {
    // Websites & landing pages mini viewport widget
    return (
      <div className="mt-2 p-2.5 border-2 border-foreground bg-background font-mono text-[10px] space-y-1.5">
        <div className="flex items-center justify-between border-b border-foreground/20 pb-1">
          <div className="flex items-center gap-1">
            <span className="size-1.5 rounded-full bg-[#ff6633]" />
            <span className="size-1.5 rounded-full bg-foreground/40" />
            <span className="size-1.5 rounded-full bg-foreground/20" />
          </div>
          <span className="font-black text-emerald-600 dark:text-emerald-400">
            MOBILE-FIRST · FAST
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          <div className="col-span-2 h-4 bg-foreground/10 border border-foreground/25 px-1.5 flex items-center text-[9px] font-bold">
            HERO + CTA
          </div>
          <div className="h-4 bg-[#ff6633]/20 border border-[#ff6633] flex items-center justify-center text-[9px] font-black text-[#ff6633]">
            40% ↑
          </div>
        </div>
      </div>
    );
  }

  if (index === 1) {
    // Online stores mini checkout widget
    return (
      <div className="mt-2 p-2.5 border-2 border-foreground bg-background font-mono text-[10px] flex items-center justify-between gap-2">
        <div className="space-y-0.5">
          <div className="font-black text-foreground">ORDER #1042 CONFIRMED</div>
          <div className="text-[9px] text-muted-foreground">
            CART → UPI / CARD → RECEIPT
          </div>
        </div>
        <span className="px-2 py-0.5 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/40 font-black text-[9px] shrink-0">
          PAID ✓
        </span>
      </div>
    );
  }

  if (index === 2) {
    // Web apps, portals & dashboards mini telemetry widget
    return (
      <div className="mt-2 p-3 border-2 border-foreground bg-background font-mono text-[10px] space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-black text-foreground uppercase">
            LIVE PORTAL TELEMETRY
          </span>
          <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-black">
            <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
            500+ ACTIVE USERS
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="p-1.5 border border-foreground/25 bg-card">
            <div className="text-[8px] text-muted-foreground">ROLES</div>
            <div className="font-black text-foreground">RBAC</div>
          </div>
          <div className="p-1.5 border border-foreground/25 bg-card">
            <div className="text-[8px] text-muted-foreground">REALTIME</div>
            <div className="font-black text-[#ff6633]">WS LIVE</div>
          </div>
          <div className="p-1.5 border border-foreground/25 bg-card">
            <div className="text-[8px] text-muted-foreground">EXPORTS</div>
            <div className="font-black text-foreground">CSV / PDF</div>
          </div>
        </div>
      </div>
    );
  }

  if (index === 3) {
    // AI & workflow integrations mini pipeline widget
    return (
      <div className="mt-2 p-2.5 border-2 border-foreground bg-foreground text-background font-mono text-[9px] flex items-center justify-between gap-1">
        <span className="px-1.5 py-0.5 border border-background/40 font-bold">
          DOCS
        </span>
        <span className="text-[#ff6633] font-black">→</span>
        <span className="px-1.5 py-0.5 border border-[#ff6633] text-[#ff6633] font-black">
          RAG
        </span>
        <span className="text-[#ff6633] font-black">→</span>
        <span className="px-1.5 py-0.5 bg-[#ff6633] text-black font-black">
          REPLY
        </span>
      </div>
    );
  }

  return null;
}

export function ServiceBentoGrid({ services }: { services: HireService[] }) {
  // Asymmetric spans on md+ (6-column grid)
  const getColSpan = (index: number) => {
    switch (index) {
      case 0:
        return "md:col-span-3";
      case 1:
        return "md:col-span-3";
      case 2:
        return "md:col-span-4";
      case 3:
        return "md:col-span-2";
      default:
        return "md:col-span-3";
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
      {services.map((service, index) => (
        <StampIn
          key={service.title}
          delay={(index % 4) * 0.05}
          className={getColSpan(index)}
        >
          <motion.div
            whileHover={{ y: -4, x: -2 }}
            transition={{ type: "spring", stiffness: 350, damping: 24 }}
            className={`h-full bg-card border-3 border-foreground p-6 shadow-[5px_5px_0px_0px_var(--foreground)] hover:shadow-[8px_8px_0px_0px_#ff6633] transition-shadow flex flex-col justify-between gap-4 ${
              index === 2 ? "bg-card" : ""
            }`}
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xl font-black tracking-tight text-foreground">
                  {service.title}
                </h3>
                <span className="font-mono text-xs font-black px-1.5 py-0.5 border border-foreground/30 bg-background text-muted-foreground shrink-0">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                {service.description}
              </p>

              <ServiceMiniWidget index={index} />
            </div>

            <div className="pt-3 border-t-2 border-dashed border-foreground/25 font-mono text-xs font-bold text-foreground/85 leading-snug">
              — {service.proof}
            </div>
          </motion.div>
        </StampIn>
      ))}
    </div>
  );
}

/**
 * 5. Scroll-Linked Process Pipeline (Section 04)
 */
export function ScrollProcessPipeline({ steps }: { steps: HireProcessStep[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 75%", "end 55%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const idx = Math.min(
      steps.length - 1,
      Math.max(0, Math.floor(latest * steps.length))
    );
    setActiveIndex(idx);
  });

  return (
    <div ref={containerRef} className="relative pl-8 sm:pl-12 space-y-5">
      {/* Background vertical circuit track */}
      <div className="absolute left-3 sm:left-4.5 top-4 bottom-4 w-1 bg-foreground/20" />

      {/* Animated #ff6633 scroll-linked fill */}
      <motion.div
        style={{ scaleY: smoothProgress }}
        className="absolute left-3 sm:left-4.5 top-4 bottom-4 w-1 bg-[#ff6633] origin-top"
      />

      {steps.map((item, index) => {
        const isLit = index <= activeIndex;
        return (
          <StampIn key={item.step} delay={index * 0.04}>
            <div className="relative">
              {/* Circuit Node */}
              <div
                className={`absolute -left-8 sm:-left-12 top-6 size-7 sm:size-9 border-3 border-foreground flex items-center justify-center font-mono text-[11px] sm:text-xs font-black transition-all duration-300 z-10 ${
                  isLit
                    ? "bg-[#ff6633] text-black shadow-[3px_3px_0px_0px_var(--foreground)] scale-105"
                    : "bg-card text-foreground"
                }`}
              >
                {item.step}
              </div>

              {/* Step Card */}
              <div
                className={`bg-card border-3 border-foreground p-5 sm:p-6 transition-all duration-300 ${
                  isLit
                    ? "shadow-[6px_6px_0px_0px_#ff6633]"
                    : "shadow-[4px_4px_0px_0px_var(--foreground)] opacity-90"
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg sm:text-xl font-black tracking-tight text-foreground">
                      {item.title}
                    </h3>
                    {isLit && (
                      <span className="font-mono text-[9px] font-black uppercase px-1.5 py-0.5 bg-[#ff6633]/15 text-[#ff6633] border border-[#ff6633]/40">
                        STAGE {item.step}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            </div>
          </StampIn>
        );
      })}
    </div>
  );
}
