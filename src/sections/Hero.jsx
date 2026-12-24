import "./Hero.css";
import profile from "../data/profile.json";
import services from "../data/services.json";
import { scrollToId } from "../lib/smoothScroll";
import { bookingLinkProps, hasWhatsapp, whatsappHref } from "../lib/contact";
import {
  BriefcaseIcon,
  CalendarIcon,
  CapIcon,
  CheckIcon,
  LeafIcon,
  MapPinIcon,
  WhatsappIcon,
} from "../components/Icons";

function Hero() {
  const goTo = (event, id) => {
    event.preventDefault();
    scrollToId(id);
  };

  return (
    <section id="top" className="hero">
      <div className="hero__glow" aria-hidden="true" />

      <div className="container hero__grid">
        <div className="hero__copy">
          <p className="hero__status hero__in" style={{ "--d": "0ms" }}>
            <span className="status-dot" /> Available for new projects
          </p>

          <h1 className="display hero__title hero__in" style={{ "--d": "80ms" }}>
            Websites, data tools &amp; AI{" "}
            <span className="hero__mark" data-text="for your business.">
              for your business.
            </span>
          </h1>

          <p className="lede hero__lede hero__in" style={{ "--d": "160ms" }}>
            Hi, I&rsquo;m {profile.shortName}, a software and AI engineer from IIIT Bangalore. I
            help small businesses and teams get online, organise their records and automate
            repetitive work, and I explain everything in plain language.
          </p>

          <div className="hero__ctas hero__in" style={{ "--d": "240ms" }}>
            <a {...bookingLinkProps} className="btn btn--solid btn--lg">
              <CalendarIcon size={18} /> Book a free 15-min call
            </a>
            {hasWhatsapp && (
              <a
                href={whatsappHref()}
                target="_blank"
                rel="noreferrer"
                className="btn btn--whatsapp btn--lg"
              >
                <WhatsappIcon size={18} /> WhatsApp me
              </a>
            )}
          </div>

          <ul className="hero__trust hero__in" style={{ "--d": "320ms" }}>
            <li>
              <CapIcon size={17} /> IIIT Bangalore
            </li>
            <li>
              <BriefcaseIcon size={17} /> 3 internships
            </li>
            <li>
              <CheckIcon size={17} /> 7+ projects built
            </li>
          </ul>
        </div>

        <div className="hero__visual hero__in" style={{ "--d": "200ms" }}>
          <div className="hero__photo">
            <span className="hero__shape" aria-hidden="true" />
            <picture>
              <source srcSet={profile.photoWebp} type="image/webp" />
              <img
                src={profile.photo}
                alt={`Portrait of ${profile.name}`}
                width="520"
                height="650"
                fetchPriority="high"
              />
            </picture>

            <div className="hero__badge hero__badge--place">
              <span className="hero__badge-icon">
                <MapPinIcon size={17} />
              </span>
              <span>
                <strong>{profile.location}</strong>
                <small>Working with clients anywhere</small>
              </span>
            </div>

            <a
              href="#work-crop-disease"
              className="hero__badge hero__badge--proof"
              onClick={(e) => goTo(e, "work-crop-disease")}
            >
              <span className="hero__badge-icon">
                <LeafIcon size={17} />
              </span>
              <span>
                <strong>99% accurate</strong>
                <small>Crop-disease AI I built</small>
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* quick menu of what I do */}
      <div className="container hero__help hero__in" style={{ "--d": "420ms" }}>
        <span className="hero__help-label">I can help with</span>
        <div className="hero__help-list">
          {services.map((service) => (
            <a
              key={service.id}
              href={`#service-${service.id}`}
              className="hero__help-chip"
              style={{ "--c": `var(--${service.color})` }}
              onClick={(e) => goTo(e, `service-${service.id}`)}
            >
              {service.title}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Hero;
