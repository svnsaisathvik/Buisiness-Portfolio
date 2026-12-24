import { useId, useState } from "react";
import "./Faq.css";
import faq from "../data/faq.json";
import profile from "../data/profile.json";
import Reveal from "../components/Reveal";
import { hasWhatsapp, mailtoHref, whatsappHref } from "../lib/contact";
import { MailIcon, PlusIcon, WhatsappIcon } from "../components/Icons";

function Faq() {
  const [open, setOpen] = useState(0);
  const baseId = useId();

  return (
    <section id="faq" className="section band--tint">
      <div className="container faq">
        <Reveal className="faq__intro">
          <span className="kicker">Questions</span>
          <h2 className="display faq__title">
            Things people <em>usually ask</em>
          </h2>
          <p className="lede">
            Don&rsquo;t see your question? Ask me directly. I usually reply the same day.
          </p>
          <div className="faq__ask">
            {hasWhatsapp && (
              <a
                href={whatsappHref("Hi Sathvik! I have a quick question:")}
                target="_blank"
                rel="noreferrer"
                className="btn btn--whatsapp"
              >
                <WhatsappIcon size={17} /> Ask on WhatsApp
              </a>
            )}
            <a href={mailtoHref("A quick question")} className="btn btn--ghost">
              <MailIcon size={17} /> Email {profile.shortName}
            </a>
          </div>
        </Reveal>

        <div className="faq__list">
          {faq.map((item, i) => {
            const isOpen = open === i;
            const panelId = `${baseId}-panel-${i}`;
            const buttonId = `${baseId}-button-${i}`;
            return (
              <Reveal key={item.q} delay={i * 60}>
                <div className={`qa ${isOpen ? "is-open" : ""}`}>
                  <h3 className="qa__heading">
                    <button
                      type="button"
                      id={buttonId}
                      className="qa__question"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpen(isOpen ? -1 : i)}
                    >
                      <span>{item.q}</span>
                      <span className="qa__icon" aria-hidden="true">
                        <PlusIcon size={18} />
                      </span>
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="qa__panel"
                    inert={!isOpen}
                  >
                    <div className="qa__inner">
                      <p>{item.a}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Faq;
