import "./Experience.css";
import experience from "../data/experience.json";
import Reveal from "../components/Reveal";
import SectionHeader from "../components/SectionHeader";
import { ArrowUpRight } from "../components/Icons";

function Experience() {
  return (
    <section id="experience" className="section">
      <div className="container">
        <SectionHeader
          label="Experience"
          index="01"
          kicker="Career ledger"
          title={
            <>
              Where I&rsquo;ve <em>done the work.</em>
            </>
          }
          meta={
            <p className="meta-stack">
              Research, industry &amp; leadership
              <strong>
                {String(experience.length).padStart(2, "0")} roles // 2024 – 2026
              </strong>
            </p>
          }
        />

        <div className="timeline panel ticks">
          <div className="panel__bar timeline__bar">
            <span className="label">Timeline</span>
            <span className="label label--soft">Newest first // outcomes on the right</span>
          </div>

          <ol>
            {experience.map((job, i) => (
              <li key={`${job.org}-${job.period}`} className="timeline__row">
                <Reveal className="timeline__who">
                  <p className="timeline__when">
                    <span className="mono timeline__index">[{String(i + 1).padStart(2, "0")}]</span>
                    <span className="timeline__sep">•</span>
                    <span>{job.period}</span>
                    <span className="tag tag--strong">{job.status}</span>
                  </p>
                  <h3 className="timeline__role">{job.role}</h3>
                  <p className="timeline__org">
                    {job.org}
                    {job.orgNote && <span>, {job.orgNote}</span>}
                  </p>
                  <p className="timeline__focus">{job.focus}</p>
                  {job.link && (
                    <a className="link-arrow timeline__link" href={job.link} target="_blank" rel="noreferrer">
                      View code <ArrowUpRight size={14} />
                    </a>
                  )}
                </Reveal>

                <Reveal className="timeline__what" delay={120}>
                  <p className="label label--soft">Outcomes &amp; contributions</p>
                  <ul>
                    {job.outcomes.map((outcome) => (
                      <li key={outcome.tag}>
                        <span className="tag tag--strong">{outcome.tag}</span>
                        <p>{outcome.text}</p>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export default Experience;
