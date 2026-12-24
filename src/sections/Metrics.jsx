import "./Metrics.css";
import metrics from "../data/metrics.json";
import Reveal from "../components/Reveal";
import CountUp from "../components/CountUp";

function Metrics() {
  return (
    <section id="results" className="section">
      <div className="container metrics">
        <Reveal className="metrics__intro panel ticks">
          <p className="eyebrow">
            <span>Results // 03</span>
            <span className="eyebrow__rule" />
            <span>By the numbers</span>
          </p>
          <h2 className="display metrics__title">
            Results, <em>by the numbers.</em>
          </h2>
          <p className="metrics__lede">
            Every figure here comes from a test set, held-out seeds or a benchmark run, and matches
            what&rsquo;s on my résumé.
          </p>
          <div className="metrics__intro-foot">
            <span className="label label--soft">{String(metrics.length).padStart(2, "0")} reported results</span>
            <span className="label">2025 – 2026</span>
          </div>
        </Reveal>

        <Reveal className="metrics__matrix panel" delay={120}>
          <div className="panel__bar">
            <span className="label">Measurement matrix</span>
            <span className="label label--soft">Across 6 projects</span>
          </div>
          <div className="metrics__grid">
            {metrics.map((metric, i) => (
              <div key={metric.title} className="metric">
                <div className="metric__top">
                  <span className="mono metric__index">[{String(i + 1).padStart(2, "0")}]</span>
                  <span className="tag tag--strong">{metric.area}</span>
                </div>
                <p className="metric__value">
                  <CountUp value={metric.value} />
                </p>
                <p className="metric__title">{metric.title}</p>
                <div className="metric__foot">
                  <p className="metric__highlight">
                    <span className="metric__square" />
                    {metric.highlight}
                  </p>
                  <p className="metric__note">{metric.note}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default Metrics;
