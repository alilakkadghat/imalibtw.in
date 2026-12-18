import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/theme-provider";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import NavigationBar from "./components/NavBar/NavigationBar";
import Home from "./components/Home/HomeSection";
import About from "./components/About/AboutSection";
import Projects from "./components/Projects/ProjectSection";
import Experience from "./components/Experience/ExperienceSection";
import Skills from "./components/Skills/SkillsSection";
import Roadmap from "./components/Roadmap/RoadmapSection";
import BlogSection from "./components/Blogs/BlogSection";
import Contact from "./components/Contact/ContactSection";
import ProjectCaseStudy from "./components/Projects/ProjectCaseStudy";
import BlogPostPage from "./components/Blogs/BlogPostPage";
import WritingPage from "./components/Blogs/WritingPage";
import HirePage from "./components/Hire/HirePage";
import TerminalModal from "./components/Terminal/TerminalModal";
import ScrollRuler from "./components/ui/ScrollRuler";

import SEO, { SITE_URL } from "./components/SEO/SEO";

function HomePage() {
  return (
    <main>
      <SEO
        title="Aliasgar Lakkadghat | AI & Data Engineer"
        description="AI & Data Engineer specializing in agentic workflows, LLM and RAG pipelines, data platforms, and production-ready intelligent systems."
        canonicalUrl={`${SITE_URL}/`}
        ogType="website"
      />
      <Home />
      <About />
      <Projects />
      <Experience />
      <Skills />
      <Roadmap />
      <BlogSection />
      <Contact />
    </main>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
      <BrowserRouter>
        <NavigationBar />
        <ScrollRuler />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects/:slug" element={<ProjectCaseStudy />} />
          <Route path="/hire" element={<HirePage />} />
          <Route path="/writing" element={<WritingPage />} />
          <Route path="/writing/:slug" element={<BlogPostPage />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
        <TerminalModal />
        <Analytics />
        <SpeedInsights />
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
