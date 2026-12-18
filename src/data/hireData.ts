export type HireCategory =
  | "All"
  | "Web Apps & Portals"
  | "Websites & 3D Web"
  | "Events & Communities"
  | "AI & Data Systems";

export interface HireProject {
  slug: string;
  title: string;
  eyebrow: string;
  year: string;
  description: string;
  highlight?: string;
  category: Exclude<HireCategory, "All">;
  tags: string[];
  builtWith: string;
  liveUrl?: string;
  liveLabel?: string;
  caseStudyPath: string;
  image?: string;
}

export interface HireStat {
  value: string;
  label: string;
}

export interface HireTestimonial {
  quote: string;
  author: string;
  role: string;
  siteUrl?: string;
  isPlaceholder?: boolean;
}

export interface HireService {
  title: string;
  description: string;
  proof: string;
}

export interface HireProcessStep {
  step: string;
  title: string;
  description: string;
}

export interface HireWhyMeItem {
  title: string;
  description: string;
  proof: string;
}

export interface HireFaqItem {
  question: string;
  answer: string;
}

export const HIRE_EMAIL = "ali280306@gmail.com";

export const HIRE_CATEGORIES: HireCategory[] = [
  "All",
  "Web Apps & Portals",
  "Websites & 3D Web",
  "Events & Communities",
  "AI & Data Systems",
];

export const HIRE_STATS: HireStat[] = [
  {
    value: "7+",
    label: "sites, portals & AI systems built and shipped",
  },
  {
    value: "500+",
    label: "students & 50+ committee members served",
  },
  {
    value: "< 2 hrs",
    label: "typical reply time on email & messages",
  },
  {
    value: "1–2 wks",
    label: "typical turnaround for business websites",
  },
];

export const HIRE_PROJECTS: HireProject[] = [
  {
    slug: "acm-tech-hub",
    title: "ACM Tech Hub 1.0",
    eyebrow: "TECHNICAL COMMITTEE OS",
    year: "2026",
    description:
      "Internal operating system bringing attendance, mentorship workspaces, Kanban task boards, live WebSocket chat, and AI-powered Minutes of Meeting into one role-aware platform.",
    highlight: "Used by 50+ committee members · Supports 500+ students",
    category: "Web Apps & Portals",
    tags: ["Web App", "Backend", "Real-Time", "AI Workflows"],
    builtWith: "Technical Lead · Next.js · FastAPI · PostgreSQL · WebSockets",
    liveUrl: "https://tech-hub.mpstmeacm.com/",
    liveLabel: "tech-hub.mpstmeacm.com",
    caseStudyPath: "/projects/acm-tech-hub",
    image: "/projects/techhub.png",
  },
  {
    slug: "merchid",
    title: "MerchID",
    eyebrow: "QR DIGITAL IDENTITY PLATFORM",
    year: "2025–2026",
    description:
      "QR-powered member identity platform linking physical committee merchandise to permanent, customizable digital profiles with CSV bulk onboarding and role-based admin controls.",
    highlight: "<50ms query latency · 100+ concurrent users",
    category: "Events & Communities",
    tags: ["Design", "Full-Stack", "Admin Portal", "Hosting"],
    builtWith: "Technical Lead · Next.js · FastAPI · PostgreSQL · Cloudinary",
    liveUrl: "https://member.mpstmeacm.com/",
    liveLabel: "member.mpstmeacm.com",
    caseStudyPath: "/projects/merchid",
    image: "/projects/merchid.png",
  },
  {
    slug: "certs-portal",
    title: "certs.mpst.me",
    eyebrow: "CAMPUS CERTIFICATE PORTAL · ACM MPSTME",
    year: "2026",
    description:
      "Certificate portal for large campus events: role-based organiser access, bulk certificate generation, digital verification, and a multi-stage email pipeline with retries and Redis rate limiting.",
    highlight: "Bulk generation · Multi-stage email retries · Redis rate limiting",
    category: "Events & Communities",
    tags: ["Web App", "Bulk Mail", "Redis", "PostgreSQL"],
    builtWith: "ACM MPSTME · Next.js · Node.js · PostgreSQL · Drizzle · Redis",
    liveUrl: "https://certs.mpst.me/",
    liveLabel: "certs.mpst.me",
    caseStudyPath: "/projects/certs-portal",
    image: "/projects/certs.jpg",
  },
  {
    slug: "careerorbit",
    title: "CareerOrbit",
    eyebrow: "AI PLACEMENT INTELLIGENCE",
    year: "2025–2026",
    description:
      "Full-stack AI career platform that parses student resumes, scores ATS readiness, maps skill gaps, and presents interactive Three.js visualizations for placement preparation.",
    highlight: "Containerized with Docker · Gemini API integration",
    category: "AI & Data Systems",
    tags: ["Full-Stack", "AI/LLM", "3D UI", "Docker"],
    builtWith: "Built solo · React · Node.js · PostgreSQL · Gemini API · Three.js",
    liveUrl: "https://careerorbit.imalibtw.in/",
    liveLabel: "careerorbit.imalibtw.in",
    caseStudyPath: "/projects/careerorbit",
    image: "/projects/careerorbit.png",
  },
  {
    slug: "spiderman-3d-webverse",
    title: "Spider-Man 3D WebVerse",
    eyebrow: "INTERACTIVE 3D WEB EXPERIENCE",
    year: "2025",
    description:
      "Browser-based 3D WebGL multiverse experience with custom Three.js rendering pipelines, procedural animations, 6 interactive puzzles, and native PS5 DualSense controller support.",
    highlight: "Smooth 60 FPS WebGL · Gamepad API controls",
    category: "Websites & 3D Web",
    tags: ["Design", "3D / WebGL", "Performance", "Hosting"],
    builtWith: "Built solo · Three.js · WebGL · Vite · JavaScript",
    liveUrl: "https://webverse.imalibtw.in/",
    liveLabel: "webverse.imalibtw.in",
    caseStudyPath: "/projects/spiderman-3d-webverse",
    image: "/projects/webverse.png",
  },
  {
    slug: "whatsapp-rag-bot",
    title: "WhatsApp RAG Bot",
    eyebrow: "AI KNOWLEDGE ASSISTANT",
    year: "2025–2026",
    description:
      "Retrieval-augmented conversational assistant connecting custom business knowledge bases directly to WhatsApp for grounded, context-aware customer or team support.",
    highlight: "Semantic vector search · Zero-retrain knowledge updates",
    category: "AI & Data Systems",
    tags: ["AI / RAG", "Backend", "Automation", "WhatsApp API"],
    builtWith: "Built solo · Python · RAG · Vector Search · LLMs · WhatsApp API",
    caseStudyPath: "/projects/whatsapp-rag-bot",
  },
  {
    slug: "walmart-data-pipeline",
    title: "Walmart Data Engineering Pipeline",
    eyebrow: "ANALYTICS ENGINEERING PLATFORM",
    year: "2026",
    description:
      "Production-style retail data platform implementing Medallion architecture (Bronze, Silver, Gold) with SCD Type 1 & 2 historical tracking, Airflow orchestration, and Power BI dashboards.",
    highlight: "End-to-end Bronze → Silver → Gold analytics",
    category: "AI & Data Systems",
    tags: ["Data Pipeline", "SQL", "Orchestration", "BI"],
    builtWith: "Built solo · Databricks · dbt · Apache Airflow · SQL · Power BI",
    caseStudyPath: "/projects/walmart-data-pipeline",
  },
];

export const HIRE_TESTIMONIALS: HireTestimonial[] = [
  {
    quote:
      "Ali understood our requirements quickly and translated a complex, manual workflow into a well-structured digital platform. His attention to detail, clear communication, and ability to deliver a functional solution within a tight timeline made the entire development process seamless.",
    author: "FOUNDATION REPRESENTATIVE",
    role: "PROJECT STAKEHOLDER · SAMTA FOUNDATION",
  },
  {
    quote:
      "Working with Ali made building and managing our technical platforms significantly easier. From event management systems to internal tools, he consistently brought strong technical execution, creative problem-solving, and a genuine sense of ownership to every project.",
    author: "ACM COMMITTEE MEMBER",
    role: "STUDENT LEADERSHIP · MPSTME ACM",
    siteUrl: "https://tech-hub.mpstmeacm.com/",
  },
];

export const HIRE_SERVICES: HireService[] = [
  {
    title: "Websites & landing pages",
    description:
      "Fast, mobile-first sites that explain what you do in seconds, look sharp on every screen, and turn visitors into calls and enquiries.",
    proof: "Engineered fast React/Next.js frontends with 92+ Lighthouse scores and 40% faster load times.",
  },
  {
    title: "Online stores & e-commerce",
    description:
      "Product catalogs, carts, checkout flows, and online payments configured cleanly so orders reach you reliably and customers get instant confirmations.",
    proof: "Custom storefront UX, responsive mobile checkouts, and payment/webhook integrations.",
  },
  {
    title: "Web apps, portals & dashboards",
    description:
      "The operational systems behind your business: member portals, bookings, attendance, role-based admin dashboards, and automated reporting.",
    proof: "Built ACM Tech Hub and MerchID serving 500+ students and 50+ committee members in production.",
  },
  {
    title: "AI & workflow integrations",
    description:
      "Practical AI built into your actual workflow — WhatsApp knowledge bots, document/resume analyzers, and automated meeting or support assistants.",
    proof: "Shipped CareerOrbit AI analyzer, WhatsApp RAG Bot, and AI-powered Minutes of Meeting.",
  },
  {
    title: "Domain, hosting & deployment",
    description:
      "Your custom domain connected properly, HTTPS/SSL configured, fast cloud hosting on Vercel or Docker/VPS, and clean production deployments.",
    proof: "Manage production domains, Cloudflare DNS, Vercel deployments, and containerized backends.",
  },
  {
    title: "SEO & speed optimization",
    description:
      "Clean semantic HTML, canonical URLs, sitemaps, rich Schema.org metadata, crisp WhatsApp/LinkedIn link previews, and snappy mobile load times.",
    proof: "Full technical SEO architecture including Schema.org graphs, sitemap.xml, and llms.txt.",
  },
  {
    title: "Backend APIs & databases",
    description:
      "Reliable PostgreSQL schemas, FastAPI or Node.js services, authentication, real-time WebSockets, and automated backups that don't fall over under load.",
    proof: "Engineered backends achieving <50ms query latency and 99.95% uptime under 100+ concurrent users.",
  },
  {
    title: "Care after launch",
    description:
      "Ongoing updates, bug fixes, dependency maintenance, and small feature iterations after go-live so your site keeps running smoothly while you focus on your business.",
    proof: "Continuously maintain live production platforms across academic cycles and flagship events.",
  },
];

export const HIRE_PROCESS: HireProcessStep[] = [
  {
    step: "01",
    title: "A 15-minute call",
    description:
      "Tell me about your business, product, or idea and what you need it to achieve. I ask a few focused questions and tell you plainly what I would build.",
  },
  {
    step: "02",
    title: "A written proposal",
    description:
      "Clear scope, realistic timeline, and one fixed price in writing. Nothing starts until you review and approve every deliverable.",
  },
  {
    step: "03",
    title: "Design & build",
    description:
      "You follow along on a live preview link as pages and features come together, so your feedback goes in continuously rather than at the very end.",
  },
  {
    step: "04",
    title: "Launch",
    description:
      "Domain, hosting, analytics, and SEO basics configured cleanly in your name, followed by a thorough check across mobile and desktop before going live.",
  },
  {
    step: "05",
    title: "Care",
    description:
      "I stay available for fixes, updates, and improvements after launch day so you're never left stranded once the site is live.",
  },
];

export const HIRE_WHY_ME: HireWhyMeItem[] = [
  {
    title: "One developer, start to finish",
    description:
      "The person you brief is the person who designs, codes, deploys, and maintains it. Nothing gets lost in agency hand-offs.",
    proof: "Built end-to-end systems solo and as Technical Lead — from UI/UX to database schemas and deployment.",
  },
  {
    title: "You own everything",
    description:
      "Your domain, hosting accounts, database, and source code repository are set up in your name. You are never locked in.",
    proof: "Clean GitHub repositories and clear documentation so any developer can pick it up anytime.",
  },
  {
    title: "Fast on phones & search-ready",
    description:
      "Most visitors will open your link on a phone over mobile data. Every page is built responsive-first, lightweight, and structured for Google.",
    proof: "92+ Lighthouse scores, optimized assets, proper canonicals, and Open Graph link previews.",
  },
  {
    title: "Built for real traffic",
    description:
      "Launch day, event check-in day, or a traffic spike: the site and backend are engineered to stay responsive when everyone shows up at once.",
    proof: "Production systems tested with 500+ students, 100+ concurrent users, and 99.95% uptime.",
  },
  {
    title: "Engineering depth when you need it",
    description:
      "Need more than a static site? I can plug in custom portals, PostgreSQL backends, real-time dashboards, or AI/RAG automation without hiring a second team.",
    proof: "Full-stack + AI & Data Engineering background across Next.js, FastAPI, PostgreSQL, and Docker.",
  },
  {
    title: "Clear and accountable",
    description:
      "A fixed scope and price in writing, live staging previews while it's being built, and direct communication with quick turnaround.",
    proof: "Technical Lead at MPSTME ACM managing production platforms and engineering teams.",
  },
];

export const HIRE_FAQS: HireFaqItem[] = [
  {
    question: "How much does a website or web app cost?",
    answer:
      "It depends on what the project needs to do — a clean business website, an online store, or a custom portal with a backend and database are very different scopes. After a quick 15-minute call, I send one fixed price for the agreed scope in writing before any work starts.",
  },
  {
    question: "How long does a typical project take?",
    answer:
      "A focused landing page or marketing site usually takes 1–2 weeks. Custom web apps, portals, e-commerce stores, or AI-integrated platforms typically take 3–6 weeks depending on complexity and how quickly content and feedback are shared.",
  },
  {
    question: "Will I own the website, domain, and code?",
    answer:
      "Yes, 100%. Your domain, hosting accounts, and GitHub codebase are set up in your name. Once the project is complete, you own every line of code and every asset — zero vendor lock-in.",
  },
  {
    question: "Can you handle the domain, hosting, and SEO setup too?",
    answer:
      "Yes. I take care of connecting your domain, configuring SSL/HTTPS, deploying to fast hosting (like Vercel or a cloud VPS), and setting up technical SEO (sitemaps, canonical URLs, social share previews, and Google Search Console).",
  },
  {
    question: "Will my site work properly on mobile phones?",
    answer:
      "Every site and web app I build is designed and tested mobile-first so layouts, typography, buttons, and forms feel effortless on both phones and desktops.",
  },
  {
    question: "I already have a website. Can you fix, speed up, or redesign it?",
    answer:
      "Definitely. Whether your current site is slow, looks outdated on mobile, has broken SEO/indexing, or needs new features added, I can audit it and give you a clear plan to fix or rebuild it.",
  },
  {
    question: "How quickly will you reply?",
    answer:
      "I typically reply within a few hours (and always within 24 hours). Use the project form below or email me directly at ali280306@gmail.com.",
  },
  {
    question: "What happens after launch?",
    answer:
      "I don't disappear on launch day. Every project includes a post-launch support window for bug fixes and tweaks, and we can set up an optional monthly care plan for ongoing updates and new features.",
  },
];
