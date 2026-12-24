import "./Process.css";
import steps from "../data/process.json";
import Reveal from "../components/Reveal";
import SectionIntro from "../components/SectionIntro";
import { bookingLinkProps, hasWhatsapp, whatsappHref } from "../lib/contact";
import {
  CalendarIcon,
  ChatIcon,
  ClipboardIcon,
  HammerIcon,
  RocketIcon,
  WhatsappIcon,
} from "../components/Icons";

function ProcessPin({ builder, children }) {
  if (!builder) return children;
  return (
    <div className="builder-pin process-pin" data-builder="process">
      <div className="builder-pin__sticky">{children}</div>
    </div>
  );
}

const ICONS = { chat: ChatIcon, clipboard: ClipboardIcon, hammer: HammerIcon, rocket: RocketIcon };

function Process({ builder = false }) {
  return (
    <section id="process" className="section band--dark process">
      <div className="process__glow" aria-hidden="true" />
      <div className="container">
        {/* in builder mode this stays pinned while he runs along the steps (lib/builder.js) */}
        <ProcessPin builder={builder}>
          <SectionIntro
            center
            kicker="How it works"
            title={
              <>
                Simple, from <em>hello</em> to launch
              </>
            }
            intro="No jargon and no surprises. Here's what working together looks like."
          />

          <ol className="steps">
            {steps.map((step, i) => {
              const Icon = ICONS[step.icon];
              return (
                <Reveal as="li" key={step.title} className="step" delay={i * 120}>
                  <div className="step__marker">
                    <span className="step__icon">
                      <Icon size={24} />
                    </span>
                    <span className="step__num">Step {i + 1}</span>
                  </div>
                  <h3 className="step__title">{step.title}</h3>
                  <p className="step__text">{step.text}</p>
                </Reveal>
              );
            })}
          </ol>

          <Reveal className="process__cta">
            <a {...bookingLinkProps} className="btn btn--solid btn--lg">
              <CalendarIcon size={18} /> Start with a free call
            </a>
            {hasWhatsapp && (
              <a
                href={whatsappHref()}
                target="_blank"
                rel="noreferrer"
                className="btn btn--whatsapp btn--lg"
              >
                <WhatsappIcon size={18} /> Message on WhatsApp
              </a>
            )}
          </Reveal>
        </ProcessPin>
      </div>
    </section>
  );
}

export default Process;
