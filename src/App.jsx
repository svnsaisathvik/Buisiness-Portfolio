import { useEffect } from "react";
import "./App.css";
import Navbar from "./components/Navbar";
import MobileCta from "./components/MobileCta";
import CallRequest from "./components/CallRequest";
import Builder from "./components/Builder";
import "./components/Builder.css";
import Hero from "./sections/Hero.jsx";
import Services from "./sections/Services.jsx";
import Work from "./sections/Work.jsx";
import Process from "./sections/Process.jsx";
import About from "./sections/About.jsx";
import Testimonials from "./sections/Testimonials.jsx";
import Faq from "./sections/Faq.jsx";
import Contact from "./sections/Contact.jsx";
import Footer from "./sections/Footer.jsx";
import { HOME_LINKS } from "./data/navLinks";
import useTheme from "./hooks/useTheme";
import useHashScroll from "./hooks/useHashScroll";
import useBuilderMode from "./hooks/useBuilderMode";
import { destroySmoothScroll, initSmoothScroll } from "./lib/smoothScroll";
import { ArrowRight } from "./components/Icons";

// The main page, written for clients: what I do, proof, how it works, how to reach me.
// Recruiters and researchers get /research/ (ResearchApp.jsx).
function App() {
  const [theme, toggleTheme] = useTheme();
  // a little builder assembles each section as you scroll (lib/builder.js):
  // the full scenes on desktop, a smaller "lite" version on phones and tablets
  const builderMode = useBuilderMode();
  const builder = builderMode === "full";

  useEffect(() => {
    initSmoothScroll();
    return destroySmoothScroll;
  }, []);

  useHashScroll();

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <Navbar
        links={HOME_LINKS}
        cta={{ label: "Let's talk", href: "#contact", icon: <ArrowRight size={15} /> }}
        secondary={{ label: "Résumé", href: "/research/" }}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main id="main">
        <Hero />
        <Services builder={builder} />
        <Work builder={builder} />
        <Process builder={builder} />
        <About builder={builder} />
        <Testimonials />
        <Faq />
        <Contact />
      </main>

      <Footer links={HOME_LINKS} page="home" />
      <MobileCta />
      <CallRequest />
      {builderMode !== "off" && <Builder key={builderMode} lite={builderMode === "lite"} />}
    </>
  );
}

export default App;
