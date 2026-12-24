import "./About.css";
import profile from "../data/profile.json";
import Reveal from "../components/Reveal";
import CountUp from "../components/CountUp";
import { ArrowRight, DownloadIcon } from "../components/Icons";

const BACKGROUND = [
  {
    place: "IIIT Bangalore",
    detail: "Integrated M.Tech, Computer Science",
    when: "2023 – 2028",
  },
  {
    place: "QuantTech, IIT Indore startup",
    detail: "Machine learning intern: crop-disease AI",
    when: "2026",
  },
  {
    place: "IIIT Hyderabad, Lab for Spatial Informatics",
    detail: "Research intern: AI for satellite images",
    when: "2025",
  },
  {
    place: "IIIT Bangalore, Geometry & Topology Lab",
    detail: "Research intern: routing algorithms",
    when: "2025",
  },
];

const STATS = [
  { value: "3", label: "Internships, in research and industry" },
  { value: "7", suffix: "+", label: "Projects built, from websites to AI" },
  { value: "700", suffix: "+", label: "People at the tech fest I helped run" },
  { value: "3", suffix: "×", label: "Dean's Merit List at IIIT Bangalore" },
];

// In builder mode he throws each number block into place (lib/builder.js), so the
// tiles are plain and the whole block stays pinned while he does it.
function AboutPin({ builder, children }) {
  if (!builder) return children;
  return (
    <div className="builder-pin about-pin" data-builder="about">
      <div className="builder-pin__sticky">{children}</div>
    </div>
  );
}

function About({ builder = false }) {
  return (
    <section id="about" className="section">
      <AboutPin builder={builder}>
        <div className="container about">
          <Reveal className="about__copy">
            <span className="kicker">About me</span>
            <h2 className="display about__title">
              Hi, I&rsquo;m <em>{profile.shortName}.</em>
            </h2>
            <div className="about__text">
              <p>
                I&rsquo;m studying computer science at IIIT Bangalore, and I spend most of my time
                building things: websites, data pipelines and AI systems.
              </p>
              <p>
                I&rsquo;ve done research at IIIT Hyderabad, building AI that removes clouds from
                satellite images, and built a crop-disease detector as a machine learning intern at
                a startup. I also led the website team for Synergy, IIIT Bangalore&rsquo;s tech
                fest.
              </p>
              <p>
                What I enjoy most is taking something slow, manual or messy and turning it into
                something simple that just works, then explaining it so you know exactly what
                you&rsquo;re getting.
              </p>
            </div>
            <div className="about__actions">
              <a href={profile.resume} target="_blank" rel="noreferrer" className="btn btn--ghost">
                <DownloadIcon size={16} /> Download résumé
              </a>
              <a href="/research/" className="link-arrow">
                Résumé &amp; research page <ArrowRight size={15} />
              </a>
            </div>
          </Reveal>

          <div className="about__side">
            <div className="about__stats">
              {STATS.map((stat, i) =>
                builder ? (
                  <div key={stat.label} className="about__stat">
                    <p
                      className="about__stat-value num"
                      aria-label={stat.value + (stat.suffix ?? "")}
                    >
                      <span aria-hidden="true" data-v={stat.value} data-s={stat.suffix ?? ""}>
                        {stat.value}
                        {stat.suffix}
                      </span>
                    </p>
                    <p className="about__stat-label">{stat.label}</p>
                  </div>
                ) : (
                  <Reveal key={stat.label} className="about__stat" delay={i * 90}>
                    <p className="about__stat-value num">
                      <CountUp value={stat.value} />
                      {stat.suffix}
                    </p>
                    <p className="about__stat-label">{stat.label}</p>
                  </Reveal>
                ),
              )}
            </div>

            <Reveal className="about__background" delay={150}>
              <p className="about__background-title">Where I&rsquo;ve studied &amp; worked</p>
              <ul>
                {BACKGROUND.map((item) => (
                  <li key={item.place}>
                    <div>
                      <strong>{item.place}</strong>
                      <span>{item.detail}</span>
                    </div>
                    <time>{item.when}</time>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </AboutPin>
    </section>
  );
}

export default About;
