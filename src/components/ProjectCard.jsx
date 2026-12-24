import { ArrowRight, ArrowUpRight } from "./Icons";

// One project in the "Grid" view of the Projects section.
function ProjectCard({ project, index, onInspect }) {
  return (
    <article className="project-card">
      <div className="project-card__top">
        <span className="mono project-card__index">[{String(index + 1).padStart(2, "0")}]</span>
        <span className="tag tag--strong">{project.status}</span>
      </div>

      {project.date && <p className="project-date">{project.date}</p>}
      <h3 className="project-title">{project.title}</h3>
      <p className="project-sub">{project.subtitle}</p>
      <p className="project-description">{project.description}</p>

      {project.metric && (
        <div className="project-metric">
          <span className="project-metric__value">{project.metric.value}</span>
          <span className="label label--soft">{project.metric.label}</span>
        </div>
      )}

      <div className="project-technologies tags">
        {project.technologies.map((technology) => (
          <span key={technology} className="tag">
            {technology}
          </span>
        ))}
      </div>

      <div className="project-card__links">
        <button type="button" className="link-arrow" onClick={() => onInspect(project.id)}>
          Inspect <ArrowRight size={14} />
        </button>
        {project.github && (
          <a href={project.github} target="_blank" rel="noreferrer" className="link-arrow">
            GitHub <ArrowUpRight size={14} />
          </a>
        )}
        {project.live && (
          <a href={project.live} target="_blank" rel="noreferrer" className="link-arrow">
            Live <ArrowUpRight size={14} />
          </a>
        )}
      </div>
    </article>
  );
}

export default ProjectCard;
