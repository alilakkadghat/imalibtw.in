import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { motion, useScroll, useSpring } from "framer-motion";

interface SectionDef {
  id: string;
  label: string;
}

const HOME_SECTIONS: SectionDef[] = [
  { id: "home", label: "00 / HOME" },
  { id: "about", label: "01 / ABOUT" },
  { id: "projects", label: "02 / PROJECTS" },
  { id: "experience", label: "03 / EXPERIENCE" },
  { id: "skills", label: "04 / SKILLS" },
  { id: "roadmap", label: "05 / ROADMAP" },
  { id: "writing", label: "06 / WRITING" },
  { id: "contact", label: "07 / CONTACT" },
];

const HIRE_SECTIONS: SectionDef[] = [
  { id: "hire-hero", label: "00 / OVERVIEW" },
  { id: "selected-work", label: "01 / SELECTED WORK" },
  { id: "clients", label: "02 / CLIENTS" },
  { id: "services", label: "03 / SERVICES" },
  { id: "process", label: "04 / PROCESS" },
  { id: "why-me", label: "05 / WHY ME" },
  { id: "questions", label: "06 / QUESTIONS" },
  { id: "start-project", label: "07 / START A PROJECT" },
];

export default function ScrollRuler() {
  const { pathname } = useLocation();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  const [activeLabel, setActiveLabel] = useState("");
  const [percent, setPercent] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const sections: SectionDef[] =
      pathname === "/hire"
        ? HIRE_SECTIONS
        : pathname === "/"
        ? HOME_SECTIONS
        : [];

    const fallbackLabel = pathname.startsWith("/projects/")
      ? "CASE STUDY"
      : pathname.startsWith("/writing/") || pathname.startsWith("/blog/")
      ? "ARTICLE"
      : pathname === "/writing"
      ? "WRITING ARCHIVE"
      : "";

    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, Math.round((scrollTop / docHeight) * 100))) : 0;

      setPercent(pct);
      setVisible(scrollTop > 120);

      if (sections.length === 0) {
        setActiveLabel(fallbackLabel);
        return;
      }

      const probeY = scrollTop + 180;
      let current = sections[0].label;

      for (const sec of sections) {
        const el = document.getElementById(sec.id);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY;
          if (probeY >= top) {
            current = sec.label;
          }
        }
      }

      setActiveLabel(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [pathname]);

  return (
    <div
      className="fixed top-16 left-0 right-0 z-40 pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Blueprint Ruler Track */}
      <div className="relative w-full h-1.5 bg-background/85 border-b border-foreground/25 overflow-hidden">
        {/* Subtle blueprint ruler tick marks */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "repeating-linear-gradient(to right, var(--foreground) 0, var(--foreground) 1px, transparent 1px, transparent 24px)",
          }}
        />
        {/* Animated #ff6633 progress bar */}
        <motion.div
          className="h-full bg-[#ff6633] origin-left"
          style={{ scaleX }}
        />
      </div>

      {/* Floating Blueprint Section Tag */}
      {visible && activeLabel && (
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex justify-end">
          <div className="mt-1.5 inline-flex items-center gap-2 px-2.5 py-0.5 bg-card/95 backdrop-blur-xs border-2 border-foreground shadow-[2px_2px_0px_0px_var(--foreground)] font-mono text-[10px] font-black uppercase tracking-wider text-foreground">
            <span className="size-1.5 bg-[#ff6633]" />
            <span>{activeLabel}</span>
            <span className="text-muted-foreground border-l border-foreground/30 pl-2">
              {String(percent).padStart(2, "0")}%
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
