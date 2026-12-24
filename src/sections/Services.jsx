import "./Services.css";
import services from "../data/services.json";
import Reveal from "../components/Reveal";
import { scrollToId } from "../lib/smoothScroll";
import { bookingLinkProps } from "../lib/contact";
import {
  ArrowRight,
  CalendarIcon,
  CheckIcon,
  DatabaseIcon,
  GlobeIcon,
  SparklesIcon,
  ZapIcon,
} from "../components/Icons";

const ICONS = { globe: GlobeIcon, database: DatabaseIcon, zap: ZapIcon, sparkles: SparklesIcon };

// Intro stays pinned on the left while the four service cards scroll past on the right.
function Services() {
  return (
    <section id="services" className="section band--tint services-band">
      <div className="container services-layout">
        <Reveal className="services-intro">
          <span className="kicker">Services</span>
          <h2 className="display services-intro__title">
            How I can <em>help you</em>
          </h2>
          <p className="lede">
            Four ways I help small businesses and teams. Not sure which one fits? That&rsquo;s
            exactly what the free call is for.
          </p>

          <div className="services-intro__cta">
            <p>
              <strong>Not sure what you need?</strong> Tell me the problem and I&rsquo;ll suggest
              the simplest fix, even if that means you don&rsquo;t need me.
            </p>
            <a {...bookingLinkProps} className="btn btn--solid btn--sm">
              <CalendarIcon size={15} /> Book a free call
            </a>
          </div>
        </Reveal>

        <div className="services">
          {services.map((service, i) => {
            const Icon = ICONS[service.icon];
            return (
              <Reveal key={service.id} className="services__cell" delay={(i % 2) * 120}>
                <article
                  id={`service-${service.id}`}
                  className="service"
                  style={{ "--c": `var(--${service.color})` }}
                >
                  <div className="service__head">
                    <span className="service__icon">
                      <Icon size={22} />
                    </span>
                    <span className="service__for">{service.goodFor}</span>
                  </div>
                  <h3 className="service__title">{service.title}</h3>
                  <p className="service__text">{service.text}</p>
                  <ul className="service__list">
                    {service.includes.map((item) => (
                      <li key={item}>
                        <CheckIcon size={16} />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <a
                    href={`#work-${service.example.target}`}
                    className="link-arrow service__example"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToId(`work-${service.example.target}`);
                    }}
                  >
                    {service.example.label} <ArrowRight size={14} />
                  </a>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Services;
