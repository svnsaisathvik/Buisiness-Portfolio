import { useEffect, useState } from "react";
import "./MobileCta.css";
import { bookingLinkProps, hasWhatsapp, whatsappHref } from "../lib/contact";
import { CalendarIcon, WhatsappIcon } from "./Icons";

// Phones only (see CSS): a "Book a call / WhatsApp" bar pinned to the bottom of the
// screen once the hero is scrolled away, hidden again when the contact section shows.
function MobileCta() {
  const [pastHero, setPastHero] = useState(false);
  const [atContact, setAtContact] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("top");
    const contact = document.getElementById("contact");
    if (!hero || !contact) return;

    const heroIo = new IntersectionObserver(([entry]) => {
      setPastHero(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    const contactIo = new IntersectionObserver(([entry]) => {
      setAtContact(entry.isIntersecting || entry.boundingClientRect.top < 0);
    });
    heroIo.observe(hero);
    contactIo.observe(contact);
    return () => {
      heroIo.disconnect();
      contactIo.disconnect();
    };
  }, []);

  const visible = pastHero && !atContact;

  return (
    <div
      className={`mobile-cta ${visible ? "is-visible" : ""}`}
      aria-hidden={!visible}
      inert={!visible}
    >
      <a {...bookingLinkProps} className="btn btn--solid mobile-cta__main">
        <CalendarIcon size={17} /> Book a free call
      </a>
      {hasWhatsapp && (
        <a
          href={whatsappHref()}
          target="_blank"
          rel="noreferrer"
          className="btn btn--whatsapp mobile-cta__wa"
          aria-label="Message on WhatsApp"
        >
          <WhatsappIcon size={20} />
        </a>
      )}
    </div>
  );
}

export default MobileCta;
