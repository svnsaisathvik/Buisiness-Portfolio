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

function ServicesIntro({ className = "" }) {
  return (
    <Reveal className={`services-intro ${className}`.trim()}>
      <span className="kicker">Services</span>
      <h2 className="display services-intro__title">
        How I can <em>help you</em>
      </h2>
      <p className="lede">
        Four ways I help small businesses and teams. Not sure which one fits? That&rsquo;s exactly
        what the free call is for.
      </p>

      <div className="services-intro__cta">
        <p>
          <strong>Not sure what you need?</strong> Tell me the problem and I&rsquo;ll suggest the
          simplest fix, even if that means you don&rsquo;t need me.
        </p>
        <a {...bookingLinkProps} className="btn btn--solid btn--sm">
          <CalendarIcon size={15} /> Book a free call
        </a>
      </div>
    </Reveal>
  );
}

function ExampleLink({ service }) {
  return (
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
  );
}

function ServiceHead({ service }) {
  const Icon = ICONS[service.icon];
  return (
    <>
      <div className="service__head">
        <span className="service__icon">
          <Icon size={22} />
        </span>
        <span className="service__for">{service.goodFor}</span>
      </div>
      <h3 className="service__title">{service.title}</h3>
      <p className="service__text">{service.text}</p>
    </>
  );
}

// Desktop builder mode: a pinned stage where a crane lowers each card into place and
// the builder hammers in its corners (lib/builder.js). Cards are the short version so
// both rows fit on one screen.
function ServicesScene() {
  return (
    <section
      id="services"
      className="band--tint services-band services-scene"
      data-builder="services"
      data-builder-end="services-built"
    >
      <span id="services-built" className="services-scene__end" aria-hidden="true" />
      <div className="services-stage">
        <div className="container services-stage__inner">
          <ServicesIntro className="services-intro--stage" />
          <div className="services-yard">
            <div className="services-ground" aria-hidden="true" />
            <div className="services-floor" aria-hidden="true" />
            <div className="services services--builder">
              {services.map((service) => (
                <article
                  key={service.id}
                  id={`service-${service.id}`}
                  className="service"
                  style={{ "--c": `var(--${service.color})` }}
                >
                  <ServiceHead service={service} />
                  <ExampleLink service={service} />
                  <span className="builder-nail builder-nail--l" aria-hidden="true" />
                  <span className="builder-nail builder-nail--r" aria-hidden="true" />
                </article>
              ))}
            </div>
          </div>
        </div>
        <svg className="services-rig" aria-hidden="true" />
      </div>
    </section>
  );
}

// Intro stays pinned on the left while the four service cards scroll past on the right.
function Services({ builder = false }) {
  if (builder) return <ServicesScene />;

  return (
    <section id="services" className="section band--tint services-band">
      <div className="container services-layout">
        <ServicesIntro />

        <div className="services">
          {services.map((service, i) => (
            <Reveal key={service.id} className="services__cell" delay={(i % 2) * 120}>
              <article
                id={`service-${service.id}`}
                className="service"
                style={{ "--c": `var(--${service.color})` }}
              >
                <ServiceHead service={service} />
                <ul className="service__list">
                  {service.includes.map((item) => (
                    <li key={item}>
                      <CheckIcon size={16} />
                      {item}
                    </li>
                  ))}
                </ul>
                <ExampleLink service={service} />
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Services;
