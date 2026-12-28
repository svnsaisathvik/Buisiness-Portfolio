import "./Footer.css";
import profile from "../data/profile.json";
import { scrollToId } from "../lib/smoothScroll";
import { hasWhatsapp, mailtoHref, whatsappHref } from "../lib/contact";
import { ChevronUp } from "../components/Icons";

const MARQUEE = ["Let's build something useful", "Websites", "Data tools", "Automations", "AI"];

function Star() {
  return (
    <svg className="marquee__star" viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 2c1.6 11.2 10.8 20.4 22 22-11.2 1.6-20.4 10.8-22 22-1.6-11.2-10.8-20.4-22-22C13.2 22.4 22.4 13.2 24 2Z" />
    </svg>
  );
}

// `links`: the sections of the current page. `page`: "home" or "research".
function Footer({ links, page = "home" }) {
  const go = (event, id) => {
    event.preventDefault();
    scrollToId(id);
  };

  // two identical halves so the loop is seamless
  const half = MARQUEE.map((word) => (
    <span key={word} className="marquee__item">
      <span className="marquee__word">{word}</span>
      <Star />
    </span>
  ));

  return (
    <footer className={`footer band--dark footer--${page}`}>
      <a
        href="#contact"
        className="marquee"
        onClick={(e) => go(e, "contact")}
        aria-label="Get in touch"
      >
        <div className="marquee__track" aria-hidden="true">
          <div className="marquee__half">{half}</div>
          <div className="marquee__half">{half}</div>
        </div>
      </a>

      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand">
            <div className="footer__id">
              <img src={profile.avatar} alt="" width="52" height="52" loading="lazy" />
              <div>
                <p className="footer__name">{profile.name}</p>
                <p className="footer__role">
                  {profile.role} · {profile.location}
                </p>
              </div>
            </div>
            <p className="footer__blurb">
              I build websites, data tools, automations and AI features for small businesses and
              teams, and explain everything in plain language.
            </p>
          </div>

          <nav aria-label="Footer">
            <p className="footer__heading">{page === "home" ? "On this page" : "Sections"}</p>
            <ul className="footer__links">
              {links.map((link) => (
                <li key={link.id}>
                  <a href={`#${link.id}`} onClick={(e) => go(e, link.id)}>
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a href="#contact" onClick={(e) => go(e, "contact")}>
                  Contact
                </a>
              </li>
            </ul>
          </nav>

          <div>
            <p className="footer__heading">Get in touch</p>
            <ul className="footer__links">
              {hasWhatsapp && (
                <li>
                  <a href={whatsappHref()} target="_blank" rel="noreferrer">
                    WhatsApp
                  </a>
                </li>
              )}
              <li>
                <a href={mailtoHref()}>Email</a>
              </li>
              <li>
                <a href={profile.linkedin} target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
              </li>
              <li>
                <a href={profile.github} target="_blank" rel="noreferrer">
                  GitHub
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="footer__heading">More</p>
            <ul className="footer__links">
              <li>
                {page === "home" ? (
                  <a href="/research/">Résumé &amp; research</a>
                ) : (
                  <a href="/">Main site</a>
                )}
              </li>
              <li>
                <a href={profile.resume} target="_blank" rel="noreferrer">
                  Download résumé
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          {/* the page is pre-rendered at build time, so the year may change after a rebuild */}
          <p suppressHydrationWarning>
            © {new Date().getFullYear()} {profile.name}. Made in {profile.location}.
          </p>
          <a href="#top" className="pill" onClick={(e) => go(e, "top")}>
            Back to top <ChevronUp size={14} />
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
