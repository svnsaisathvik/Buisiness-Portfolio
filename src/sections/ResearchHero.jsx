import { useState } from "react";
import "./ResearchHero.css";
import profile from "../data/profile.json";
import projects from "../data/projects.json";
import { scrollToId } from "../lib/smoothScroll";
import { ArrowRight, ArrowUpRight, DownloadIcon } from "../components/Icons";

const featured = projects.filter((project) => project.featured);
const reducedMotion =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function ResearchHero({ ready, onOpenProject }) {
  const [tab, setTab] = useState(0);
  // the ledger cycles on its own until the visitor picks a tab
  const [autoplay, setAutoplay] = useState(!reducedMotion);
  const [paused, setPaused] = useState(false);
  const current = featured[tab];

  const pickTab = (index) => {
    setAutoplay(false);
    setTab(index);
  };

  // arrow keys move between tabs (standard tablist behaviour)
  const onTabKey = (event) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const step = event.key === "ArrowRight" ? 1 : -1;
    const next = (tab + step + featured.length) % featured.length;
    pickTab(next);
    event.currentTarget.parentElement.children[next]?.focus();
  };

  return (
    <section id="top" className={`rhero ${ready ? "is-ready" : ""}`}>
      <div className="container rhero__grid">
        <div className="rhero__copy">
          <p className="eyebrow rhero__in" style={{ "--d": "0ms" }}>
            <strong>Résumé &amp; research</strong>
            <span className="eyebrow__rule" />
            <span>For recruiters &amp; collaborators</span>
          </p>

          <h1 className="display rhero__title">
            <span className="line" style={{ "--i": 0 }}>
              <span>Machine learning</span>
            </span>
            <span className="line" style={{ "--i": 1 }}>
              <span>that holds up</span>
            </span>
            <span className="line" style={{ "--i": 2 }}>
              <span>
                <em>under scrutiny.</em>
              </span>
            </span>
          </h1>

          <p className="lede rhero__lede rhero__in" style={{ "--d": "450ms" }}>
            I&rsquo;m {profile.name}, an Integrated M.Tech (CSE) student at IIIT Bangalore. I work
            on deep learning, graph neural networks, multimodal retrieval and LLM-powered
            applications, with the ablations, baselines and robustness tests to back every result.
          </p>

          <div className="rhero__ctas rhero__in" style={{ "--d": "550ms" }}>
            <a href={profile.resume} className="btn btn--solid" target="_blank" rel="noreferrer">
              <DownloadIcon size={16} /> Download résumé
            </a>
            <a
              href="#projects"
              className="btn btn--ghost"
              onClick={(e) => {
                e.preventDefault();
                scrollToId("projects");
              }}
            >
              Technical projects <ArrowRight size={16} />
            </a>
          </div>

          <dl className="rhero__facts rhero__in" style={{ "--d": "650ms" }}>
            <div>
              <dt>Base</dt>
              <dd>{profile.location}</dd>
            </div>
            <div>
              <dt>Studying</dt>
              <dd>IIIT Bangalore &rsquo;28</dd>
            </div>
            <div>
              <dt>CGPA</dt>
              <dd>{profile.education.cgpa}</dd>
            </div>
          </dl>
        </div>

        {/* ---------- research ledger card ---------- */}
        <aside
          className="rhero__ledger panel ticks rhero__in"
          style={{ "--d": "350ms" }}
          aria-label="Featured projects"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <div className="panel__bar">
            <span className="label">Research ledger</span>
            <span className="label label--soft">
              Index // {String(featured.length).padStart(2, "0")} featured
            </span>
          </div>

          <div className="ledger__tabs" role="tablist" aria-label="Featured projects">
            {featured.map((project, i) => (
              <button
                key={project.id}
                type="button"
                role="tab"
                id={`ledger-tab-${i}`}
                aria-selected={tab === i}
                aria-controls="ledger-panel"
                tabIndex={tab === i ? 0 : -1}
                className={tab === i ? "is-active" : ""}
                onClick={() => pickTab(i)}
                onKeyDown={onTabKey}
              >
                {project.short}
                {tab === i && autoplay && ready && (
                  <span
                    className="ledger__timer"
                    style={{ animationPlayState: paused ? "paused" : "running" }}
                    onAnimationEnd={() => setTab((t) => (t + 1) % featured.length)}
                  />
                )}
              </button>
            ))}
          </div>

          <div
            key={current.id}
            id="ledger-panel"
            role="tabpanel"
            aria-labelledby={`ledger-tab-${tab}`}
            className="ledger__body swap-in"
          >
            <div className="ledger__meta">
              <span className="label label--soft">
                PRJ.{String(tab + 1).padStart(2, "0")} · {current.kind}
              </span>
              <span className="label">Status: {current.status}</span>
            </div>

            <h3 className="ledger__title">{current.title}</h3>
            <p className="ledger__sub">{current.subtitle}</p>

            <div className="ledger__rows">
              <div>
                <p className="label">The problem</p>
                <p className="ledger__text">{current.challenge}</p>
              </div>
              <div>
                <p className="label">The approach</p>
                <p className="ledger__text ledger__text--strong">{current.approach}</p>
              </div>
            </div>

            <div className="ledger__result">
              <span className="ledger__value">{current.metric.value}</span>
              <span className="label label--soft">{current.metric.label}</span>
            </div>

            <div className="tags">
              {current.technologies.slice(0, 4).map((tech) => (
                <span key={tech} className="tag">
                  {tech}
                </span>
              ))}
            </div>

            <button
              type="button"
              className="ledger__open"
              onClick={() => onOpenProject(current.id)}
            >
              <span>Open project file</span>
              <ArrowUpRight size={16} />
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default ResearchHero;
