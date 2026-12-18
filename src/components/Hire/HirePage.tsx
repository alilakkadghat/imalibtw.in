import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowDown,
  FiArrowRight,
  FiArrowUpRight,
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
  FiCopy,
  FiMaximize2,
  FiMinus,
  FiPause,
  FiPlay,
  FiPlus,
  FiTerminal,
  FiX,
} from "react-icons/fi";
import SEO, { SITE_URL } from "@/components/SEO/SEO";
import FadeIn from "@/components/ui/FadeIn";
import {
  HIRE_CATEGORIES,
  HIRE_EMAIL,
  HIRE_FAQS,
  HIRE_PROCESS,
  HIRE_PROJECTS,
  HIRE_SERVICES,
  HIRE_STATS,
  HIRE_TESTIMONIALS,
  HIRE_WHY_ME,
  type HireCategory,
  type HireProject,
} from "@/data/hireData";

const PROJECT_TYPES = [
  "Website / Landing Page",
  "Online Store",
  "Web App / Portal",
  "AI / Automation",
  "Redesign / SEO",
  "Other",
];

const BUDGET_CURRENCIES = ["INR", "USD", "EUR", "GBP", "AED"] as const;
type BudgetCurrency = (typeof BUDGET_CURRENCIES)[number];

const BUDGET_PLACEHOLDERS: Record<BudgetCurrency, string> = {
  INR: "20k - 30k",
  USD: "500 - 1,500",
  EUR: "500 - 1,500",
  GBP: "400 - 1,200",
  AED: "2,000 - 5,000",
};

export default function HirePage() {
  // Hero showcase slider state (only projects with screenshots)
  const showcaseProjects = useMemo(
    () => HIRE_PROJECTS.filter((p) => Boolean(p.image)),
    []
  );
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Selected work category filter & lightbox
  const [selectedCategory, setSelectedCategory] = useState<HireCategory>("All");
  const [lightboxProject, setLightboxProject] = useState<HireProject | null>(
    null
  );

  // FAQ accordion state (first question open by default)
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Copy email state
  const [copied, setCopied] = useState(false);

  // Start a Project form state
  const [name, setName] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [website, setWebsite] = useState("");
  const [phone, setPhone] = useState("");
  const [projectType, setProjectType] = useState("Website / Landing Page");
  const [budgetCurrency, setBudgetCurrency] = useState<BudgetCurrency>("INR");
  const [budgetRange, setBudgetRange] = useState("");
  const [details, setDetails] = useState("");
  const [formSubmitted, setFormSubmitted] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Auto-advance hero showcase
  useEffect(() => {
    if (isPaused || showcaseProjects.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % showcaseProjects.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused, showcaseProjects.length]);

  // Close lightbox on Escape
  useEffect(() => {
    if (!lightboxProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxProject(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxProject]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === "All") return HIRE_PROJECTS;
    return HIRE_PROJECTS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<HireCategory, number> = {
      All: HIRE_PROJECTS.length,
      "Web Apps & Portals": 0,
      "Websites & 3D Web": 0,
      "Events & Communities": 0,
      "AI & Data Systems": 0,
    };
    for (const p of HIRE_PROJECTS) {
      counts[p.category] += 1;
    }
    return counts;
  }, []);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(HIRE_EMAIL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  const handleProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      `Project Enquiry: ${projectType} — ${name.trim() || "New Client"}${
        organisation.trim() ? ` (${organisation.trim()})` : ""
      }`
    );

    const bodyLines = [
      `Hi Aliasgar,`,
      ``,
      `I'd like to discuss a project with you.`,
      ``,
      `Name: ${name.trim()}`,
      organisation.trim() ? `Business / Organisation: ${organisation.trim()}` : null,
      `Project Type: ${projectType}`,
      budgetRange.trim() ? `Budget: ${budgetCurrency} ${budgetRange.trim()}` : null,
      website.trim() ? `Current Website: ${website.trim()}` : null,
      phone.trim() ? `Phone / WhatsApp: ${phone.trim()}` : null,
      ``,
      `Project Details:`,
      details.trim() || "(Tell me about what you're looking to build, timeline, and goals.)",
      ``,
      `Sent via imalibtw.in/hire`,
    ].filter((line): line is string => line !== null);

    const body = encodeURIComponent(bodyLines.join("\n"));
    window.location.href = `mailto:${HIRE_EMAIL}?subject=${subject}&body=${body}`;
    setFormSubmitted(true);
  };

  const currentSlide = showcaseProjects[activeSlide];

  const hireSchema = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: `${SITE_URL}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Hire",
          item: `${SITE_URL}/hire`,
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ProfessionalService",
      name: "Aliasgar Lakkadghat — Freelance Full-Stack Web Developer",
      url: `${SITE_URL}/hire`,
      email: HIRE_EMAIL,
      areaServed: ["Mumbai", "India", "Remote / Global"],
      description:
        "Freelance full-stack web developer building websites, online stores, web apps, portals, and AI-powered systems from design to launch and maintenance.",
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: HIRE_FAQS.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    },
  ];

  return (
    <main className="min-h-screen bg-background text-foreground pt-24 pb-20">
      <SEO
        title="Hire Aliasgar Lakkadghat | Freelance Full-Stack Web Developer"
        description="Websites, online stores, web apps, portals, and the systems behind them — designed, built, launched, and maintained by Aliasgar Lakkadghat in Mumbai."
        canonicalUrl={`${SITE_URL}/hire`}
        schema={hireSchema}
      />

      <div className="max-w-6xl mx-auto px-5 sm:px-8 md:px-10 space-y-24">
        {/* ==================== HERO SECTION ==================== */}
        <section className="space-y-10">
          <FadeIn>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Left Copy Column */}
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 border-2 border-foreground bg-card font-mono text-[11px] font-black uppercase tracking-widest shadow-[3px_3px_0px_0px_var(--foreground)] select-none">
                  <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>FREELANCE WEB DEVELOPER · MUMBAI</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-black tracking-tight leading-[1.05] text-foreground">
                  Websites, web apps, and the{" "}
                  <span className="text-[#ff6633] underline decoration-4 underline-offset-4">
                    systems
                  </span>{" "}
                  behind them.
                </h1>

                <p className="text-base sm:text-lg text-muted-foreground font-medium leading-relaxed max-w-xl">
                  Designed, built, launched, and looked after — all by one
                  developer. From crisp marketing sites and online stores to
                  custom portals and AI-powered workflows.
                </p>

                {/* Primary CTAs */}
                <div className="flex flex-col sm:flex-row gap-3.5 pt-1 font-mono">
                  <button
                    type="button"
                    onClick={() => scrollToSection("start-project")}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border-3 border-foreground bg-foreground text-background text-xs sm:text-sm font-black uppercase tracking-wider shadow-[4px_4px_0px_0px_#ff6633] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_0px_#ff6633] active:translate-x-0 active:translate-y-0 active:shadow-none transition-all cursor-pointer"
                  >
                    <span>Start a project</span>
                    <FiArrowRight className="size-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection("selected-work")}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border-3 border-foreground bg-card text-foreground text-xs sm:text-sm font-black uppercase tracking-wider shadow-[4px_4px_0px_0px_var(--foreground)] hover:bg-foreground hover:text-background hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_0px_var(--foreground)] active:translate-x-0 active:translate-y-0 active:shadow-none transition-all cursor-pointer"
                  >
                    <span>See the work</span>
                    <FiArrowDown className="size-4" />
                  </button>
                </div>

                {/* Quick Trust Guarantees */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 pt-2 text-xs sm:text-sm font-mono font-bold text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <FiCheck className="size-4 text-[#ff6633] shrink-0" />
                    <span>Usually replies within a few hours</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiCheck className="size-4 text-[#ff6633] shrink-0" />
                    <span>You own your domain, code &amp; accounts</span>
                  </div>
                </div>
              </div>

              {/* Right Showcase Preview Window */}
              <div className="lg:col-span-6">
                {currentSlide && (
                  <div className="bg-card border-4 border-foreground shadow-[8px_8px_0px_0px_var(--foreground)] overflow-hidden">
                    {/* Retro Browser Chrome */}
                    <div className="flex items-center justify-between bg-foreground text-background px-3.5 py-2.5 border-b-3 border-foreground font-mono text-[11px] select-none">
                      <div className="flex items-center gap-1.5">
                        <span className="size-2.5 rounded-full bg-background" />
                        <span className="size-2.5 rounded-full bg-background/60" />
                        <span className="size-2.5 rounded-full border border-background" />
                      </div>
                      <span className="truncate px-3 font-bold opacity-90">
                        {currentSlide.liveLabel || currentSlide.slug}
                      </span>
                      <button
                        type="button"
                        onClick={() => setLightboxProject(currentSlide)}
                        className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 border border-background/60 hover:bg-background hover:text-foreground transition-colors cursor-pointer"
                        aria-label={`View ${currentSlide.title} larger`}
                      >
                        <FiMaximize2 className="size-3" />
                        <span className="hidden sm:inline">Zoom</span>
                      </button>
                    </div>

                    {/* Preview Image */}
                    <div
                      className="relative aspect-[16/10] bg-muted/40 overflow-hidden cursor-pointer group"
                      onClick={() => setLightboxProject(currentSlide)}
                    >
                      <img
                        src={currentSlide.image}
                        alt={`${currentSlide.title} preview`}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <div className="absolute bottom-3 right-3 bg-card/95 border-2 border-foreground px-2.5 py-1 font-mono text-[10px] font-black uppercase shadow-[2px_2px_0px_0px_var(--foreground)] opacity-0 group-hover:opacity-100 transition-opacity">
                        Click to enlarge ↗
                      </div>
                    </div>

                    {/* Showcase Controls Footer */}
                    <div className="flex items-center justify-between gap-3 px-4 py-3 border-t-3 border-foreground bg-card font-mono">
                      <div className="min-w-0">
                        <div className="text-[10px] font-black text-[#ff6633] uppercase tracking-widest">
                          {String(activeSlide + 1).padStart(2, "0")} /{" "}
                          {String(showcaseProjects.length).padStart(2, "0")} ·{" "}
                          {currentSlide.title}
                        </div>
                        <div className="text-xs font-bold text-muted-foreground truncate">
                          {currentSlide.eyebrow}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setIsPaused((p) => !p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 border-2 border-foreground bg-background text-foreground text-[10px] font-black uppercase hover:bg-foreground hover:text-background transition-colors cursor-pointer"
                          aria-label={isPaused ? "Play slideshow" : "Pause slideshow"}
                        >
                          {isPaused ? (
                            <>
                              <FiPlay className="size-3" />
                              <span>Play</span>
                            </>
                          ) : (
                            <>
                              <FiPause className="size-3" />
                              <span>Pause</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveSlide(
                              (prev) =>
                                (prev - 1 + showcaseProjects.length) %
                                showcaseProjects.length
                            )
                          }
                          className="p-1.5 border-2 border-foreground bg-background text-foreground hover:bg-foreground hover:text-background transition-colors cursor-pointer"
                          aria-label="Previous project"
                        >
                          <FiChevronLeft className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveSlide(
                              (prev) => (prev + 1) % showcaseProjects.length
                            )
                          }
                          className="p-1.5 border-2 border-foreground bg-background text-foreground hover:bg-foreground hover:text-background transition-colors cursor-pointer"
                          aria-label="Next project"
                        >
                          <FiChevronRight className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </FadeIn>

          {/* A -> Z Capabilities Strip */}
          <FadeIn delay={0.1}>
            <div className="border-y-3 border-foreground bg-card px-4 py-3.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 font-mono text-[11px] sm:text-xs font-black tracking-widest uppercase">
              <span className="px-2 py-0.5 bg-[#ff6633] text-black border-2 border-foreground">
                A → Z
              </span>
              <span>DOMAIN</span>
              <span className="text-muted-foreground">·</span>
              <span>DESIGN</span>
              <span className="text-muted-foreground">·</span>
              <span>BUILD</span>
              <span className="text-muted-foreground">·</span>
              <span>HOSTING</span>
              <span className="text-muted-foreground">·</span>
              <span>AI WORKFLOWS</span>
              <span className="text-muted-foreground">·</span>
              <span>SEO</span>
              <span className="text-muted-foreground">·</span>
              <span>MAINTENANCE</span>
            </div>
          </FadeIn>

          {/* 4-Column Proof Stats Strip */}
          <FadeIn delay={0.15}>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {HIRE_STATS.map((stat) => (
                <div
                  key={stat.value}
                  className="bg-card border-3 border-foreground p-5 shadow-[5px_5px_0px_0px_var(--foreground)] flex flex-col justify-between"
                >
                  <div className="font-mono text-3xl sm:text-4xl font-black text-foreground tracking-tight">
                    {stat.value}
                  </div>
                  <p className="mt-2 text-xs sm:text-sm font-medium text-muted-foreground leading-snug">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </FadeIn>
        </section>

        {/* ==================== 01 SELECTED WORK ==================== */}
        <section id="selected-work" className="scroll-mt-24 space-y-8">
          <FadeIn>
            <div className="space-y-3">
              <div className="font-mono text-xs font-black uppercase tracking-widest text-[#ff6633]">
                01 / SELECTED WORK
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight uppercase font-mono">
                Sites and systems, built and shipped.
              </h2>
              <p className="text-muted-foreground text-base sm:text-lg max-w-2xl font-medium">
                {HIRE_PROJECTS.length} shipped projects across web apps,
                community platforms, 3D web experiences, and AI systems. Open
                any screenshot for a closer look, or visit the live site.
              </p>
            </div>
          </FadeIn>

          {/* Category Filter Catalog Tabs */}
          <FadeIn delay={0.05}>
            <div className="flex flex-wrap gap-2.5 font-mono">
              {HIRE_CATEGORIES.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 border-2 border-foreground text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      isActive
                        ? "bg-foreground text-background shadow-[3px_3px_0px_0px_#ff6633]"
                        : "bg-card text-foreground hover:bg-foreground/10 shadow-[2px_2px_0px_0px_var(--foreground)]"
                    }`}
                  >
                    <span>{category}</span>
                    <span
                      className={`px-1.5 py-0.5 text-[10px] border ${
                        isActive
                          ? "border-background/40 bg-background/15 text-background"
                          : "border-foreground/30 bg-background text-muted-foreground"
                      }`}
                    >
                      {categoryCounts[category]}
                    </span>
                  </button>
                );
              })}
            </div>
          </FadeIn>

          {/* Project Catalog Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {filteredProjects.map((project, index) => (
              <FadeIn key={project.slug} delay={index * 0.05}>
                <article className="h-full bg-card border-3 border-foreground shadow-[6px_6px_0px_0px_var(--foreground)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[8px_8px_0px_0px_var(--foreground)] transition-all flex flex-col overflow-hidden">
                  {/* Top Browser Bar / Preview */}
                  {project.image ? (
                    <div className="border-b-3 border-foreground bg-muted/30">
                      <div className="flex items-center justify-between px-3.5 py-2 border-b-2 border-foreground/20 bg-background/80 font-mono text-[10px]">
                        <span className="truncate font-bold text-muted-foreground">
                          {project.liveLabel || project.slug}
                        </span>
                        <button
                          type="button"
                          onClick={() => setLightboxProject(project)}
                          className="inline-flex items-center gap-1 font-black uppercase text-foreground hover:text-[#ff6633] transition-colors cursor-pointer shrink-0 ml-2"
                        >
                          <span>View larger</span>
                          <FiArrowUpRight className="size-3" />
                        </button>
                      </div>
                      <div
                        className="aspect-[16/9] overflow-hidden cursor-pointer group"
                        onClick={() => setLightboxProject(project)}
                      >
                        <img
                          src={project.image}
                          alt={`${project.title} screenshot`}
                          loading="lazy"
                          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="border-b-3 border-foreground bg-foreground text-background p-5 font-mono flex flex-col justify-between min-h-[175px]">
                      <div className="flex items-center justify-between text-[10px] opacity-80">
                        <span className="inline-flex items-center gap-1.5 font-bold uppercase">
                          <FiTerminal className="size-3.5 text-[#ff6633]" />
                          {project.category}
                        </span>
                        <span className="px-2 py-0.5 border border-background/40 font-black">
                          BACKEND / SYSTEM
                        </span>
                      </div>
                      <div className="my-4 space-y-1">
                        <div className="text-[11px] text-[#ff6633] font-bold">
                          $ inspect --project {project.slug}
                        </div>
                        <div className="text-lg font-black tracking-tight">
                          {project.title}
                        </div>
                      </div>
                      <div className="text-[11px] opacity-80 truncate">
                        {project.builtWith}
                      </div>
                    </div>
                  )}

                  {/* Card Body */}
                  <div className="p-6 flex flex-col flex-1 justify-between gap-5">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-black uppercase tracking-wider">
                        <span className="text-[#ff6633]">{project.eyebrow}</span>
                        <span className="text-muted-foreground">{project.year}</span>
                      </div>

                      <h3 className="text-2xl font-black tracking-tight text-foreground">
                        {project.title}
                      </h3>

                      <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                        {project.description}
                      </p>

                      {project.highlight && (
                        <div className="px-3 py-2 border-2 border-dashed border-foreground/40 bg-background font-mono text-xs font-bold text-foreground">
                          {project.highlight}
                        </div>
                      )}

                      {/* Capability Tags */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 border-2 border-foreground/30 bg-background font-mono text-[10px] font-black uppercase tracking-wider text-foreground"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <p className="font-mono text-[11px] text-muted-foreground pt-1">
                        {project.builtWith}
                      </p>
                    </div>

                    {/* Action Links */}
                    <div className="flex flex-wrap items-center gap-3 pt-3 border-t-2 border-foreground/15 font-mono text-xs font-black uppercase">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 border-2 border-foreground bg-foreground text-background hover:bg-[#ff6633] hover:text-black transition-colors shadow-[2px_2px_0px_0px_var(--foreground)]"
                        >
                          <span>Visit {project.liveLabel}</span>
                          <FiArrowUpRight className="size-3.5" />
                        </a>
                      )}
                      <Link
                        to={project.caseStudyPath}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 border-2 border-foreground bg-background text-foreground hover:bg-foreground hover:text-background transition-colors shadow-[2px_2px_0px_0px_var(--foreground)]"
                      >
                        <span>Case study</span>
                        <FiArrowRight className="size-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* ==================== 02 CLIENTS ==================== */}
        <section id="clients" className="scroll-mt-24 space-y-8">
          <FadeIn>
            <div className="space-y-3">
              <div className="font-mono text-xs font-black uppercase tracking-widest text-[#ff6633]">
                02 / CLIENTS
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight uppercase font-mono">
                In their words.
              </h2>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {HIRE_TESTIMONIALS.map((item, idx) => (
              <FadeIn key={idx} delay={idx * 0.1}>
                <blockquote className="h-full bg-card border-3 border-foreground p-6 sm:p-8 shadow-[6px_6px_0px_0px_var(--foreground)] flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    {item.isPlaceholder && (
                      <span className="inline-block font-mono text-[10px] font-black uppercase tracking-widest px-2 py-0.5 border-2 border-dashed border-[#ff6633] text-[#ff6633] bg-[#ff6633]/10">
                        Placeholder Slot — Edit in src/data/hireData.ts
                      </span>
                    )}
                    <p className="text-base sm:text-lg font-bold leading-relaxed text-foreground">
                      “{item.quote}”
                    </p>
                  </div>
                  <footer className="pt-4 border-t-2 border-foreground/15 flex items-center justify-between gap-3 font-mono">
                    <div>
                      <div className="text-xs font-black uppercase text-foreground">
                        {item.author}
                      </div>
                      <div className="text-[11px] font-bold text-muted-foreground uppercase">
                        {item.role}
                      </div>
                    </div>
                    {item.siteUrl && (
                      <a
                        href={item.siteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-black text-[#ff6633] hover:underline inline-flex items-center gap-1"
                      >
                        <span>See site</span>
                        <FiArrowUpRight className="size-3.5" />
                      </a>
                    )}
                  </footer>
                </blockquote>
              </FadeIn>
            ))}
          </div>

          {/* Inline Conversion Callout */}
          <FadeIn delay={0.15}>
            <div className="bg-foreground text-background border-4 border-foreground p-6 sm:p-8 shadow-[6px_6px_0px_0px_#ff6633] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="space-y-1">
                <div className="font-mono text-xs font-black uppercase tracking-widest text-[#ff6633]">
                  READY TO BUILD?
                </div>
                <p className="text-xl sm:text-2xl font-black tracking-tight">
                  Want something like these for your business?
                </p>
              </div>
              <button
                type="button"
                onClick={() => scrollToSection("start-project")}
                className="shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3.5 border-3 border-background bg-[#ff6633] text-black font-mono text-xs sm:text-sm font-black uppercase tracking-wider hover:-translate-x-0.5 hover:-translate-y-0.5 transition-transform cursor-pointer"
              >
                <span>Start a project</span>
                <FiArrowRight className="size-4" />
              </button>
            </div>
          </FadeIn>
        </section>

        {/* ==================== 03 SERVICES ==================== */}
        <section id="services" className="scroll-mt-24 space-y-8">
          <FadeIn>
            <div className="space-y-3">
              <div className="font-mono text-xs font-black uppercase tracking-widest text-[#ff6633]">
                03 / SERVICES
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight uppercase font-mono">
                Everything your business needs online, A to Z.
              </h2>
              <p className="text-muted-foreground text-base sm:text-lg max-w-2xl font-medium">
                Take one piece or the whole thing. Either way, you deal with one
                developer who knows how every part fits together.
              </p>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {HIRE_SERVICES.map((service, index) => (
              <FadeIn key={service.title} delay={(index % 4) * 0.05}>
                <div className="h-full bg-card border-3 border-foreground p-6 shadow-[5px_5px_0px_0px_var(--foreground)] flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xl font-black tracking-tight text-foreground">
                        {service.title}
                      </h3>
                      <span className="font-mono text-xs font-black text-muted-foreground">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t-2 border-dashed border-foreground/25 font-mono text-xs font-bold text-foreground/85 leading-snug">
                    — {service.proof}
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* ==================== 04 PROCESS ==================== */}
        <section id="process" className="scroll-mt-24 space-y-8">
          <FadeIn>
            <div className="space-y-3">
              <div className="font-mono text-xs font-black uppercase tracking-widest text-[#ff6633]">
                04 / PROCESS
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight uppercase font-mono">
                How a project runs.
              </h2>
              <p className="text-muted-foreground text-base sm:text-lg max-w-2xl font-medium">
                From the first 15-minute call to long after launch day.
              </p>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* 5 Steps */}
            <div className="lg:col-span-8 space-y-4">
              {HIRE_PROCESS.map((item, index) => (
                <FadeIn key={item.step} delay={index * 0.05}>
                  <div className="bg-card border-3 border-foreground p-5 sm:p-6 shadow-[5px_5px_0px_0px_var(--foreground)] flex items-start gap-4 sm:gap-5">
                    <div className="font-mono text-sm sm:text-base font-black px-2.5 py-1.5 border-2 border-foreground bg-foreground text-background shrink-0">
                      {item.step}
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-lg sm:text-xl font-black tracking-tight text-foreground">
                        {item.title}
                      </h3>
                      <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>

            {/* Pricing & Ownership Sticky Callouts */}
            <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
              <FadeIn delay={0.1}>
                <div className="bg-card border-3 border-foreground p-6 shadow-[6px_6px_0px_0px_#ff6633] space-y-2.5">
                  <div className="inline-block font-mono text-[11px] font-black uppercase tracking-widest px-2 py-0.5 bg-[#ff6633] text-black border-2 border-foreground">
                    PRICING
                  </div>
                  <p className="text-sm font-bold text-foreground leading-relaxed">
                    One fixed price for the agreed scope, quoted after a
                    15-minute call and put in writing before any work starts.
                  </p>
                </div>
              </FadeIn>

              <FadeIn delay={0.15}>
                <div className="bg-card border-3 border-foreground p-6 shadow-[6px_6px_0px_0px_var(--foreground)] space-y-2.5">
                  <div className="inline-block font-mono text-[11px] font-black uppercase tracking-widest px-2 py-0.5 bg-foreground text-background border-2 border-foreground">
                    OWNERSHIP
                  </div>
                  <p className="text-sm font-bold text-foreground leading-relaxed">
                    Your domain, hosting, and accounts are set up in your
                    business&apos;s name, and the code is yours. You&apos;re
                    never locked in.
                  </p>
                </div>
              </FadeIn>
            </div>
          </div>
        </section>

        {/* ==================== 05 WHY ME ==================== */}
        <section id="why-me" className="scroll-mt-24 space-y-8">
          <FadeIn>
            <div className="space-y-3">
              <div className="font-mono text-xs font-black uppercase tracking-widest text-[#ff6633]">
                05 / WHY ME
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight uppercase font-mono">
                Why work with me.
              </h2>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {HIRE_WHY_ME.map((item, idx) => (
              <FadeIn key={item.title} delay={(idx % 3) * 0.06}>
                <div className="h-full bg-card border-3 border-foreground p-6 shadow-[5px_5px_0px_0px_var(--foreground)] flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <h3 className="text-lg font-black tracking-tight text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <div className="pt-3 border-t-2 border-dashed border-foreground/25 font-mono text-[11px] font-bold text-foreground/85 leading-snug">
                    — {item.proof}
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>

          <FadeIn delay={0.1}>
            <div className="bg-card border-3 border-foreground p-6 sm:p-8 shadow-[6px_6px_0px_0px_var(--foreground)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-base sm:text-lg font-bold text-foreground">
                Know what you need? It takes about a minute to tell me.
              </p>
              <button
                type="button"
                onClick={() => scrollToSection("start-project")}
                className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 border-3 border-foreground bg-foreground text-background font-mono text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_#ff6633] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-transform cursor-pointer"
              >
                <span>Start a project</span>
                <FiArrowRight className="size-4" />
              </button>
            </div>
          </FadeIn>
        </section>

        {/* ==================== 06 QUESTIONS (FAQ) ==================== */}
        <section id="questions" className="scroll-mt-24 space-y-8">
          <FadeIn>
            <div className="space-y-3">
              <div className="font-mono text-xs font-black uppercase tracking-widest text-[#ff6633]">
                06 / QUESTIONS
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight uppercase font-mono">
                Before you ask.
              </h2>
              <p className="text-muted-foreground text-base sm:text-lg max-w-2xl font-medium">
                Something else on your mind? Write to{" "}
                <a
                  href={`mailto:${HIRE_EMAIL}`}
                  className="font-mono font-black text-foreground underline decoration-2 underline-offset-4 hover:text-[#ff6633]"
                >
                  {HIRE_EMAIL}
                </a>
                . Usually replies within 2 hours.
              </p>
            </div>
          </FadeIn>

          <div className="space-y-3">
            {HIRE_FAQS.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={faq.question}
                  className="bg-card border-3 border-foreground shadow-[4px_4px_0px_0px_var(--foreground)] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    className="w-full px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-foreground/5 transition-colors cursor-pointer"
                  >
                    <span className="text-base sm:text-lg font-black text-foreground">
                      {faq.question}
                    </span>
                    <span className="shrink-0 p-1.5 border-2 border-foreground bg-background text-foreground">
                      {isOpen ? (
                        <FiMinus className="size-4" />
                      ) : (
                        <FiPlus className="size-4" />
                      )}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 pt-1 text-sm sm:text-base text-muted-foreground font-medium leading-relaxed border-t-2 border-foreground/15">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* ==================== 07 START A PROJECT ==================== */}
        <section id="start-project" className="scroll-mt-24 space-y-8">
          <FadeIn>
            <div className="space-y-3">
              <div className="font-mono text-xs font-black uppercase tracking-widest text-[#ff6633]">
                07 / START A PROJECT
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight uppercase font-mono">
                Tell me about your project.
              </h2>
              <p className="text-muted-foreground text-base sm:text-lg max-w-2xl font-medium">
                Fill this in and it opens a pre-filled email in your mail app,
                ready to send. Nothing is stored or sent from this page, and it
                takes about a minute.
              </p>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Info & Plain Email Column */}
            <FadeIn delay={0.05} className="lg:col-span-5 space-y-5">
              <div className="bg-card border-3 border-foreground p-6 shadow-[6px_6px_0px_0px_var(--foreground)] space-y-5">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <span className="font-mono text-xs font-black px-2 py-1 border-2 border-foreground bg-foreground text-background shrink-0">
                      01
                    </span>
                    <div>
                      <div className="font-black text-foreground">I reply</div>
                      <p className="text-xs sm:text-sm text-muted-foreground font-medium">
                        Usually within 2 hours (always within 24 hours).
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="font-mono text-xs font-black px-2 py-1 border-2 border-foreground bg-foreground text-background shrink-0">
                      02
                    </span>
                    <div>
                      <div className="font-black text-foreground">
                        A 15-minute call
                      </div>
                      <p className="text-xs sm:text-sm text-muted-foreground font-medium">
                        About your business, goals, and what you need built.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="font-mono text-xs font-black px-2 py-1 border-2 border-foreground bg-foreground text-background shrink-0">
                      03
                    </span>
                    <div>
                      <div className="font-black text-foreground">
                        A written proposal
                      </div>
                      <p className="text-xs sm:text-sm text-muted-foreground font-medium">
                        Clear scope, timeline, and one fixed price.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Prefer Plain Email Box */}
                <div className="pt-5 border-t-2 border-dashed border-foreground/25 space-y-2.5 font-mono">
                  <div className="text-[11px] font-black uppercase tracking-widest text-muted-foreground">
                    PREFER PLAIN EMAIL?
                  </div>
                  <div className="flex items-center justify-between gap-2 p-3 border-2 border-foreground bg-background">
                    <a
                      href={`mailto:${HIRE_EMAIL}`}
                      className="text-xs sm:text-sm font-black text-foreground hover:text-[#ff6633] truncate"
                    >
                      {HIRE_EMAIL}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border-2 border-foreground bg-card text-foreground text-[10px] font-black uppercase shadow-[2px_2px_0px_0px_var(--foreground)] hover:bg-foreground hover:text-background transition-colors cursor-pointer shrink-0"
                    >
                      {copied ? (
                        <>
                          <FiCheck className="size-3" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <FiCopy className="size-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </FadeIn>

            {/* Right Inquiry Form */}
            <FadeIn delay={0.1} className="lg:col-span-7">
              <form
                onSubmit={handleProjectSubmit}
                className="bg-card border-4 border-foreground p-6 sm:p-8 shadow-[8px_8px_0px_0px_var(--foreground)] space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="hire-name"
                      className="block font-mono text-[11px] font-black uppercase tracking-wider text-foreground"
                    >
                      Your Name <span className="text-[#ff6633]">*</span>
                    </label>
                    <input
                      id="hire-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 border-2 border-foreground bg-background text-foreground text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#ff6633]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="hire-org"
                      className="block font-mono text-[11px] font-black uppercase tracking-wider text-foreground"
                    >
                      Business or Organisation
                    </label>
                    <input
                      id="hire-org"
                      type="text"
                      value={organisation}
                      onChange={(e) => setOrganisation(e.target.value)}
                      placeholder="Your business or team name"
                      className="w-full px-3.5 py-2.5 border-2 border-foreground bg-background text-foreground text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#ff6633]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="hire-website"
                      className="block font-mono text-[11px] font-black uppercase tracking-wider text-foreground"
                    >
                      Current Website{" "}
                      <span className="text-muted-foreground font-bold lowercase">
                        (if you have one)
                      </span>
                    </label>
                    <input
                      id="hire-website"
                      type="text"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="yourbusiness.com"
                      className="w-full px-3.5 py-2.5 border-2 border-foreground bg-background text-foreground text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#ff6633]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="hire-phone"
                      className="block font-mono text-[11px] font-black uppercase tracking-wider text-foreground"
                    >
                      Your Phone{" "}
                      <span className="text-muted-foreground font-bold lowercase">
                        (optional)
                      </span>
                    </label>
                    <input
                      id="hire-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 00000 00000"
                      className="w-full px-3.5 py-2.5 border-2 border-foreground bg-background text-foreground text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#ff6633]"
                    />
                  </div>
                </div>

                {/* Project Type Pills */}
                <div className="space-y-2">
                  <span className="block font-mono text-[11px] font-black uppercase tracking-wider text-foreground">
                    What are we building?
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {PROJECT_TYPES.map((type) => {
                      const active = projectType === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setProjectType(type)}
                          className={`px-3 py-1.5 border-2 border-foreground font-mono text-[11px] font-black uppercase transition-all cursor-pointer ${
                            active
                              ? "bg-[#ff6633] text-black shadow-[2px_2px_0px_0px_var(--foreground)]"
                              : "bg-background text-foreground hover:bg-foreground/10"
                          }`}
                        >
                          {type}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Budget (Optional) */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="hire-budget"
                    className="block font-mono text-[11px] font-black uppercase tracking-wider text-foreground"
                  >
                    Budget{" "}
                    <span className="text-muted-foreground font-bold lowercase">
                      optional
                    </span>
                  </label>
                  <div className="flex gap-2.5">
                    <select
                      id="hire-budget-currency"
                      aria-label="Budget currency"
                      value={budgetCurrency}
                      onChange={(e) =>
                        setBudgetCurrency(e.target.value as BudgetCurrency)
                      }
                      className="w-24 sm:w-28 shrink-0 px-3 py-2.5 border-2 border-foreground bg-background text-foreground font-mono text-sm font-black uppercase focus:outline-none focus:ring-2 focus:ring-[#ff6633] cursor-pointer"
                    >
                      {BUDGET_CURRENCIES.map((curr) => (
                        <option key={curr} value={curr}>
                          {curr}
                        </option>
                      ))}
                    </select>
                    <input
                      id="hire-budget"
                      type="text"
                      value={budgetRange}
                      onChange={(e) => setBudgetRange(e.target.value)}
                      placeholder={BUDGET_PLACEHOLDERS[budgetCurrency]}
                      className="flex-1 min-w-0 px-3.5 py-2.5 border-2 border-foreground bg-background text-foreground text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#ff6633]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="hire-details"
                    className="block font-mono text-[11px] font-black uppercase tracking-wider text-foreground"
                  >
                    About the Project <span className="text-[#ff6633]">*</span>
                  </label>
                  <textarea
                    id="hire-details"
                    required
                    rows={4}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Briefly describe what you need, your target launch timeline, or any reference sites you like..."
                    className="w-full px-3.5 py-2.5 border-2 border-foreground bg-background text-foreground text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#ff6633] resize-y"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border-3 border-foreground bg-foreground text-background font-mono text-xs sm:text-sm font-black uppercase tracking-wider shadow-[4px_4px_0px_0px_#ff6633] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_0px_#ff6633] active:translate-x-0 active:translate-y-0 active:shadow-none transition-all cursor-pointer"
                  >
                    <span>Open pre-filled email</span>
                    <FiArrowUpRight className="size-4" />
                  </button>

                  {formSubmitted && (
                    <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      Mail app opened! Or copy {HIRE_EMAIL} on the left.
                    </span>
                  )}
                </div>
              </form>
            </FadeIn>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-16 text-center font-mono text-xs sm:text-sm font-black border-t-4 border-foreground pt-8 select-none text-muted-foreground uppercase tracking-wider">
          <p>Copyright © 2026 Aliasgar Lakkadghat. All rights reserved.</p>
        </footer>
      </div>

      {/* ==================== IMAGE LIGHTBOX MODAL ==================== */}
      {lightboxProject && lightboxProject.image && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxProject(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${lightboxProject.title} enlarged preview`}
        >
          <div
            className="max-w-5xl w-full bg-card border-4 border-foreground shadow-[10px_10px_0px_0px_#ff6633] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 bg-foreground text-background px-4 py-3 font-mono">
              <div className="min-w-0">
                <div className="text-xs font-black uppercase truncate">
                  {lightboxProject.title}
                </div>
                {lightboxProject.liveLabel && (
                  <div className="text-[10px] opacity-80 truncate">
                    {lightboxProject.liveLabel}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {lightboxProject.liveUrl && (
                  <a
                    href={lightboxProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 border-2 border-background text-[10px] font-black uppercase hover:bg-background hover:text-foreground transition-colors"
                  >
                    <span>Open live</span>
                    <FiArrowUpRight className="size-3" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxProject(null)}
                  className="p-1.5 border-2 border-background hover:bg-[#ff6633] hover:text-black hover:border-[#ff6633] transition-colors cursor-pointer"
                  aria-label="Close preview"
                >
                  <FiX className="size-4" />
                </button>
              </div>
            </div>
            <div className="max-h-[78vh] overflow-auto bg-background">
              <img
                src={lightboxProject.image}
                alt={`${lightboxProject.title} full preview`}
                className="w-full h-auto block"
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
