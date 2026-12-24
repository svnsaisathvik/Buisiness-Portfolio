import { useCallback, useEffect, useState } from "react";
import "./App.css";
import Navbar from "./components/Navbar";
import ResearchHero from "./sections/ResearchHero.jsx";
import Experience from "./sections/Experience.jsx";
import Projects from "./sections/Projects.jsx";
import Metrics from "./sections/Metrics.jsx";
import Skills from "./sections/Skills.jsx";
import Achievements from "./sections/Achievements.jsx";
import ResearchContact from "./sections/ResearchContact.jsx";
import Footer from "./sections/Footer.jsx";
import projects from "./data/projects.json";
import profile from "./data/profile.json";
import { RESEARCH_LINKS } from "./data/navLinks";
import useTheme from "./hooks/useTheme";
import useHashScroll from "./hooks/useHashScroll";
import { destroySmoothScroll, initSmoothScroll, scrollToId } from "./lib/smoothScroll";
import { ArrowLeft, DownloadIcon } from "./components/Icons";

// /research/: the detailed, technical version of the portfolio for recruiters,
// professors and collaborators.
function ResearchApp() {
  const [theme, toggleTheme] = useTheme();
  const [ready, setReady] = useState(false);

  // shared between the hero card and the Projects section
  const [activeProject, setActiveProject] = useState(projects[0].id);
  const [projectView, setProjectView] = useState("console");

  useEffect(() => {
    initSmoothScroll();
    // start the hero's entrance animation on the first frame
    const frame = requestAnimationFrame(() => setReady(true));
    return () => {
      cancelAnimationFrame(frame);
      destroySmoothScroll();
    };
  }, []);

  useHashScroll(ready);

  const openProject = useCallback((id) => {
    setActiveProject(id);
    setProjectView("console");
    scrollToId("projects");
  }, []);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <Navbar
        links={RESEARCH_LINKS}
        brandHref="/"
        cta={{
          label: "Résumé",
          href: profile.resume,
          icon: <DownloadIcon size={15} />,
          external: true,
        }}
        secondary={{ label: "Main site", href: "/", icon: <ArrowLeft size={15} /> }}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main id="main">
        <ResearchHero ready={ready} onOpenProject={openProject} />
        <Experience />
        <Projects
          activeId={activeProject}
          onSelect={setActiveProject}
          view={projectView}
          onViewChange={setProjectView}
        />
        <Metrics />
        <Skills />
        <Achievements />
        <ResearchContact />
      </main>

      <Footer links={RESEARCH_LINKS} page="research" />
    </>
  );
}

export default ResearchApp;
