import { useEffect, useRef } from "react";
import "./Projects.css";
import projects from "../data/projects.json";
import ProjectCard from "../components/ProjectCard.jsx";
import Reveal from "../components/Reveal";
import SectionHeader from "../components/SectionHeader";
import { ArrowUpRight, GithubIcon, GridIcon, TerminalIcon } from "../components/Icons";

const pad = (n) => String(n).padStart(2, "0");

// `activeId` / `view` live in App so the hero card can open a project here.
function Projects({ activeId, onSelect, view, onViewChange }) {
  const index = Math.max(
    0,
    projects.findIndex((project) => project.id === activeId)
  );
  const current = projects[index];
  const listRef = useRef(null);

  // on phones the directory is a horizontal strip: keep the active item visible
  useEffect(() => {
    const list = listRef.current;
    if (!list || list.scrollWidth <= list.clientWidth) return;
    const item = list.children[index];
    if (item) list.scrollTo({ left: item.offsetLeft - list.offsetLeft, behavior: "smooth" });
  }, [index, view]);

  // up / down arrows move through the directory
  const onDirectoryKey = (event) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const step = event.key === "ArrowDown" ? 1 : -1;
    const next = (index + step + projects.length) % projects.length;
    onSelect(projects[next].id);
    event.currentTarget.querySelectorAll("button")[next]?.focus();
  };

  const inspect = (id) => {
    onSelect(id);
    onViewChange("console");
  };

  return (
    <section id="projects" className="section">
      <div className="container">
        <SectionHeader
          label="Projects"
          index="02"
          kicker="Selected work"
          title={
            <>
              Things I&rsquo;ve built, <em>and measured.</em>
            </>
          }
          meta={
            <>
              <p className="meta-stack">
                Documented builds
                <strong>{pad(projects.length)} projects</strong>
              </p>
              <div className="view-toggle" role="group" aria-label="Project layout">
                <button
                  type="button"
                  className={view === "console" ? "is-active" : ""}
                  aria-pressed={view === "console"}
                  onClick={() => onViewChange("console")}
                >
                  <TerminalIcon size={14} /> Console
                </button>
                <button
                  type="button"
                  className={view === "grid" ? "is-active" : ""}
                  aria-pressed={view === "grid"}
                  onClick={() => onViewChange("grid")}
                >
                  <GridIcon size={14} /> Grid
                </button>
              </div>
            </>
          }
        />

        {view === "console" ? (
          <Reveal className="console panel ticks">
            {/* ---------- directory ---------- */}
            <div className="console__dir">
              <div className="panel__bar">
                <span className="label">Project directory</span>
                <span className="label label--soft">Select to inspect</span>
              </div>
              <div className="dir__list" ref={listRef} onKeyDown={onDirectoryKey}>
                {projects.map((project, i) => (
                  <button
                    key={project.id}
                    type="button"
                    className={`dir__item ${i === index ? "is-active" : ""}`}
                    aria-pressed={i === index}
                    tabIndex={i === index ? 0 : -1}
                    onClick={() => onSelect(project.id)}
                  >
                    <span className="dir__meta">
                      PRJ // {pad(i + 1)} · {project.year}
                    </span>
                    <span className="dir__title">{project.title}</span>
                    <span className="dir__sub">{project.subtitle}</span>
                    <span className="tag tag--strong dir__status">{project.status}</span>
                  </button>
                ))}
              </div>
              <div className="dir__foot">
                <span className="label label--soft">Active: PRJ // {pad(index + 1)}</span>
                <span className="label">
                  {index + 1} of {projects.length}
                </span>
              </div>
            </div>

            {/* ---------- detail ---------- */}
            <article key={current.id} className="console__detail swap-in" aria-live="polite">
              <header className="detail__head">
                <div>
                  <p className="detail__meta">
                    PRJ // {pad(index + 1)} · {current.date} · <strong>{current.kind}</strong>
                  </p>
                  <h3 className="detail__title">{current.title}</h3>
                  <p className="detail__sub">{current.subtitle}</p>
                </div>
                <div className="detail__links">
                  {current.github && (
                    <a className="btn btn--solid btn--sm" href={current.github} target="_blank" rel="noreferrer">
                      <GithubIcon size={15} /> Code <ArrowUpRight size={14} />
                    </a>
                  )}
                  {current.live && (
                    <a className="btn btn--ghost btn--sm" href={current.live} target="_blank" rel="noreferrer">
                      Live demo <ArrowUpRight size={14} />
                    </a>
                  )}
                </div>
              </header>

              <div className="detail__block">
                <p className="label label--soft">Purpose &amp; scope</p>
                <p className="detail__desc">{current.description}</p>
              </div>

              <div className="detail__block">
                <p className="label label--soft">What I did // highlights</p>
                <ol className="detail__highlights">
                  {current.highlights.map((highlight, i) => (
                    <li key={highlight}>
                      <span className="mono">{pad(i + 1)}</span>
                      <p>{highlight}</p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="detail__foot">
                <div>
                  <p className="label label--soft">Core stack</p>
                  <div className="tags">
                    {current.technologies.map((tech) => (
                      <span key={tech} className="tag">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="detail__metric">
                  <p className="label label--soft">Key result</p>
                  <p className="detail__metric-value">{current.metric.value}</p>
                  <p className="label detail__metric-label">{current.metric.label}</p>
                  <p className="detail__metric-note">{current.metric.note}</p>
                </div>
              </div>
            </article>
          </Reveal>
        ) : (
          <div className="projects-grid">
            {projects.map((project, i) => (
              <Reveal key={project.id} delay={(i % 3) * 90}>
                <ProjectCard project={project} index={i} onInspect={inspect} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Projects;
