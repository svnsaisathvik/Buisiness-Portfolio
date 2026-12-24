import "./Achievements.css";
import achievements from "../data/achievements.json";
import Reveal from "../components/Reveal";
import CountUp from "../components/CountUp";
import SectionHeader from "../components/SectionHeader";

function Achievements() {
  return (
    <section id="achievements" className="section">
      <div className="container">
        <SectionHeader
          label="Recognition"
          index="05"
          kicker="Achievements"
          title={
            <>
              Ranks, lists <em>&amp; finals.</em>
            </>
          }
          meta={
            <p className="meta-stack">
              Exams, academics &amp; competitions
              <strong>{String(achievements.length).padStart(2, "0")} entries // 2023 – 2026</strong>
            </p>
          }
        />

        <div className="awards">
          {achievements.map((award, i) => (
            <Reveal key={award.title} className="award ticks" delay={i * 100}>
              <div className="award__top">
                <span className="mono award__index">[{String(i + 1).padStart(2, "0")}]</span>
                <span className="tag tag--strong">{award.tag}</span>
              </div>
              <p className="award__value">
                {award.prefix && <span className="award__affix">{award.prefix}</span>}
                <CountUp value={award.value} />
                {award.suffix && <span>{award.suffix}</span>}
              </p>
              <h3 className="award__title">{award.title}</h3>
              <p className="award__text">{award.text}</p>
              <p className="award__date label label--soft">{award.date}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Achievements;
