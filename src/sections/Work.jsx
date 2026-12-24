import "./Work.css";
import work from "../data/work.json";
import Reveal from "../components/Reveal";
import WorkVisual from "../components/WorkVisual";
import { ArrowRight, ArrowUpRight, GithubIcon } from "../components/Icons";

const number = (i) => String(i + 1).padStart(2, "0");

// The first project gets the big two-column feature; the rest sit side by side as cards.
function FeaturedCase({ item }) {
  return (
    <article
      id={`work-${item.id}`}
      className="case-feature"
      style={{ "--c": `var(--${item.color})`, "--rc": `var(--${item.resultColor})` }}
    >
      <Reveal className="case-feature__visual">
        <WorkVisual visual={item.visual} title={item.title} />
      </Reveal>

      <Reveal className="case-feature__body" delay={120}>
        <div className="case__top">
          <span className="case-feature__category">{item.category}</span>
          <span className="case-feature__index">{number(0)}</span>
        </div>
        <h3 className="case-feature__title">{item.title}</h3>

        <dl className="case-feature__story">
          <div>
            <dt>The problem</dt>
            <dd>{item.problem}</dd>
          </div>
          <div>
            <dt>What I built</dt>
            <dd>{item.built}</dd>
          </div>
        </dl>

        <div className="case__result">
          <span className="case__result-value num">{item.resultValue}</span>
          <p>{item.resultText}</p>
        </div>

        <div className="tags">
          {item.tech.map((tech) => (
            <span key={tech} className="tag">
              {tech}
            </span>
          ))}
        </div>

        <div className="case-feature__links">
          {item.live && (
            <a href={item.live} target="_blank" rel="noreferrer" className="btn btn--solid btn--sm">
              Visit live site <ArrowUpRight size={15} />
            </a>
          )}
          {item.code && (
            <a href={item.code} target="_blank" rel="noreferrer" className="btn btn--ghost btn--sm">
              <GithubIcon size={15} /> See the code
            </a>
          )}
        </div>
      </Reveal>
    </article>
  );
}

function CaseCard({ item, index }) {
  const short = item.short ?? {};
  return (
    <article
      id={`work-${item.id}`}
      className="case-card"
      style={{ "--c": `var(--${item.color})`, "--rc": `var(--${item.resultColor})` }}
    >
      {item.visual.type === "chart" && (
        // the builder plugs this chart in (desktop builder mode only, see lib/builder.js)
        <>
          <span className="builder-prop builder-server" aria-hidden="true" />
          <span className="builder-prop builder-socket" aria-hidden="true" />
        </>
      )}
      <div className="case-card__main">
        <div className="case__top">
          <span className="case-card__category">{item.category}</span>
          <span className="case-card__index">{number(index)}</span>
        </div>

        <div className="case-card__visual">
          <WorkVisual visual={item.visual} title={item.title} />
        </div>

        <h3 className="case-card__title">{short.title ?? item.title}</h3>
        <p className="case-card__story">
          <strong>The problem:</strong> {short.problem ?? item.problem}{" "}
          <strong>What I built:</strong> {short.built ?? item.built}
        </p>
      </div>

      <div className="case-card__foot">
        <div className="case__result case__result--compact">
          <span className="case__result-value num">{item.resultValue}</span>
          <p>{short.result ?? item.resultText}</p>
        </div>
        <div className="tags">
          {item.tech.slice(0, 3).map((tech) => (
            <span key={tech} className="tag">
              {tech}
            </span>
          ))}
        </div>
        {item.code && (
          <a href={item.code} target="_blank" rel="noreferrer" className="case-card__link">
            See the code <ArrowRight size={14} />
          </a>
        )}
      </div>
    </article>
  );
}

function Work({ builder = false }) {
  const [featured, ...rest] = work;

  const cases = (
    <div className={`case-grid ${builder ? "case-grid--builder" : ""}`.trim()}>
      {rest.map((item, i) => (
        <Reveal key={item.id} className="case-grid__cell" delay={i * 110}>
          <CaseCard item={item} index={i + 1} />
        </Reveal>
      ))}
    </div>
  );

  return (
    <section id="work" className="section">
      <div className="container">
        <Reveal className="work-head">
          <div className="section-intro">
            <span className="kicker">Work</span>
            <h2 className="display">
              Real projects, <em>real results</em>
            </h2>
            <p className="lede">
              A few things I&rsquo;ve built, explained without the jargon: what the problem was,
              what I made, and what changed.
            </p>
          </div>
          <a href="/research/" className="link-arrow work-head__link">
            Résumé &amp; research <ArrowRight size={14} />
          </a>
        </Reveal>

        <FeaturedCase item={featured} />

        {builder ? (
          // pinned while the builder lights up the leaf and plugs in the chart
          <div className="builder-pin work-pin" data-builder="work">
            <div className="builder-pin__sticky">{cases}</div>
          </div>
        ) : (
          cases
        )}

        <Reveal className="work__more">
          <p>
            Want the technical details? Research, more projects and my résumé are on a separate
            page.
          </p>
          <a href="/research/" className="link-arrow">
            Résumé &amp; research <ArrowRight size={14} />
          </a>
        </Reveal>
      </div>
    </section>
  );
}

export default Work;
