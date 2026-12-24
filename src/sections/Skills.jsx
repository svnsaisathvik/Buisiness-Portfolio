import { useEffect, useRef, useState } from "react";
import "./Skills.css";
import skills from "../data/skills.json";
import Reveal from "../components/Reveal";
import SectionHeader from "../components/SectionHeader";
import { ArrowLeft, ArrowRight } from "../components/Icons";

const pad = (n) => String(n).padStart(2, "0");

function Skills() {
  const [filter, setFilter] = useState("All");
  const [position, setPosition] = useState({ first: 1, atStart: true, atEnd: false });
  const trackRef = useRef(null);

  const visible =
    filter === "All" ? skills.core : skills.core.filter((skill) => skill.group === filter);

  // keep the "[ 03 / 14 ]" counter and arrow states in sync with the track
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: 0 });

    const update = () => {
      const card = track.firstElementChild;
      const step = card ? card.getBoundingClientRect().width + 16 : 1;
      setPosition({
        first: Math.round(track.scrollLeft / step) + 1,
        atStart: track.scrollLeft < 4,
        atEnd: track.scrollLeft + track.clientWidth >= track.scrollWidth - 4,
      });
    };

    update();
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      track.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [filter]);

  const slide = (direction) => {
    const track = trackRef.current;
    const card = track?.firstElementChild;
    if (!card) return;
    const step = card.getBoundingClientRect().width + 16;
    track.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  return (
    <section id="skills" className="section">
      <div className="container">
        <SectionHeader
          label="Toolkit"
          index="04"
          kicker="Skills & tools"
          title={
            <>
              Technical stack <em>&amp; tooling.</em>
            </>
          }
          meta={
            <>
              <p className="meta-stack">
                Showing
                <strong>
                  [ {pad(Math.min(position.first, visible.length))} / {pad(visible.length)} ]
                </strong>
              </p>
              <div className="skills__arrows">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => slide(-1)}
                  disabled={position.atStart}
                  aria-label="Previous skills"
                >
                  <ArrowLeft size={16} />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => slide(1)}
                  disabled={position.atEnd}
                  aria-label="Next skills"
                >
                  <ArrowRight size={16} />
                </button>
              </div>
            </>
          }
        />

        <Reveal className="skills__filters" role="group" aria-label="Filter skills">
          {skills.filters.map((name) => (
            <button
              key={name}
              type="button"
              className={filter === name ? "is-active" : ""}
              aria-pressed={filter === name}
              onClick={() => setFilter(name)}
            >
              {name}
            </button>
          ))}
        </Reveal>

        <Reveal delay={120}>
          <div className="skills__track" ref={trackRef} key={filter}>
            {visible.map((skill, i) => (
              <article key={skill.name} className="skill-card ticks" style={{ "--i": i }}>
                <div className="skill-card__top">
                  <span className="mono skill-card__index">[{pad(i + 1)}]</span>
                  <span className="tag tag--strong">{skill.group}</span>
                </div>
                <div className="skill-card__mono" aria-hidden="true">
                  {skill.mono}
                </div>
                <h3 className="skill-card__name">{skill.name}</h3>
                <p className="skill-card__tagline">{skill.tagline}</p>
                <p className="skill-card__text">{skill.text}</p>
                <div className="skill-card__foot">
                  <span className="label label--soft">Used in</span>
                  <span className="tag">{skill.usedIn}</span>
                </div>
              </article>
            ))}
          </div>
        </Reveal>

        {/* ---------- full inventory ---------- */}
        <Reveal className="inventory panel">
          <div className="panel__bar">
            <span className="label">Full inventory</span>
            <span className="label label--soft">From my résumé</span>
          </div>
          <dl>
            {skills.inventory.map((row) => (
              <div key={row.group} className="inventory__row">
                <dt className="label">{row.group}</dt>
                <dd className="tags">
                  {row.items.map((item) => (
                    <span key={item} className="tag">
                      {item}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}

export default Skills;
